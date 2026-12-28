/* Garden of Two — what is gone. Reeds that are cut to the last one do not stand there again tomorrow. Whoever takes the last piece of grass, reeds, flax, wild grain, roots, mushrooms, herbs or flowers has the
   root in the other hand, and the place is empty: a new one has to come from the roots and seeds of others close by, from far away with the wind or a bird, or from somebody who sows it (js/49-tending.js).
   A tree or a bush lives on when somebody has picked it bare, but it rests before it carries again. Clay and sand are there once, like stone, only more of them; now and then the river leaves another bank
   somewhere, and the sea another bar. Shells come with the tide, to another beach. Fish have to have been left for there to be more of them. Birds do not come back to a nest that somebody has emptied, and
   build another one in spring, as long as there are birds.

   js/20-world.js takes and lets things recover (G.takeFrom, G.growNodes), js/26-nature.js lets plants spread, js/10-catalog.js says which is which (once, whole, stock).
   On a node: have below 0 is what a tree still owes itself before anything grows on it again; empty (tick): a nest without birds. On t.nature: had {kind: how many banks, bars, beds of shells, places with fish
   and nests there were in the beginning}, torn {spot: [how many, year]}: ground that has been torn open (js/26-nature.js). Events: 'usedup' {node, item, town}: it is gone. 'pickedbare' {node, item, town}: a tree or a bush has nothing left on it. */
