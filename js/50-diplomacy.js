/* Garden of Two — diplomacy. Two towns that want something from each other send somebody who knows how to talk. What they agree on is written down line by line, and every line of it does something:
   a cart goes over in autumn, a stone stands on a hill, a stall on a square. It is kept or it is not, and everybody hears of it. Between a quarrel and a war there are cold words, a closed gate and a last
   word with a day on it, and after a war there is a table. Somebody goes to live with the others for some years. A border begins to mean something. And a country learns to decide with more than one voice.
   The plan is design/DIPLOMACY.md, the words are in js/50-diplomacy-words.js, how towns stand with each other in js/49-laws.js, countries in js/49-realms.js, wars in js/49-war.js.

   Saved, all plain data. Days are days of the calendar, everything called since is a tick:
     S.treaties  [{id, name, a, b: {k: 'town' | 'realm', id}, terms: [{k, by: 'a' | 'b' | null, ...}], since, until: day | null, st: 'talks' | 'holds' | 'over' | 'broken', broke, why, who, at, after, story, talk, hard, heads}]
       talk: {how: 'walk' | 'post' | 'wire' | 'phone' | 'table', from, to: town ids, round, turn: 'a' | 'b', trips: [trip ids], here: {town id: tick}, next: day, since, sum}: while they are still talking
     S.posts     [{id, p, from, at, since, house, trust, st, fond, until: day}]      S.abroad  [{id, k: 'pupil' | 'captive', p, from, at, since, until: day | null, x, tr, war}]: others who live in a town that is not theirs
     tie.press   {by, step, since, wants: {k, ...}, until: day | null, at: tick of the last step, meant, asked}      tie.line  {st, since, stones, by, what, x, y, dx, dy, words, give: {to, n, since: day} | undefined}
     tie.fit     what these two are drawn to in the long run      tie.talkAt  day from which they may talk again      tie.wire  {since, used}
     town.word   0..100      town.wounds  [{by, what, words, since, n, war, done}]: what was taken from it after a war      town.gate  {st: 'open' | 'shut', until: day}
     realm.house, S.papers, S.league.house: see the plan */
