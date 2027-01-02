/* Garden of Two — great works that begin with a dream. The player whispers "build a wall around the town" to somebody asleep. Nothing happens the next morning, except that this
   person looks at the edge of the town a little longer than usual. A wish needs time. They walk out and count steps, tell a friend, get laughed at, and one evening they say it out
   loud to whoever decides there. Then it is built piece by piece, between all other work, by them and whoever helps, over months or years. It rests when times are hard, goes on in
   other hands when the dreamer has died, and now and then it never comes to anything.

   S.works   [{id, k: kind, town, name: "a wall around the town", by, byName, text: the player's words, since, state: 'wish' | 'talked about' | 'agreed' | 'building' | 'done' | 'given up',
               want: 0..100, friends: [ids], refused: n, parts: [{k, x, y, w, h, done: 0..1, build: id | null, ...}], began, finished, note, ...}]
             ripe: 0..100, how far the wish has come before anybody is asked; next: when to look at it again, on the calendar; what: for "one more house", what to build; m: 'w' wood, 's' stone;
             who: whom a statue shows; to: where a road goes; heir: who goes on with it; alone: nobody else said yes; hands: {person id: pieces finished}; odd: what the note really said
             vow: 1 if whoever dreamed it takes the voice for the word of something very large (js/49-voice.js). Then nobody is asked, nothing waits for better times, and it is begun the same morning, out of what there is
   A piece is an ordinary project in S.projects with work: work id and part: its number, so the stores, the gatherers and the builders treat it like everything else that is built
   (js/40-mind.js), only last. The pieces are in G.PART, and G.item knows them; their pictures are in js/65-builds-9.js.
   Trees are planted as a building ('sapling') and are a real tree after a while: part.node. A road lies on the ground: part.tiles, and the building is the milestone beside it. */
