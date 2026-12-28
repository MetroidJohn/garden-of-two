/* Garden of Two — what people think is right, and what they do about it together.

   Everybody holds ideals. They come from somebody's nature, from the table they grew up at and from what happens to them, and they move: a hungry winter, a
   stranger who turned out to be kind, a friend who talks well. Every ideal has two ends, and neither of them is the right one. Whoever feels strongly about
   something says it out loud one evening, and if three others nod, there is a group with a name. Groups want something: a law, the end of a law, another way of
   deciding. They hold speeches, win and lose, make deals, fall out, or leave and build a town where it is done their way.

   Saved, all plain data:
     p.ideal   {own, open, new, peace, free, earth, sky}: -100..100, from the age of 12      p.side: the group they belong to
     S.sides   [{id, key: which ideal, dir: 1 | -1, name, symbol, founder, founderName, born, town, won, lost, ended}]
     S.meets   meetings of today: {id, town, kind: 'speech' | 'circle' | 'sit' | 'count', how, x, y, from, until, by, side, label, seats: {}, ask: {}, who: []} */
(function () {
  'use strict';
  var C = G.C, DAY = C.DAY;
  function person(id) { return G.byId(G.S.people, id); }
  function low(name) { return String(name).replace(/^The /, 'the '); }
  function inTown(t, fn) { var back = G.hereTown(), r; G.enterTown(t); r = fn(); G.enterTown(back); return r; }
  function fill(s, o) { return s.replace(/\{(\w+)\}/g, function (m, k) { return o[k] === undefined ? '' : o[k]; }).replace(/(^|[.!?\u201d] )the /g, '$1The '); }
  function slow() { return Math.max(0.06, G.share()); }
  /* Everybody who has a say in this town and is at home. */
  function adults(t) { return G.S.people.filter(function (p) { return p.town === t.id && !p.at && !p.guest && G.age(p) >= 16; }); }

  /* ================================================================ the ideals */
  var IDEAL = {
    own: [{ word: 'Mine', text: 'What you make is yours' }, { word: 'Ours', text: 'What we have, we share' }],
    open: [{ word: 'Welcome', text: 'The door stays open' }, { word: 'Home', text: 'Our own come first' }],
    new: [{ word: 'Change', text: 'Try it and see' }, { word: 'Custom', text: 'Keep what has always worked' }],
    peace: [{ word: 'Peace', text: 'Talk, and then talk again' }, { word: 'Strength', text: 'Nobody pushes us around' }],
    free: [{ word: 'Freedom', text: 'Let people do as they like' }, { word: 'Order', text: 'Somebody has to say how it is done' }],
    earth: [{ word: 'The wild', text: 'The woods are not ours' }, { word: 'Work', text: 'There is so much to build' }],
    sky: [{ word: 'Faith', text: 'There is more than we can see' }, { word: 'Proof', text: 'Show it to me' }]
  };
  var KEYS = Object.keys(IDEAL), NONE = { own: 0, open: 0, new: 0, peace: 0, free: 0, earth: 0, sky: 0 };
  G.IDEALS = IDEAL;
  /* What a law stands for: which ideals speak for it, and which against. The second list is for the laws that only this world has (js/49-ways.js). */
  var SPIRIT = {
    share: { own: -1 }, trees: { earth: 1 }, quiet: { new: -0.6, free: -0.6 }, water: { earth: 0.6, free: -0.4 }, old: { new: -0.7, own: -0.4 }, day: { earth: 0.5, sky: 0.5, new: -0.3 }, guests: { open: 1 }, measure: { free: -0.6, own: 0.3 },
    school: { new: 1 }, spring: { earth: 1 }, word: { free: 1 }, books: { new: 0.8 }, healers: { own: -0.7, open: 0.4 }, smoke: { earth: 1 }, lights: { earth: 0.6, sky: 0.6 }, last: { peace: 1 }, promise: { peace: 0.6, free: -0.4 }, trades: { free: -0.6, earth: -0.5 },
    own: { own: 1, free: 0.4 }, common: { own: -1 }, tenth: { own: -0.6, free: -0.7 }, open: { open: 1 }, shut: { open: -1 }, secret: { open: -0.7, own: 0.5 }, watch: { peace: -0.6, free: -0.5 }, market: { own: 0.5, open: 0.5 }, many: { own: -0.9 }, few: { new: 0.5, earth: 0.4 },
    belief: { free: 0.8, sky: -0.4 }, terms: { free: 0.9 }, holy: { sky: 1, free: -0.5 }, arms: { peace: -1 }
  }, SPIRIT2 = {
    spare: { earth: 1 }, gift: { own: -0.8 }, care: { free: -0.4, own: -0.3 }, hands: { own: -0.8, earth: -0.3 }, evening: { own: -0.5, new: -0.4 }, wake: { free: 0.6 }, enough: { own: -0.6, free: -0.4 }, path: { own: -0.5 }, teach: { new: 0.8 }, night: { sky: 0.7, new: -0.3 },
    remember: { new: -0.6, own: -0.3 }, ask: { new: 0.8, free: 0.3 }, tame: { earth: 0.8, peace: 0.4 }, tree: { earth: 0.8 }, lid: { free: -0.4, new: -0.3 }, names: { new: -0.9 }, morning: { free: 0.5 }, table: { own: -0.7, open: 0.3 }, twice: { new: -0.5, free: -0.3 }, stranger: { open: 0.9 }
  };
  G.spiritOf = function (l) { return (l && (l.own ? SPIRIT2[l.own] : SPIRIT[l.id])) || {}; };
  /* How well somebody's ideals go with something, -1..1. */
  G.like = function (v, w) { var s = 0, n = 0, k; for (k in w) { s += (v[k] || 0) / 100 * w[k]; n += Math.abs(w[k]); } return n ? s / n : 0; };
  function side(id) { return id ? G.byId(G.S.sides || [], id) : null; }
  G.sideOf = function (p) { var s = p && side(p.side); return s && s.ended === undefined ? s : null; };

  function born(p) {
    var t = p.trait, f = function (n) { return ((n === undefined ? 0.5 : n) - 0.5) * 2; }, kind = f(t.kind), care = f(t.careful), cur = f(t.curious), hard = f(t.hardy), v = {}, k, home = [p.mom, p.dad].map(function (id) { return id && G.person(id); }).filter(function (q) { return q && q.ideal; });
    var own = {
      own: -50 * kind + 22 * hard, open: 42 * kind + 34 * cur - 26 * care, new: 66 * cur - 44 * care, peace: 58 * kind - 40 * hard + 12 * care, free: 44 * cur - 44 * care + 12 * hard, earth: 26 * kind + 22 * care - 30 * hard, sky: (G.hash(p.id, 11, 83) * 1.5 + kind * 0.25 - 0.8) * 60
    };
    KEYS.forEach(function (k, i) { v[k] = Math.round(G.clamp(own[k] * 0.7 + (G.hash(p.id, 23 + i * 7, 41) - 0.5) * 96 + (home.length ? home.reduce(function (n, q) { return n + q.ideal[k]; }, 0) / home.length * 0.5 : 0), -92, 92)); });
    return v;
  }
  G.idealsOf = function (p) { if (p.ideal) return p.ideal; if (p.died !== undefined || !p.trait || G.age(p) < 12) return NONE; return (p.ideal = born(p)); };
  /* Something moves one of them. */
  G.sway = function (p, k, n) { var v = G.idealsOf(p); if (v === NONE || !n) return; v[k] = Math.round(G.clamp(v[k] + n * (1 - Math.abs(v[k]) / 160), -96, 96) * 10) / 10; };
  /* What matters most to somebody, or to a whole town: [{k, dir, n, word, text}], strongest first. */
  function ranked(v, least) { return KEYS.map(function (k) { var d = v[k] >= 0 ? 0 : 1; return { k: k, dir: d ? -1 : 1, n: Math.abs(v[k]), word: IDEAL[k][d].word, text: IDEAL[k][d].text }; }).filter(function (q) { return q.n >= (least || 0); }).sort(function (a, b) { return b.n - a.n; }); }
  G.idealsRanked = function (p, least) { return ranked(G.idealsOf(p), least); };
  G.spirit = function (t) { var l = adults(t), v = {}; KEYS.forEach(function (k) { v[k] = l.length ? l.reduce(function (n, p) { return n + G.idealsOf(p)[k]; }, 0) / l.length : 0; }); return v; };
  G.spiritRanked = function (t, least) { return ranked(G.spirit(t), least); };

  /* What a day does to what somebody thinks is right. Life pulls at it, and their nature (p.root) pulls back, so nobody ends up a fanatic because of one hard winter. */
  function live(p, t, f) {
    var n = p.need, a = G.age(p), b = p.bother, S = G.S, v = p.ideal, d, q = f * 0.4;
    if (!p.root) p.root = KEYS.map(function (k) { return Math.round(v[k]); });
    KEYS.forEach(function (k, i) { v[k] += (p.root[i] - v[k]) * 0.028 * f; p.root[i] = Math.round((p.root[i] + (v[k] - p.root[i]) * 0.004 * f) * 100) / 100; }); f = q;
    if (n.food < 34) G.sway(p, 'own', (p.trait.kind > 0.38 ? -1.6 : 1.4) * f);
    if ((b.gather || 0) > 66) G.sway(p, 'earth', 0.9 * f); if ((b.craft || 0) > 66) G.sway(p, 'earth', -0.8 * f);
    if ((b.rest || 0) > 64) G.sway(p, 'free', -0.8 * f); if ((b.joy || 0) > 70) G.sway(p, 'free', 0.8 * f); if ((b.learn || 0) > 74) G.sway(p, 'new', 0.8 * f);
    if (p.wound && G.since(p.wound) < 2) G.sway(p, 'peace', (p.trait.kind + G.hash(p.id, 5, 9) > 0.92 ? 2.4 : -2.2) * f);
    if (G.threatened && t.id !== undefined && S.wars && G.threatened(t)) { G.sway(p, 'peace', (G.hash(p.id, 5, 9) - 0.62) * 2.6 * f); G.sway(p, 'open', -0.7 * f); }
    if (p.from === 'traveler' && a < 60) G.sway(p, 'open', 0.4 * f);
    if (a > 54) { G.sway(p, 'new', -0.5 * f); G.sway(p, 'free', -0.2 * f); }
    d = p.faith ? p.faith.depth : (p.wonder || 0) > 52 ? 30 : 8; G.sway(p, 'sky', (d - 34 - v.sky) * 0.03 * f);
    if (p.grief && p.grief > S.tick) G.sway(p, 'new', -0.6 * f);
    /* About once every two years somebody thinks about one of the laws they live with, or about how things are decided, and a year later they know what it did to them. */
    if (t.rule && a >= 16 && G.lookBack && G.rare(0.07)) {
      d = t.rule.laws.length && G.chance(0.65) ? G.pick(t.rule.laws) : null;
      if (d) G.lookBack(p, { it: G.spiritOf(d), irk: G.lawOf(d).irks || null, keep: 1 }, 'law', low2(G.lawOf(d).name)); else G.lookBack(p, { it: G.RULE[t.rule.kind].ideal, keep: 1 }, 'law', G.RULE[t.rule.kind].name.replace(/^The /, 'the '), { way: 1 });
    }
    /* What rubs all the time makes people want the opposite. */
    if (t.rule) t.rule.laws.forEach(function (l) { var i = G.lawOf(l).irks, s, k; if (!i || (b[i] || 0) < 58) return; s = G.spiritOf(l); for (k in s) G.sway(p, k, -s[k] * 0.5 * f); });
  }

  /* ================================================================ groups */
  var NAMES = {
    own: [['the Locked Chest', 'Mine and Yours', 'the Full Basket'], ['the Long Table', 'One Pot', 'the Open Hand']], open: [['the Open Door', 'the Extra Chair', 'the Lit Window'], ['the Closed Gate', 'Our Own First', 'the Small Circle']],
    new: [['the New Wheel', 'Tomorrow', 'Why Not'], ['the Old Way', 'As Always', 'the Worn Step']], peace: [['the White Cloth', 'the Soft Shoes', 'Talk First'], ['the Raised Arm', 'the Strong Door', 'Stand Up']],
    free: [['the Loose Knot', 'Every Voice', 'Leave Us Be'], ['the Straight Line', 'the Tight Knot', 'One Word']], earth: [['the Tall Trees', 'Let It Grow', 'the Quiet Woods'], ['the Busy Hands', 'the Big Hammer', 'Build It']], sky: [['Eyes Up', 'the Evening Bell', 'the Quiet Hour'], ['Feet on the Ground', 'Show Me', 'the Plain Truth']]
  };
  var SAYS = {
    own: [['\u201cI made this,\u201d {p} said, and held it up. \u201cIf it is everybody\u2019s, who will mend it?\u201d', '\u201cGive me one thing that is mine,\u201d {p} said, \u201cand I will look after it as long as I live.\u201d'], ['\u201cNobody ever carried a roof beam home alone,\u201d {p} said.', '\u201cWho is hungry while the stores are full?\u201d {p} asked. \u201cAnd why?\u201d']],
    open: [['\u201cEvery one of us came through a door that somebody opened,\u201d {p} said.', '\u201cWho has ever died of an open door?\u201d {p} asked.'], ['\u201cThere are nine chairs,\u201d {p} said. \u201cI can count, and so can you.\u201d', '\u201cFirst those who were here when the roof leaked,\u201d {p} said.']],
    new: [['\u201cMy grandmother carried water on her head,\u201d {p} said. \u201cShall we all, forever, because she did?\u201d', '\u201cIf it does not work, we will at least know something,\u201d {p} said.'], ['\u201cIt has held for thirty winters,\u201d {p} said. \u201cWhat has yours held?\u201d', '\u201cYou do not pull out a post to find out what it was for,\u201d {p} said.']],
    peace: [['\u201cName one thing that was better afterward,\u201d {p} said.', '\u201cI have more patience than anybody has stones,\u201d {p} said.'], ['\u201cI like peace,\u201d {p} said. \u201cI like it best with a good door in front of it.\u201d', '\u201cWhoever always steps aside is soon standing outside,\u201d {p} said.']],
    free: [['\u201cWho asked anybody to decide when I sleep?\u201d {p} said.', '\u201cA rule is a fence,\u201d {p} said. \u201cAsk which side of it you are on.\u201d'], ['\u201cIf everybody pulls where they like, the cart stays where it is,\u201d {p} said.', '\u201cSomebody has to say when it is enough,\u201d {p} said. \u201cOtherwise nobody does.\u201d']],
    earth: [['\u201cThe river was here first, and it has not complained so far,\u201d {p} said. \u201cIt will.\u201d', '\u201cCount the trees from here to the hill,\u201d {p} said. \u201cThen ask your mother how many she counted.\u201d'], ['\u201cA tree is nice,\u201d {p} said. \u201cA roof is nicer.\u201d', '\u201cWe could sit here and admire it, or we could build a bridge,\u201d {p} said.']],
    sky: [['\u201cYou look at your hands all day,\u201d {p} said. \u201cLook up once.\u201d', '\u201cSomebody thought of all this before we did,\u201d {p} said.'], ['\u201cShow it to me,\u201d {p} said. \u201cThen we can talk about it.\u201d', '\u201cThe roof was not mended by singing,\u201d {p} said.']]
  };
  function end(s) { return s.dir > 0 ? 0 : 1; }
  G.sideSays = function (s, p) { return fill(G.pick(SAYS[s.key][end(s)]), { p: p.name }); };
  G.membersOf = function (s, t) { return G.S.people.filter(function (p) { return p.side === s.id && (!t || p.town === t.id && !p.guest); }); };
  function present(t) { return (G.S.sides || []).filter(function (s) { return s.ended === undefined && G.S.people.some(function (p) { return p.side === s.id && p.town === t.id && !p.guest; }); }); }
  G.sidesIn = present;
  /* Who speaks for a group in a town: whoever began it, as long as they can, then the one the others listen to. */
  G.headOfSide = function (s, t) {
    var l = G.membersOf(s, t).filter(function (p) { return !p.at && !p.guest && G.age(p) >= 16; }), f = l.filter(function (p) { return p.id === s.founder && G.age(p) < 74; })[0];
    return f || l.sort(function (a, b) { return Math.abs(G.idealsOf(b)[s.key]) + b.made.length * 3 + Math.min(30, G.age(b) * 0.5) - Math.abs(G.idealsOf(a)[s.key]) - a.made.length * 3 - Math.min(30, G.age(a) * 0.5); })[0] || null;
  };
  var FOUND = [
    '{p} said out loud what some had only thought: {text}. {q} moved closer, and then {r} did. They call themselves {side}.',
    'It began with {p} and {q} talking until the fire was out. {text}, they said, and in the morning there were four of them. {side} is what the others call them.',
    '{text}. {p} said it so often that people began to say it back. {q} and {r} were the first. They are {side} now.'
  ];
  /* More often than not they call themselves after something of their own: a thing they know, a tree, an animal, one of them. */
  var OWN = {
    own: [['the {x} Keepers', '{p}\u2019s {x}', 'the {x} With a Name on It'], ['the Shared {x}', 'Everybody\u2019s {x}', 'the Big {x}']], open: [['the {x} by the Door', 'the Third {x}', '{p}\u2019s Open House'], ['the {x} Behind the Fence', 'the First Families', '{p}\u2019s Hearth']],
    new: [['the Next {x}', 'the Other {x}', 'the {x} Nobody Has Seen Yet'], ['the First {x}', 'the Old {x}', 'the {x} of Our Mothers']], peace: [['the Buried {a}', 'the Empty Hands', 'the {x} Between Us'], ['the Ready {a}', 'the {a} by the Door', 'the High Fence']],
    free: [['the Crooked {x}', '{p}\u2019s Own Way', 'the {x} Without a Rule'], ['the Counted {x}', 'the {x} in Its Place', 'the Swept Floor']], earth: [['Friends of the {tree}', 'the {beast} Path', '{p}\u2019s Meadow'], ['the Bigger {x}', 'the Hundred Bricks', 'the {x} Before Breakfast']],
    sky: [['the {x} Under the Stars', '{p}\u2019s Candle', 'the Second Look Up'], ['the Weighed {x}', 'the {x} You Can Touch', 'the Turned Stone']]
  };
  function ownName(k, dir, p) {
    var S = G.S, l = Object.keys(S.known).filter(function (id) { var i = G.INV[id]; return i && (i.kind === 'tool' || i.kind === 'goods' || i.kind === 'home') && !i.war && i.name.split(' ').length < 3 && !/s$/.test(i.name); }), x = l.length ? G.INV[G.pick(l)].name : 'Basket', a = ['sword', 'bow', 'wooden_spear'].filter(function (q) { return S.known[q]; })[0];
    return fill(G.pick(OWN[k][dir > 0 ? 0 : 1]), { p: p.name, x: x.replace(/(^|[ -])[a-z]/g, function (m) { return m.toUpperCase(); }), a: a === 'sword' ? 'Sword' : a === 'bow' ? 'Bow' : a ? 'Spear' : 'Stick', tree: G.pick(['Oak', 'Hazel', 'Fig Tree', 'Apple Tree', 'Pine']), beast: G.pick(['Deer', 'Rabbit', 'Duck', 'Goat', 'Boar']) });
  }
  function begin(p, k, dir, t, like) {
    var S = G.S, names = NAMES[k][dir > 0 ? 0 : 1].filter(function (n) { return !S.sides.some(function (s) { return s.name === n; }); }), s, l;
    s = { id: G.id(), key: k, dir: dir, name: G.chance(0.6) || !names[0] ? ownName(k, dir, p) : names[0] ? G.pick(names) : 'the New ' + NAMES[k][dir > 0 ? 0 : 1][0].replace(/^the /, ''), symbol: 'sd_' + k + (dir > 0 ? '1' : '2'), founder: p.id, founderName: p.name, born: S.tick, town: t.id, won: 0, lost: 0 };
    S.sides.push(s); p.side = s.id; l = like.slice(0, 4); l.forEach(function (q) { q.side = s.id; }); t.sideAt = S.tick;
    G.log('side', G.cap(fill(G.pick(FOUND), { p: p.name, q: l[0].name, r: (l[1] || l[0]).name, side: s.name, text: IDEAL[k][dir > 0 ? 0 : 1].text })), { who: [p.id].concat(l.map(function (q) { return q.id; })), big: true });
    G.note(p, 'feeling', s.symbol, 'Said it out loud today: ' + low2(IDEAL[k][dir > 0 ? 0 : 1].text) + '. Three others nodded.', '', null);
    p.say = { icon: s.symbol, until: G.soon(90), kind: 'say' }; G.emit('side', { side: s, town: t, what: 'new' }); return s;
  }
  function low2(s) { return s.charAt(0).toLowerCase() + s.slice(1); }
  var JOIN = ['Has joined {side}. It felt like coming in from the rain.', 'Sat with {side} tonight, and nodded so often that they gave {him} a cup.', 'Belongs to {side} now. {q} is glad, and shows it.'], LEAVE = ['Does not go along with {side} anymore. Nobody did anything wrong.', 'Has left {side}. It had begun to sound like somebody else talking.', 'Was the only one of {side} who did not nod, and noticed.'];
  function told(list, s, p, q) { return fill(G.pick(list), { side: s.name, him: p.sex === 'f' ? 'her' : 'him', q: q ? q.name : 'Somebody' }); }
  function join(p, s, q) { p.side = s.id; G.noteFeeling(p, 'side', s.symbol, told(JOIN, s, p, q)); }
  G._.joinSide = join;
  function groups(t) {
    var S = G.S, all = adults(t), here = present(t), p, l, k, dir, v, top, great = here.filter(function (s) { return all.filter(function (q) { return q.side === s.id; }).length > all.length * 0.36; })[0];
    all.forEach(function (p) {
      var s = side(p.side), v = G.idealsOf(p), best = null, bs = 0, near = null;
      /* When one group fills half of the town, some begin to miss the opposite, whatever it was, and even some of its own grow tired of hearing the same thing. */
      if (great) G.sway(p, great.key, -great.dir * (p.side === great.id ? (p.id === great.founder ? 0 : 0.5) : 2.2) * slow());
      if (s && s.ended !== undefined) { p.side = null; s = null; }
      if (s) { if (v[s.key] * s.dir < 6 && G.rare(0.2)) { G.noteFeeling(p, 'side', s.symbol, told(LEAVE, s, p)); p.side = null; } return; }
      here.forEach(function (s) { var n = v[s.key] * s.dir, m = 0, q; if (n < 26) return; q = all.filter(function (o) { return o.side === s.id; }).sort(function (a, b) { return (p.bond[b.id] || 0) - (p.bond[a.id] || 0); })[0]; m = q ? p.bond[q.id] || 0 : 0; if (n + m * 0.5 > bs) { bs = n + m * 0.5; best = s; near = q; } });
      if (best && G.rare(0.05 + bs / 1100)) join(p, best, near);
    });
    if (!t.rule || all.length < 9 || here.length > 3 || G.since(t.sideAt === undefined ? t.rule.since : t.sideAt) < 1.8 || !G.rare(0.12)) return;
    /* Somebody who feels strongly about something nobody here speaks up for yet, or who has had enough of those who do. */
    p = null; top = 0;
    all.forEach(function (q) {
      if (q.side || G.age(q) < 18 || G.age(q) > 72) return; v = G.idealsOf(q);
      KEYS.forEach(function (k) {
        var n = Math.abs(v[k]), dir = v[k] > 0 ? 1 : -1, foe, s; if (n < (great && k === great.key && dir !== great.dir ? 24 : 40) || here.some(function (s) { return s.key === k && s.dir === dir; })) return;
        foe = here.some(function (s) { return s.key === k; }); s = n + (foe ? 30 : 0) - G.S.sides.filter(function (s) { return s.key === k && s.dir === dir && s.ended === undefined; }).length * 14 + q.trait.playful * 12 + q.trait.curious * 10 + G.rnd() * 40; if (s > top) { top = s; p = [q, k, dir]; }
      });
    });
    if (!p) return; k = p[1]; dir = p[2]; p = p[0];
    l = all.filter(function (q) { return q !== p && !q.side && G.idealsOf(q)[k] * dir > (great && k === great.key ? 8 : 20); }).sort(function (a, b) { return (p.bond[b.id] || 0) + G.idealsOf(b)[k] * dir * 0.4 - (p.bond[a.id] || 0) - G.idealsOf(a)[k] * dir * 0.4; });
    if (l.length < 3) return;
    v = S.sides.filter(function (s) { return s.ended === undefined && s.key === k && s.dir === dir; })[0];
    if (v) { p.side = v.id; l.slice(0, 3).forEach(function (q) { q.side = v.id; }); t.sideAt = S.tick; G.log('side', p.name + ' had heard about ' + v.name + ' and what they say: ' + low2(IDEAL[k][dir > 0 ? 0 : 1].text) + '. Now there are some of them in ' + low(t.name) + ', too.', { who: [p.id] }); G.emit('side', { side: v, town: t, what: 'spread' }); return; }
    begin(p, k, dir, t, l);
  }

  /* ================================================================ meetings
     Somebody stands on a stump and speaks, everybody sits down in a circle, everybody drops a pebble in a jar, or everybody simply sits and does nothing.
     js/40-mind.js asks G.meetingFor(p) whenever somebody decides what to do next, and tells G.atMeeting(p, id) when they have been there. */
  G.callMeeting = function (t, m) {
    var S = G.S, d = G.date(), s = inTown(t, function () { var b = G.built('campfire')[0], c = S.map.camp; return b ? { x: b.x + 0.5, y: b.y + 0.5 } : { x: c.x + 0.5, y: c.y + 1.5 }; }), dawn = S.tick - d.t;
    S.meets = S.meets || [];
    if (S.meets.some(function (q) { return q.town === t.id; }) || (S.rites || []).some(function (r) { return r.town === t.id && r.until > dawn + (m.at || 0); })) return null;
    m = Object.assign({ id: G.id(), town: t.id, how: 'sit', x: s.x, y: s.y, by: null, side: null, seats: {}, ask: {}, who: [] }, m); m.from = dawn + m.at; m.until = dawn + m.to; delete m.at; delete m.to;
    S.meets.push(m); return m;
  };
  function comes(p, m) {
    var s, v, a = G.age(p); if (m.ask[p.id] !== undefined) return m.ask[p.id];
    if (m.cause) { s = G.byId(G.S.causes || [], m.cause); v = m.by === p.id || (s && s.with.indexOf(p.id) >= 0) ? 1 : 0.34 + p.trait.curious * 0.2 + (p.bond[m.by] || 0) * 0.004; }
    else if (m.kind === 'speech') { s = side(m.side); v = p.side === m.side ? 1 : 0.3 + p.trait.curious * 0.25 + (p.bond[m.by] || 0) * 0.004 + (s && G.idealsOf(p)[s.key] * s.dir < -40 ? 0.15 : 0); if (m.by === p.id) v = 1; }
    else v = m.kind === 'sit' ? (a >= 16 && G.approves(p, G.town(m.town)) < 47 ? 1 : 0) : m.kind === 'count' ? (a >= 16 ? 0.95 : 0) : a >= 14 ? 0.9 : 0;
    return (m.ask[p.id] = G.chance(v) ? 1 : 0);
  }
  G.meetingFor = function (p) {
    var l = G.S.meets, i, m, k, a, x, y, n, t = G.S.tick; if (!l || !l.length || p.sick || p.guest) return null;
    for (i = 0; i < l.length; i++) {
      m = l[i]; if (m.town !== p.town || t < m.from || t > m.until || (m.who.indexOf(p.id) >= 0 && m.kind !== 'sit') || !comes(p, m)) continue;
      if (m.by === p.id && m.kind === 'speech') return { id: m.id, x: Math.floor(m.x), y: Math.floor(m.y) + 1, how: 'speak', u: 118, label: m.label };
      k = m.seats[p.id]; n = Object.keys(m.seats).length;
      if (!k) for (a = m.kind === 'speech' ? 0.35 + (n % 7) * 0.4 : n * 2.4 + 0.6, y = 0; y < 14 && !k; y++, a += m.kind === 'speech' ? 0.4 : 0.7) { x = m.kind === 'count' ? 1.4 + (n + y) % 3 * 0.8 : 2 + (n + y) * (m.kind === 'speech' ? 0.17 : 0.12); k = [Math.floor(m.x + Math.cos(a) * x * 1.25), Math.floor(m.y + Math.sin(a) * x), 0]; if (!G.canStand(k[0], k[1])) k = null; }
      if (!k || ++k[2] > (m.kind === 'sit' ? 30 : 3)) continue; m.seats[p.id] = k;
      return { id: m.id, x: k[0], y: k[1], how: m.how, u: m.kind === 'sit' ? 66 : 88, label: m.kind === 'speech' ? 'Listening to ' + (person(m.by) || {}).name : m.label };
    }
    return null;
  };
  G.meeting = function (id) { return G.byId(G.S.meets || [], id); };
  G.atMeeting = function (p, id) {
    var m = G.meeting(id), s, by, v, f, n; if (!m || m.who.indexOf(p.id) >= 0) return;
    m.who.forEach(function (q) { var o = person(q); if (o) G.bond(p, o, m.kind === 'count' ? 0.3 : 1); }); m.who.push(p.id);
    p.need.company = Math.min(100, p.need.company + 16); if (m.kind === 'circle') p.need.joy = Math.min(100, p.need.joy + 10);
    if (m.kind !== 'speech' || p.id === m.by) return; if (m.cause) { G.heardCause(p, m); return; }
    s = side(m.side); by = person(m.by); if (!s || !by) return; v = G.idealsOf(p); f = 0.4 + 0.6 * Math.min(1, G.share() * 3); n = v[s.key] * s.dir;
    if (n < -45 && p.side && p.side !== s.id) { G.sway(p, s.key, -s.dir * 2.5 * f); if (G.grudge && G.chance(0.12)) G.grudge(p, by, 10, 'ideal', { k: s.key }); return; }        // some only hear why they are right
    G.sway(p, s.key, s.dir * (2 + (p.bond[by.id] || 0) * 0.035 + by.trait.playful * 2.4) * f);
    if (!p.side && n > 14 && G.chance((0.1 + n / 420) * f)) join(p, s, by);
    if (G.chance(0.16)) G.noteFeeling(p, 'speech', s.symbol, n > 0 ? G.pick(['{by} put it better than I ever could.', 'Listened to {by} with folded arms, and then without.', 'Would have clapped, but nobody else did.']).replace('{by}', by.name) : G.pick(['{by} talks well. That is what worries me.', 'Listened to {by} to the end. It is only polite.', 'Went home before {by} had finished.']).replace('{by}', by.name));
  };
  /* Called every tick while there is a meeting somewhere. */
  G.meetsTick = function () {
    var S = G.S, l = S.meets; if (l && l.length && S.tick % 6 === 0) G.each(l, goesHome);
  };
  function goesHome(m, i) { var S = G.S; if (S.tick <= m.until || !G.owns(m.town)) return; S.meets.splice(i, 1); if (m.kind === 'speech') spoken(m); else if (G.politics.met) G.politics.met(G.town(m.town), m); }
  function spoken(m) {
    var s = side(m.side), p = person(m.by), t = G.town(m.town), n = m.who.length, c = m.cause && G.byId(G.S.causes || [], m.cause);
    if (c && p && c.over === undefined && m.who.indexOf(p.id) >= 0 && n > 2 && G.chance(0.6)) G.log('cause', p.name + ' stood up in ' + low(t.name) + ' and spoke of ' + G.causeGoal(c) + '. ' + G.cap(c.with.length ? (['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'][c.with.length] || String(c.with.length)) + (c.with.length === 1 ? ' person stands' : ' people stand') + ' behind ' + (p.sex === 'f' ? 'her' : 'him') + ' by now.' : 'nobody clapped, but nobody left either.'), { who: [p.id] });
    if (!s || !p || m.who.indexOf(p.id) < 0) return;
    s.spoke = (s.spoke || 0) + 1; if (n < 3 || !(s.spoke === 1 || G.chance(0.3))) return;
    G.log('side', G.sideSays(s, p) + ' ' + (n > 9 ? 'Half of ' + low(t.name) + ' had come to listen.' : G.pick(['A few nodded, and one shook a head.', 'Afterward they talked about it for longer than the speech had been.', 'Somebody at the back said the opposite, and that was fine as well.'])), { who: [p.id] });
  }
  function speeches(t) {
    var here = present(t), s, p; if (!here.length || !G.chance(0.055 + here.length * 0.012)) return;
    s = G.pick(here); p = G.headOfSide(s, t); if (!p || p.sick || p.leaving) return;
    G.callMeeting(t, { kind: 'speech', how: 'sit', by: p.id, side: s.id, label: 'Saying what has to be said', at: C.DUSK - 90, to: C.DUSK + 30 });
  }

  /* ================================================================ two people talking about it. js/45-talk.js asks. */
  G.idealTalk = function (p, q) {
    var a, b, best = null, top = 0, same, t, s, h, f = 0.35 + 0.65 * Math.min(1, G.share() * 3), who;
    if (G.age(p) < 14 || G.age(q) < 14) return null; a = G.idealsOf(p); b = G.idealsOf(q); t = G.townOf(p); s = G.sideOf(p);
    if (t && t.rule && t.rule.head && t.rule.head !== p.id && t.rule.head !== q.id && G.approves(p, t) < 36 && G.chance(0.5)) { h = person(t.rule.head); if (h) return { topic: 'mood', w: 6, slots: { name: h.name }, after: function () { if (t.rule) G.bond(q, h, G.approves(q, t) < 50 ? -1.5 : 0.5); p.need.joy = Math.min(100, p.need.joy + 5); } }; }
    if (s && !G.sideOf(q) && b[s.key] * s.dir > 4 && G.chance(0.4)) return { topic: 'side', w: 6, slots: { side: s.name }, after: function () { G.sway(q, s.key, s.dir * 2.5 * f); if (b[s.key] * s.dir > 14 && G.chance((0.1 + b[s.key] * s.dir / 380 + (p.bond[q.id] || 0) / 500) * f)) join(q, s, p); } };
    KEYS.forEach(function (k) { var n = Math.sqrt(Math.abs(a[k] * b[k])) + G.rnd() * 30; if (Math.abs(a[k]) > 26 && Math.abs(b[k]) > 16 && n > top) { top = n; best = k; } }); if (!best) return null;
    same = a[best] * b[best] > 0; who = a[best] > 0 ? 0 : 1;
    return { topic: (same ? 'yes_' : 'no_') + best + (who ? 2 : 1), w: 4.5 + top / 30, slots: { ideal: low2(IDEAL[best][who].text) }, after: function () {
      var d = a[best] > 0 ? 1 : -1, bond = p.bond[q.id] || 0;
      if (same) { G.sway(p, best, d * 1.6 * f); G.sway(q, best, d * 2 * f); G.bond(p, q, 1.6); return; }
      if (bond > 34 && G.chance(0.35 + q.trait.kind * 0.35 + p.trait.kind * 0.1)) { G.sway(q, best, d * (2 + bond * 0.04) * f); G.sway(p, best, -d * 1.2 * f); return; }       // friends listen
      G.sway(q, best, -d * 1.4 * f); G.sway(p, best, d * 1.4 * f); G.bond(p, q, -2.4);
      if (G.grudge && G.chance(0.2 + p.trait.hardy * 0.1 - q.trait.kind * 0.14)) G.grudge(p, q, 9 + G.rnd() * 8, 'ideal', { k: best });
    } };
  };

  /* ================================================================ once a day, at dawn */
  G.idealsDaily = function () {
    var S = G.S, f = slow(); S.sides = S.sides || []; S.meets = [];
    S.people.forEach(function (p) { if (p.at || p.guest || G.age(p) < 12) return; G.idealsOf(p); live(p, G.town(p.town), f); });
    S.towns.forEach(function (t) { groups(t); speeches(t); });
    S.sides.forEach(function (s) {
      if (s.ended !== undefined || G.membersOf(s).length) return; s.ended = S.tick;
      G.log('side', G.cap(s.name) + ' ' + G.pick(['does not exist anymore. Nobody decided that. One day there was simply nobody left to ask.', 'has no members anymore. Some of what they wanted is so ordinary now that nobody remembers it was ever a question.']), { who: [] }); G.emit('side', { side: s, what: 'end' });
    });
    if (S.sides.length > 60) S.sides = S.sides.filter(function (s, i) { return s.ended === undefined || i >= S.sides.length - 40; });
  };
  /* For the card of a person: what matters to them, where they belong. */
  G.politicsOf = function (p) {
    if (G.age(p) < 12) return null; var t = G.townOf(p), n = t && t.rule ? G.approves(p, t) : null;
    return { ideals: G.idealsRanked(p, 18).slice(0, 3), side: G.sideOf(p), content: n, words: n === null ? '' : n > 72 ? 'Would not change a thing about how it is decided here' : n > 54 ? 'Fairly content with how it is decided here' : n > 40 ? 'Not sure about how it is decided here' : n > 26 ? 'Unhappy with how it is decided here' : 'Has had enough of how it is decided here' };
  };
})();