(function () {
  'use strict';
  var C = G.C, DAY = C.DAY, YEAR = C.YEAR, K = G.politics, R = G._realms, W = G.DIPLO, T = G.TERMS, NONE = [], count = K.count;
  function town(id) { return id ? G.byId(G.S.towns, id) : null; }
  function person(id) { return id ? G.byId(G.S.people, id) : null; }
  function low(name) { return String(name).replace(/^The /, 'the '); }
  function lower(s) { return s.charAt(0).toLowerCase() + s.slice(1); }
  function fill(s, o) { return K.fill(s, o).replace(/ +/g, ' ').replace(/([.?] )([a-z])/g, function (m, x, y) { return x + y.toUpperCase(); }).trim(); }
  function hand(n) { return n ? count(n) : 'nobody'; }
  function inTown(t, fn) { var back = G.hereTown(), r; G.enterTown(t); r = fn(); G.enterTown(back); return r; }
  function folk(t) { return G.S.people.filter(function (p) { return p.town === t.id && !p.guest; }); }
  function pop(t) { return folk(t).length; }
  function crewOf(t) { return t.crew.map(person).filter(Boolean); }
  function names(l) { return l.length > 3 ? G.list(l.slice(0, 2).map(nameOf)) + ' and ' + count(l.length - 2) + ' more' : G.list(l.map(nameOf)); }
  function nameOf(p) { return p.name; }
  function tieOf(a, b) { return a && b && a !== b ? (G.S.ties || {})[Math.min(a.id, b.id) + '|' + Math.max(a.id, b.id)] || null : null; }
  function knows(t, id) { return !!G.knows(t, id); }
  function both(a, b, id) { return knows(a, id) && knows(b, id); }
  function built(t, k) { return G.S.builds.some(function (b) { return b.town === t.id && b.k === k && !b.doomed; }); }
  function stock(t, k) { return (t.stock && t.stock[k]) || 0; }
  function one(key, l) { var S = G.S, m = S.saidLast || (S.saidLast = {}), i = Math.floor(G.rnd() * l.length); key = 'd_' + key; if (l.length > 1 && m[key] === i) i = (i + 1) % l.length; m[key] = i; return l[i]; }
  function today() { return Math.floor(G.cal() / DAY + 1e-6); }                // the day of the calendar
  function inDays(years) { return Math.round(G.cal() / DAY + years * YEAR); }
  function yearOf(day) { return G.dateAt(day * DAY).year; }
  function yearly(h) { return G.rare(1 - Math.pow(1 - Math.min(0.98, Math.max(0, h)), 1 / 8)); }          // so many times a year, however fast the years go by
  function seasonAt(t) { return G.seasonOf ? G.seasonOf(t) : inTown(t, function () { return G.date().season; }); }
  function years(n) { return n === 1 ? 'a year' : count(n) + ' years'; }
  function alone(t) { return !!(t.rule && K.ALONE[t.rule.kind]); }
  function kindOf(t) { return t.rule ? t.rule.kind : 'none'; }
  function fed(t) { return inTown(t, function () { return G.comfort(); }).food; }
  function law(id, t) { return !!G.law(id, t); }
  function clamp(v, a, b) { return G.clamp(v, a, b); }
  function idea(v, n) { return clamp((v || 0) / n, -0.5, 0.5); }

  /* ================================================================ two sides
     A side is a town of its own, or a country, and then its seat speaks for it. */
  function live(r) { return r && r.ended === undefined ? r : null; }
  function realmBy(id) { return live(G.byId(G.S.realms || NONE, id)); }
  function sideOf(t) { var r = G.realmOf(t); return r ? { k: 'realm', id: r.id } : { k: 'town', id: t.id }; }
  function speaks(s) { var r; if (!s) return null; if (s.k === 'town') return town(s.id); r = realmBy(s.id); return r ? town(r.seat) : null; }
  function membersOf(s) { var r; if (s.k === 'town') return [town(s.id)].filter(Boolean); r = realmBy(s.id); return r ? r.towns.map(town).filter(Boolean) : NONE; }
  function called(s) { var r, t; if (s.k === 'realm' && (r = realmBy(s.id))) return r.name; t = speaks(s); return t ? low(t.name) : 'somebody'; }
  function isOn(s, t) { return s.k === 'town' ? s.id === t.id : t.realm === s.id && !!realmBy(s.id); }
  function speaker(t) { var r = G.realmOf(t); return r ? town(r.seat) || t : t; }
  function calledT(t) { return called(sideOf(t)); }
  function speakers() { var out = []; G.S.towns.forEach(function (t) { var s = speaker(t); if (out.indexOf(s) < 0) out.push(s); }); return out; }
  function list() { return G.S.treaties || (G.S.treaties = []); }
  function holds(tr) { return tr.st === 'holds'; }
  function A(tr) { return speaks(tr.a); }
  function B(tr) { return speaks(tr.b); }
  function giver(tr, q) { return q.by === 'b' ? B(tr) : A(tr); }
  function taker(tr, q) { return q.by === 'b' ? A(tr) : B(tr); }
  function sideWord(tr, s) { return called(tr[s]); }
  function of(tr, t) { return isOn(tr.a, t) ? 'a' : isOn(tr.b, t) ? 'b' : null; }
  function mainTie(tr) { var a = A(tr), b = B(tr); return a && b && a !== b ? G.tie(a, b) : null; }
  G._.treatiesOf = function (t) { return list().filter(function (tr) { return isOn(tr.a, t) || isOn(tr.b, t); }).sort(function (x, y) { return rankOf(x) - rankOf(y) || (y.since || 0) - (x.since || 0); }); };
  function rankOf(tr) { return tr.st === 'talks' ? 0 : tr.st === 'holds' ? 1 : 2; }
  /* The treaty between two towns, or their countries, that holds this now, or null. from: only if this town is the one who gives it. */
  G.termFor = function (k, a, b, from) { var q = find(k, a, b, from); return q ? q.tr : null; };
  function find(k, a, b, from) {
    var l = G.S.treaties, i, j, tr, x, y; if (!l || !a || !b || a === b) return null;
    for (i = 0; i < l.length; i++) {
      tr = l[i]; if (tr.st !== 'holds') continue; x = isOn(tr.a, a) && isOn(tr.b, b); y = !x && isOn(tr.b, a) && isOn(tr.a, b); if (!x && !y) continue;
      for (j = 0; j < tr.terms.length; j++) if (tr.terms[j].k === k && (!from || !tr.terms[j].by || isOn(tr[tr.terms[j].by], from))) return { tr: tr, q: tr.terms[j] };
    }
    return null;
  }
  function between(a, b) { return list().filter(function (tr) { return (tr.st === 'holds' || tr.st === 'talks') && (isOn(tr.a, a) && isOn(tr.b, b) || isOn(tr.b, a) && isOn(tr.a, b)); }); }
  function wordOf(t) { return t.word === undefined ? 60 : t.word; }
  function believe(t, n) { t.word = Math.round(clamp(wordOf(t) + n, 0, 100) * 10) / 10; }
  G._.wordOf = wordOf;

  /* The four old promises, tie.pacts, are what is left of it for everybody who only wants to know whether one trades, travels, helps and talks: worked out anew whenever something has changed. */
  var OLD = { market: 'trade', price: 'trade', same: 'trade', pass: 'road', aid: 'help', stand: 'help', truce: 'peace', court: 'peace', guests: 'peace' }, dirty = true;
  function mirror() {
    var S = G.S, k, q, a, b, l; dirty = false;
    for (k in S.ties) {
      q = S.ties[k]; a = town(q.a); b = town(q.b); if (!a || !b) continue;
      if (G.oneCountry(a, b)) { l = q.pacts.filter(function (p) { return !p.tr; }); ['trade', 'road', 'help'].forEach(function (id) { if (!l.some(function (p) { return p.id === id; })) l.push({ id: id, tick: (G.realmOf(a) || {}).since || S.tick }); }); q.pacts = l; continue; }
      l = []; between(a, b).forEach(function (tr) { if (tr.st !== 'holds') return; tr.terms.forEach(function (t) { var id = t.k === 'pass' && t.who === 'bands' ? null : OLD[t.k]; if (id && !l.some(function (p) { return p.id === id; })) l.push({ id: id, tick: tr.since, tr: tr.id }); }); });
      l.sort(function (x, y) { return x.tick - y.tick; }); q.pacts = l;
    }
  }

  /* ================================================================ telling it */
  function tell(kind, text, who, big, tr) { text = G.cap(text.trim()); G.log(kind, text, { who: (who || NONE).filter(Boolean).map(function (p) { return p.id; }), big: !!big }); if (tr) keep(tr, text); return text; }
  function keep(tr, text) { tr.story.push({ t: G.S.tick, text: text }); if (tr.story.length > 14) tr.story.splice(1, 1); }
  function emit(tr, what) { G.emit('treaty', { treaty: tr, what: what }); }
  function goods(id, n) { var s = G.nameOf ? G.nameOf(id, n === undefined ? 2 : n) : id; s = lower(String(s)); return s; }
  /* How much of what: twelve baskets of grain, five swords. */
  function many(id, n) { var it = G.item(id), s = goods(id, 2); return id === 'coins' ? n + (n === 1 ? ' bag of coins' : ' bags of coins') : it && (it.kind === 'raw' || it.food) ? n + (n === 1 ? ' basket of ' : ' baskets of ') + s : n + ' ' + goods(id, n); }
  /* One line of a treaty as part of a sentence, after "that". */
  function clause(tr, q) {
    var g = q.by ? sideWord(tr, q.by) : '', r = q.by ? sideWord(tr, q.by === 'a' ? 'b' : 'a') : '', l = T[q.k].say, i = q.by && l.length > 1 ? 1 : 0, s;
    if (q.k === 'truce') i = q.n ? 0 : 1; if (q.k === 'same') i = q.coin ? 1 : 0; if (q.k === 'pass') i = q.who === 'bands' ? 1 : 0; if (q.k === 'under') { r = low((town(q.to) || { name: r }).name); g = low((town(q.of) || { name: g }).name); }
    s = l[i] || l[1] || l[0]; return K.fill(s, { g: g, r: r, a: sideWord(tr, 'a'), b: sideWord(tr, 'b'), n: q.k === 'pay' || q.k === 'price' ? '' : q.n && q.n < 11 ? count(q.n) : q.n || '', m: '', x: q.k === 'pay' ? many(q.item, q.n) : q.k === 'price' ? many(q.item, q.n) : q.k === 'dig' || q.k === 'only' ? stuffWord(q.item) : q.k === 'teach' ? G.an(q.item) : q.k === 'court' ? low((town(q.who) || { name: 'somebody else' }).name) : q.x || '', y: q.k === 'price' ? many(q.item2, q.m) : q.y || '' }).replace(/^The /, 'the ').replace(/ +/g, ' ');
  }
  function stuffWord(id) { return (G.STUFF && G.STUFF[id] && G.STUFF[id].word) || goods(id, 2); }
  function clauses(tr, l) { var x; l = (l || tr.terms).map(function (q) { return clause(tr, q); }); x = l.length > 2 && l.some(function (s) { return s.indexOf(',') >= 0; }) ? '; ' : ', '; return l.length < 2 ? l[0] || 'nothing changes' : l.slice(0, -1).join(x + 'that ') + x + 'and that ' + l[l.length - 1]; }
  G._.termWords = function (tr, q) { return G.cap(clause(tr, q)) + '.'; };
  function slots(tr, more) { var a = A(tr), b = B(tr), x = a && K.headOf(a), y = b && K.headOf(b); return Object.assign({ a: sideWord(tr, 'a'), b: sideWord(tr, 'b'), x: x ? x.name : 'somebody', y: y ? y.name : 'somebody', t: tr.name || 'the treaty', at: low((town(tr.at) || b || a || { name: 'the road' }).name) }, more); }

  /* ================================================================ what it is worth to them
     v(c, x, y, q): what a line is worth to town x, with y on the other side, from about -0.8 to 0.8. role: 'both', or whether x is the one who gives it or the one who gets it. */
  function might(t) { return membersOf(sideOf(t)).reduce(function (n, o) { return n + folk(o).filter(function (p) { var a = G.age(p); return a >= 18 && a < 52; }).length * (law('arms', o) ? 1.2 : 1) + Math.min(8, stock(o, 'sword') + stock(o, 'musket') * 1.6) * 0.5; }, 0); }
  function rich(o, item) { return !!(G._scarce && G.leftOf && (function (q) { return q && q.open + q.below > 24; })(G.leftOf(o)[item])); }
  function lack(t, item) { var l = G.lackOf(t), i; for (i = 0; i < l.length; i++) if (l[i].item === item) return l[i].n; return 0; }
  function look(a, b) {
    var q = G.tie(a, b), S = G.S, foeA = trouble(a, b), foeB = trouble(b, a), last = S.wars.filter(function (w) { return (isIn(w.a, a) && isIn(w.b, b)) || (isIn(w.a, b) && isIn(w.b, a)); }).pop();
    return { a: a, b: b, q: q, w: q.warmth, kin: R.kindred(a, b), v: mind(a), u: mind(b), fa: fed(a), fb: fed(b), ma: might(a), mb: might(b), foe: foeA || foeB, foeA: foeA, foeB: foeB, last: last && G.since(last.until) < 15 ? last : null, write: knows(a, 'writing') && knows(b, 'writing'), era: Math.min(G.eraOf(a).id, G.eraOf(b).id), trades: q.trades };
  }
  function mind(t) { return R.mind(t).v; }
  function isIn(id, t) { var o = town(id); return !!o && (o === t || speaker(o) === t); }
  /* Somebody else this town has reason to be careful with. */
  function trouble(t, not) { var k, q, o, S = G.S, best = null; for (k in S.ties) { q = S.ties[k]; if (q.a !== t.id && q.b !== t.id) continue; o = town(q.a === t.id ? q.b : q.a); if (!o || o === not || G.oneCountry(o, t) || G.oneCountry(o, not)) continue; if (q.war || q.press || (q.row && q.row.heat > 55)) return o; if (q.warmth < 30 && might(o) > might(t)) best = o; } return best; }
  var V = {
    truce: function (c, x, y) { return 0.1 + clamp((y.m - x.m) / Math.max(4, x.m) * 0.22, -0.14, 0.26) + (c.last ? 0.26 : 0) + (c.w < 40 ? 0.12 : 0) + idea(x.v.peace, 260) - (kindOf(x.t) === 'strong' ? 0.16 : 0); },
    border: function (c, x) { return 0.2 + (c.q.line && c.q.line.st === 'claimed' ? 0.3 : 0) + idea(x.v.own, 400); },
    land: function (c, x, y, q, role) { return role === 'give' ? -0.46 - idea(x.v.own, 260) : 0.36 + idea(x.v.own, 300); },
    pass: function (c, x, y, q, role) { return q.who === 'bands' ? (role === 'give' ? -0.16 - idea(x.v.own, 300) : 0.1 + (trouble(x.t, y.t) ? 0.26 : 0)) : 0.13 + idea(x.v.open, 200) + Math.min(12, c.trades) * 0.012 - (law('shut', x.t) ? 0.42 : 0); },
    pay: function (c, x, y, q, role) { return role === 'give' ? -q.n * 0.021 * (x.f < 45 ? 3 : x.f > 74 ? 0.7 : 1.1) : q.n * 0.021 * (x.f < 45 ? 1.8 : x.f > 74 ? 0.8 : 1.1); },
    price: function (c, x) { return 0.27 + idea(x.v.own, 700); },
    only: function (c, x, y, q, role) { return role === 'give' ? -0.3 - G.S.towns.filter(function (o) { return o !== x.t && o !== y.t && lack(o, q.item) > 0.3; }).length * 0.07 - idea(x.v.open, 500) : 0.16 + lack(x.t, q.item) * 0.45; },
    dig: function (c, x, y, q, role) { return role === 'give' ? -0.26 - idea(x.v.own, 260) - idea(Math.max(0, x.v.earth), 230) + (c.w - 55) / 260 : 0.24 + lack(x.t, q.item) * 0.5; },
    market: function (c, x) { return 0.15 + idea(x.v.own, 420) + idea(x.v.open, 500) + Math.min(10, c.trades) * 0.012 - (law('shut', x.t) ? 0.34 : 0) + (law('market', x.t) ? 0.08 : 0); },
    teach: function (c, x, y, q, role) { return role === 'give' ? -0.1 - (law('secret', x.t) ? 0.7 : 0) - idea(x.v.own, 420) + idea(x.v.open, 500) : 0.32 + idea(x.v['new'], 320); },
    guests: function (c, x) { return 0.13 + (c.trades > 5 ? 0.06 : 0) + (c.w < 52 ? 0.1 : 0) + idea(x.v.open, 420) - (law('shut', x.t) ? 0.24 : 0); },
    stand: function (c, x, y) { return (trouble(x.t, y.t) ? 0.42 : -0.04) + clamp((y.m / Math.max(4, x.m) - 0.8) * 0.16, -0.12, 0.2) + (c.w - 62) / 170 - idea(x.v.peace, 300); },
    out: function (c, x, y) { return trouble(x.t, y.t) ? 0.3 : 0.05 + idea(x.v.peace, 500); },
    arms: function (c, x, y, q, role) { return role === 'give' ? -0.5 + idea(x.v.peace, 260) : 0.22 + idea(x.v.peace, 400); },
    captives: function (c, x, y, q, role) { return heldBy(y.t, x.t).length ? 0.7 : heldBy(x.t, y.t).length ? -0.08 : 0; },
    back: function (c, x, y, q, role) { return role === 'give' ? -0.24 : 0.66; },
    wedding: function (c, x) { return 0.18 + (kindOf(x.t) === 'house' ? 0.16 : 0) + (c.w - 58) / 200 - idea(x.v['new'], 500); },
    same: function (c, x) { return 0.13 + Math.min(12, c.trades) * 0.011 - idea(x.v.free, 340); },
    court: function (c, x) { return 0.13 + idea(x.v.peace, 260) - (kindOf(x.t) === 'strong' ? 0.3 : 0) + (c.last ? 0.1 : 0); },
    aid: function (c, x) { return 0.15 + (c.w - 55) / 210 - idea(x.v.own, 420) + (x.f < 50 ? 0.12 : 0) + (x.t.badDay !== undefined && G.since(x.t.badDay) < 6 ? 0.14 : 0); },
    under: function (c, x, y, q, role) { return role === 'give' ? -0.7 : 0.4; }
  };
  /* What a treaty stands for, in ideals: whoever holds them high says yes sooner. */
  var STANDS = { truce: { peace: 1 }, border: { own: 0.6, free: -0.3 }, land: { own: 0.4 }, pass: { open: 1 }, pay: { own: -0.4 }, price: { own: 0.4 }, only: { own: 0.5, open: -0.4 }, dig: { open: 0.4, earth: -0.6 }, market: { open: 0.5, own: 0.4 }, teach: { 'new': 0.7, open: 0.3 }, guests: { open: 0.8 }, stand: { open: 0.2, peace: -0.3 }, out: { peace: 0.5, open: -0.2 }, arms: { peace: 1 }, captives: { peace: 0.6 }, back: { sky: 0.5 }, wedding: { 'new': -0.4, open: 0.4 }, same: { free: -0.6 }, court: { peace: 0.7, free: -0.2 }, aid: { own: -0.8 }, under: { free: -0.6 } };
  function eye(c, t) { return t === c.a ? { t: c.a, v: c.v, m: c.ma, f: c.fa } : { t: c.b, v: c.u, m: c.mb, f: c.fb }; }
  /* What one line is worth to t. side: whether t is 'a' or 'b' in it. */
  function worth(c, t, side, q) { var x = eye(c, t), y = eye(c, t === c.a ? c.b : c.a); return V[q.k](c, x, y, q, !q.by ? 'both' : q.by === side ? 'give' : 'get'); }
  function sumFor(c, t, side, terms) { return terms.reduce(function (n, q) { return n + worth(c, t, side, q); }, 0); }

  /* ---- what could be in it ---- */
  function best(t, not) { var k, it, b = null, top = 0; for (k in t.stock) { it = G.item(k); if (it && it.food && it.lasts !== 0 && k !== not && t.stock[k] * it.food > top) { top = t.stock[k] * it.food; b = k; } } return b || (knows(t, 'field') ? 'grain' : 'nut'); }
  function purse(t, o) { return both(t, o, 'coins') && stock(t, 'coins') > 12 ? 'coins' : null; }          // coins, where there are enough of them to give some away
  function surplus(a, b) {                                                   // what a has plenty of, and b hardly any
    return Object.keys(a.stock || {}).filter(function (k) { var it = G.item(k); return it && (it.kind === 'raw' || it.food) && a.stock[k] >= 16 && stock(b, k) < 7; }).sort(function (x, y) { return a.stock[y] - a.stock[x]; })[0] || null;
  }
  function wedded(a, b) {                                                    // two people who are free, and would not mind
    var l = folk(a).filter(alright), m = folk(b).filter(alright), top = -1, out = null; function alright(p) { var y = G.age(p); return y >= 18 && y < 42 && !p.mate && !p.at && !p.leaving && !p.sick && !p.post && p.from !== 'garden' && !p.kids.some(function (id) { var k = person(id); return k && G.age(k) < 16; }); }
    if (l.length < 1 || m.length < 1 || pop(a) < 8 || pop(b) < 8) return null; l.forEach(function (p) { m.forEach(function (q) { var s; if (p.sex === q.sex || Math.abs(G.age(p) - G.age(q)) > 12 || G.related(p, q) || (p.drawn && p.drawn !== q.sex) || (q.drawn && q.drawn !== p.sex)) return; s = (p.bond[q.id] || 0) + 20 - Math.abs(G.age(p) - G.age(q)) + G.rnd() * 12; if (s > top) { top = s; out = [p, q]; } }); }); return out;
  }
  function third(a, b) { return G.S.towns.filter(function (o) { var x = tieOf(o, a), y = tieOf(o, b); return o !== a && o !== b && !G.oneCountry(o, a) && !G.oneCountry(o, b) && x && y && !x.closed && !y.closed && !x.war && !y.war && x.warmth > 42 && y.warmth > 42 && pop(o) > 4; }).sort(function (x, y) { return G.tie(y, a).warmth + G.tie(y, b).warmth - G.tie(x, a).warmth - G.tie(x, b).warmth; })[0] || null; }
  function heldBy(t, o) { return (G.S.abroad || NONE).filter(function (q) { var h = town(q.at), f = town(q.from); return q.k === 'captive' && h && f && speaker(h) === speaker(t) && speaker(f) === speaker(o); }).concat((G.S.posts || NONE).filter(function (q) { var h = town(q.at), f = town(q.from); return q.st === 'held' && h && f && speaker(h) === speaker(t) && speaker(f) === speaker(o); })); }
  function idolAt(t, o) { return (G.S.idols || NONE).filter(function (q) { var h = town(q.home); return q.state === 'taken' && q.town === t.id && h && speaker(h) === speaker(o); })[0] || null; }
  /* Every line that would make sense between these two today: [{q, a: what it is worth to a, b: to b}]. have: what is in it already. */
  var FARAWAY = { truce: 1, out: 1, same: 1, court: 1, arms: 1 };               // all that does not have to be carried there
  function possible(c, have) {
    var a = c.a, b = c.b, out = [], q = c.q, x, y, s, far = !way(q, a, b); have = have || NONE;
    function add(t) { if (far && !FARAWAY[t.k] || have.some(function (h) { return h.k === t.k && (h.k !== 'pass' || h.who === t.who); }) || find(t.k, a, b) && t.k !== 'pay') return; out.push({ q: t, a: worth(c, a, 'a', t), b: worth(c, b, 'b', t) }); }
    function two(f) { f('a', a, b); f('b', b, a); }                             // once with each of them as the one who gives
    if (c.last || c.w < 50) add({ k: 'truce', by: null, n: G.int(5, 12) });
    if (q.line && q.line.st !== 'agreed') add({ k: 'border', by: null });
    if (q.met > 1 || c.trades) add({ k: 'pass', by: null, who: 'traders' });
    if (c.trades > 1 && pop(a) > 8 && pop(b) > 8) add({ k: 'market', by: null });
    if (c.trades > 3 && (c.era > 2 || both(a, b, 'scales') || both(a, b, 'tally_stick'))) add({ k: 'same', by: null, coin: both(a, b, 'coins') ? 1 : 0 });
    if ((c.write || c.w > 64) && !(G.S.posts || NONE).some(function (p) { return isIn(p.from, a) && isIn(p.at, b) || isIn(p.from, b) && isIn(p.at, a); }) && pop(a) > 8 && pop(b) > 8) add({ k: 'guests', by: null });
    if (c.w > 52) add({ k: 'aid', by: null }); if (c.w > 56 && G.S.towns.length > 2) add({ k: 'stand', by: null }); if (c.foe) add({ k: 'out', by: null });
    if (G.S.towns.length > 2 && c.write && (s = third(a, b))) add({ k: 'court', by: null, who: s.id });
    if (c.w > 58 && c.era < 7 && (s = wedded(a, b))) add({ k: 'wedding', by: null, x: s[0].name, y: s[1].name, ids: [s[0].id, s[1].id] });
    if (heldBy(a, b).length || heldBy(b, a).length) add({ k: 'captives', by: null });
    x = surplus(a, b); y = surplus(b, a); if (x && y && x !== y && c.trades > 1) add({ k: 'price', by: 'a', item: x, n: G.int(3, 6), item2: y, m: G.int(3, 6) });
    two(function (s, g, r) {
      var l = G.lackOf(r).filter(function (L) { return L.n > 0.3 && rich(g, L.item) && !lack(g, L.item); })[0], n, it;
      if (l && !q.dig) add({ k: 'dig', by: s, item: l.item }); else if (l && c.trades > 1) add({ k: 'only', by: s, item: l.item });
      if (c.trades > 1 && !law('secret', g) && G._knowing) { n = inTown(r, function () { return G._knowing.news(g, r); }).filter(function (k) { return G.item(k).era <= G.eraOf(r).id + 1 && !G.item(k).war; }); it = n.length ? n[Math.floor(G.rnd() * Math.min(4, n.length))] : null; if (it && !(G.S.abroad || NONE).some(function (z) { return z.k === 'pupil' && z.from === r.id; })) add({ k: 'teach', by: s, item: it }); }
      if ((it = idolAt(g, r))) add({ k: 'back', by: s, what: 'idol', id: it.id, x: it.name });
      if (trouble(r, g) && c.w > 50) add({ k: 'pass', by: s, who: 'bands' });
    });
    return out;
  }
  function room(c) { return c.write ? (c.era > 5 ? 5 : 4) : c.era > 2 ? 3 : G.S.treaties.some(function (t) { return t.name; }) ? 2 : 1; }          // how much fits on a stick that is broken in two, and how much on paper
  /* A town thinks about what it would like, and what the other one might like in return. */
  function draft(a, b, wish) {
    var c = look(a, b), l = possible(c, wish ? wish : NONE), terms = (wish || NONE).slice(), most = room(c), s, i, n;
    l.forEach(function (o) { o.s = o.a + o.b * 0.55 + G.range(-0.16, 0.16); }); l.sort(function (x, y) { return y.s - x.s; }); n = 1 + Math.floor(G.rnd() * most);
    for (i = 0; i < l.length && terms.length < Math.max(n, terms.length ? 1 : 0); i++) if (l[i].a > 0.06 && l[i].s > 0.12 && !clash(terms, l[i].q)) terms.push(l[i].q);
    if (!terms.length) return null; s = sumFor(c, b, 'b', terms);
    if (s < 0.12 && terms.length < most + 1) sweeten(c, terms, s); if (!terms.length || terms.every(function (q) { return q.k === 'pay'; })) return null; return { c: c, terms: terms, sum: sumFor(c, a, 'a', terms) };
  }
  /* Can one get there at all? Asked again after some years: somebody may have built a ship. */
  function way(q, a, b) { if (q.met > 0) return true; if (!q.way || today() > q.way[1]) q.way = [G.roadTo(a, b) || G.roadTo(b, a) ? 1 : 0, today() + 5 * YEAR]; return !!q.way[0]; }
  function clash(l, q) { return l.some(function (o) { return (o.k === q.k && o.k !== 'pass') || (o.k === 'only' && q.k === 'dig' && o.item === q.item) || (o.k === 'dig' && q.k === 'only') || (o.k === 'stand' && q.k === 'out') || (o.k === 'out' && q.k === 'stand'); }); }
  function sweeten(c, terms, s) {                                            // something for the other side, so that it is worth it for them as well
    var l = possible(c, terms).filter(function (o) { return o.b > 0.14 && o.a > -0.2 && !clash(terms, o.q); }).sort(function (x, y) { return y.b + y.a - x.b - x.a; })[0], n;
    if (l && G.chance(0.45)) { terms.push(l.q); return true; } if (!way(c.q, c.a, c.b)) return false; n = clamp(Math.round((0.16 - s) / 0.021), 4, 16); if (c.fa < 48) n = Math.min(n, 5);
    terms.push({ k: 'pay', by: 'a', item: both(c.a, c.b, 'coins') && G.chance(0.5) ? 'coins' : best(c.a), n: n }); return true;
  }

  /* ================================================================ how it gets there
     On foot, or by ship. Later a letter goes, then a click in a wire, and in the end two heads talk at once, and it is not always better for it. */
  function wayOf(a, b) { return both(a, b, 'telephone') ? 'phone' : both(a, b, 'telegraph') ? 'wire' : both(a, b, 'post_house') && (built(a, 'post_house') || built(b, 'post_house')) ? 'post' : 'walk'; }
  /* Whoever knows how to talk, and is not missed at home for a while. */
  function talkers(t, n, not) {
    var l = K.adults(t).filter(function (p) { var y = G.age(p), m = p.mate && person(p.mate); return y >= 19 && y < 68 && p !== not && !p.leaving && !p.sick && !p.preg && !p.post && p.need.food > 25 && (m ? !m.at && !m.leaving : y > 44 || G.chance(0.3)) && !p.kids.some(function (id) { var k = person(id); return k && G.age(k) < 3; }); });
    l = l.map(function (p) { return [p.trait.kind * 14 + p.trait.playful * 12 + (p.job && /^(trader|scribe|teacher|singer)$/.test(p.job.k) ? 14 : 0) + (t.rule && t.rule.seats.indexOf(p.id) >= 0 ? 8 : 0) + G.rnd() * 16, p]; }).sort(function (x, y) { return y[0] - x[0]; }).map(function (q) { return q[1]; }); return l.slice(0, n || 1);
  }
  function go(a, b, word, n, title) { var crew = talkers(a, n), t; if (!crew.length || pop(a) < 5) return null; t = G.sendSome(a, b, crew, word); if (t) t.title = names(crew) + title; return t; }
  function tripOf(id) { return id ? G.byId(G.S.trips, id) : null; }

  /* An offer sets out. terms may be left out: then they think of some. Gives the treaty, which is only talk so far, or null if there is nothing to say or no way to say it. */
  G.offerTreaty = function (a, b, terms, why) {
    var d, tr, t, how, x; a = a && speaker(a); b = b && speaker(b); if (!a || !b || a === b || !a.rule || !b.rule || talksOf(a, b)) return null; x = G.tie(a, b); if (x.war) return null;
    if (terms) { d = { c: look(a, b), terms: terms }; d.sum = sumFor(d.c, a, 'a', terms); } else d = draft(a, b); if (!d) return null; how = wayOf(a, b);
    tr = { id: G.id(), name: null, a: sideOf(a), b: sideOf(b), terms: d.terms, since: null, until: null, st: 'talks', why: why || 'wish', who: [], at: b.id, after: null, story: [], talk: { how: how, from: a.id, to: b.id, round: 0, turn: 'b', trips: [], here: {}, next: inDays(how === 'post' ? G.range(0.1, 0.25) : 0), since: G.S.tick } };
    if (how === 'walk') { t = go(a, b, { k: 'treaty', tr: tr.id }, G.chance(0.35) ? 2 : 1, ', to talk about a treaty'); if (!t) return null; tr.talk.trips.push(t.id); }
    list().push(tr); trim(); x.talkAt = inDays(1); emit(tr, 'talks'); return tr;
  };
  function talksOf(a, b) { return list().filter(function (tr) { return tr.st === 'talks' && (isOn(tr.a, a) && isOn(tr.b, b) || isOn(tr.b, a) && isOn(tr.a, b)); })[0] || null; }
  function trim() { var l = list(), i; while (l.length > 60) { i = -1; l.some(function (t, n) { if (t.st === 'over' || t.st === 'broken') { i = n; return true; } }); if (i < 0) break; l.splice(i, 1); } }
  function drop(tr) { var l = list(), i = l.indexOf(tr); if (i >= 0) l.splice(i, 1); }

  /* ---- does somebody say yes? ---- */
  function agrees(c, t, side, terms, more) {
    var o = t === c.a ? c.b : c.a, s = -0.27 + sumFor(c, t, side, terms) * 1.25 + (c.w - 50) / 170 + (wordOf(o) - 58) / 130 + (more || 0), st = {}, k, h = K.headOf(o); terms.forEach(function (q) { var w = STANDS[q.k]; for (k in w) st[k] = (st[k] || 0) + w[k]; });
    return R.ask(t, function (p) { return s + G.like(G.idealsOf(p), st) * 0.35 + (p.heart && p.heart.until > G.S.tick ? (p.heart.k === 'war' ? -0.3 : 0.25) : 0) + (h && p.bond[h.id] ? p.bond[h.id] / 500 : 0) + G.range(-0.17, 0.17); });
  }
  /* One side does not like it as it is: something goes out, becomes smaller, or something else comes in. Gives the new lines, or null. t: who is changing it. */
  function haggle(c, t, side, terms) {
    var l = terms.map(function (q) { return Object.assign({}, q); }), o = side === 'a' ? 'b' : 'a', v = l.map(function (q) { return worth(c, t, side, q); }), i = v.indexOf(Math.min.apply(null, v)), q = l[i], w;
    if (v[i] < -0.14) {
      if (q.k === 'pay' && q.n > 5) { q.n = Math.max(4, Math.round(q.n * 0.6)); return l; } if (q.k === 'truce' && q.n > 6) { q.n = Math.round(q.n / 2); return l; }
      if (l.length > 1 && G.chance(0.6)) { l.splice(i, 1); return l; } w = l.filter(function (z) { return z.k === 'pay'; })[0]; if (w && w.by === o) { w.n = Math.min(18, w.n + 4); return l; } if (!w) { l.push({ k: 'pay', by: o, item: best(o === 'a' ? c.a : c.b), n: G.int(5, 10) }); return l; }
    }
    w = possible(c, l).map(function (z) { return { q: z.q, me: side === 'a' ? z.a : z.b, you: side === 'a' ? z.b : z.a }; }).filter(function (z) { return z.me > 0.1 && z.you > -0.18 && !clash(l, z.q); }).sort(function (x, y) { return y.me + y.you - x.me - x.you; })[0];
    if (w && l.length < room(c) + 1) { l.push(w.q); return l; } return null;
  }

  /* ---- every morning, for all who are still talking ---- */
  /* A morning that stands for many days is long enough for all of it: offer, answer and answer to the answer. */
  function leap() { return G.tripDays ? G.tripDays() : 1; }
  function toDawn() { return G.S.tick + DAY - G.S.tick % DAY + 90; }             // until everybody has been up for a while tomorrow
  function talks() { for (var i = 0, n = leap() > 3 ? 4 : 1; i < n; i++) talk1(i); }
  function talk1(i) {
    list().slice().forEach(function (tr) {
      var k = tr.talk, a, b, c, t, v, l, side, me; if (tr.st !== 'talks' || !k || i && k.how === 'post') return; a = A(tr); b = B(tr); if (!a || !b || a === b || !a.rule || !b.rule || G.tie(a, b).war) { gone(tr); return; }
      if (k.how === 'table') { table(tr, a, b); return; }
      if (k.how === 'walk') { t = tripOf(k.trips[0]); if (k.here[a.id] === undefined && !k.here[k.from]) { if (!t || t.st === 'back' || G.since(k.since) > 3) { if (!t) tell('row', fill(one('lost', W.lost), slots(tr)), []); gone(tr); } return; } if (t && t.st === 'stay') t.until = Math.max(t.until, toDawn()); }
      if (today() < k.next) return; c = look(a, b); side = k.turn; me = side === 'a' ? a : b;
      v = agrees(c, me, side, tr.terms, k.round * 0.12 + (tr.why === 'whisper' ? 0.1 : 0));
      if (v.ok) { if (G.chance(0.05) && !k.after) { fail(tr, 'comma'); return; } if (ratified(tr, a, b)) sign(tr, k.how); return; }
      if (k.round >= 2) { fail(tr, 'no'); return; }
      l = haggle(c, me, side, tr.terms); if (!l || !l.length) { fail(tr, 'no'); return; }
      tr.terms = l; k.round++; k.turn = side === 'a' ? 'b' : 'a'; k.next = k.how === 'post' ? inDays(G.range(0.08, 0.2)) : today(); emit(tr, 'talks');
    });
  }
  function gone(tr) { letGo(tr); drop(tr); }
  function letGo(tr) { ((tr.talk || {}).trips || NONE).forEach(function (id) { var t = tripOf(id); if (t && t.st === 'stay') t.until = G.S.tick + Math.round(DAY * 0.3); }); }
  function fail(tr, how) { var q = mainTie(tr), x = K.headOf(A(tr)), y = K.headOf(B(tr)); if (q) { q.talkAt = inDays(how === 'comma' ? 1.2 : G.range(2.5, 5)); K.warm(q, how === 'comma' ? -1 : -3); } tell('pact', fill(one(how, W[how]), slots(tr, { x: who(tr, x) })), [x, y]); gone(tr); emit(tr, 'over'); }
  function who(tr, h) { var t = tripOf((tr.talk || {}).trips && tr.talk.trips[0]), p = t && crewOf(t)[0]; return p ? p.name : h ? h.name : 'somebody'; }
  /* A country that decides together looks at it as well. */
  function ratified(tr, a, b) {
    var ok = true; [['a', a], ['b', b]].forEach(function (s) { var r = G.realmOf(s[1]), v, c; if (!ok || !r || !r.house || r.house.kind === 'seat' || r.house.closed) return; c = look(a, b); v = houseVote(r, tr.name || 'a treaty with ' + sideWord(tr, s[0] === 'a' ? 'b' : 'a'), function (p) { return sumFor(c, s[1], s[0], tr.terms) + (c.w - 48) / 150 + G.range(-0.25, 0.3); }); if (!v.ok) { ok = false; tell('realm', fill(one('housed', W.housed), slots(tr, { r: r.name, house: W.houses[r.house.kind], n: hand(v.yes), m: hand(v.no) })), []); var q = mainTie(tr); if (q) q.talkAt = inDays(4); gone(tr); emit(tr, 'over'); } }); return ok;
  }

  /* ================================================================ the names under it */
  function name(tr) {
    var a = A(tr), b = B(tr), w = slots(tr), S = G.S, l, k, s, i, base; w.season = W.season[seasonAt(b)]; if (tr.x) { w.x = tr.x; } w.A = a.name.replace(/^The /, ''); w.B = b.name.replace(/^The /, '');
    k = tr.terms.map(function (q) { return q.k; }).filter(function (q) { return W.name[q]; }).sort(function (x, y) { return W.weighs.indexOf(x) - W.weighs.indexOf(y); }); s = tr.terms.filter(function (q) { return q.k === 'wedding'; })[0];
    if (k[0] === 'under') { k = ['under']; i = tr.terms.filter(function (q) { return q.k === 'under'; })[0]; if (i.by === 'b') w.A = w.B; }
    l = k[0] === 'under' ? W.name.under : tr.after ? (tr.terms.length === 1 && k[0] === 'truce' ? W.name.armistice : W.name.war) : !knows(a, 'writing') && !knows(b, 'writing') ? W.name.hand : tr.why === 'word' ? W.name.word : k.length && k.length < 4 && G.chance(0.72) ? W.name[k[0]] : W.name.any;
    if (s && l === W.name.wedding) { w.x = s.x; w.y = s.y; } function used(n) { return S.treaties.some(function (t) { return t !== tr && t.name === n; }); }
    for (i = 0; i < 6; i++) { base = K.fill(one('name' + k[0], l), w).replace(/^The /, 'the ').replace(/of the the /, 'of the ').replace(/^the the /, 'the '); if (!used(base)) return base; } if (l !== W.name.any) for (i = 0; i < 6; i++) { base = K.fill(one('nameany', W.name.any), w).replace(/^The /, 'the ').replace(/^the the /, 'the '); if (!used(base)) return base; }
    for (i = 2; i < 40; i++) { s = base.replace(/^the /, 'the ' + (['', '', 'Second ', 'Third ', 'Fourth ', 'Fifth ', 'Sixth '][i] || 'Newest ')); if (!used(s) || i > 6) return s; } return base;
  }
  function span(tr, a, b) { var w = Math.min(wordOf(a), wordOf(b)), n = (4.5 + G.rnd() * 6.5) * (0.45 + w / 110) * (law('promise', a) && law('promise', b) ? 1.25 : 1) * (built(a, 'seal') || stock(a, 'seal') || stock(b, 'seal') ? 1.3 : 1); return Math.round(clamp(n, 2, 20)); }
  function sign(tr, how, text) {
    var a = A(tr), b = B(tr), q = G.tie(a, b), x = K.headOf(a), y = K.headOf(b), first = !G.S.treaties.some(function (t) { return t !== tr && t.name; }), t = tripOf((tr.talk || {}).trips && tr.talk.trips[0]), who, w, n, one1, d;
    tr.by = how; tr.name = name(tr); tr.st = 'holds'; tr.since = G.S.tick; d = tr.terms.filter(function (z) { return z.k === 'truce'; })[0]; n = tr.years || span(tr, a, b); if (d && !tr.years) n = d.n; else if (d) d.n = n; tr.until = tr.forever ? null : inDays(n); delete tr.years; delete tr.forever;
    who = t && crewOf(t)[0] && crewOf(t)[0].town === b.id ? crewOf(t)[0] : x; tr.who = [who, y].filter(Boolean).map(nameOf); tr.heads = [x ? x.id : null, y ? y.id : null]; letGo(tr); d = tr.talk || {}; delete tr.talk; w = slots(tr, { x: who ? who.name : 'somebody', what: clauses(tr) });
    if (tr.terms.some(function (z) { return z.k === 'stand' || z.k === 'aid'; })) delete q.broke; q.talkAt = inDays(3); K.warm(q, tr.hard > 0.4 ? 1 : 6); believe(a, 1); believe(b, 1);
    one1 = first ? one('first', W.first) : how === 'phone' || how === 'wire' ? one('wired', W.wired) : how === 'post' ? one('posted', W.posted) : !knows(a, 'writing') && !knows(b, 'writing') ? one('hand', W.hand) : one('signed', W.signed);
    tell('pact', fill(text || (d.round > 0 && !first && G.chance(0.5) ? one('haggle', W.haggle) + ' ' : '') + one1, w), [who, y], true, tr); dirty = true; mirror();
    tr.terms.slice().forEach(function (z) { if (LIFE[z.k] && LIFE[z.k].start) LIFE[z.k].start(tr, z, giver(tr, z), taker(tr, z), q); });
    emit(tr, 'signed'); G.emit('pact', { tie: q, pact: { id: 'treaty', name: G.cap(tr.name), text: G.cap(clauses(tr)) + '.' }, treaty: tr }); return tr;
  }
  /* Without any talk: what is already agreed on, only has to be written down. o: {why, years, text, after, hard, x, how, quiet} */
  function write(a, b, terms, o) {
    var tr; a = speaker(a); b = speaker(b); if (a === b) return null; o = o || {}; tr = { id: G.id(), name: null, a: sideOf(a), b: sideOf(b), terms: terms, since: null, until: null, st: 'talks', why: o.why || 'wish', who: [], at: (o.at || b).id, after: o.after || null, story: [], talk: { how: 'walk', from: a.id, to: b.id, round: 0, turn: 'b', trips: [], here: {}, next: 0, since: G.S.tick } };
    if (o.years) tr.years = o.years; if (o.years === null) tr.forever = true; if (o.hard !== undefined) tr.hard = o.hard; list().push(tr); trim(); return sign(tr, o.how || 'walk', o.text);
  }

  /* ================================================================ what every line does while it holds
     start: on the day it is signed.   day(tr, q, g, r, tie): every morning.   stop: when the treaty is over or broken. g gives it, r gets it; where both do, g is a and r is b. */
  function carry(g, r, cargo, word, title, n) {                                // somebody really takes it there. If traders are just about to leave, they take it along
    var k, t = G.S.trips.filter(function (q) { return q.why === 'trade' && q.home === g.id && q.to === r.id && q.st === 'gather'; })[0]; for (k in cargo) if (!(stock(g, k) >= cargo[k])) return null;
    if (t) t.owes = word; else if (!(t = go(g, r, word, n || 1, title))) return null; for (k in cargo) { g.stock[k] -= cargo[k]; if (!(g.stock[k] > 0)) delete g.stock[k]; t.cargo[k] = (t.cargo[k] || 0) + cargo[k]; } return t;
  }
  function pantry(t) { var n = 0, k, it; for (k in t.stock) { it = G.item(k); if (it && it.food) n += it.food * t.stock[k]; } return n; }
  function canSpare(t, item, n) { var it = G.item(item); return stock(t, item) >= n && (!it || !it.food || pantry(t) - it.food * n > pop(t) * 36); }
  function other(tr, s) { return s === 'a' ? 'b' : 'a'; }
  function pay(tr, q, g, r, tie) {                                             // a cart every autumn
    var d = today(), t, n, it, food; if (g.under && g.under.to === r.id && tr.terms.some(function (z) { return z.k === 'under'; }) || tie.war) return; if (q.next === undefined) q.next = d + 120; if (d < q.next) return;
    if (seasonAt(g) !== 2 && d < q.next + 200) return; if (tie.closed && !tr.after || d < q.next + 330 && !G.rare(0.7)) return; it = q.item; n = q.n; food = G.item(it) && G.item(it).food;
    if (!canSpare(g, it, n)) { if (food) { it = best(g); if (!canSpare(g, it, n)) it = null; } else it = canSpare(g, best(g), n) ? best(g) : null; }          // if there is none of that, something else that fills a cart
    if (!it && n > 5) { it = best(g); n = Math.ceil(n / 2); if (!canSpare(g, it, n)) it = null; }          // a smaller cart is better than none
    if (it) { t = carry(g, r, (function (o) { o[it] = n; return o; })({}), { k: 'owed', tr: tr.id, i: tr.terms.indexOf(q), n: n, item: it }, ' with what is owed'); if (t) { q.next = q.next + YEAR < d ? d + 300 : q.next + YEAR; q.sent = d; return; } }
    if (d < q.next + 330) return; q.next += YEAR; q.missed = (q.missed || 0) + 1; believe(g, -2);
    if (q.missed < 2 + (tie.warmth > 45 ? 1 : 0)) { tell('trade', fill(one('late', W.life.late), { g: sideWord(tr, q.by), r: sideWord(tr, other(tr, q.by)) }), [], false, tr); return; } G._.breakTreaty(tr, q.by, 'hungry', q);
  }
  var LIFE = {
    truce: {}, court: {
      day: function (tr, q, a, b, tie) {                                      // something has come between them, and it goes before a third town
        var c = town(q.who), r = tie.row, x, l; if (!r || tie.war || !c || r.id === 'free' || r.judged || G.since(r.since) < 0.15 || !yearly(0.9)) return; if (tieOf(c, a) && tieOf(c, a).war || tieOf(c, b) && tieOf(c, b).war) return; r.judged = 1;
        if (G.chance(0.8 + (tie.warmth - 50) / 300)) { settle(tie, one('judged', W.life.judged), { a: calledT(a), b: calledT(b), c: low(c.name), end: '' }); return; }
        x = K.kind(a) < K.kind(b) ? 'a' : 'b'; l = speaks(tr[x]); if (G.chance(kindOf(l) === 'strong' ? 0.5 : 0.16)) G._.breakTreaty(tr, x, 'proud', q); else r.heat += 6;
      }
    },
    border: { start: function (tr, q, a, b, tie) { agree(tie, tr.id); }, stop: function (tr, q, a, b, tie, how) { if (tie.line && how === 'broken') { tie.line.st = 'claimed'; tie.line.since = G.S.tick; delete tie.line.told; } } },
    land: { start: function (tr, q, g, r, tie) { var l = tie.line || newLine(tie); if (!l) return; q.x = q.x || l.words; l.give = { to: r.id, n: q.n || 0.1, since: today() }; l.st = 'agreed'; l.stones = l.stones || G.int(5, 12); l.by = tr.id; l.since = G.S.tick; tell('pact', fill(one('handed', W.life.handed), { g: calledT(g), r: calledT(r), x: q.x }), [], false, tr); G.emit('border', { tie: tie, what: 'land' }); }, stop: function (tr, q, g, r, tie, how) { if (how === 'broken' && tie.line) { delete tie.line.give; tie.line.st = 'claimed'; tie.line.since = G.S.tick; } } },
    pass: {}, only: {}, out: {}, aid: {}, stand: {},
    pay: { day: pay, start: function (tr, q) { q.next = today() + 100; } },
    price: {}, same: {},
    dig: {
      start: function (tr, q, g, r, tie) { if (tie.dig && tie.dig.by === r.id && tie.dig.item === q.item) return; if (tie.dig) return; mute = true; G._scarce.grant(tie, r, q.item, 'asked', { k: 'none' }, tr.until === null ? 0 : Math.max(1, (tr.until - today()) / YEAR + 0.5)); mute = false; },
      day: function (tr, q, g, r, tie) { if (!tie.dig || tie.dig.item !== q.item) strike(tr, q, 'done'); }, stop: function (tr, q, g, r, tie, how) { if (tie.dig && tie.dig.item === q.item && tie.dig.how !== 'taken') tie.dig = null; }
    },
    market: { start: function (tr, q, a, b) { tell('trade', fill(one('stall', W.life.stall), G.chance(0.5) ? { g: calledT(a), r: calledT(b) } : { g: calledT(b), r: calledT(a) }), [], false, tr); } },
    teach: {
      start: function (tr, q, g, r) { q.next = today(); q.done = 0; },
      day: function (tr, q, g, r, tie) {
        var p, t; if (q.done) { if (!(G.S.abroad || NONE).some(function (z) { return z.tr === tr.id && z.k === 'pupil'; })) strike(tr, q, 'done'); return; } if (tie.closed || tie.war || today() < q.next) return; if (knows(r, q.item) || !knows(g, q.item)) { strike(tr, q, 'done'); return; } q.next = today() + 40; q.tries = (q.tries || 0) + 1; if (q.tries > 24) { strike(tr, q, 'done'); return; }
        p = K.adults(r).filter(function (z) { var y = G.age(z); return y >= 16 && y < 46 && !z.leaving && !z.sick && !z.preg && !z.post && !z.kids.some(function (id) { var k = person(id); return k && G.age(k) < 7; }) && (!z.mate || y > 34); }).sort(function (x, y) { return y.trait.curious - x.trait.curious; })[0]; if (!p) return;
        t = G.sendSome(r, g, [p], { k: 'pupil', tr: tr.id, i: tr.terms.indexOf(q), item: q.item }); if (t) { t.title = p.name + ', on the way to learn something'; q.done = 1; q.p = p.id; q.pn = p.name; }
      }
    },
    guests: { day: function (tr, q, a, b, tie) { if (tie.closed || tie.war || G.cal() < (q.wait || 0) * DAY) return; [[a, b], [b, a]].some(function (s) { if ((G.S.posts || NONE).some(function (p) { return p.from === s[0].id && p.at === s[1].id; }) || G.S.trips.some(function (t) { return t.word && t.word.k === 'post' && t.home === s[0].id && t.to === s[1].id; }) || !yearly(0.8)) return false; q.wait = today() + 60; sendPost(s[0], s[1]); return true; }); } },
    arms: { start: function (tr, q, g) { lay(tr, q, g); if (!q.by) lay(tr, q, B(tr)); } },
    captives: { start: function (tr) { [[A(tr), B(tr)], [B(tr), A(tr)]].forEach(function (s) { release(s[0], s[1]); }); } },
    back: { start: function (tr, q, g, r) { if (q.what === 'idol') G.giveBackIdol(g, r, 'back'); } },
    wedding: { start: function (tr, q) { wed(tr, q); } },
    under: { day: function (tr, q) { var t = town(q.of); if (!t || !t.under || t.under.to !== q.to) strike(tr, q, 'under'); } }
  }, mute = false;
  /* One line has done what it was for. When it was the last one, all of it is over. */
  function strike(tr, q, why) { var i = tr.terms.indexOf(q); if (tr.terms.length < 2) { over(tr, why || 'done'); return; } if (i >= 0) tr.terms.splice(i, 1); (tr.gone = tr.gone || []).push(q); dirty = true; }
  var ARMS = ['sword', 'musket'];
  function weapons(t) { return ARMS.reduce(function (n, k) { return n + stock(t, k); }, 0); }
  G._.weaponsOf = weapons;
  function lay(tr, q, g) { membersOf(sideOf(g)).forEach(function (t) { var n = weapons(t) - q.n, m; ARMS.forEach(function (k) { m = Math.min(n, stock(t, k)); if (m > 0) { t.stock[k] -= m; n -= m; if (!(t.stock[k] > 0)) delete t.stock[k]; if (knows(t, 'iron')) t.stock.iron = stock(t, 'iron') + Math.floor(m / 2); } }); }); tell('peace', fill(one('melted', W.life.melted), { g: calledT(g), n: q.n < 11 ? count(q.n) : q.n, t: tr.name }), [], false, tr); }
  function release(t, o) {
    var l = heldBy(t, o), ps = l.map(function (z) { return person(z.p); }).filter(Boolean); if (!l.length) return; l.forEach(function (z) { if (z.k === 'captive') homeward(z, 'S.abroad'); else { z.st = 'called home'; z.why = 'freed'; } });
    if (l.some(function (z) { return z.k === 'captive'; })) tell('peace', fill(one('freed', W.life.freed), { l: names(ps), r: low(town(l[0].from).name) }), ps, false);
  }
  function wed(tr, q) {
    var x = person((q.ids || NONE)[0]), y = person((q.ids || NONE)[1]), t, h, u; if (!x || !y || x.mate || y.mate || x.at || y.at || x.leaving || y.leaving || x.sick || y.sick) { tell('love', fill(one('nowedding', W.life.nowedding), slots(tr, { x: (x || y || { name: 'Somebody' }).name })), [], false, tr); q.off = 1; return; }
    u = pop(town(x.town)) > pop(town(y.town)) ? [x, y] : [y, x]; h = town(u[1].town); t = G.sendSome(town(u[0].town), h, [u[0]], { k: 'wed', tr: tr.id }); if (!t) { q.off = 1; return; }          // whoever comes from the larger town moves
    t.why = 'move'; t.title = u[0].name + ', on the way to a wedding'; x.mate = y.id; y.mate = x.id; x.bond[y.id] = Math.max(70, x.bond[y.id] || 0); y.bond[x.id] = Math.max(70, y.bond[x.id] || 0); if (G.familyChanged) G.familyChanged();
    tell('love', fill(one('wedding', W.life.wedding), slots(tr, { x: x.name, y: y.name, y2: u[0].name })), [x, y], true, tr); G.emit('love', { a: x, b: y }); K.warm(G.tie(A(tr), B(tr)), 5);
  }

  /* ---- every morning ---- */
  function keeping() {
    var d = today(); list().slice().forEach(function (tr) {
      var a, b, q; if (tr.st !== 'holds') return; a = A(tr); b = B(tr); q = a && b && a !== b ? G.tie(a, b) : null; if (!q) return;
      tr.terms.slice().forEach(function (z) { if (tr.st === 'holds' && tr.terms.indexOf(z) >= 0 && LIFE[z.k] && LIFE[z.k].day) LIFE[z.k].day(tr, z, giver(tr, z), taker(tr, z), q); }); if (tr.st !== 'holds') return;
      if (tr.until !== null && d >= tr.until) again(tr, a, b, q); else tempted(tr, a, b, q);
    });
  }
  /* How easily a side lets go of its word, so many times a year. */
  function tempted(tr, a, b, q) {
    [['a', a, b], ['b', b, a]].some(function (s) {
      var g = s[1], r = s[2], h = K.headOf(g), mine = tr.terms.filter(function (z) { return !z.by || z.by === s[0]; }), n = 0.005 + mine.length * 0.002, why = 'cold', fresh = h && tr.heads && tr.heads[s[0] === 'a' ? 0 : 1] !== h.id, owe = mine.filter(function (z) { return z.by; }), z; if (!mine.length || g.under && g.under.to === r.id) return false;
      n *= (law('promise', g) ? 0.35 : 1) * (h && h.moral ? clamp(1.35 - h.moral.duty / 110, 0.6, 1.35) : 1) * (q.warmth < 38 ? 2.1 : q.warmth > 66 ? 0.45 : 1) * (kindOf(g) === 'strong' ? 2 : alone(g) ? 1.25 : 0.85) * (wordOf(g) < 35 ? 1.5 : 1) * (stock(g, 'seal') || built(g, 'seal') ? 0.75 : 1) * (tr.until === null ? 0.35 : 1); if (kindOf(g) === 'strong') why = 'proud';
      if (fresh && alone(g) && G.since(g.rule.headSince || g.rule.since) < 2 && !tr.after) { n *= 2.6; why = 'new'; } if (tr.hard > 0.45 && owe.length) { n *= 1.7; why = 'old'; } if (owe.some(function (y) { return y.k === 'pay'; }) && fed(g) < 40) { n += 0.12; why = 'hungry'; } if (owe.some(function (y) { return y.k === 'only'; }) && q.warmth < 70) { n += 0.03; if (why === 'cold') why = 'greed'; }
      if (!yearly(n)) return false; z = G.pick(owe.length && G.chance(0.7) ? owe : mine); if (why === 'hungry') z = owe.filter(function (y) { return y.k === 'pay'; })[0] || z; if (/^(captives|back|under|wedding|truce)$/.test(z.k)) { z = mine.filter(function (y) { return !/^(captives|back|under|wedding|truce)$/.test(y.k); })[0]; if (!z) return false; } G._.breakTreaty(tr, s[0], why, z); return true;
    });
  }
  var HEAVY = { truce: 26, stand: 24, arms: 22, border: 18, land: 20, captives: 16 };
  /* side does not keep to it: 'a' or 'b'. why: a key of W.why. q: the line it is about. */
  G._.breakTreaty = function (tr, side, why, q) {
    var g, r, tie, w, h, c, S = G.S, n, l; if (!tr || tr.st !== 'holds') return false; g = speaks(tr[side]); r = speaks(tr[other(tr, side)]); if (!g || !r) return false; tie = G.tie(g, r); h = K.headOf(g); q = q || tr.terms.filter(function (z) { return !z.by || z.by === side; })[0] || tr.terms[0]; why = why || 'cold';
    tr.st = 'broken'; tr.broke = side; tr.ended = today(); tr.over = q.k; w = { g: sideWord(tr, side), r: sideWord(tr, other(tr, side)), t: tr.name, h: h ? h.name : 'Somebody' }; stopAll(tr, 'broken'); dirty = true; mirror();
    n = HEAVY[q.k] || 14; if (why === 'hungry') n *= 0.55; if (q.k === 'pay' && tr.hard > 0.4) n *= 0.6; believe(g, -n); K.warm(tie, -n * 0.75); tie.talkAt = inDays(G.range(3, 6)); tie.wronged = { by: g.id, since: S.tick };
    l = W.broken[q.k] || W.broken.any; tell('row', fill(one('broken' + q.k, l) + ' ' + (W.why[why] ? one('why' + why, W.why[why]) : ''), w), [h], true, tr);
    c = S.towns.filter(function (t) { var e = tieOf(t, g); return t !== g && t !== r && !G.oneCountry(t, g) && e && e.met; }); c.forEach(function (t) { K.warm(G.tie(t, g), -2.5); }); if (c.length && G.chance(0.45)) tell('row', fill(one('heard', W.heard), { g: w.g, c: low(G.pick(c).name) }), []);
    emit(tr, 'broken'); if (!tie.row && !tie.war && !G.oneCountry(g, r) && G.chance(why === 'hungry' ? 0.25 : 0.5 + n / 90) && K.rows.broken) K.quarrel(tie, 'broken', { a: low(r.name), b: low(g.name), by: r.id, of: g.id }, 0.12 + n / 80); return true;
  };
  function stopAll(tr, how) { var q = mainTie(tr); if (q) tr.terms.forEach(function (z) { if (LIFE[z.k] && LIFE[z.k].stop) LIFE[z.k].stop(tr, z, giver(tr, z), taker(tr, z), q, how); }); }
  function over(tr, why) {
    var a = A(tr), b = B(tr), w; if (tr.st !== 'holds') return; w = slots(tr); if (tr.name === null) { drop(tr); return; } w.g = why === 'under' && tr.gone ? w.b : w.a; stopAll(tr, 'over'); tr.st = 'over'; tr.ended = today(); dirty = true; if (a && b && a !== b) { G.tie(a, b).talkAt = inDays(G.range(0.8, 3)); if (!why) { believe(a, 5); believe(b, 5); K.warm(G.tie(a, b), 2); } }
    if (why !== 'quiet') tell('pact', fill(why ? one('ends' + why, W.ends[why] || W.over) : one('over', W.over), w), [], false, tr); emit(tr, 'over');
  }
  /* Its years are over. Shall there be more of them? */
  function again(tr, a, b, q) {
    var c = look(a, b), x = K.headOf(a), y = K.headOf(b), yes, l, n, w; tr.terms = tr.terms.filter(function (z) { return !/^(captives|back|wedding|teach)$/.test(z.k) || (z.k === 'teach' && !z.done); }); if (!tr.terms.length || tr.after && tr.hard > 0.3 && G.chance(0.6) || q.closed) { over(tr); return; }
    yes = G.chance(clamp(0.4 + (c.w - 52) / 90 + (sumFor(c, a, 'a', tr.terms) + sumFor(c, b, 'b', tr.terms)) * 0.3 + (law('promise', a) ? 0.06 : 0) + (law('promise', b) ? 0.06 : 0) - (tr.hard || 0) * 0.5, 0.05, 0.9)); if (!yes || !ratified(tr, a, b)) { if (list().indexOf(tr) >= 0) over(tr); return; }
    n = span(tr, a, b); tr.until = inDays(n); tr.renewed = (tr.renewed || 0) + 1; tr.heads = [x ? x.id : null, y ? y.id : null]; tr.who = [x, y].filter(Boolean).map(nameOf); believe(a, 3); believe(b, 3); K.warm(q, 3); w = slots(tr, { y: yearOf(tr.until) }); tr.terms.forEach(function (z) { if (z.k === 'truce') z.n = n; if (z.k === 'dig' && q.dig && q.dig.until) q.dig.until = Math.round(G.inYears(n + 0.5)); });
    l = tr.terms.length < room(c) && G.chance(0.42) ? possible(c, tr.terms).filter(function (z) { return z.a > 0.02 && z.b > 0.02 && !clash(tr.terms, z.q); }).sort(function (u, v) { return v.a + v.b - u.a - u.b; })[0] : null;
    if (l) { tr.terms.push(l.q); w.what = clauses(tr, [l.q]); tell('pact', fill(one('changed', W.changed), w), [x, y], false, tr); if (LIFE[l.q.k] && LIFE[l.q.k].start) LIFE[l.q.k].start(tr, l.q, giver(tr, l.q), taker(tr, l.q), q); } else tell('pact', fill(one('renewed', W.renewed), w), [x, y], false, tr); dirty = true; emit(tr, 'renewed');
  }
  /* Who asks whom, and how often. */
  function offers() {
    var l = speakers().filter(function (t) { return t.rule && pop(t) >= 6; }), d = today(), i, j; if (l.length < 2 || list().filter(function (t) { return t.st === 'talks'; }).length > 1 + l.length / 4) return;
    for (i = 0; i < l.length; i++) for (j = i + 1; j < l.length; j++) (function (a, b) {
      var q = tieOf(a, b), k, h, old, x; if (!q || q.war || q.closed || q.press || q.row && q.row.heat > 48 || d < (q.talkAt || 0) || !(q.met || both(a, b, 'telegraph')) || a.under || b.under) return; old = between(a, b); if (old.some(function (t) { return t.st === 'talks'; }) || old.length > 1) return;
      k = Math.max(G.eraOf(a).id, G.eraOf(b).id); h = (k < 2 ? 0.05 : k < 3 ? 0.11 : 0.2) + Math.min(6, q.trades) * 0.012 + (q.warmth - 50) / 350 + (trouble(a, b) || trouble(b, a) ? 0.08 : 0); if (old.length) h *= old[0].until === null && G.since(old[0].since) > 6 ? 0.7 : old[0].terms.length < 2 ? 0.45 : 0.16; if (!yearly(h) || !way(q, a, b) && G.chance(0.7)) return;
      if (G.chance(0.5)) { x = a; a = b; b = x; } if (wordOf(b) < 26 && G.chance(0.7)) return; if (old.length && old[0].until === null) { x = draft(a, b); if (!x) return; } G.offerTreaty(a, b);
    })(l[i], l[j]);
  }

  /* ================================================================ somebody arrives: js/49-laws.js, G.meetTowns. True if that was all they came for */
  G.diploWord = function (trip, host, tie) {
    var w = trip.word, home = town(trip.home), tr, q, p; if (!w || !home) return false; if (trip.owes) { arrived(trip.owes, trip, host, home); delete trip.owes; }
    if (w.k === 'treaty') { tr = G.byId(list(), w.tr); if (tr && tr.talk) { tr.talk.here[home.id] = G.S.tick; tr.talk.next = today(); tr.at = host.id; trip.until = Math.max(trip.until, toDawn()); } return true; }
    if (w.k === 'table') { tr = G.byId(list(), w.tr); if (tr && tr.talk) { tr.talk.here[home.id] = G.S.tick; trip.until = G.S.tick + DAY * 3; } return true; }
    if (w.k === 'owed') { arrived(w, trip, host, home); return true; }
    if (w.k === 'hands') { host.badDay = G.S.tick; G.S.builds.filter(function (b) { return b.town === host.id && b.hurt > 0; }).slice(0, 4).forEach(function (b) { b.hurt = Math.max(0, b.hurt - 1.5); if (!b.hurt) delete b.hurt; }); K.warm(tie, 7); folk(host).forEach(function (z) { z.need.joy = Math.min(100, z.need.joy + 6); }); return true; }
    if (w.k === 'pupil') { p = crewOf(trip)[0]; if (p) { stay('pupil', p, home, host, { until: today() + YEAR, tr: w.tr, x: w.item }, trip); tell('learn', fill(one('pupil', W.life.pupil), { p: p.name, r: low(home.name), g: low(host.name), x: G.an(w.item) }), [p]); } return true; }
    if (w.k === 'post') { p = crewOf(trip)[0]; if (p) settleIn(p, home, host, trip); return true; }
    if (w.k === 'flee') return atGate(trip, host, home); if (w.k === 'word') { if (tie.press && tie.press.step === 'word' && !tie.press.said) spoken(tie, trip); return true; } return w.k === 'wed';
  };
  function arrived(w, trip, host, home) { var tr = G.byId(list(), w.tr), q = tr && tr.terms[w.i]; if (!q || q.k !== 'pay') return; q.paid = (q.paid || 0) + 1; q.missed = 0; believe(home, 1); K.warm(G.tie(home, host), 1); if (q.paid === 1 || yearly(0.5)) tell('trade', fill(one('paid', W.life.paid), { l: names(crewOf(trip)), g: sideWord(tr, q.by), r: low(host.name), n: '', x: many(w.item || q.item, w.n || q.n), t: tr.name }), crewOf(trip), false, tr); }

  /* ================================================================ those who live in a town that is not theirs
     For everybody else they are guests, as if their journey had not ended: G.trip finds it. */
  var stays = new Map(), staysOf = null;
  function abroad() { return G.S.abroad || (G.S.abroad = []); }
  function posts() { return G.S.posts || (G.S.posts = []); }
  function journey(id) {
    var q, t; if (!G.S || !id) return null; if (staysOf !== G.S) { staysOf = G.S; stays = new Map(); } t = stays.get(id); q = G.byId(G.S.posts || NONE, id) || G.byId(G.S.abroad || NONE, id); if (!q) { if (t) stays.delete(id); return null; }
    if (!t) stays.set(id, t = { id: id, k: 'walk', why: 'stay', home: q.from, to: q.at, crew: [q.p], st: 'stay', legs: [], leg: 0, i: 0, cargo: {}, news: [], since: q.since, until: 1e15, word: { k: 'stay' }, title: '', x: 0, y: 0 }); return t;
  }
  var trip0 = G.trip; G.trip = function (id) { return trip0(id) || journey(id); };
  function fetch(p, trip) { if (trip) trip.crew = trip.crew.filter(function (id) { return id !== p.id; }); p.at = null; p.leaving = null; }
  function stay(k, p, from, at, o, trip) { var q = Object.assign({ id: G.id(), k: k, p: p.id, from: from.id, at: at.id, since: G.S.tick, until: null }, o); abroad().push(q); fetch(p, trip); p.guest = q.id; G.homesChanged = true; return q; }
  /* They go home, the way they once came. If there is none anymore, they stay. True if they are on the road. */
  function homeward(q) {
    var p = person(q.p), from = town(q.from), at = town(q.at), t, l = G.S.posts.indexOf(q) >= 0 ? posts() : abroad(); if (!p || p.died !== undefined) { l.splice(l.indexOf(q), 1); return true; }
    if (from && at && p.town === at.id && !p.leaving && ((q.tries || 0) < 9 || G.rare(0.5))) { t = p.sick ? null : G.sendHome(from, at, [p], { k: 'home' }); if (t) { t.title = p.name + ', on the way home'; delete p.post; l.splice(l.indexOf(q), 1); return true; } } q.tries = (q.tries || 0) + 1; if (q.called === undefined) q.called = today(); if (today() - q.called > 3 * YEAR || !from) { p.guest = null; delete p.post; l.splice(l.indexOf(q), 1); G.homesChanged = true; return true; } return false;
  }
  function away() {
    abroad().slice().forEach(function (q) {
      var p = person(q.p), at = town(q.at), from = town(q.from), tie; if (!p || !at || p.guest !== q.id) { abroad().splice(abroad().indexOf(q), 1); return; } if (!from) { homeward(q); return; }
      if (q.k === 'pupil') { if (today() >= q.until || q.going) { if (!q.going) { q.going = 1; if (!knows(from, q.x) && G.learnFrom(from, at, q.x, 'learned', p, 'works')) tell('learn', fill(one('learned', W.life.learned), { p: p.name, r: low(from.name), g: low(at.name), x: G.an(q.x) }), [p]); else q.going = 1; } homeward(q); } else if ((tie = tieOf(at, from)) && tie.war) homeward(q); return; }
      tie = tieOf(at, from); if (tie && tie.war || list().some(function (t) { return t.st === 'talks' && t.after; })) return; if (q.going || G.since(q.since) > 0.6 && yearly(0.5)) { q.going = 1; homeward(q); } else if (G.since(q.since) > 4) { tell('peace', fill(one('stays', W.life.stays), { l: p.name, b: low(at.name) }), [p]); p.guest = null; abroad().splice(abroad().indexOf(q), 1); G.homesChanged = true; }
    });
  }

  /* ================================================================ ambassadors */
  G._.ambassador = function (a, b) { return (G.S.posts || NONE).filter(function (q) { return q.from === a.id && q.at === b.id; })[0] || null; };          // whom a has sent to b
  function sendPost(a, b, who) { var p = who || talkers(a, 3).filter(function (z) { return G.age(z) > 24 && G.age(z) < 62 && !(z.mate && z.kids.some(function (id) { var k = person(id); return k && G.age(k) < 14; })) && !(a.rule && a.rule.head === z.id); })[0], t; if (!p || pop(a) < 8) return null; t = G.sendSome(a, b, [p], { k: 'post' }); if (t) t.title = p.name + ', with two chests and a flag'; return t; }
  function settleIn(p, from, at, trip) {
    var old = G._.ambassador(from, at), q; if (old) return; q = { id: G.id(), p: p.id, from: from.id, at: at.id, since: G.S.tick, house: null, trust: Math.round(clamp(38 + G.tie(from, at).warmth * 0.25 + p.trait.kind * 14, 20, 80)), st: 'there', fond: 0, until: inDays(G.range(4, 10)) }; posts().push(q); fetch(p, trip); p.guest = q.id; p.post = q.id; G.homesChanged = true;
    tell('pact', fill(one(both(from, at, 'writing') ? 'there' : 'guest', both(from, at, 'writing') ? W.post.there : W.post.guest), { p: p.name, a: calledT(from), b: low(at.name) }), [p], true); G.emit('post', { post: q, what: 'there' }); K.warm(G.tie(from, at), 3);
  }
  function posting() {
    posts().slice().forEach(function (q) {
      var p = person(q.p), at = town(q.at), from = town(q.from), tie, w, l, n, k; if (!p || !at || !from || p.guest !== q.id || at === from) { l = posts(); l.splice(l.indexOf(q), 1); if (p) { if (p.post === q.id) delete p.post; if (p.guest === q.id) p.guest = null; } return; }
      tie = G.tie(from, at); w = { p: p.name, a: calledT(from), b: low(at.name), n: count(Math.max(2, Math.round(G.since(q.since)))) }; if (p.home) q.house = p.home;
      if (q.st === 'called home' || q.st === 'sent away') { n = q.why; if (homeward(q)) { if (W.post[n]) tell(n === 'freed' ? 'peace' : 'pact', fill(one('post' + n, W.post[n]), w), [p]); G.emit('post', { post: q, what: 'home' }); } return; }
      if (q.st === 'held') { if (!tie.war && !list().some(function (t) { return t.st === 'talks' && t.after; }) && yearly(0.9)) { q.st = 'called home'; q.why = 'freed'; } return; }
      if (G.oneCountry(from, at)) { q.st = 'called home'; q.why = 'done'; return; }
      n = G.today().passed / YEAR; q.trust = Math.round(clamp(q.trust + (tie.row ? -3 : 5) * n + (p.trait.kind - 0.5) * 4 * n, 0, 100) * 10) / 10; q.fond = Math.round(clamp(q.fond + (5 + p.trait.playful * 7 + (tie.warmth - 50) / 9) * n, 0, 100) * 10) / 10; K.warm(tie, 1.4 * n);
      l = K.adults(at); if (l.length && G.chance(0.3 * G.share())) { k = G.pick(l); G.bond(p, k, 7); G.bond(k, p, 6); }
      if (tie.row && !tie.press) { tie.row.heat -= 1.7 * Math.min(1, G.share()) * (0.4 + q.trust / 90); if (tie.row.heat < 26 && tie.row.id !== 'free') { settle(tie, one('calms', W.post.calms), w); return; } }
      if (tie.press && tie.press.by === at.id && /embargo|word/.test(tie.press.step) && !q.saw) { q.saw = 1; from.warned = G.S.tick; tell('row', fill(one('sees', W.post.sees), w), [p]); G.emit('post', { post: q, what: 'sees' }); } else if (!tie.press) delete q.saw;
      if (yearly(0.16)) { tell('talk', fill(one('cooks', W.post.cooks), Object.assign(w, { n: G.pick(['seventh', 'tenth', 'ninth', 'second']) })), [p]); folk(at).slice(0, 8).forEach(function (z) { z.need.joy = Math.min(100, z.need.joy + 6); }); return; }
      if (q.fond > 72 && yearly(0.4)) { if (G.chance(0.3)) { k = l.filter(function (z) { return z !== p; }).sort(function (x, y) { return (p.bond[y.id] || 0) - (p.bond[x.id] || 0); })[0]; tell('pact', fill(one('poststays', W.post.stays), Object.assign(w, { q: k ? k.name : 'Somebody' })), [p]); delete p.post; p.guest = null; posts().splice(posts().indexOf(q), 1); G.homesChanged = true; G.emit('post', { post: q, what: 'stays' }); return; } q.st = 'called home'; q.why = 'fond'; return; }
      if (yearly(0.012 + (tie.warmth < 45 ? 0.02 : 0) + p.trait.curious * 0.012)) { q.st = 'sent away'; q.why = 'caught'; q.trust = 0; if (!tie.row && !tie.war) K.quarrel(tie, 'ear', { a: low(at.name), b: low(from.name), x: p.name, by: at.id, of: from.id }, 0.2); G.emit('post', { post: q, what: 'caught' }); return; }
      if (today() >= q.until || G.age(p) > 74) { q.st = 'called home'; q.why = 'done'; }
    });
  }
  G.on('death', function (e) { var p = e && e.p, q; if (!p || !G.S.posts) return; q = G.S.posts.filter(function (z) { return z.p === p.id; })[0]; if (q) { posts().splice(posts().indexOf(q), 1); tell('death', fill(one('postdies', W.post.dies), { p: p.name, a: low((town(q.from) || { name: 'home' }).name), b: low((town(q.at) || { name: 'there' }).name), n: count(Math.max(2, Math.round(G.since(q.since)))) }), []); } if (G.S.abroad) G.S.abroad = G.S.abroad.filter(function (z) { return z.p !== p.id; }); });

  /* ================================================================ warmth
     It goes back, over about ten years, to what fits these two: how alike they are, what they trade, whether they share a border, what they have signed, and who has done what to whom. */
  G.fitting = true;
  function faded(tick, n) { return tick === undefined || tick === null ? 0 : Math.max(0, 1 - G.since(tick) / n); }
  function fits(q, a, b) {
    var s = 42 + R.kindred(a, b) * 24 + (G.hash(q.a, q.b, 77) - 0.5) * 18, l = between(a, b), held = l.filter(holds), S = G.S, r = q.wronged, x;
    s += Math.min(8, held.reduce(function (n, t) { return n + Math.min(3, t.terms.length); }, 0) * 2) + Math.min(5, q.trades * 0.25 * faded(q.traded, 6)); if (held.some(function (t) { return t.hard > 0.4; })) s -= 9;
    if (r) s -= 15 * faded(r.since, 25); S.wars.forEach(function (w) { if (isIn(w.a, a) && isIn(w.b, b) || isIn(w.a, b) && isIn(w.b, a)) s -= 15 * faded(w.until, 32); });
    if (q.line) s += q.line.st === 'agreed' ? 2 : q.line.st === 'claimed' ? -7 : 0; if (q.row) s -= 6; if (q.closed) s -= 10; if (q.press) s -= 6; if (G.oneCountry(a, b)) s += 13; else if (G.sameSide && G.sameSide(a, b)) s += 8; if (S.league && S.league.towns.indexOf(a.id) >= 0 && S.league.towns.indexOf(b.id) >= 0) s += 3;
    [a, b].forEach(function (t) { if (law('open', t)) s += 1.6; if (law('shut', t)) s -= 3; if (law('secret', t)) s -= 1.6; if (law('guests', t)) s += 1.2; }); if (law('measure', a) && law('measure', b)) s += 1.2; if (a.under && a.under.to === b.id || b.under && b.under.to === a.id) s -= 10;
    x = cousins(q, a, b); s += Math.min(6, x * 0.7); if (G._.ambassador(a, b) || G._.ambassador(b, a)) s += 2.5; return Math.round(clamp(s, 4, 93) * 10) / 10;
  }
  var kinAt = {}, kinOf = null;
  function cousins(q, a, b) {                                                // family on the other side, counted once a year
    var k = q.a + '|' + q.b, e; if (kinOf !== G.S) { kinOf = G.S; kinAt = {}; } e = kinAt[k]; if (e && today() - e[0] < 300) return e[1]; var n = G.S.people.filter(function (p) { return p.town === a.id && !p.guest && p.kids.concat([p.mom, p.dad]).some(function (id) { var z = id && person(id); return z && z.town === b.id; }); }).length; kinAt[k] = [today(), n]; return n;
  }
  function warmth() {
    var S = G.S, k, q, a, b, r = 1 - Math.pow(0.5, G.today().passed / (YEAR * 3.2)), i = 0, d = today(); for (k in S.ties) { q = S.ties[k]; a = town(q.a); b = town(q.b); i++; if (!a || !b || a === b || q.war) continue; if (q.fit === undefined || (Math.floor(S.tick / DAY) + i) % 3 === 0) q.fit = fits(q, a, b); q.warmth = Math.round(clamp(q.warmth + (q.fit - q.warmth) * r, 0, 100) * 1000) / 1000; }
  }
  /* What does them good does less of it when they are close already. */
  G.warmRoom = function (q) { return q.fit === undefined ? 1 : clamp(1 - (q.warmth - q.fit - 2) / 24, 0.08, 1); };
  G.on('voyage', function (e) { var t = e && e.ship, q; if (t && t.why === 'trade' && e.what === 'home' && t.to) { q = tieOf(town(t.home), town(t.to)); if (q) q.traded = G.S.tick; } });

  /* ================================================================ a border: where the land of two towns meets */
  function near(a, b) { return R.away(a, b) < (G.lands.reach(a) + G.lands.reach(b)) * 1.22; }
  /* What lies in the middle between them, and whether it is worth a quarrel. Asked once, and kept: hills do not move. */
  function newLine(q) {
    var a = town(q.a), b = town(q.b), P = G.P, ax, ay, dx, dy, d, f, i, j, x, y, n = {}, k, sea = 0, s, l, ha; if (!a || !b) return null; ax = (a.cx || 0) * P.CW + a.camp.x; ay = (a.cy || 0) * P.CH + a.camp.y; dx = P.dx(ax, (b.cx || 0) * P.CW + b.camp.x); dy = (b.cy || 0) * P.CH + b.camp.y - ay; d = Math.sqrt(dx * dx + dy * dy) || 1;
    for (i = 1; i < 10; i++) { k = G.lands.ground(Math.floor(P.wrap(ax + dx * i / 10) / 8), Math.floor((ay + dy * i / 10 - P.TOP) / 8)); if (k & 64) sea++; } if (sea > 3) return null;          // there is a sea between them, and nobody puts a stone into the sea
    ha = G.lands.reach(a); f = clamp(ha / Math.max(1, ha + G.lands.reach(b)), 0.2, 0.8); x = P.wrap(ax + dx * f); y = ay + dy * f;
    for (j = -4; j <= 4; j++) for (i = -4; i <= 4; i++) { k = G.lands.ground(Math.floor(P.wrap(x + i * 8) / 8), Math.floor((y + j * 8 - P.TOP) / 8)); k = k & 64 ? 'sea' : k & 15; n[k] = (n[k] || 0) + 1; }
    s = { ore: ((n[G.T.CLIFF] || 0) + (n[G.T.GRAVEL] || 0)) * 1.5, wood: (n[G.T.WOODS] || 0) * 0.8, soil: ((n[G.T.MEADOW] || 0) + (n[G.T.GARDEN] || 0)) * 0.9, water: ((n[G.T.SHALLOW] || 0) + (n[G.T.DEEP] || 0)) * 3, open: 14 }; k = Object.keys(s).sort(function (u, v) { return s[v] - s[u]; })[0];
    if (k === 'open' && G.hash(q.a, q.b, 5) > 0.4) k = 'water'; l = W.place[k]; q.line = { st: 'open', since: G.S.tick, stones: 0, by: null, what: k, x: Math.round(x), y: Math.round(y), dx: Math.round(-dy / d * 100) / 100, dy: Math.round(dx / d * 100) / 100, words: K.fill(l[Math.floor(G.hash(q.a, q.b, 9) * l.length)], { o: 'copper' }).replace(/ with the copper$/, G.S.known.iron ? ' with the iron' : G.S.known.copper ? ' with the copper' : ' with the good stone') }; return q.line;
  }
  function agree(q, by) { var l = q.line || newLine(q); if (!l) return; l.st = 'agreed'; l.since = G.S.tick; l.stones = Math.max(l.stones || 0, G.int(5, 13)); l.by = by || null; G.emit('border', { tie: q, what: 'agreed' }); }
  /* Where the stones stand: [{x, y}] on the planet. For whoever draws them. */
  G._.borderStones = function (q) { var l = q && q.line, out = [], i, r, P = G.P; if (!l || !l.stones) return out; for (i = 0; i < l.stones; i++) { r = (i - (l.stones - 1) / 2) * 9; out.push({ x: Math.round(P.wrap(l.x + l.dx * r + (G.hash(q.a, q.b, i) - 0.5) * 5)), y: Math.round(l.y + l.dy * r + (G.hash(q.b, q.a, i + 40) - 0.5) * 5) }); } return out; };
  function lines() {
    var S = G.S, k, q, a, b, l, g, r, n, m; for (k in S.ties) {
      q = S.ties[k]; a = town(q.a); b = town(q.b); if (!a || !b || q.war || G.oneCountry(a, b)) continue; l = q.line;
      if (!l) { if (q.nomeet > today() || !yearly(0.5)) continue; if (pop(a) < 6 || pop(b) < 6 || !near(a, b) || !newLine(q)) { q.nomeet = today() + 3 * YEAR; continue; } G.emit('border', { tie: q, what: 'open' }); continue; }
      if (l.st === 'open' && !q.row && !q.press) {                             // at first people cut wood on both sides. Then it is worth something
        n = 0.045 * ({ ore: 1.7, soil: 1.1, water: 1.2, wood: 1.1, open: 0.5 }[l.what] || 1) * (1 + (mind(a).own + mind(b).own) / 120) * (q.warmth > 66 ? 0.5 : q.warmth < 45 ? 1.6 : 1); if (Math.max(G.eraOf(a).id, G.eraOf(b).id) < 2 || !yearly(n)) continue;
        if (q.warmth > 58 && G.chance(0.35)) { agree(q, null); tell('pact', K.fill(one('lineend', W.rows.border.end), { x: l.words, a: low(a.name), b: low(b.name) }), []); continue; } l.st = 'claimed'; l.since = S.tick; if (G.chance(0.5)) { g = a; r = b; } else { g = b; r = a; } G.emit('border', { tie: q, what: 'claimed' }); K.quarrel(q, 'border', { a: low(g.name), b: low(r.name), x: l.words, by: g.id, of: r.id }, 0.26 + (l.what === 'ore' ? 0.16 : 0));
      } else if (l.st === 'claimed' && !q.row && !q.press && yearly(0.22)) {    // it has only gone quiet about it
        n = G.rnd(); g = G.chance(0.5) ? a : b; r = g === a ? b : a; m = third(a, b);
        if (n < 0.3) { n = G.int(4, 11); agree(q, null); tell('pact', K.fill(one('voted', W.line.voted), { x: l.words, g: calledT(g), r: calledT(r), n: count(n), m: count(G.int(1, n - 1)) }), [], true); } else if (n < 0.5 && m) { agree(q, null); tell('pact', K.fill(one('linejudged', W.line.judged), { c: low(m.name), x: l.words, a: low(a.name), b: low(b.name) }), [], true); }
        else if (n < 0.68 && fed(r) > 55 && !between(a, b).some(function (t) { return t.terms.length > 3; })) { n = G.int(4, 8); write(r, g, [{ k: 'land', by: 'b', n: 0.08, x: l.words }, { k: 'pay', by: 'a', item: purse(speaker(r), a) || best(speaker(r)), n: G.int(5, 9) }], { why: 'border', years: n, text: one('sold', W.line.sold).replace(/\{g\}/g, calledT(g)).replace(/\{r\}/g, calledT(r)).replace(/\{x\}/g, l.words).replace(/\{n\}/g, count(n)) }); } else K.quarrel(q, 'border', { a: low(g.name), b: low(r.name), x: l.words, by: g.id, of: r.id }, 0.3);
      } else if (l.st === 'agreed' && l.stones && !q.row && !q.press && yearly(0.012 * (q.warmth < 50 ? 1.8 : 1))) { g = G.chance(0.5) ? a : b; r = g === a ? b : a; G.emit('border', { tie: q, what: 'moved' }); K.quarrel(q, 'moved', { a: low(g.name), b: low(r.name), x: l.words, by: g.id, of: r.id }, 0.1); }
    }
  }

  /* ================================================================ quarrels: how they are asked about here */
  Object.keys(W.rows).forEach(function (id) { var r = W.rows[id], q = { deep: r.deep, when: function () { return false; } }; Object.defineProperty(q, 'text', { enumerable: true, get: function () { return one('row' + id, r.text); } }); Object.defineProperty(q, 'end', { enumerable: true, get: function () { return one('end' + id, r.end); } }); K.rows[id] = q; });
  Object.assign(K.war.NAME, { border: 'War of the Stones', moved: 'War of the Third Stone', broken: 'War of the Broken Word', ear: 'War of the Closed Door', old: 'War of the Grandchildren', wire: 'War of the Lost Word', gate: 'War of the Shut Gate' });
  Object.assign(K.war.AFTER, { border: 'The stones have been set again, a little to one side.', moved: 'The third stone is part of a wall now.', broken: 'The paper it was about has not survived it.', ear: 'The door is still there, and has a new lock.', old: 'It will be told differently from now on, on both sides.', wire: 'Nobody has ever found out what the sentence had been.', gate: 'The gate has burned down.' });
  /* What does not come up between two who have settled it in writing. */
  var SETTLED = { price: ['price', 'grain', 'debt'], same: ['grain', 'debt', 'price'], border: ['wood', 'hill', 'border'], pass: ['road'], dig: ['ore', 'stone'], out: ['call'], aid: ['hunger'], market: ['goat'] };
  G.noRow = function (tie, id) { var a = town(tie.a), b = town(tie.b), k; if (tie.line && tie.line.st === 'agreed' && (id === 'wood' || id === 'hill')) return true; for (k in SETTLED) if (SETTLED[k].indexOf(id) >= 0 && find(k, a, b)) return true; return false; };
  function settle(q, how, w) { var was = q.row; if (!was) return; quiet = true; K.settled(q, G.cap(K.fill(how, w).trim())); quiet = false; if (q.press) relax(q, 'settled'); }
  var quiet = false;

  /* ================================================================ between a quarrel and a war
     Cold words, a closed gate, nothing sold anymore, a last word with a day on it. js/49-laws.js asks every morning of a quarrel; true: there is nothing more to say about it today. */
  var STEPS = ['cold', 'shut', 'embargo', 'word'], PACE = { cold: 0.32, shut: 0.3, embargo: 0.5 };
  function weight(t, o) { return G.weighFriends ? G.weighFriends(t, o) : 0; }
  function wants(q, g, r) {                                                    // what would have to be said or done
    var w = q.row, n = w.n || {}, id = w.id, i; if (id === 'free') return n.from === g.id ? { k: 'free' } : { k: 'sorry' }; if (id === 'belong') return n.a === low(g.name) ? { k: 'belong' } : { k: 'sorry' }; if (/^(border|moved)$/.test(id) && q.line) return { k: 'border', x: q.line.words };
    if (id === 'idol' || (i = idolAt(r, g))) { i = i || idolAt(r, g); if (i) return { k: 'back', x: i.name }; } if (G.MATTER[id] && n.item && n.by === g.id && id !== 'price' && rich(r, n.item) && !q.dig) return { k: 'dig', item: n.item, x: stuffWord(n.item) };
    if (/^(debt|grain|broken|pay|price|old|night)$/.test(id)) return { k: 'pay', item: best(r), n: G.int(6, 12) }; if (/^(secret|fence|gate|call|plight)$/.test(id)) return { k: 'open' }; if (/^(smoke|light|dust|wood|fish|hill|seam)$/.test(id)) return { k: 'stop' }; return { k: 'sorry' };
  }
  function wantWords(q, g, r, w) { return K.fill(W.want[w.k] || W.want.sorry, { g: calledT(g), r: calledT(r), x: w.k === 'pay' ? many(w.item, w.n) : w.x || '', n: '' }).replace(/ +/g, ' ').replace(/^The /, 'the '); }
  function presser(q, a, b) { var n = (q.row.n || {}).by, t; if (q.row.id === 'free') return town(q.row.n.from) || a; if (n) { t = town(n); if (t === a || t === b) return t; } return K.kind(a) + G.rnd() * 0.3 < K.kind(b) + G.rnd() * 0.3 ? a : b; }
  function press(q, g, r, step) {
    var S = G.S, p = q.press, fresh = !p; if (!p) p = q.press = { by: g.id, step: step, since: S.tick, wants: wants(q, g, r), until: null, at: S.tick }; p.step = step; p.at = S.tick; if (step !== 'cold' && !q.closed) { q.closed = true; K.warm(q, -6); } K.warm(q, fresh ? -4 : -3); if (step === 'word') return p;
    tell('row', fill(one('press' + step, W.press[step]), { g: calledT(g), r: calledT(r) }), [K.headOf(g)], step !== 'cold'); if (step === 'embargo' && q.dig && q.dig.by === r.id) q.dig.shut = 1; if (step === 'shut') G.emit('row', { tie: q }); G.emit('press', { tie: q, what: step, by: g }); return p;
  }
  function relax(q, how) { var p = q.press, S = G.S; if (!p) return; delete q.press; if (q.dig && q.dig.shut && !q.war) delete q.dig.shut; if (!q.war && !q.row) q.closed = false; G.emit('press', { tie: q, what: 'over', by: town(p.by), how: how }); S.trips.forEach(function (t) { if (t.word && t.word.k === 'word' && t.st === 'stay') t.until = Math.min(t.until, S.tick + 60); }); }
  /* How much one of them needs what the other one has, 0..1. */
  function needs(t, o) { var n = 0, q = tieOf(t, o); G.lackOf(t).slice(0, 3).forEach(function (L) { if (rich(o, L.item)) n += L.n * 0.35; }); if (q && q.dig && q.dig.by === t.id) n += 0.2; if (q) n += Math.min(0.2, q.trades / 80); if (fed(t) < 45) n += 0.25; return Math.min(1, n); }
  function mayFight(g, r) { var S = G.S; return !S.noWar && G.warRoom(g, r, 7) && K.war.size(g) >= 8 && K.war.size(r) >= 6 && K.war.armed(g) && K.war.volunteers(g).length >= 3 && !(G.keepsPeace && G.keepsPeace(tieOf(g, r))); }
  G.pressOn = function (q) {
    var S = G.S, r = q.row, a = town(q.a), b = town(q.b), p = q.press, g, o, n, v; if (!a || !b || q.war) return false; if (p && !town(p.by)) { delete q.press; p = null; }
    if (!r) { if (p) relax(q, 'settled'); return false; } if (courted(q, a, b)) return true;
    if (!p) { if (G.oneCountry(a, b) && r.id !== 'free' || !(q.closed || r.heat > 54 || r.deep > 0.56) || G.since(r.since) < 0.15 || !G.rare(0.21 * (0.6 + (r.deep || 0)) * (law('last', a) || law('last', b) ? 0.6 : 1) * (find('truce', a, b) ? 0.4 : 1))) return false; g = presser(q, a, b); press(q, g, g === a ? b : a, 'cold'); return false; }
    g = town(p.by); o = g === a ? b : a; if (r.heat < 45) r.heat += 0.6 * G.share(); if (p.step === 'word') return lastWord(q, p, g, o);
    if (G.S.tick - p.at < DAY * 1.5 && G.share() > 0.5 || !G.rare(PACE[p.step] * (0.7 + (r.deep || 0) * 0.7) * (1 - mind(g).peace / 220))) { if (p.step === 'embargo' && G.rare(0.03 + needs(o, g) * 0.1)) { yields(q, p, g, o, 'yields'); return true; } if (p.step !== 'cold' && G.rare(0.022 + needs(g, o) * 0.05)) { tell('row', fill(one('lifted', W.press.lifted), { g: calledT(g) }), []); r.heat = Math.min(r.heat, 40); q.closed = false; relax(q, 'lifted'); return true; } return false; }
    n = STEPS[STEPS.indexOf(p.step) + 1]; if (n !== 'word') { press(q, g, o, n); return false; }
    if (S.noWar ? p.asked : (!mayFight(g, o) || S.trips.length > 7 + S.towns.length / 2)) { if (G.rare(0.05)) { tell('row', fill(one('tired', W.press.tired), { g: calledT(g), r: calledT(o) }), []); settle(q, '', {}); return true; } return false; }
    if (G.S.trips.some(function (t) { return t.word && t.word.k === 'word' && t.home === g.id; })) return false; v = wayOf(g, o); press(q, g, o, 'word'); p.asked = S.tick; p.wants = wants(q, g, o); p.meant = S.noWar ? false : G.chance(clamp(0.82 + (might(g) / Math.max(3, might(o)) - 1) * 0.2 - mind(g).peace / 170 + (kindOf(g) === 'strong' ? 0.2 : 0) + (r.deep || 0) * 0.24 + weight(g, o) * 0.5 - (law('last', g) ? 0.3 : 0), 0.12, 0.92));
    if (v === 'walk') { v = go(g, o, { k: 'word' }, 1, ', with a last word'); if (v) return false; } spoken(q, null); return false;
  };
  /* It has been said. From now on there is a day. */
  function spoken(q, trip) {
    var p = q.press, g = town(p.by), r = town(q.a === g.id ? q.b : q.a), s = seasonAt(r), left = YEAR / 4 - today() % (YEAR / 4), x = trip && crewOf(trip)[0] || K.headOf(g); if (left < 40) { left += YEAR / 4; s = (s + 1) % 4; } p.said = G.S.tick; p.until = Math.round(today() + left); p.day = s;
    tell('row', fill(one('word', W.press.word), { g: calledT(g), r: calledT(r), x: x ? x.name : 'Somebody', w: wantWords(q, g, r, p.wants), day: W.day[s] }).replace(/Until until/g, 'Until').replace(/until until/g, 'until'), [x, K.headOf(r)], true); G.emit('press', { tie: q, what: 'word', by: g });
  }
  function lastWord(q, p, g, r) {
    var S = G.S, u, n, w = { g: calledT(g), r: calledT(r) }, l, c, v, x; if (!p.said) { if (!S.trips.some(function (t) { return t.word && t.word.k === 'word' && t.home === g.id; })) spoken(q, null); return true; }
    if (today() < p.until) {                                                   // the other one thinks about it, and not for long
      if (p.answered || S.tick - p.said < DAY * 0.4 || !G.chance(clamp(0.09 * leap(), 0.09, 0.75))) return true; p.answered = 1; n = might(g) / Math.max(3, might(r)); u = { sorry: 0.22, open: 0.16, stop: 0.12, pay: 0, dig: 0.02, back: 0.16, border: -0.06, free: 0.04, belong: -0.4 }[p.wants.k] || 0;
      if (R.ask(r, function (z) { return u - 0.2 + (n - 1) * 0.42 + needs(r, g) * 0.4 + G.idealsOf(z).peace / 150 - z.trait.hardy * 0.35 + (z.trait.kind - 0.5) * 0.3 - (kindOf(r) === 'strong' ? 0.3 : 0) - weight(r, g) + (r.warned !== undefined ? 0.08 : 0) + G.range(-0.24, 0.24); }).ok) { yields(q, p, g, r, 'yields'); return true; }
      if (G.chance(0.46)) { x = haggleWord(q, p, g, r); if (x) { q.press.offered = 1; yields(q, x, g, r, 'offers'); return true; } }
      c = S.towns.filter(function (t) { var e = tieOf(t, r); return t !== g && t !== r && e && !e.closed && !e.war && (G.sameSide(t, r) || find('stand', t, r) || e.warmth > 66) && !G.oneCountry(t, g) && pop(t) > 6; })[0]; if (c && G.chance(0.6)) { tell('row', fill(one('friends', W.press.friends), Object.assign({ c: low(c.name) }, w)), []); K.warm(G.tie(c, r), 3); if (!find('stand', c, r) && !G.oneCountry(c, r) && G.chance(0.6)) write(r, c, [{ k: 'stand', by: null }], { why: 'fear', years: G.int(4, 9) }); if (G.chance(0.4)) p.meant = false; }
      return true;
    }
    l = K.fill(one('passes', W.press.passes), Object.assign({ day: G.cap(W.theday[p.day || 0]) }, w)); if (S.noWar) { q.row.heat = 52; p.step = 'embargo'; p.at = S.tick; delete p.said; delete p.until; delete p.answered; return true; }
    if (p.meant && mayFight(g, r) && !calledOff(q, g, r)) { if (!G.roadTo(g, r)) v = null; else { q.closed = true; q.row.heat = Math.max(q.row.heat, 108); v = K.war.decide(g, r, q); } if (v && v.yes) { q.asked = G.inYears(2); delete q.press; K.war.declare(q, g, r, G.cap(l) + ' ' + v.text); return true; } if (v) { tell('war', l + ' ' + v.text, [], true); G.emit('war', { tie: q, what: 'no', by: g }); believe(g, -5); q.row.heat = Math.min(q.row.heat, 46); q.closed = false; relax(q, 'no'); return true; } }
    if (!q.press) return true; tell('row', l + ' ' + K.fill(one('bluff', W.press.bluff), Object.assign({ day: G.cap(W.theday[p.day || 0]) }, w)), [], true); believe(g, -8); q.row.heat = Math.min(q.row.heat, 40); q.closed = false; relax(q, 'bluff'); G.emit('press', { tie: q, what: 'bluff', by: g }); return true;
  }
  /* Not that, but this: something else that would do. */
  function haggleWord(q, p, g, r) { var x = p.wants.k, l = [], c = look(speaker(r), speaker(g)); if (x !== 'pay' && fed(r) > 50) l.push({ k: 'pay', item: best(r), n: G.int(6, 10) }); if (x !== 'sorry') l.push({ k: 'sorry' }); if (q.line && q.line.st !== 'agreed') l.push({ k: 'line' }); if (!l.length) return null; x = G.pick(l); return R.ask(g, function (z) { return (x.k === 'sorry' ? -0.1 : 0.12) + (c.w - 40) / 160 + G.idealsOf(z).peace / 160 + G.range(-0.25, 0.25); }).ok ? { by: p.by, wants: x } : null; }
  /* The other side does it. What was asked for becomes a treaty, if it is something that lasts. */
  function yields(q, p, g, r, how) {
    var w = p.wants, l = [], t = null, row = q.row, S = G.S, free; if (w.k === 'dig') l.push({ k: 'dig', by: 'b', item: w.item }); if (w.k === 'pay') l.push({ k: 'pay', by: 'b', item: w.item, n: w.n }); if (w.k === 'line') l.push({ k: 'border', by: null }); if (w.k === 'border' && q.line) l.push({ k: 'land', by: 'b', n: 0.07, x: q.line.words }); if (G.chance(0.6) && l.length) l.push({ k: 'truce', by: null, n: 4 });
    if (w.k === 'belong') { settle(q, one(how, W.press[how]), { g: calledT(g), r: calledT(r) }); t = G.realmOf(g); if (t) R.enter(t, r, 'won', 32); else { t = R.found(g, [r], 'won'); G.emit('realm', { realm: t, what: 'born', town: g }); } believe(r, 0); return; }
    if (w.k === 'back') G.giveBackIdol(r, g, 'back'); free = w.k === 'free' && row && row.id === 'free'; settle(q, one(how, W.press[how]), { g: calledT(g), r: calledT(r) }); q.closed = false; if (free && g.under && g.under.to === r.id) g.under = null; G.emit('press', { tie: q, what: how, by: g });
    if (l.length && !G.oneCountry(g, r) && speaker(g) !== speaker(r)) write(g, r, l, { why: 'word', years: G.int(3, 8), text: one('pressed', W.pressed).replace(/\{g\}/g, calledT(r)), hard: 0.2 });
  }
  /* Two heads have a wire of their own, and somebody picks it up in the night. */
  function calledOff(q, g, r) { var x = K.headOf(g); if (!q.wire || q.wire.used !== undefined && G.since(q.wire.used) < 25 || !G.chance(0.7)) return false; q.wire.used = G.S.tick; tell('peace', fill(one('phone', W.press.phone), { a: low(g.name), b: low(r.name), r: low(r.name), g: low(g.name), x: x ? x.name : 'Somebody' }), [x], true); settle(q, '', {}); return true; }
  G.on('peace', function (e) { var q = e && e.tie; if (q && q.press && !quiet) relax(q, 'settled'); if (q && (e.was === 'border' || e.was === 'moved') && q.line && q.line.st !== 'agreed') agree(q, null); });
  /* Whoever has closed a gate, and whoever is a friend of theirs, sells nothing. js/48-voyage.js asks. */
  G.noTrade = function (a, b) { var S = G.S, k, q, g, r; for (k in S.ties) { q = S.ties[k]; if (!q.press || !/embargo|word/.test(q.press.step)) continue; g = town(q.press.by); r = town(q.a === q.press.by ? q.b : q.a); if (!g || !r) continue; if (r === a && G.sameSide(g, b) && g !== b || r === b && G.sameSide(g, a) && g !== a) return true; } return !!(S.league && S.league.barred && (S.league.barred.id === a.id || S.league.barred.id === b.id)); };
  G.promisedAway = function (o, t, item) { var l = list(), i, q; for (i = 0; i < l.length; i++) if (l[i].st === 'holds') { q = l[i].terms.filter(function (z) { return z.k === 'only' && z.item === item; })[0]; if (q && isOn(l[i][q.by], o) && !isOn(l[i][other(l[i], q.by)], t) && !G.oneCountry(o, t)) return true; } return false; };
  /* What traders take along because it is written down: a fixed measure of a fixed thing, and nothing that belongs to somebody else. */
  var rare0 = G.rareGoods; G.rareGoods = function (from, to, out) {
    var k, f; rare0(from, to, out); for (k in out) if (G.promisedAway(from, to, k)) { from.stock[k] = stock(from, k) + out[k]; delete out[k]; }
    f = find('price', from, to); if (!f) return; k = isOn(f.tr[f.q.by], from) ? [f.q.item, f.q.n] : [f.q.item2, f.q.m]; if (stock(from, k[0]) < k[1] + 4) return; out[k[0]] = (out[k[0]] || 0) + k[1]; from.stock[k[0]] -= k[1];
  };
  var nearer0 = G.nearer; G.nearer = function (a, b) { return nearer0(a, b) * (find('market', a, b) ? 0.76 : 1) * (find('pass', a, b) ? 0.88 : 1) * (find('same', a, b) ? 0.92 : 1); };

  /* ================================================================ war, and the table after it */
  G.standsBy = function (c, o, foe, why, attack) { if (why !== 'realm' && find('out', c, foe) && G.chance(0.85)) return null; return (!attack && find('stand', c, o, c) ? 0.42 : 0) + (find('out', c, foe) ? -0.3 : 0); };
  function warLand(q) { var l = q.line; return l && l.words || null; }
  G.on('war', function (e) {
    var q = e && e.tie, S = G.S, w, a, b, g; if (!q || !S.treaties) return; a = town(q.a); b = town(q.b); if (!a || !b) return; w = q.war;
    if (e.what === 'begins' && w) {
      g = town(w.by); delete q.press; between(a, b).slice().forEach(function (tr) { var z = tr.terms.filter(function (y) { return y.k === 'truce'; })[0]; if (tr.st === 'talks') { gone(tr); return; } if (z) G._.breakTreaty(tr, of(tr, g), 'proud', z); else over(tr, 'war'); });
      posts().slice().forEach(function (p) { var x = town(p.from), y = town(p.at), l; if (!x || !y || !(isIn(x.id, speaker(a)) && isIn(y.id, speaker(b)) || isIn(x.id, speaker(b)) && isIn(y.id, speaker(a))) || p.st !== 'there') return; l = { p: (person(p.p) || { name: 'Somebody' }).name, a: calledT(x), b: low(y.name) }; if (G.chance(0.34 + (kindOf(y) === 'strong' ? 0.3 : 0) - (p.trust - 50) / 200)) { p.st = 'held'; tell('war', fill(one('held', W.post.held), l), [person(p.p)], true); G.emit('post', { post: p, what: 'held' }); } else { p.st = 'called home'; p.why = 'warhome'; } });
      if (S.league && S.league.towns.indexOf(g.id) >= 0 && S.league.house && S.league.house.court) { S.league.barred = { id: g.id, since: S.tick }; tell('pact', fill(one('leagueout', W.league.out), { g: calledT(g), l: S.league.name }), [], true); }
    } else if (e.what === 'friends' && w) broken2(q, w); else if (e.what === 'fought' && e.trip && w) caught(e.trip, q, w); else if (e.what === 'peace') toTable(q, e, a, b); else if (e.what === 'free') { dirty = true; }
  });
  function broken2(q, w) {                                                      // who had promised to come, and who came although they had promised not to
    Object.keys(w.with || {}).forEach(function (id) { var o = town(+id), foe = town(q.a === +id ? q.b : q.a), begun = w.by === +id; w.with[id].forEach(function (e) { var c = town(e.town), f, x; if (!c || !o || !foe || e.seen) return; e.seen = 1; if (e.how === 'sorry') { f = !begun && find('stand', c, o, c); if (f && !/few|far|hungry/.test(e.words || '')) G._.breakTreaty(f.tr, of(f.tr, c), 'cold', f.q); } else { f = find('out', c, foe); if (f) G._.breakTreaty(f.tr, of(f.tr, c), 'cold', f.q); x = !begun && find('stand', c, o, c); if (x) { believe(c, 5); if (e.how === 'band') tell('war', fill(one('stood', W.life.stood), { g: calledT(c), r: low(o.name), t: x.tr.name }), []); } } }); });
  }
  /* What a prisoner had in the hand and on the back hangs in the stores of the others from now on. */
  function handOver(p, from, at) {
    p.armed = undefined; p.took = undefined; if (!p.gear || !G.putGear) return; ['hand', 'back'].forEach(function (s) {
      var id = p.gear && p.gear[s], own = p.gear && p.gear.of && p.gear.of[s]; if (!id || !/^(musket|sword|bow|stone_spear|wooden_spear|shield)$/.test(id)) return; G.putGear(p, s); if (own || !(stock(from, id) >= 1)) return;
      from.stock[id]--; if (!(from.stock[id] > 0)) delete from.stock[id]; inTown(at, function () { G.addStock(id, 1); });
    });
  }
  /* Whoever lies there when the others run is taken in, and locked in. */
  function caught(t, q, w) {
    var f = t.fight, at = town(t.to), from = town(t.home), l; if (!f || f.won !== 'd' || !at || !from || !G.chance(0.5)) return; l = f.a.map(person).filter(function (p) { return p && f.hp[p.id] === 0 && p.town === at.id && !p.at && !(G.friendsHome && G.friendsHome(p)); }).slice(0, 2); if (!l.length || t.crew.length - l.length < 1) return;
    f.held = l.map(nameOf); l.forEach(function (p) { handOver(p, from, at); f.a = f.a.filter(function (id) { return id !== p.id; }); if (p.act) G.release(p); stay('captive', p, from, at, { war: w.name, x: w.name }, t); }); tell('war', fill(one('held', W.life.held), { l: names(l), a: low(from.name), b: low(at.name) }), l, true); G.emit('post', { post: null, what: 'captive', town: at });
  }
  function wins(f, id) { return (f || NONE).filter(function (z) { return z.won === id; }).length; }
  /* It is over. Somebody has to talk: at a table in a third town, or in the house of the one who has won. */
  function toTable(q, e, a, b) {
    var S = G.S, w = S.wars[S.wars.length - 1], won = e.won || null, lost = won ? (won === a ? b : a) : null, c, terms, hard = 0, h, d, at, tr, m, dead, x, sa = speaker(a), sb = speaker(b), l; if (!w || w.name !== e.name || e.how === 'hush') return; if (sa === sb) return;
    if (e.how === 'quiet') { l = one('tired', W.table.tired); m = S.log.length - 1; tell('peace', l, []); if (heldBy(a, b).concat(heldBy(b, a)).length) { release(a, b); release(b, a); } q.talkAt = inDays(3); return; }
    dead = Object.keys(w.lost || {}).reduce(function (n, k) { return n + w.lost[k]; }, 0); terms = [{ k: 'truce', by: null, n: won ? G.int(10, 20) : G.int(7, 14) }]; if (won) { sa = speaker(won); sb = speaker(lost); if (sa === sb) return; } c = look(sa, sb);
    if (heldBy(a, b).length || heldBy(b, a).length) terms.push({ k: 'captives', by: null });
    if (won) {                                                                // how much is asked for depends on who asks
      h = K.headOf(won); hard = clamp(0.4 + (kindOf(won) === 'strong' ? 0.26 : alone(won) ? 0.06 : -0.1) - mind(won).peace / 200 - (K.kind(won) - 0.5) * 0.35 + dead * 0.04 + (w.by === lost.id ? 0.16 : -0.02) + (h && h.trait.hardy - 0.5) * 0.2 + G.range(-0.2, 0.2), 0, 1); hard = Math.round(hard * 100) / 100;
      if (lost.under && lost.under.to === won.id) { if (hard < 0.3 && G.chance(0.6)) lost.under = null; else terms.push({ k: 'under', by: 'b', of: lost.id, to: won.id }); }
      if (hard > 0.42 && !lost.under) terms.push({ k: 'pay', by: 'b', item: purse(sb, sa) || best(sb), n: Math.round(6 + hard * 10) }); if (hard > 0.5 && (x = q.line || near(a, b) && newLine(q))) terms.push({ k: 'land', by: 'b', n: Math.round((0.05 + hard * 0.12) * 100) / 100, x: x.words }); if (hard > 0.56 && (knows(lost, 'sword') || knows(lost, 'musket'))) terms.push({ k: 'arms', by: 'b', n: G.int(1, 3) });
      if (hard <= 0.3) { terms.push(q.line && q.line.st !== 'agreed' ? { k: 'border', by: null } : { k: 'aid', by: null }); if (G.chance(0.4)) terms.push({ k: 'pass', by: null, who: 'traders' }); } x = idolAt(lost, won); if (x) terms.push({ k: 'back', by: 'b', what: 'idol', id: x.id, x: x.name });
    } else { if (q.line && q.line.st !== 'agreed') terms.push({ k: 'border', by: null }); x = third(a, b); if (x && G.chance(0.5)) terms.push({ k: 'court', by: null, who: x.id }); if (G.chance(0.4)) terms.push({ k: 'guests', by: null }); if (G.chance(0.35) && c.trades > 2) terms.push({ k: 'same', by: null, coin: both(a, b, 'coins') ? 1 : 0 }); if (G.chance(0.25)) terms.push({ k: 'pass', by: null, who: 'traders' }); }
    if (q.dig && (q.dig.how === 'won' || q.dig.how === 'taken' || q.dig.how === 'shared') && q.dig.since === S.tick) { x = town(q.dig.by); d = x && speaker(x) === sa ? 'b' : 'a'; terms.push({ k: 'dig', by: d, item: q.dig.item }); if (q.dig.how === 'taken') { hard = Math.max(hard, 0.55); wound(d === 'b' ? sb : sa, x, 'hill', 'the hill with the ' + stuffWord(q.dig.item), 0.8, w.name); } } terms = terms.slice(0, 5);
    at = won ? won : x = third(a, b) || (G.chance(0.5) ? a : b); tr = { id: G.id(), name: null, a: sideOf(sa), b: sideOf(sb), terms: terms, since: null, until: null, st: 'talks', why: 'war', who: [], at: at.id, after: w.name, hard: hard, story: [], talk: { how: 'table', from: sa.id, to: sb.id, round: 0, turn: 'a', trips: [], here: {}, next: today(), since: S.tick, sum: won ? 'won' : e.how } };
    [won ? lost : a, won ? null : b].forEach(function (t) { var o; if (!t || t === at) return; o = go(t, at, { k: 'table', tr: tr.id }, 1, ', on the way to a table'); if (o) tr.talk.trips.push(o.id); }); list().push(tr); trim();
    tell('peace', fill(won ? one('house', W.table.house) : at === a || at === b ? 'They will sit down in {at}, and nobody has to like it.' : one('meet', W.table.meet), { at: low(at.name), a: calledT(sa), b: calledT(sb), loser: lost ? calledT(lost) : '' }), [], false, tr); emit(tr, 'talks');
  }
  function wound(t, by, what, words, n, war) { t.wounds = (t.wounds || []).filter(function (w) { return w.what !== what || w.by !== by.id; }); t.wounds.push({ by: by.id, what: what, words: words, since: G.S.tick, n: n, war: war }); if (t.wounds.length > 5) t.wounds.shift(); }
  function table(tr, a, b) {
    var k = tr.talk, S = G.S, there = k.trips.every(function (id) { var t = tripOf(id); return !t || t.st !== 'gather' && t.st !== 'out'; }), won = k.sum === 'won', at = town(tr.at), w, x, y, t; if (!at) { tr.at = b.id; at = b; } if (!there && G.since(k.since) < 1.5) return; if (!k.sat) { k.sat = S.tick; k.next = today(); emit(tr, 'talks'); if (leap() < 20) return; } if (S.tick - k.sat < DAY * (leap() < 20 ? 0.7 : 0)) return;
    if (!won && G.chance(0.1)) { x = K.headOf(a); y = K.headOf(b); tell('peace', fill(one('fails', W.table.fails), slots(tr)), [x, y], true); release(a, b); release(b, a); gone(tr); mainTie(tr) && (mainTie(tr).talkAt = inDays(3)); return; }
    if (tr.after && !ratified(tr, a, b)) { tell('peace', fill(one('fails', W.table.fails), slots(tr)), []); release(a, b); release(b, a); return; } w = won ? (tr.hard > 0.42 ? one('hard', W.table.hard) : one('mild', W.table.mild)) : one('even', W.table.even);
    t = tr.terms.filter(function (q) { return q.k === 'truce'; })[0]; tr.years = t ? t.n : 10; sign(tr, 'walk', w); if (tr.hard > 0.42) tr.terms.forEach(function (q) { var g = giver(tr, q), r = taker(tr, q); if (q.by && q.k === 'land') wound(g, r, 'land', q.x, tr.hard, tr.after); else if (q.by && q.k === 'pay') wound(g, r, 'cart', 'the carts', tr.hard * 0.8, tr.after); else if (q.k === 'under' && town(q.of)) wound(town(q.of), town(q.to) || r, 'under', 'the years under ' + low((town(q.to) || r).name), tr.hard, tr.after); else if (q.by && q.k === 'arms') wound(g, r, 'arms', 'the empty walls', tr.hard * 0.7, tr.after); });
  }
  /* Hard terms are not forgotten. A generation later somebody who was a child then, or not even born, cannot stop thinking about it. */
  function wounds() {
    G.S.towns.forEach(function (t) {
      if (!t.wounds || !t.wounds.length) return; t.wounds = t.wounds.filter(function (w) { return G.since(w.since) < 60 && town(w.by) && town(w.by) !== t; });
      t.wounds.some(function (w) {
        var y = G.since(w.since), o = town(w.by), p, c, q; if (w.done || y < 15 || y > 48 || !yearly(0.075 * w.n)) return false; if (G.oneCountry(t, o) || !t.rule) return false; q = G.tie(t, o); if (q.war || q.row) return false;
        p = K.adults(t).filter(function (z) { var a = G.age(z); return a >= 17 && a < y + 15 && a < 55 && !z.leaving && !z.sick; }).sort(function (u, v) { return v.trait.hardy - G.idealsOf(v).peace / 60 - u.trait.hardy + G.idealsOf(u).peace / 60; })[0]; if (!p || G.causeOf(p)) return false;
        w.done = 1; c = { id: G.id(), k: 'undo', by: p.id, byName: p.name, town: t.id, to: o.id, toName: low(o.name), text: '', since: G.S.tick, zeal: 66 + Math.round(p.trait.hardy * 20), 'with': [], tried: 0, asked: G.S.tick, item: w.words, old: w.since }; (G.S.causes = G.S.causes || []).push(c);
        G.log('cause', G.cap(K.fill(one('undobegins', ['{p} was {n} when it happened, or not even that, and cannot stop thinking about it: {x}, and {o}.', 'In {t} the old ones do not talk about {x} anymore. {p} does, on every corner, and it is about {o}.', '{p} found the old paper in a chest in {t}. It is about {x}. {p} read it three times, and then looked toward {o} for a while.']), { p: p.name, n: 'a child', x: w.words, o: low(o.name), t: low(t.name) })), { who: [p.id], big: true }); G.emit('cause', { cause: c, what: 'begins' }); return true;
      });
    });
  }
  function undo(c, t, p) {
    var o = town(c.to), q, tr, w; if (!o || G.oneCountry(t, o)) { G._causes.end(c, 'let go'); return false; } q = G.tie(t, o); if (q.war) { G._causes.end(c, 'won'); return true; } causeSays(c, 'undo', { town: calledT(t), x: calledT(o) }, true); tr = between(t, o).filter(function (z) { return holds(z) && z.after; })[0];
    if (tr) { w = tr.terms.filter(function (z) { return z.by && speaks(tr[z.by]) === speaker(t); })[0]; if (w) G._.breakTreaty(tr, of(tr, t), 'old', w); } if (!q.row) K.quarrel(q, 'old', { a: low(t.name), b: low(o.name), x: c.item || 'what was ours', n: c.old === undefined ? 'many' : Math.round(G.since(c.old)), by: t.id, of: o.id }, 0.42); q.row.heat = Math.max(q.row.heat, 64); if (!q.press && q.row) press(q, t, o, 'cold'); G._causes.end(c, 'won'); return true;
  }
  function causeSays(c, k, o, big) { var p = person(c.by); tell('cause', K.fill(one('did' + k, W.did[k]), Object.assign({ p: c.byName, x: c.toName, town: low(town(c.town).name), item: c.item || 'it' }, o)), [p], big); }

  /* ================================================================ how a country decides
     First the seat alone. Then the heads of all towns once a year, then a charter, then a chamber, chosen in every town as it is done there. A strong hand can lock the door. */
  function realms() { return (G.S.realms || NONE).filter(live); }
  function houseOf(r) { return r.house || (r.house = { kind: 'seat', since: r.since, seats: [], charter: null, next: null, votes: [] }); }
  function awake(r) { return !!r && !!r.house && r.house.kind !== 'seat' && !r.house.closed; }
  function townsOf(r) { return r.towns.map(town).filter(Boolean); }
  function hallOf(r) { return W.houses[r.house.kind]; }
  function sitting(r) {                                                        // who has a say there: [{p, t}]
    if (r.house.kind === 'heads') return townsOf(r).map(function (t) { return { p: K.headOf(t), t: t }; }).filter(function (s) { return s.p; }); return r.house.seats.map(function (s) { return { p: person(s.p), t: town(s.town) }; }).filter(function (s) { return s.p && s.t; });
  }
  function houseVote(r, about, says, more) {
    var yes = 0, no = 0, h = houseOf(r), v; sitting(r).forEach(function (s) { if (says(s.p, s.t) > 0) yes++; else no++; }); v = { ok: yes > no || (yes === no && G.chance(0.5)), yes: yes, no: no }; if (yes === no) { if (v.ok) v.yes++; else v.no++; }          // when it is even, whoever leads the meeting has one hand more
    h.votes.push({ t: G.S.tick, about: about, yes: v.yes, no: v.no }); if (h.votes.length > 12) h.votes.shift(); G.emit('house', { realm: r, what: 'vote', about: about, ok: v.ok }); return v;
  }
  function tellRealm(r, text, whos, big) { text = tell('realm', text, whos, big); if (r.story) { r.story.push({ t: G.S.tick, text: text }); if (r.story.length > 12) r.story.splice(1, 1); } }
  function choose(r, t) {                                                      // whom a town sends, in the way that town chooses
    var n = pop(t) > 15 ? 2 : 1, all = K.adults(t).filter(function (p) { return G.age(p) >= 20 && G.age(p) < 78 && !p.post; }), h = K.headOf(t), out = [], l; if (!all.length) return NONE;
    if (alone(t) && h) l = all.filter(function (p) { return p !== h; }).sort(function (x, y) { return (y.bond[h.id] || 0) + (y.side && y.side === h.side ? 30 : 0) - (x.bond[h.id] || 0) - (x.side && x.side === h.side ? 30 : 0); }); else l = G.sidesIn(t).map(function (s) { return [G.membersOf(s, t).length, G.headOfSide(s, t)]; }).filter(function (q) { return q[1] && all.indexOf(q[1]) >= 0; }).sort(function (x, y) { return y[0] - x[0]; }).map(function (q) { return q[1]; }).concat(K.trusted(t).filter(function (p) { return all.indexOf(p) >= 0; }));
    l.forEach(function (p) { if (out.length < n && out.indexOf(p) < 0) out.push(p); }); return out.map(function (p) { var s = G.sideOf(p); return { town: t.id, p: p.id, side: s ? s.id : null }; });
  }
  function elect(r, first) {
    var h = r.house, by = {}, top = null, k, s; h.seats = townsOf(r).reduce(function (l, t) { return l.concat(choose(r, t)); }, []); h.next = inDays(G.int(4, 6)); h.seats.forEach(function (q) { if (q.side) { by[q.side] = (by[q.side] || 0) + 1; if (!top || by[q.side] > by[top]) top = q.side; } }); s = top && G.byId(G.S.sides || NONE, +top);
    if (!first) tellRealm(r, fill(one(s && by[top] > 1 ? 'election' : 'alone', s && by[top] > 1 ? W.house.election : W.house.alone), { r: r.name, side: s ? s.name : '', n: s ? count(by[top]) : '', m: count(h.seats.length) }), [], false); G.emit('house', { realm: r, what: 'election' });
  }
  function toHeads(r, asked) { var h = houseOf(r), s = town(r.seat), l = townsOf(r); h.kind = 'heads'; h.since = G.S.tick; h.next = inDays(1); if (asked && asked.length) tellRealm(r, fill(one('asks', W.house.asks), { l: G.list(asked.slice(0, 3).map(function (t) { return low(t.name); })), s: low(s.name), r: r.name }), []); tellRealm(r, fill(one('heads', W.house.heads), { r: r.name, s: low(s.name), n: count(l.length) }), [K.headOf(s)], true); l.forEach(function (t) { if (t.belong) { t.belong.chair = G.S.tick; t.belong.mood = Math.min(100, t.belong.mood + 9); } }); G.emit('house', { realm: r, what: 'heads' }); }
  function toCharter(r, p) {
    var h = houseOf(r), l = townsOf(r), v = {}, s = town(r.seat), ids, k; l.forEach(function (t) { var u = mind(t); for (k in u) v[k] = (v[k] || 0) + u[k] / l.length; });
    ids = [['speech', v.free + 14], ['faith', v.free * 0.5 - v.sky + 8 + (G.S.faiths || NONE).length * 3], ['leave', v.free + (l.some(function (t) { return t.belong && t.belong.mood < 45; }) ? 20 : -6)], ['hearing', v.peace + 12], ['land', v.own + 8], ['work', -v.own * 0.4 + v.free * 0.5 + 6]].map(function (q) { return [q[1] + G.rnd() * 18, q[0]]; }).sort(function (x, y) { return y[0] - x[0]; }).slice(0, G.int(3, 5)).map(function (q) { return q[1]; });
    p = p || K.adults(s).sort(function (x, y) { return y.trait.curious + G.idealsOf(y).free / 100 - x.trait.curious - G.idealsOf(x).free / 100; })[0]; h.charter = { since: G.S.tick, rights: ids, by: p ? p.name : 'Somebody' }; if (h.kind === 'seat') { h.kind = 'heads'; h.since = G.S.tick; h.next = inDays(1); }
    tellRealm(r, fill(one('charter', W.house.charter), { r: r.name, s: low(s.name), p: p ? p.name : 'Somebody', l: G.list(ids.map(function (id) { return W.right[id].text; })) }), [p], true);
    l.forEach(function (t) { if (!t.rule) return; if (ids.indexOf('faith') >= 0) { t.rule.laws.slice().forEach(function (q) { if (q.id === 'holy') K.strike(t, q); }); if (!G.law('belief', t)) R.give(t, { id: 'belief' }, p, r); } if (ids.indexOf('speech') >= 0 && !G.law('word', t)) R.give(t, { id: 'word' }, p, r); if (t.belong) { t.belong.mood = Math.min(100, t.belong.mood + 10); t.belong.forced = []; } }); G.emit('house', { realm: r, what: 'charter' });
  }
  function toChamber(r) { var h = r.house; h.kind = 'chamber'; h.since = G.S.tick; elect(r, true); tellRealm(r, fill(one('chamber', W.house.chamber), { r: r.name, s: low(town(r.seat).name), n: count(h.seats.length) }), h.seats.slice(0, 3).map(function (s) { return person(s.p); }), true); G.emit('house', { realm: r, what: 'chamber' }); }
  /* Something that works in one of its towns: should it hold for all of them? */
  function lawQuestion(r) {
    var l = townsOf(r).filter(function (t) { return t.rule; }), all = [], law, v, h = r.house, c = h.charter ? h.charter.rights : NONE, w; if (l.length < 2) return;
    l.forEach(function (t) { t.rule.laws.forEach(function (q) { if (q.own === 'remember' || q.own === 'names' || q.realm === r.id || q.id === 'holy' && c.indexOf('faith') >= 0 || q.id === 'common' && c.indexOf('land') >= 0) return; if (all.some(function (z) { return z[1].id === q.id; }) || l.every(function (o) { return R.holds(q, o); })) return; all.push([l.reduce(function (n, o) { return n + G.like(mind(o), G.spiritOf(q)); }, 0) / l.length + G.rnd() * 0.4, q, t]); }); }); if (!all.length) return; all.sort(function (x, y) { return y[0] - x[0]; }); law = all[0][1];
    v = houseVote(r, K.lawName(law), function (p, t) { return G.like(G.idealsOf(p), G.spiritOf(law)) * 1.3 + (R.holds(law, t) ? 0.3 : 0) + (G.LAW[law.id] && (G.LAW[law.id].not || NONE).some(function (n) { return G.law(n, t); }) ? -0.5 : 0) + G.range(-0.25, 0.3); }); w = { house: hallOf(r), r: r.name, law: K.lawName(law), n: hand(v.yes), m: hand(v.no), s: low(all[0][2].name) };
    if (v.ok) l.forEach(function (t) { if (!R.holds(law, t) && t.rule.laws.length < 19) R.give(t, law, null, r); if (t.belong) t.belong.asked = G.S.tick; }); tellRealm(r, fill(one(v.ok ? 'hlaw' : 'nolaw', v.ok ? W.house.law : W.house.nolaw), w), []);
  }
  function houses() {
    realms().forEach(function (r) {
      var h = houseOf(r), s = town(r.seat), l = townsOf(r), k, sad, x; if (!s || !s.rule || l.length < 2) return; k = kindOf(s); sad = l.filter(function (t) { return t.belong && (t.belong.mood < 52 || t.belong.forced.length); });
      if (h.closed) { if (k !== 'strong' && yearly(0.4)) { delete h.closed; h.next = today(); tellRealm(r, fill(one('open', W.house.open), { house: hallOf(r), r: r.name }), [], true); G.emit('house', { realm: r, what: 'open' }); } return; }
      if (h.kind !== 'seat' && k === 'strong' && yearly(0.3)) { x = K.headOf(s); h.closed = G.S.tick; tellRealm(r, fill(one('closed', W.house.closed), { house: hallOf(r), r: r.name, s: low(s.name), p: x ? x.name : 'Somebody' }), [x], true); l.forEach(function (t) { if (t.belong) t.belong.mood = Math.max(0, t.belong.mood - 12); }); G.emit('house', { realm: r, what: 'closed' }); return; }
      if (h.kind === 'seat') { if (k !== 'strong' && knows(s, 'writing') && (l.length > 2 ? sad.length > 0 : sad.some(function (t) { return t.belong.mood < 41; })) && yearly(0.12 + sad.length * 0.05)) toHeads(r, sad); return; }
      if (!h.charter && (knows(s, 'printing_press') || h.risen) && yearly(h.risen ? 0.5 : 0.09)) { toCharter(r); return; } if (h.kind === 'heads' && h.charter && G.since(h.charter.since) > 1 && knows(s, 'paper') && yearly(0.1)) { toChamber(r); return; }
      if (h.kind === 'chamber') { if (today() >= h.next || !h.seats.length) elect(r); else h.seats.slice().forEach(function (q) { var p = person(q.p), t = town(q.town), n; if (t && t.realm === r.id && p && p.town === t.id && !p.guest) return; if (p && p.at && t && t.realm === r.id) return; h.seats.splice(h.seats.indexOf(q), 1); n = t && t.realm === r.id ? choose(r, t).filter(function (z) { return !h.seats.some(function (y) { return y.p === z.p; }); })[0] : null; if (n) h.seats.push(n); }); }
      else if (today() >= h.next) h.next = inDays(1); if (yearly(0.22)) lawQuestion(r);
    });
  }
  G.on('rule', function (e) { var t = e && e.town, r = t && G.realmOf(t); if (r && r.seat === t.id && /^(revolt|sit)$/.test(e.how || '')) houseOf(r).risen = 1; });
  G.on('realm', function (e) { dirty = true; var r = e && e.realm, t = e && e.town; if (r && r.house && r.house.kind === 'chamber' && e.what === 'joined' && t) r.house.seats = r.house.seats.concat(choose(r, t)); });
  G.houseLaw = function (r) { return !!(r.house && r.house.kind !== 'seat' && !r.house.closed); };
  G.houseFeel = function (t, r) { var h = r.house, out = []; if (!h) return out; if (h.closed) out.push([-12 * faded(h.closed, 14), 'Somebody has locked the door of ' + hallOf(r)]); else if (h.kind === 'heads') out.push([5, 'Their own head sits at the table']); else if (h.kind === 'chamber') out.push([8, 'They have seats in the chamber']); if (h.charter && !h.closed) out.push([4, 'Their rights are written down']); return out; };
  G.hasRight = function (r, id) { return !!(r && r.house && r.house.charter && !r.house.closed && r.house.charter.rights.indexOf(id) >= 0); };
  G.houseMoves = function (r, t) { var v; if (!awake(r)) return true; v = houseVote(r, 'the seat in ' + low(t.name), function (p, o) { return (o === t ? 0.8 : 0) + (o.id === r.seat ? -0.5 : 0) + (pop(t) / Math.max(1, pop(town(r.seat))) - 1) * 0.5 + G.range(-0.3, 0.3); }); if (v.ok) tellRealm(r, fill(one('hmoves', W.house.moves), { house: hallOf(r), r: r.name, t: low(t.name), n: hand(v.yes), m: hand(v.no) }), []); return v.ok; };
  G.houseJoins = function (r, t) { var v; if (!awake(r)) return true; v = houseVote(r, low(t.name) + ' joining', function (p, o) { var q = tieOf(o, t); return (q ? (q.warmth - 46) / 60 : 0.1) + G.idealsOf(p).open / 160 + G.range(-0.25, 0.3); }); tellRealm(r, fill(one('hjoins', W.house.joins), { house: hallOf(r), r: r.name, t: low(t.name), n: hand(v.yes), m: hand(v.no) }), []); return v.ok; };
  /* A town that wants a war is one thing. A country that decides together is another. js/49-war.js asks. */
  G.houseWar = function (t, o) { var r = G.realmOf(t), v, w; if (!awake(r) || o.realm === r.id) return null; v = houseVote(r, 'a war with ' + low(o.name), function (p, s) { var q = tieOf(s, o); return (s === t ? 0.45 : 0) - G.idealsOf(p).peace / 85 + p.trait.hardy * 0.5 - p.trait.kind * 0.5 - ((q ? q.warmth : 50) - 44) / 90 + G.range(-0.3, 0.3); }); w = { house: hallOf(r), r: r.name, foe: low(o.name), a: low(t.name), n: v.yes ? count(v.yes) : 'nobody', m: v.no ? count(v.no) : 'nobody' }; return { ok: v.ok, yes: v.yes, no: v.no, text: fill(one(v.ok ? 'hwar' : 'nowar', v.ok ? W.house.war : W.house.nowar), w) }; };

  /* ================================================================ newspapers */
  function papers() {
    var S = G.S, l = S.papers || (S.papers = []); S.towns.forEach(function (t) {
      var n, p, v, k, h, e, w, bad; if (!knows(t, 'newspaper') || pop(t) < 10) return; n = l.filter(function (q) { return q.town === t.id && q.ended === undefined; })[0]; h = K.headOf(t);
      if (!n) { if (!yearly(0.12)) return; p = K.adults(t).filter(function (z) { return z !== h; }).sort(function (x, y) { return y.trait.curious + y.trait.playful - x.trait.curious - x.trait.playful; })[0]; if (!p) return; v = G.idealsRanked(p, 0)[0]; for (k = 0; k < 8; k++) { w = K.fill(one('papername', W.paper.names), { t: low(t.name).replace(/^the /, '') }).replace(/^The /, 'the '); if (!l.some(function (q) { return q.name === w; })) break; } n = { town: t.id, name: w, since: S.tick, last: S.tick, leans: v.k + (v.dir > 0 ? 1 : 0), by: p.id, byName: p.name }; l.push(n); if (l.length > 30) l.shift(); tell('talk', fill(one('paperbegins', W.paper.begins), { t: low(t.name), n: n.name, p: p.name }), [p], true); G.emit('paper', { paper: n, what: 'begins' }); return; }
      p = person(n.by); if (!p || p.town !== t.id && !p.at) { p = K.adults(t).filter(function (z) { return z !== h; }).sort(function (x, y) { return y.trait.curious - x.trait.curious; })[0]; if (!p) return; n.by = p.id; n.byName = p.name; v = G.idealsRanked(p, 0)[0]; n.leans = v.k + (v.dir > 0 ? 1 : 0); }
      k = n.leans.slice(0, -1); v = n.leans.slice(-1) === '1' ? 1 : -1; bad = h && G.idealsOf(h)[k] * v < 8;
      if (!n.cellar && t.rule && (kindOf(t) === 'strong' ? yearly(0.4) : alone(t) && bad && yearly(0.08))) { n.cellar = S.tick; tell('rule', fill(one('banned', W.paper.banned), { h: h ? h.name : 'Somebody', n: n.name, t: low(t.name) }), [h, p], true); t.rule.trust = Math.max(0, t.rule.trust - 5); G.emit('paper', { paper: n, what: 'banned' }); return; }
      if (n.cellar && (kindOf(t) !== 'strong' && !(alone(t) && bad)) && yearly(0.5)) { delete n.cellar; tell('talk', fill(one('paperfree', W.paper.free), { n: n.name, p: p.name }), [p]); G.emit('paper', { paper: n, what: 'free' }); return; }
      if (S.tick - n.last < DAY * 2 || !yearly(0.55)) return; e = S.log.slice(-60).filter(function (q) { return q.big && /^(war|peace|pact|row|law|rule|realm|side)$/.test(q.kind) && S.tick - q.t < DAY * 5 && q.t > (n.at || 0); }).pop(); if (!e) return; n.at = e.t; n.last = S.tick;
      w = e.text.split(/(?<=[.?])\s/); w = w.filter(function (s) { return / (says?|agree|down) that /.test(s) && s.length < 170; })[0] || (/^(pact|peace)$/.test(e.kind) && w.length > 2 ? w[w.length - 1] : w[0]); if (n.cellar && !n.told) { n.told = 1; tell('talk', fill(one('cellar', W.paper.cellar), { n: n.name, t: low(t.name), h: h ? h.name : 'whoever decides' }), [p]); } else if (G.chance(0.3) && w.length > 30 && w.length < 170 && !/\u201c|\u201d/.test(w)) tell('talk', fill(one('writes', W.paper.writes), { n: n.name, t: low(t.name), p: p.name, x: w }), [p]);
      K.adults(t).forEach(function (z) { if (G.chance(0.55)) G.sway(z, k, v * 2.2); }); if (t.rule) t.rule.trust = clamp(t.rule.trust + (bad ? -2.5 : 1.5), 0, 100); G.emit('paper', { paper: n, what: 'writes' });
    });
  }

  /* ================================================================ wires, and the house where all countries meet */
  function wires() {
    var l = speakers(), S = G.S, i, j; for (i = 0; i < l.length; i++) for (j = i + 1; j < l.length; j++) (function (a, b) {
      var q = tieOf(a, b), x, y; if (!q || q.war) return; if (!q.wire && both(a, b, 'telephone') && !q.closed && yearly(0.05 + (S.wars.some(function (w) { return isIn(w.a, a) && isIn(w.b, b) || isIn(w.a, b) && isIn(w.b, a); }) ? 0.12 : 0))) { q.wire = { since: S.tick }; x = K.headOf(a); y = K.headOf(b); if (!S.wired || G.chance(0.16)) S.wired = S.tick, tell('pact', fill(one('wireline', W.wire.line), { a: calledT(a), b: calledT(b), x: x ? x.name : 'Somebody', y: y ? y.name : 'somebody' }), [x, y]); return; }
      if (!q.row && both(a, b, 'telegraph') && !both(a, b, 'telephone') && yearly(0.014)) K.quarrel(q, 'wire', { a: low(a.name), b: low(b.name) }, 0);
    })(l[i], l[j]);
  }
  function league() {
    var S = G.S, l = S.league, h, all, q, w; if (!l) return; h = l.house || (l.house = {}); all = l.towns.map(town).filter(Boolean); if (all.length < 3) return; if (l.barred && (!town(l.barred.id) || !G.warOf(town(l.barred.id)) && G.since(l.barred.since) > 1)) delete l.barred;
    function begin(k, o) { h[k] = S.tick; tell('pact', fill(one('league' + k, W.league[k]), Object.assign({ l: l.name }, o)), [], true); G.emit('pact', { league: l }); }
    if (!h.court && G.since(l.since) > 3 && yearly(0.12)) { begin('court'); return; } if (!h.aid && G.since(l.since) > 5 && yearly(0.1)) { begin('aid'); return; }
    if (!h.arms && h.court && G.S.known && all.some(function (t) { return knows(t, 'cannon') || knows(t, 'gunpowder'); }) && G.since(h.court) > 5 && yearly(0.07)) { q = G.pick(all.map(K.headOf).filter(Boolean)); begin('arms', { x: q ? q.name : 'Somebody' }); return; }
    if (!h.rights && h.arms && G.since(h.arms) > 4 && all.some(function (t) { return knows(t, 'telephone') || knows(t, 'radio'); }) && yearly(0.08)) { begin('rights'); all.forEach(function (t) { if (t.rule && t.rule.laws.length < 19 && !G.law('healers', t) && K.open('healers', t)) R.give(t, { id: 'healers' }, null, { id: null, name: l.name }); }); }
  }
  /* The court of the league listens when two of its towns do not speak to each other anymore. */
  function courted(q, a, b) { var l = G.S.league, r = q.row; if (!l || !l.house || !l.house.court || !r || r.judged2 || r.id === 'free' || l.towns.indexOf(a.id) < 0 || l.towns.indexOf(b.id) < 0 || !(q.closed || q.press) || !yearly(0.3)) return false; r.judged2 = 1; if (!G.chance(0.55 - (r.deep || 0) * 0.3)) { r.heat += 5; return false; } settle(q, one('leaguejudged', W.league.judged), { l: l.name, a: low(a.name), b: low(b.name), end: '' }); return true; }
  var plan0 = G.warPlan; G.warPlan = function (t) { var p = plan0(t), l = G.S.league; return p && p.k === 'cannon' && l && l.house && l.house.arms && l.towns.indexOf(t.id) >= 0 ? null : p; };
  var needs0 = G.warNeeds; G.warNeeds = function (t) { var out = needs0(t), l = list(), i, q; for (i = 0; i < l.length; i++) if (l[i].st === 'holds') { q = l[i].terms.filter(function (z) { return z.k === 'arms' && (!z.by && (isOn(l[i].a, t) || isOn(l[i].b, t)) || z.by && isOn(l[i][z.by], t)); })[0]; if (q) ARMS.forEach(function (k) { if (out[k] > q.n) out[k] = q.n; }); } return out; };

  /* ================================================================ after a bad day, and those who have to leave */
  function hands(t) {                                                          // bread, blankets and shovels, from whoever has promised it
    var S = G.S, sent = 0, l = S.league; if (t.handsAt !== undefined && G.since(t.handsAt) < 1.5) return; S.towns.forEach(function (o) {
      var f, n = {}, k, m, trip, q; if (o === t || sent > 1 || !(f = find('aid', o, t, o)) && !G.oneCountry(o, t)) return; q = G.tie(o, t); if (q.closed || q.war || pantry(o) < pop(o) * 80) return; k = best(o); m = Math.min(16, Math.floor(stock(o, k) * 0.25)); if (m < 4) return; n[k] = m; trip = carry(o, t, n, { k: 'hands' }, ' with bread and shovels', pop(o) > 16 ? 2 : 1); if (!trip) return; sent++;
      tell('peace', fill(one('hands', W.life.hands), { g: low(o.name), r: low(t.name), l: names(crewOf(trip)) }), crewOf(trip), false, f ? f.tr : null); });
    if (!sent && l && l.house && l.house.aid && l.towns.indexOf(t.id) >= 0) { inTown(t, function () { G.addStock('bread', 14); }); tell('peace', fill(one('leaguehelps', W.league.helps), { l: l.name, t: low(t.name) }), []); sent = 1; } if (sent) t.handsAt = S.tick;
  }
  G.on('woe', function (e) { var w = e && e.woe, t = w && town(w.town); if (!t || e.what !== 'ends' || !((w.lost || 0) > 1 || (w.crops || 0) > 2 || w.dead && w.dead.length)) return; t.badDay = G.S.tick; hands(t); if ((w.fell || 0) > 1 && G.chance(0.5)) flee(t, 'woe'); });
  function family(t) {
    var l = K.adults(t).filter(function (p) { var y = G.age(p); return y > 17 && y < 56 && !p.leaving && !p.sick && !p.preg && !p.post && p.from !== 'garden' && !(t.rule && t.rule.head === p.id) && (p.fought || []).length < 2; }), p = l.sort(function (x, y) { return x.trait.hardy - y.trait.hardy; })[Math.floor(G.rnd() * Math.min(4, l.length))], out, m; if (!p) return null; out = [p]; m = p.mate && person(p.mate); if (m) { if (m.at || m.leaving || m.guest || m.town !== t.id || m.sick || m.preg || t.rule && t.rule.head === m.id) return null; out.push(m); }
    p.kids.concat(m ? m.kids : NONE).forEach(function (id) { var k = person(id); if (k && out.indexOf(k) < 0 && G.age(k) < 17 && k.town === t.id && !k.at && !k.leaving) out.push(k); }); return out.length < 6 ? out : null;
  }
  function flee(t, why) {
    var S = G.S, l, o, trip, w; if (t.fled !== undefined && G.since(t.fled) < 3 || S.trips.length > 6 + S.towns.length / 2 || pop(t) < 12) return; l = family(t); if (!l || pop(t) - l.length < 10) return;
    o = S.towns.filter(function (x) { var q = tieOf(x, t); return x !== t && q && !q.war && !q.closed && q.met && !G.warOf(x) && fed(x) > 40; }).sort(function (x, y) { return G.tie(y, t).warmth + (law('open', y) ? 20 : 0) - G.tie(x, t).warmth - (law('open', x) ? 20 : 0); })[0]; if (!o) return; trip = G.sendSome(t, o, l, { k: 'flee', why: why }); if (!trip) return; t.fled = S.tick; w = l.map(nameOf);
    trip.title = names(l) + ', with everything they could carry'; tell('town', fill(one('flee', W.gate.flee), { l: names(l), t: low(t.name), why: W.gate[why] }), l, true); G.emit('gate', { town: t, what: 'flee', trip: trip });
  }
  function atGate(trip, host, home) {
    var l = crewOf(trip), g = host.gate && host.gate.until > today() ? host.gate.st : null, q = G.tie(home, host), v = mind(host), full = pop(host) - G.roomFor(host), w = { l: names(l), t: low(home.name), o: low(host.name) }, yes; if (!l.length) return true;
    yes = g ? g === 'open' : G.chance(clamp(0.58 + v.open / 110 + (law('open', host) ? 0.34 : 0) + (law('guests', host) ? 0.12 : 0) - (law('shut', host) ? 0.6 : 0) + (q.warmth - 50) / 160 - Math.max(0, full) * 0.03 - (fed(host) < 45 ? 0.24 : 0), 0.04, 0.96));
    if (yes) { trip.word.let = 1; trip.until = Math.max(trip.until, toDawn()); tell('town', fill(knows(host, 'camera') ? one('picture', W.gate.picture) : one('let', W.gate.let), w), l, true); K.warm(q, 3); if (knows(host, 'camera') && !host.passes) { host.passes = G.S.tick; tell('law', fill(one('papers', W.gate.papers), { t: low(host.name), p: l[0].name }), [l[0]]); } }
    else { tell('town', fill(one('away', W.gate.away), w), l, true); K.warm(q, -5); if (!q.row && G.chance(0.2)) K.quarrel(q, 'gate', { a: low(home.name), b: low(host.name), n: l.length < 11 ? count(l.length) : l.length, by: home.id, of: host.id }, 0.05); } G.emit('gate', { town: host, what: yes ? 'let' : 'away', trip: trip }); return true;
  }
  function gates() {
    var S = G.S; S.trips.forEach(function (t) { var h; if (!t.word || !t.word.let || t.st !== 'stay') return; h = town(t.to); crewOf(t).forEach(function (p) { p.guest = null; p.leaving = null; delete p.bed; p.town = h.id; p.need.joy = Math.min(100, p.need.joy + 12); }); t.crew = []; G.homesChanged = true; G.folkChanged(); });
    S.towns.forEach(function (t) { var w = S.wars[S.wars.length - 1], q = G.warOf(t); if (q && wins(q.war.fights, q.a === t.id ? q.b : q.a) > 0 && yearly(0.6)) flee(t, 'war'); else if (w && w.won && w.won !== t.id && (w.a === t.id || w.b === t.id) && G.since(w.until) < 1 && yearly(0.4)) flee(t, 'war'); else if (fed(t) < 24 && yearly(0.5)) flee(t, 'hunger'); });
  }

  /* ================================================================ whispers, and what somebody can be won over for
     Whoever has a say does it in the morning. Everybody else has to talk to the others first: js/49-persuade.js. */
  var SPIRITS = { undo: { own: 0.6, peace: -0.5 }, treaty: { peace: 0.6, open: 0.4 }, ask: { open: 0.5 }, post: { open: 0.8 }, pay: { free: -0.5, peace: 0.3 }, nopay: { free: 0.6, own: 0.5 }, gate: { open: -0.9 }, giveback: { own: -0.6, peace: 0.6 }, house: { free: 0.7 }, charter: { free: 0.9 } }, PUT = {};
  Object.keys(W.cause).forEach(function (k) { var o = W.cause[k]; G.causeKind(k, { icon: o.icon, saw: o.saw, not: o.not, spirit: SPIRITS[k], words: function (c) { return K.fill(o.goal, { x: c.toName, item: c.k === 'ask' && c.item ? stuffWord(c.item) : c.item || 'it' }); }, put: function (c, t, p) { return PUT[k](c, t, p); } }); });
  function done(c, k, o, big) { causeSays(c, k, o, big !== false); G._causes.end(c, 'won'); return true; }
  function not(c, k, o) { causeSays(c, k, o, false); c.zeal -= 26; if (c.sure) G._causes.end(c, 'let go'); return false; }
  PUT.undo = undo;
  PUT.treaty = function (c, t) { var o = town(c.to), tr = o && G.offerTreaty(t, o, null, 'whisper'); return tr ? done(c, 'treaty') : not(c, 'notreaty'); };
  PUT.ask = function (c, t) { var o = town(c.to), it = c.item || 'grain', x = o && speaker(o), a = speaker(t), l, food = G.item(it) && G.item(it).food, tr; if (!o || !(food ? pantry(x) > pop(x) * 90 : rich(x, it) || stock(x, it) > 12)) return not(c, 'noask', { item: stuffWord(it) }); l = G.STUFF[it] && !G.tie(a, x).dig ? [{ k: 'dig', by: 'b', item: it }] : [{ k: 'pay', by: 'b', item: food ? best(x) : it, n: G.int(5, 9) }]; l.push({ k: 'pay', by: 'a', item: both(a, x, 'coins') ? 'coins' : food ? surplus(a, x) || best(a, l[0].item) : best(a), n: G.int(4, 7) }); if (l[1].item === l[0].item) l.pop(); tr = G.offerTreaty(a, x, l, 'whisper'); return tr ? done(c, 'ask', { item: stuffWord(it) }) : not(c, 'noask', { item: stuffWord(it) }); };
  PUT.post = function (c, t) { var o = town(c.to), m = o && !G._.ambassador(t, o) && !G.tie(t, o).war && sendPost(t, o); return m ? done(c, 'post', { q: names(crewOf(m)) }) : not(c, 'nopost'); };
  function owes(t) { var out = null; list().some(function (tr) { return holds(tr) && tr.terms.some(function (q) { if (q.k === 'pay' && speaks(tr[q.by]) === speaker(t)) { out = { tr: tr, q: q }; return true; } return false; }); }); return out; }
  PUT.pay = function (c, t) { var f = owes(t), g, r, it, x; if (!f) return not(c, 'nopayowed'); g = speaks(f.tr[f.q.by]); r = speaks(f.tr[other(f.tr, f.q.by)]); it = canSpare(g, f.q.item, f.q.n) ? f.q.item : best(g); if (!(stock(g, it) >= f.q.n)) return not(c, 'nopayowed'); x = {}; x[it] = f.q.n; if (!carry(g, r, x, { k: 'owed', tr: f.tr.id, i: f.tr.terms.indexOf(f.q), n: f.q.n, item: it }, ' with what is owed')) return not(c, 'nopayowed'); f.q.next = Math.max(f.q.next || 0, today()) + YEAR; f.q.missed = 0; believe(g, 3); return done(c, 'pay'); };
  PUT.nopay = function (c, t) { var f = owes(t); if (f) { causeSays(c, 'nopay', {}, true); G._causes.end(c, 'won'); G._.breakTreaty(f.tr, f.q.by, 'cause', f.q); return true; } if (t.under && G.askLeave) { if (G.askLeave(t, c)) { G._causes.end(c, 'won'); return true; } c.zeal -= 20; return false; } return not(c, 'nopayowed'); };
  PUT.gate = function (c, t) { var o = town(c.to), q = o && G.tie(t, o); if (!o || G.oneCountry(t, o) || q.war || q.press) return not(c, 'nogate'); causeSays(c, 'gate', { x: low(o.name) }, true); if (!q.row) K.quarrel(q, 'cause', { a: low(t.name), b: low(o.name), x: c.byName, by: t.id }, 0.12); press(q, t, o, 'shut'); G._causes.end(c, 'won'); return true; };
  /* Whatever t has taken from o in a war goes back: a strip of land, a hill, a figure, and the last word. */
  function returns(t, o) {
    var q = G.tie(t, o), n = 0, d = q.dig; if (q.line && q.line.give && q.line.give.to === t.id) { delete q.line.give; agree(q, null); n++; } if (d && d.how === 'taken' && d.by === t.id) { o.nodes.forEach(function (z) { var k; if (z.of !== t.id) return; for (k in z.kept || {}) z.have[k] = (z.have[k] || 0) + z.kept[k]; delete z.of; delete z.kept; }); q.dig = null; o.lackAt = 0; n++; }
    if (idolAt(t, o)) { G.giveBackIdol(t, o, 'back'); n++; } if (o.under && o.under.to === t.id) { o.under = null; n++; } if (n) { if (o.wounds) o.wounds = o.wounds.filter(function (w) { return w.by !== t.id; }); K.warm(q, 16); believe(t, 6); if (q.row) settle(q, '', {}); } return n;
  }
  PUT.giveback = function (c, t) { var o = town(c.to), n = o ? returns(t, o) : 0; return n ? done(c, 'giveback', { x: low(o.name) }) : not(c, 'nogiveback'); };
  PUT.house = function (c, t) { var r = G.realmOf(t), s = r && town(r.seat); if (!r || houseOf(r).kind !== 'seat') return not(c, 'nohouse'); if (!R.ask(s, function (p) { return (p.id === c.by ? 2 : 0) + G.idealsOf(p).free / 90 + (t === s ? 0.15 : 0.05) - (kindOf(s) === 'strong' ? 0.7 : 0) + G.range(-0.25, 0.3); }).ok) return not(c, 'nohouse'); done(c, 'house', { s: low(s.name) }); toHeads(r); return true; };
  PUT.charter = function (c, t, p) { var r = G.realmOf(t); if (!r || houseOf(r).charter || kindOf(town(r.seat)) === 'strong' && !c.sure) return not(c, 'nocharter'); done(c, 'charter', { r: r.name }); toCharter(r, p); return true; };
  var THING = { copper: 'copper_ore', tin: 'tin_ore', iron: 'iron_ore', stone: 'stone', stones: 'stone', rocks: 'stone', coal: 'coal', salt: 'salt', oil: 'oil', gold: 'gold', grain: 'grain', bread: 'bread', food: 'grain', wheat: 'grain', wood: 'log', fish: 'fish' };
  function readNote(text, p) {
    var w = ' ' + String(text).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f\u2018\u2019'`]/g, '').replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim() + ' ', t = G.homeTown ? G.homeTown(p) : town(p.town), S = G.S, o, k = null, i, n = / (dont|do not|never|stop|no more|not) /.test(w), r; if (!t || S.towns.length < 2 || !p) return null;
    o = G.townMeant ? G.townMeant(text, p) : null; if (o === t) o = null; if (!o) { r = (S.realms || NONE).filter(live).filter(function (q) { return w.indexOf(' ' + q.name.toLowerCase().replace(/^the /, '') + ' ') >= 0; })[0]; if (r && r.id !== t.realm) o = town(r.seat); } function worst(f) { return S.towns.filter(function (x) { return x !== t && tieOf(x, t) && f(tieOf(x, t), x); })[0] || null; }
    if (/ (rights|charter|constitution) /.test(w) && / (write|written|our|rights|need|want|make|have|give|a|of) /.test(w) && !/ rights? (now|here|there|away|side|hand) /.test(w)) k = 'charter';
    else if (/ (parliament|senate|congress|assembly|a chamber) /.test(w) || / (every|each|all|other) (the )?(town|towns|village|villages) .*(say|voice|vote|decide|seat|chair|heard|table) /.test(w)) k = 'house';
    else if (/ (open (the |our |up the )?(borders?|gates?)|let (the |those )?(strangers|refugees|people|them|newcomers) in|(take|welcome) (in )?(the )?(refugees|strangers)|shelter the) /.test(w) && !(o && / open /.test(w))) { if (G.law('shut', t)) return { k: 'unlaw', to: 'shut', toName: K.lawName({ id: 'shut' }) }; if (t.rule && !G.law('open', t)) return { k: 'law', to: 'open', toName: K.lawName({ id: 'open' }) }; return null; }
    else if (/ (ambassador|embassy|diplomat) /.test(w) || / (send|let) .*(live|living|stay) (in|with|at|among|there|over there) /.test(w) && o) k = 'post';
    else if (/ (give|hand|bring|take) .*back | return (the|their|her|his|it|what) | give .* (its|their) (hill|land|idol|figure) /.test(w) && (o || / (hill|land|idol|figure|statue|strip|border|field) /.test(w))) { k = 'giveback'; o = o || worst(function (q, x) { return (q.line && q.line.give && q.line.give.to === t.id) || q.dig && q.dig.how === 'taken' && q.dig.by === t.id || idolAt(t, x) || x.under && x.under.to === t.id; }); }
    else if (/ (pay|paying|repay|the cart|what (we|you) owe|tribute|debts?) /.test(w) && !/ (attention|respect|visit|worker|workers|taxes) /.test(w)) { k = n ? 'nopay' : 'pay'; r = owes(t); o = o || r && speaks(r.tr[other(r.tr, r.q.by)]) || t.under && town(t.under.to); }
    else if (/ (break|tear up|cancel|ignore|end) (the |our |that |this )?(treaty|agreement|deal|pact) /.test(w)) { k = 'nopay'; r = owes(t); o = o || r && speaks(r.tr[other(r.tr, r.q.by)]); }
    else if (o && / (close|shut|lock|bar|block) .*(gate|gates|border|borders|road|door|doors) | (stop|end|no more|no) (all |the )?(trade|trading|selling) | do not (trade|sell) | dont (trade|sell) /.test(w)) k = 'gate';
    else if (/ (treaty|agreement|a deal|contract|pact) /.test(w)) { k = 'treaty'; o = o || S.towns.filter(function (x) { var q = tieOf(x, t); return x !== t && q && q.met && !G.oneCountry(x, t); }).sort(function (x, y) { return tieOf(y, t).met - tieOf(x, t).met; })[0]; }
    else if (o && / (ask|beg|buy|request|get|trade|need|want) /.test(w)) { for (i in THING) if (w.indexOf(' ' + i + ' ') >= 0) { k = 'ask'; r = THING[i]; break; } if (k) return { k: 'ask', to: o.id, toName: low(o.name), item: r }; }
    if (!k) return null; if (k === 'charter' || k === 'house') return { k: k, to: null, toName: low(t.name) }; return o ? { k: k, to: o.id, toName: low(o.name) } : k === 'pay' || k === 'nopay' ? { k: k, to: null, toName: 'them' } : null;
  }
  G._.readDiplo = readNote;
  var read0 = G.readCause, hint0 = G.hintOf, heart0 = G.takeToHeart; G.readCause = function (text, p) { return readNote(text, p) || read0(text, p); };
  G.hintOf = function (text, p) { return readNote(text, p) ? null : hint0 ? hint0(text, p) : null; };
  function hasSay(p) { var r = (town(p.town) || {}).rule; return !!r && (r.head === p.id && r.kind !== 'votes' || r.kind === 'votes' && r.head === p.id || !K.ALONE[r.kind] && r.seats.indexOf(p.id) >= 0 && r.seats.length < 4); }
  G.takeToHeart = function (p, r, text) { var c = heart0(p, r, text); if (c && W.cause[c.k] && hasSay(p)) c.sure = 1; return c; };
  function sureOnes() { (G.S.causes || NONE).forEach(function (c) { var p; if (!c.sure || c.over !== undefined || c.tried || G.S.tick - c.since < DAY * 0.3) return; p = person(c.by); if (p && p.town === c.town && !p.at) G._causes.put(c); }); }
  var ideas0 = G.hintIdeas; if (ideas0) G.hintIdeas = function (p) {
    var l = ideas0(p), t = G.homeTown ? G.homeTown(p) : town(p.town), S = G.S, o, q, m = [], r, i; if (!t || G.age(p) < 16 || S.towns.length < 2) return l; o = S.towns.filter(function (x) { return x !== t && tieOf(x, t) && tieOf(x, t).met; }); if (!o.length) return l; i = G.hash(p.id, G.date().days, 3); o = o[Math.floor(i * o.length)]; q = tieOf(o, t); r = G.realmOf(t);
    if (!between(t, o).length && !G.oneCountry(t, o)) m.push('Offer ' + low(o.name) + ' a treaty'); if (q.press || q.row) m.push('Make peace with ' + low(o.name)); (G.lackOf(t) || NONE).slice(0, 1).forEach(function (L) { if (rich(o, L.item)) m.push('Ask ' + low(o.name) + ' for ' + stuffWord(L.item)); }); if (!G._.ambassador(t, o) && knows(t, 'writing') && !G.oneCountry(t, o)) m.push('Send somebody to live in ' + low(o.name)); if (owes(t)) m.push('Do not pay them'); if (r && houseOf(r).kind === 'seat') m.push('Let every town have a say'); if (r && !houseOf(r).charter && knows(t, 'printing_press')) m.push('Write down our rights'); if (q.line && q.line.give && q.line.give.to === t.id) m.push('Give the land back to ' + low(o.name));
    if (m.length && G.hash(p.id, G.date().days, 8) < 0.55) l[l.length - 1] = m[Math.floor(G.hash(p.id, G.date().days, 9) * m.length)]; return l;
  };

  /* ================================================================ what people say to each other about it: js/46-talk-diplomacy.js */
  G.diploTalk = function (p, q) {
    var S = G.S, t = town(p.town), l = [], k, e, o, r, x, n; if (!t || !S.treaties || S.towns.length < 2 || p.guest || !G.chance(0.32)) return null; function add(w, topic, slots) { l.push([w * (0.5 + G.rnd()), topic, slots]); }
    if (q.post) { o = G.homeTown(q); add(6, 'guest', { town: low(o.name), name: q.name }); } (S.posts || NONE).forEach(function (z) { if (z.at === t.id && z.p !== q.id && z.st === 'there') { o = town(z.from); x = person(z.p); if (o && x) add(2, 'guest', { town: low(o.name), name: x.name }); } });
    for (k in S.ties) { e = S.ties[k]; if (e.a !== t.id && e.b !== t.id) continue; o = town(e.a === t.id ? e.b : e.a); if (!o) continue; if (e.press) add(e.press.step === 'word' ? 9 : 5, e.press.step === 'word' ? 'lastword' : 'gate', { town: low(o.name) }); if (e.line && e.line.st === 'claimed') add(3, 'border', { town: low(o.name), x: e.line.words }); }
    S.treaties.slice(-12).forEach(function (z) { var s = of(z, t), y; if (!s) return; y = called(z[other(z, s)]); if (z.st === 'talks' && z.after) add(7, 'table', { town: y }); else if (z.st === 'holds' && S.tick - z.since < DAY * 9) add(4, 'treaty', { town: y }); else if (z.st === 'broken' && today() - z.ended < 300) add(5, z.broke === s ? 'webroke' : 'theybroke', { town: y }); });
    r = G.realmOf(t); if (r && awake(r)) add(2.4, 'chamber', { town: low(town(r.seat).name) }); n = (S.papers || NONE).filter(function (z) { return z.town === t.id; })[0]; if (n) add(2, 'paper', { x: n.name }); if (!l.length) return null; l.sort(function (x, y) { return y[0] - x[0]; }); l = l[0]; return { topic: l[1], w: Math.min(9, 3 + l[0] * 0.8), slots: l[2], after: function () { if (l[1] === 'guest' && q.post) { G.bond(p, q, 3); G.bond(q, p, 3); } } };
  };

  /* ================================================================ for the page of a town: {treaties, posts, press, borders, house, word}, each with finished sentences
     treaties: [{id, name, st, other, lines: [...], text, kept: [...]}]     posts, press, borders: [{text, ...}]     house: {text, kind, charter: [...], votes: [...], seats} | null     word: {n, text} */
  G.diploWords = function (t) {
    var S = G.S, P = W.page, out = { treaties: [], posts: [], press: [], borders: [], house: null, word: null }, me = low(t.name), n = Math.round(wordOf(speaker(t))), k, e, o, r, h, i; if (S.towns.length < 2) return out;
    out.treaties = G._.treatiesOf(t).map(function (tr) {
      var s = of(tr, t) || 'a', x = called(tr[other(tr, s)]), text, kept = []; text = tr.st === 'talks' ? P.talks : (tr.since ? K.fill(P.first, { y: G.date(tr.since).year }) + ', ' : '') + (tr.st === 'broken' ? K.fill(P.broke, { g: tr.broke ? called(tr[tr.broke]) : 'somebody', y: yearOf(tr.ended || today()) }) : tr.st === 'over' ? K.fill(P.ended, { y: yearOf(tr.ended || today()) }) : tr.until === null ? P.always : K.fill(P.until, { y: yearOf(tr.until) }));
      tr.terms.forEach(function (q) { if (q.k === 'pay' && tr.st === 'holds') kept.push(G.cap(called(tr[q.by])) + (q.paid ? ' has brought it ' + (q.paid === 1 ? 'once' : count(q.paid) + ' times') : ' has not had to bring it yet') + (q.missed ? ', and is late this time.' : '.')); }); return { id: tr.id, name: tr.name ? G.cap(tr.name) : 'No name yet', st: tr.st, other: x, with: tr[other(tr, s)], lines: tr.terms.map(function (q) { return { k: q.k, icon: q.k, text: G.cap(clause(tr, q)) + '.' }; }), text: G.cap(text) + '.', kept: kept, who: tr.who.slice(), story: tr.story.slice(), after: tr.after };
    });
    (S.posts || NONE).forEach(function (q) { var p = person(q.p), here = q.at === t.id; o = town(here ? q.from : q.at); if (!p || !o || !here && q.from !== t.id) return; out.posts.push({ id: q.id, p: p.id, here: here, st: q.st, other: o.id, house: q.house, text: G.cap(K.fill(P.post[q.st][here ? 0 : 1], { p: p.name, o: low(o.name), t: me })) }); });
    (S.abroad || NONE).forEach(function (q) { var p = person(q.p), here = q.at === t.id; o = town(here ? q.from : q.at); if (!p || !o || !here && q.from !== t.id) return; out.posts.push({ id: q.id, p: p.id, here: here, st: q.k, other: o.id, text: G.cap(K.fill(P[q.k][here ? 0 : 1], { p: p.name, o: low(o.name), x: q.k === 'pupil' ? G.an(q.x) : '', w: q.war || 'the war' })) }); });
    for (k in S.ties) { e = S.ties[k]; if (e.a !== t.id && e.b !== t.id) continue; o = town(e.a === t.id ? e.b : e.a); if (!o) continue; if (e.press) out.press.push({ other: o.id, step: e.press.step, by: e.press.by, text: G.cap(K.fill(P.press[e.press.step][e.press.by === t.id ? 1 : 0], { t: me, o: low(o.name), day: W.day[e.press.day || 0], w: wantWords(e, town(e.press.by) || t, e.press.by === t.id ? o : t, e.press.wants) })) }); if (e.line && (e.line.st !== 'open' || near(t, o))) out.borders.push({ other: o.id, st: e.line.st, stones: e.line.stones, text: G.cap(K.fill(P.line[e.line.st], { t: me, o: low(o.name), x: e.line.words, n: e.line.stones < 11 ? count(e.line.stones) : e.line.stones })) }); }
    r = G.realmOf(t); if (r) { h = houseOf(r); i = { r: r.name, s: low(town(r.seat).name), n: count(h.seats.length) }; out.house = { kind: h.kind, closed: !!h.closed, text: G.cap(K.fill(h.closed ? P.house.closed : P.house[h.kind], i)), charter: h.charter ? h.charter.rights.map(function (id) { return { id: id, name: W.right[id].name, text: W.right[id].line }; }) : [], by: h.charter ? h.charter.by : null, seats: h.kind === 'chamber' ? h.seats.map(function (s) { var p = person(s.p), z = s.side && G.byId(S.sides || NONE, s.side); return { p: s.p, name: p ? p.name : 'Somebody', town: s.town, side: s.side, sideName: z ? z.name : null }; }) : [], votes: h.votes.slice().reverse().map(function (v) { return { t: v.t, ok: v.yes > v.no, yes: v.yes, no: v.no, text: G.cap(K.fill(P.vote, { about: v.about, n: v.yes ? count(v.yes) : 'nobody', m: v.no ? count(v.no) : 'nobody' })) }; }) }; }
    out.word = { n: n, text: G.cap(K.fill(P.word.filter(function (q) { return n >= q[0]; })[0][1], { t: me })) }; return out;
  };

  /* ================================================================ once a day, and when a world is opened */
  function tidy() {
    var S = G.S, changed = false; list().slice().forEach(function (tr) {
      if (tr.st !== 'holds' && tr.st !== 'talks') return; ['a', 'b'].forEach(function (s) { var x = tr[s], r, t, n; if (x.k === 'realm' && !realmBy(x.id)) { r = G.byId(S.realms || NONE, x.id); t = r && (town(r.into && realmBy(r.into) ? realmBy(r.into).seat : null) || town(r.seat)); if (t) { tr[s] = sideOf(t); changed = true; } } else if (x.k === 'town' && (t = town(x.id)) && G.realmOf(t)) { n = sideOf(t); tr[s] = n; changed = true; } });
      var a = A(tr), b = B(tr); if (!a || !b) { if (tr.st === 'talks') gone(tr); else over(tr, 'gone'); changed = true; return; } if (a === b || tr.a.k === tr.b.k && tr.a.id === tr.b.id) { if (tr.st === 'talks') gone(tr); else over(tr, 'one'); changed = true; return; }
      if (tr.st === 'holds' && between(a, b).some(function (o) { return o !== tr && o.st === 'holds' && o.since > tr.since && !tr.after && !o.after && o.terms.length >= tr.terms.length && o.terms.every(function (q) { return tr.terms.some(function (z) { return z.k === q.k; }); }); })) { over(tr, 'quiet'); changed = true; }
    });
    S.towns.forEach(function (t) { if (t.word !== undefined && Math.abs(t.word - 60) > 0.2) t.word = Math.round((t.word + (60 - t.word) * (1 - Math.pow(0.5, G.today().passed / (YEAR * 9)))) * 1000) / 1000; }); if (changed || dirty) mirror();
  }
  function daily() {
    var S = G.S, back = G.hereTown(); if (!S || !S.towns.length) return; if (!S.treaties) opened(); if (S.towns.length < 2) return; S.ties = S.ties || {}; S.wars = S.wars || []; R.remember(true);
    tidy(); talks(); keeping(); offers(); posting(); away(); lines(); houses(); papers(); wires(); league(); gates(); wounds(); sureOnes(); warmth(); if (dirty) mirror(); R.remember(false); G.enterTown(back);
  }
  G.on('day', daily);
  /* One of the four old promises, given in the middle of something else: js/49-laws.js. */
  var FROM = { trade: function () { return [{ k: 'market', by: null }]; }, road: function () { return [{ k: 'pass', by: null, who: 'traders' }]; }, help: function () { return [{ k: 'aid', by: null }, { k: 'stand', by: null }]; }, peace: function () { return [{ k: 'truce', by: null, n: 0 }]; } };
  G.signTreaty = function (tie, id) { var a = town(tie.a), b = town(tie.b); if (!a || !b || G.oneCountry(a, b) || !a.rule || !b.rule || !FROM[id]) return; if (id === 'peace') { if (tie.war || G.S.warEnd === G.S.tick || find('truce', a, b) || find('court', a, b) || G.chance(0.45)) return; var o = G.S.towns.length > 2 && G.chance(0.4) ? third(a, b) : null; write(a, b, [o ? { k: 'court', by: null, who: o.id } : { k: 'truce', by: null, n: G.int(4, 8) }].concat(G.chance(0.25) && tie.trades > 2 ? [{ k: 'pass', by: null, who: 'traders' }] : []), { why: 'row' }); return; } if (between(speaker(a), speaker(b)).length) return; write(a, b, FROM[id](), { why: 'wish' }); };
  /* A world from before: what had been promised becomes a treaty without an end, and nobody is suddenly at war. */
  function opened() {
    var S = G.S, by = {}, k, q, a, b, x, y, id; if (S.treaties) return; S.treaties = []; S.posts = S.posts || []; S.abroad = S.abroad || []; S.papers = S.papers || []; for (k in S.ties || {}) { q = S.ties[k]; a = town(q.a); b = town(q.b); if (!a || !b || !q.pacts || !q.pacts.length || G.oneCountry(a, b)) continue; x = speaker(a); y = speaker(b); if (x === y) continue; id = Math.min(x.id, y.id) + '|' + Math.max(x.id, y.id); by[id] = by[id] || { a: x, b: y, p: {} }; q.pacts.forEach(function (p) { if (FROM[p.id] && (by[id].p[p.id] === undefined || p.tick < by[id].p[p.id])) by[id].p[p.id] = p.tick; }); }
    Object.keys(by).forEach(function (id) { var o = by[id], ids = Object.keys(o.p), terms = [], since = 1e15, tr; if (!ids.length) return; ids.forEach(function (p) { terms = terms.concat(FROM[p]()); since = Math.min(since, o.p[p]); }); tr = { id: G.id(), name: null, a: sideOf(o.a), b: sideOf(o.b), terms: terms.slice(0, 5), since: since, until: null, st: 'holds', why: 'old', who: [], at: o.b.id, after: null, story: [] }; S.treaties.push(tr); tr.name = name(tr); }); dirty = true; if (S.towns.length > 1) mirror();
  }
  G.on('loaded', function () { stays = new Map(); staysOf = null; kinOf = null; dirty = true; if (G.S && G.S.towns && G.S.towns.length > 1 && !G.S.treaties) opened(); });
  G._diplo = { write: write, sign: sign, look: look, draft: draft, possible: possible, worth: worth, press: press, relax: relax, spoken: spoken, yields: yields, talks: talks, keeping: keeping, over: over, again: again, clause: clause, find: find, between: between, sendPost: sendPost, settleIn: settleIn, stay: stay, toHeads: toHeads, toCharter: toCharter, toChamber: toChamber, elect: elect, houseVote: houseVote, houseOf: houseOf, lawQuestion: lawQuestion, newLine: newLine, agree: agree, wound: wound, flee: flee, hands: hands, daily: daily, mirror: mirror, fits: fits, wedded: wedded, near: near, returns: returns, papers: papers, league: league, LIFE: LIFE, V: V, STANDS: STANDS, believe: believe, tidy: tidy, parts: { tidy: tidy, talks: talks, keeping: keeping, offers: offers, posting: posting, away: away, lines: lines, houses: houses, papers: papers, wires: wires, league: league, gates: gates, wounds: wounds, sureOnes: sureOnes, warmth: warmth } };      // for tests
})();