(function () {
  'use strict';
  var C = G.C, DAY = C.DAY, YEAR = C.YEAR, T = G.T;
  function r2(v) { return Math.round(v * 100) / 100; }
  /* Something that happens so many times a year, asked once a day. */
  function yearly(n) { return n > 0 && G.rnd() < 1 - Math.exp(-n * G.today().passed / YEAR); }

  /* ================================================================ the last piece */
  /* So many days of growing it takes until there is anything on it again: in winter, when little grows, that is a long time. */
  var RESTS = { fruit: 2.5, berry: 2.5, nut: 2.5, cotton: 2.5, coffee_bean: 2.5, spice: 2.5 };
  /* js/20-world.js calls this when somebody has taken the last one of something from a plant, a nest or a place with fish. */
  G._.pickedBare = function (n, item, def) {
    var k, g = def.gives[item]; if (n.k === 'hive') return;                      // the bees see to that themselves: js/26-nature.js
    if (n.k === 'nest' && item === 'egg' && !n.empty) n.empty = Math.max(1, Math.round(G.S.tick));
    if (def.whole) { for (k in n.have) if (n.have[k] >= 1) return; vanish(n, item); return; }
    if (g && g.grow) { n.have[item] = r2(Math.min(0, -(RESTS[item] || 2) * g.grow)); G.emit('pickedbare', { node: n, item: item, town: G.hereTown() }); }
  };
  function vanish(n, item) {
    var t = G.hereTown(); G.fx('leaf', n.x + 0.5, n.y + 0.4); G.fx(n.k === 'fishing' ? 'splash' : 'puff', n.x + 0.5, n.y + 0.5);
    if (t && G.livingKind(n.k)) G._.torn(t, n.k, n.x, n.y, 1); G.changeNodes([], [n]); G.emit('usedup', { node: n, item: item, town: t });
  }

  /* ================================================================ what the water, the birds and the fish bring */
  var MOVES = ['claybank', 'sandbar', 'shells', 'fishing', 'nest'];
  function wet(g) { return g === T.SHALLOW || g === T.DEEP || g === T.SEA; }
  function dry(g) { return g !== T.CLIFF && g !== T.HEDGE && g !== T.ICE && !wet(g); }
  function tile(m, x, y) { return x < 0 || y < 0 || x >= m.w || y >= m.h ? T.CLIFF : m.t[y * m.w + x]; }
  function beside(m, x, y, r, f) { var i, j; for (j = -r; j <= r; j++) for (i = -r; i <= r; i++) if (f(tile(m, x + i, y + j))) return true; return false; }
  function free(x, y) { return !G.nodeAt(x, y) && !G._.builtOn(x, y) && G.wearAt(x, y) < 50; }
  var PLACE = {
    claybank: function (m, x, y) { var g = tile(m, x, y); return dry(g) && g !== T.GARDEN && beside(m, x, y, 1, function (q) { return q === T.SHALLOW; }); },
    sandbar: function (m, x, y) { return tile(m, x, y) === T.SAND && beside(m, x, y, 3, wet); },
    shells: function (m, x, y) { return tile(m, x, y) === T.SAND && beside(m, x, y, 2, wet); },
    nest: function (m, x, y) { var g = tile(m, x, y); return (g === T.GRASS || g === T.MEADOW) && G.canStand(x, y); }
  };
  /* A place that suits it, somewhere on this land: {x, y} or null. */
  function somewhere(t, k) { var m = t.map, i, x, y; for (i = 0; i < 420; i++) { x = G.int(2, m.w - 3); y = G.int(2, m.h - 3); if (PLACE[k](m, x, y) && G.dist(x, y, t.camp.x, t.camp.y) > 7 && free(x, y)) return { x: x, y: y }; } return null; }
  /* Fish swim over from a place where enough of them are left, and stay where nobody has been fishing. */
  function swim(t, l) {
    var m = t.map, n = l[Math.floor(G.rnd() * l.length)], x = n.x, y = n.y, i, d, a, b, out = null; for (i = 0; i < 90; i++) { d = G.int(0, 3); a = x + [1, -1, 0, 0][d]; b = y + [0, 0, 1, -1][d]; if (!wet(tile(m, a, b))) continue; x = a; y = b; if (i > 14 && x > 1 && y > 1 && x < m.w - 2 && y < m.h - 2 && !G.nodeAt(x, y) && !G._.builtOn(x, y) && l.every(function (o) { return G.dist(o.x, o.y, x, y) > 4; })) out = { x: x, y: y }; if (out && i > 40) break; }
    return out;
  }
  function bring(t, k, n, spot) {
    var i, s, come = [], have; for (i = 0; i < n; i++) { s = spot || somewhere(t, k); if (!s || come.some(function (q) { return q.x === s.x && q.y === s.y; })) continue; have = k === 'claybank' || k === 'sandbar' ? G.int(12, 30) : k === 'fishing' ? 2 : k === 'shells' ? G.int(2, 4) : 2; come.push(make(k, s, have)); }
    if (come.length) G.changeNodes(come, []); return come;
  }
  function make(k, s, n) { var have = {}, q; for (q in G.NODE[k].gives) have[q] = n; return { k: k, x: s.x, y: s.y, v: r2(G.rnd() * 0.3), have: have }; }
  /* Once a night, for the town whose turn it is, after js/26-nature.js. How many there were in the beginning is about how many the land carries. */
  function moves(t) {
    var w = t.nature, S = G.S, a = t.nodes, had = w.had, n = {}, of = {}, go = [], i, q, m, s = G.date().season, spring, l; MOVES.forEach(function (k) { n[k] = 0; of[k] = []; });
    for (i = 0; i < a.length; i++) { q = a[i]; if (n[q.k] === undefined) continue; if (q.empty) { if (G.since(q.empty) > 0.2) go.push(q); continue; } n[q.k]++; of[q.k].push(q); }
    if (go.length) G.changeNodes([], go); if (!had) { w.had = n; return; }
    spring = G.climateOf && G.climateOf(t).zone === 'equator' ? G.wetNow(t) : s === 0;
    function missing(k) { return Math.max(0, had[k] - n[k]); } function part(k) { return had[k] ? missing(k) / had[k] : 0; }
    if (spring && had.claybank && n.claybank <= had.claybank && yearly(1.2 + 2.6 * part('claybank'))) { l = bring(t, 'claybank', 1)[0]; if (l) told(t, 'clay', l, CLAY); }
    if (had.sandbar && n.sandbar <= had.sandbar && yearly(0.25 + 0.6 * part('sandbar'))) { l = bring(t, 'sandbar', 1)[0]; if (l) told(t, 'sand', l, SANDS); }
    if (had.shells && n.shells < had.shells + 2 && yearly(0.3 + 0.7 * missing('shells'))) bring(t, 'shells', 1);
    if ((m = missing('fishing'))) { l = of.fishing.filter(function (o) { return o.have.fish >= 4; }); if (l.length ? yearly(Math.min(2.4, 0.5 * m)) : yearly(0.12)) { q = l.length ? swim(t, l) : river(t); if (q) { bring(t, 'fishing', 1, q); if (n.fishing < had.fishing * 0.6) told(t, 'fish', q, FISH); } } }          // and if there are none anywhere, one day some come down the river
    if (spring && (m = missing('nest')) && yearly(birds(t, of.nest) ? 2.2 * m : 0.3)) bring(t, 'nest', 1 + (m > 4 ? 1 : 0));
  }
  function river(t) { var m = t.map, i, x, y; for (i = 0; i < 300; i++) { x = G.int(2, m.w - 3); y = G.int(2, m.h - 3); if (wet(tile(m, x, y)) && !G.nodeAt(x, y) && !G._.builtOn(x, y)) return { x: x, y: y }; } return null; }
  function birds(t, nests) { return nests.length > 0 || (t.animals || []).some(function (a) { return a.k === 'duck' || a.k === 'bird'; }); }
  var nightly = G.natureDaily;
  G.natureDaily = function (t) { if (nightly) nightly(t); if (t && t.map && t.nodes && t.camp && t.nature && t.nature.part) moves(t); };
  /* The river has been where it does not belong, and leaves something behind. */
  G.on('woe', function (e) {
    var w = e && e.woe, t = w && e.what === 'ends' && w.town && G.byId(G.S.towns, w.town), back, l; if (!t || !t.nodes || !t.map || w.miss || w.fade || (w.k !== 'flood' && w.k !== 'wave')) return;
    back = G.hereTown(); G.enterTown(t); if (w.k === 'flood') { l = bring(t, 'claybank', 1 + (w.force > 3 ? 1 : 0))[0]; if (l) told(t, 'clay', l, CLAY); } else { bring(t, 'sandbar', 1); bring(t, 'shells', 2); } G.enterTown(back);
  });

  /* ================================================================ the fish trap. js/40-mind.js: what is in it this morning */
  G._.trapped = function (b) { var l = G.S.nodes, i, n = 0; for (i = 0; i < l.length; i++) if (l[i].k === 'fishing' && Math.abs(l[i].x - b.x) < 24 && Math.abs(l[i].y - b.y) < 20) n += Math.max(0, l[i].have.fish || 0); return Math.min(2, Math.floor(n / 3)) + (n >= 1 && G.chance(0.5) ? 1 : 0); };

  /* ================================================================ words */
  var CLAY = ['The river has left a bank of clay near {town} where there was only water last year. It is still soft, and has a heron\u2019s footprint in it.', 'When the water went down near {town}, there was a gray, shiny bank that nobody had seen before. The children were gray and shiny before noon.', 'The river moved a little in the night, as somebody turns over in bed, and now there is new clay near {town}.'],
    SANDS = ['The water has laid down a new bar of sand near {town}. It is flat and clean, and one hesitates to be the first to walk on it.', 'There is sand near {town} where there was none. The waves have carried it there one grain after the other, and nobody had noticed.'],
    FISH = ['There are fish again in the water near {town}. Somebody saw a ring on the surface, and called the others in a whisper.', 'Near {town} something jumped this morning, for the first time in a long while. Everybody who was at the water saw it, and nobody had a hook along.'];
  function told(t, key, s, list) { if (G.dist(s.x, s.y, t.camp.x, t.camp.y) < 34 && G.seenAt(s.x, s.y) && G._.nature.tell) G._.nature.tell(t, t.nature, key, 11, list, {}); }

  /* How much is left, in a few words, when it is not much: for the label under the pointer and for the card. '' when there is plenty. */
  var COUNT = ['none', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
  function left(n) { var k, v = 0; for (k in n.have) v += Math.max(0, Math.floor(n.have[k] + 0.001)); return v; }
  function full(n) { var k, v = 0; for (k in n.have) v += G.held(n, k); return v; }
  G._.nodeName = function (n) {
    var d = G.NODE[n.k], v, name; if (!d) return n.k; name = d.name; if (n.cut || n.down) return n.down ? 'Fallen ' + low(name) : n.burnt ? name + ', burned' : /tree$/i.test(name) || d.fells || d.solid && d.gives.fruit ? 'Stump' : name + ', burned'; if (n.young) return 'Young ' + low(name); if (n.out) return name + ', empty'; if (n.empty) return 'Bird nest, abandoned';
    v = left(n); if (d.whole) return v < 1 ? name + ', hardly any left' : v === 1 ? name + ', the last one' : v === 2 ? name + ', the last two' : name;
    if (d.once && !d.below) return v < full(n) * 0.25 ? name + ', nearly used up' : name; if (d.gives.fruit || d.gives.berry || d.gives.nut || d.gives.cotton || d.gives.coffee_bean || d.gives.spice) return v < 1 ? name + ', picked bare' : name; return name;
  };
  function low(s) { return s.charAt(0).toLowerCase() + s.slice(1); }
  /* The same for the card: a sentence, or ''. */
  G._.leftWords = function (n) {
    var d = G.NODE[n.k], v, k; if (!d || n.cut || n.young || n.out) return ''; if (n.empty) return 'Somebody took all of the eggs, and the birds have not come back. In spring they build somewhere else.'; v = left(n);
    if (n.k === 'fishing') return v < 1 ? 'There is hardly a fish left here, and it takes a long time until there are more.' : v < 3 ? 'Only ' + COUNT[v] + (v === 1 ? ' is' : ' are') + ' left. The fewer there are, the longer it takes until there are more, and after the last one there are none.' : '';
    if (d.whole) return v < 1 ? 'Hardly anything is left of it. If it is left alone, it may recover.' : v < 3 ? 'Only ' + COUNT[v] + (v === 1 ? ' is' : ' are') + ' left. ' + (n.k === 'shells' ? 'After the last one the tide will bring others, but not here.' : n.k === 'mushrooms' ? 'Whoever takes the last one tears the thread as well, and then it is gone.' : 'Whoever takes the last one takes the root as well, and then it is gone.') : '';
    if (d.once) return !d.vein && !d.below && v < full(n) * 0.25 ? 'There is not much left of it.' : ''; for (k in d.gives) if (RESTS[k] && !(n.have[k] >= 1)) return (n.have[k] || 0) < 0 ? 'It has been picked bare, and is resting. It will carry again, but not tomorrow.' : ''; return '';
  };
  /* What there is to say about a rock, a bank, a beach, a place with fish or a nest: what one may expect of it, and how much is left. For the card in js/90-ui.js; for plants it is G.plantWords. */
  var ABOUT = {
    claybank: 'The river has put this clay here, and it takes its time with that. What is dug out is gone. Now and then, in spring, there is another bank somewhere else.', sandbar: 'The water has carried this sand here. What is taken is gone, and one day there is a new bar somewhere else.',
    shells: 'The tide has brought them, and it was in no hurry.', fishing: 'Fish like it here. As long as enough of them are left there will be more, and others swim over from here to places that are empty.', nest: 'Somebody lives here, and is usually out. Whoever leaves an egg in it will find more of them.'
  };
  G._.nodeWords = function (n) {
    var d = G.NODE[n.k] || {}, l = G._.leftWords(n); if (n.cut) return 'Only a stump now. Nothing grows again from it.'; if (n.out) return 'Empty. What was in here is in pots and knives now, and it does not grow back.'; if (n.empty) return l;
    return [ABOUT[n.k] || (d.once ? 'What is taken from here is gone for good. It does not grow back.' : d.solid ? 'It grows back what they take, a little every day, as long as something is left on it.' : 'Free for anybody who walks by.'), l].filter(Boolean).join(' ');
  };
  G._.gone = { moves: moves, bring: bring, vanish: vanish, swim: swim, somewhere: somewhere, rests: RESTS, left: left, words: [CLAY, SANDS, FISH] };
})();