(function () {
  'use strict';
  var C = G.C, DAY = C.DAY, K = G.politics;
  function known(id) { return !!G.S.known[id]; }
  function person(id) { return G.byId(G.S.people, id); }
  function build(id) { return id ? G.byId(G.S.builds, id) : null; }
  function low(name) { return String(name).replace(/^The /, 'the '); }
  function lower(s) { return s.charAt(0).toLowerCase() + s.slice(1); }
  function has(id) { return G.S.stock[id] || 0; }
  function inTown(t, fn) { var back = G.hereTown(), r; G.enterTown(t); r = fn(); G.enterTown(back); return r; }
  function fill(s, o) { return s.replace(/\{(\w+)\}/g, function (m, k) { return o[k] === undefined ? '' : o[k]; }).replace(/(^|[.!?]\u201d? )([a-z])/g, function (m, a, b) { return a + b.toUpperCase(); }); }
  function she(p) { return p && p.sex === 'm' ? 'he' : 'she'; }
  function her(p) { return p && p.sex === 'm' ? 'his' : 'her'; }
  function count(n) { return ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'][n] || String(n); }

  /* ================================================================ what they are made of
     Every piece has its own recipe and is made out of the stores. flat: can be walked over, and how much people would rather not; thin: people step around it, nobody is shut in by it. A lantern post becomes an ordinary 'lamp'. */
  var PART = G.PART = {};
  function part(id, name, uses, tool, o) { PART[id] = Object.assign({ id: id, name: name, kind: 'place', era: 0, want: 'joy', uses: uses, with: tool ? [tool] : [], at: null, needs: [], makes: 1, w: 1, h: 1, on: 'edge', fx: {}, part: true, does: '' }, o); }
  [1, 2, 3, 4].forEach(function (n) {
    part('wall_w' + n, 'Wooden wall', { log: Math.ceil(n / 2), stick: n, cord: 1 }, 'hand_axe', { w: n, want: 'safe', wall: 1, does: 'Whole trunks, sharpened and tied together. People sleep better behind it.' });
    part('wall_s' + n, 'Stone wall', { stone: n * 2, clay: Math.ceil(n / 2) }, 'hand_axe', { w: n, want: 'safe', wall: 1, does: 'Stone upon stone, as high as anybody could lift them. People sleep better behind it.' });
  });
  [1, 2, 3, 4].forEach(function (n) { part('wall_b' + n, 'Brushwood wall', { stick: n + 1, stone: Math.ceil(n / 2) }, null, { w: n, want: 'safe', wall: 1, does: 'Branches, stuck into the ground and woven into each other, with stones at the foot. It is a wall because everybody says so.' }); });
  part('post_b', 'Stone heap', { stone: 2, stick: 1 }, null, { want: 'safe', wall: 1, does: 'It marks the corner. Somebody has put a branch on top, so that one can see it from far away.' });
  part('gate_b', 'Branch gate', { stick: 4, stone: 1 }, null, { w: 2, want: 'safe', gate: 1, flat: 0, does: 'Two crooked branches and one across. The way in and the way out.' });
  part('post_w', 'Corner post', { log: 1, stick: 1 }, 'hand_axe', { want: 'safe', wall: 1, does: 'A thick trunk that holds two stretches of wall together.' });
  part('post_s', 'Corner tower', { stone: 4, clay: 1 }, 'hand_axe', { want: 'safe', wall: 1, does: 'Holds two stretches of wall together, and somebody can stand on it.' });
  part('gate_w', 'Wooden gate', { log: 3, stick: 2, cord: 2 }, 'hand_axe', { w: 2, want: 'safe', gate: 1, flat: 0, does: 'The way in and the way out. By day it stands open.' });
  part('gate_s', 'Stone gate', { stone: 8, clay: 2, log: 1 }, 'hand_axe', { w: 2, want: 'safe', gate: 1, flat: 0, does: 'The way in and the way out, under a stone arch. By day it stands open.' });
  [[3, 2], [2, 2], [3, 1], [2, 1], [1, 2], [1, 1]].forEach(function (q) { part('pave_' + q[0] + q[1], 'Paved square', { stone: q[0] * q[1], sand: Math.ceil(q[0] * q[1] / 3) }, 'hand_axe', { w: q[0], h: q[1], flat: -0.3, does: 'Flat stones, laid close together, where everybody meets. No more mud up to the ankles.' }); });
  part('sapling', 'Young tree', { stick: 1, cord: 1, 'fruit|nut': 1 }, 'digging_stick', { want: 'food', thin: 1, does: 'Tied to a stake, so that the wind cannot push it over. In a few years people will sit under it.' });
  part('flowerbed', 'Flower bed', { flower: 3, stone: 2 }, 'digging_stick', { w: 2, flat: 0.8, does: 'Flowers for no reason at all. That is the reason.' });
  part('garden_seat', 'Garden seat', { log: 1, stick: 2 }, 'hand_axe', { w: 2, does: 'A place to sit down between the flowers and do nothing.' });
  part('torch_post', 'Torch post', { log: 1, stick: 1, resin: 1 }, 'hand_axe', { want: 'travel', thin: 1, does: 'Somebody lights it every evening, so that nobody has to feel their way home.' });
  part('lamp_post', 'Lantern post', { log: 1, glass: 1, iron: 1, 'wax|oil': 1 }, 'iron_tools', { want: 'travel', thin: 1, does: 'It lights the way at night.' });
  part('tower_w', 'Lookout tower', { log: 4, stick: 4, cord: 2 }, 'stone_axe', { w: 2, h: 2, want: 'learn', does: 'From the top one can see who is coming, and what the weather is up to.' });
  part('tower_s', 'Tall tower', { stone: 10, clay: 3, log: 1 }, 'hand_axe', { w: 2, h: 2, want: 'learn', does: 'From the top one can see who is coming, and what the weather is up to.' });
  part('monument', 'Monument', { stone: 8, clay: 1 }, 'hand_axe', { w: 2, h: 2, want: 'wonder', does: 'It gets a little taller every year. Nobody remembers who first said how tall it should be.' });
  part('marker', 'Marker stone', { stone: 3 }, 'hand_axe', { want: 'wonder', thin: 1, does: 'One for every year they have worked on it.' });
  part('figure_w', 'Carved figure', { log: 2 }, 'hand_axe', { want: 'love', does: 'Carved from a whole trunk. If you know whom it shows, you can see it.' });
  part('figure_s', 'Stone figure', { stone: 6 }, 'bronze_tools', { want: 'love', does: 'Carved in stone, and it will outlast everybody who knew them.' });
  part('hall_w', 'Great hall', { log: 5, reed: 4, clay: 2 }, 'stone_axe', { w: 2, h: 3, want: 'love', warm: 3, does: 'A roof for everybody at once. In the evenings it is loud in there.' });
  part('hall_s', 'Great hall', { brick: 5, log: 3, stone: 3 }, 'stone_axe', { w: 2, h: 3, want: 'love', warm: 4, does: 'A roof for everybody at once. In the evenings it is loud in there.' });
  part('steps', 'Steps to the water', { stone: 6, sand: 1 }, 'hand_axe', { w: 2, h: 2, want: 'health', flat: 0, does: 'Down one step at a time, until the water comes up to meet your feet.' });
  part('basin', 'Stone basin', { stone: 6, clay: 2 }, 'hand_axe', { w: 2, h: 2, want: 'health', water: 1, does: 'Somebody fills it every morning, and birds and children empty it again.' });
  part('fountain', 'Fountain', { stone: 8, brick: 4, copper: 1 }, 'bronze_tools', { w: 2, h: 2, want: 'joy', water: 1, does: 'Water that jumps by itself. Children stand in front of it for an hour.' });
  part('milestone', 'Milestone', { stone: 6, sand: 1 }, 'hand_axe', { want: 'travel', thin: 1, does: 'It stands beside the road and tells how far it still is.' });
  function isWall(k) { return /^(wall|post)_/.test(k); }
  function stony(k) { return k.replace(/^(wall|post|gate)_[wb]/, '$1_s'); }
  /* What they do it with when they have been told to and know of nothing better. */
  var CRUDE = { wall: { m: 'b', needs: [] } };
  function means(w) { return wayOf(w.k) || (w.vow && CRUDE[w.k]) || null; }

  /* ================================================================ what can be wished for
     a: with its article, as it stands in a sentence; the: when everybody knows which one. want: the bother it answers. it: which ideals speak for it, -1..1 (js/49-ideals.js).
     like: which side of somebody's character. ways: what one has to know to build it, the simplest first. sees: what they dream. most: how many a town has use for; from: how many people it takes; ease: how readily the others say yes; heavy: how much it asks of a town. */
  var WORK = {
    wall: { a: 'a wall around the town', the: 'the wall', noun: 'wall', want: 'safe', it: { peace: -0.6, open: -0.5, free: -0.4, earth: -0.3 }, like: ['careful', 'hardy'], most: 1, from: 6, ease: 0.22, heavy: 3,
      ways: [{ m: 'w', needs: ['hand_axe', 'cord', 'lean_to'] }, { m: 's', needs: ['stone_pick', 'lever', 'brick'] }],
      sees: ['a ring of posts, with everybody asleep inside it', 'a long wall that went all the way around and met itself', 'a hand held around a small fire, so that the wind could not get at it'] },
    square: { a: 'a paved square in the middle of the town', the: 'the square', noun: 'square', want: 'joy', it: { own: -0.6, open: 0.4 }, like: ['kind', 'playful'], most: 1, from: 4, ease: 0.25, heavy: 1,
      ways: [{ m: 's', needs: ['hand_axe', 'basket', 'lean_to'] }], sees: ['flat stones, warm from the sun, and bare feet on them', 'everybody dancing, and nobody\u2019s feet getting dirty', 'a floor under the open sky'] },
    avenue: { a: 'an avenue of trees', the: 'the avenue', noun: 'row of trees', want: 'wonder', it: { earth: 0.9 }, like: ['kind', 'careful'], most: 2, from: 2, ease: 0.30, heavy: 1,
      ways: [{ m: 'w', needs: ['digging_stick', 'cord'] }], sees: ['a green roof with a road running under it', 'two rows of trees, bowing to each other', 'walking for a long time, and always in the shade'] },
    orchard: { a: 'an orchard', the: 'the orchard', noun: 'orchard', want: 'food', it: { earth: 0.6, own: -0.4 }, like: ['careful', 'kind'], most: 2, from: 2, ease: 0.33, heavy: 1,
      ways: [{ m: 'w', needs: ['digging_stick', 'cord'] }], sees: ['fruit falling into every open hand', 'trees standing in rows, like people waiting for their turn', 'the smell of a whole autumn at once'] },
    garden: { a: 'a flower garden', the: 'the flower garden', noun: 'flower garden', want: 'joy', it: { earth: 0.5, new: 0.2, own: -0.2 }, like: ['kind', 'playful'], most: 2, from: 2, ease: 0.32, heavy: 1,
      ways: [{ m: 'w', needs: ['digging_stick', 'basket'] }], sees: ['more colors than there are words for', 'lying down among flowers that were taller than the houses', 'bees, and nobody afraid of them'] },
    lamps: { a: 'lights along the paths', the: 'the lights', noun: 'row of lights', many: true, want: 'travel', it: { new: 0.5, sky: -0.2, own: -0.2 }, like: ['curious', 'careful'], most: 1, from: 4, ease: 0.25, heavy: 1,
      ways: [{ m: 'w', needs: ['torch', 'hand_axe'] }, { m: 's', needs: ['lantern'] }], sees: ['little suns on sticks, all the way home', 'the night standing politely to one side', 'stars that had come down to show somebody the way'] },
    tower: { slow: 1, a: 'a tall tower', the: 'the tower', noun: 'tower', want: 'learn', it: { new: 0.6, earth: -0.4 }, like: ['curious', 'hardy'], most: 2, from: 5, ease: 0.21, heavy: 2,
      ways: [{ m: 'w', needs: ['stone_axe', 'cord', 'hut'] }, { m: 's', needs: ['lever', 'brick', 'cart|sledge'] }], sees: ['the whole world, as small as a blanket', 'standing so high that the birds had to look up', 'seeing tomorrow come over the hills before anybody else'] },
    monument: { slow: 1, a: 'a monument', the: 'the monument', noun: 'monument', want: 'wonder', it: { sky: 0.6, new: -0.3, own: -0.3 }, like: ['hardy', 'curious'], most: 1, from: 4, ease: 0.25, heavy: 1,
      ways: [{ m: 's', needs: ['hand_axe', 'basket'] }], sees: ['a stone that grew a little every year', 'people nobody had met yet, standing in front of something very old', 'a finger pointing up'] },
    statue: { a: 'a statue', the: 'the statue', noun: 'statue', want: 'love', it: { new: -0.3, own: -0.2, sky: 0.2 }, like: ['kind', 'playful'], most: 4, from: 3, ease: 0.31, heavy: 1,
      ways: [{ m: 'w', needs: ['hand_axe'] }, { m: 's', needs: ['bronze_tools'] }], sees: ['somebody standing very still, who would not grow old', 'a face looking out of a rock, waiting to be let out', 'somebody who never went home, not even in the rain'] },
    hall: { a: 'a great hall for everybody', the: 'the great hall', noun: 'hall', want: 'love', it: { own: -0.8, open: 0.3 }, like: ['kind', 'hardy'], most: 1, from: 6, ease: 0.25, heavy: 2,
      ways: [{ m: 'w', needs: ['stone_axe', 'hut'] }, { m: 's', needs: ['brick', 'stone_axe'] }], sees: ['one roof with everybody under it', 'a table so long that the other end was out of sight', 'laughter that did not get rained on'] },
    steps: { a: 'stone steps at the water', the: 'the steps', noun: 'steps', many: true, want: 'health', it: { earth: 0.3, own: -0.3 }, like: ['playful', 'careful'], most: 1, from: 4, ease: 0.28, heavy: 1,
      ways: [{ m: 's', needs: ['hand_axe', 'basket', 'lean_to'] }], sees: ['stairs that led down into the sky, because the water was so still', 'warm stone, and everybody\u2019s feet in the water', 'swimming, and getting out without mud'] },
    road: { a: 'a road', the: 'the road', noun: 'road', want: 'travel', it: { open: 0.5, new: 0.3, earth: -0.4 }, like: ['curious', 'hardy'], most: 3, from: 3, ease: 0.24, heavy: 2,
      ways: [{ m: 's', needs: ['hand_axe', 'basket'] }], sees: ['a road that unrolled in front of the feet', 'walking, and arriving before the feet had noticed', 'a gray ribbon, and small people coming along it'] },
    fountain: { a: 'a fountain', the: 'the fountain', noun: 'fountain', want: 'joy', it: { new: 0.4, own: -0.4 }, like: ['playful', 'curious'], most: 1, from: 4, ease: 0.27, heavy: 1,
      ways: [{ m: 'w', needs: ['hand_axe', 'pot'] }, { m: 's', needs: ['bronze_tools', 'copper', 'water_channel|plumbing'] }], sees: ['water that jumped for joy', 'rain that had changed its mind and was going up again', 'the river, come to visit'] },
    more: { a: '', the: '', noun: 'building', want: 'craft', it: { earth: -0.3 }, like: ['hardy', 'careful'], most: 9, from: 1, ease: 0.22, heavy: 1, ways: [{ m: '', needs: [] }], sees: ['hammers, and then a roof where there had been none', 'a door that had not been there the day before'] }
  };
  G.WORKS = WORK;
  /* "a|b": one of them is enough. */
  function knowsAll(list) { return list.every(function (k) { return k.split('|').some(known); }); }
  /* The best way they know of building this here, or null while it has to stay a wish. */
  /* The best way they know. But stone does not grow back: when too little of it is left within reach, they build in wood, as their grandparents did. */
  var MUCH = { wall: 330, tower: 18, hall: 10, statue: 10 }, heap = { S: null };
  function stoneLeft() {
    var t = town(), d = Math.floor(G.S.tick / G.C.DAY), n; if (heap.S === G.S && heap.d === d && heap.id === t.id) return heap.n;
    n = G.leftFor ? G.leftFor(t, 'stone') : { open: G.S.nodes.reduce(function (m, q) { return m + (q.have.stone >= 1 && G.dist(q.x, q.y, t.camp.x, t.camp.y) < 60 ? q.have.stone : 0); }, 0), below: 0 };
    heap = { S: G.S, d: d, id: t.id, n: (n.open || 0) + (n.below || 0) + (G.S.stock.stone || 0) }; return heap.n;
  }
  function wayOf(k) { var l = WORK[k].ways, i; for (i = l.length - 1; i >= 0; i--) if (knowsAll(l[i].needs) && !(l[i].m === 's' && i > 0 && MUCH[k] && stoneLeft() < MUCH[k] && knowsAll(l[0].needs))) return l[i]; return null; }
  /* What they would have to know for it, in words. */
  function lacking(k) { return WORK[k].ways[0].needs.filter(function (q) { return !q.split('|').some(known); }).map(function (q) { return q.split('|')[0]; }); }
  function the(w) { return w.title ? w.title : w.k === 'more' ? G.the(w.what) : w.k === 'statue' ? 'the statue' + (w.who ? ' of ' + w.who.name : '') : w.k === 'road' && w.to ? 'the road to ' + w.to.name : WORK[w.k].the; }
  function many(w) { return !!WORK[w.k].many; }

  /* ================================================================ where it goes
     Everything here looks at the town whose turn it is (G.enterTown). A plan is a list of pieces: {k, x, y, w, h, done: 0, build: null, ...}. */
  var T = G.T, FELL = { oak: 1, pine: 1 };
  /* For a wall everything that has roots can go, stumps, too. Not a rock, and never the old tree: js/27-woods.js digs them out. */
  function rooted(n) { return !!(G._.hasRoots && G._.hasRoots(n)); }
  function town() { return G.hereTown(); }
  function wet(x, y) { var g = G.tileAt(x, y); return g === T.SHALLOW || g === T.DEEP; }
  function onMap(x, y) { return x > 0 && y > 0 && x < C.W - 1 && y < C.H - 1; }
  function builtHere() { var t = town().id; return G.S.builds.filter(function (b) { return b.town === t; }); }
  /* What stands on every tile: {"x,y": building}. */
  function footprints(but) { var m = {}; builtHere().forEach(function (b) { if (b === but) return; for (var y = 0; y < b.h; y++) for (var x = 0; x < b.w; x++) m[(b.x + x) + ',' + (b.y + y)] = b; }); return m; }
  /* Ground one can build on, apart from what stands there. */
  function firm(x, y) { return onMap(x, y) && G.seenAt(x, y) && solid(x, y); }
  function solid(x, y) { var g; if (!onMap(x, y)) return false; g = G.tileAt(x, y); return g !== T.SHALLOW && g !== T.DEEP && g !== T.CLIFF && g !== T.HEDGE && g !== T.ICE && g !== T.SEA; }
  /* May this rectangle be built on now? Trees that are felled for their wood anyway do not count. over: those things may be built over. */
  function open(q, map, wall) {
    for (var y = q.y; y < q.y + q.h; y++) for (var x = q.x; x < q.x + q.w; x++) { var n = G.nodeAt(x, y); if (!firm(x, y) || map[x + ',' + y] || (n && G.NODE[n.k].solid && !FELL[n.k] && !(wall && rooted(n)))) return false; }
    return true;
  }
  /* The place a note was about, or somewhere near the fire. */
  function placeOf(w) {
    var t = town(), c = t.camp, q = w.where || {}, b, p;
    if (q.k === 'by' && q.b && (b = nearestOf(q.b))) return { x: b.x + b.w / 2, y: b.y + b.h + 1 };
    if (q.k === 'home' && (p = person(q.who)) && (b = build(p.home))) return { x: b.x + b.w / 2, y: b.y + b.h + 1 };
    if (q.k === 'water') { b = G.waterNear(c.x, c.y); if (b) return { x: b.x, y: b.y }; }
    if (q.k === 'land') { b = lieOf(q.g); if (b) return b; }
    if (q.k === 'tree') { b = G.S.nodes.filter(function (n) { return n.k === 'oldtree'; })[0]; if (b) return { x: b.x + 1, y: b.y + 2 }; }
    return { x: c.x, y: c.y };
  }
  /* Where one more of something can stand if it needs water: {x, y}, or null. The river of the garden has a place for one bridge; anywhere else, and for a second one, it is wherever four steps are enough. */
  function berthFor(id) {
    var it = G.item(id), c = town().camp, s; if (!it || !it.on || !it.w) return null;
    s = G.freeSpot(it.w, it.h, { on: it.on, near: c, id: id }); return s ? { x: s.x, y: s.y } : it.on === 'river' ? crossing(it.w, it.h) : null;
  }
  function crossing(w, h) {
    var c = town().camp, map = footprints(), T = G.T, list = [], x, y, i, j, ok, a, b, n, have = builtHere().filter(function (b) { return (b.k === 'site' ? b.what : b.k) === 'bridge'; });
    function wet(x, y) { var t = onMap(x, y) ? G.tileAt(x, y) : -1; return t === T.SHALLOW || t === T.DEEP; }
    function bank(x, y) { return onMap(x, y) && !wet(x, y) && !map[x + ',' + y] && G.canStand(x, y); }
    for (y = c.y - 24; y <= c.y + 24; y++) for (x = c.x - 32; x <= c.x + 32; x++) {
      ok = onMap(x, y) && onMap(x + w, y + h) && G.seenAt(x, y); for (j = 0; ok && j < h; j++) { ok = bank(x - 1, y + j) && bank(x + w, y + j); for (i = 0; ok && i < w; i++) ok = !map[(x + i) + ',' + (y + j)] && (wet(x + i, y + j) ? true : i === 0 || i === w - 1); for (i = 1; ok && i < w - 1; i++) ok = wet(x + i, y + j); }
      if (ok && !have.some(function (b) { return G.dist(b.x, b.y, x, y) < 10; })) list.push([G.dist(x + w / 2, y, c.x, c.y), x, y]);          // two bridges side by side are one too many
    }
    list.sort(function (a, b) { return a[0] - b[0]; });
    for (i = 0; i < Math.min(8, list.length); i++) {
      x = list[i][1]; y = list[i][2]; a = G.path(c.x, c.y, { x: x - 1, y: y, w: 1, h: h }); b = G.path(c.x, c.y, { x: x + w, y: y, w: 1, h: h }); if (!a && !b) continue;
      if (a && b) { n = G.path(x - 1, y, { x: x + w, y: y, w: 1, h: h }, { max: 4000 }); if (n && n.length < 22) continue; }                  // nobody builds a bridge over a puddle
      else { for (n = 0, j = -5; j <= 5; j++) for (ok = 1; ok < 8; ok++) if (bank(a ? x + w - 1 + ok : x - ok, y + j)) n++; if (n < 40) continue; }                          // and there has to be something on the other side
      return { x: x, y: y };
    }
    return null;
  }
  function nearestOf(k) { var c = town().camp; return builtHere().filter(function (b) { var it = G.item(b.k); return b.k === k || (k === 'home' && it && it.beds); }).sort(function (a, b) { return G.dist(a.x, a.y, c.x, c.y) - G.dist(b.x, b.y, c.x, c.y); })[0] || null; }
  /* The nearest ground of one kind that one can walk to: {x, y}. */
  function lieOf(g) {
    var c = town().camp, r, a, x, y, n; for (r = 5; r < 44; r += 2) for (a = 0, n = Math.round(r * 2.4); a < n; a++) { x = Math.round(c.x + Math.cos(a / n * 6.2832) * r); y = Math.round(c.y + Math.sin(a / n * 6.2832) * r * 0.8); if (onMap(x, y) && G.seenAt(x, y) && G.tileAt(x, y) === g && G.canStand(x, y)) return { x: x, y: y }; }
    return null;
  }

  /* ---- the edge of a town ----
     A box around the houses and workshops, a corner cut off wherever nobody lives in it, every side moved a little until it runs into as few things as possible. R: {x0, y0, x1, y1: the line
     of the wall, cut: [[across, down] for the corners nw, ne, se, sw]} */
  var OUTSIDE = 'field pen memorial bridge harbor ship sailboat canoe fish_trap lighthouse lamp pole airplane rocket wind_turbine solar_panel steam_train balloon car standing_stones water_channel palisade watchtower cannon windmill sapling milestone torch_post steps'.split(' ').reduce(function (m, k) { m[k] = 1; return m; }, {});
  function belongs(b) { var k = b.k === 'site' ? b.what : b.k, q = PART[k]; return !OUTSIDE[k] && !b.doomed && !(q && (q.wall || q.gate)) && !!(k === 'stock' || k === 'campfire' || G.item(k)); }
  function boxOf(t, big) {
    var c = t.camp, g = t.map.garden, hedge = t === G.S.towns[0] && g, R = hedge ? { x0: g.x - Math.ceil(g.rx) - 3, x1: g.x + Math.ceil(g.rx) + 3, y0: g.y - Math.ceil(g.ry) - 3, y1: g.y + Math.ceil(g.ry) + 3 } : { x0: c.x - 9, x1: c.x + 9, y0: c.y - 7, y1: c.y + 7 }, pop = G.ownFolk().length + (big ? 14 : 0), W = Math.min(68, 35 + pop * 0.76), H = Math.min(46, 26 + pop * 0.46), rest = builtHere().filter(belongs), kept = [], i, b, n, go = true, d;
    function away(b) { return Math.max(R.x0 + 2 - b.x - b.w + 1, b.x - R.x1 + 2, (R.y0 + 3 - b.y - b.h + 1) * 1.2, (b.y - R.y1 + 2) * 1.2, 0); }
    while (go) {                                                             // the nearest first, as long as they are neighbors
      go = false; rest.sort(function (p, q) { return away(p) - away(q); });
      for (i = 0; i < rest.length; i++) {
        b = rest[i]; d = away(b); if (d > 9) break;
        n = { x0: Math.min(R.x0, b.x - 3), x1: Math.max(R.x1, b.x + b.w + 2), y0: Math.min(R.y0, b.y - 4), y1: Math.max(R.y1, b.y + b.h + 2) }; if (n.x1 - n.x0 > W || n.y1 - n.y0 > H) continue;
        R.x0 = n.x0; R.x1 = n.x1; R.y0 = n.y0; R.y1 = n.y1; kept.push(b); rest.splice(i, 1); go = true; break;
      }
    }
    kept.push({ x: c.x - 4, y: c.y - 3, w: 9, h: 7 }); if (hedge) kept.push({ x: g.x - Math.ceil(g.rx) + 2, y: g.y - Math.ceil(g.ry), w: Math.ceil(g.rx) * 2 - 3, h: Math.ceil(g.ry) * 2 + 1 }, { x: g.x - Math.ceil(g.rx) - 1, y: g.y - 3, w: Math.ceil(g.rx) * 2 + 3, h: 7 });
    R.kept = kept; return R;
  }
  /* The largest piece of a corner that nobody lives in: [across, down], or [0, 0]. sx, sy: which corner, -1 or 1. */
  function cutOf(R, sx, sy) {
    var W = R.x1 - R.x0, H = R.y1 - R.y0, best = [0, 0], a, b, s, top = 20;
    for (a = 4; a <= W * 0.44; a++) {
      b = Math.floor(H * 0.44);
      R.kept.forEach(function (q) { var dx = sx < 0 ? q.x - 2 - R.x0 : R.x1 - q.x - q.w - 1, dy = sy < 0 ? q.y - 3 - R.y0 : R.y1 - q.y - q.h - 1; if (dx <= a) b = Math.min(b, dy - 1); });
      if (b < 4) break; s = a * b * Math.min(1, 1.6 * Math.min(a / b, b / a)); if (s > top) { top = s; best = [a, b]; }
    }
    return best;
  }
  /* The tiles of the line, all the way around, clockwise from the northwest: {x, y, s: side n, e, s or w, c: 1 for a corner}. */
  function line(R) {
    var c = R.cut, x0 = R.x0, x1 = R.x1, y0 = R.y0, y1 = R.y1, p = [], out = [], i, a, b, dx, dy, x, y;
    function at(x, y) { p.push([x, y]); }
    at(x0 + c[0][0], y0); if (c[1][0]) { at(x1 - c[1][0], y0); at(x1 - c[1][0], y0 + c[1][1]); at(x1, y0 + c[1][1]); } else at(x1, y0);
    if (c[2][0]) { at(x1, y1 - c[2][1]); at(x1 - c[2][0], y1 - c[2][1]); at(x1 - c[2][0], y1); } else at(x1, y1);
    if (c[3][0]) { at(x0 + c[3][0], y1); at(x0 + c[3][0], y1 - c[3][1]); at(x0, y1 - c[3][1]); } else at(x0, y1);
    if (c[0][0]) { at(x0, y0 + c[0][1]); at(x0 + c[0][0], y0 + c[0][1]); }
    for (i = 0; i < p.length; i++) {
      a = p[i]; b = p[(i + 1) % p.length]; dx = Math.sign(b[0] - a[0]); dy = Math.sign(b[1] - a[1]);
      for (x = a[0], y = a[1]; x !== b[0] || y !== b[1]; x += dx, y += dy) out.push({ x: x, y: y, s: dx > 0 ? 'n' : dx < 0 ? 's' : dy > 0 ? 'e' : 'w', c: x === a[0] && y === a[1] ? 1 : 0 });
    }
    return out;
  }
  /* What lies on every tile, looked up once: 0 good ground, 1 water, 2 rock or hedge, 3 something built, 4 a tree or rock to keep, 5 one that can go, 6 the old tree, 7 one that bears something and can go. beside: next to something built. */
  function survey() {
    var W = C.W, H = C.H, m = { on: new Uint8Array(W * H), way: new Uint8Array(W * H), beside: new Uint8Array(W * H), wall: new Uint8Array(W * H) }, x, y, k, n;
    builtHere().forEach(function (b) { var q = PART[b.k]; if (q && (q.wall || q.gate)) return; for (y = b.y - 1; y <= b.y + b.h; y++) for (x = b.x - 1; x <= b.x + b.w; x++) if (onMap(x, y)) { if (y >= b.y && y < b.y + b.h && x >= b.x && x < b.x + b.w) m.on[y * W + x] = 3; else m.beside[y * W + x] = 1; } });
    for (y = 1, k = W; y < H - 1; y++) for (x = 0; x < W; x++, k++) { if (m.on[k]) continue; if (!solid(x, y)) { m.on[k] = wet(x, y) ? 1 : 2; continue; }          /* seen or not: what nobody has looked at yet is no rock */ if (G.wearAt(x, y) >= 90) m.way[k] = 1; n = G.nodeAt(x, y); if (n && G.NODE[n.k].solid) m.on[k] = n.k === 'oldtree' ? 6 : FELL[n.k] || n.cut && rooted(n) ? 5 : rooted(n) ? 7 : 4; }
    builtHere().forEach(function (b) { var q = PART[b.k]; if (!q || !(q.wall || q.gate) || b.doomed) return; for (y = b.y; y < b.y + b.h; y++) for (x = b.x; x < b.x + b.w; x++) if (onMap(x, y)) m.wall[y * W + x] = 1; });
    return m;
  }
  var COST = [0.4, 0.15, 0.15, 38, 4, 0.8, 60, 2];
  /* What it would be like to build along this line: the less, the better. */
  function price(R, m) {          // R.hug: along what already stands, where that is possible
    var l, s = (R.x1 - R.x0 + R.y1 - R.y0) * 0.9, i, q, k, on, was = false, solid = true, way; if (R.x0 < 3 || R.y0 < 3 || R.x1 > C.W - 4 || R.y1 > C.H - 4) return 1e6;
    for (l = line(R), i = 0; i < l.length; i++) { q = l[i]; k = q.y * C.W + q.x; on = m.on[k]; if (on === 7) { s += 1.2; on = 5; } s += COST[on] + (q.c ? (on && on !== 5 ? 5 : 1.5) : 0); if (R.hug && m.wall[k]) s -= 1.4; way = !on && m.way[k] === 1; if (way) s += was ? 4 : q.c ? 6 : 0.2; if (m.beside[k] && on !== 3) s += 3; was = way; on = on === 0 || on === 5; if (on !== solid) s += 1.6; solid = on; }          // and not in little bits
    return s;
  }
  /* Is everybody who belongs inside still inside, with room to walk around the house? */
  function holdsAll(R) {
    return R.kept.every(function (q) {
      var l = q.x - 2, r = q.x + q.w + 1, t = q.y - 3, b = q.y + q.h + 1, c = R.cut; if (l < R.x0 || r > R.x1 || t < R.y0 || b > R.y1) return false;
      return !(c[0][0] && l <= R.x0 + c[0][0] && t <= R.y0 + c[0][1]) && !(c[1][0] && r >= R.x1 - c[1][0] && t <= R.y0 + c[1][1]) && !(c[2][0] && r >= R.x1 - c[2][0] && b >= R.y1 - c[2][1]) && !(c[3][0] && l <= R.x0 + c[3][0] && b >= R.y1 - c[3][1]);
    });
  }
  function ring(t, big, hug) {
    var A = circle(t, big, null, hug), m, B; if (!hug) return A; m = standsNow(t); if (!m) return A; B = circle(t, big, m, hug); return B.price < A.price + 6 ? B : A;
  }
  /* The box and the corners of the wall that stands here, or what is left of it. Null if that is hardly anything. */
  function standsNow(t) {
    var l = [], x0 = 1e9, x1 = -1, y0 = 1e9, y1 = -1, c = t.camp, cut; builtHere().forEach(function (b) { var q = PART[b.k], x, y; if (!q || !(q.wall || q.gate) || b.doomed) return; for (y = b.y; y < b.y + b.h; y++) for (x = b.x; x < b.x + b.w; x++) l.push([x, y]); });
    if (l.length < 12) return null; l.forEach(function (q) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }); if (!(c.x > x0 && c.x < x1 && c.y > y0 && c.y < y1)) return null;
    cut = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]].map(function (k) {
      var a = 99, b = 99; l.forEach(function (q) { if (q[1] === k[1]) a = Math.min(a, Math.abs(q[0] - k[0])); if (q[0] === k[0]) b = Math.min(b, Math.abs(q[1] - k[1])); }); return a > 2 && b > 2 && a < (x1 - x0) * 0.46 && b < (y1 - y0) * 0.46 ? [a, b] : [0, 0];
    });
    return { x0: x0, x1: x1, y0: y0, y1: y1, cut: cut };
  }
  function circle(t, big, from, hug) {
    var R = boxOf(t, big), m = survey(), best, roll = G.seeded(t.id * 31 + R.kept.length), n, s, k, i, v, was, W, H, still = 0;
    if (hug) R.hug = 1; if (from) {          // as far out as it has to be for everybody who lives inside, and no farther
      R.x0 = from.x0; R.x1 = from.x1; R.y0 = from.y0; R.y1 = from.y1; if (!big) R.kept = R.kept.filter(function (q) { var x = q.x + q.w / 2, y = q.y + q.h / 2; return !q.k || x > from.x0 - 3 && x < from.x1 + 4 && y > from.y0 - 3 && y < from.y1 + 4; });
      R.kept.forEach(function (q) { R.x0 = Math.min(R.x0, q.x - 2); R.x1 = Math.max(R.x1, q.x + q.w + 1); R.y0 = Math.min(R.y0, q.y - 3); R.y1 = Math.max(R.y1, q.y + q.h + 1); });
    }
    R.cut = from ? from.cut : [cutOf(R, -1, -1), cutOf(R, 1, -1), cutOf(R, 1, 1), cutOf(R, -1, 1)]; best = price(R, m) + (holdsAll(R) ? 0 : 500);
    for (n = 0; n < 2600 && still < 900; n++) {                              // a little here, a little there, and whatever makes it better stays
      v = (roll() < 0.6 ? 1 : 1 + Math.floor(roll() * 4)) * (roll() < 0.5 ? -1 : 1); i = Math.floor(roll() * 12); W = R.x1 - R.x0; H = R.y1 - R.y0;
      if (i < 4) { k = ['x0', 'y0', 'x1', 'y1'][i]; was = R[k]; R[k] += v; if (roll() < 0.4) { var j = [[0, 3], [0, 1], [1, 2], [2, 3]][i][roll() < 0.5 ? 0 : 1], c = R.cut[j], o = c.slice(); if (c[0]) c[i % 2] = Math.max(3, c[i % 2] + (i < 2 ? -v : v)); s = price(R, m); if (s < best - 0.01 && holdsAll(R)) { best = s; still = 0; } else { R[k] = was; R.cut[j] = o; still++; } continue; } }
      else { c = R.cut[(i - 4) >> 1]; o = c.slice(); if (!c[0] && roll() < 0.8) { still++; continue; } if (!c[0]) { c[0] = 4 + Math.floor(roll() * 5); c[1] = 4 + Math.floor(roll() * 4); } else c[i % 2] += v; if (c[0] < 3 || c[1] < 3) c[0] = c[1] = 0; if (c[0] > W * 0.46 || c[1] > H * 0.46) { R.cut[(i - 4) >> 1] = o; still++; continue; } }
      s = price(R, m); if (s < best - 0.01 && holdsAll(R)) { best = s; still = 0; continue; } still++; if (i < 4) R[k] = was; else R.cut[(i - 4) >> 1] = o;
    }
    R.price = best; delete R.hug; return R;
  }
  /* The line cut into pieces: posts at the corners and wherever the wall comes to an end, gates where the paths go out, and stretches in between. */
  function wallParts(t, R, m, keep) {          // keep: what stands on the line already stays, and only the gaps are filled
    var l = line(R), map = footprints(), n = l.length, kept = [], i, j, k, q, runs = [], gates = [], parts = [], main, run, c = t.camp;
    l.forEach(function (q) { if (onMap(q.x, q.y) && !G.seenAt(q.x, q.y)) G.reveal(q.x, q.y, 3); });          // they pace it out before they build
    l.forEach(function (q) {
      var b = map[q.x + ',' + q.y], g = G.nodeAt(q.x, q.y);
      q.ok = firm(q.x, q.y) && (!b || !!(PART[b.k] && (PART[b.k].wall || PART[b.k].gate))) && !(g && G.NODE[g.k].solid && !rooted(g)); q.way = G.canStand(q.x, q.y) ? G.wearAt(q.x, q.y) : 0;
    });
    if (keep) (function () {
      var on = {}, i; for (i = 0; i < n; i++) on[l[i].x + ',' + l[i].y] = i;
      builtHere().forEach(function (b) {
        var q = PART[b.k], x, y, at = [], way = 0; if (!q || !(q.wall || q.gate) || b.doomed) return; for (y = b.y; y < b.y + b.h; y++) for (x = b.x; x < b.x + b.w; x++) { if (on[x + ',' + y] === undefined) return; at.push(on[x + ',' + y]); }
        at.forEach(function (i) { l[i].kept = 1; l[i].ok = true; way = Math.max(way, l[i].way || 0); if (q.gate) l[i].gate = 1; }); i = at.length > 1 && Math.max.apply(null, at) - Math.min.apply(null, at) > n / 2 ? Math.max.apply(null, at) : Math.min.apply(null, at); kept.push({ b: b, at: i }); if (q.gate) gates.push({ at: i, size: at.length, way: way, s: l[i].s, kept: 1 });
      });
    })();
    function across(i, size) { for (var j = 0; j < size; j++) { q = l[(i + j) % n]; if (!q || q.c || !q.ok || q.gate || q.kept || q.s !== l[i].s) return false; } return !l[(i + n - 1) % n].gate && !l[(i + size) % n].gate; }
    function apart(i) { return gates.every(function (g) { var d = Math.abs(g.at - i); return Math.min(d, n - d) >= 9; }); }
    function gate(i) {                                                       // wide enough for a cart; toward us or away from us it has to be longer, or nobody would see it
      var up = l[i].s === 'e' || l[i].s === 'w', size = up ? 3 : 2, o, at = null; if (!apart(i)) return false;
      for (o = 0; o < 6 && at === null; o++) { j = i - (size >> 1) + (o + 1 >> 1) * (o % 2 ? 1 : -1); j = (j + n) % n; if (across(j, size)) at = j; } if (at === null) return false;
      gates.push({ at: at, size: size, way: l[i].way, s: l[i].s }); for (j = 0; j < size; j++) l[(at + j) % n].gate = 1; return true;
    }
    l.map(function (q, i) { return [q.way, i]; }).filter(function (q) { return q[0] >= 90 && !l[q[1]].c; }).sort(function (a, b) { return b[0] - a[0] || a[1] - b[1]; }).forEach(function (q) { if (gates.length < 6) gate(q[1]); });
    /* No path on that side yet: where somebody would walk if they wanted to go there. */
    ['n', 'e', 's', 'w'].forEach(function (s) {
      var mid = l.filter(function (q) { return q.s === s && q.ok && !q.c && !q.kept; }), out = s === 'n' ? [0, -7] : s === 's' ? [0, 7] : s === 'e' ? [7, 0] : [-7, 0], way, u; if (!mid.length || gates.length > 4 || gates.some(function (g) { return g.s === s; })) return;
      mid = mid[mid.length >> 1]; way = onMap(mid.x + out[0], mid.y + out[1]) && G.path(c.x, c.y, { x: mid.x + out[0], y: mid.y + out[1], w: 1, h: 1, near: 3 }); if (!way) return;
      for (u = 0; u < way.length; u += 2) for (i = 0; i < n; i++) if (l[i].x === way[u] && l[i].y === way[u + 1] && l[i].s === s && gate(i)) return;
    });
    if (!gates.length) for (i = 0; i < n && !gates.length; i++) gate(i);
    if (!gates.length) return [];                                            // there has to be a way in
    main = gates.sort(function (a, b) { return b.way - a.way; })[0];
    function put(k, i, size, more) { var a = l[i], b = l[(i + size - 1) % n], x = Math.min(a.x, b.x), y = Math.min(a.y, b.y); parts.push(Object.assign({ k: k, x: x, y: y, w: Math.abs(a.x - b.x) + 1, h: Math.abs(a.y - b.y) + 1, done: 0, build: null, at: (i - main.at + n) % n }, more)); }
    kept.forEach(function (q) { parts.push({ k: q.b.k, x: q.b.x, y: q.b.y, w: q.b.w, h: q.b.h, done: 1, build: q.b.id, was: 1, at: (q.at - main.at + n) % n }); }); l.forEach(function (q) { if (q.kept) q.post = 1; });
    gates.forEach(function (g) { if (g.kept) return; put('gate_' + m, g.at, g.size, { s: g.s }); [(g.at + n - 1) % n, (g.at + g.size) % n].forEach(function (i) { if (l[i].ok && !l[i].gate && !l[i].kept) { put('post_' + m, i, 1, { state: 1 }); l[i].post = 1; } }); });      // with a tower on each side
    for (i = 0; i < n; i++) if (l[i].c && l[i].ok && !l[i].post) { put('post_' + m, i, 1); l[i].post = 1; }
    for (i = 0; i < n; i++) if (l[i].ok && !l[i].post && !l[i].gate && [n - 1, 1].some(function (d) { return !l[(i + d) % n].ok; })) { put('post_' + m, i, 1); l[i].post = 1; }        // where it meets the water, a rock or a house
    for (i = 0; i < n; i++) {
      j = (main.at + i) % n; q = l[j]; if (!q.ok || q.post || q.gate) { run = null; continue; }
      if (!run || l[run[0]].s !== q.s) runs.push(run = [j]); else run.push(j);
    }
    runs.forEach(function (r) { var left = r.length, pieces = Math.ceil(left / 4), at = 0, size; for (k = pieces; k > 0; k--) { size = Math.ceil(left / k); put('wall_' + m + size, r[at], size, /[ew]/.test(l[r[at]].s) ? { d: 1 } : null); at += size; left -= size; } });
    /* First the gate everybody uses and a post at every corner, so that all can see how big it is going to be. Then once around. */
    return parts.sort(function (a, b) { return order(a) - order(b); });
    function order(q) { return (q.at === 0 && /^gate/.test(q.k) ? -1000 : /^post/.test(q.k) && m === 'w' ? -500 : 0) + q.at; }
  }

  /* ---- everything else ---- */
  function piece(k, x, y, more) { var it = PART[k] || G.item(k); return Object.assign({ k: k, x: x, y: y, w: it.w, h: it.h, done: 0, build: null }, more); }
  /* A free rectangle near a place, with room to walk all around it, or null. */
  function plot(w, sizes, id) {
    var c = town().camp, near = placeOf(w), i, s, d, best = null, bd = 1e9, there = G.dist(near.x, near.y, c.x, c.y) > 3;
    for (i = 0; i < sizes.length && (i === 0 || bd > 14 + i * 5); i++) {      // the largest that fits close by; a smaller one if it would have to be far away
      s = G.freeSpot(sizes[i][0], sizes[i][1], { near: near, id: id, far: !there && w.where && w.where.k === 'edge' }); if (!s) continue;
      d = G.dist(s.x, s.y, near.x, near.y) + i * 5; if (d < bd) { bd = d; best = { x: s.x, y: s.y, w: sizes[i][0], h: sizes[i][1] }; }
    }
    return best;
  }
  var PLAN = {
    wall: function (w, way) {
      var t = town(), parts = wallParts(t, ring(t, w.big > 0, true), way.m, true), mine = {}, rest; parts.forEach(function (q) { if (q.was) mine[q.build] = 1; });
      if (!parts.length) return parts; rest = builtHere().filter(function (b) { return walled(b) && !b.doomed && !mine[b.id]; }).map(function (b) { return b.id; }); if (rest.length) w.after = rest;
      all().forEach(function (o) { if (o !== w && o.k === 'wall' && o.town === t.id && o.state === 'done' && within(o, t.camp.x, t.camp.y)) o.into = w.id; }); return parts;          // this is the wall of the town from now on
    },
    /* Stones around the fire, in rings, as far as there is room. Whatever stands there already stays where it is. */
    square: function (w) {
      var c = placeOf(w), map = footprints(), out = [], used = {}, rx = w.big > 0 ? 6 : w.big < 0 ? 3 : 4, ry = w.big > 0 ? 5 : w.big < 0 ? 2 : 3, x, y, sizes = [[3, 2], [2, 2], [3, 1], [2, 1], [1, 2], [1, 1]];
      function free(x, y) { var n; return !used[x + ',' + y] && !map[x + ',' + y] && firm(x, y) && !((n = G.nodeAt(x, y)) && G.NODE[n.k].solid) && Math.pow((x - c.x) / (rx + 0.6), 2) + Math.pow((y - c.y) / (ry + 0.6), 2) <= 1.35; }
      for (y = c.y - ry; y <= c.y + ry; y++) for (x = c.x - rx; x <= c.x + rx; x++) sizes.some(function (s) {
        var i, j; for (j = 0; j < s[1]; j++) for (i = 0; i < s[0]; i++) if (x + i > c.x + rx || y + j > c.y + ry || !free(x + i, y + j)) return false;
        for (j = 0; j < s[1]; j++) for (i = 0; i < s[0]; i++) used[(x + i) + ',' + (y + j)] = 1;
        out.push(piece('pave_' + s[0] + s[1], x, y, { o: [x - c.x, y - c.y] })); return true;
      });
      function far(q) { return Math.pow(q.x + q.w / 2 - c.x - 0.5, 2) + Math.pow((q.y + q.h / 2 - c.y - 0.5) * 1.2, 2); }
      return out.sort(function (a, b) { return far(a) - far(b); });          // from the middle outward
    },
    /* On both sides of the way that most feet take. */
    avenue: function (w) { var l = beside(w, w.big > 0 ? 18 : w.big < 0 ? 6 : 12, 2, 3, function (x, y, i) { return plantable(x, y) ? piece('sapling', x, y, { tree: TREES[(w.id + (w.big > 0 ? i >> 3 : 0)) % TREES.length] }) : null; }); return l.length > 3 ? l : []; },
    orchard: function (w) {
      var s = plot(w, w.big > 0 ? [[11, 8], [8, 8], [8, 5]] : [[8, 5], [5, 5], [5, 2]], 'pen'), out = [], x, y; if (!s) return out;
      for (y = s.y; y < s.y + s.h; y += 3) for (x = s.x; x < s.x + s.w; x += 3) if (plantable(x, y)) out.push(piece('sapling', x, y, { tree: TREES[((x - s.x) / 3 + w.id) % 3] }));
      return out;
    },
    /* Beds left and right of a small path, and a seat at the end of it. */
    garden: function (w) {
      var s = plot(w, w.big > 0 ? [[8, 6], [5, 6], [5, 4]] : w.big < 0 ? [[5, 2]] : [[5, 4], [5, 2], [2, 3]], 'flowerbed'), out = [], x, y, n = 0; if (!s) return out;
      for (y = s.y + (s.h % 2 ? 1 : 0); y < s.y + s.h; y += 2) for (x = s.x; x + 1 < s.x + s.w; x += 3) out.push(piece(n === 1 && s.h > 3 ? 'garden_seat' : 'flowerbed', x, y, { state: n++ % 6 }));
      return out;
    },
    lamps: function (w, way) { return beside(w, w.big > 0 ? 14 : w.big < 0 ? 5 : 9, 1, 5, function (x, y) { var n = G.nodeAt(x, y); return firm(x, y) && !n && G.wearAt(x, y) < 90 && !near(x, y, 4, function (b) { return b.k === 'lamp' || b.k === 'torch_post'; }) ? piece(way.m === 's' ? 'lamp_post' : 'torch_post', x, y) : null; }); },
    tower: function (w, way) { var s = plot(w, [[2, 2]], w.where ? 'tower' : 'standing_stones'); return s ? [piece('tower_' + way.m, s.x, s.y, { floor: 0, floors: w.big > 0 ? 5 : w.big < 0 ? 2 : way.m === 'w' ? 3 : 4 })] : []; },
    monument: function (w) {
      var s = plot(w, w.big < 0 ? [[2, 2]] : [[6, 5], [4, 4], [2, 2]], 'monument'), out = [], c; if (!s) return out;
      c = { x: s.x + (s.w - 2 >> 1), y: s.y + (s.h - 2 >> 1) }; out.push(piece('monument', c.x, c.y, { floor: 0, floors: w.big > 0 ? 5 : w.big < 0 ? 2 : 4 }));
      (s.w > 5 ? [[-2, 0], [3, 0], [-1, 2], [2, 2], [-1, -1], [2, -1]] : s.w > 3 ? [[-1, -1], [2, -1], [-1, 2], [2, 2]] : []).forEach(function (q) { out.push(piece('marker', c.x + q[0], c.y + q[1])); });
      return out;
    },
    statue: function (w, way) { var s = plot(w, [[1, 1]], 'statue'); return s ? [piece('figure_' + way.m, s.x, s.y, { floor: 0, floors: 3 })] : []; },
    /* One bay after the other, so that it can be used before it is finished. */
    hall: function (w, way) {
      var pop = G.ownFolk().length, s = plot(w, w.big > 0 || pop > 24 ? [[8, 3], [6, 3], [4, 3]] : [[6, 3], [4, 3]], 'hall'), out = [], i, n; if (!s) return out;
      for (i = 0, n = s.w / 2; i < n; i++) out.push(piece('hall_' + way.m, s.x + i * 2, s.y, { state: i === 0 ? 0 : i === n - 1 ? 2 : 1 })); return out;
    },
    steps: function (w) { return shore(w.big > 0 ? 4 : w.big < 0 ? 1 : 3); },
    road: function (w) { return roadParts(w); },
    fountain: function (w, way) { var s = plot(w, [[2, 2]], 'well'); return s ? [piece(way.m === 's' ? 'fountain' : 'basin', s.x, s.y, { floor: 0, floors: way.m === 's' ? 3 : 2 })] : []; }
  };
  var TREES = ['appletree', 'hazel', 'figtree'];                              // none that somebody would cut down for the wood
  function near(x, y, r, fn) { return builtHere().some(function (b) { return Math.abs(b.x - x) <= r && Math.abs(b.y - y) <= r && fn(b); }); }
  /* Never plant somebody in, and leave the paths alone. */
  function plantable(x, y) {
    var i, j, g = G.tileAt(x, y), n; if (!onMap(x, y) || (g !== T.GRASS && g !== T.GARDEN && g !== T.MEADOW && g !== T.WOODS) || G.wearAt(x, y) > 60) return false;
    for (j = -1; j <= 1; j++) for (i = -1; i <= 1; i++) { n = G.nodeAt(x + i, y + j); if (!G.canStand(x + i, y + j) || (n && G.NODE[n.k].solid)) return false; } return !near(x, y, 0, function () { return true; });
  }
  /* The ways that most feet take, from the fire out, the best one first: [[x, y, ...], ...]. */
  function ways(w) {
    var c = town().camp, q = placeOf(w), list = [], i, a, x, y, p, s, r;
    if (w.where && G.dist(q.x, q.y, c.x, c.y) > 6) { p = G.path(c.x, c.y, { x: q.x, y: q.y, w: 1, h: 1, near: 1 }); if (p && p.length > 12) list.push([1e9, p]); }
    for (r = 24; r > 9; r -= 7) for (i = 0; i < 12; i++) {
      a = i / 12 * 6.2832; x = Math.round(c.x + Math.cos(a) * r); y = Math.round(c.y + Math.sin(a) * r * 0.8); if (!onMap(x, y) || !G.canStand(x, y)) continue;
      p = G.path(c.x, c.y, { x: x, y: y, w: 1, h: 1, near: 1 }); if (!p || p.length < 14 || p.length > 90) continue; for (s = 0, a = 0; a < p.length; a += 2) s += Math.min(120, G.wearAt(p[a], p[a + 1])); list.push([s / p.length * Math.min(p.length, 40), p]);
    }
    return list.sort(function (a, b) { return b[0] - a[0]; }).map(function (q) { return q[1]; });
  }
  /* Something on both sides of the best way, in pairs, and along the next best if there is not room enough. off: how far from it, gap: how many steps between two. */
  function beside(w, most, off, gap, make) {
    var out = [];
    ways(w).slice(0, 7).forEach(function (p) {
      var i, d, dx, dy, x, y, q, side; if (out.length >= most) return;
      for (i = 4; i + 5 < p.length && out.length < most; i += 2) {
        if ((i >> 1) % gap) continue; dx = p[i + 4] - p[i]; dy = p[i + 5] - p[i + 1];
        for (side = -1; side < 2; side += 2) for (d = off; d <= off + 1; d++) {
          x = p[i + 2] + (Math.abs(dy) > Math.abs(dx) ? side * d : 0); y = p[i + 3] + (Math.abs(dy) > Math.abs(dx) ? 0 : side * d);
          if (out.length >= most || out.some(function (o) { return Math.abs(o.x - x) < Math.min(gap, 3) && Math.abs(o.y - y) < Math.min(gap, 3); })) continue;
          q = make(x, y, out.length); if (q) { out.push(q); break; }
        }
      }
    });
    return out;
  }
  /* A straight bit of shore for steps, half on land and half in the water. d: which way they lead down, 0 toward us, 1 away from us, 2 to the left, 3 to the right. */
  function shore(n) {
    var c = town().camp, map = footprints(), m = G.S.map, best = null, top = -1e9, x, y, d, i, s, k, ok, DIR = [[0, 1], [0, -1], [-1, 0], [1, 0]];
    function good(x, y) { var g = G.nodeAt(x, y); return onMap(x, y) && firm(x, y) && G.canStand(x, y) && !map[x + ',' + y] && !(g && G.NODE[g.k].solid); }
    function water(x, y) { var g = G.nodeAt(x, y); return onMap(x, y) && G.seenAt(x, y) && wet(x, y) && !map[x + ',' + y] && !(g && g.k === 'fishing'); }
    function kept(x, y) { var b = m.bridgeSpot; return (b && x > b.x - 4 && x < b.x + 7 && y > b.y - 4 && y < b.y + 5) || (m.fords || []).some(function (f) { return Math.abs(f.x - x) < 5 && Math.abs(f.y - y) < 4; }); }
    for (k = n; k > 0; k--) for (y = Math.max(3, c.y - 32); y < Math.min(C.H - 4, c.y + 32); y++) for (x = Math.max(3, c.x - 40); x < Math.min(C.W - 10, c.x + 40); x++) for (d = 0; d < 4; d++) {
      if (!good(x, y) || kept(x, y)) continue; ok = true;
      for (i = 0; i < k * 2 && ok; i++) { var u = d < 2 ? x + i : x, v = d < 2 ? y : y + i; ok = good(u, v) && water(u + DIR[d][0], v + DIR[d][1]) && good(u - DIR[d][0], v - DIR[d][1]); }
      if (!ok) continue; s = k * 7 - G.dist(x, y, c.x, c.y) + (d === 0 ? 6 : d === 1 ? 0 : 2) + G.hash(x, y, 5); if (s > top) { top = s; best = { x: x, y: y, d: d, n: k }; }
    }
    if (!best) return []; var out = [], q = best;
    for (i = 0; i < q.n; i++) out.push(piece('steps', q.d < 2 ? q.x + i * 2 : q.d === 2 ? q.x - 1 : q.x, q.d < 2 ? (q.d === 1 ? q.y - 1 : q.y) : q.y + i * 2, { state: q.d + (i === 0 ? 4 : 0) + (i === q.n - 1 ? 8 : 0) }));
    return out;
  }
  /* From the fire to where it should go, six steps at a time. A milestone stands beside the end of every piece. */
  function roadParts(w) {
    var t = town(), c = t.camp, e = roadEnd(w), p = e && G.path(c.x, c.y, { x: e.x, y: e.y, w: 1, h: 1, near: 1 }), out = [], run = [], map = footprints(), i, x, y;
    if (!p || p.length < 10) return out;
    for (i = 0; i < p.length; i += 2) {
      x = p[i]; y = p[i + 1]; if (!wet(x, y) && !map[x + ',' + y] && G.wearAt(x, y) < 254) run.push(x, y);
      if (run.length >= 12 || (i + 2 >= p.length && run.length > 4)) { var s = stand(x, y); if (s) { out.push(piece('milestone', s.x, s.y, { tiles: run })); run = []; } }
      if (out.length > 11) break;
    }
    return out;
    function stand(x, y) { var q = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1], [2, 0], [-2, 0]].filter(function (d) { var u = x + d[0], v = y + d[1], n = G.nodeAt(u, v); return firm(u, v) && !map[u + ',' + v] && !(n && G.NODE[n.k].solid) && !onWay(u, v); })[0]; return q ? { x: x + q[0], y: y + q[1] } : null; }
    function onWay(u, v) { for (var j = 0; j < p.length; j += 2) if (p[j] === u && p[j + 1] === v) return true; return false; }
  }
  /* Water that is worth a road: where the bridge is, or else the nearest bank that belongs to more than a pond beside the fire. */
  function bigWater() {
    var c = town().camp, b = builtHere().filter(function (b) { return b.k === 'bridge'; })[0], r, a, n, x, y, i, j, wet, l;
    function sunk(x, y) { var t = onMap(x, y) ? G.tileAt(x, y) : -1; return t === T.SHALLOW || t === T.DEEP || t === T.SEA; }
    if (b) { l = [{ x: b.x - 1, y: b.y }, { x: b.x + b.w, y: b.y }].filter(function (q) { return G.canStand(q.x, q.y); }).sort(function (p, q) { return G.dist(p.x, p.y, c.x, c.y) - G.dist(q.x, q.y, c.x, c.y); })[0]; if (l && G.dist(l.x, l.y, c.x, c.y) > 6) return l; }
    for (r = 8; r < 44; r++) for (a = 0, n = r * 4; a < n; a++) {
      x = Math.round(c.x + Math.cos(a / n * 6.2832) * r); y = Math.round(c.y + Math.sin(a / n * 6.2832) * r * 0.8); if (!onMap(x, y) || !G.seenAt(x, y) || sunk(x, y) || !G.canStand(x, y)) continue;
      for (wet = 0, j = -3; j <= 3; j++) for (i = -3; i <= 3; i++) if (sunk(x + i, y + j)) wet++; if (wet >= 13 && G.path(c.x, c.y, { x: x, y: y, w: 1, h: 1 })) return { x: x, y: y };
    }
    return null;
  }
  function roadEnd(w) {
    var t = town(), o = w.to && w.to.town && G.byId(G.S.towns, w.to.town), P = G.P, q, c = t.camp;
    if (o && P) { q = G.exitTo(P.dx((t.cx || 0) * P.CW + c.x, (o.cx || 0) * P.CW + o.camp.x), ((o.cy || 0) - (t.cy || 0)) * P.CH + o.camp.y - c.y); return q; }
    if (w.to && w.to.place && w.to.place.k === 'water' && (q = bigWater())) return q;
    if (w.to && w.to.place) { q = placeOf({ where: w.to.place }); if (G.dist(q.x, q.y, c.x, c.y) > 7) return q; }
    q = G.waterNear(c.x, c.y); if (q && G.dist(q.x, q.y, c.x, c.y) > 7) return q;
    q = lieOf(T.GRAVEL) || lieOf(T.WOODS) || lieOf(T.MEADOW); return q;
  }
  /* The plan for a work, or [] if there is no room for it. */
  function planFor(w) { var way = means(w); return way && PLAN[w.k] ? PLAN[w.k](w, way) : []; }

  /* ================================================================ understanding a note
     The player writes as people write: short, long, with typos, as a command, a wish or half a thought. What counts is the thing that is meant, where it should go, how big, and for whom.
     G.readWish(text, p) -> {k, what, where, big: -1 | 0 | 1, who, to, odd, stop} or null, if the note is about something else. */
  function set(s) { return s.split(' ').reduce(function (m, k) { m[k] = 1; return m; }, {}); }
  /* Things, by the word people use for them. A second word after a colon is an invention that exists (then it is one more of those, or the first). */
  var THING = {}, WEAK = set('tree trees flower stone light garden path way street gate roof room floor sign bed oak pine rose park spring fence step water store shop');
  (function (list) { list.forEach(function (q) { q[1].split(' ').forEach(function (w) { THING[w] = q[0]; }); }); })([
    ['wall', 'wall palisade rampart fortification stockade barricade bulwark battlement enclosure hedge moat fence gate gatehouse citywall townwall defence defense perimeter'],
    ['square', 'square plaza piazza marketplace forum courtyard patio pavement cobbles cobblestones townsquare market'],
    ['avenue', 'avenue boulevard alley grove tree sapling forest shade oak linden'], ['orchard', 'orchard fruittree appletree figtree nuttree'],
    ['garden', 'garden flower flowerbed rose park tulip bloom blossom'], ['lamps', 'lamppost streetlight streetlamp lamp lantern light torch lighting'],
    ['tower', 'tower lookout spire skyscraper castle citadel fortress fort turret belvedere treehouse watchtower'], ['monument', 'monument obelisk pyramid pillar column totem cairn arch sphinx colossus megalith landmark memorial tomb mausoleum'],
    ['statue', 'statue sculpture bust figure effigy likeness carving'], ['hall', 'hall longhouse meetinghouse clubhouse townhall tavern inn pub palace ballroom restaurant cafe gym'],
    ['steps', 'terrace steps stairs stair staircase bath pool swim swimming beach jetty pier quay bathing'], ['road', 'road path street lane highway track trail causeway footpath walkway sidewalk bridleway'], ['fountain', 'fountain waterfall waterjet waterworks spout'],
    [':home', 'house home hut cottage cabin shelter villa mansion bungalow homestead'], [':granary', 'granary barn storehouse silo warehouse larder'], [':pen', 'pen stable corral zoo coop sty paddock farmyard cowshed'], [':temple', 'temple church chapel cathedral sanctuary abbey'], [':shrine', 'shrine altar'],
    [':windmill', 'mill windmill'], [':oven', 'oven bakery'], [':forge', 'forge smithy blacksmith'], [':field', 'field farm crops farmland vegetable cornfield allotment'], [':bridge', 'bridge footbridge'], [':well', 'well'], [':school', 'school schoolhouse academy university classroom'],
    [':library', 'library bookshop'], [':harbor', 'harbor harbour port dock marina'], [':lighthouse', 'lighthouse'], [':hospital', 'hospital clinic infirmary'], [':cinema', 'cinema theater theatre'], [':clock_tower', 'clocktower belltower'], [':star_tower', 'observatory planetarium startower'],
    [':bathhouse', 'bathhouse sauna spa'], [':standing_stones', 'stonehenge standingstones stonecircle'], [':kiln', 'kiln pottery'], [':canoe', 'boat canoe raft'], [':ship', 'ship'], [':sailboat', 'sailboat yacht'], [':story_circle', 'amphitheater amphitheatre'],
    [':steam_train', 'railway railroad'], [':water_channel', 'canal aqueduct irrigation'], ['form:swing', 'swing playground'], ['form:bench', 'bench'], ['form:sundial', 'sundial'], ['form:tub', 'tub'], ['form:weather_vane', 'weathervane']
  ]);
  /* Two words that mean one thing. */
  var PAIRS = [[/\b(town|city|village|market|main|central|public) (square|place|plaza)\b/g, 'square'], [/\bmarket place\b/g, 'square'], [/\b(flower|rose|botanical|butterfly|herb|pretty|beautiful) garden/g, 'flowerbed'], [/\bflower ?bed/g, 'flowerbed'], [/\b(vegetable|kitchen|veggie) (garden|patch)/g, 'field'],
    [/\b(fruit|apple|fig|nut|cherry|pear|plum|hazel|peach) (tree|garden)s?\b/g, 'orchard'], [/\b(town|city|village|meeting|great|feast|community|assembly|big|grand|long|dance|banquet|common) hall\b/g, 'hall'], [/\b(meeting|long|club|guest|community|town) house\b/g, 'hall'], [/\bcommunity (center|centre|building|space)\b/g, 'hall'],
    [/\bclock tower\b/g, 'clocktower'], [/\bstar tower\b/g, 'startower'], [/\bwatch tower\b/g, 'tower'], [/\bwater tower\b/g, 'tower'], [/\b(look out|lookout) (tower|post|point|platform)\b/g, 'tower'], [/\btree house\b/g, 'treehouse'], [/\blight house\b/g, 'lighthouse'], [/\bbath house\b/g, 'bathhouse'],
    [/\b(street|path|road|garden) ?(light|lamp|lantern)s?\b/g, 'streetlight'], [/\b(lamp|light|lantern) ?posts?\b/g, 'lamppost'], [/\bswimming (pool|place|spot|hole)\b/g, 'pool'], [/\b(washing|bathing) (place|spot)\b/g, 'bath'], [/\bwater ?(feature|show|play|spout|jet)\b/g, 'fountain'], [/\bstepping stones\b/g, 'path'],
    [/\bstone circle|standing stones|circle of stones\b/g, 'stonecircle'], [/\bpost office\b/g, 'hall'], [/\btown gate\b/g, 'gate'], [/\bwind mill\b/g, 'windmill'], [/\bstore ?(house|room)\b/g, 'storehouse'], [/\bsun dial\b/g, 'sundial'], [/\bweather ?(vane|cock)\b/g, 'weathervane'], [/\bfire ?place\b/g, 'campfire']];
  var VERB = set('build make construct erect raise create put set plant grow lay pave dig carve sculpt install add place design found establish fortify surround light'), STRONG = set('build construct erect raise fortify pave carve sculpt install establish');
  var WISH = /\b(need|want|would like|id like|like to see|love to see|should (be|have|get|build|make|put|plant)|could (build|make|put|plant|use)|would (help|keep|protect|look|make|suit)|how about|what about|what if|imagine|lets|let us|would be (nice|good|great|lovely|wonderful|fun|beautiful)|(nice|good|great|lovely|wonderful|fun|beautiful) (to have|if)|can you|could you|will you|can we|dream of|picture|wish|deserves?|missing|there is no|theres no|nobody has|think about|please|more|another|bigger)\b/;
  var SMALL = set('small little tiny short low modest simple narrow'), BIG = set('big huge giant great grand tall high large enormous long massive gigantic mighty biggest tallest largest wide colossal towering endless monumental bigger taller higher longer whole');
  var AROUND = /\b(around|round|surround\w*|encircl\w*|enclos\w*|protect\w*|all sides|ring of|circle)\b/;
  /* Places a note can speak of. */
  var SPOT = { river: ['water'], stream: ['water'], brook: ['water'], water: ['water'], lake: ['water'], pond: ['water'], sea: ['water'], ocean: ['water'], shore: ['water'], beach: ['water'], coast: ['water'], riverbank: ['water'], waterside: ['water'], bank: ['water'],
    middle: ['middle'], center: ['middle'], centre: ['middle'], heart: ['middle'], fire: ['middle'], campfire: ['middle'], camp: ['middle'], store: ['by', 'stock'], pile: ['by', 'stock'], hill: ['land', 4], mountain: ['land', 4], cliff: ['land', 4], rock: ['land', 4], wood: ['land', 2], forest: ['land', 2], meadow: ['land', 1], grass: ['land', 0],
    path: ['path'], road: ['path'], street: ['path'], way: ['path'], trail: ['path'], lane: ['path'], edge: ['edge'], outskirt: ['edge'], border: ['edge'], town: ['town'], village: ['town'], city: ['town'], place: ['town'], home: ['by', 'home'], house: ['by', 'home'], hut: ['by', 'home'], garden: ['town'], tree: ['tree'], square: ['middle'], gate: ['edge'], everywhere: ['town'],
    well: ['by', 'well'], school: ['by', 'school'], temple: ['by', 'temple'], shrine: ['by', 'shrine'], church: ['by', 'temple'], field: ['by', 'field'], bridge: ['by', 'bridge'], granary: ['by', 'granary'], forge: ['by', 'forge'], oven: ['by', 'oven'], library: ['by', 'library'], harbor: ['by', 'harbor'], mill: ['by', 'windmill'], windmill: ['by', 'windmill'], pen: ['by', 'pen'], statue: ['by', 'statue'], memorial: ['by', 'memorial'], grave: ['by', 'memorial'] };
  var PREP = set('by beside near next at along on in inside over across behind before around round outside through between under onto into above among alongside'), TOWARD = set('to toward towards'), SKIP = set('the a an our your my his her their this that of all both old big little small to side front new tall great whole each every');
  var KIN = { mother: 'mom', mom: 'mom', mum: 'mom', father: 'dad', dad: 'dad', wife: 'mate', husband: 'mate', partner: 'mate', love: 'mate', son: 'son', daughter: 'daughter', child: 'child', kid: 'child', baby: 'child', grandmother: 'gran', grandma: 'gran', grandfather: 'gramp', grandpa: 'gramp', friend: 'friend' };
  /* Things that stand for something else: nobody builds these with stones. */
  var NOTSTONE = set('fire peace friendship friend trust love family life future hope confidence courage strength muscle relationship character faith bond habit community team world bread soup supper dinner food meal stew cake fun noise music song sense sure plan choice decision mistake progress money difference baby babies child children love her him them it someone somebody up out together with time sorry war fight');
  var STOP = /\b(dont|do not|never|stop|no more|quit|forget (about )?the|tear down|take down|knock down|destroy|demolish|remove|get rid|burn|cancel|give up on)\b/, GOON = /\b(keep going|keep building|go on|finish|dont stop|dont give up|never give up|hurry|continue|carry on|do not give up)\b/;
  /* Everyday words that only look like a misspelled wall or tower. */
  var PLAIN = set('sling slings club clubs bolas spear spears bear bears wolf wolves cougar snake snakes a an the and or but if of to in on at by for with from up out so as is are be am was were been do does did done have has had can could will would shall should may might must not no yes i me my mine you your yours he she it we us our they them their his her its this that these those here there where when who what why how all any some more most much many few lot lots every each both other another one two three four five six seven eight nine ten go come get give take make made let put set see look feel know think want need like love hate hope wish help try ask tell say talk speak listen hear find lose keep hold bring send show turn call play work rest sleep eat drink walk run fly swim sing dance laugh cry smile live die grow cut dig hunt fish cook wash clean sick ill well hurt pain warm cold hot wet dry good bad nice great kind sad happy angry tired hungry thirsty bored lonely afraid old young new big small little long short tall high low far near wide deep dark bright light heavy soft hard strong weak fast slow early late today tomorrow yesterday night day morning evening winter summer spring autumn fall year week time now then soon later always never again maybe just only even still also too very really quite almost about around over under into onto through after before between against without within along across behind beside next last first left right back front top side end middle center inside outside away together alone everybody everyone everything somebody someone something nobody nothing anybody anything people person man woman men women boy girl child children baby mother father son daughter sister brother friend friends family neighbor stranger god sun moon star stars sky cloud rain snow wind storm earth land sea water river lake fire wood stone rock sand clay grass leaf hill mountain food bread meat fruit berry berries grain soup salt milk honey egg bird dog cat goat sheep deer rabbit duck pig horse cow bear wolf eye eyes hand hands arm arms foot feet head hair heart mind soul bone skin blood word words song story name news idea thing things way door roof floor bed table chair pot cup bowl knife axe spear bow rope cord cloth shirt coat hat shoe shoes ring gold iron copper bronze steel glass paper book letter picture color red blue green yellow black white gray brown pink number game toy ball gift price trade town village city country world war peace law rule leader king queen enemy fight win lose stop start begin finish wait stay leave return follow lead learn teach read write count draw paint sew weave bake boil burn break mend fix open close shut lock push pull lift carry drop throw catch hit kick bite touch smell taste hill ball tall call fall hall bell tell sell cell fell full pull bull dull null rule role road load read real feel steel steal stale tale talk walk balk bark dark mark park part port fort sort short shore share store stare stair start state stage stone tone bone done gone lone alone along long song bath both path math booth tooth power tower flower lower shower slower grower wooden worden warden garden harden harder border order older wider water later latter letter better bitter butter batter matter mother father rather gather weather whether either neither');
  var VOC = null;
  function vocabulary() { if (VOC) return VOC; VOC = {}; [THING, VERB, SMALL, BIG, SPOT, KIN, set('around river middle center town village statue build everybody')].forEach(function (m) { Object.keys(m).forEach(function (k) { if (k.length > 3) VOC[k] = 1; }); }); return VOC; }
  /* How many letters are wrong, missing, too many or swapped: up to 3. */
  function slips(a, b) {
    var n = a.length, m = b.length, d = [], i, j; if (Math.abs(n - m) > 2) return 3;
    for (i = 0; i <= n; i++) { d[i] = [i]; for (j = 1; j <= m; j++) { d[i][j] = !i ? j : Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1); } }
    return d[n][m];
  }
  function one(w) { return THING[w] || SPOT[w] || KIN[w] ? w : /ies$/.test(w) && w.length > 4 ? w.slice(0, -3) + 'y' : /(ches|shes|xes|sses)$/.test(w) ? w.slice(0, -2) : /[^s]s$/.test(w) && w.length > 3 && !/(us|is)$/.test(w) ? w.slice(0, -1) : w; }
  function mended(w) {
    var s = one(w), v = vocabulary(), k, best = null, top = 9, d; if (PLAIN[w] || PLAIN[s] || v[s] || THING[s] || w.length < 3 || /\d/.test(w)) return s;
    for (k in v) { d = slips(s, k); if (d > (k.length > 7 ? 2 : k.length > 4 || s.length < k.length ? 1 : 0)) continue; d = d * 10 + (k[0] === s[0] ? 0 : 4) + Math.abs(k.length - s.length) * 0.5 + (STRONG[k] || THING[k] ? 0 : 0.6); if (d < top + 6 && (best === null || d < top)) { top = d; best = k; } }
    return best && top < 25 ? best : s;
  }
  /* Whose name is this? The living first. */
  function named(raw, p) {
    var n = raw.toLowerCase(), S = G.S, l; if (n.length < 2) return null; l = S.people.filter(function (q) { return q.name.toLowerCase() === n; }).sort(function (a, b) { return (b.town === p.town ? 1 : 0) - (a.town === p.town ? 1 : 0); })[0] || S.gone.filter(function (q) { return q.name && q.name.toLowerCase() === n; }).pop();
    return l ? { id: l.id, name: l.name } : null;
  }
  function kinOf(word, p) {
    var k = KIN[word], l = [], q; function get(id) { return id ? G.person(id) : null; }
    if (k === 'mom' || k === 'dad' || k === 'mate') l = [get(p[k])]; else if (k === 'friend') l = Object.keys(p.bond).sort(function (a, b) { return p.bond[b] - p.bond[a]; }).slice(0, 1).map(function (id) { return get(+id); });
    else if (k === 'gran' || k === 'gramp') [get(p.mom), get(p.dad)].forEach(function (q) { if (q) l.push(get(k === 'gran' ? q.mom : q.dad)); }); else l = p.kids.map(get).filter(function (q) { return q && (k === 'child' || q.sex === (k === 'son' ? 'm' : 'f')); });
    q = l.filter(Boolean)[0]; return q ? { id: q.id, name: q.name } : null;
  }
  var BEASTS = set('deer rabbit boar goat duck hen bird butterfly');

  G.readWish = function (text, p) {
    var raw = String(text || '').replace(/[\u2018\u2019']/g, '').replace(/[^A-Za-z0-9\u00c0-\u024f]+/g, ' ').trim(), plain = ' ' + raw.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '') + ' ', w = { k: null, what: null, where: null, big: 0, who: null, to: null, odd: null }, tok, i, j, q, hit = null, built = false, strong = false, t, used = {}, names = raw.split(' '), wish;
    if (!raw || !p) return null;
    plain = ' ' + plain.trim().split(' ').map(function (s) { return PLAIN[s] ? s : mended(s); }).join(' ') + ' ';          // spelling first, so that the pairs can be found
    PAIRS.forEach(function (q) { plain = plain.replace(q[0], q[1]); });
    tok = plain.trim().split(' ').map(one); wish = WISH.test(plain); w.stop = STOP.test(plain) && !GOON.test(plain); w.on = GOON.test(plain);
    tok.forEach(function (s, i) { if (VERB[s] && s !== 'light') { built = true; if (STRONG[s]) strong = true; } if (BIG[s]) w.big = 1; else if (SMALL[s] && !w.big) w.big = -1; });
    if (/\b(as (big|high|tall|long)|sky high|to the sky)\b/.test(plain)) w.big = 1;
    if (/\bcut (down )?(the |a |some )?tree|\bchop|\bfell\b/.test(plain) && !strong) return null;

    /* Where: "by the river", "around the town", "next to the school", "along the path". Whatever is part of that is not the thing itself. */
    for (i = 0; i < tok.length; i++) {
      if (!PREP[tok[i]] && !TOWARD[tok[i]]) continue;
      for (j = i + 1; j < Math.min(tok.length, i + 6); j++) {
        q = tok[j]; t = G.S.towns.filter(function (o) { return o.name.toLowerCase().replace(/^the /, '').split(' ')[0] === q; })[0];
        if (t && TOWARD[tok[i]]) { w.to = { town: t.id, name: low(t.name) }; used[j] = 1; break; }
        if (TOWARD[tok[i]] && /^(next|other|neighbor|neighbour|nearest)$/.test(q)) { t = otherTown(p); if (t) w.to = { town: t.id, name: low(t.name) }; used[j] = used[j + 1] = 1; break; }
        if (SPOT[q]) {
          for (var u = i + 1; u <= j; u++) used[u] = 1;
          if (TOWARD[tok[i]] && !/^(next|close|front|side)$/.test(tok[i - 1] || '')) { if (SPOT[q][0] !== 'town' && SPOT[q][0] !== 'path') w.to = { place: spot(q), name: 'the ' + q }; } else if (!w.where || w.where.k === 'town') w.where = spot(q);
          break;
        }
        if (named(q, p) && tok[i] !== 'of') { w.where = { k: 'home', who: named(q, p).id }; used[j] = 1; if (SPOT[tok[j + 1]]) used[j + 1] = 1; break; }
        if (!SKIP[q]) break;
      }
    }
    function spot(q) { var s = SPOT[q]; return s[0] === 'by' ? { k: 'by', b: s[1] } : s[0] === 'land' ? { k: 'land', g: s[1] } : { k: s[0] }; }

    /* The thing. The first one named counts, and a strong word more than one that could mean many things. */
    tok.forEach(function (s, i) {
      if (used[i] || !THING[s] || (hit && !(WEAK[hit.s] && !WEAK[s]))) return;
      if (/^(fire|well|light)$/.test(s) && !/^(a|the|another|new|more|some|our|deep|second|street)$/.test(tok[i - 1] || '')) return; hit = { s: s, i: i, t: THING[s] };
    });
    if (hit && !hits(hit) && hit.t !== ':home') hit = null;
    if (G.passWish && (q = G.passWish(plain, built || wish || tok.length < 5))) { hit = { s: q, t: q }; w.where = null; if (w.to && !w.to.town) w.to = null; }
    if (!hit && AROUND.test(plain) && /\b(town|village|city|home|us|house|camp)\b/.test(plain) && /\b(protect|fortify|safe|surround|enclose|stone|post|keep .* out)\b/.test(plain) && (built || wish)) hit = { s: 'wall', t: 'wall' };
    if (!hit && /\b(see (very |so )?far|see (the sea|everything|over)|touch the (sky|cloud|star)|up high|high up)\b/.test(plain) && (built || wish)) hit = { s: 'tower', t: 'tower' };
    if ((!hit || hit.t === ':home') && /\b(house|home|room|roof|place|building|space) (big enough )?(for|where) (.{0,14} )?(everybody|everyone|all|the whole|the town)\b/.test(plain) && !/\b(house|home)s\b/.test(plain)) hit = { s: 'hall', t: 'hall' };
    if (!hit && /\b(light|lighten|brighten|illuminate)s? (up )?(the |our |all |every )*(street|path|road|town|village|way|night)|\bmore light\b/.test(plain)) hit = { s: 'light', t: 'lamps' };
    if (!hit && /\b(place|somewhere) (to|where) .{0,12}(swim|bathe|wash)\b/.test(plain)) hit = { s: 'steps', t: 'steps' };
    if (!hit && /\bfortify\b/.test(plain)) hit = { s: 'wall', t: 'wall' };
    if (!hit && /\bpave\b/.test(plain)) hit = /\b(path|road|street|way|track)\b/.test(plain) ? { s: 'road', t: 'road' } : { s: 'square', t: 'square' };
    if (hit && /\b(you|he|she|they|we|i|it|who) (are|is|am|was|were) (a|an|the|my|our|like|like a) (\w+ )?$/.test(plain.split(' ' + hit.s)[0] + ' ')) hit = null;
    function hits(h) {
      var s = h.s, before = tok[h.i - 1] || '', two = tok[h.i - 2] || '';
      if (WEAK[s] || h.t === ':home') {
        if (h.t === 'avenue') return built || /\b(more|row|line|plant|young|new) \w*/.test(before + ' ' + two + ' ') || wish;
        if (h.t === 'garden') return s === 'garden' ? (built || wish) : /\b(plant|grow|bed|more|field|sow)\b/.test(plain) || (built && !/\b(pick|bring|give)\b/.test(plain)); if (h.t === 'road') return built || !!w.to || /\b(next|other|nearest) (town|village|people)\b/.test(plain);
        if (h.t === 'lamps') return /\blights?\b/.test(plain) ? /\b(path|road|street|town|village|square|night|way|along|everywhere|post)\b/.test(plain) : true;
        return built || wish;
      }
      if (h.t === 'lamps' && /^(lamp|lantern|torch)$/.test(s)) return new RegExp('\\b' + s + '(s|es)\\b').test(' ' + raw.toLowerCase() + ' ') || /\b(path|road|street|town|village|square|along|everywhere|all the way)\b/.test(plain);
      if (/^(paint|climb|fix|mend|repair|clean|visit|see|love|like|against|write|read|lean)$/.test(before + '') || /\b(fix|mend|repair|paint|clean|climb|visit|lean against|talk to|look at|go to|sit (in|on|by)) (the |our |your |that |this )?\w*$/.test(plain.split(' ' + s)[0].trim())) return !!strong;
      return built || wish || tok.length < 7 || !!w.where || w.big > 0;
    }
    /* Whom it is for, or whom it shows. */
    for (i = 0; i < tok.length && !w.who; i++) if (/^(of|for|like|honor|honour|remember|carve|sculpt|show)$/.test(tok[i])) for (j = i + 1; j < Math.min(tok.length, i + 5); j++) {
      q = named(names[j] || '', p) || named(tok[j], p) || (KIN[tok[j]] && /^(your|my|his|her|the|our)$/.test(tok[j - 1]) ? kinOf(tok[j], p) : null) || (/^(yourself|you)$/.test(tok[j]) ? { id: p.id, name: p.name } : null); if (q) { w.who = q; break; }
      if (BEASTS[tok[j]]) { w.beast = tok[j]; break; } if (/^(me|myself)$/.test(tok[j])) { w.voice = 1; break; } if (!SKIP[tok[j]] && !BIG[tok[j]] && !SMALL[tok[j]]) break;
    }
    if (hit && hit.t === 'statue' && !w.who) for (i = 0; i < names.length; i++) if (/^[A-Z]/.test(names[i]) && i && (q = named(names[i], p))) { w.who = q; break; }
    if (!hit && w.who && /\b(carve|sculpt|in stone|out of stone)\b/.test(plain)) hit = { s: 'statue', t: 'statue' };

    if (hit && hit.t === ':home' && !hits(hit) && !(tok.length < 3 && /s$/i.test(raw))) hit = null;
    if (!hit && built && /\b(pretty|prettier|beautiful|nicer|colorful|colourful|greener)\b/.test(plain) && /\b(town|village|place|here|everything|it)\b/.test(plain)) hit = { s: 'flowerbed', t: 'garden' };
    if (hit) {
      t = hit.t; w.k = t; w.word = hit.s;
      if (t === ':home') { w.k = 'more'; w.what = 'home'; } else if (t[0] === ':') { w.k = 'more'; w.what = t.slice(1); } else if (/^form:/.test(t)) { w.k = 'more'; w.form = t.slice(5); }
      if (w.k === 'wall' && AROUND.test(plain) && !/\b(house|home|hut)\b/.test(plain.replace(/house for|town house/g, ''))) w.where = { k: 'around' };
      if (w.k === 'wall' && /^(moat|hedge)$/.test(hit.s)) w.odd = hit.s; if (/^(castle|fortress|fort|skyscraper|treehouse|citadel|palace|pyramid|sphinx|colossus|arch|totem|gym|cafe|restaurant|pub|ballroom|waterfall|zoo|playground|pool|mausoleum|tomb)$/.test(hit.s)) w.odd = hit.s;
      if (w.k === 'garden' && w.where && w.where.k === 'town') w.where = null; if (w.k === 'road' && w.where && w.where.k === 'path') w.where = null;
      if (w.k === 'avenue' && /\b(fruit|apple|fig|nut|orchard|eat)\b/.test(plain)) w.k = 'orchard';
      if (w.k === 'monument' && hit.s === 'memorial') w.word = 'memorial';
      if ((w.k === 'tower' || w.k === 'monument') && hit.s === 'pyramid') w.big = 1;
    } else if ((strong || built) && /\b(something|anything|whatever|a thing|great things)\b/.test(plain)) w.k = 'any';
    else if (strong || (built && /\b(build|town|village|house|stone|wood|wooden|big|giant|huge|enormous|tall|as big as|higher than)\b/.test(plain) && w.big > 0)) {
      /* Something to build that nobody has a word for. It becomes the nearest thing there is. */
      for (i = 0; i < tok.length; i++) if (VERB[tok[i]]) break; for (j = i + 1, q = []; j < tok.length && q.length < 4; j++) { if (PREP[tok[j]] || TOWARD[tok[j]] || /^(so|because|and|or|for|with|that|which|who|as|out|from|of|like|just|now|soon|please|made)$/.test(tok[j])) { if (q.length) break; continue; } if (/^(the|a|an|some|me|us|yourself|your|my|our|up|one|new|another|something|thing|this|that|more|it|you|i|we|to|big|huge|giant|great|enormous|tall|large|small|little|really|very)$/.test(tok[j])) continue; q.push(tok[j]); }
      if (!q.length || NOTSTONE[q[q.length - 1]] || NOTSTONE[q[0]] || /^(town|village|city|country|nation)$/.test(q[q.length - 1]) || G.INV[q.join('_')]) return null;
      w.odd = q.join(' '); if (BEASTS[q[q.length - 1]]) w.beast = q[q.length - 1]; w.k = w.beast ? 'statue' : /\b(sky|cloud|moon|tall|high|ladder|fly|up|star)\b/.test(plain) ? 'tower' : /\b(everybody|everyone|dance|party|feast|play|stage|arena|stadium|show|shop|meet)\b/.test(plain) ? 'hall' : /\b(water|fish|swim|wash|sea|river)\b/.test(plain) ? 'steps' : /\b(animal|butterfly|bee|pretty|maze|color|colour)\b/.test(plain) ? 'garden' : 'monument';
    } else return null;
    if (w.where && w.where.k === 'town') w.where = null;
    if (w.k !== 'road') w.to = null; else if (!w.to && w.where) { w.to = { place: w.where, name: plain.match(/\b(river|lake|sea|hill|mountain|wood|meadow|water)s?\b/) ? 'the ' + plain.match(/\b(river|lake|sea|hill|mountain|wood|meadow|water)s?\b/)[1] : 'the edge' }; w.where = null; }
    return w;
  };
  function otherTown(p) { var t = G.townOf(p), best = null, bd = 1e9; G.S.towns.forEach(function (o) { var d; if (o === t) return; d = Math.abs((o.cx || 0) - (t.cx || 0)) + Math.abs((o.cy || 0) - (t.cy || 0)); if (d < bd) { bd = d; best = o; } }); return best; }

  /* ================================================================ words
     {p} the one who wishes for it, {she} {her}; {work} "a wall around the town", {the} "the wall"; {town}; {h} who decides; {q} somebody else; {x} {y} hands for and against; {bit} the first piece. */
  var SAYS = {                                                                // in their own words, on their card
    wall: ['I walk around us at night, and there is no edge to hold on to.', 'A pot has a rim. Why do we not have one?', 'I would like to hear the wind outside, and mean it.'],
    square: ['We meet in the mud. We dance in the mud. We say important things in the mud.', 'Somewhere everybody passes, and nobody has to clean their feet.', 'A town needs a floor.'],
    avenue: ['I would like to walk to the end of our path without the sun sitting on my head.', 'Whoever plants a tree does not do it for the shade.', 'Two rows. They should look as if they were waiting for somebody.'],
    orchard: ['The best fruit always grows where I am not. So I will bring it to where I am.', 'My knees will not climb that hill forever. The trees could come to us.', 'In ten years somebody will eat an apple and not know my name. I like that.'],
    garden: ['Not to eat. Not to make anything from. Only to be there.', 'I have never seen anybody angry while smelling a flower.', 'Everything we have is good for something. I want one thing that is not.'],
    lamps: ['I know every stone on the way home. I have met them all with my toes.', 'It is not the dark. It is not knowing what is in it.', 'If there were a light every few steps, the evenings would be longer.'],
    tower: ['Everything I know ends at that hill. I would like to look over it.', 'Birds know things about us that we do not know.', 'I want to see the weather before it sees me.'],
    monument: ['One day somebody will ask who we were. Something should be standing there to answer.', 'It does not have to be good for anything. It only has to stay.', 'We forget so fast. Stones do not.'],
    statue: ['I can still see the face. I would like others to see it, too.', 'People go. I would like one of them to stand still for a while.', 'It is in there already. I only have to take away what does not belong.'],
    hall: ['When it rains we are twenty people under eleven roofs. I want us under one.', 'I have counted: not one house has room for all of us at once.', 'The best evenings end because somebody gets cold.'],
    steps: ['Everybody goes into the water the same way: with a shriek, and full of mud.', 'I would like to sit with my feet in the water and the rest of me dry.', 'The water is right there, and there is no polite way in.'],
    road: ['My feet go there every day. They have never once been asked how they liked it.', 'It is not far. It is only bad.', 'A road is a promise that somebody will come.'],
    fountain: ['Water only ever goes down. I want to see it change its mind.', 'The children splash in the bucket. Give them something better than a bucket.', 'I dreamed the sound of it, and now it is too quiet here.'],
    more: ['There is one place too few. I count every evening, and it is always one.', 'I know exactly where it should stand. I walk around it already.', 'Everybody says we need one. Nobody says when.']
  };
  var ASK = ['{p} stood up by the fire and said what had been going around in {her} head since that dream: {work}.', '{p} had drawn it in the ashes with a stick, and now turned the stick toward the others: {work}.', '{p} asked for {work}. It came out louder than planned.', '{p} had counted the steps three times, and now said it in front of everybody: {work}.', 'Whoever sat next to {p} had known about it for weeks. Now everybody does: {p} wants {work}.', '\u201cIt does not have to be today,\u201d said {p}, and then talked about {work} until the fire was low.', '{p} had practiced the sentence all day and then said another one, but everybody understood: {work}.', '{p} put something made of bark and mud on the ground in front of the others: {work}. One side of it fell over.'],
    AGAIN = ['{p} stood up again. It was still {work}.', 'Everybody knew what {p} was going to say, and {p} said it: {work}.', '{p} had waited, and asked again for {work}, a little more quietly than the last time.', 'It was the same wish as before, with a better drawing: {work}.', '{p} asked for {work} again. This time {she} had brought somebody along to nod.'];
  var YES = {
    none: ['Nobody decides anything here yet, so they all looked at each other. Then somebody went to get a basket.', 'There was nobody to ask but the others, and the others said: why not.', 'It was quiet for a moment. Then everybody knew how to do it better, and that was a yes.'],
    elders: ['The elders talked until the fire was low, and then one of them asked where it should begin.', 'The oldest said that they had seen sillier things turn out well.', 'The elders nodded, one after the other, the last one with closed eyes.'],
    circle: ['They sat in the circle until the moon was up, and then nobody had anything left to say against it.', 'It went around the circle twice, and the second time it came back bigger.', 'Nobody in the circle said no, and one of them said it very slowly.'],
    leader: ['{h} listened with folded arms, and then unfolded them.', '{h} asked one thing: who is going to carry all that? Half of {town} raised a hand.', '{h} said yes before {p} had finished.'],
    strong: ['{h} thought about it for as long as it takes to put on a boot. It will be done.', '{h} said that this would have been an order anyway.', '{h} looked at {p} for a while and said that it had better be a big one.'],
    keepers: ['They waited for a sign. A bird sat down on {p}\u2019s shoulder, and nobody could think of a clearer one.', 'They asked the sky, and it did not rain. That was enough.', 'The keepers closed their eyes, and when they opened them again they were smiling.'],
    crafts: ['The trades counted hands: {x} for it, {y} against. Somebody was already sharpening something.', '{x} hands for it, {y} against, and a long argument about the right kind of cord.', 'The trades said yes, {x} to {y}, and then all of them wanted to hold the plan.'],
    council: ['The council counted hands: {x} for it, {y} against.', '{x} hands went up in the council, {y} stayed down, and one of those had only fallen asleep.', 'The council said yes, {x} to {y}, on the condition that nobody asks for a second one.'],
    votes: ['They put pebbles into two jars: {x} for it, {y} against.', '{x} pebbles for it, {y} against. {p} counted along without moving {her} lips.', '{town} voted: {x} for it, {y} against. The {y} have promised to help anyway.'],
    self: ['It did not take long to decide, because {p} is the one who decides.', '{p} looked around for somebody to ask, and remembered.', 'Nobody contradicted. When {p} says something in that voice, it is already decided.']
  };
  var NO = {
    none: ['The others looked at their hands, which were full.', 'Somebody laughed, and it was not {p}.', 'They said: when there are more of us. It sounded like never.'],
    elders: ['The elders looked into the fire for a long time. That is how elders say no.', 'The oldest told a story in answer. Nobody was sure what it meant, but it did not end with {work}.', 'The elders said that people had lived well without it. {p} said that people had also lived well without fire.'],
    circle: ['{y} of them could not live with it, so they left it as it was.', 'It went once around the circle and came back smaller.', 'They sat there until it was late, and then they were simply sitting there.'],
    leader: ['{h} listened to the end and said: not now.', '{h} asked what it was good for. {p} was still answering when everybody had gone home.', '{h} put a hand on {p}\u2019s shoulder, and that was a no.'],
    strong: ['{h} asked whether anybody else wanted to waste an evening. Nobody did.', '{h} said no without looking up from the soup.', '{h} laughed. Then the others laughed as well.'],
    keepers: ['They waited for a sign, and nothing happened at all.', 'They asked the sky, and it began to hail.', 'The keepers said that the sky had said nothing. {p} said that this was not a no. It was, though.'],
    crafts: ['The trades counted hands: {x} for it, {y} against. There is too much on every bench already.', '{x} for it, {y} against. Somebody said it could not be done, and {p} has not forgotten who.', 'The trades said no, {y} to {x}, and then spent an hour on how one could have done it.'],
    council: ['The council counted hands: {x} for it, {y} against.', '{x} hands for it, {y} against. The council went on to the matter of the goats.', 'The council said no, {y} to {x}, and thanked {p} for the drawing.'],
    votes: ['They put pebbles into two jars: {x} for it, {y} against.', '{x} pebbles for it, {y} against. {p} took one of them home.', '{town} voted, and said no: {y} to {x}.'],
    self: ['{p} thought about it for one more night, and did not like the answer.']
  };
  var LATER = ['Not before the stores are full, they said, and nobody could say when that would be.', 'Everybody liked it and nobody had time. They will talk about it again.', 'They agreed that it was a very good idea for next year.', 'It is not a no, they said. {p} has heard that before.', 'Somebody asked who was going to carry all that, and then it was late.', 'They said that they would think about it. Some of them really did.'];
  var BEGUN = ['{p} set down the first {bit} for {the}. It looked very small.', 'They have begun with {work} in {town}. {p} had been standing there since before it was light.', 'The first {bit} for {the} is in its place. {p} walked around it twice.', 'In {town} there is a string between two sticks now, and beside it lies the first {bit}. That is how {the} begin{s}.'];
  var BIT = { wall: ['post', 'stone'], square: ['stone', 'stone'], avenue: ['tree', 'tree'], orchard: ['tree', 'tree'], garden: ['flower', 'flower'], lamps: ['post', 'post'], tower: ['beam', 'stone'], monument: ['stone', 'stone'], statue: ['log', 'block of stone'], hall: ['beam', 'brick'], steps: ['stone', 'stone'], road: ['stone', 'stone'], fountain: ['stone', 'stone'], more: ['stone', 'stone'] };
  /* When it was not a wish, but the word of somebody very large. */
  var OBEYS = ['{p} was up before it was light and did not ask whether it was possible. Somebody had said so, so there will be {work}.', '“It was said to me,” said {p}, and that was all there was to say about it. There will be {work}.', '{p} told everybody at breakfast what the voice had said: {work}. Nobody asked what it was for.', '{p} looked up for a long time this morning, and nodded. There will be {work}.'];
  var HEEDS = ['Looked up after the last stone, in case somebody was watching {the}.', 'Is not tired. Somebody said that there should be a {noun}, and it is nearly this long already.', 'Slept badly. What if it was meant to be higher.', 'Said good night to the sky, and waited a little for an answer.', 'Has never been asked for anything before. It is a good feeling, and it weighs something.'];
  var BEGAN = ['{p} set down the first {bit} for {the}, looked up at the sky and waited for a moment. Then {she} fetched the second one.', 'The first {bit} for {the} is in its place. {p} asked the sky whether it was all right like that, and took the silence for a yes.', '{p} has begun with {the}, because the voice said so. It looks small, and {she} talks to it.'];
  var HALF = ['{The} in {town} {is} half done. From one side {it} look{s} finished, and most people walk around on that side.', 'Half of {the} {is} there. {p} only ever talks about the other half.', '{n} pieces of {the} are in their place, and as many are missing. Nobody asks anymore whether, only when.', 'People in {town} have begun to say \u201cby {the}\u201d when they tell somebody the way. {it} {is} only half there.'];
  var DONE = {
    wall: ['The wall around {town} is closed. That night people went out to look at it from the inside.', 'There is a wall around {town} now, with a gate wherever a path wants to go out. The boars have already been to look at it.', 'The last gap in the wall of {town} is gone. Somebody small ran along it all the way around and came back out of breath.'],
    square: ['{town} has a square. The first thing that happened on it was a dance, and the second was an argument about sweeping.', 'The stones in the middle of {town} are laid. Everybody is a little taller when they stand on them.', 'The square in {town} is finished, and people who have nothing to do now do it there.'],
    avenue: ['The last tree is in the ground. {town} has an avenue, up to the knees so far.', 'Two rows of young trees lead out of {town}. In ten years they will meet at the top.', 'The avenue of {town} is planted. It is mostly sticks, and everybody says how beautiful it is.'],
    orchard: ['{town} has an orchard. The first fruit went to whoever had carried the most water.', 'The trees stand in rows, and somebody has already hung a swing on one that cannot hold it yet.', 'The orchard of {town} is planted, and the children have been told to wait. They are waiting very close to it.'],
    garden: ['There is a flower garden in {town} now. It is good for nothing, and nobody walks past it.', 'The beds are full. {p} sat down between them and did not say anything for a long time.', 'Something is in bloom in {town} that nobody can eat, burn or wear. There are more people around it than around the soup.'],
    lamps: ['Tonight all the lights along the paths of {town} were lit for the first time. People went for walks to places where they had no business.', 'From the hill {town} looks like a string of beads at night.', 'The way home has lights now. Two people stood under the last one until it burned down, and then said good night.'],
    tower: ['The tower in {town} is finished. {p} was the first one up, and came down very quiet.', 'From the top of the tower one can see three days of weather at once. Everybody has been up there, and two had to be helped down.', '{town} has a tower. On its first day it was used to find a goat.'],
    monument: ['The monument in {town} has got its last stone. Nobody can say exactly what it is for, and nobody would want to be without it.', 'It took years, and now it stands. The children already believe that it has always been there.', 'The last stone is on the monument. {p} put a hand on it, and then everybody else did, one after the other.'],
    statue: ['The statue is finished. {q} looked at it for a long time and said that the ears are right.', 'It stands in {town} now, and it is a good likeness if one squints.', '{p} brushed the last dust off {the} and said good evening to it, out of habit.'],
    hall: ['The great hall of {town} has a roof from one end to the other. On the first evening it was so loud that nobody noticed the rain.', 'All of {town} fits under one roof now. There is even room for whoever comes late.', 'The hall is finished. They ate there, sang there, and in the morning found four people still asleep under the table.'],
    steps: ['There are steps down to the water in {town}. By evening there was a wet child on every one of them.', 'The last step lies just under the water. {p} sat down on it with both shoes on.', 'One can go into the water in {town} like a grown person now. Hardly anybody does.'],
    road: ['{The} is finished. {p} walked it from one end to the other, and then back, because it was so easy.', 'The last stone of {the} lies in its place. The old path beside it is already growing over.', 'Nobody has to look at their feet anymore on the way. {The} is done.'],
    fountain: ['The water jumped. Everybody in {town} said the same word at once, and it was not a word.', '{town} has a fountain. The birds had found it before the last stone was in.', 'There is water in the middle of {town} now, and somebody is always standing there with a cup that is not empty yet.'],
    more: ['{p} had dreamed of it, and now it stands there: {work}.', 'It took a while, and then it was simply there: {work}. {p} has been back to look at it every evening.', '{work} stands in {town} now. {p} knows every nail in it by name.']
  };
  var LAST = ['{old} began it. {p} laid the last stone.', 'It was {old} who had dreamed of it. {p} finished it, and said so to everybody who came to look.', '{old} never saw it finished. {p} did, and stood there for both of them.'];
  var ALONE = ['They said no to {p}. Since then there is a small light out there at night, and in the morning one {bit} more than the evening before.', '{p} did not say another word about {the}. {p} simply began, alone, when the others had gone to bed.', 'Somebody is working on {the} at night. Everybody knows who it is, and nobody has said anything yet.'];
  var JOINED = ['One morning three others were standing there with tools. Nobody mentioned that they had said no. {The} belong{s} to all of {town} now.', '{q} could not sleep, went out, and held the other end. After that there was no stopping it: {the} {is} everybody\u2019s now.', 'It is hard to say no to something that is already standing there. {town} is helping {p} with {the}.'];
  var HEIR = ['{old} began {work} and did not see it finished. {p} has picked up the tools.', 'The tools of {old} lay beside {the} for some days. Then {p} came and went on where {old} had stopped.', '{p} goes on with {the} now. Whenever something is difficult, {p} asks what {old} would have said.'], KEEPS = ['{old} is gone. {p} has not forgotten what {old} always talked about: {work}.', '{p} dreamed of {work} last night. It had been the dream of {old}.', 'Somebody ought to do it after all, said {p}, and everybody knew what was meant: {work}. {old} had never stopped talking about it.'];
  var ENDS = {
    faded: ['{p} used to talk about {work}. It has been a long time since the last time.', 'Somebody asked {p} what had become of {the}. {p} had to think about what was meant.', '{work} {was} a good dream. {p} has others now.'],
    refused: ['{p} has let it go. There will be no {noun} in {town}, or not this one.', 'They have said no often enough. {p} rolled up the string and put it back in the box.', '{p} said that it does not matter, and nobody believed it. There will be no {noun}.'],
    room: ['{p} has looked everywhere in {town} for a place for {the}. There is always already something there.', 'There is no room for {work} in {town}. {p} walked around with a stick for days and drew nothing.', '{p} would have liked to build {work}. The land would not.'],
    gone: ['{p} took {work} along. Nobody else had ever quite seen it.', 'With {p}, a wish went out of {town}: {work}. Somebody found the string and the sticks and did not know what they were for.', '{p} had always meant to build {work}. It never came to that.'],
    stopped: ['Nobody has worked on {the} for years. It ends in the middle, as if it had thought of something.', '{The} of {town} was never finished. The children think that it was meant to be like that.', 'They have stopped building {the}. What is there will stay there, and be good for sitting on.'],
    shy: ['{p} never told anybody about {work}. One can see it in the way {she} looks at that place.', '{p} had the sentence ready for months. Then the moment was over, and with it {work}.', 'There is a drawing of {work} under the bed of {p}. Nobody has ever been shown it.'],
    never: ['{p} waited for years for somebody to find out how one makes such a thing. Nobody did.', 'What {p} dreamed of has no name yet. Perhaps it will have one some day.', '{work}, that was the wish. The time for it has not come, and {p} has stopped looking out for it.']
  };
  var GAPS = ['Somebody in {town} has walked all the way around the wall, and came in again without using a gate. They are going to close it.', 'A goose walked into {town} today, right through the wall, or rather through where there is none. They are filling in what is missing.', 'There is a wall around {town}, except where there is not. They have begun to count the gaps.'];
  var OUTGROWN = ['{town} has grown right through its wall. They are going to build a wider one.', 'There are houses outside the wall of {town} now, and whoever lives in them has asked a question. The wall will be moved.', 'The wall of {town} has become too small, like a shirt. They are measuring for a new one.'], RENEWED = ['The posts have gone soft at the feet. {town} is putting up its wall again, in stone this time.', 'Somebody leaned against the wall of {town}, and it leaned back. They are going to build it in stone.', 'Wood has had its turn. The wall of {town} will be made of stone from now on, one piece after the other.'], STURDIER = ['A goat has eaten a piece of the wall of {town}. The next one will be made of something else.', 'The wall of {town} has begun to put out leaves. It was a good wall for people who had nothing. Now they know better ones.', 'One can look through the wall of {town}, and walk through it with some patience. They are putting up a real one in its place.'], SAFE = ['The new wall of {town} is closed, and the old one has begun to come down inside it.', '{town} fits inside its wall again.', 'The wall of {town} is whole again, and this time it will last.'];
  /* They wished for something that needs water, and there is none that would do. It becomes the nearest thing. */
  var DRY = ['There is no place for {odd} anywhere around {town}. {p} lay awake until it had turned into {work}.', '{p} went out before breakfast to find a place for {odd}, and came back with wet shoes and another idea: {work}.', 'For {odd} you need the right kind of water, and {town} does not have it. {p} thinks {work} come{s} closest.'];
  var FLATLAND = ['{p} looked all around {town} for a mountain. There is none. {p} thinks {work} comes closest.', 'For a {odd} one needs something to go through. The land around {town} is flat and has nothing against anybody walking on it. So it will be {work}.', '{p} wanted to dig a {odd} and found nothing that stood in the way. {work} then.'];
  var ODD = ['Nobody here knows what a {odd} is, {p} least of all. But it was big and it stood there, so: {work}.', '{p} says it was a {odd}. Nobody could say what that might be. {p} thinks {work} come{s} closest.', 'It was supposed to be a {odd}. After three attempts to explain it, {p} settled for {work}.'];

  /* ================================================================ a wish */
  var OVER = { done: 1, 'given up': 1 };
  function all() { return G.S.works || (G.S.works = []); }
  function work(id) { return G.byId(all(), id); }
  G.worksOf = function (t) { return all().filter(function (w) { return w.town === t.id; }); };
  /* What somebody wants to build, or goes on building for somebody else: the one that has come furthest. */
  G.workOf = function (p) { var o = { building: 3, agreed: 2, 'talked about': 1, wish: 0 }; return all().filter(function (w) { return !OVER[w.state] && (w.heir || w.by) === p.id; }).sort(function (a, b) { return o[b.state] - o[a.state]; })[0] || null; };
  function leader(w) { return person(w.heir || w.by); }
  function words(w, more) {
    var t = G.byId(G.S.towns, w.town), p = leader(w) || G.person(w.heir || w.by) || { name: w.byName }, l = the(w), h = t && t.rule && person(t.rule.head);
    return Object.assign({ p: p.name, she: she(p), her: her(p), work: w.name, the: l, The: G.cap(l), noun: w.k === 'more' ? lower(G.nameOf(w.what || 'house')).replace(/^the /, '') : WORK[w.k].noun, town: t ? low(t.name) : 'the town', h: h ? h.name : 'Somebody', old: w.byName, odd: w.odd || '', bit: w.m === 'b' ? 'branch' : BIT[w.k][w.m === 'w' ? 0 : 1], n: count(w.parts.length >> 1), q: 'Somebody', it: many(w) ? 'they' : 'it', is: many(w) ? 'are' : 'is', was: many(w) ? 'were' : 'was', s: many(w) ? '' : 's' }, more);
  }
  function tell(w, list, more, big) { var s = words(w, more), p = leader(w), text = fill(Array.isArray(list) ? G.pick(list) : list, s).trim(); G.log('work', text, { who: p ? [p.id] : [], what: icon(w), big: !!big }); return text; }
  /* The picture that stands for a work in lists. */
  function icon(w) { return digs(w) ? (w.k === 'pass' ? 'pass_cut' : 'portal_s') : w.k === 'more' ? w.what : ({ wall: 'wall_' + (w.m || 'w') + '4', square: 'pave_22', avenue: 'sapling', orchard: 'sapling', garden: 'flowerbed', lamps: w.m === 's' ? 'lamp_post' : 'torch_post', tower: 'tower_' + (w.m || 'w'), monument: 'monument', statue: 'figure_' + (w.m || 'w'), hall: 'hall_' + (w.m || 'w'), steps: 'steps', road: 'milestone', fountain: w.m === 'w' ? 'basin' : 'fountain' })[w.k]; }
  function say(w, what) { G.emit('work', { work: w, what: what }); }

  /* How well a work suits somebody, -1..1: what they hold to be right, and what they are like. */
  function suits(p, k) { var q = WORK[k], s = G.like(G.idealsOf(p), q.it) * 0.6; q.like.forEach(function (t) { s += ((p.trait[t] === undefined ? 0.5 : p.trait[t]) - 0.5) * 0.7; }); return G.clamp(s, -1, 1); }
  var SPOTS = { water: ' by the water', middle: '', edge: ' at the edge of the town', path: '', tree: ' by the old tree', home: '' }, LANDS = { 4: ' on the hill', 2: ' by the woods', 1: ' in the meadow', 0: '' };
  function christen(w) {
    var a = WORK[w.k].a, q = w.where, at = !q ? '' : q.k === 'by' ? (q.b === 'home' ? ' by the houses' : ' next to ' + (q.b === 'stock' ? 'the stores' : G.the(q.b))) : q.k === 'land' ? LANDS[q.g] || '' : SPOTS[q.k] || '', it;
    if (w.k === 'more') { it = w.what && G.item(w.what); a = !it ? 'something' : !known(w.what) || !G.built(w.what).length ? G.an(w.what) : it.beds ? 'one more ' + lower(it.name) : 'another ' + lower(it.name).replace(/^the /, ''); }
    else if (w.k === 'statue') a = 'a statue of ' + (w.who ? w.who.name : w.beast ? 'a ' + w.beast : w.voice ? 'whoever speaks at night' : 'somebody nobody has met');
    else if (digs(w) && w.to && w.to.town) a += ' to ' + w.to.name;
    else if (w.k === 'road') { a = 'a road to ' + (w.to ? w.to.name : 'the water'); at = ''; }
    else if (w.k === 'monument' && w.word === 'memorial') a = 'a monument for those who are gone'; else if (w.k === 'wall' || w.k === 'steps') at = '';
    if (w.big > 0) a = a.replace(/^a (tall |great |stone )?/, function (m) { return 'a ' + (/tall/.test(m) ? 'very tall ' : 'great '); }).replace(/^an /, 'a great '); else if (w.big < 0) a = a.replace(/^a (tall |great )?/, 'a small ').replace(/^an /, 'a small ');
    return a + at;
  }
  /* What they build if the note only said: something. */
  function favorite(p, big) { var l = big ? ['wall', 'tower', 'monument', 'hall'] : Object.keys(WORK).filter(function (k) { return k !== 'more' && k !== 'statue'; }); return l.filter(function (k) { return !had(k); }).map(function (k) { return [suits(p, k) + G.rnd() * 0.5 + (wayOf(k) ? 0.3 : 0), k]; }).sort(function (a, b) { return b[0] - a[0]; }).map(function (q) { return q[1]; })[0] || 'garden'; }
  function had(k) { var t = town().id; return all().filter(function (w) { return w.town === t && w.k === k && w.state !== 'given up'; }).length >= WORK[k].most; }
  /* "One more house": the best kind they can build now. And things nobody has built yet: the plain one before the fine one. */
  function whichOne(w) {
    var best = null, k, it, m, S = G.S;
    if (w.form) { for (k in S.known) if ((it = G.item(k)) && it.form === w.form) return k; m = G.FORMS && G.FORMS[w.form]; if (!m) return null; k = m.mats.filter(function (q) { return G.feasible(G.formItem(w.form, q)); })[0] || m.mats[0]; return G.formItem(w.form, k).id; }
    if (w.what === 'home') { [G.INV, S.custom].forEach(function (list) { for (k in list) if (list[k].beds && known(k) && (!best || list[k].rest > best.rest)) best = list[k]; }); return best ? best.id : 'leaf_bed'; }
    if (w.what === 'temple' && !known('temple')) return known('shrine') ? 'temple' : 'shrine'; if (w.what === 'canoe' && known('sailboat')) return 'sailboat';
    return G.INV[w.what] && G.INV[w.what].w ? w.what : null;
  }

  /* Called when a dream is over. seen: how the note was understood (G.readWish, or Claude). Gives the work, or null if there is nothing to build in it. */
  G._.wishFromDream = function (p, text, seen) {
    seen = seen || G.readWish(text, p); if (!seen || !p || G.age(p) < 6) return null;
    return inTown(G.townOf(p), function () {
      var S = G.S, t = town(), w = G.workOf(p), k = seen.k, o, n, q, sway = G._.sway ? G._.sway(p) : 0;
      if (seen.stop || seen.on) {                                              // "stop it", or "go on": about something they are at already
        w = w && (w.k === k || k === 'any' || !k) ? w : all().filter(function (q) { return q.town === t.id && !OVER[q.state] && q.k === k; })[0]; if (!w) return null;
        if (seen.stop) delete w.vow; else if (sway >= 0.5) w.vow = 1; w.want = G.clamp(w.want + (seen.stop ? -45 : 30), 0, 100); if (!seen.stop) w.ripe = Math.min(100, w.ripe + 25);
        G.note(p, 'dream', icon(w), seen.stop ? 'Woke up and was not so sure anymore about ' + w.name + '.' : 'Woke up and wanted to go on at once: ' + w.name + '.', '', null); return seen.stop ? null : w;
      }
      if (k === 'any') k = favorite(p, seen.big > 0);
      o = Object.assign({ id: 0, k: k, town: t.id, name: '', by: p.id, byName: p.name, text: String(text).slice(0, 140), since: S.tick, state: 'wish', want: 50, friends: [], refused: 0, parts: [], began: null, finished: null, note: '', ripe: 0, next: 0, hands: {}, big: seen.big || 0 }, pickOut(seen, ['what', 'form', 'where', 'who', 'beast', 'voice', 'to', 'odd', 'word']));
      if (digs(o)) { delete o.where; q = G.passFits(o); if (!q) { o.odd = WORK[k].noun; o.dry = 2; o.k = k = 'road'; o.big = 0; } else if (q !== k) { o.k = k = q; o.thick = 1; } }          // is there a mountain, and how thick?
      if (k === 'more') { o.what = whichOne(o); if (!o.what) return null; if (!G.item(o.what)) { S.custom[o.what] = G.formItem(o.form, /^o_([a-z]+)_/.exec(o.what)[1]); G.newKind(); }; }
      if (k === 'more' && G.item(o.what).on && !/^(palisade|watchtower|cannon)$/.test(o.what) && known(o.what) && !berthFor(o.what)) { o.odd = G.built(o.what).length ? 'another ' + lower(G.item(o.what).name) : G.an(o.what); o.dry = 1; o.k = k = 'steps'; if (!planFor(o).length) o.k = k = 'road'; delete o.what; delete o.where; }
      if (k === 'road' && !o.to) o.to = { place: { k: 'water' }, name: 'the water' };
      /* Somebody here has been thinking about the very same thing. */
      n = all().filter(function (q) { return q.town === t.id && !OVER[q.state] && q.k === k && q.what === o.what && (k !== 'road' || q.to.name === o.to.name) && (k !== 'statue' || (q.who || {}).id === (o.who || {}).id); })[0];
      if (n) {
        if ((n.heir || n.by) !== p.id && n.friends.indexOf(p.id) < 0) n.friends.push(p.id); n.want = Math.min(100, n.want + 14); n.ripe = Math.min(100, n.ripe + 15); if (sway >= 0.5 && !digs(n)) n.vow = 1; if (seen.big) n.big = n.parts.length ? n.big : seen.big;
        G.note(p, 'dream', icon(n), (n.heir || n.by) === p.id ? 'The same dream again: ' + n.name + '. It has grown.' : 'Woke up sure that ' + (leader(n) || { name: n.byName }).name + ' is right about ' + the(n) + '.', '', null); return n;
      }
      if (w && (w.state === 'wish' || w.state === 'talked about')) end(w, 'faded', true);                       // a new dream lies down on top of the old one
      o.id = G.id(); o.name = christen(o); o.want = Math.round(G.clamp(52 + sway * 30 + suits(p, k) * 34 + (p.need.joy - 60) * 0.1 + G.range(-9, 13), 22, 96)); all().push(o);
      if (G._.devoted && G._.devoted(p) && G.age(p) >= 12) { o.vow = 1; o.want = 100; } else o.ripe = Math.round(sway * 70);
      if (o.odd) G.note(p, 'dream', icon(o), fill(G.pick(o.dry === 2 ? FLATLAND : o.dry ? DRY : ODD), words(o)), '', null);
      say(o, 'wish'); return o;
    });
  };
  /* The end of a dream that was about building: js/50-sim.js asks before anything else is made of it. True if all has been said. it: an invention the note points to, or null. */
  G.wishDreamt = function (p, d, it) {
    var w = G._.wishFromDream(p, d.text, d.work); if (!w || it) return false;     // what nobody can build yet is still an idea to be had
    if (d.want) G.bother(p, d.want, 30); if (G.wonder) G.wonder(p, 'dream', 26); G.note(p, 'dream', 'ui_sleep', 'Dreamed of ' + d.saw + '. ' + G.cap(w.name) + (w.vow ? ', then. Today.' : ', then. One day.'), '', null);
    if (w.vow) { inTown(G.town(w.town), function () { vowed(w, town(), p); }); tell(w, OBEYS); G.emit('dream', { p: p }); return true; }
    G.log('note', p.name + ' dreamed of ' + d.saw + ', and woke with a wish: ' + w.name + '.', { who: [p.id] }); G.emit('dream', { p: p }); return true;
  };
  function pickOut(o, keys) { var r = {}; keys.forEach(function (k) { if (o[k]) r[k] = o[k]; }); return r; }
  /* What they see in their sleep. */
  G.wishSaw = function (p, seen) { var q = WORK[seen.k]; if (seen.odd && !q) return null; return seen.stop || seen.on ? 'an unfinished wall, and somebody waiting beside it' : seen.odd ? 'something called a ' + seen.odd + ', as big as a hill' : seen.k === 'statue' && seen.who ? seen.who.name + ', made of stone, and smiling a little' : q ? G.pick(q.sees) : 'something that was not there yet'; };

  /* ================================================================ from a wish to a decision
     Once a day, in every town. A year can have 365 lived days or eight, so everything here goes by the calendar. */
  function years(n) { return G.inYears(n); }
  /* Is there anything to spare for this? Food comes first. */
  function hard(t) {
    var n = 0, k, it, c = G.comfort(), pop = G.ownFolk().length; for (k in t.stock) { it = G.item(k); if (it && it.food) n += it.food * t.stock[k]; }
    return pop < 2 || c.food < 52 || n < pop * (G.date().season === 3 ? 34 : 46);
  }
  /* How much is being built already. A town can carry one great thing at a time, and something small beside it. */
  function load(t, but, big) { return all().filter(function (w) { return w !== but && w.town === t.id && !w.alone && (big === undefined || (WORK[w.k].heavy > 1) === big) && (w.state === 'building' || (w.state === 'agreed' && (!but || but.state !== 'agreed' || w.id < but.id))); }).length; }
  function room(t, w) { var n = grown().length; return WORK[w.k].heavy > 1 ? load(t, w, true) < 1 + Math.floor(n / 26) : load(t, w, false) < 1 + Math.floor(n / 12) && (n > 4 || !load(t, w)); }
  function grown() { return G.folk().filter(function (p) { return G.age(p) >= 16 && !p.guest; }); }

  /* Somebody very large has said so. Nobody is asked and nothing is put off: they look at the place, think of a way if they know none, and begin. */
  function vowed(w, t, p) {
    var q; w.note = ''; if (p.at) { w.note = 'away'; return; } if (G.age(p) < 12) { w.note = 'young'; return; } w.want = 100; w.ripe = 100;
    if (w.k === 'more' && !known(w.what)) { w.note = 'idea'; q = G.item(w.what); if (!p.dreamIdea && (q.era <= G.era().id + 1 || G.rare(0.35))) {          // what belongs to another age does not come any sooner
      p.dreamIdea = { id: w.what, want: q.want, until: G.S.tick + DAY * 30 }; } if (G.since(w.since) > 12) end(w, 'never'); return; }
    if (!means(w)) { w.note = 'knowledge'; if (G.since(w.since) > 14) { end(w, 'never'); return; } q = lacking(w.k).filter(function (x) { return G.INV[x]; })[0]; if (q && !p.dreamIdea) p.dreamIdea = { id: q, want: G.INV[q].want, until: G.S.tick + DAY * 30 }; return; }
    if (!w.spots) { lookAt(w, t); if (w.k === 'wall') around(w, t); }
    if (!w.spots.length) { w.note = 'room'; w.spots = null; w.tries = (w.tries || 0) + 1; if (w.tries > 20) end(w, 'room'); return; }
    if (!w.paced && G.S.tick - w.since < DAY * 3) { w.state = 'talked about'; return; }          // they go and look at the place first: G.workUrge
    w.state = 'agreed'; w.agreed = G.S.tick; w.next = 0; say(w, 'agreed'); agreed(w, t, p);
  }
  /* Where they walk when the land out there has not been seen yet. */
  function around(w, t) { var R = ring(t, w.big > 0), l = line(R), i, q; w.spots = []; for (i = 0; i < 4; i++) { q = l[Math.floor((i + 0.5) * l.length / 4)]; if (onMap(q.x, q.y)) w.spots.push([q.x, q.y]); } }
  function ripen(w, t, p) {
    if (w.vow) { vowed(w, t, p); return; }
    var d = G.today().passed, share = G.share() * (w.note === 'queue' ? 0.3 : w.note === 'idea' || w.note === 'knowledge' ? 0.5 : 1), way = wayOf(w.k), q, pop = G.ownFolk().length, bad = hard(t), it;          // whoever has to wait for others is patient
    w.note = ''; if (p.at) { w.note = 'away'; return; }
    w.want = G.clamp(w.want - 1.6 * share - (bad ? 2.5 * share : 0) + (p.need.joy > 70 ? 0.8 * share : 0), 0, 100);
    if (G.age(p) < 16) { w.note = 'young'; w.want = Math.max(w.want, 30); return; }
    if (w.want < 12) { end(w, 'faded'); return; }
    if (p.sick || (p.grief && p.grief > G.S.tick)) { w.note = 'low'; return; }
    /* It grows on them, faster on the curious and the stubborn, and slowly while there is hardly anything to eat. */
    w.ripe = Math.min(100, w.ripe + Math.min(38, d * (0.62 + p.trait.curious * 0.5 + p.trait.hardy * 0.45 + (w.want - 50) / 110) * 1.25) * (bad ? 0.4 : 1));
    if (w.ripe > 18 && !w.spots) lookAt(w, t);
    if (w.ripe > 62 && w.state === 'wish') w.state = 'talked about';
    if (w.ripe < 100 || G.S.tick - w.since < DAY * 1.5 || G.cal() < w.next) { if (bad) w.note = 'hard'; return; }
    /* Now it has to come out. The quiet ones never find the moment. */
    if (!w.dared) { w.dared = 1; if (!w.friends.length && G.chance(G.clamp(0.36 - p.trait.hardy * 0.28 - p.trait.curious * 0.16 - (w.want - 50) / 180, 0.02, 0.3))) { end(w, 'shy'); return; } }
    if (w.k === 'more' && !known(w.what)) { waitFor(w, t, p); return; }
    if (!way) { w.note = 'knowledge'; if (G.since(w.since) > 14) end(w, 'never'); else if (G.rare(0.25) && !p.dreamIdea) { q = lacking(w.k)[0]; if (q && G.INV[q]) p.dreamIdea = { id: q, want: G.INV[q].want, until: G.S.tick + DAY * 6 }; } return; }
    if (pop < WORK[w.k].from) { w.note = 'few'; return; }
    if (bad) { w.note = 'hard'; return; } if (!room(t, w)) { w.note = 'queue'; w.next = years(0.1); return; }
    if (digs(w) && (!w.spots || !w.spots.length)) { w.note = 'thick'; w.spots = null; w.next = years(0.5); if (G.since(w.since) > 14) end(w, 'never'); return; }
    if (!w.spots || !w.spots.length) { w.note = 'room'; w.spots = null; w.tries = (w.tries || 0) + 1; w.next = years(0.3); if (w.tries > 3) end(w, 'room'); return; }
    if (!t.rule || !w.asked) { q = !w.asked && G.callMeeting ? G.callMeeting(t, { kind: 'speech', how: 'sit', by: p.id, label: 'Asking for ' + the(w), at: C.DUSK - 34, to: C.DUSK + 22 }) : null; w.asked = 1; if (q) { w.note = 'tonight'; return; } }
    w.asked = 0; decide(w, t, p);
  }
  /* Something they cannot build because nobody has thought of it yet: the dream goes on pushing. */
  function waitFor(w, t, p) {
    var it = G.item(w.what); w.note = 'idea'; if (G.S.projects.some(function (q) { return q.what === w.what; })) return;
    if (G.since(w.since) > 12) { end(w, 'never'); return; } if (G.age(p) >= 12 && !p.dreamIdea && G.rare(0.35)) p.dreamIdea = { id: w.what, want: it.want, until: G.S.tick + DAY * 6 };
  }
  /* The places they walk to when they pace it out: corners of the wall, both ends of a road, the middle of anything else. */
  function lookAt(w, t) {
    var l, n; if (w.k === 'more') { l = placeOf(w); if (G.item(w.what).on) l = berthFor(w.what) || l; w.spots = [[l.x, l.y]]; return; }
    l = planFor(w); if (digs(w)) l = l.slice(0, 1); n = l.length; w.spots = []; if (!n) return;
    if (w.k === 'wall') l = l.filter(function (q) { return /^(post|gate)/.test(q.k); }); n = Math.min(4, l.length);
    for (var i = 0; i < n; i++) { var q = l[Math.floor(i * l.length / n)]; w.spots.push([q.x, q.y]); }
  }

  /* What somebody thinks of it, about -0.5..0.5, above 0 for it. */
  function thinks(v, w, p) {
    var q = WORK[w.k], s = G.standsBehind ? G.standsBehind(v, { it: q.it, want: q.want === 'safe' ? null : q.want, irk: null, by: p }) - 0.5 : suits(v, w.k) * 0.4;
    return s + suits(v, w.k) * 0.12 + (w.friends.indexOf(v.id) >= 0 ? 0.3 : 0) + w.refused * 0.06 + (w.later || 0) * 0.08 + (w.k === 'wall' ? wallNeed() : 0) + (w.k === 'more' ? 0.2 : 0) - (v.need.food < 40 ? 0.2 : 0);
  }
  function wallNeed() { var t = town(); return (G.threatened && G.S.wars && G.threatened(t) ? 0.35 : 0) + (G.feudIn && G.feudIn(t) ? 0.05 : 0); }
  function decide(w, t, p) {
    var r = t.rule, kind = r ? r.kind : 'none', all = K.adults(t), h = r && person(r.head), who, x = 0, y = 0, ok, line, s, more, self = !!(r && h === p && K.ALONE[kind]);
    function hand(v) { return v === p || thinks(v, w, p) + WORK[w.k].ease + G.range(-0.15, 0.15) > 0; }
    who = kind === 'none' || kind === 'votes' || kind === 'circle' ? all : K.ALONE[kind] && kind !== 'keepers' ? [h] : r.seats.map(person); who = who.filter(function (v) { return v && v.town === t.id; }); if (!who.length) who = K.trusted(t).slice(0, 3);
    who.forEach(function (v) { if (hand(v)) x++; else y++; });
    ok = self || (kind === 'elders' || kind === 'keepers' ? y <= who.length / 3 : kind === 'circle' ? y <= who.length * 0.26 : kind === 'none' ? x >= y : x > y); w.votes = [x, y];
    more = { x: x, y: y, h: h ? h.name : 'Somebody' }; line = G.pick(w.refused || w.later ? AGAIN : ASK) + ' ';
    if (!ok && (x >= y || G.chance(0.22))) { w.next = years(G.range(0.2, 0.5)); w.want += 4; w.ripe = 100; w.note = 'later'; w.later = (w.later || 0) + 1; tell(w, line + G.pick(LATER), more); say(w, 'refused'); G.note(p, 'feeling', icon(w), 'Asked for ' + w.name + '. Not a no. Not a yes either.', '', null); return; }
    s = (ok ? YES : NO)[self ? 'self' : kind === 'house' ? 'leader' : kind] || (ok ? YES : NO).leader; s = s.filter(function (q) { return !(/\{y\}/.test(q) && y < 2) && !(/\{x\}/.test(q) && x < 1); }); if (!ok && kind === 'circle' && y === 1) s = NO.circle.slice(1);
    if (!s.length) s = ok ? ['Every single hand went up. {p} turned around to see who else was meant.', 'Nobody was against it. That does not happen often in {town}.', 'All of them were for it, and two of them had been for it before {p} was.'] : ['Not one hand went up. It was very quiet.', 'Nobody was for it, except {p}.', 'One after the other they shook their heads, and none of them looked at {p}.'];
    more.y = kind === 'circle' ? G.cap(count(y)) : y; line += G.pick(s);
    if (ok) {
      w.state = 'agreed'; w.agreed = G.S.tick; w.next = years(G.range(0.01, 0.09)); w.want = Math.min(100, w.want + 12); tell(w, line, more, WORK[w.k].from > 3 || w.k === 'statue');
      all.forEach(function (v) { if (v !== p && w.friends.indexOf(v.id) < 0 && w.friends.length < 8 && thinks(v, w, p) > 0.12) w.friends.push(v.id); }); p.need.joy = Math.min(100, p.need.joy + 26); G.note(p, 'feeling', icon(w), 'They said yes to ' + the(w) + '. ' + G.cap(she(p)) + ' could not sleep.', '', null); say(w, 'agreed'); return;
    }
    w.refused++; w.want = Math.max(0, w.want - 9); w.note = 'refused'; tell(w, line, more); p.need.joy = Math.max(6, p.need.joy - 14); say(w, 'refused');
    /* Try again in a year, begin alone when the others are asleep, or let it go. */
    s = p.trait.hardy * 0.5 + p.trait.curious * 0.25 + w.want / 190; if (!G.chance(s + (w.refused > 1 ? 0 : 0.35))) { end(w, 'refused'); return; }
    if (G.chance((s - 0.42) * 1.5) && ALONEABLE[w.k]) { w.alone = 1; w.state = 'agreed'; w.next = years(G.range(0.04, 0.12)); G.note(p, 'feeling', icon(w), 'They said no. Nobody has ever been told no by the night.', '', null); return; }
    w.next = years(G.range(0.6, 1.1)); w.ripe = 100; G.note(p, 'feeling', icon(w), 'They said no to ' + the(w) + '. Will ask again when the year is around.', '', null);
  }
  var ALONEABLE = { wall: 1, square: 1, avenue: 1, orchard: 1, garden: 1, lamps: 1, tower: 1, monument: 1, statue: 1, steps: 1, road: 1, fountain: 1 };

  /* ================================================================ building it, piece by piece */
  function projectsOf(w) { return G.S.projects.filter(function (q) { return q.work === w.id; }); }
  function left(w) { return w.parts.filter(function (q) { return q.done < 1; }); }
  function agreed(w, t, p) {
    var way = means(w), d = G.date(); w.note = ''; if (G.cal() < w.next) return;
    if (hard(t) && !w.vow) { w.note = 'hard'; return; } if (d.season === 3 && !w.vow && w.k !== 'more' && w.k !== 'statue') { w.note = 'winter'; return; }
    if (!w.alone && !w.vow && !room(t, w)) { w.note = 'queue'; return; }
    if (w.k !== 'more' && !way) { w.note = 'knowledge'; return; }
    w.m = way.m; w.parts = w.k === 'more' ? [{ k: w.what, x: null, y: null, w: G.item(w.what).w, h: G.item(w.what).h, done: 0, build: null }] : planFor(w); delete w.spots;
    if (w.k === 'more' && G.item(w.what).on && !/^(palisade|watchtower|cannon)$/.test(w.what)) { d = berthFor(w.what); if (d) { w.parts[0].x = d.x; w.parts[0].y = d.y; } else w.parts = []; }
    if (!w.parts.length) { w.note = 'room'; w.tries = (w.tries || 0) + 1; w.next = years(0.3); if (w.tries > 3) end(w, 'room'); return; }
    w.state = 'building'; w.began = G.S.tick; w.moved = G.S.tick; w.next = 0; if (w.alone) tell(w, ALONE);       // everything else is told when the first piece stands
    building(w, t, p);
  }
  function building(w, t, p) {
    var S = G.S, list = projectsOf(w), bad = hard(t), danger = w.k === 'wall' ? wallNeed() : 0, u, sum = 0; w.note = '';
    list.forEach(function (q) { var b = build(q.site), k; for (k in q.have) sum += q.have[k]; if (b) sum += 1 + Math.floor((b.done || 0) * 9); }); if (sum !== w.sum) { w.sum = sum; w.moved = S.tick; }          // every stone counts, also at night
    if (!w.alone && bad && !danger && !w.vow) { w.note = 'hard'; list.forEach(function (q) { q.rest = true; }); return; }
    if (S.tick - Math.max(w.moved || 0, w.began) > DAY * 9 && G.since(Math.max(w.moved || 0, w.began)) > 3.5) { end(w, 'stopped'); return; }
    u = urgency(w); list.forEach(function (q) { delete q.rest; q.u = Math.round(u * 10) / 10; q.by = p.id; if (w.vow) q.vow = 1; else delete q.vow; if (w.alone) q.lone = p.id; else delete q.lone; });
    if (!left(w).length && !list.length) { finish(w, t, p); return; }
    if (G.cal() < w.next) { if (!list.length && WORK[w.k].slow) w.note = 'year'; return; }
    if (digs(w)) { if (w.sum !== undefined && !w.told) w.told = w.half = 1; G.digDaily(w, t, p); }       // js/25-passes.js: the digging itself is not done piece by piece like the rest
    if (PLANTS[w.k] && G.date().season % 2) { w.note = 'season'; return; }                 // trees and flowers go into the ground in spring and autumn
    more(w, p); if (!left(w).length && !projectsOf(w).length) finish(w, t, p);
  }
  /* The next pieces, as many at a time as there are hands for. */
  function more(w, p) {
    var pop = grown().length, danger = w.k === 'wall' && wallNeed() > 0, n = (w.alone ? 1 : Math.min(4, 2 + Math.floor(pop / 9) + (danger ? 1 : 0))) - projectsOf(w).length, q; if (PLANTS[w.k] && G.date().season % 2) return;
    while (n-- > 0 && (q = nextPiece(w))) begin(w, q, p, urgency(w)); G.S.projects.sort(function (a, b) { return (a.work ? 1 : 0) - (b.work ? 1 : 0); });
  }
  /* Last in line, but not forgotten. Whoever is afraid builds faster. */
  function urgency(w) { return (w.vow ? 46 : 28) + (w.want - 50) * 0.06 + Math.min(4, w.friends.length * 0.5) + (w.k === 'wall' ? wallNeed() * 34 : 0); }
  var PLANTS = { avenue: 1, orchard: 1, garden: 1 };
  function begin(w, q, p, u) {
    var S = G.S, pr = { id: G.id(), what: q.k, by: p.id, first: false, since: S.tick, moved: S.tick, have: {}, stage: 'gather', site: null, spark: '', why: p.name + ' dreamed of ' + w.name + '.', toward: null, work: w.id, part: w.parts.indexOf(q), u: Math.round(u * 10) / 10 };
    if (w.heir) pr.why = w.byName + ' began ' + the(w) + ', and ' + p.name + ' goes on with it.'; if (w.alone) pr.lone = p.id; if (w.vow) pr.vow = 1; S.projects.push(pr);
  }
  /* The next piece that is not being worked on and that can still stand where it was meant to. */
  function nextPiece(w) {
    var open = projectsOf(w).map(function (q) { return q.part; }), map = footprints(), i, q, top = null, score, s;
    for (i = 0; i < w.parts.length; i++) { q = w.parts[i]; if (q.done >= 1 || q.k === 'dig' || open.indexOf(i) >= 0) continue; s = i + (q.floors ? (q.floor || 0) * 2.5 : 0); if (top === null || s < score) { top = q; score = s; } }
    if (!top || w.k === 'more' || digs(w)) return top;
    if (top.build || top.old) return top;                                      // it goes on growing, or takes the place of an old piece
    if (w.after) return top;
    if (!stands(top, map)) { drop(w, top); return nextPiece(w); }
    return top;
  }
  function drop(w, q) { var i = w.parts.indexOf(q); w.parts.splice(i, 1); projectsOf(w).forEach(function (pr) { if (pr.part > i) pr.part--; }); }
  /* Is the place still free, and could everybody still get everywhere? A wall that would lock somebody in, or out, becomes a gate. */
  function stands(q, map) {
    var it = PART[q.k], cut; if (it.flat !== undefined && it.w > 1 && /^steps/.test(q.k)) return free(q, map); if (!open(q, map, it.wall || it.gate)) return false;
    if (it.flat !== undefined || it.thin) return true;
    cut = G.cutsOff ? G.cutsOff(q.x, q.y, q.w, q.h) : 0; if (cut <= 4) return true; if (!it.wall || /^post/.test(q.k)) return false;
    q.k = q.k.replace(/^wall_(.)\d$/, 'gate_$1'); q.s = q.w > q.h ? 'n' : 'e'; return true;
  }
  function free(q, map) { for (var y = q.y; y < q.y + q.h; y++) for (var x = q.x; x < q.x + q.w; x++) if (map[x + ',' + y]) return false; return true; }

  /* What js/40-mind.js asks while it goes over the jobs. */
  G.workSpare = function (id, pr) { return pr && pr.lone ? 0 : pr && pr.vow ? (id === 'stick' ? 3 : 0) : id === 'stick' ? 7 : G.RAW[id] && G.RAW[id].food ? 6 : 2; };          // what stays in the stores for everything else
  /* Marking out: for a piece the place is known. Gives an act, null if it cannot be done now, or undefined for "one more of something", which finds its own place. */
  G.workStart = function (p, pr, j) {
    var w = work(pr.work), q = w && w.parts[pr.part], map, s, b; if (!q) return null;
    if (w.k === 'more' && q.x !== null && !q.site && G.item(q.k).on) s = q;
    else if (w.k === 'more') { if (!w.where) return undefined; s = placeOf(w); b = G.item(q.k); if (b.on) return undefined; s = G.freeSpot(q.w, q.h, { on: 'land', near: s, id: q.k }); if (!s) return undefined; }
    else {
      s = q; map = footprints(q.old ? build(q.old) : null); if (w.after) w.after.forEach(function (id) { var o = build(id), i, j; if (o) for (j = 0; j < o.h; j++) for (i = 0; i < o.w; i++) delete map[(o.x + i) + ',' + (o.y + j)]; }); if (q.build && build(q.build)) map = {}; else if (!digs(w) && !stands(q, map)) { if (pr.what !== q.k) pr.what = q.k; pr.stuck = (pr.stuck || 0) + 1; if (pr.stuck > 3) { G.setProjects(G.S.projects.filter(function (x) { return x !== pr; })); give(pr); drop(w, q); } return null; }
      if (pr.what !== q.k) { pr.what = q.k; return null; }
    }
    if (w.k === 'wall' && !q.build && (b = inTheWay(s.x, s.y, q.w, q.h)) && (b = G._.uprootAct(p, b, 'build', ' for the wall', { project: pr.id }))) { j.done = true; return b; }          // first whatever stands there has to go, roots and all
    j.done = true;
    return { type: 'build', label: (q.build ? 'Going on with ' : 'Marking out ') + the(w), steps: [['go', s.x, s.y, q.w, q.h, 1], ['craft', 20, 'stick'], ['do', 'mark', pr.id, s.x, s.y, q.w, q.h]], i: 0, n: 0, project: pr.id, skill: 'build' };
  };
  function give(pr) { for (var k in pr.have) G.addStock(G.either(k)[0], pr.have[k]); pr.have = {}; }
  function inTheWay(x0, y0, w, h) { var x, y, n; for (y = y0; y < y0 + h; y++) for (x = x0; x < x0 + w; x++) if ((n = G.nodeAt(x, y)) && rooted(n)) return n; return null; }
  /* The place is marked: b is the new building site. */
  G.workMarked = function (pr, b) {
    var w = work(pr.work), q = w && w.parts[pr.part], x, y, n, old; if (!q) return; b.work = w.id; q.site = b.id; if (q.x === null) { q.x = b.x; q.y = b.y; }
    if (w.k === 'more') return; b.v = Math.round(G.hash(q.x, q.y, 77) * 100) / 100;
    ['state', 's', 'o', 'floor', 'd'].forEach(function (k) { if (q[k] !== undefined) b[k === 'floor' ? 'state' : k] = q[k]; }); if (w.k === 'statue') b.figure = figureOf(w);
    [q.old, q.build].forEach(function (id) { old = build(id); if (old) { G.S.builds.splice(G.S.builds.indexOf(old), 1); if (id === q.old) spoils(old); } }); delete q.old; q.build = null;          // the new piece goes up where the old one was
    if (w.after) w.after = w.after.filter(function (id) { var o = build(id); if (!o) return false; if (o.x + o.w <= b.x || b.x + b.w <= o.x || o.y + o.h <= b.y || b.y + b.h <= o.y) return true; G.S.builds.splice(G.S.builds.indexOf(o), 1); return false; });
    for (y = b.y; y < b.y + b.h; y++) for (x = b.x; x < b.x + b.w; x++) { n = G.nodeAt(x, y); if (n && FELL[n.k] && n.have.log >= 1) G.addStock('log', Math.floor(n.have.log)); }                          // a tree in the way is not wasted
  };
  /* Whom a statue shows: enough of them to draw it, also when they have long been gone. */
  function figureOf(w) {
    var p = w.who && (person(w.who.id) || G.person(w.who.id)), f = { m: w.m }; if (w.beast) { f.beast = w.beast; return f; }
    if (!p || !p.look) { f.sex = w.voice ? 'm' : G.hash(w.id, 3, 5) < 0.5 ? 'f' : 'm'; f.look = { skin: 1, hair: 6, style: w.id % 6, eyes: 0, beard: w.voice ? 1 : 0, dye: 7 }; f.old = 1; return f; }
    f.sex = p.sex; f.look = Object.assign({}, p.look); f.old = G.stage && p.born !== undefined && p.died === undefined ? (G.age(p) > 59 ? 2 : 1) : 1; f.wear = p.wear ? p.wear.id : 'woven_clothes'; f.head = p.head || null; return f;
  }

  /* A piece stands. G.complete asks first; true if it was one of ours. */
  G._.pieceDone = function (pr, p) {
    var S = G.S, w = work(pr.work), q = w && w.parts[pr.part], b = build(pr.site), t = town(), it, first, l;
    if (!w || !q) { if (w || !pr.what || !PART[pr.what]) return false; if (b) G.takeDown(b.id); G.setProjects(S.projects.filter(function (x) { return x !== pr; })); return true; }
    first = !w.parts.some(function (x) { return x.done > 0; }); w.hands[p.id] = (w.hands[p.id] || 0) + 1; w.last = p.id; w.moved = S.tick; delete q.site;
    if (w.k === 'more') { q.done = 1; q.build = pr.site; if (first && !w.told) { w.told = 1; say(w, 'begun'); } say(w, 'part'); return false; }       // an ordinary building, and js/40-mind.js finishes it like any other
    G.setProjects(S.projects.filter(function (x) { return x !== pr; }));
    if (!b) return true; it = PART[q.k]; b.k = it.becomes || (q.k === 'lamp_post' ? 'lamp' : q.k); if (b.k === 'lamp') b.state = known('light_bulb') ? 1 : 0; delete b.what; delete b.done; b.tick = S.tick; b.by = p.id; q.build = b.id;
    if (q.floors) { q.floor = (q.floor || 0) + 1; q.done = Math.round(q.floor / q.floors * 1000) / 1000; if (q.floor >= q.floors) q.done = 1; b.state = q.floor - 1 + (q.done >= 1 ? 8 : 0); } else q.done = 1;
    if (q.tiles && G.layOn) G.layOn(q.tiles, 'stone'); if (q.tree) b.tree = q.tree;
    if (/^tower/.test(q.k)) inTown(t, function () { G.reveal(b.x + 1, b.y, 12 + 5 * (q.floor || 1)); });
    G.buildsChanged(); G.fx('star', b.x + b.w / 2, b.y + b.h - 0.6); p.need.joy = Math.min(100, p.need.joy + 6);
    G.folk().forEach(function (o) { if (o !== p && o.act && o.act.project === pr.id) G.release(o); });
    l = leader(w); if (l && l !== p) G.bond(l, p, 2);
    if (w.vow && G.chance(0.16)) G.note(p, 'feeling', icon(w), fill(G.pick(HEEDS), words(w)), '', null);
    if (first && !w.told) { w.told = 1; tell(w, w.alone ? '{p} has set down the first {bit}, alone, in the dark.' : w.vow ? BEGAN : BEGUN, { bit: /_b/.test(q.k) ? 'branch' : BIT[w.k][/_w/.test(q.k) ? 0 : 1] }); say(w, 'begun'); }
    if (!w.half && w.parts.length > 9 && left(w).length <= w.parts.length / 2) { w.half = 1; tell(w, HALF, { n: G.cap(count(w.parts.length - left(w).length)) }); }
    if (GAP[w.k]) w.next = years(GAP[w.k] * G.range(0.7, 1.3) * (w.vow ? 0.12 : 1));
    if (w.alone && w.parts.filter(function (x) { return x.done >= 1; }).length >= Math.min(3, Math.ceil(w.parts.length / 3)) && left(w).length) join(w, p);
    say(w, 'part'); if (!left(w).length && !projectsOf(w).length) finish(w, t, l || p); else if (w.state === 'building' && !w.alone && G.cal() >= w.next && (w.vow || !hard(t))) more(w, l || p); return true;
  };
  /* Years between one piece and the next. When every day of a year is lived there are hands enough for a wall in two weeks, but nothing great is built in two weeks. */
  var GAP = { wall: 0.012, square: 0.016, avenue: 0.02, orchard: 0.02, garden: 0.03, lamps: 0.022, tower: 0.2, monument: 0.45, statue: 0.08, hall: 0.12, steps: 0.05, road: 0.05, fountain: 0.07 };
  function join(w, p) {
    var o = G.folk().filter(function (v) { return v !== p && G.age(v) >= 16; }).sort(function (a, b) { return (b.bond[p.id] || 0) - (a.bond[p.id] || 0); }), q = o[0]; if (!q) return;
    w.alone = 0; w.next = 0; o.slice(0, 3).forEach(function (v) { if (w.friends.indexOf(v.id) < 0) w.friends.push(v.id); }); projectsOf(w).forEach(function (x) { delete x.lone; }); tell(w, JOINED, { q: q.name }, true); say(w, 'agreed');
  }
  function finish(w, t, p) {
    var again = w.finished !== null, text = again ? SAFE : DONE[w.k], last = person(w.last), q, line;
    if (!w.parts.some(function (q) { return q.done >= 1; })) {                   // something else stands there by now: they look for another place, and give up when there is none
      w.moves = (w.moves || 0) + 1; q = w.moves < 4 && w.k !== 'more' ? planFor(w) : []; if (q.length) { w.parts = q; w.next = years(0.08); return; } end(w, 'room'); return;
    }
    w.state = 'done'; w.finished = G.S.tick; w.note = ''; delete w.spots;
    q = G.folk().filter(function (v) { return v !== p && G.age(v) >= 14; }).sort(function (a, b) { return (b.bond[p.id] || 0) - (a.bond[p.id] || 0); })[0];
    if (digs(w)) { G.note(p, 'feeling', icon(w), 'It is open. ' + G.cap(p.name) + ' has walked through it and back.', '', null); say(w, 'done'); return; }          // js/25-passes.js has told it already
    line = fill(G.pick(text), words(w, { q: q ? q.name : 'Somebody', p: p.name })); if (w.heir && !again) line += ' ' + fill(G.pick(LAST), words(w, { p: last ? last.name : p.name }));
    if (w.k === 'statue' && w.who && w.who.id === p.id) line += ' It looks like ' + p.name + ', only more patient.';
    G.log('work', line.trim(), { who: [p.id], what: icon(w), big: w.k !== 'more' || w.parts.length > 1 });
    G.folk().forEach(function (v) { v.need.joy = Math.min(100, v.need.joy + (v === p ? 40 : 14)); if (v.bother[WORK[w.k].want]) v.bother[WORK[w.k].want] *= 0.55; }); G.note(p, 'feeling', icon(w), again ? 'It is whole again.' : 'It stands. ' + G.cap(the(w)) + (many(w) ? ' are' : ' is') + ' really there.', '', null);
    if (w.to && w.to.town && G.tie) { q = G.tie(t, G.town(w.to.town)); q.paved = G.S.tick; if (K.warm) K.warm(q, 8); }
    say(w, 'done');
  }
  /* It never comes to anything, or not to the end. */
  function end(w, why, quiet) {
    if (w.pass && G.passLeft) G.passLeft(w.pass);
    var some = w.parts.some(function (q) { return q.done > 0; }); w.state = w.finished !== null ? 'done' : 'given up'; w.note = why; w.finished = w.finished || null; delete w.spots;
    projectsOf(w).forEach(function (pr) { var b = build(pr.site); give(pr); if (b && b.k === 'site') G.takeDown(b.id); }); G.setProjects(G.S.projects.filter(function (q) { return q.work !== w.id; })); w.parts = w.parts.filter(function (q) { return q.done > 0 || q.build; });
    if (!quiet) tell(w, ENDS[why === 'gone' && some ? 'stopped' : why === 'stopped' && !some ? 'faded' : why] || ENDS.faded); w.ended = G.S.tick; say(w, 'given up');
  }
  /* Whoever led it is gone, or has moved away. */
  function passOn(w, t) {
    var was = w.heir || w.by, folk = grown().filter(function (p) { return p.id !== was && !p.sick && !G.workOf(p); }), some = w.state === 'building' || w.state === 'agreed', best, r = G.person(was);
    best = folk.map(function (p) { return [(w.friends.indexOf(p.id) >= 0 ? 34 : 0) + (w.hands[p.id] || 0) * 6 + (p.bond[was] || 0) * 0.4 + (p.mom === was || p.dad === was || (r && r.mate === p.id) ? 26 : 0) + suits(p, w.k) * 24 + G.rnd() * 14, p]; }).sort(function (a, b) { return b[0] - a[0]; })[0];
    if (!best || (!some && (best[0] < 34 || !G.chance(0.5)))) { end(w, 'gone'); return; }
    w.heir = best[1].id; if (w.vow && !(G._.devoted && G._.devoted(best[1]))) delete w.vow; w.want = Math.max(w.want, 46); if (w.by === w.heir) delete w.heir; projectsOf(w).forEach(function (q) { q.by = best[1].id; }); tell(w, some ? HEIR : KEEPS, null, some); say(w, some ? 'agreed' : 'wish');
  }

  /* ================================================================ once a day, at dawn: js/50-sim.js calls this after the laws */
  G.worksDaily = function () {
    var S = G.S; all().slice().forEach(function (w) {
      var t = G.byId(S.towns, w.town), p; if (OVER[w.state]) return; if (!t) { w.state = 'given up'; w.note = 'gone'; return; }
      inTown(t, function () {
        p = leader(w); if (p && p.town !== t.id && !p.at && !p.guest) { if (w.state === 'wish' || w.state === 'talked about') { w.town = p.town; delete w.spots; w.asked = 0; return; } p = null; }          // a wish moves house, a building site does not
        if (!p) { passOn(w, t); return; } if (w.state === 'agreed') agreed(w, t, p); else if (w.state === 'building') building(w, t, p); else ripen(w, t, p);
      });
    });
    S.towns.forEach(function (t) { inTown(t, function () { tend(t); }); });
    if (G.passesDaily) G.passesDaily();
    if (S.works.length > 90) { var out = S.works.filter(function (w) { return w.state === 'given up'; })[0]; if (out) S.works.splice(S.works.indexOf(out), 1); }
  };
  /* What goes on by itself: young trees grow up, and a wall is looked over every year. */
  function tend(t) {
    var S = G.S; builtHere().forEach(function (b) {
      var w, q, n; if (b.k !== 'sapling') return; b.state = Math.min(2, Math.floor(G.since(b.tick) / 0.7)); if (G.since(b.tick) < 2.1 || G.date().season === 3) return;
      w = work(b.work); q = w && w.parts.filter(function (x) { return x.build === b.id; })[0]; if (G.folk().some(function (p) { return Math.abs(p.x - b.x - 0.5) < 1.2 && Math.abs(p.y - b.y - 0.5) < 1.2; })) return;
      S.builds.splice(S.builds.indexOf(b), 1); G.buildsChanged(); if (G.cutsOff && G.cutsOff(b.x, b.y, 1, 1) > 0) { if (q) drop(w, q); return; } n = G.addNode(b.tree || 'appletree', b.x, b.y, { planted: b.by, young: b.tick }); if (q) { q.build = null; q.node = n && n.id; }
    });
    oldWalls(t); if (!G.today().newYear) return;
    all().forEach(function (w) { if (w.town === t.id && w.k === 'wall' && w.state === 'done') overhaul(w, t); });
  }
  /* An old wall does not stay beside a new one. As soon as half of the new one stands the old one is taken down, a few stretches at a time, and what is still good goes back to the stores: js/40-mind.js sees to that (b.doomed). The same goes for
     stretches that belong to nothing anymore, for an older ring around the same town, and for the palisades, once there is a whole wall. */
  function walled(b) { var q = PART[b.k]; return !!q && !!(q.wall || q.gate); }          // and not by its name: a post house is no post
  function oldWalls(t) {
    var l = builtHere(), some = l.filter(function (b) { return walled(b) || b.k === 'palisade'; }), works, ring = null, used = {}, go = [], n = 0; if (!some.length) return;
    some.forEach(function (b) { if (b.doomed) n++; }); if (n > 3) return; works = all().filter(function (w) { return w.town === t.id; });
    works.forEach(function (w) { if (w.k === 'wall' && !(w.state === 'given up') && within(w, t.camp.x, t.camp.y) && standing(w) >= 0.5 && (!ring || (w.moved || w.since || 0) > (ring.moved || ring.since || 0))) ring = w; });
    works.forEach(function (w) {
      if (w !== ring && ring && w.k === 'wall' && OVER[w.state] && within(w, t.camp.x, t.camp.y)) return;          // an older ring
      (w.parts || []).forEach(function (q) { if (q.build) used[q.build] = 1; if (q.old) used[q.old] = 1; }); if (w.after && w !== ring) w.after.forEach(function (id) { used[id] = 1; });
    });
    some.forEach(function (b) { if (b.doomed || b.hurt && b.k === 'palisade' || b.k === 'site') return; if (b.k === 'palisade' ? ring && ring.state === 'done' : !used[b.id]) go.push(b); });
    go.slice(0, 4 - n).forEach(function (b) { b.doomed = Math.max(1, Math.floor(G.S.tick)); b.wreck = 0; }); if (go.length) G.buildsChanged(); if (ring && ring.after) { ring.after = ring.after.filter(function (id) { var b = build(id); return b && !b.doomed; }); if (!ring.after.length) delete ring.after; }
  }
  function spoils(b) { var it = G.item(b.k), k, n; for (k in (it && it.uses) || {}) if ((n = Math.floor(it.uses[k] * 0.5)) > 0) G.addStock(G.either(k)[0], n); }          // what is still good
  function standing(w) { var n = 0; if (!w.parts || !w.parts.length) return 0; var l = w.parts.filter(function (q) { return !q.was; }); if (!l.length) return 1; l.forEach(function (q) { if (q.done >= 1) n++; }); return n / l.length; }
  /* A wall with a hole in it is no wall. Once a year they look at what stands, and fill in what is missing: where a tree was in the way, where somebody has taken a stretch down, or where the river has been. */
  function gaps(w, t, p) {
    var way, parts, have = 0, miss = 0, all1 = 0; if ((w.mended || 0) > 5 || !within(w, t.camp.x, t.camp.y)) return false; way = wayOf('wall'); way = way ? way.m : /_s/.test((w.parts[0] || {}).k) ? 's' : w.m || 'w';
    builtHere().forEach(function (b) { if (walled(b) && !b.doomed) all1 += b.w * b.h; }); parts = wallParts(t, ring(t, false, true), way, true); parts.forEach(function (q) { if (q.was) have += q.w * q.h; else miss += q.w * q.h; });
    if (miss < 1 || have < 12 || have < all1 * 0.6) return false; w.mended = (w.mended || 0) + 1; w.parts = parts; delete w.after; w.heir = p.id === w.by ? undefined : p.id; w.state = 'building'; w.moved = G.S.tick; w.told = 1; w.half = 1; w.m = way; tell(w, GAPS, null, true); say(w, 'agreed'); return true;
  }
  /* A town that has outgrown its wall builds a wider one, and one that has learned to lay stone does not trust in wood forever. */
  function overhaul(w, t) {
    var p, out, R, m, keep, now, parts; if (w.into && work(w.into) || !w.parts.length) return; if (load(t, w) || hard(t)) return; p = person(w.heir || w.by) || K.headOf(t); if (!p) return; if (gaps(w, t, p) || G.since(w.finished) < 2) return;
    out = builtHere().filter(function (b) { return belongs(b) && !within(w, b.x + b.w / 2, b.y + b.h / 2) && G.dist(b.x, b.y, t.camp.x, t.camp.y) < 34 && (G.item(b.k) || {}).kind; }); m = wayOf('wall'); m = m ? m.m : w.m === 'b' ? 'b' : 'w';
    if (out.filter(function (b) { return G.item(b.k).beds; }).length > 1 && G.since(w.finished) > 4 && G.chance(0.5)) {
      R = ring(t, true); if (R.price > 1e5) return; now = {}; w.parts.forEach(function (q) { var b = build(q.build); if (b) now[q.x + ',' + q.y + ',' + q.w + ',' + q.h] = q; }); parts = wallParts(t, R, m);
      if (parts.length < 6) return; keep = []; parts = parts.map(function (q) { var o = now[q.x + ',' + q.y + ',' + q.w + ',' + q.h]; if (o && stony(o.k) === stony(q.k)) { keep.push(o); return o; } return q; }); if (keep.length > parts.length - 4) return;
      w.after = w.parts.filter(function (q) { return keep.indexOf(q) < 0; }).map(function (q) { return q.build; }).filter(Boolean);
      w.parts = parts; w.heir = p.id === w.by ? undefined : p.id; w.state = 'building'; w.moved = G.S.tick; w.told = 1; w.half = 1; w.m = m; tell(w, OUTGROWN, null, true); say(w, 'agreed'); return;
    }
    if (w.m === 'b' && m !== 'b' && w.parts.some(function (q) { return /_b/.test(q.k); })) {          // a wall of branches was only the beginning
      w.parts.forEach(function (q) { if (!/^(wall|post|gate)_b/.test(q.k)) return; q.k = q.k.replace('_b', '_' + m); q.done = 0; q.old = q.build; q.build = null; });
      w.m = m; w.heir = p.id === w.by ? undefined : p.id; w.state = 'building'; w.moved = G.S.tick; w.told = 1; w.half = 1; delete w.vow; tell(w, STURDIER, null, true); say(w, 'agreed'); return;
    }
    if (m === 's' && G.since(w.finished) > 3 && w.parts.some(function (q) { return /_w/.test(q.k); }) && G.chance(0.4)) {
      w.parts.forEach(function (q) { if (!/^(wall|post|gate)_w/.test(q.k)) return; q.k = stony(q.k); q.done = 0; q.old = q.build; q.build = null; });
      w.m = 's'; w.heir = p.id === w.by ? undefined : p.id; w.state = 'building'; w.moved = G.S.tick; w.told = 1; w.half = 1; tell(w, RENEWED, null, true); say(w, 'agreed');
    }
  }
  /* Is this place inside the wall, give or take a corner? */
  function within(w, x, y) { var x0 = 1e9, x1 = -1, y0 = 1e9, y1 = -1; w.parts.forEach(function (q) { x0 = Math.min(x0, q.x); x1 = Math.max(x1, q.x + q.w); y0 = Math.min(y0, q.y); y1 = Math.max(y1, q.y + q.h); }); return x > x0 && x < x1 && y > y0 && y < y1; }

  /* ================================================================ what it does to their days
     js/40-mind.js asks G.workUrge whenever somebody decides what to do next: pacing it out, working on it alone at night, or going there because it is a good place to be. */
  function act(type, label, steps, more) { return Object.assign({ type: type, label: label, steps: steps, i: 0, n: 0 }, more); }
  function stop(x, y, r) { for (var i = 0; i < 12; i++) { var u = Math.floor(x + G.range(-r, r + 1)), v = Math.floor(y + G.range(-r, r + 1)); if (G.canStand(u, v)) return ['go', u, v, 1, 1, 0]; } return null; }
  G.workUrge = function (p, evening, night) {
    var l = all(), i, w, lead, day, t, seen = [], o; if (!l.length || p.guest || p.sick) return null; if (!night && (o = devotion(p, l))) return o; if (p.need.food < 30 || p.need.water < 25) return null; day = G.date().days; t = G.date().t;
    for (i = 0; i < l.length; i++) {
      w = l[i]; if (w.town !== p.town) { if (w.state === 'building' && w.pass && !night && (o = G.digUrge(p, w, true))) return o; continue; } lead = (w.heir || w.by) === p.id;
      if (lead && !w.paced && w.spots && w.spots.length && !evening && !night && G.age(p) >= 12 && (w.state === 'wish' || w.state === 'talked about')) return { u: 66, act: pacing(w) };
      if (lead && w.alone && w.state === 'building' && (p.lateWork !== day || p.lateTwice !== day && t < C.NIGHT) && (evening && t > C.DUSK + 20 || night && t < C.NIGHT + 60 && t > 200) && p.need.rest > 34) return { u: 132, act: alone(w, day) };
      if (w.state === 'building' && digs(w) && w.note !== 'hard' && !night && (o = G.digUrge(p, w))) return o;
      if (w.finished !== null && (evening || p.need.joy < 60) && !night && p.sawWork !== day) seen.push(w);
    }
    if (!seen.length || G.age(p) < 5) return null; w = seen[(p.id + day) % seen.length]; if (!GOOD[w.k] || (!GOOD[w.k].any && G.hash(p.id, day, 9) > 0.6)) return null;
    return { u: (evening ? 34 : 20) + (100 - p.need[GOOD[w.k].need]) * 0.4 + (w.k === 'hall' && G.date().season === 3 ? 10 : 0), act: function (p) { return enjoy(p, w, day); } };
  };
  /* Whoever has been told to by the voice at night goes before everything that can wait. Not before food, water, sleep, warmth and small children. */
  function devotion(p, l) {
    var n = p.need, i, j, w, jobs, q, ids, what, a, mine, late; for (i = l.length - 1; i >= 0 && !(l[i].vow && l[i].town === p.town && !OVER[l[i].state]); i--); if (i < 0) return null;
    if (n.food < 46 || n.water < 42 || n.warm < 45 || n.rest < 34 || G.age(p) < 14 || !G._.devoted || !G._.devoted(p)) return null; late = G.date().t > C.DUSK - 20;
    if (late || (p.preg && p.preg.due - G.cal() < DAY * 70) || G.folk().some(function (q) { return G.age(q) < 4 && q.need.food < 62; })) return null;
    for (; i >= 0; i--) {                                                    // what was said last comes first
      w = l[i]; if (!w.vow || w.town !== p.town || OVER[w.state]) continue; mine = (w.heir || w.by) === p.id;
      if (w.state !== 'building') { if (mine && !w.paced && w.spots && w.spots.length) return { u: 92, act: pacing(w) }; continue; }
      ids = {}; what = {}; projectsOf(w).forEach(function (q) { ids[q.id] = 1; what[q.what] = 1; }); jobs = G.jobs();
      for (j = 0; j < jobs.length; j++) { q = jobs[j]; if (q.done || !(ids[q.project] || what[q.goal]) || (q.k === 'make' && G.canMake && !G.canMake(p, q.id))) continue; a = G.acts.job(p, q); if (a) return { u: mine ? 90 : 74, act: kept(a) }; }
    }
    return null;
  }
  function kept(a) { return function () { return a; }; }
  function pacing(w) {
    return function (p) { var steps = []; w.spots.forEach(function (q) { var s = stop(q[0], q[1] + 1, 1); if (s) steps.push(s, ['pose', 'think', 22]); }); if (!steps.length) { w.paced = 1; return null; } steps.push(['do', 'work', 'paced', w.id]); return act('pace', 'Counting steps for ' + the(w), steps); };
  }
  /* With a torch, when the others are asleep. What is missing they fetch themselves. */
  function alone(w, day) {
    return function (p) {
      var pr = projectsOf(w)[0], it, b, k, id, n, g, tool, torch = ['lantern', 'torch'].filter(known)[0] || 'stick'; if (p.lateWork === day) p.lateTwice = day; p.lateWork = day; if (!pr) return null; it = G.item(pr.what); b = build(pr.site);
      if (b) return act('build', 'Working on ' + the(w) + ', alone', [['go', b.x, b.y, b.w, b.h, 1], ['hold', 12, torch], ['raise', pr.id, 150], ['do', 'work', 'late', w.id]], { project: pr.id, skill: 'build' });
      G.fillProjects(); for (k in it.uses) if ((pr.have[k] || 0) < it.uses[k]) { id = G.either(k).filter(function (q) { return G.RAW[q]; })[0]; if (!id) continue; n = G.nearestNode(id, p.x, p.y, {}); g = n && G.NODE[n.k].gives[id]; tool = g && g.role ? G.toolFor(g.role).id : null; if (!n || (g.role && !tool)) continue; b = G.built('stock')[0] || { x: town().camp.x, y: town().camp.y, w: 1, h: 1 };
        return act('gather', 'Fetching ' + lower(G.nameOf(id, 2)) + ' for ' + the(w) + ', alone', [['go', n.x, n.y, 1, 1, 1], ['pick', n.id, id, Math.min(G.carryCap(p), it.uses[k] - (pr.have[k] || 0) ), tool], ['go', b.x, b.y, b.w, b.h, 1], ['do', 'drop']], { goal: pr.what, node: n.id, skill: 'gather' }); }
      n = G.workStart(p, pr, {}); return n || null;
    };
  }
  /* What is good about being there. need: what it is good for; how: sitting, standing or dancing; n: how much. */
  var GOOD = {
    wall: { need: 'joy', n: 14, how: 'stand', label: 'Walking along the wall' }, square: { need: 'company', n: 20, how: 'talk', label: 'On the square, where everybody comes by' }, avenue: { need: 'joy', n: 18, how: 'stand', label: 'Walking under the trees' }, orchard: { need: 'joy', n: 18, how: 'eat', label: 'In the orchard' },
    garden: { need: 'joy', n: 30, how: 'sit', label: 'Sitting among the flowers' }, tower: { need: 'joy', n: 22, how: 'think', label: 'Looking out from the tower', inside: 1 }, monument: { need: 'joy', n: 16, how: 'think', label: 'Standing in front of the monument' }, statue: { need: 'joy', n: 16, how: 'think', label: 'Visiting the statue' },
    hall: { need: 'company', n: 34, how: 'sit', label: 'In the great hall', inside: 1, any: 1 }, steps: { need: 'joy', n: 30, how: 'sit', label: 'Feet in the water' }, fountain: { need: 'joy', n: 26, how: 'dance', label: 'At the fountain' }, road: { need: 'joy', n: 10, how: 'stand', label: 'Out on the road' }
  };
  function enjoy(p, w, day) {
    var g = GOOD[w.k], l = w.parts.filter(function (q) { return build(q.build) || q.node; }), q = l.length ? l[Math.floor(G.rnd() * l.length)] : null, b = q && build(q.build), s; p.sawWork = day; if (!q) return null;
    if (g.inside && b) return act('visit', g.label, [['go', b.x, b.y, b.w, b.h, 1], ['do', 'enter', b.id], ['pose', g.how, 90], ['do', 'leave'], ['do', 'work', 'was', w.id]]);
    s = w.k === 'steps' && b ? ['go', b.x + (b.d === 3 ? 0 : b.d === 2 ? 1 : G.int(0, 1)), b.y + (b.d === 1 ? 1 : 0), 1, 1, 0] : stop(q.x + (q.w || 1) / 2 - 0.5, q.y + (q.h || 1), 1); if (!s) return null;
    return act('visit', g.label, [s, ['pose', g.how, 60], ['do', 'work', 'was', w.id]]);
  }
  /* The end of all that. */
  G.workDo = function (p, a, s) {
    var w = work(s[3]), g, n; if (!w) return 1; if (/^dig/.test(s[2]) && G.digDo) return G.digDo(p, a, s, w);
    if (s[2] === 'paced') {
      w.paced = 1; if (w.vow && w.k === 'wall') inTown(G.town(w.town), function () { line(ring(town(), w.big > 0)).forEach(function (q, i) { if (i % 4 === 0) G.reveal(q.x, q.y, 5); }); }); w.ripe = Math.min(100, w.ripe + 14); if (w.state === 'wish' && w.ripe > 30) w.state = 'talked about'; p.need.joy = Math.min(100, p.need.joy + 10); n = Math.round(30 + G.hash(w.id, 5, 5) * 190);
      G.note(p, 'feeling', icon(w), G.pick(['Has counted the steps for {the}: {n}. Counted again: {m}.', 'Walked around the place for {the} with a stick, and drew something, and rubbed it out again.', 'Stood where {the} should be and tried to see it. It worked for a moment.']).replace('{the}', the(w)).replace('{n}', n).replace('{m}', n + 3), '', null); if (w.vow && w.state === 'talked about') inTown(G.town(w.town), function () { vowed(w, town(), p); });
    } else if (s[2] === 'late') { p.need.rest = Math.max(20, p.need.rest - 8); p.need.joy = Math.min(100, p.need.joy + 12); }
    else if (s[2] === 'was') {
      g = GOOD[w.k]; p.need[g.need] = Math.min(100, p.need[g.need] + g.n); p.need.joy = Math.min(100, p.need.joy + 8); if (w.k === 'steps') p.health = Math.min(100, p.health + 4); if (w.k === 'wall' && p.bother.safe) p.bother.safe *= 0.6; if (w.k === 'monument' && G.wonder) G.wonder(p, 'stars', 3);
      if (w.k === 'hall' || w.k === 'square') G.folk().forEach(function (o) { if (o !== p && o.act && o.act.type === 'visit' && Math.abs(o.x - p.x) < 7 && Math.abs(o.y - p.y) < 6) G.bond(p, o, 1.2); });
    }
    return 1;
  };

  /* ---- talking about it: js/45-talk.js asks ---- */
  G.workTalk = function (p, q) {
    var w, v, heard; if (!G.S.works || !G.S.works.length || G.age(p) < 12 || G.age(q) < 12) return null; w = G.workOf(p); if (!w || w.town !== q.town || w.state === 'building' && !w.alone) return null;
    heard = w.heard = w.heard || []; if (heard.indexOf(q.id) >= 0 || w.friends.indexOf(q.id) >= 0) return null; v = thinks(q, w, p) + (p.bond[q.id] || 0) * 0.0022 + 0.02;
    return { topic: v > 0 ? 'plan' : 'plan_no', w: 11, slots: { thing: words(w).noun, athing: w.name }, after: function () {
      heard.push(q.id); if (w.state === 'wish') w.state = 'talked about'; w.ripe = Math.min(100, w.ripe + 5);
      if (v > 0) { w.friends.push(q.id); w.want = Math.min(100, w.want + 4); G.note(p, 'word', icon(w), 'Told ' + q.name + ' about ' + w.name + '. ' + G.pick([q.name + ' did not laugh.', q.name + ' would help carry.', q.name + ' wanted to know how high.']), '', null); }
      else { w.want = Math.max(0, w.want + (p.trait.hardy > 0.6 ? 2 : -4)); G.note(p, 'word', icon(w), 'Told ' + q.name + ' about ' + w.name + '. ' + G.pick([q.name + ' laughed until it hurt.', q.name + ' asked what it was good for.', q.name + ' changed the subject.']), '', null); }
    } };
  };
  if (G.TALK) {
    G.TALK.plan = [
      [['{thing}. Here. Big.', 'Hm. Big.', 'Big.'], ['In sleep. {thing}.', 'You see it?', 'See it. Here.'], ['Look. Here {thing}.', 'Here? Only grass.', 'Now only grass.'], ['{thing}. You help?', 'Mm. Help.']],
      [['I dream {thing}. Here, and here.', 'Many hands needed.', 'You have two.'], ['You see this place?', 'I see grass.', 'I see {thing}.'], ['{thing}. All of us make it.', 'All of us tired.', 'Then slow.'], ['I count steps for {thing}. Many.', 'How many?', 'Fell asleep. Many.'], ['Night voice says {thing}.', 'Night voice carries nothing.', 'No. You and me carry.']],
      [['I keep thinking about {athing}.', 'I know. You talk in your sleep.', 'Then you know where it goes.'], ['What would you say to {athing}?', 'I would say: after the harvest.', 'That is not a no.'], ['I paced it out this morning.', 'So that is why you walked into me.', 'You are standing in it right now.'], ['Would they help me, do you think?', 'Some will laugh. Then they will carry.'], ['I dreamed of {athing}.', 'Was I in it?', 'You were holding the other end.']],
      [['I mean to build {athing}.', 'Alone?', 'I was going to ask you next.'], ['Hold this string and do not move.', 'What is it for?', 'For {athing}. You are the corner.'], ['Everybody says it cannot be done.', 'Everybody said that about bronze.', 'I like you more every year.'], ['I have been thinking of {athing}.', 'My mother always wanted one.', 'Then she should have the first look.'], ['How much can you carry?', 'Why do you ask it like that?', 'No reason. {athing}.']],
      [['I have made a drawing of {athing}.', 'It is upside down.', 'Now it is not.'], ['I should like to propose {athing}.', 'To whom?', 'To you. I am practicing.'], ['It came to me in a dream, I confess.', 'The best machines did.', 'So you do not think me mad?'], ['Would you put your name to {athing}?', 'Gladly, if I need not carry it.'], ['I have reckoned the cost of {athing}.', 'And?', 'I have decided to reckon again.']],
      [['Okay, hear me out. {athing}.', 'I am listening.', 'That was the whole pitch.'], ['I had this dream about {athing}.', 'And now you want to build it.', 'I may have started a list.'], ['Do we need a permit for {athing}?', 'From whom?', 'Exactly my point.'], ['Would you help me with {athing}?', 'Weekends only.', 'It will be a few weekends.'], ['Look, I made a sketch.', 'That is actually really good.', 'Do not sound so surprised.']]
    ];
    G.TALK.plan_no = [
      [['{thing}. Here.', 'Ha. Ha ha.', 'No ha.'], ['Make {thing}?', 'Make food.', 'Then {thing}.'], ['In sleep. {thing}.', 'Sleep more.'], ['Big {thing}.', 'Big head.', 'Hmpf.']],
      [['I make {thing}.', 'With what hands?', 'These.'], ['You help with {thing}?', 'Back hurts. Tomorrow, too.'], ['{thing}. Here it stands, one day.', 'One day I am bird.', 'Then you see it from above.'], ['I dream of {thing}.', 'I dream of fish.', 'You always dream of fish.']],
      [['What would you say to {athing}?', 'I would say that the roof leaks.', 'The roof can wait.', 'The rain cannot.'], ['I want to build {athing}.', 'And who will feed the goats?', 'The goats will like it.'], ['I dreamed of {athing}.', 'I dreamed I could fly. I am still here.'], ['It would only take a year.', 'I have heard you say that about a basket.']],
      [['Imagine {athing}.', 'I am imagining the work.', 'Imagine the day after the work.'], ['Would you help me with {athing}?', 'I would rather help you forget it.'], ['One day {athing} will stand here.', 'One day we will all lie here.', 'Then it can keep us company.'], ['I have a plan.', 'I can tell. You have chalk on your nose.', 'It is a serious plan.']],
      [['I should like to propose {athing}.', 'I should like to propose lunch.', 'After lunch, then.'], ['What is your opinion of {athing}?', 'A great deal of dust, and then moss.', 'Handsome moss, though.'], ['It would do the town credit.', 'It would do my back no credit at all.'], ['Picture it, if you will.', 'I did. It fell on somebody.', 'You pictured it badly.']],
      [['So, about {athing}.', 'Is this about the dream again?', 'It was a very good dream.'], ['We could build {athing}.', 'We could also finish the shelf.', 'The shelf does not inspire me.'], ['Everybody would love it.', 'Everybody will complain about noise.', 'And then they will love it.'], ['Can I show you my sketch?', 'Is it longer than two pages?', 'It has chapters.']]
    ];
  }

  /* ================================================================ what others want to know */
  /* Where pieces will stand one day, so that nobody puts a house there: js/20-world.js asks for the town whose turn it is. */
  G.worksKeep = function () { var t = town(), out = []; if (!t || !G.S.works) return out; G.S.works.forEach(function (w) { if (w.town === t.id && w.state === 'building' && w.k !== 'more') w.parts.forEach(function (q) { if (q.done < 1 && !q.build && !q.tiles) out.push(q); }); }); return out; };
  function wallIn(t) { return (G.S.works || []).filter(function (w) { return w.town === t.id && w.k === 'wall' && w.parts.length; })[0] || null; }
  /* How much a wall helps those behind it, 0 to 8, for js/49-war.js, which counts palisades the same way. */
  G.wallOf = function (t) {
    var w = wallIn(t), n = 0, s = 0; if (!w) return 0; w.parts.forEach(function (q) { var b = q.done >= 1 && build(q.build); if (b && !(b.hurt > 1)) { n += /_b/.test(q.k) ? 0.4 : 1; if (/_s/.test(q.k)) s++; } });          // branches hold nobody up for long
    n /= w.parts.length; return n < 0.5 ? Math.round(n * 4) : Math.round(n * (5.4 + 2.6 * s / Math.max(1, w.parts.length)));
  };
  /* The gate through which somebody comes who is standing at e, and the place behind it to wait for them: {x, y}, or null. */
  G.gateToward = function (e) {
    var t = town(), w = wallIn(t), c = t.camp, way, i, j, gates; if (!w || G.wallOf(t) < 3) return null; way = G.path(e.x, e.y, { x: c.x, y: c.y, w: 1, h: 1, near: 2 }); if (!way) return null;
    gates = w.parts.filter(function (q) { return /^gate/.test(q.k); }); for (i = 0; i < way.length; i += 2) for (j = 0; j < gates.length; j++) { var q = gates[j]; if (way[i] >= q.x && way[i] < q.x + q.w && way[i + 1] >= q.y && way[i + 1] < q.y + q.h) { i = Math.min(way.length - 2, i + 6); return { x: way[i], y: way[i + 1] }; } } return null;
  };
  /* The others got through: a few pieces of the wall near where they came from are broken. */
  G.breach = function (trip, t) {
    var w = wallIn(t), e = trip.exit, l; if (!w || !e) return; l = w.parts.map(function (q) { return build(q.build); }).filter(function (b) { return b && b.k !== 'site' && !b.hurt; }).sort(function (a, b) { return G.dist(a.x, a.y, e.x, e.y) - G.dist(b.x, b.y, e.x, e.y); });
    l.slice(0, 1 + G.int(1, 2)).forEach(function (b) { b.hurt = G.int(1, 3); });
  };
  /* Traders and messengers get there sooner where there is a road all the way out: js/48-voyage.js. */
  G.pavedTo = function (a, b) { var t = a && b && G.S.ties && G.S.ties[Math.min(a, b) + '|' + Math.max(a, b)]; return !!(t && t.paved); };
  G.workOfBuild = function (b) { return b && b.work ? work(b.work) : null; };

  /* For the card of a person and of a place: what is wanted, in whose words, what stands in its way, and how far it is. */
  var WAITS = { young: 'Too young for anybody to listen. It can wait.', knowledge: 'Nobody here knows how to make {x} yet.', idea: 'Nobody has found out yet how one makes such a thing.', few: 'There are not enough hands here for that yet.', queue: 'Something else is being built first.', hard: 'Food comes first. It has to wait.', winter: 'Nobody builds in the snow.', season: 'Waiting for the right season to plant.', year: 'One more piece every year or so. It cannot be hurried.',
    props: 'There is no wood left to hold up the roof. It has to wait.', lamp: 'There is no lamp to take along. It has to wait.', thick: 'The mountain is too thick for the tools they have.', room: 'There is no good place for it so far.', away: 'Far from home, and thinking of it.', low: 'Not now. Another day.', tonight: 'Will say it out loud tonight, in front of everybody.', later: 'They said: later.', refused: 'They said no. Will ask again.' };
  G.workCard = function (p) {
    var w = G.workOf(p), last, line; if (!w) { last = all().filter(function (q) { return OVER[q.state] && (q.by === p.id || q.heir === p.id) && q.k !== 'more'; }).pop(); if (!last || G.since(last.finished || last.ended || last.since) > 6) return null; w = last; }
    return inTown(G.town(w.town), function () {
      var q0, n = w.parts.length, done = w.parts.reduce(function (s, q) { return s + q.done; }, 0); projectsOf(w).forEach(function (pr) { var b = build(pr.site), q = w.parts[pr.part]; if (b && q) done += (b.done || 0) / (q.floors || 1); });
      line = w.state === 'done' ? 'It stands.' : w.state === 'given up' ? 'Nothing came of it.' : w.note && WAITS[w.note] ? WAITS[w.note].replace('{x}', lacking(w.k).map(function (k) { return G.an(k); })[0] || 'it')
        : w.state === 'building' ? (w.alone ? 'They said no, so it is done at night, alone.' : 'Being built, between all other work.') : w.state === 'agreed' ? (w.alone ? 'They said no. That is not the end of it.' : 'Agreed. It begins soon.') : w.ripe > 70 ? 'Will bring it up soon.' : w.paced ? 'Has paced it out and talks about it.' : w.ripe > 18 ? 'Goes and looks at the place.' : 'Only a thought so far.';
      if (digs(w) && w.pass && w.state !== 'wish' && G.passAbout) { q0 = G.passAbout(w.pass); if (q0) { line = w.note && w.state === 'building' && WAITS[w.note] ? line : q0; n = 1; } }
      if (w.vow && !OVER[w.state] && !w.note) line = w.state === 'building' ? 'The voice has asked for it, so it comes before everything that can wait.' : 'The voice has asked for it. ' + (w.paced ? 'It begins today.' : 'Is going to look at the place.');
      return { id: w.id, vow: !!w.vow, able: !!means(w) && !(w.k === 'more' && !known(w.what)), name: w.title ? G.cap(w.title) : w.name, text: w.text, own: !w.heir || w.by === p.id, from: w.byName, say: SAYS[w.k][w.id % SAYS[w.k].length], state: w.state, line: line, share: w.state === 'building' && n ? G.clamp(done / n, 0, 1) : w.state === 'done' ? 1 : null, icon: icon(w), left: Math.round((n - done) * 10) / 10, pieces: n, friends: w.friends.length };
    });
  };
  /* For the link to Claude (js/80-claude.js): a note that it reads as a building. */
  G.wishKinds = function () { return Object.keys(WORK).filter(function (k) { return k !== 'more'; }); };
  /* js/40-mind.js says that something is finished. If it is one of our pieces, nobody has invented anything. */
  function digs(w) { return !!(G.PASSWORK && G.PASSWORK[w.k]); }
  /* Passes and tunnels: js/25-passes.js knows the mountains. How people agree on one, begin it and stay with it is the same as for everything else here. */
  (function (l) { var k, q; for (k in l) { WORK[k] = l[k].def; SAYS[k] = l[k].says; DONE[k] = l[k].done; BIT[k] = ['stone', 'stone']; PLAN[k] = G.passParts; } for (k in G.PASSPART) { q = G.PASSPART[k]; part(k, q.name, q.uses, null, q); } })(G.PASSWORK || {});
  G.workGiveUp = function (w) { end(w, 'room', true); };
  G.workById = function (id) { return id ? work(id) : null; };
  /* One more step of rock is out. */
  G.workDug = function (id, p) {
    var w = work(id), t = w && G.town(w.town), q = w && w.parts.filter(function (x) { return x.k === 'dig' && x.done < 1; })[0]; if (!q) return; q.done = 1; w.hands[p.id] = (w.hands[p.id] || 0) + 1; w.last = p.id; w.moved = G.S.tick;
    inTown(t, function () { say(w, 'part'); if (!left(w).length && !projectsOf(w).length && w.state === 'building') finish(w, t, leader(w) || p); });
  };
  /* Part of it is buried: n steps to dig once more. */
  G.workAgain = function (w, n, t) {
    return inTown(t, function () {
      var p = leader(w) || G.wanderers(t, 1)[0] || null, i; if (!p || hard(t)) return false; if (leader(w) !== p) w.heir = p.id; w.town = t.id; w.state = 'building'; w.want = 80; w.moved = w.began = G.S.tick; w.next = 0; w.told = w.half = 1; w.parts = w.parts.filter(function (q) { return q.k !== 'dig'; });
      for (i = 0; i < n; i++) w.parts.push({ k: 'dig', x: t.camp.x, y: t.camp.y, w: 1, h: 1, done: 0, build: null, tiles: 1 }); say(w, 'agreed'); return true;
    });
  };
  /* Not dreamed, but thought of: somebody has walked over the mountain once too often. */
  G.wishFromNeed = function (p, k, o, why) {
    return inTown(G.townOf(p), function () {
      var t = town(), w; if (G.workOf(p) || !WORK[k]) return null;
      w = Object.assign({ id: G.id(), k: k, town: t.id, name: '', by: p.id, byName: p.name, text: '', since: G.S.tick, state: 'wish', want: 68, friends: [], refused: 0, parts: [], began: null, finished: null, note: '', ripe: 30, next: 0, hands: {}, big: 0, dared: 1 }, o);
      w.name = christen(w); all().push(w); G.note(p, 'idea', icon(w), why, '', null); say(w, 'wish'); return w;
    });
  };
  var complete = G.complete; G.complete = function (pr, p) { if (!pr.work || !G._.pieceDone(pr, p)) complete(pr, p); };
  /* Anybody can carry a stone: to lend a hand with a piece one does not have to know how a thing is made (js/38-knowing.js). */
  ['canMake', 'someCan'].forEach(function (k) { var ask = G[k]; if (ask) G[k] = function (a, b) { return !!PART[k === 'canMake' ? b : a] || ask(a, b); }; });
  G.on('loaded', function () { if (G.S && !Array.isArray(G.S.works)) G.S.works = []; });
  G._works = { berth: berthFor, bigWater: bigWater, roadEnd: roadEnd, end: end, read: G.readWish, next: function (w, p) { more(w, p); }, ring: ring, wallParts: wallParts, planFor: planFor, wayOf: wayOf, suits: suits, thinks: thinks, hard: hard, finish: finish, begin: begin, stands: stands, build: building, icon: icon, decide: decide, tend: tend, overhaul: overhaul, part: PART };          // for tests
})();
