/* Garden of Two — the tree that fed them. Nobody is born knowing that the tree with the apples and the tree for the roof are not the same kind of thing. Whoever needs a log takes the next trunk, and a child with an axe
   takes the one that makes the best noise. Afterward somebody stands there at noon and looks for lunch. Every town finds that out by itself, and every child has to be told.

   A tree that somebody has felled stays a stump, like any other (js/27-woods.js). On t.woods: lost (how many trees that bore something), last (G.cal() of the last one), lesson (tick: since when they know). On a person: p.trees 1: somebody has explained it.
   js/40-mind.js asks G._.wrongTree before somebody goes for a log, and G._.woodGame before a child plays; the step ['do', 'fellfruit', node id] is done here. */
(function () {
  'use strict';
  var C = G.C, DAY = C.DAY, BEARS = { appletree: 1, figtree: 1, hazel: 1, rubbertree: 1, oldtree: 1 }, WOOD = { appletree: 2, figtree: 2, hazel: 1, rubbertree: 2, oldtree: 9 }, NAME = { appletree: 'apple tree', figtree: 'fig tree', hazel: 'hazel', rubbertree: 'rubber tree', oldtree: 'old tree' }, FOOD = { appletree: 'apples', figtree: 'figs', hazel: 'nuts' };
  function book(t) { return G._.woodsOf(t); }
  function fill(s, p, o) { var f = p.sex === 'f', w = Object.assign({ p: p.name, he: f ? 'she' : 'he', him: f ? 'her' : 'him', his: f ? 'her' : 'his', He: f ? 'She' : 'He' }, o); return s.replace(/\{(\w+)\}/g, function (m, k) { return w[k] === undefined ? '' : w[k]; }); }
  function wild(t, r) { return t.nodes.filter(function (n) { return BEARS[n.k] && !n.cut && !n.young && !n.down && G.dist(n.x, n.y, t.camp.x, t.camp.y) < (r || 34); }); }
  /* How little they know: 1 in the beginning, next to nothing once it has happened, and after a lifetime a little more again, when nobody remembers why. */
  function green(t) { var w = book(t); return w.lesson === undefined ? 1 : G.since(w.lesson) < 45 ? 0.03 : 0.15; }
  /* Two that bear something always stay: whoever has cut down all but that looks up, and sees the fruit. */
  function pickOne(p, t, near) {
    var l = wild(t), food = l.filter(function (n) { return FOOD[n.k]; }).length, w = book(t); if (w.last !== undefined && (G.cal() - w.last) / DAY < 20) return null;
    l = l.filter(function (n) { return G.dist(n.x, n.y, p.x, p.y) < near && (!FOOD[n.k] || food > 3) && (n.k !== 'oldtree' || G.age(p) >= 14 && G.chance(0.12)); }); if (!l.length) return null;
    return l.sort(function (a, b) { return G.dist(a.x, a.y, p.x, p.y) - G.dist(b.x, b.y, p.x, p.y); })[0];
  }
  /* A grown-up needs one they can take, like for any other tree (js/43-gear.js). Nobody gives a child an axe: somebody has left it standing there. */
  function axe(p) { var t = G.age(p) < 12 ? (G.townTool || G.toolFor)('chop') : G.toolFor('chop'); if (t && t.id && G.holds && G.holds(p, t.id)) return t.id; return t && t.id && (G.S.stock[t.id] || 0) >= 1 ? t.id : null; }
  function fell(p, n, label, type, more) { return G.acts.make(type, label, [['go', n.x, n.y, 1, 1, 1], ['craft', n.k === 'oldtree' ? 260 : G.age(p) < 12 ? 120 : 70, axe(p)], ['do', 'fellfruit', n.id]], Object.assign({ skill: 'gather' }, more)); }
  /* Somebody wants a log and is about to walk to an oak. An apple tree is closer. */
  G._.wrongTree = function (p, oak) {
    var t = G.hereTown(), n; if (!t || !t.nodes || !t.camp || G.age(p) < 12 || p.trees && G.age(p) < 60 || !axe(p) || !G.chance(0.16 * green(t))) return null; n = pickOne(p, t, oak ? G.dist(oak.x, oak.y, p.x, p.y) + 5 : 40); return n ? fell(p, n, 'Chopping down ' + (n.k === 'oldtree' ? 'the ' : n.k === 'appletree' ? 'an ' : 'a ') + NAME[n.k] + ' for its wood', 'gather', { node: n.id }) : null;
  };
  /* A child, an axe that nobody has put away, and a whole afternoon. Asked at most once a day. */
  G._.woodGame = function (p) {
    var t, n, a = G.age(p), day = G.date().days; if (a < 5 || a >= 12 || p.trees || p.sick || p.noAxe === day) return null; t = G.hereTown(); if (!t || !t.nodes || !t.camp || !axe(p)) return null; p.noAxe = day;
    if (!G.rare(green(t) > 0.5 ? 0.16 : 0.06)) return null; n = pickOne(p, t, 40); return n ? fell(p, n, 'Playing woodcutter', 'play') : null;
  };
  G._.fellFruit = function (p, id) {
    var n = G.nodeById(id), t = G.hereTown(), w, k, kid = G.age(p) < 12, o, l; if (!n || n.cut || !BEARS[n.k]) return 1; w = book(t); o = { tree: NAME[n.k], food: FOOD[n.k] || 'shade', town: String(t.name).replace(/^The /, 'the '), a: Math.floor(G.age(p)) };
    if (kid && G.age(p) < 9 && G.chance(0.5)) { w.last = G.cal(); G.fx('chip', n.x + 0.5, n.y + 0.2); note(p, GAVEUP, o); p.need.joy = Math.min(100, p.need.joy + 10); return 1; }
    for (k in n.have) n.have[k] = 0; n.cut = Math.max(1, Math.floor(G.S.tick)); G.fx('leaf', n.x + 0.5, n.y - 0.5); G.fx('leaf', n.x, n.y - 1); G.fx('puff', n.x + 0.5, n.y + 0.3); w.lost = (w.lost || 0) + 1; w.last = G.cal(); if (G.treeFelled) G.treeFelled(n);
    G.addStock('log', WOOD[n.k] || 1); l = n.k === 'oldtree' ? OLD : kid ? CHILD : TOOK; G.log('nature', fill(G.pick(l), p, o), { who: [p.id], big: kid || n.k === 'oldtree' || w.lost === 1 }); note(p, kid ? FUN : w.lesson === undefined || !FOOD[n.k] ? PLEASED : KNEW, o);
    if (n.k === 'oldtree') G.folk().forEach(function (q) { if (G.age(q) > 4) q.need.joy = Math.max(8, q.need.joy - 18); }); if (kid) p.need.joy = Math.min(100, p.need.joy + 20);
    if (w.lesson === undefined) { if (G.chance(kid ? 0.6 : w.lost < 2 ? 0.3 : w.lost < 3 ? 0.6 : 1)) w.miss = [n.k, Math.floor(G.S.tick) + Math.round(DAY * G.range(0.6, 2)), p.id]; } else if (kid) w.miss = [n.k, Math.floor(G.S.tick) + Math.round(DAY * 0.5), p.id];
    G.emit('fruitfelled', { node: n, p: p, town: t }); return 1;
  };
  function note(p, l, o) { G.note(p, 'feeling', 'ui_axe', fill(G.pick(l), p, o), '', null); }
  /* Some days later somebody stands there with a basket. Then it is explained, and the children who are old enough to listen hear it, too. */
  var nightly = G.natureDaily;
  G.natureDaily = function (t) {
    var w, m, p, q, o; if (nightly) nightly(t); w = t && t.woods; if (!w || !w.miss || G.S.tick < w.miss[1]) return; m = w.miss; delete w.miss; p = G.byId(G.S.people, m[2]);
    q = G.folk().filter(function (x) { return G.age(x) >= 14 && x !== p; }).sort(function (a, b) { return (b.skill.gather || 0) - (a.skill.gather || 0); })[0] || p; if (!q) return; o = { q: p && p !== q ? p.name : 'the others', tree: NAME[m[0]], food: FOOD[m[0]] || 'shade', town: String(t.name).replace(/^The /, 'the ') };
    G.log('nature', fill(G.pick(!FOOD[m[0]] ? BARE : w.lesson === undefined ? LESSON : AGAIN), q, o), { who: p ? [q.id, p.id] : [q.id], big: w.lesson === undefined }); learn(t); if (p && p !== q && G.bond) G.bond(q, p, -2); if (p) note(p, FOOD[m[0]] ? SORRY : SORRYTOO, o);
  };
  function learn(t) { var w = book(t); w.lesson = Math.max(1, Math.floor(G.S.tick)); G.folk().forEach(function (x) { if (G.age(x) >= 4) x.trees = 1; }); }
  G._.orchard = { learn: learn, green: green, bears: BEARS, of: wild, fell: fell, pick: pickOne };

  var TOOK = ['{p} needed wood and took the nearest trunk. It was the {tree}, and it came down with everything still on it.', 'The {tree} came down in the afternoon. {p} was pleased with the log, and whistled on the way home.', '{p} did not see why one should walk all the way to the oaks. The {tree} stood right there.'],
    CHILD = ['{p}, who is {a}, has chopped down the {tree}. It took all afternoon. Asked why, {p} said that it had made a very good noise.', 'Somebody left the axe out, and {p} is {a}. The {tree} is gone now. {p} would like to know whether there are more.', '{p} played woodcutter today, with a real axe and a real tree. It was the {tree}. {He} has never been so proud.'],
    OLD = ['{p} has cut down the old tree. It took until evening, and when it fell one could hear it on the other side of the river. Then it was very bright in the garden.', 'The old tree is down. {p} had counted the logs in it beforehand, and the number was right. Nobody has said much since.'],
    LESSON = ['{p} went out with a basket for some {food} and came back with the basket. That was where the {tree} had been. They sat down together, and talked about which trees one eats from.', 'There were no {food} today. {p} stood next to the stump of the {tree} for a while, and then explained it to {q}, and to {him}self as well.', 'In {town} they have understood something: a {tree} can be a log once, or lunch every summer.'],
    BARE = ['{p} wanted to sit under the {tree} at noon, as always, and stood in the sun. Then {he} looked for {q}, and they had a long talk about what a tree is for when it is not wood.', 'It takes an afternoon to cut down the {tree}, said {p} to {q}, and nobody here will live long enough to see another one like it.'], SORRYTOO = ['It is so bright there now. Did not think of that.', 'Counted the rings, and stopped at a hundred.'],
    AGAIN = ['{p} took the axe away, sat down next to {q}, and explained about the {food}. {q} had thought that they came from the basket.', '{p} showed {q} the stump of the {tree}, and then an empty bowl, and waited until it was clear how the two belong together.'],
    GAVEUP = ['Hit the {tree} forty times. It did not fall over. Arms like noodles.', 'The {tree} has a notch now. It is a good notch.'], FUN = ['It fell down. All of it. Because of me.', 'Timber is a good word. Said it eleven times.'],
    PLEASED = ['That was close to home, for once. A good log.', 'One more trunk. They all look alike when they lie down.'], KNEW = ['There were {food} on it. But the roof has a hole in it now, and not in August.'], SORRY = ['Did not know that the {food} lived in there.', 'Would put it back, if somebody could show {him} how.'];
})();
