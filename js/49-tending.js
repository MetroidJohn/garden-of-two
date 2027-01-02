/* Garden of Two — how people learn to leave something. At first they take what they find, all of it, as anybody would. Then somebody goes for reeds to where there have always been reeds, and there is water.
   Whoever has stood there remembers it, tells it by the fire and shows it to the children, and the next time leaves a few standing. Others have to be told more than once. After some years they put something
   back, reed roots at the water, a handful of flax, a hat full of earth from under the mushrooms, and one day it is a custom, or the law, or the third line of a faith. None of it happens to everybody at once,
   and none of it is for good: whoever has never seen an empty bank finds it hard to believe in one, and where there is plenty of everything, in a new country for instance, people take what they find.

   js/28-gone.js says what goes, js/26-nature.js what comes back by itself.

   Saved:
     p.tends     0..100, how much of it somebody has understood. From about 40 on they leave a few, from about 55 on they sow (will(), below, adds what the others do, a custom and a faith)
     p.sawBare   {k: what was missing there, t: tick, n: how often they have stood before such a place}
     town.tend   {was: {kind: how many stood near the houses when they began to count}, now: {kind}, gone: [{id, k, x, y, t, n: how many were taken there, who: [ids of those who have stood there]}], took, bare: how often something was taken to the
                  last piece, and how often a tree was picked bare, left: how often somebody left a few, sown: how many they have put back, stage: 0 they take everything, 1 some have noticed, 2 they leave a few,
                  3 they sow, 4 it is a custom, share: how many of them leave some, 0..1, mean: the same over the last years, keen: how many would sow, since: tick of the last stage, first: {key: 1} what has been told, next: when somebody may
                  propose something again, said: which sentences were last, miss: {item: tick} what they could not make something without}
   A custom of its own: 'leave' {x: item, n: how many are left standing} and 'back' {x: item}: a handful goes back into the ground (js/49-ways.js).

   To ask: G._.leaves(p, item) how many this one leaves, G._.leaving(p, item, busy) what to pass by when they look for some, G._.takesLast(p, item), G._.landWords(t) for the card of a town, G._.tendingOf(t). */
