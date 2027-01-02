/* Garden of Two — wood, and what a house costs. A house is made of something, and that something has stood somewhere. A felled tree stays felled: what is left of it is a stump,
   and it stays there for a good part of a life. A new tree comes from the seed of one that still stands close by, or from somebody with a spade. Whoever does not plant walks
   farther every year, until there is nowhere left to walk to, and every town finds that out by itself.

   node.cut: when it was felled      node.planted: who planted it      town.woods {felled, planted, worry: 0..1, day}: what they have taken, and whether they have begun to worry */
(function () {
  'use strict';
  var C = G.C;

  /* ================================================================ what a building takes
     The recipes say what it is made of. How much of it depends on how large it is and how it is built: a roof of leaves is little work, a wall of bricks is a great many bricks. */
  var BULK = { stick: 1, log: 1, plank: 1, brick: 1, stone: 1, clay: 1, reed: 1, leaf: 0.6, concrete: 1, limestone: 1, sand: 1 };
  var SAME = { campfire: 1, field: 1, fish_trap: 1, leaf_bed: 1, painted_rock: 1, skep: 1, memorial: 1, car: 1, airplane: 1, rocket: 1, balloon: 1, solar_panel: 1, idol: 1 }, MOST = 42;
  Object.keys(G.INV).forEach(function (id) {
    var it = G.INV[id], area = (it.w || 0) * (it.h || 0), f, k, one; if (!area || SAME[id] || it.kind === 'works') return;
    f = it.era <= 1 ? 1.5 : it.era === 2 ? 2 : 3; if (it.kind !== 'home') f = 1 + (f - 1) * (area < 3 ? 0.35 : area < 6 ? 0.75 : 1);
    for (k in it.uses) { one = BULK[k.split('|')[0]]; if (one) it.uses[k] = Math.max(it.uses[k], Math.min(MOST, Math.round(it.uses[k] * (1 + (f - 1) * one)))); }
  });

  /* ================================================================ a stump is a stump */
  var springs = G.springsUp;
  G.springsUp = function (n) { var d = G.NODE[n.k]; return !(d && d.fells) && !(n.cut && !n.burnt && G._.orchard && G._.orchard.bears[n.k]) && (!springs || springs(n)); };
  /* In years: how long one can still see where a tree has stood. */
  G.stumpYears = function (n) { var d = G.NODE[n.k]; return n.down ? 7 : d && d.fells || n.cut && !n.burnt && G._.orchard && G._.orchard.bears[n.k] ? 26 : 6; };

  /* ================================================================ whoever fells, plants. Sooner or later. */
  var RING = 34;
  function woods(t) {
    var w = t.woods || (t.woods = { felled: 0, planted: 0, worry: 0, day: -1 }), day = G.date().days, i, n, d, all = 0, cut = 0, young = 0; if (w.day === day) return w;
    for (i = 0; i < t.nodes.length; i++) { n = t.nodes[i]; d = G.NODE[n.k]; if (!d || !d.fells || G.dist(n.x, n.y, t.camp.x, t.camp.y) > RING) continue; if (n.cut) cut++; else if (n.young) young++; else all++; }
    if (w.rooted) { w.rooted = Math.round(w.rooted * Math.pow(0.95, Math.min(3, G.today().passed / C.YEAR)) * 100) / 100; cut += Math.round(w.rooted); if (w.rooted < 0.3) delete w.rooted; }          // the gap is there, with or without a stump
    w.day = day; w.stand = all; w.cut = cut; w.young = young; w.worry = Math.round(G.clamp((cut - young * 0.8) / Math.max(6, all + cut) * 1.7 - 0.18 + (all < 8 ? 0.35 : 0), 0, 1) * 100) / 100; return w;
  }
  G._.woodsOf = woods;
  /* A job for js/40-mind.js: somebody goes out with a spade. Only where one can plant, and more gladly the longer the way to the next tree has become. */
  G.replantJob = function (t) {
    var S = G.S, w, law, s = G.date().season; if (s === 3 || !S.known.digging_stick || !t.nodes) return null; w = woods(t); law = !!(G.law && G.law('trees')); if ((w.worry < 0.12 && !law) || w.young > 6 + w.cut * 0.9) return null;
    return { k: 'replant', u: Math.round(14 + w.worry * 34 + (law ? 18 : 0) + (S.known.tree_nursery ? 10 : 0)), n: S.known.tree_nursery ? 3 : 1 };
  };
  function room(x, y) {
    var T = G.T, g, i, j, a, b; x = G.wrapX(x); g = G.tileAt(x, y); if (g !== T.WOODS && g !== T.GRASS && g !== T.MEADOW && g !== T.GARDEN) return false; if (G.wearAt(x, y) > 30 || (G.nodeAt && G.nodeAt(x, y)) || !G.canStand(x, y)) return false;
    for (j = -1; j <= 1; j++) for (i = -1; i <= 1; i++) { a = G.wrapX(x + i); b = y + j; if (!G.canStand(a, b) || (G.nodeAt && G.nodeAt(a, b))) return false; }
    return !G.S.builds.some(function (h) { return h.town === G.hereTown().id && x > h.x - 3 && x < h.x + (h.w || 1) + 2 && y > h.y - 3 && y < h.y + (h.h || 1) + 3; });
  }
  /* A good place: near a stump, where there was one before. */
  function place(t, p) {
    var l = t.nodes.filter(function (n) { var d = G.NODE[n.k]; return d && d.fells && n.cut && G.dist(n.x, n.y, t.camp.x, t.camp.y) < RING + 6; }), i, n, x, y, a; if (!l.length) l = t.nodes.filter(function (n) { var d = G.NODE[n.k]; return d && d.fells; }); if (!l.length) return null;
    l.sort(function (a, b) { return G.dist(a.x, a.y, p.x, p.y) - G.dist(b.x, b.y, p.x, p.y); });
    for (i = 0; i < 26; i++) { n = l[Math.floor(G.rnd() * Math.min(l.length, 14))]; a = G.rnd() * 6.2832; x = G.wrapX(Math.round(n.x + Math.cos(a) * G.range(1.6, 3.4))); y = Math.round(n.y + Math.sin(a) * G.range(1.4, 2.6)); if (room(x, y)) return { x: x, y: y, k: n.k }; }
    return null;
  }
  G.replantAct = function (p, j, make) {
    var t = G.hereTown(), steps = [], i, s, at = p; for (i = 0; i < (j.n || 1); i++) { s = place(t, at); if (!s || steps.some(function (q) { return q[0] === 'go' && Math.abs(q[1] - s.x) < 3 && Math.abs(q[2] - s.y) < 3; })) continue; steps.push(['go', s.x, s.y + 1, 1, 1, 0], ['craft', 30, G.toolFor('dig').id || 'digging_stick'], ['do', 'replanted', s.k, s.x, s.y]); at = s; }
    j.done = true; return steps.length ? make('plant', steps.length > 3 ? 'Planting young trees where the others stood' : 'Planting a tree where one has stood', steps, { skill: 'farm' }) : null;
  };
  G.replanted = function (p, k, x, y) {
    var t = G.hereTown(), w = woods(t); if (!room(x, y)) return false; if (!G.addNode(k, x, y, { planted: p.id, young: Math.max(1, G.S.tick) })) return false; w.planted++; w.young = (w.young || 0) + 1; G.fx('leaf', x + 0.5, y + 0.5);
    if (w.planted === 1) G.log('nature', G.pick(['{p} dug a hole where a tree had been, and put a small one in. It came up to {his} knee. The others came to look at it.', '{p} got tired of walking farther for every log, and began to plant. Nobody here will sit in that shade, somebody said. \u201cSomebody will,\u201d said {p}.']).replace(/\{p\}/g, p.name).replace(/\{his\}/g, p.sex === 'f' ? 'her' : 'his'), { who: [p.id], big: true });
    return true;
  };
  /* ================================================================ roots and all
     A tree, a bush or a stump can be dug out: with a stick that digs, or hacked out with an axe. Then the ground is free, for a wall (js/49-works.js) or just so, and there is more wood in it than in one that was only felled:
     the roots burn as well as anything. What is gone with its roots does not come back from them. */
  G._.hasRoots = function (n) { var d = G.NODE[n.k]; return !!d && !!d.solid && !d.once && n.k !== 'oldtree'; };
  function wooden(n) { return n.k !== 'berrybush' && n.k !== 'cottonbush' && n.k !== 'coffeebush'; }
  function called(n) { return G.NODE[n.k].name.replace(/^./, function (c) { return c.toLowerCase(); }); }
  function digger() { return G.toolFor('dig').id || G.toolFor('chop').id || null; }
  /* The steps for one of them, or null without a tool. why: what it is for. */
  G._.uprootAct = function (p, n, type, why, more) {
    var tool = digger(), stump = !!n.cut; if (!tool) return null;
    return G.acts.make(type, (stump ? 'Digging out a stump' : 'Uprooting ' + G.an(called(n))) + (why || ''), [['go', n.x, n.y, 1, 1, 1], ['craft', stump ? 54 : wooden(n) ? 96 : 40, tool], ['do', 'uproot', n.id]], Object.assign({ skill: 'gather' }, more));
  };
  var FIRSTROOT = ['{p} dug all around it, pulled, sat down hard, and had a whole {tree} in {his} lap, roots and all. The hole was filled before supper, and the roots burned until morning.', 'The {tree} did not want to go. {p} dug on one side and then on the other, and in the evening it lay there with all its roots in the air. “There is as much of it below as above,” said {p}.'];
  G._.uproot = function (p, id) {
    var n = G.nodeById(id), t = G.hereTown(), w, d, k, stump, log, stick; if (!n || !G._.hasRoots(n)) return -1; d = G.NODE[n.k]; stump = !!n.cut; w = woods(t);
    log = stump ? (n.burnt ? 0 : 1) : n.young ? 0 : d.fells ? Math.floor(n.have.log || 0) + 1 : wooden(n) ? 2 : 0; stick = stump ? 2 : Math.floor(n.have.stick || 0) + (wooden(n) ? 3 : 2);
    if (!stump) for (k in n.have) if (G.RAW[k] && G.RAW[k].food && n.have[k] >= 1) G.addStock(k, Math.floor(n.have[k]));
    if (log) G.addStock('log', log); G.addStock('stick', stick); if (!stump && d.fells) w.felled++; w.rooted = Math.round(((w.rooted || 0) + 1) * 100) / 100; w.day = -1;
    G.fx('puff', n.x + 0.5, n.y + 0.4); G.fx('chip', n.x + 0.5, n.y); if (!stump) { G.fx('leaf', n.x + 0.5, n.y - 0.6); G.fx('leaf', n.x, n.y - 1); } G.changeNodes([], [n]);
    if (!stump && !w.toldRoots) { w.toldRoots = 1; G.log('nature', G.pick(FIRSTROOT).replace(/\{p\}/g, p.name).replace(/\{his\}/g, p.sex === 'f' ? 'her' : 'his').replace(/\{tree\}/g, called(n)), { who: [p.id] }); } return 1;
  };
  /* js/40-mind.js: when wood is short, or when one keeps stumbling over them, somebody digs out the stumps close by. */
  G.rootJob = function (t) {
    var S = G.S, l, short, n; if (!t.nodes || !(S.known.digging_stick || S.known.stone_axe) || G.date().season === 3 && S.known.campfire === undefined) return null; n = G.ownFolk().length;
    l = stumpsBy(t, 20); if (!l.length) return null; short = (S.stock.log || 0) < n * 0.5 || (S.stock.stick || 0) < 6 + n * 0.4; return short || l.length > 9 ? { k: 'root', u: short ? 47 : 20 } : null;
  };
  function stumpsBy(t, r) { return t.nodes.filter(function (n) { return n.cut && G._.hasRoots(n) && !(G._.orchard && G._.orchard.bears[n.k] && G.springsUp(n)) && G.dist(n.x, n.y, t.camp.x, t.camp.y) < r; }); }
  G.rootAct = function (p, j) { var t = G.hereTown(), l = stumpsBy(t, 24).sort(function (a, b) { return G.dist(a.x, a.y, p.x, p.y) - G.dist(b.x, b.y, p.x, p.y); }); j.done = true; return l.length ? G._.uprootAct(p, l[0], 'plant', ' for the wood in it') : null; };
  /* js/20-world.js: one has come down. */
  G.treeFelled = function (n) { var t = G.hereTown(), w = t && t.nodes && woods(t); if (!w) return; w.felled++; w.cut = (w.cut || 0) + 1; w.stand = Math.max(0, (w.stand || 1) - 1); };
  /* For the card of a town: how the woods are doing, in a sentence. */
  G.woodWords = function (t) {
    var w = G.S && t.nodes ? t.woods : null, all; if (!w || w.stand === undefined) return ''; all = w.stand + w.cut; if (!w.felled) return '';
    return (w.cut < 3 ? 'Hardly a tree is missing.' : w.cut / all < 0.2 ? 'There are ' + w.cut + ' stumps around the houses.' : w.cut / all < 0.45 ? 'One in ' + (w.cut / all > 0.4 ? 'two or three' : w.cut / all > 0.29 ? 'three' : 'four or five') + ' of the trees around here is a stump.' : 'More stumps than trees. For a log one has to walk.') + (w.planted > 2 ? ' They have planted ' + w.planted + ' young ones.' : '');
  };
})();