(function () {
  'use strict';
  var C = G.C, DAY = C.DAY, YEAR = C.YEAR, T = G.T, NONE = [], NEAR = 26, FAR = 42;
  /* item: what people go for. w: what they call it, p: "they are" and not "it is", g: what sort of thing it is, for the words, v: what one does to it (yesterday, today). sow: what somebody does who puts some back. */
  var KIND = {
    reeds: { item: 'reed', w: 'reeds', p: 1, g: 'tall', v: ['cut', 'cut'], sow: 'Setting reed roots at the water' }, tallgrass: { item: 'fiber', w: 'tall grass', p: 0, g: 'tall', v: ['cut', 'cut'], sow: 'Sowing grass' },
    flaxpatch: { item: 'flax', w: 'flax', p: 0, g: 'tall', v: ['pulled', 'pull'], sow: 'Sowing flax' }, wildgrain: { item: 'grain', w: 'wild grain', p: 0, g: 'tall', v: ['cut', 'cut'], sow: 'Scattering wild grain' },
    rootpatch: { item: 'root', w: 'wild roots', p: 1, g: 'low', v: ['dug up', 'dig up'], sow: 'Putting roots back into the ground' }, mushrooms: { item: 'mushroom', w: 'mushrooms', p: 1, g: 'low', v: ['picked', 'pick'], sow: 'Carrying mushroom earth under the trees' },
    herbs: { item: 'herb', w: 'herbs', p: 1, g: 'low', v: ['picked', 'pick'], sow: 'Planting herbs' }, flowers: { item: 'flower', w: 'flowers', p: 1, g: 'low', v: ['picked', 'pick'], sow: 'Sowing flowers' },
    fishing: { item: 'fish', w: 'fish', p: 1, g: 'fish', v: ['caught', 'catch'] }, nest: { item: 'egg', w: 'eggs', p: 1, g: 'nest', v: ['took', 'take'] }, shells: { item: 'shell', w: 'shells', p: 1, g: 'shell', v: ['picked up', 'pick up'] }
  }, OF = {}, BEARS = { fruit: 'fruit', berry: 'berries', nut: 'nuts', leaf: 'leaves', stick: 'sticks', cotton: 'cotton', coffee_bean: 'coffee beans', spice: 'spice' }, EATEN = { fruit: 1, berry: 1, nut: 1, mushroom: 1, root: 1, egg: 1, fish: 1 };
  Object.keys(KIND).forEach(function (k) { OF[KIND[k].item] = k; });
  G._.TENDED = KIND;
  function person(id) { return id ? G.byId(G.S.people, id) : null; }
  function town(id) { return id ? G.byId(G.S.towns, id) : null; }
  function low(t) { return String(t.name).replace(/^The /, 'the '); }
  function r1(v) { return Math.round(v * 10) / 10; }
  function years() { return G.cal() / DAY / YEAR; }
  function here(t, from) { return G.S.people.filter(function (p) { return p.town === t.id && !p.at && !p.guest && G.age(p) >= (from || 14); }); }
  function inTown(t, fn) { var back = G.hereTown(), r; if (back === t) return fn(); G.enterTown(t); r = fn(); G.enterTown(back); return r; }

  /* ================================================================ words */
  function fill(s, o) { return s.replace(/\{(\w+)\}/g, function (m, k) { return o[k] === undefined ? '' : o[k]; }).replace(/(^|[.!?\u201d] )the /g, '$1The '); }
  /* {x}: what it is about, and the little words that go with it. */
  function slots(t, k, p, more) {
    var q = KIND[k], w = q ? q.w : BEARS[k] || k, m = q ? q.p : k !== 'fruit' && k !== 'cotton' && k !== 'spice', f = p && p.sex === 'f';
    return Object.assign({ t: t ? low(t) : 'the village', x: w, X: G.cap(w), is: m ? 'are' : 'is', was: m ? 'were' : 'was', has: m ? 'have' : 'has', does: m ? 'do' : 'does', it: m ? 'they' : 'it', It: m ? 'They' : 'It', them: m ? 'them' : 'it', self: m ? 'themselves' : 'itself', much: m ? 'a great many' : 'a great deal', did: q ? q.v[0] : 'picked', do: q ? q.v[1] : 'pick',
      p: p ? p.name : 'somebody', he: f ? 'she' : 'he', He: f ? 'She' : 'He', him: f ? 'her' : 'him', his: f ? 'her' : 'his', item: q ? q.item : k, k: k }, more);
  }
  /* A sentence may say in front where it fits: #tall, #low, #fish, #nest, #shell, #tree, #plant (tall or low), #fire (there is one), #many (more than a handful of them), #born (somebody who grew up there). Several with a comma, one or the other with a bar. */
  function fit(s, t, k, p) {
    var m = /^#([a-z,|]+) /.exec(s), q = KIND[k]; return !m || m[1].split(',').every(function (a) { return a.split('|').some(function (b) {
      return b === 'fire' ? !!t && inTown(t, function () { return G.built('campfire').length > 0; }) : b === 'many' ? !!t && here(t).length > 5 : b === 'born' ? !!t && !!p && p.born >= t.founded && G.age(p) > 17 : b === 'plant' ? !!q && (q.g === 'tall' || q.g === 'low') : b === 'tree' ? !q : !!q && q.g === b; }); });
  }
  /* Never the same one twice in a row. Every town remembers for itself what was said last, because each of them may be lived on another core. */
  function one(key, l, t, k, p) { var d = t && t.tend, m = d ? d.said || (d.said = {}) : {}, i; l = l.filter(function (s) { return fit(s, t, k, p); }); if (!l.length) return ''; i = Math.floor(G.rnd() * l.length); if (l.length > 1 && m[key] === i) i = (i + 1) % l.length; m[key] = i; return l[i].replace(/^#[a-z,|]+ /, ''); }
  function tell(t, key, o, who, big) { var s = one('tend' + key, STORY[key], t, o.k, (who || NONE)[0]); if (s) G.log('nature', G.cap(fill(s, o)), { who: (who || NONE).filter(Boolean).map(function (p) { return p.id; }), what: o.item || null, big: !!big }); }
  function note(p, key, o, icon) { var s = G.noteFeeling && G.age(p) >= 5 && one('own' + key, OWN[key], G.townOf(p), o.k, p); if (s) G.noteFeeling(p, 'tend' + key, icon || o.item, G.cap(fill(s, o))); }
  var STORY = {
    gone: ['{p} {did} the last of the {x} near {t} today. There had always been {x} there, and so nobody had ever counted.', '#plant Where there {was} {x} near {t}, there is only ground now. {p} stood there with a knife in one hand and nothing in the other.', 'There {is} no {x} left around {t}. Everybody remembers that there {was} {much}, and nobody remembers taking more than an armful.',
      'For {x} one has to leave {t} by now and walk until noon. {p} did, and came home when it was dark.', '{p} went out of {t} for {x}, to the old place, and then to the next one, and then to one that somebody had once mentioned.'],
    wet: ['{p} cut the last of the {x} near {t}. One can see all of the water now. It is a nice view, and nobody had asked for it.', 'The bank near {t} is bare. {p} took the last {x} home, and the ducks went somewhere else.', 'There {is} no {x} left at the water near {t}. The wind has nothing to play with there, and it is very quiet.'],
    water: ['Nobody near {t} has caught a fish for a long time. {p} says that they have moved. The others think that they have eaten them.', '{p} pulled the last fish out of the water near {t}. It was a small one. One does not notice that it is the last one until one goes fishing the next day.'],
    nest: ['There is no nest left near {t}. The eggs were good, says {p}, and that was the trouble with them.', '{p} looked into every bush around {t} and found no egg in any of them. It has also become quiet in the morning.'],
    noticed: ['#fire {p} told it by the fire in {t}: where the {x} {was}, there is nothing. It had only ever been one armful at a time, said {p}, and always somebody else\u2019s.', '#plant|fish {p} of {t} went back to the same place for {x}, and then once more, to be sure. In the evening {he} said that {it} {does} not come back by {self}.',
      '#many \u201cWe have done that,\u201d said {p} in {t}, and nobody asked what. All of them had been to the place where the {x} used to be.', '#born {p} drew it in the dust for the others in {t}: here {was} the {x} when {he} was small, and here {is} the {x} now. The second place was behind the bench.', '\u201cIt was right here,\u201d said {p}, and stood where the {x} had been, not far from {t}. Then {he} looked at {his} own hands, first one and then the other.'],
    trees: ['There is not one ripe thing left on the trees around {t}. Somebody was always there before it was ripe, {p} says, and yesterday it was {him}.', 'A tree that has been picked to the last one takes its time, they have learned in {t}. {p} stood under one with an empty basket, and the tree said nothing.', 'They are eating the {x} of {t} before {it} {is} ripe, because otherwise somebody else does. {p} has a stomachache, and so do the others.'],
    leaves: ['#plant,many Nobody in {t} has made a rule of it, but whoever goes for {x} now leaves a few standing. {p} began with it. The others looked, and then did the same.', '#plant In {t} one can tell by the {x} who has been there. Some leave three standing, and some leave footprints. There are more of the first kind now.', '#plant,many \u201cAnd those?\u201d asked a child in {t}, about the last few that {p} had left standing. \u201cThose are next year,\u201d said {p}.',
      '#fish In {t} the small fish go back into the water now, and the largest one as well. {p} began with it. The largest one knows how it is done, said {p}.', '#nest Whoever finds a nest near {t} now leaves an egg in it. {p} began with it, and says good morning to the bird as well.', '{p} does not take everything anymore, wherever {he} goes for something, and in {t} that has turned out to be catching.', 'In {t} they have begun to leave something wherever they take something. It was {p} who said that one can also stop before the end.'],
    sows: ['{p} put {x} into the ground near {t}, on purpose, where there used to be some. {He} patted the earth flat, and then did not know what to do with {his} hands.', '{p} of {t} has begun to put something back. Today it was {x}. It looked like nothing at all, and {he} walked around it twice.', 'Somebody was seen near {t} with a digging stick and a wet bundle, going the wrong way: out. It was {p}, and in the bundle {was} {x}.'],
    back: ['There {is} {x} near {t} again. The children had never seen {them} there, and the old ones went to look, one after the other, as if by accident.', '{X} near {t}, after all these years. {p} counted, and then told nobody how many, so that nobody would go and get {them}.', '#plant Where they had put {x} into the ground near {t}, there {is} {x} now. It is hard to say why that should surprise anybody.'],
    forgot: ['It has been a long time since there {was} no {x} near {t}. Hardly anybody leaves some for later now. Those who could have said why are not here anymore.', 'The old people of {t} always left a few, and never said what for. Now everybody takes all of it. It is quicker.'],
    seeds: ['{p} brought {x} to {t} from {o}, with the roots on and wrapped in wet moss. In {o} they had only smiled about it.', 'Among the things that came to {t} from {o} there was a small bag of {x}, meant for the ground and not for the pot. {p} has asked twice how deep.'],
    heard: ['{p} came home to {t} from {o} and said that over there they leave the last few where they are, all of them do, and that there {is} still {x} beside their doors.', 'In {o} nobody takes the last one, {p} told them in {t}. Somebody asked who stops them. Nobody, said {p}. That was what had kept {him} awake.'],
    begged: ['{t} has sent for {x}. It is a strange thing to ask for, said {p} on the way. One is used to bending down for it.', '{p} of {t} asked the traders whether they have {x}. They did, and named a price. It used to grow behind the house.']
  };
  var OWN = {
    took: ['{Did} the last of the {x} there. Only noticed it on the way home.', '#plant {Did} the {x} by the path, all of {them}. It looks tidy now. It looks a little too tidy.', 'There {was} just enough {x} for one more armful. Took {them}, before somebody else would.', '#fish There were four in the morning and none in the evening. Slept badly, with a full stomach.', '#nest Took all the eggs. The bird sat on a branch across the path and looked over.'],
    stood: ['Went to the place where there {has} always been {x}. There is a place. That is all there is.', '#plant|shell Stood where the {x} used to be, and tried to remember who took the last. It was a short list.', '#tall Went for {x} and came home with nothing but the walk. Sat on the ground there for a while, where one used to stand in {them} up to the hips.', '#plant There is only earth where the {x} {was}. Pushed a finger into it. Earth.', '#tall It is quite easy to see from one end to the other now, where the {x} used to be. It was easier not to.',
      '#fish Sat at the good place until the sun was in the water. Nothing. Not even the small ones that always steal the bait.', '#fish The water is as clear as ever, and there is nobody in it.', '#nest There was a nest here. There is a bush here.', '#low Turned over every leaf there. One gets to know leaves that way, and nothing else.'],
    again: ['Another place where there {was} {x}. That makes {n}.', '#plant Knows what to look for by now: bare ground, and a path that leads right up to it.', 'The next place is empty, too. Has begun to look at the ones that are not.'],
    tree: ['Picked the last one from that tree. It will be a while until there is another.', 'The tree by the path has been picked bare. Looked up into it for a long time, in case it had only hidden something.', 'Took what there was, and there were three. Somebody will stand here tomorrow. It may be me.'],
    walk: ['Walked until noon for an armful of {x}. There used to be some beside the door.', 'It is farther to the {x} every time. Has begun to take bread along.', 'Came home with {x} and sore feet, and asked nobody in particular how it had come to this.'],
    miss: ['Wanted to make {a} today. There {is} no {x}, and without {x} it is only an idea.', 'Looked for {x} to make {a}, and found what other people had left of {them}, which was the path.', 'No {x}, and so no {thing}. It will have to be next year, or somebody will have to walk.'],
    turn: ['#plant Left three standing today. It felt like forgetting something on purpose.', 'Has begun to leave a few of the {x} where {it} {is}. Nobody has asked why, and it is hard not to mention it.', '#plant Counted before cutting, for the first time. Took all but the last few, and went home lighter.', '#fish Let the small ones go today, and the big one, too. Told the others that it got away.', '#nest Left one egg in the nest. The bird came back while {he} was still standing there.', '#tree Left the last few {x} on the branch. The tree did not say thank you. It rustled, though.'],
    keen: ['Has a pocket full of seed now, and looks at bare ground as others look at an empty chair.', 'Taking less is only half of it. Has been thinking about the other half all day, with earth under the nails.'],
    sowed: ['Put {x} into the ground and patted it. Nothing happened, which is how it should be.', 'Planted {x} where there {was} none left. Told {them} not to hurry.', 'Knelt in the mud half of the morning, for {x} that somebody else will {do}. Slept well.'],
    told: ['#fire {q} told it by the fire: how the {x} went. Has been counting things ever since.', 'Heard from {q} about the place where the {x} {was}. Went to look. It is true.', 'Asked {q} why one leaves the last ones. Got a long answer, and then a short one: because of last time.'],
    child: ['#plant Showed {q} how many to leave: as many as one has fingers on the hand that is not holding the knife.', 'Took {q} along for {x}, and explained what one does not take, and why. {q} wanted to know who counts them. We do.'],
    away: ['In {o} there {is} {x} right beside the path, and nobody even looks. Stood there and looked.', 'Walked behind somebody in {o} who had come for {x}, and saw how they stopped before the end. Asked why. They thought that it was a joke.']
  };
  /* What somebody says while they stand there. */
  var SAYS = ['There was always some here.', 'I only came for an armful.', 'It was here. I am sure of it.', 'Who took the last one?', 'I think that was me.', 'Nothing. Not even one.'];

  /* ================================================================ learning, one after the other
     Some are quick with it and some are not: whoever is careful, or curious, or loves the wild; and whoever holds that everybody looks after their own finds it harder. */
  function gift(p) { var v = G.idealsOf(p), r = p.trait || {}, a = G.age(p); return G.clamp(0.45 + 0.55 * (r.careful || 0) + 0.35 * (r.curious || 0) + (v.earth || 0) / 220 - Math.max(0, v.own || 0) / 300, 0.25, 1.6) * (a < 13 ? 1.2 : a > 62 ? 0.8 : 1); }
  function learn(p, n, k) {
    var was = p.tends || 0, now = r1(G.clamp(was + n * gift(p) * (1 - was / 118), 0, 100)); p.tends = now; if (!k) return;
    if (was < 40 && now >= 40 && G.age(p) >= 10) note(p, 'turn', slots(G.townOf(p), k, p)); else if (was < 56 && now >= 56 && G.age(p) >= 14) note(p, 'keen', slots(G.townOf(p), k, p));
  }
  function faithful(p) { return !!(p.faith && G._.landFaith && G._.landFaith(p.faith.id)); }
  /* How ready somebody is to leave some for later, 0 to more than 100: what they have understood, how many of the others do it, too, a custom, and what they believe. Nobody likes to be the only one, whoever
     thinks that everybody looks after their own is harder to win for it, and in a new country, where there is so much of everything, all of them forget it for some years. */
  function will(p, t, item) {
    var d = t && t.tend, l = G.custom && t ? G.customs('leave', t) : NONE, v = (p.tends || 0) + (d ? (d.share || 0) * 16 : 0) + (faithful(p) ? 25 : 0) - Math.max(0, G.idealsOf(p).own || 0) * 0.12, i;
    if (l.length) { v += 14; for (i = 0; i < l.length; i++) if (l[i].x === item) v += 45; } if (t && t.from && !BEARS[item] && G.since(t.founded) < 12) v -= 12; return v;
  }
  /* A tree that has been picked bare stands beside the door and says so every day: that is learned sooner. */
  var CARES = 42, TREES = 24; function enough(item) { return BEARS[item] ? TREES : CARES; }
  /* So many of them this one leaves on a plant, a bush, in the water. js/40-mind.js asks before every piece that is taken. */
  G._.leaves = function (p, item) {
    var k = OF[item], t, v, c; if (!k && !BEARS[item] || !p || !p.need) return 0; if (EATEN[item] && p.need.food < 14) return 0; t = G.hereTown(); v = will(p, t, item); if (v < enough(item)) return 0;
    c = k && G.custom && G.custom('leave', t, item); return c ? c.n : k === 'fishing' ? 3 : k && v > 62 ? 2 : 1;
  };
  /* What to pass by, for whoever leaves some: everything somebody else is at, and every plant on which there are only those few. */
  G._.leaving = function (p, item, busy) {
    var n = G._.leaves(p, item); if (!n) return busy; return { has: function (id) { if (busy[id]) return true; var q = G.nodeById(id); return !!q && q.k !== 'digging' && (q.have[item] || 0) < 1 + n; } };
  };
  /* There is nothing else left. Is it taken all the same? */
  G._.takesLast = function (p, item) { return !G._.leaves(p, item) || (!EATEN[item] && will(p, G.hereTown(), item) < 66); };

  /* ================================================================ what a town has seen */
  function begin(t) { var d = t.tend = { was: null, now: {}, gone: [], took: 0, bare: 0, left: 0, sown: 0, stage: 0, share: 0, keen: 0, since: G.S.tick, first: {}, next: 0, miss: {} }; count(t, d); return d; }
  var YOUNG = 0.8;                                                           // how much a young one counts: enough for somebody to think that there are enough
  function count(t, d) {
    var a = t.nodes, c = t.camp, i, n, m = {}, k; for (k in KIND) m[k] = 0; for (i = 0; i < a.length; i++) { n = a[i]; if (m[n.k] === undefined || n.cut || n.empty) continue; if (Math.abs(n.x - c.x) > NEAR || Math.abs(n.y - c.y) > NEAR) continue; m[n.k] += n.young ? YOUNG : 1; } for (k in m) m[k] = Math.round(m[k] * 100) / 100;
    d.now = m; if (!d.was) d.was = Object.assign({}, m);
  }
  /* 0: there is as much of it near the houses as there ever was. 1: nothing. Whatever was never there is not missed. */
  function scarce(t, k) { var d = t.tend, w = d && d.was && d.was[k]; return !(w >= 3) ? 0 : G.clamp(1 - (d.now[k] || 0) / w, 0, 1); }
  function worst(t, list) { var k, best = null, top = 0, s; for (k in KIND) { if (list && !list[k]) continue; s = scarce(t, k); if (s > top) { top = s; best = k; } } return best && { k: best, s: top }; }
  function taker(n) { return G.folk().filter(function (p) { var a = p.act, s = a && a.steps[a.i]; return !!a && (a.node === n.id || !!s && (s[1] === n.id || s[2] === n.id || s[3] === n.id)); })[0] || null; }

  /* The last piece has been taken. */
  G.on('usedup', function (e) {
    var t = e && e.town, n = e && e.node, d, p, i, g, o, k, q; if (!t || !t.nodes || !KIND[n.k] || !t.camp) return; k = n.k; d = t.tend || begin(t); p = taker(n); d.took++; if (p) learn(p, 3, k);
    if (G.dist(n.x, n.y, t.camp.x, t.camp.y) > 60) return; for (g = null, i = 0; i < d.gone.length; i++) if (d.gone[i].k === k && G.dist(d.gone[i].x, d.gone[i].y, n.x, n.y) < 6) { g = d.gone[i]; g.t = G.S.tick; g.n++; break; }
    if (!g) { d.gone.push(g = { id: G.id(), k: k, x: n.x, y: n.y, t: G.S.tick, n: 1, who: [] }); if (d.gone.length > 24) d.gone.shift(); }
    if (p && empty(t, g)) { if (g.who.indexOf(p.id) < 0) g.who.push(p.id); if (G.chance(0.5)) note(p, 'took', slots(t, k, p, { Did: G.cap(KIND[k].v[0]) })); learn(p, 2, k); }
    count(t, d); if (scarce(t, k) < 0.9 || !(d.was[k] >= 3)) return; q = p || G.pick(here(t)); if (!q) return; o = slots(t, k, q); o.who = q;          // that was the last of it around here
    if (once(t, 'gone' + k, 16)) tell(t, k === 'fishing' ? 'water' : k === 'nest' ? 'nest' : k === 'reeds' && G.chance(0.6) ? 'wet' : 'gone', o, [p || o.who], !d.first.any); d.first.any = 1;
  });
  /* Is it a place where there used to be a good deal of it, and nothing now? A single tuft by the path is not a place. */
  function empty(t, g) { return (g.n > 2 || g.n > 1 && scarce(t, g.k) > 0.2 || scarce(t, g.k) > 0.5) && !t.nodes.some(function (q) { return q.k === g.k && Math.abs(q.x - g.x) < 4 && Math.abs(q.y - g.y) < 4; }); }
  /* A story of one kind is told again only after some years. */
  function once(t, key, wait) { var f = t.tend.first, y = years(); if (f[key] !== undefined && y - f[key] < wait) return false; f[key] = r1(y); return true; }
  /* js/28-gone.js: a tree or a bush has been picked to the last one. */
  G.on('pickedbare', function (e) {
    var t = e && e.town, p, d; if (!t || !t.nodes || !BEARS[e.item]) return; d = t.tend || begin(t); d.bare++; p = taker(e.node); if (!p) return; learn(p, EATEN[e.item] ? (p.need.food < 45 ? 2.8 : 1.9) : 0.7, e.item); if (EATEN[e.item] && G.chance(0.08)) note(p, 'tree', slots(t, e.item, p));
  });

  /* ================================================================ standing there */
  /* js/40-mind.js asks when somebody decides what to do next, by way of js/26-nature.js. Somebody goes for something to where there has always been some. */
  var natureAct = G.natureAct;
  G.natureAct = function (p) {
    var r = natureAct ? natureAct(p) : null, t, d, l, g, n, now; if (r) return r; t = G.hereTown(); d = t && t.tend; if (!d || !d.gone.length || p.carry || p.sick || G.age(p) < 9 || G.rnd() > 0.05) return null;
    now = G.date().t; if (now < 34 || now > C.DUSK - 40 || p.need.food < 34 || p.need.water < 34 || (p.sawBare && G.S.tick - p.sawBare.t < DAY * 0.8)) return null; n = 2 + Math.floor(here(t, 12).length / 8);
    l = d.gone.filter(function (g) { return g.who.length < n && g.who.indexOf(p.id) < 0 && G.since(g.t) < 2.5 && G.dist(g.x, g.y, p.x, p.y) < FAR && empty(t, g); }); g = l.length ? G.pick(l) : null; if (!g) return null; g.who.push(p.id);
    return { u: 78, type: 'gather', label: 'Going for ' + KIND[g.k].w + ', to where there ' + (KIND[g.k].p ? 'have' : 'has') + ' always been some', steps: [['go', g.x, g.y, 1, 1, 1], ['pose', 'think', 30], ['do', 'land', 'stood', g.id]], i: 0, n: 0, skill: 'gather' };
  };
  function stood(p, t, g) {
    var d = t.tend, k = g.k, n = p.sawBare ? p.sawBare.n + 1 : 1, o, first = d.stage < 1;
    p.sawBare = { k: k, t: G.S.tick, n: n }; learn(p, n === 1 ? 15 : 8, k); p.say = { icon: 'ui_question', until: G.soon(56), kind: 'say', text: G.pick(SAYS) }; p.need.joy = Math.max(6, p.need.joy - 4); G.bother(p, 'gather', 8); if (G.wonder) G.wonder(p, 'bare', (n === 1 ? 12 : 7) + 8 * (p.trait.curious || 0));
    o = slots(t, k, p, { n: G.politics.count(n) }); if (n === 1 || G.chance(0.3)) note(p, n > 2 ? 'again' : 'stood', o); if (!first) return;
    if (here(t).length > 1 && G.age(p) >= 14) { stage(t, d, 1); tell(t, 'noticed', o, [p], true); }
  }
  function stage(t, d, n) { d.stage = n; d.since = G.S.tick; G.emit('tending', { town: t, stage: n }); }
  G._.landDo = function (p, a, s) {
    var t = G.hereTown(), g; if (s[2] === 'stood') { g = t.tend && G.byId(t.tend.gone, s[3]); if (g) stood(p, t, g); return 1; } if (s[2] === 'seed') { if (!(G.S.stock[s[3]] >= 1)) return -1; G.addStock(s[3], -1); return 1; } return 1;
  };
  /* js/40-mind.js: something has been done, whatever it was. Whoever has walked half a day for an armful has had time to think. */
  var lived = G.lived;
  G.lived = function (p, a) {
    var t, k, s, d; if (lived) lived(p, a); if (a.type !== 'gather' || !a.gain || !(k = OF[a.gain.id]) || p.at) return; t = G.hereTown(); d = t && t.tend; s = a.steps[0]; if (!d || !s || s[0] !== 'go') return;
    if (will(p, t, a.gain.id) >= CARES) d.left++; if (scarce(t, k) > 0.5 && G.dist(s[1], s[2], t.camp.x, t.camp.y) > 24) { learn(p, 1.2, k); if (G.chance(0.15)) note(p, 'walk', slots(t, k, p)); }
  };
  /* js/41-digging.js, from the list of jobs: there is none of it left anywhere they know of, and somebody wanted to make something. */
  var lacking = G.lacking;
  G.lacking = function (t, ids, n, u, goal) { var i, d; if (lacking) lacking(t, ids, n, u, goal); d = t && t.tend; if (d && goal) for (i = 0; i < ids.length; i++) if (OF[ids[i]]) d.miss[ids[i]] = [Math.floor(G.S.tick), goal]; };

  /* ================================================================ once a night, for the town whose turn it is */
  function day(t) {
    var d = t.tend || begin(t), S = G.S, l = here(t, 5), grown = 0, some = 0, keen = 0, dt = G.today().passed / YEAR, i, p, a, w, k, o, m, back = G.custom && G.customs('back', t).length, rule = G.custom && G.customs('leave', t).length, worry; count(t, d); w = worst(t); worry = w ? w.s : 0;
    for (i = 0; i < l.length; i++) {
      p = l[i]; a = G.age(p); if (p.tends) p.tends = r1(p.tends * Math.exp(-dt * (worry > 0.4 ? 0.02 : 0.055))) || undefined;          // what one has not seen for a long time fades
      if (a < 17) { m = Math.max(tendsOf(p.mom), tendsOf(p.dad), tendsOf(p.foster)) * 0.85; if (m > (p.tends || 0)) p.tends = r1((p.tends || 0) + (m - (p.tends || 0)) * (1 - Math.exp(-dt * 0.4))); }          // children do what they see at home
      if ((rule || back) && (p.tends || 0) < 52) p.tends = r1((p.tends || 0) + (52 - (p.tends || 0)) * (1 - Math.exp(-dt * 0.12)));
      if (a < 14) continue; grown++; if (will(p, t, null) >= CARES) some++; if ((p.tends || 0) >= 55 || back && (p.tends || 0) >= 35) keen++;
    }
    d.share = grown ? Math.round(some / grown * 100) / 100 : 0; d.mean = Math.round(((d.mean || 0) + (d.share - (d.mean || 0)) * (1 - Math.exp(-dt * 0.45))) * 1000) / 1000; d.keen = grown ? Math.round(keen / grown * 100) / 100 : 0;
    d.gone = d.gone.filter(function (g) { return G.since(g.t) < 7 && !t.nodes.some(function (q) { return q.k === g.k && !q.young && Math.abs(q.x - g.x) < 3 && Math.abs(q.y - g.y) < 3; }); });
    for (k in d.miss) { if (S.tick - d.miss[k][0] > DAY * 2) { delete d.miss[k]; continue; } if (G.often(0.4) && (p = G.pick(here(t)))) { o = G.item(d.miss[k][1]); learn(p, 5, OF[k]); if (o && d.miss[k][1] !== k) note(p, 'miss', slots(t, OF[k], p, { a: G.an(o.id), thing: G.nameOf(o.id).toLowerCase().replace(/^the /, '') })); G.bother(p, 'gather', 8); } }
    if (grown < 2) return; turns(t, d, w); if (d.stage >= 2) propose(t, d, w); if (d.stage >= 1) preach(t, d); if (G.S.towns.length > 1) beg(t, d);
  }
  function tendsOf(id) { var p = person(id); return (p && p.tends) || 0; }
  /* What has become of all that, told when it has changed. */
  function turns(t, d, w) {
    var l, p, k = w && w.s > 0.2 ? w.k : null, o; l = here(t).sort(function (a, b) { return (b.tends || 0) - (a.tends || 0); }); p = l[0]; if (!p) return; if (!k) k = p.sawBare ? p.sawBare.k : 'reeds'; o = slots(t, k, p);
    if (stripped(t, d, p)) return;
    if (d.stage === 1 && d.share >= 0.34 && G.since(d.since) > 0.3) { stage(t, d, 2); tell(t, 'leaves', o, [p], true); return; }
    if (d.stage >= 2 && d.share < 0.14 && d.mean < 0.2 && G.since(d.since) > 6 && !G.customs('leave', t).length) { stage(t, d, 1); tell(t, 'forgot', o, []); return; }
    if (d.stage < 1 && d.share > 0.34) { stage(t, d, 2); return; }              // they knew it before they came
    for (k in KIND) if (d.first['gone' + k] !== undefined && scarce(t, k) < 0.35 && years() - d.first['gone' + k] > 2 && !d.first['back' + k]) { d.first['back' + k] = 1; delete d.first['gone' + k]; if (d.sown > 0 || G.chance(0.5)) tell(t, 'back', slots(t, k, p), [p], true); break; }
    for (k in KIND) if (d.first['back' + k] && scarce(t, k) > 0.8) delete d.first['back' + k];
  }
  /* The trees and bushes by the houses have been picked bare, most of them, and everybody can see it. */
  function stripped(t, d, p) {
    var a = t.nodes, i, n, k, all = 0, bare = 0, by = {}, best = null; if (p.need.food > 60 || G.date().season === 3) return false; for (i = 0; i < a.length; i++) { n = a[i]; if (n.young || n.cut || Math.abs(n.x - t.camp.x) > NEAR || Math.abs(n.y - t.camp.y) > NEAR) continue; for (k in n.have) if (EATEN[k] && BEARS[k]) { all++; if (n.have[k] < 1) { bare++; by[k] = (by[k] || 0) + 1; if (!best || by[k] > by[best]) best = k; } } }
    if (all < 6 || bare < all * 0.6 || !once(t, 'trees', 14)) return false; here(t).forEach(function (q) { learn(q, 6, best); }); tell(t, 'trees', slots(t, best, p), [p], d.first.trees2 === undefined); d.first.trees2 = 1; return true;
  }
  var natureDaily = G.natureDaily;
  G.natureDaily = function (t) { if (natureDaily) natureDaily(t); if (t && t.nodes && t.camp && t.nature) day(t); };

  /* ================================================================ telling the others, and the children */
  var natureTalk = G.natureTalk;
  G.natureTalk = function (p, q) {
    var f = natureTalk ? natureTalk(p, q) : null, t = G.hereTown(), d = t && t.tend, mine = p.tends || 0, gap = mine - (q.tends || 0), k, w, o; if (!d || p.guest || q.guest || (f && G.chance(0.5))) return f; if (mine < 9 || G.age(p) < 9 || !G.chance(p.sawBare && G.since(p.sawBare.t) < 1 ? 0.5 : 0.22)) return f;
    w = worst(t); k = p.sawBare && G.since(p.sawBare.t) < 4 ? p.sawBare.k : w && w.s > 0.3 ? w.k : p.sawBare ? p.sawBare.k : null; if (!k) return f;
    if (w && w.s > 0.5 && G.S.towns.length > 1 && G.TALK.greener && G.chance(0.3) && (o = greener(t, w.k))) return { topic: 'greener', w: 7, slots: { x: KIND[w.k].w, town: low(o) }, after: function () { heard(t, p, q, k, gap); G.bother(q, 'travel', 5); } };
    return { topic: G.TALK.sowing && mine >= 56 && d.sown > 0 && G.chance(0.45) ? 'sowing' : G.TALK.leavesome && mine >= CARES && G.chance(0.55) ? 'leavesome' : 'bare', w: 6.5 + Math.min(3, mine / 30), slots: { x: KIND[k].w }, after: function () { heard(t, p, q, k, gap); } };
  };
  /* A town they know in which there is still plenty of it. */
  function greener(t, k) { var S = G.S, l = S.towns.filter(function (o) { var q = o !== t && o.tend && (S.ties || {})[Math.min(o.id, t.id) + '|' + Math.max(o.id, t.id)]; return q && q.met && !q.war && o.tend.now[k] >= 5 && scarce(o, k) < 0.35; }); return l.length ? l[Math.floor(G.rnd() * l.length)] : null; }
  function heard(t, p, q, k, gap) {
    if (gap < 4 || q.toldDay === G.date().days) return; q.toldDay = G.date().days; learn(q, Math.min(11, 1.5 + gap * 0.17), k); if (G.chance(0.16)) { if (G.age(q) < 14 && G.age(p) > 17) note(p, 'child', slots(t, k, p, { q: q.name })); else note(q, 'told', slots(t, k, q, { q: p.name })); }
  }

  /* ================================================================ putting something back
     js/27-woods.js has a job for whoever goes out with a spade where a tree has stood, and js/40-mind.js asks for it. This is the same for what is small. */
  var SOWN = { reeds: 1, tallgrass: 1, flaxpatch: 1, wildgrain: 1, rootpatch: 1, mushrooms: 1, herbs: 1, flowers: 1 }, replantJob = G.replantJob, replantAct = G.replantAct, replanted = G.replanted;
  G.replantJob = function (t) { var a = replantJob ? replantJob(t) : null, b = sowJob(t); return !a ? b : !b ? a : Math.floor(G.S.tick / 40) % 2 ? a : b; };
  function sowJob(t) {
    var d = t.tend, w, k, best = null, top = 0.3, v; if (!d || !d.keen || G.date().season === 3 || !G.S.known.digging_stick || G.folk().filter(function (p) { return p.act && p.act.type === 'plant'; }).length > 1) return null; for (k in SOWN) { w = scarce(t, k); v = w * (0.75 + 0.5 * G.hash(G.date().days, k.length, 5)); if (w >= 0.3 && v > top && seedOf(t, k, t.camp)) { top = v; best = k; } }
    return best ? { k: 'replant', u: Math.round(16 + top * 26 + d.keen * 12 + (G.custom && G.custom('back', t) ? 10 : 0)), n: 2, sow: best } : null;
  }
  /* Where the seed comes from: a plant that still stands somewhere, or the stores. */
  function seedOf(t, k, at) { var l = t.nodes, i, n, d, best = null, bd = 48, seen = t.map.seen, w = t.map.w; if (G.S.stock[KIND[k].item] >= 2) return { stock: KIND[k].item }; for (i = 0; i < l.length; i++) { n = l[i]; if (n.k !== k || n.young || n.cut || !(n.have[KIND[k].item] >= 2) || !seen[n.y * w + n.x]) continue; d = G.dist(n.x, n.y, at.x, at.y); if (d < bd) { bd = d; best = n; } } return best && { node: best }; }
  function suits(k, x, y) { var q = G.livingKind(k), g = G.tileAt(x, y); return !!q && (q.on[g] || 0) >= 0.4 && !G.nodeAt(x, y) && !G._.builtOn(x, y) && G.wearAt(x, y) < 60; }
  /* Where: at a place that they have emptied, beside others of its kind, or wherever it likes to be. */
  function bed(t, k, p) {
    var l = t.tend.gone.filter(function (g) { return g.k === k && G.dist(g.x, g.y, t.camp.x, t.camp.y) < FAR; }), o = t.nodes.filter(function (n) { return n.k === k && !n.cut && G.dist(n.x, n.y, t.camp.x, t.camp.y) < NEAR; }), i, c, r, x, y;
    for (i = 0; i < 60; i++) { c = i < 24 && l.length ? G.pick(l) : i < 40 && o.length ? G.pick(o) : { x: t.camp.x, y: t.camp.y }; r = c.k ? 3 : 9 + i * 0.25; x = G.wrapX(Math.round(c.x + G.range(-r, r))); y = Math.round(c.y + G.range(-r, r) * 0.8); if (G.dist(x, y, t.camp.x, t.camp.y) > 5 && suits(k, x, y) && (G.canStand(x, y) || G.canStand(x, y + 1) || G.canStand(x + 1, y) || G.canStand(x - 1, y))) return { x: x, y: y }; }
    return null;
  }
  function sowSteps(t, p, k, n) {
    var src = seedOf(t, k, p), steps = [], i, s, at = p, tool = G.toolFor('dig').id || (k === 'reeds' ? 'reed' : 'digging_stick'); if (!src) return null; if (src.node) steps.push(['go', src.node.x, src.node.y, 1, 1, 1], ['pose', 'work', 16]); else steps.push(G.acts.toPile(), ['do', 'land', 'seed', src.stock]);
    for (i = 0; i < n; i++) { s = bed(t, k, at); if (!s) break; steps.push(['go', s.x, s.y, 1, 1, 1], ['craft', 26, tool], ['do', 'replanted', k, s.x, s.y]); at = s; } return i ? steps : null;
  }
  function plant(t, p, k, x, y) {
    var come, i, a, b, d, now = Math.max(1, Math.round(G.S.tick)); if (!suits(k, x, y)) return false; come = [{ k: k, x: x, y: y, young: now, planted: p.id }]; for (i = 0; i < 6 && come.length < 2; i++) { a = x + G.int(-1, 1); b = y + G.int(-1, 1); if ((a !== x || b !== y) && suits(k, a, b)) come.push({ k: k, x: a, y: b, young: now, planted: p.id }); }          // a handful is more than one
    G.changeNodes(come, []); G._.torn(t, k, x, y, -1.5); d = t.tend || begin(t); d.sown += come.length; if (Math.abs(x - t.camp.x) <= NEAR && Math.abs(y - t.camp.y) <= NEAR) d.now[k] = Math.round(((d.now[k] || 0) + come.length * YOUNG) * 100) / 100; G.fx('leaf', x + 0.5, y + 0.5); return true;
  }
  G.replantAct = function (p, j, make) { var t = G.hereTown(), steps; if (!j.sow) return replantAct ? replantAct(p, j, make) : null; if ((p.tends || 0) < (G.custom && G.custom('back', t) ? 30 : 48)) return null; steps = sowSteps(t, p, j.sow, j.n || 1); j.done = true; return steps && make('plant', KIND[j.sow].sow, steps, { skill: 'farm' }); };
  G.replanted = function (p, k, x, y) {
    var t, d, o; if (!SOWN[k]) return replanted ? replanted.apply(this, arguments) : false; t = G.hereTown(); d = t.tend || begin(t); if (!plant(t, p, k, x, y)) return false; learn(p, 1.5, k); o = slots(t, k, p); if (G.chance(0.2)) note(p, 'sowed', o); if (d.stage === 2 || d.stage < 2 && d.share > 0.3) { stage(t, d, 3); tell(t, 'sows', o, [p], true); } else if (d.stage < 2 && once(t, 'sows', 9)) tell(t, 'sows', o, [p]); return true;
  };

  /* ================================================================ a custom, and in some places the law */
  function propose(t, d, w) {
    var K = G.politics, by, l, v, q, n; if (!t.rule || G.cal() < (d.next || 0) || d.share < 0.5 || G.since(d.since) < 3 || here(t).length < 6 || G.warOf && G.warOf(t) || !G.rare(0.07)) return; d.next = Math.round(G.inYears(G.range(3, 6)));
    by = here(t, 18).sort(function (a, b) { return worth(b) - worth(a); })[0]; function worth(p) { return (p.tends || 0) * (0.7 + 0.6 * (p.trait.careful || 0)) + G.hash(p.id, 5, 9) * 20; } if (!by || (by.tends || 0) < 50) return; l = idea(t, d, w, by); if (!l) return;
    v = K.put(t, by, l, 1, 'gather'); q = fill(l.own ? l.why : G.LAW[l.id].why, { p: by.name }) + ' ' + v.how;
    if (v.ok) { n = K.enact(t, l, by); G.log('law', G.cap(q) + (l.own ? 'It is a custom in ' : 'It is a law in ') + low(t) + ' now: ' + K.lawName(n) + '.', { who: [by.id], big: true }); if (l.own && d.stage < 4) stage(t, d, 4); G.emit('law', { town: t, law: G.lawOf(n), by: by }); }
    else G.log('law', G.cap(q) + 'So everybody goes on as they think is right, and some of them do think.', { who: [by.id] });
  }
  /* Where most of them believe in something, it can also become a line of that. f.land: this faith asks people to leave something, whatever it began with. js/47-faith.js, G._.landFaith. */
  var LINES = ['Leave three standing.', 'The last one is never yours.', 'What you leave is also a prayer.', 'Take as if somebody were coming after you. Somebody is.', 'A handful goes back.'], PREACHED = ['{p} said it at the gathering of {f} in {t}, between two old sentences, and nobody noticed at first that it was new: {l} Now they say it every time.', 'There is a new line in what {f} say to each other, and it comes from {p} of {t}: {l}', 'Somebody asked {p} of {t} what {f} have to say about the bare ground behind the houses. {He} thought about it for three days. {l}'];
  function preach(t, d) {
    var l = here(t, 18).filter(function (p) { return p.faith && p.faith.depth > 40 && (p.tends || 0) >= 55 && !faithful(p); }), p, f, n, line; if (!l.length || d.share < 0.3 || !G.rare(0.03)) return; p = l.sort(function (a, b) { return b.faith.depth - a.faith.depth; })[0]; f = G.byId(G.S.faiths || NONE, p.faith.id); if (!f || !f.tenets) return;
    n = G.S.people.filter(function (q) { return q.faith && q.faith.id === f.id; }).length; if (n < 4) return; line = G.pick(LINES); f.land = 1; f.tenets = f.tenets.slice(0, 4).concat([line]); G.log('faith', G.cap(fill(G.pick(PREACHED), Object.assign(slots(t, p.sawBare ? p.sawBare.k : 'reeds', p), { f: String(f.name).replace(/^The /, 'the '), l: line }))), { who: [p.id], big: true });
  }
  var HANDS = { 2: 'two', 3: 'three', 4: 'four' };
  /* js/49-ways.js: laws that only this world has. t.tend knows what is missing. */
  var LEAVE = { want: 'gather food store', irks: 'gather', make: function (t) {
    var w = worst(t), k = w && w.s > 0.3 ? w.k : null, n = G.int(2, 4), x, q; if (!k || !t.tend || !t.tend.took) return null; if (k === 'nest') n = 1; if (k === 'nest' || k === 'shells') return null; x = KIND[k].w; q = HANDS[n];
    return { x: KIND[k].item, n: n, title: k === 'fishing' ? 'The small ones go back' : 'Leave ' + q + ' standing', text: k === 'fishing' ? 'Whoever catches a small fish lets it go, and says sorry.' : G.pick(['Whoever cuts ' + x + ' leaves ' + q + ' standing.', 'The last ' + q + ' belong to next year, wherever there ' + (KIND[k].p ? 'are ' : 'is ') + x + '.', 'Nobody takes the last ' + q + ' of the ' + x + ', and whoever finds only ' + q + ' walks on.']),
      does: 'Nobody here takes the last of the ' + x + ', and so there is some again the next time.', way: k === 'fishing' ? 'throw the small fish back' : 'leave ' + q + ' standing when they cut ' + x, why: G.pick(['{p} asked where the ' + x + ' had gone, and looked at each of them for the same length of time.', '{p} put ' + q + ' stalks on the table and asked who would like to have the last one.', '{p} took everybody along to the place where the ' + x + ' used to be, and said nothing at all.']) };
  } }, BACK = { want: 'gather food store', irks: 'carry', make: function (t) {
    var w = worst(t, SOWN), k = w && w.s > 0.25 ? w.k : null, x; if (!k || !t.tend.sown) return null; x = KIND[k].w;
    return { x: KIND[k].item, title: 'One handful back', text: G.pick(['Whoever brings home a basket of ' + x + ' puts one handful back into the ground.', 'Out of every armful of ' + x + ' a handful goes back to where it came from.']), does: 'Where something has become rare, people sow it again, all of them and not only a few.', way: 'put a handful of ' + x + ' back into the ground', why: G.pick(['{p} came home with muddy knees and an empty basket, and said that this had been the plan.', '{p} had been doing it for years, alone and at dusk, and would like some company.']) };
  } };
  function idea(t, d, w, by) {
    var l, K = G.politics, id; function own(k, W) { var q = W.make(t, by); if (!q || G.custom(k, t, q.x)) return null; q.own = k; q.id = 'own' + G.id(); q.irks = W.irks; q.title = G.cap(q.title); return q; }
    if (G.customs('leave', t).length < 2 && (l = own('leave', LEAVE))) return l; if (d.stage >= 3 && !G.customs('back', t).length && (l = own('back', BACK))) return l;
    id = t.woods && t.woods.worry > 0.3 && K.open('trees', t) ? 'trees' : K.open('spring', t) && G.chance(0.5) ? 'spring' : null; return id && { id: id };
  }
  function ways() { if (!G.WAYS || G.WAYS.leave) return; G.WAYS.leave = LEAVE; G.WAYS.back = BACK; } G.on('loaded', ways); G.on('day', ways);          // before the first day, or the same world goes another way the second time
  var spiritOf = G.spiritOf, SPIRIT = { leave: { earth: 0.8, own: -0.4 }, back: { earth: 0.9, new: 0.2 } }; if (spiritOf) G.spiritOf = function (l) { return (l && l.own && SPIRIT[l.own]) || spiritOf(l); };

  /* ================================================================ from town to town
     Whoever comes from a place where they leave the last few tells about it, and whoever has been there has seen it. Traders bring what does not grow here anymore, and now and then something with the root on. */
  function known(a, b) { return a !== b && (G.S.ties || {})[Math.min(a.id, b.id) + '|' + Math.max(a.id, b.id)] || null; }
  function crewOf(trip) { return (trip.crew || NONE).map(person).filter(Boolean); }
  var rareGoods = G.rareGoods; G.rareGoods = function (from, to, out) {
    var k, h, n; if (rareGoods) rareGoods(from, to, out); if (to.tend) for (k in SOWN) { h = from.stock[KIND[k].item] || 0; if (scarce(to, k) < 0.55 || h < 6 || out[KIND[k].item]) continue; n = Math.min(10, Math.floor(h * 0.4)); out[KIND[k].item] = n; from.stock[KIND[k].item] -= n; }
  };
  var guestsAt = G.guestsAt; G.guestsAt = function (trip, t, got) {
    var home, c, l, k, q, g; if (guestsAt) guestsAt(trip, t, got); home = town(trip.home); if (!home || !home.tend || !t.tend || home === t || trip.why === 'war') return; c = crewOf(trip).sort(function (a, b) { return (b.tends || 0) - (a.tends || 0); })[0]; if (!c) return;
    if ((c.tends || 0) >= CARES || home.tend.stage > 1) { l = here(t).filter(function (p) { return (p.tends || 0) < 60; }).sort(function (a, b) { return b.trait.curious - a.trait.curious; }).slice(0, 2); l.forEach(function (p) { learn(p, 5, 'reeds'); }); }
    if (!/^(trade|envoy)$/.test(trip.why)) return; g = Object.keys(SOWN).filter(function (k) { return scarce(t, k) > 0.7 && (home.tend.now[k] || 0) >= 4; }); if (!g.length || !G.rare(0.3) || G.seasonOf && G.seasonOf(t) === 3) return; k = G.pick(g);          // something with the root on
    q = here(t).sort(function (a, b) { return (b.tends || 0) + b.trait.curious * 20 - (a.tends || 0) - a.trait.curious * 20; })[0]; if (!q) return; inTown(t, function () { var i, s, n = 0; for (i = 0; i < 2; i++) { s = bed(t, k, t.camp); if (s && plant(t, q, k, s.x, s.y)) n++; } if (!n) return; learn(q, 10, k); if (once(t, 'seeds', 9)) tell(t, 'seeds', slots(t, k, q, { o: low(home) }), [q, c], !t.tend.first.brought); t.tend.first.brought = 1; });
  };
  var backHome = G.backHome; G.backHome = function (trip, home) {
    var from, l, k, w; if (backHome) backHome(trip, home); from = trip.to ? town(trip.to) : null; if (!from || !from.tend || !home.tend || trip.why === 'war' || from.tend.stage < 2) return; w = worst(home); k = w && w.s > 0.3 && (from.tend.now[w.k] || 0) >= 4 ? w.k : null; if (!k) return;
    l = crewOf(trip); l.forEach(function (p) { learn(p, 9, k); }); if (!l[0]) return; if (G.chance(0.4)) note(l[0], 'away', slots(home, k, l[0], { o: low(from) })); if (home.tend.stage < 2 && once(home, 'heard', 12)) tell(home, 'heard', slots(home, k, l[0], { o: low(from) }), [l[0]]);
  };
  /* What they cannot make something without, and what still grows behind the houses of somebody they know: the traders are asked for it. */
  function beg(t, d) {
    var k, i, o, q, p; for (i in d.miss) { k = OF[i]; if (!k || scarce(t, k) < 0.6 || !G.rare(0.25)) continue; o = greener(t, k); q = o && known(t, o); if (!q || q.closed) continue; q.next = Math.min(q.next || 0, G.S.tick + DAY); p = G.politics.trusted(t)[0]; if (p && once(t, 'begged', 14)) tell(t, 'begged', slots(t, k, p), [p]); return; }
  }

  /* ================================================================ what they fall out over: two of them, and two towns (js/49-feuds.js, js/49-laws.js) */
  var FALL = {
    lastofit: { why: 'work', w: 1.6, about: 'the last of the {x}', how: ['{a} had left a few of the {x} for later. {b} came by with a basket, and now there is a view.', '{b} took the last of the {x}, says {a}. It was the last but one, says {b}, and {a} knows who took the other.', '{a} counts the {x} every morning. This morning it was done quickly, and {b} had a full basket.', '\u201cSomebody would have taken it,\u201d said {b} about the last of the {x}. \u201cSomebody did,\u201d said {a}.'], fit: function (a, b, t) { var w = t.tend && worst(t, SOWN); return w && w.s > 0.45 && (a.tends || 0) > (b.tends || 0) && G.chance(0.7) ? { x: KIND[w.k].w } : null; } },
    sower: { why: 'work', w: 1.2, about: 'who may pick what somebody has sown', how: ['{a} sowed, and {b} picked. Both of them call it work.', '{a} had put {x} into the ground, with both hands and a good word. \u201cThings grow,\u201d said {b}, and had a full basket.', '{b} walked across the place where {a} had planted {x}, twice, once in each direction.'], fit: function (a, b, t) { var w = t.tend && t.tend.sown > 3 && (a.tends || 0) > 48 ? worst(t, SOWN) : null; return w && w.s > 0.2 && G.chance(0.6) ? { x: KIND[w.k].w } : null; } }
  };
  if (G.FALLOUT) Object.assign(G.FALLOUT.over, FALL);
  var BANK = {
    text: ['With no {x} left around {a}, its people come to {b} for some, before sunrise. {b} gets up early, too.', 'People from {a} have been taking {x} from a place that {b} calls its own. {a} says that the place did not object.', '{b} has left a strip of {x} standing all these years. Somebody from {a} took it for a present.', '{a} asked {b} for {x}. {b} said that {a} had had some of its own once. That is true, and it did not help.'],
    end: ['{b} brings some {x} over to {a} now, and {a} sends back the baskets with something in them.', 'They walked along it together, {b} in front, and {b} showed {a} where one stops.', 'Somebody from {b} came to {a} with a bundle of roots and a digging stick. Nobody had ever brought anything so useful to a quarrel.', '{a} may take some in autumn, {b} in spring, and the last three belong to nobody.']
  }, rows = G.politics && G.politics.rows; if (rows) { rows.bank = { deep: 0.06, when: function () { return false; } }; Object.defineProperty(rows.bank, 'text', { enumerable: true, get: function () { return G.pick(BANK.text); } }); Object.defineProperty(rows.bank, 'end', { enumerable: true, get: function () { return G.pick(BANK.end); } }); }
  var scarceRow = G.scarceRow; G.scarceRow = function (tie) {
    var r = scarceRow ? scarceRow(tie) : null, a, b, best = null, top = 0.5, P = G.P; if (r || tie.lastRow === 'bank') return r; a = town(tie.a); b = town(tie.b); if (!a || !b || !a.tend || !b.tend || P.dist((a.cx || 0) * P.CW, (a.cy || 0) * P.CH, (b.cx || 0) * P.CW, (b.cy || 0) * P.CH) > 700) return null;
    [[a, b], [b, a]].forEach(function (p) { Object.keys(SOWN).forEach(function (k) { var s = scarce(p[0], k); if (s > top && (p[1].tend.now[k] || 0) >= 5) { top = s; best = [p[0], p[1], k]; } }); }); return best && G.chance(0.4 * top) ? { id: 'bank', n: { a: low(best[0]), b: low(best[1]), x: KIND[best[2]].w, k: best[2], by: best[0].id, of: best[1].id } } : null;
  };
  G.on('row', function (e) { var r = e && e.tie && e.tie.row; if (r && r.id === 'bank') { var t = town(r.n.by); if (t) here(t).forEach(function (p) { learn(p, 4, r.n.k); }); } });          // one does not like to be told so, and thinks about it all the same

  /* ================================================================ what one could whisper to somebody here: js/44-hints.js */
  var ideas = G.herdIdeas; G.herdIdeas = function (p, add) {
    var t, w; if (ideas) ideas(p, add); t = G.hereTown(); w = t && t.tend && worst(t); if (!w || w.s < 0.35 && t.tend.took < 6) return; if ((p.tends || 0) < 55) add(2.2 + w.s * 2, KIND[w.k].g === 'fish' ? 'Let the small fish go' : 'Leave some of the ' + KIND[w.k].w + ' for later'); if (SOWN[w.k]) add(1.6 + w.s * 2, 'Plant new ' + KIND[w.k].w.replace(/^(tall|wild) /, ''));
  };

  /* ================================================================ for the card of a town */
  function list(t, least) { return Object.keys(KIND).filter(function (k) { return scarce(t, k) >= least; }).sort(function (a, b) { return scarce(t, b) - scarce(t, a); }).slice(0, 3); }
  function named(l) { return G.list(l.map(function (k) { return 'the ' + KIND[k].w; })); }
  /* How bare the land around the houses is, by the three things that are missing most: {n: 0..1, x: the word for the first of them}. js/49-yonder.js: when it is bare enough some of them want to live where it is green. */
  G._.bareLand = function (t) { var l = t && t.tend ? list(t, 0.01) : NONE; return l.length ? { n: l.reduce(function (n, k) { return n + scarce(t, k); }, 0) / 3, x: KIND[l[0]].w, k: l[0] } : null; };
  G._.landWords = function (t) {
    var d = t && t.tend, none, few, s, c; if (!d || !d.was) return ''; none = list(t, 0.95); few = list(t, 0.55).filter(function (k) { return none.indexOf(k) < 0; }); c = G.custom && G.customs('leave', t)[0];
    s = d.stage >= 4 && c && OF[c.x] ? 'It is a custom here to leave some of the ' + KIND[OF[c.x]].w + '.' : d.stage >= 3 ? 'They leave a few standing, and put something back where it has become rare. So far ' + many(d.sown) + '.' : d.stage === 2 ? 'Most of them leave a few standing wherever they cut something.' : d.stage === 1 ? 'Some of them have stood before an empty place, and have begun to count. The others take what they find.' : d.took > 5 ? 'They take what they find, to the last piece, and have not looked back yet.' : '';
    return [s, none.length ? G.cap(named(none)) + (none.length > 1 || KIND[none[0]].p ? ' are' : ' is') + ' gone from around the houses.' : few.length ? 'There is not much left of ' + named(few) + ' around the houses.' : d.stage >= 2 ? 'There is about as much growing around the houses as there ever was.' : ''].filter(Boolean).join(' ');
  };
  function many(n) { return n < 4 ? 'only a little' : n < 13 ? G.politics.count(n) + ' plants' : n + ' plants'; }
  /* The card of a town asks how the woods are doing (js/27-woods.js), and gets the rest of it in the same breath. */
  var woodWords = G.woodWords; G.woodWords = function (t) { return [woodWords ? woodWords(t) : '', G._.landWords(t)].filter(Boolean).join(' '); };
  G._.tendingOf = function (t) { var d = t && t.tend; return d ? { stage: d.stage, share: d.share, keen: d.keen, sown: d.sown, took: d.took, words: G._.landWords(t) } : null; };
  G._.tending = { day: day, learn: learn, will: will, stood: stood, scarce: scarce, worst: worst, begin: begin, count: count, sowSteps: sowSteps, bed: bed, sowJob: sowJob, heard: heard, slots: slots, kinds: KIND, of: OF, story: STORY, own: OWN, says: SAYS, tell: tell, note: note, fit: fit, fall: FALL, bank: BANK, preached: PREACHED, lines: LINES, greener: greener, beg: beg, plant: plant, propose: propose, preach: preach, leave: LEAVE, back: BACK, gift: gift, here: here, seedOf: seedOf, sown: SOWN };
})();
