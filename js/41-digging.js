/* Garden of Two — digging. What lies in the open is used up one day, and then somebody goes down for the rest (js/24-ground.js knows what is there).

   A quarry, a mine and an oil well are buildings like others. As soon as one stands, it has a slice of the ground below it (S.mines), and a node of the kind
   'digging' in front of its entrance that holds what can be got at right now, so that everybody finds it the way they find a rock or a bush. Whoever works
   there goes inside, along the tunnels to the wall that has it, takes out a cell or two and comes back up with the load. When a vein ends, they drive a
   gallery to either side and then go deeper, as far as their gear reaches.

   Nobody thinks of any of this while there is stone lying about. The ideas come from need: G.digWish(id) says how much they are wanted right now. */
(function () {
  'use strict';
  var C = G.C, W = G.MINE.W, MID = G.MINE.MID, PIT = G.MINE.PIT, REACH = G.MINE.REACH, BELOW = G.BELOW;
  var KIND = { quarry: 'quarry', mine: 'mine', oil_well: 'well' };
  var IDEAS = ['quarry', 'mine', 'windlass', 'mine_lamp', 'mine_cart', 'mine_pump', 'oil_well', 'rock_drill', 'blasting', 'salted_fish', 'gem_ring'];
  var GEAR = { windlass: 'windlass', mine_lamp: 'lamp', mine_cart: 'cart', rock_drill: 'drill' };          // things from the stores that are set up in a mine and stay there
  var runs = {};                                                               // for every town: what it could not get lately. Never saved
  G.on('patched', function (e) { for (var k in runs) if (!e.mine[k]) delete runs[k]; });
  G.on('loaded', function () { runs = {}; var S = G.S; if (!Array.isArray(S.mines)) S.mines = []; S.mines.forEach(function (m) { m.inside = m.inside || []; m.loose = m.loose || {}; m.owed = m.owed || {}; if (m.wood === undefined) m.wood = m.k === 'mine' ? 6 + Math.round((m.heap || 0) / 8) : 0; }); if (G.defNode && G.art && !G.art.nodes.digging) G.defNode('digging', { sw: 16, sh: 16, flat: true, line: false, snow: false, draw: function () {} }); });

  /* ------------------------------------------------------------ small lookups */
  function known(id) { return !!G.S.known[id]; }
  function has(id) { return G.S.stock[id] || 0; }
  function person(id) { return G.byId(G.S.people, id); }
  function run(t) { return runs[t.id] || (runs[t.id] = { lack: {}, wish: {}, wishAt: -999 }); }
  function active(t, k) { var l = (G.S && G.S.mines) || [], out = [], i, m; for (i = 0; i < l.length; i++) { m = l[i]; if (m.town === t.id && !m.shut && (!k || m.k === k)) out.push(m); } return out; }
  function closed(m) { return !!m.shut || !!m.stuck || G.cal() < (m.air || 0); }
  var said = new Map();                                                        // the last few sentences of every kind, so that none comes back too soon
  function one(list) { var i = Math.floor(G.rnd() * list.length), old = said.get(list) || [], n = 0; while (old.indexOf(i) >= 0 && n++ < list.length) i = (i + 1) % list.length; old.push(i); if (old.length > list.length >> 1) old.shift(); said.set(list, old); return list[i]; }
  function called(t) { return t.name.replace(/^The /, 'the '); }
  function fill(s, o) { return s.replace(/\{(\w+)\}/g, function (a, k) { return o[k] === undefined ? a : o[k]; }); }
  function words(m, p, more) { var he = !p || p.sex !== 'f'; return Object.assign({ m: m.name, M: G.cap(m.name), t: called(G.town(m.town)), n: p ? p.name : 'Somebody', he: he ? 'he' : 'she', him: he ? 'him' : 'her', his: he ? 'his' : 'her', He: he ? 'He' : 'She', r: G.inWords(m.depth), R: G.cap(G.inWords(m.depth)) }, more || {}); }
  /* In the chronicle, and in the story of the place itself. small: only the second. */
  function tell(m, list, p, more, o) {
    var s = G.cap(fill(typeof list === 'string' ? list : one(list), words(m, p, more))); o = o || {};
    m.story.push({ t: G.S.tick, text: s }); if (m.story.length > 14) m.story.splice(1, 1);
    if (!o.small) G.log('dig', s, { who: p ? [p.id] : [], what: o.what || (m.k === 'well' ? 'oil_well' : m.k), big: !!o.big });
    return s;
  }
  function practice(p, k, n) { p.skill[k] = Math.min(100, (p.skill[k] || 0) + (100 - (p.skill[k] || 0)) * 0.012 * n * Math.max(0.05, G.share())); }

  /* ================================================================ a new place in the ground */
  /* The tile in front of it, where the way in begins. Other buildings keep off it by themselves. */
  function doorstep(b) {
    var l = [[b.x + (b.w >> 1), b.y + b.h]], i, n; for (i = 0; i < b.w; i++) l.push([b.x + i, b.y + b.h]); for (i = b.h - 1; i >= 0; i--) l.push([b.x - 1, b.y + i], [b.x + b.w, b.y + i]); for (i = 0; i < b.w; i++) l.push([b.x + i, b.y - 1]);
    for (i = 0; i < l.length; i++) { if (!G.canStand(l[i][0], l[i][1])) continue; n = G.nodeAt(l[i][0], l[i][1]); if (n && n.k !== 'digging') { if ((G.NODE[n.k] || {}).vein) continue; G.removeNode(n.id); } return { x: l[i][0], y: l[i][1] }; }
    return { x: b.x + (b.w >> 1), y: b.y + b.h };
  }
  function open(b) {
    var S = G.S, t = G.hereTown(), k = KIND[b.k], e = doorstep(b), p = person(b.by), g = G.person(b.by), x, i, y, m;
    m = { id: G.id(), k: k, build: b.id, town: t.id, cx: t.cx || 0, cy: t.cy || 0, x: e.x, y: e.y, name: G.naming.dig(k, g ? [g.name] : null, G.rnd(), t.name), by: b.by, byName: g ? g.name : 'Somebody', since: S.tick, w: W, h: k === 'quarry' ? PIT : G.MINE.H, dug: '', depth: 0, gear: k === 'mine' ? { props: true, ladder: true } : {}, water: null, inside: [], taken: {}, loose: {}, heap: 0, finds: [], story: [], fell: [], shut: null, rows: 2, hard: 3, next: 0, saw: {}, wood: G.INV[b.k].uses.log || 0, owed: {} };
    S.mines.push(m); limits(m);
    if (k === 'quarry') { for (y = 0; y < 2; y++) for (x = 9 + y; x <= 19 - y; x++) take(m, x, y, null, true); }
    else if (k === 'well') bore(m);
    else begin(m, t);
    x = Object.keys(m.saw).filter(function (q) { return BELOW[q] && q !== 'stone' && q !== 'clay' && q !== 'flint'; }).map(G.oreWord)[0];
    tell(m, k === 'mine' && !x ? OPENED.blind : dry(m) ? OPENED.dry : OPENED[k], p || g, { x: x || 'stone' }, { big: S.mines.filter(function (q) { return q.k === k; }).length === 1 });
    settle(m); G.emit('mine', { what: 'opened', mine: m, town: t }); return m;
  }
  /* A mine begins with a short shaft, and from there to the first vein it was dug for. */
  function begin(m, t) {
    var best = null, bs = 1e9, x, y, k, s, rows = Math.min(11, m.rows, G.waterRow(m) - 1), want = wanted(t);
    for (y = 1; y < rows; y++) for (x = MID - 9; x <= MID + 9; x++) { k = G.cellAt(m, x, y); if (!ORE[k] || G.CELL[k].hard > m.hard) continue; s = Math.abs(x - MID) + y * 0.7 + (want.indexOf(ORE[k]) >= 0 ? 0 : 7); if (s < bs) { bs = s; best = [x, y]; } }
    s = best ? Math.max(3, best[1] + 1) : 4; for (y = 0; y < s; y++) take(m, MID, y, null, true);
    if (best) for (x = MID; Math.abs(x - best[0]) > 1; ) { x += best[0] < x ? -1 : 1; take(m, x, best[1], null, true); }
  }
  function dry(m) { return m.k === 'well' && !(m.taken.oil > 0) && !(G.reach(m).have.oil >= 1); }          // a pipe in the ground, and nothing has ever come up
  function bore(m) {
    var y, x, hit = null; for (y = 3; y < m.h && !hit; y++) for (x = MID - 5; x <= MID + 5; x++) if (G.cellAt(m, x, y) === 'oil' && (!hit || Math.abs(x - MID) < Math.abs(hit[0] - MID))) hit = [x, y];
    for (y = 0; y < (hit ? hit[1] + (hit[0] === MID ? 0 : 1) : 24); y++) take(m, MID, y, null, true); m.loose = {}; if (hit) for (x = MID; Math.abs(x - hit[0]) > 1; ) { x += hit[0] < x ? -1 : 1; take(m, x, hit[1], null, true); }
  }
  var ORE = {}; Object.keys(BELOW).forEach(function (k) { if (k !== 'stone' && k !== 'clay' && k !== 'flint') ORE[BELOW[k]] = k; });

  /* How deep they can go here, and how hard a rock they can break. */
  function limits(m) {
    var g = m.gear, p = (G.townTool || G.toolFor)('mine').power, rows; g.powder = m.k === 'mine' && has('blasting') > 0; if (!g.powder) delete g.powder;
    m.hard = Math.max(p < 0.5 ? 2 : p < 2 ? 3 : p < 3 ? 4 : 5, g.drill || g.powder ? 6 : 0);
    rows = m.k === 'quarry' ? (p < 0.5 ? 2 : p < 2 ? 4 : PIT) : m.k === 'well' ? m.h : !(g.windlass && g.lamp) ? 12 : g.drill && known('light_bulb') ? 40 : g.pump || m.drained ? 30 : 20;
    m.rows = Math.max(m.rows || 0, rows);
  }
  /* The node at the entrance holds what can be got at right now. And the building shows how far along it is: b.look = {stage, heap, gear}. */
  function settle(m) {
    var t = G.byId(G.S.towns, m.town), n = G.mineNode(m), r = G.reach(m), k, b = G.byId(G.S.builds, m.build), here = G.hereTown(), v; if (!t) return;
    if (!n && !m.shut) { G.enterTown(t); n = G.addNode('digging', m.x, m.y, { mine: m.id, v: 0.5, have: {} }); G.enterTown(here); }
    if (n) for (k in G.NODE.digging.gives) { v = closed(m) ? 0 : Math.floor((bare(m) ? m.loose[k] : r.have[k]) || 0) || (G.overHas ? G.overHas(m, k) : 0); n.have[k] = v || (!closed(m) && r.more[k] && m.k === 'quarry' ? 1 : 0); }          // a quarry that needs clearing first still counts as a place to go
    if (b) b.look = { stage: m.k === 'quarry' ? (r.open < 44 ? 0 : r.open < 88 ? 1 : 2) : m.k === 'mine' ? (m.gear.cart || m.gear.pump || m.gear.drill ? 2 : m.gear.windlass ? 1 : 0) : known('generator') || known('engine') ? 1 : 0, heap: m.k === 'well' ? 0 : m.heap < 16 ? 0 : m.heap < 50 ? 1 : m.heap < 120 ? 2 : 3, gear: Object.assign({}, m.gear) };
  }
  /* Every building of these kinds has its place in the ground, and every place its building. */
  function match(t) {
    var S = G.S; S.builds.forEach(function (b) { if (KIND[b.k] && b.town === t.id && !G.mineAt(b.id)) open(b); });
    G.minesOf(t).forEach(function (m) { if (!m.shut && !G.byId(S.builds, m.build)) shut(m, true); });
  }
  G.on('new', stood); G.on('made', stood); G.on('learn', stood);
  function stood(e) { var t = G.hereTown(); if (t && G.S.mines && (KIND[e.id] || e.id === 'mine_pump')) { if (KIND[e.id]) match(t); else pumps(t); } }

  /* ================================================================ taking a cell out, and what may be behind it */
  function take(m, x, y, p, quiet, on) {
    var t = G.town(m.town), before = Object.assign({}, G.reach(m).have), k = G.digCell(m, x, y, on), r, i, c, id; if (!k) return null;
    if (k === 'cave') hollow(m, x, y, p, quiet); else if (k === 'bone' || k === 'lost') find(m, k, x, y, p, quiet);
    if (!quiet && k !== 'cave') charge(m, x, k);
    if (m.k === 'mine' && y >= G.waterRow(m) && m.water === null && !m.gear.pump && !m.drained) { m.water = G.waterRow(m); m.inside.forEach(function (e) { if (e.cy >= m.water) { e.cx = MID; e.cy = Math.max(0, m.water - 1); } }); if (!quiet) { tell(m, WATER, p, { r: G.inWords(m.water) }); G.emit('mine', { what: 'water', mine: m, town: t }); } }
    r = G.reach(m);
    for (id in r.have) if (!before[id] && !m.saw[id] && r.have[id] > 0) {
      m.saw[id] = 1; if (id === 'stone' || id === 'clay' || id === 'flint') continue;
      if (!quiet) { tell(m, id === 'salt' ? SALT : id === 'gem' ? GEMS : SEEN, p, { x: G.oreWord(id), r: G.inWords(y + 1) }, { what: id, small: id !== 'salt' && id !== 'gem' && id !== 'gold' && !lacking(t, id) }); G.emit('mine', { what: 'seen', mine: m, town: t, item: id }); if (p) p.need.joy = Math.min(100, p.need.joy + 12); }
    }
    for (id in before) if (before[id] >= 1 && !(r.have[id] >= 1) && ORE[BELOW[id]] && !quiet) G.emit('drained', { node: G.mineNode(m), item: id, town: t, mine: m });
    c = m.depth; if (!quiet && m.k === 'mine' && c > 9 && c % 10 === 0 && (m.told || 0) < c) { m.told = c; tell(m, DEEPER, p, null, { small: G.minesOf(t).some(function (q) { return q !== m && q.depth >= c; }) }); G.emit('mine', { what: 'deeper', mine: m, town: t }); }
    G.emit('dug', { mine: m, cx: x, cy: y, cell: k }); return k;
  }
  /* Somebody breaks through into a hollow. All of it is open at once. */
  function hollow(m, x, y, p, quiet) {
    var q = [[x, y]], i, c, d, n = 1, bright = false; for (i = 0; i < q.length && n < 60; i++) for (d = 0; d < 4; d++) { c = [q[i][0] + [1, -1, 0, 0][d], q[i][1] + [0, 0, 1, -1][d]]; if (G.cellAt(m, c[0], c[1]) === 'gem') bright = true; if (G.cellAt(m, c[0], c[1]) === 'cave' && !G.isDug(m, c[0], c[1])) { G.digCell(m, c[0], c[1]); q.push(c); n++; } }
    if (n > 2) note(m, bright ? 'crystal' : 'cave', p, bright ? CRYSTAL : HOLLOW, quiet);
  }
  function find(m, k, x, y, p, quiet) {
    var i, d, near = m.finds.some(function (f) { return f.k === k && f.x !== undefined && Math.abs(f.x - x) < 9 && Math.abs(f.y - y) < 5; }), kid; if (near) return;
    if (k === 'bone') note(m, 'bone', p, BONE, quiet, x, y);
    else { kid = G.pick(G.folk().filter(function (q) { return !p || q.id !== p.id; })) || p; note(m, 'lost', p, G.date().year > 45 ? LOST.concat(POT) : LOST, quiet, x, y, { k: kid ? kid.name : 'nobody' }); }
  }
  function note(m, k, p, list, quiet, x, y, more) {
    var s = quiet ? null : tell(m, list, p, more, { big: k === 'bone' || k === 'crystal' }), g = p || G.person(m.by); if (quiet) { s = G.cap(fill(one(list), words(m, g, more))); m.story.push({ t: G.S.tick, text: s }); }
    m.finds.push({ k: k, t: G.S.tick, who: g ? g.id : null, words: s, x: x, y: y }); if (m.finds.length > 8) m.finds.shift();
    if (p) { p.need.joy = Math.min(100, p.need.joy + 25); if (G.wonder) G.wonder(p, k === 'bone' ? 'found' : 'stars', 9); G.bother(p, 'learn', 14); G.note(p, 'wonder', k === 'bone' ? 'bone' : k === 'lost' ? 'pot' : 'ui_star', s, '', null); }
    G.folk().forEach(function (q) { if (q !== p && G.age(q) > 5) q.need.joy = Math.min(100, q.need.joy + 5); });
    G.emit('mine', { what: 'find', mine: m, town: G.town(m.town), find: k });
  }
  /* ================================================================ wood
     Whatever holds up a mine has been a tree. Every few cells of tunnel need posts and a beam, more of them in soft ground than in rock; every new row of the shaft needs a
     piece of ladder, and a cart needs something to run on. It comes out of the stores of the town. m.owed: what has been dug and not been propped up yet, counted in logs,
     sticks, cords and planks. m.wood: the logs that are down there by now. A quarry is open to the sky and needs none. */
  var SOFT = { earth: 1, clay: 1, gravel: 1 }, SPARE = { stick: 6, cord: 1, log: 0, plank: 0 }, LATE = 1.5, RISKY = 5;       // so many logs behind, and nobody sensible goes on; and then nobody at all
  function charge(m, x, kind) {
    var o = m.owed; if (m.k !== 'mine') return; o.log = (o.log || 0) + (SOFT[kind] ? 1 / 5.5 : 1 / 9);
    if (x === MID) { o.stick = (o.stick || 0) + 2; o.cord = (o.cord || 0) + 0.2; } else if (m.gear.cart) o.plank = (o.plank || 0) + 0.125;
  }
  function pay(m) {
    var o = m.owed, k, n, was = Math.round(m.wood / 3), now; if (m.k !== 'mine') return;
    for (k in o) { n = Math.min(Math.floor(o[k]), Math.floor(has(k) - SPARE[k])); if (n > 0) { G.addStock(k, -n); o[k] = Math.round((o[k] - n) * 1000) / 1000; m.wood += k === 'log' ? n : k === 'plank' ? n / 2 : 0; } }
    now = Math.round(m.wood / 3); [10, 20, 35, 60, 90, 130].forEach(function (z) { if (was < z && now >= z) tell(m, TREES, G.pick(grown()), { w: G.inWords(now), W: G.cap(G.inWords(now)) }, { small: z < 20 }); });
  }
  function bare(m) { var n = m.k === 'mine' ? m.owed.log || 0 : 0; return n >= RISKY || n >= LATE && !(G.cal() < (m.dare || 0)); }
  /* What the mines of a town are waiting for: {id: how many}, for the list of jobs. */
  G.digNeeds = function (t) {
    var out = {}; active(t, 'mine').forEach(function (m) { var k, n; if (m.idle > C.YEAR) return; for (k in m.owed) { n = Math.min(k === 'log' ? 8 : 10, Math.floor(m.owed[k] + (k === 'log' ? 0.6 : 0))); if (n > 0 && (k !== 'plank' || known('plank'))) out[k] = (out[k] || 0) + n; } });
    return out;
  };
  /* When there is none, they wait. After a while somebody does not. */
  function waiting(m) {
    if (!((m.owed.log || 0) >= LATE)) { m.short = 0; return; } var p; m.short = (m.short || 0) + G.today().passed; if (G.cal() < (m.dare || 0)) return;
    if (m.short > 40 && !m.sat) { m.sat = 1; tell(m, WAIT, G.pick(grown()), null, { small: G.since(m.satAt || -1e9) < 6 }); m.satAt = G.S.tick; }
    if (m.short > 25 && G.rare(0.16)) { p = grown().filter(function (q) { return q.trait.careful < 0.6 && !q.sick; }).sort(function (a, b) { return a.trait.careful - b.trait.careful; })[0]; if (p) { m.dare = Math.round(G.cal() + 50 * C.DAY); m.sat = 0; tell(m, DARE, p, null, { small: G.since(m.dared || -1e9) < 5 }); m.dared = G.S.tick; } }
  }

  /* For whoever takes something from the entrance without going in: what lies ready first, then straight from the wall. */
  var takeAbove = G.takeFrom;
  G.takeFrom = function (node, item, n) {
    if (!node || node.k !== 'digging') return takeAbove.call(G, node, item, n);
    var m = G.byId(G.S.mines || [], node.mine), got = 0, c, tries = 0; if (!m || closed(m)) return 0; n = Math.floor(n);
    while (got < n && tries++ < 40) { if ((m.loose[item] || 0) >= 1) { c = Math.min(n - got, Math.floor(m.loose[item])); got += c; m.loose[item] -= c; if (!(m.loose[item] > 0)) delete m.loose[item]; continue; } c = aim(m, item, { cx: MID, cy: 0 }) || (m.k === 'quarry' && G.reach(m).more[item] ? forward(m, item) : null); if (!c) break; take(m, c[0], c[1], null, false, item); }
    settle(m); return got;
  };

  /* ================================================================ which cell next */
  function busy(m, x, y, id) { return m.inside.some(function (e) { return e.id !== id && e.to && e.to[0] === x && e.to[1] === y; }); }
  /* The nearest cell in the walls that has it: this is how a vein is followed. */
  function aim(m, item, e) {
    var r = G.reach(m), best = null, bs = 1e9; if (!item) return null;
    r.edge.forEach(function (c) { var s; if (!c[3] || !(G.CELL[c[2]].gives[item] > 0) || busy(m, c[0], c[1], e.id) || (m.k === 'mine' && c[2] !== BELOW[item])) return; s = Math.abs(c[0] - e.cx) + Math.abs(c[1] - e.cy) * 0.8; if (s < bs) { bs = s; best = c; } });
    return best;
  }
  function okay(m, x, y, rows) { if (x < 1 || x > W - 2 || y < 1 || y >= rows || G.isDug(m, x, y)) return false; var k = G.cellAt(m, x, y); return k !== 'water' && G.CELL[k].hard <= m.hard; }
  /* The next piece of tunnel when nothing they want can be seen: what has come down is cleared first; then galleries to both sides on the lowest level; then deeper;
     then all the way out on every level. In a quarry: down first, as far as the steps allow, then wider. */
  function forward(m, item) {
    var r = G.reach(m), rows = Math.min(m.rows, m.h, m.water === null ? 99 : m.water), deep = 0, L, list = [], i, q, pass, best = null, bs = -1e9, kind = BELOW[item];
    if (m.k === 'quarry') { r.edge.forEach(function (c) { if (busy(m, c[0], c[1])) return; var s = c[1] * 3 - Math.abs(c[0] - MID) * 0.3 + G.hash(c[0], c[1], m.id) + (c[2] === kind ? 1 : 0); if (s > bs) { bs = s; best = c; } }); return best; }
    if (m.k === 'well') return null;
    for (i = 0; i < r.edge.length; i++) if (r.edge[i][3] && r.edge[i][2] === 'gravel' && m.fell.some(function (f) { return f.cx === r.edge[i][0] && f.cy === r.edge[i][1]; })) return r.edge[i];
    while (deep < m.h && r.dist[deep * W + MID] >= 0) deep++;
    for (L = 3; L < deep; L += 4) list.push(L);
    for (pass = 0; pass < 2; pass++) {
      for (i = list.length - 1; i >= 0; i--) { q = side(m, r, list[i], pass ? 13 : 8, rows, kind); if (q && !busy(m, q[0], q[1])) return q; if (!pass) break; }
      if (!pass && deep < rows && !busy(m, MID, deep)) return [MID, deep, G.cellAt(m, MID, deep), true];
    }
    return null;
  }
  function side(m, r, row, len, rows, kind) {
    var dirs, k, h, q, x, y, best = 99, sign = 0;
    if (kind && G.hash(m.id, row, 5) < 0.72) for (y = Math.max(1, row - 2); y <= row + 2; y++) for (x = 1; x < W - 1; x++) if (Math.abs(x - MID) < best && !G.isDug(m, x, y) && G.cellAt(m, x, y) === kind) { best = Math.abs(x - MID); sign = x < MID ? -1 : 1; }          // there are signs, for those who can read them
    dirs = sign ? [sign, -sign] : G.hash(m.id, row, 6) < 0.5 ? [1, -1] : [-1, 1];
    for (k = 0; k < 2; k++) { h = head(r, row, dirs[k]); if (Math.abs(h[0] - MID) >= len) continue; q = onward(m, r, h, row, dirs[k], rows); if (q) return q; }
    return null;
  }
  function head(r, row, dir) {                                                 // how far the gallery on this level has come to one side
    var x = MID, y = row, d = r.dist, n = 0; function is(a, b) { return a >= 0 && a < W && b >= 0 && d[b * W + a] >= 0; }
    while (n++ < 40) { if (is(x + dir, y)) { x += dir; continue; } if (y - 1 >= row - 1 && is(x, y - 1) && is(x + dir, y - 1)) { y--; x += dir; continue; } if (y + 1 <= row + 1 && is(x, y + 1) && is(x + dir, y + 1)) { y++; x += dir; continue; } break; }
    return [x, y];
  }
  function onward(m, r, h, row, dir, rows) {
    var x = h[0], y = h[1], up = G.hash(x, row, m.id + 3) < 0.5 ? -1 : 1, i, d, bend = G.hash(x, row, m.id + 4) < 0.17;
    function go(d) { if (Math.abs(y + d - row) > 1) return null; if (G.isDug(m, x, y + d)) return okay(m, x + dir, y + d, rows) ? [x + dir, y + d] : null; return okay(m, x, y + d, rows) && (okay(m, x + dir, y + d, rows) || G.isDug(m, x + dir, y + d)) ? [x, y + d] : null; }
    if (okay(m, x + dir, y, rows) && !(bend && go(up))) return [x + dir, y];
    return go(up) || go(-up);
  }
  /* Is there anything left to look for down there? */
  G._.canDelve = function (m, item) { return m.k !== 'well' && !m.shut && !!forward(m, item); };

  /* ================================================================ working down there
     ['pick', node, item, how many, tool, how many cells to drive on if there is nothing in sight]. The state is in the act: a.dig = {m, st, way, at, cell, t, n}. */
  function room(m) { return m.k === 'quarry' ? 4 : m.k === 'well' ? 1 : 2 + (m.gear.windlass ? 1 : 0) + (m.gear.cart ? 1 : 0); }
  G.roomIn = function (node) {                                                 // is there room for one more after this one?
    var m = node && node.k === 'digging' && G.byId(G.S.mines || [], node.mine); if (!m) return false;
    return G.folk().filter(function (p) { return p.act && p.act.node === node.id; }).length + 1 < room(m);
  };
  function effort(m, c) { var k = G.cellAt(m, c[0], c[1]), h = G.CELL[k].hard, n = 10 + 14 * h + (ORE[k] ? 22 : 0); return h > m.hard ? n * 3 : h > 4 && (m.gear.powder || m.gear.drill) ? n * 0.45 : n; }
  function pace(p, tool) {
    var a = G.age(p), v = (a < 18 ? 0.85 : a < 60 ? 1 : 0.75) * (p.need.food < 15 || p.need.rest < 12 ? 0.7 : 1);
    return (1 + 0.05 * G.level('gather')) * (0.75 + (p.skill.gather || 0) * 0.008) * v * ((mineOfAct(p) || {}).dim ? 0.75 : 1) * (G.rulePace ? G.rulePace('gather') : 1) * Math.max(0.5, G.toolFor('mine').power, G.toolFor('dig').power * 0.6);
  }
  function mineOfAct(p) { return p.act && p.act.dig ? G.byId(G.S.mines, p.act.dig.m) : null; }
  function entry(m, p) { return G.byId(m.inside, p.id); }
  function out(p, m) { var e = m && entry(m, p); if (e) m.inside.splice(m.inside.indexOf(e), 1); if (!m || p.in === m.build) p.in = null; }
  function load(p, m, item, want) { var n = p.carry && p.carry.id === item ? p.carry.n : 0, g = Math.min(want - n, Math.floor(m.loose[item] || 0)); if (g < 1 || (p.carry && p.carry.id !== item)) return false; m.loose[item] -= g; if (!(m.loose[item] > 0)) delete m.loose[item]; p.carry = { id: item, n: n + g }; return true; }
  G.digStep = function (p, a, s, node) {
    var S = G.S, m = node && G.byId(S.mines || [], node.mine), item = s[2], want = s[3], tool = s[4], push = s[5] || 0, d = a.dig, t = S.tick % C.DAY, e, tired;
    if (m && d && d.far) m = G.byId(S.mines, d.m) || m;                        // gone through to another mine: js/42-under.js
    if (!m || m.shut) { if (m) out(p, m); return p.carry ? 1 : -1; }
    if (!d || d.m !== m.id) d = a.dig = { m: m.id, st: 'pile', t: 0, n: 0 };
    a.spent = (a.spent || 0) + 1; e = entry(m, p);
    if (d.st === 'pile') {
      p.pose = 'work'; p.tool = tool;
      if (m.k === 'well') return draw(p, a, m, item, want);
      if (push >= 0 && (m.loose[item] || 0) >= 1 && (!p.carry || p.carry.n < want)) { if (++d.t < 5) return 0; d.t = 0; load(p, m, item, (p.carry ? p.carry.n : 0) + 1); return 0; }
      if (p.carry && p.carry.n >= want && push >= 0) return done(p, a, m, item, want);
      if (push >= 0) { pay(m); if (bare(m)) { settle(m); if (!p.carry && G.chance(0.25)) G.noteFeeling(p, 'wood', 'log', fill(G.pick(POSTS), words(m, p))); } }
      if (push >= 0 ? closed(m) || bare(m) || t > C.DUSK || t < 8 : !m.stuck) return p.carry ? done(p, a, m, item, want) : -1;
      p.in = m.build; m.inside.push(e = { id: p.id, cx: MID, cy: 0, item: item || null, st: 'walk' }); if (m.inside.length === 1) G.fx('puff', m.x + 0.5, m.y + 0.3); if (m.gear.lamp && G._.lampFat) { if (G._.lampFat()) delete m.dim; else m.dim = 1; }          // wax or fat for the lamp, or down into the dark with one hand on the wall
      a.label = push < 0 ? 'Digging in ' + m.name + ', as fast as they can' : (m.k === 'quarry' ? 'Down in ' : 'Deep in ') + m.name + (item ? ', after ' + G.oreWord(item) : '');
      return next(p, a, m, e, item, push);
    }
    p.pose = 'work'; p.tool = tool; if (p.in !== m.build) p.in = m.build; if (!e) { m.inside.push(e = { id: p.id, cx: MID, cy: 0, item: item || null, st: 'walk' }); d.st = 'back'; d.way = [[MID, 0]]; d.at = 0; }
    if (m.stuck && m.stuck.ids.indexOf(p.id) >= 0) { p.pose = 'sit'; e.st = 'wait'; if (S.tick - m.stuck.since > C.DAY * 1.1) free(m, null); return 0; }          // sitting in the dark and listening
    if (d.st === 'walk' || d.st === 'back') {
      if (++d.t < (d.way[d.at] && d.way[d.at][1] !== e.cy ? (m.gear.windlass && d.st === 'back' ? 3 : 4) : m.gear.cart ? 2 : 3)) return 0;
      d.t = 0; if (d.at < d.way.length) { e.cx = d.way[d.at][0]; e.cy = d.way[d.at][1]; d.at++; return 0; }
      if (d.st === 'back') { out(p, m); return push < 0 ? 1 : done(p, a, m, item, want); }
      d.st = 'work'; e.st = 'dig'; d.t = d.cell ? effort(m, d.cell) : 0; return 0;
    }
    if (a.bore || d.over) return G.atMouth(p, a, m, e);                       // at the mouth of a gallery
    if (push < 0) {                                                          // somebody is on the other side of this
      if (!m.stuck) return home(p, a, m, e); m.stuck.work -= pace(p, tool); if (m.stuck.work <= 0) { free(m, p); return home(p, a, m, e); } return 0;
    }
    if (!d.cell || G.isDug(m, d.cell[0], d.cell[1])) return next(p, a, m, e, item, push);
    d.t -= pace(p, tool); if (d.t > 0) return 0;
    var k = take(m, d.cell[0], d.cell[1], p, false, item), n = (k && G.CELL[k].gives[item]) || 0, i; d.n++; d.got = (d.got || 0) + n;
    for (i = Math.max(1, n); tool && G.useTool && i > 0; i--) G.useTool(tool);                                  // a pick wears down here as it does above
    if (m.gear.powder && G.CELL[k || 'earth'].hard > 4 && G.chance(Math.max(0.04, G.share()))) { G.addStock('blasting', -1); limits(m); }
    pay(m); settle(m); if (!m.stuck && m.due && befall(m, p)) return 0;
    if (S.people.indexOf(p) < 0) return 0;
    tired = p.need.food < 13 || p.need.water < 13 || p.need.rest < 10 || t > C.DUSK + 24 || closed(m) || bare(m);
    return tired || (d.got || 0) + (p.carry ? p.carry.n : 0) >= want && !(push && d.n < push && !(m.loose[item] >= 1)) ? home(p, a, m, e) : next(p, a, m, e, item, push);
  };
  function next(p, a, m, e, item, push) {
    var d = a.dig, c = null, way; if (a.bore) return G.toBore(p, a, m, e) ? 0 : home(p, a, m, e); if (push < 0) { if (!m.stuck) return home(p, a, m, e); way = G.reach(m).edge; c = m.stuck.cells.filter(function (q) { return way.some(function (z) { return z[0] === q[0] && z[1] === q[1]; }); })[0] || [MID, 1]; }
    else { c = aim(m, item, e); if (!c && item && G.overTo && G.overTo(p, a, m, e, item)) return 0; if (!c && (d.n < push || m.k === 'quarry' && d.n < 7 && (push || G.reach(m).more[item]))) c = forward(m, item); }
    way = c && G.wayDown(m, c[0], c[1]); if (!way) return home(p, a, m, e);
    d.cell = push < 0 ? null : [c[0], c[1]]; e.to = [c[0], c[1]]; e.st = 'walk'; d.st = 'walk'; d.t = 0; d.at = 0; d.way = shortcut(way, e); return 0;
  }
  /* From where somebody is to the next wall: the part of the way that is new. */
  function shortcut(way, e) { for (var i = way.length - 1; i >= 0; i--) if (way[i][0] === e.cx && way[i][1] === e.cy) return way.slice(i + 1); return Math.abs(way[way.length - 1][0] - e.cx) + Math.abs(way[way.length - 1][1] - e.cy) < 6 ? way.slice(-1) : way; }
  function home(p, a, m, e) { var d = a.dig, w = G.wayDown(m, e.cx, e.cy) || [[MID, 0]]; d.st = 'back'; e.st = 'back'; e.to = null; d.t = 0; d.at = 0; d.way = w.slice(0, -1).reverse(); return 0; }
  /* Up in the light again, with whatever there is. */
  function done(p, a, m, item, want) {
    var cap = G.carryCap(p), n; p.in = null; if (a.dig && a.dig.far) { p.x = p.px = m.x + 0.5; p.y = p.py = m.y + 0.5; } load(p, m, item, want);          // in here, and out there
    if (!p.carry) { n = has('stone') < 6 + G.ownFolk().length * 0.4 ? 'stone' : has('clay') < 4 ? 'clay' : null; if (n && (m.loose[n] || 0) >= 2) load(p, m, n, cap); }
    if (a.dig && a.dig.n) { practice(p, 'gather', 1.5); G.bother(p, 'gather', a.spent / 16); if (m.k === 'mine') { G.bother(p, 'carry', Math.min(9, m.depth * (m.gear.windlass ? 0.25 : 0.6))); if (!m.gear.lamp) G.bother(p, 'craft', 3); feeling(p, m); } }
    m.worked = G.S.tick; settle(m); return p.carry || (a.dig && a.dig.n) ? 1 : -1;
  }
  function draw(p, a, m, item, want) {                                          // at a well nobody goes down: it comes up
    var d = a.dig, c; if (++d.t < 9 / (known('generator') || known('engine') ? 2 : 1)) return 0; d.t = 0;
    if (!((m.loose.oil || 0) >= 1)) { c = aim(m, 'oil', { cx: MID, cy: m.depth }); if (!c || closed(m)) return p.carry ? done(p, a, m, item, want) : -1; take(m, c[0], c[1], p, true, 'oil'); }
    load(p, m, 'oil', (p.carry ? p.carry.n : 0) + 1); if (p.carry && p.carry.n >= want) { m.worked = G.S.tick; settle(m); return 1; } return 0;
  }
  /* Whoever was called away, fell ill or went to sea is not down there anymore. Called every tick. */
  G.minesTick = function () {
    var l = G.S.mines, i, j, m, e, p; if (!l) return;
    for (i = 0; i < l.length; i++) {
      m = l[i]; if (!G.owns(m.town)) continue; if (!m.inside.length) { if (m.stuck) m.stuck = null; continue; }
      for (j = m.inside.length - 1; j >= 0; j--) { e = m.inside[j]; p = person(e.id); if (p && p.in === m.build && p.act && p.act.dig && p.act.dig.m === m.id && !p.at) continue; m.inside.splice(j, 1); if (p && p.in === m.build) p.in = null; if (m.stuck && m.stuck.ids.indexOf(e.id) >= 0) { m.stuck.ids.splice(m.stuck.ids.indexOf(e.id), 1); if (!m.stuck.ids.length) { m.stuck = null; settle(m); } } }
    }
  };

  /* ================================================================ what the village needs from down there */
  /* Called from the list of jobs whenever something from the ground cannot be had at all. */
  G.lacking = function (t, ids, n, u, goal) { for (var i = 0; i < ids.length; i++) if (BELOW[ids[i]]) run(t).lack[ids[i]] = { at: G.S.tick, u: u, n: n, goal: goal || null }; };
  function lacking(t, item) { var q = run(t).lack[item]; return !!q && G.S.tick - q.at < C.DAY * 1.5 && G.S.tick >= q.at; }
  /* What each thing is needed for, and how much of it a town would like to have within reach. */
  var USE = { stone: [function () { return true; }, 9, 0.9], copper_ore: ['copper', 9, 0.15], tin_ore: ['bronze', 4, 0.05], iron_ore: ['iron', 10, 0.2], coal: ['steel', 14, 0.3], gold: ['gold_ring', 2, 0], oil: ['engine', 7, 0.1] };
  function uses(item) { var u = USE[item]; return !!u && (typeof u[0] === 'string' ? known(u[0]) : u[0]()); }
  /* 0: there is enough of it lying about. 1: nothing left within reach. */
  function pinch(t, item) { var u = USE[item], want; if (!u) return 0; want = u[1] + u[2] * G.ownFolk().length; return G.clamp(1 - G.leftFor(t, item).open / want, 0, 1); }
  G._.pinchOf = pinch;
  var ORES = ['copper_ore', 'tin_ore', 'iron_ore', 'coal', 'gold'];
  function wanted(t) {
    var l = [], w = {}, i, x; for (i = 0; i < 5; i++) { x = ORES[i]; if (lacking(t, x) || uses(x) && pinch(t, x) > 0.4) l.push(x); } if (l.length > 1) { for (i = 0; i < l.length; i++) w[l[i]] = worth(t, l[i]); l.sort(function (a, b) { return w[b] - w[a]; }); } return l;
  }
  function worth(t, x) { return (lacking(t, x) ? 3 : 0) + pinch(t, x) + ({ iron_ore: 0.3, copper_ore: 0.2, tin_ore: 0.25, coal: 0.1 }[x] || 0); }
  /* How much a town could use each of these inventions right now: 0 means that nobody would think of it. */
  G.digWish = function (id) {
    var t = G.hereTown(), r = t && run(t); if (!t || !G.S.mines) return 0;
    if (G.S.tick - r.wishAt > 240 || G.S.tick < r.wishAt) { r.wish = {}; r.wishAt = G.S.tick; }
    if (r.wish[id] === undefined) r.wish[id] = wish(t, id);
    return r.wish[id] * lasted(t, id);
  };
  /* Nobody thinks of digging on the first bad day. The need has to last for a while. */
  function lasted(t, id) { var d = t.dig && t.dig[id]; return d === undefined ? 0 : G.clamp((G.cal() - d) / C.DAY / C.YEAR - 0.35, 0, 1); }
  function wish(t, id) {
    var m = active(t, 'mine'), s, l;
    switch (id) {
      case 'quarry': s = pinch(t, 'stone'); return (s > 0.3 || lacking(t, 'stone')) && bestPit(t) ? 1 + 2.5 * s + (lacking(t, 'stone') ? 1.5 : 0) : 0;
      case 'mine': l = wanted(t); return l.length ? 1 + 2 * pinch(t, l[0]) + (lacking(t, l[0]) ? 1.5 : 0) : 0;
      case 'windlass': case 'mine_lamp': return m.some(function (q) { return q.depth > 7; }) ? 2 : m.length ? 0.6 : 0;
      case 'mine_cart': return m.some(function (q) { return G.reach(q).open > 32; }) ? 1.6 : 0;
      case 'mine_pump': return m.some(function (q) { return q.water !== null; }) ? 2.5 : m.some(function (q) { return q.depth > 17; }) ? 1.5 : 0;
      case 'rock_drill': return m.some(function (q) { return q.depth > 23; }) ? 2 : m.length ? 0.8 : 0;
      case 'blasting': return known('gunpowder') && m.some(function (q) { return q.depth > 11; }) ? 1.4 : 0;
      case 'oil_well': s = pinch(t, 'oil'); return known('steel') && G.bodiesOf(t, 'oil', 38).length && (lacking(t, 'oil') || known('engine') && s > 0.4) ? 1 + 2 * s : 0;
      case 'salted_fish': return G.gettable('salt') ? 1.2 : 0;
      case 'gem_ring': return G.gettable('gem') ? 1.2 : 0;
    }
    return 0;
  }
  /* A vein has ended, and there is work that needs more of it: somebody goes and drives the gallery on. About three dozen cells a year, however many of its days are lived. */
  var CELLS = 36;
  G.digJobs = function (t, jobs) {
    var S = G.S, all = active(t, 'mine'), l = [], r = run(t), x, q, m, i, was; for (i = 0; i < all.length; i++) { m = all[i]; was = bare(m); pay(m); if (was && !bare(m)) settle(m); if (!closed(m) && !bare(m) && G.cal() >= (m.next || 0)) l.push(m); } if (!l.length) return;
    function put(x, u, goal) {
      var i, h, top = -1e9; for (m = null, i = 0; i < l.length; i++) if (!l[i].driving || l[i].driving < S.tick - 300) { h = l.length > 1 ? hope(l[i], x) : 0; if (h > top) { top = h; m = l[i]; } } if (!m) return false;          // where there is the most hope for it
      var g = r.go || (r.go = {}), key = m.id + x; if (!g[key] || S.tick - g[key].at > 120 || S.tick < g[key].at) g[key] = { at: S.tick, ok: !!forward(m, x) };          // looked at now and then, not every time somebody asks for work
      if (g[key].ok) jobs.push({ k: 'delve', mine: m.id, id: x, u: u, goal: goal, n: 1 }); return g[key].ok;
    }
    for (x in r.lack) if ((q = r.lack[x]).at === S.tick && x !== 'oil' && x !== 'clay' && x !== 'flint') put(x, Math.min(64, q.u + 4), q.goal);
    if (!jobs.some(function (j) { return j.k === 'delve'; })) wanted(t).some(function (x) { return !(G.leftFor(t, x).below >= 6) && put(x, 30, null); });
  };
  function hope(m, x) { var n = G.cellsBelow(m, BELOW[x], m.rows, 13); return (m.saw[x] ? 3 : 0) + (n ? 2 + Math.min(3, n / 6) : 0) * (0.6 + 0.8 * G.hash(m.id, x.length, 7)) + m.depth * 0.02; }
  G.digJob = function (p, j) {
    if (j.k !== 'delve') return null;
    var m = G.byId(G.S.mines, j.mine), n = m && G.mineNode(m), tool = G.toolFor('mine').id, b = G.built('stock')[0], c = G.S.map.camp, cells; if (n && !tool && !closed(m) && G.rackEmpty && G.age(p) > 13 && !p.preg) return G.rackEmpty(p, 'mine', j);          // every pick is out: js/43-gear.js
    if (!n || closed(m) || !tool || G.age(p) < 14 || p.preg || m.inside.length >= room(m)) return null;
    j.done = true; m.driving = G.S.tick; cells = 9; m.next = Math.round(G.cal() + cells / CELLS * C.DAY * C.YEAR * 0.92);
    return { type: 'dig', label: 'Looking for ' + G.oreWord(j.id) + ' in ' + m.name, steps: [['go', n.x, n.y, 1, 1, 1], ['pick', n.id, j.id, G.carryCap(p), tool, cells], b ? ['go', b.x, b.y, b.w, b.h, 1] : ['go', c.x, c.y, 1, 1, 1], ['do', 'drop']], i: 0, n: 0, goal: j.goal || null, node: n.id, skill: 'gather' };
  };

  /* Has it been some years since they last began one? A new hole needs time to show what is in it. */
  function rested(t, k, years) { return !G.minesOf(t).some(function (m) { return m.k === k && (G.since(m.since) < years || G.S.tick - m.since < C.DAY * 6); }); }
  /* What a town that knows how builds again. {k, why} or null. */
  G.digPlan = function (t) {
    var l = active(t), q = l.filter(function (m) { return m.k === 'quarry'; }), m = l.filter(function (x) { return x.k === 'mine'; }), x, n = called(t);
    if (!G.S.mines) return null; function no(k) { return G.S.projects.some(function (p) { return p.what === k; }); }
    if (known('quarry') && !no('quarry') && q.length < 3 && (pinch(t, 'stone') > 0.35 || lacking(t, 'stone')) && !q.some(function (z) { return (G.reach(z).have.stone || 0) + (G.reach(z).rest.stone || 0) > 12; }) && rested(t, 'quarry', 4) && bestPit(t)) return { k: 'quarry', why: q.length || G.minesOf(t).some(function (z) { return z.k === 'quarry'; }) ? 'The old steps have given what they had, and ' + n + ' still needs stone.' : 'There is hardly a stone left lying about near ' + n + '.' };
    if (known('mine') && !no('mine') && m.length < 3) { x = wanted(t).filter(function (z) { return !m.some(function (y) { return (G.reach(y).have[z] || 0) >= 3 || G._.canDelve(y, z) && G.since(y.since) < 12; }) && !(G.leftFor(t, z).open >= 5); })[0]; if (x && rested(t, 'mine', 5)) return { k: 'mine', why: 'The last ' + G.oreWord(x) + ' that could be picked up near ' + n + ' has been picked up.' }; }
    if (known('mine_pump') && !no('mine_pump') && m.some(function (z) { return z.water !== null || z.depth > 17 && !z.gear.pump; }) && G.built('mine_pump').length < m.length) return { k: 'mine_pump', why: 'The best of it lies under water.' };
    if (known('oil_well') && !no('oil_well') && l.filter(function (z) { return z.k === 'well'; }).length < 2 && (uses('oil') && pinch(t, 'oil') > 0.5 || lacking(t, 'oil')) && !l.some(function (z) { return z.k === 'well' && (G.reach(z).have.oil || 0) > 10; }) && rested(t, 'well', 2 + 12 * G.minesOf(t).filter(dry).length)) return { k: 'oil_well', why: 'The puddles are empty, and everything that rattles in ' + n + ' wants oil.' };
    return null;
  };

  /* ================================================================ where to begin
     The best spot anybody knows of: for a quarry, where rock lies close under the grass, not too far from the fire; for a mine, where a vein goes into the ground. */
  function bestPit(t) {                                                          // looked for once in a while; null when there is nothing but earth and clay around the town
    var r = run(t), c = t.camp, m = G.S.map, best = null, bs = -1e9, x, y, d, k, s, n; if (r.pit !== undefined && G.S.tick - r.pitAt < C.DAY * 6 && G.S.tick >= r.pitAt) return r.pit;
    for (y = Math.max(4, c.y - 32); y <= Math.min(m.h - 5, c.y + 32); y += 2) for (x = Math.max(4, c.x - 34); x <= Math.min(m.w - 5, c.x + 34); x += 3) {
      d = G.dist(x, y, c.x, c.y); if (d < 9 || d > 33 || !m.seen[y * m.w + x] || !G.canStand(x, y)) continue; k = G.tileAt(x, y); if (k === G.T.GARDEN || k === G.T.SAND || k === G.T.SHALLOW) continue;
      n = G.pitBelow(t, x, y, PIT); if (n < 22) continue; s = Math.min(100, n) * (0.9 + 0.2 * G.hash(x, y, 77)) - d * 1.5; G.S.mines.forEach(function (z) { if (z.town === t.id && G.dist(z.x, z.y, x, y) < 13) s -= 60; }); if (s > bs) { bs = s; best = { x: x, y: y, n: n }; }
    }
    r.pitAt = G.S.tick; return (r.pit = best);
  }
  var spotAbove = G.freeSpot;
  G.freeSpot = function (w, h, opt) { return opt && opt.on === 'below' ? digSpot(w, h, opt.id) : spotAbove.call(G, w, h, opt); };
  function digSpot(w, h, id) {
    var t = G.hereTown(), c = t.camp, r = run(t), m = G.S.map, best = null, bs = -1e9, s, d, q, list, near;
    if (r.spot && r.spot.id === id && G.S.tick - r.spot.at < 900 && G.S.tick >= r.spot.at) near = r.spot;
    else if (id === 'mine_pump') { q = active(t, 'mine').filter(function (z) { return !z.gear.pump; }).sort(function (a, b) { return (b.water !== null) - (a.water !== null) || b.depth - a.depth; })[0]; if (!q) return null; near = { x: q.x + 1, y: q.y + 1 }; }
    else if (id === 'quarry') near = bestPit(t);
    else {
      list = id === 'oil_well' ? ['oil'] : wanted(t); if (!list.length) list = ['iron_ore', 'copper_ore', 'coal'];
      list.slice(0, 3).forEach(function (item, rank) {
        G.bodiesOf(t, BELOW[item], item === 'oil' ? 38 : 9).forEach(function (o) {
          if (o.x < 4 || o.y < 4 || o.x > m.w - 5 || o.y > m.h - 5) return; d = G.dist(o.x, o.y, c.x, c.y); if (d < 8 || d > 62 || !m.seen[o.y * m.w + o.x] || (!o.vein && G.hash(o.x, o.y, 31) < 0.45)) return;          // what does not show is only sometimes guessed
          q = G.lookBelow(t, o.x, o.y); s = Math.min(26, G.cellsBelow(q, BELOW[item], item === 'oil' ? 40 : 14, 9)) * 1.3 - d * 0.75 - rank * 7 + (o.vein ? 5 : 0); G.S.mines.forEach(function (z) { if (z.town === t.id && G.dist(z.x, z.y, o.x, o.y) < 9) s -= z.shut ? 60 : 26; }); if (s > bs) { bs = s; best = { x: o.x, y: o.y }; }
        });
      });
      near = best || (id === 'oil_well' ? null : { x: c.x, y: Math.max(6, c.y - 22) });
    }
    if (!near && id === 'oil_well') near = { x: G.clamp(c.x + 18, 6, m.w - 8), y: c.y };          // it may turn out to be dry
    if (!near) return null; r.spot = { id: id, at: G.S.tick, x: near.x, y: near.y };
    return spotAbove.call(G, w, h, { on: 'land', near: { x: near.x - (w >> 1), y: near.y - h }, far: true, id: id });
  }

  /* ================================================================ once a day, for every town */
  G.diggingDaily = function (t) {
    var S = G.S; if (!S.mines) S.mines = []; match(t); pumps(t);
    G.minesOf(t).forEach(function (m) {
      if (m.shut) return; m.inside = m.inside.filter(function (e) { return person(e.id); }); gear(m, t); limits(m); pay(m); if (m.k === 'mine') waiting(m); trouble(m, t); settle(m);
      if (spent(m)) { if ((m.idle = (m.idle || 0) + G.today().passed) > (m.rows >= m.h ? 1 : 5) * C.YEAR && !m.inside.length) shut(m); } else m.idle = 0;
    });
    if (S.tick > C.DAY) think(t);
    G.folk().forEach(function (p) { if (p.in && G.mineAt(p.in) && !(p.act && p.act.dig)) p.in = null; });                                            // nobody stays down there by mistake
  };
  /* Nothing left that anybody would go in for, with the gear they have. After some years they leave it for good. */
  function spent(m) {
    var r = G.reach(m); if (m.k === 'well') return !(r.have.oil >= 1); if (m.k === 'quarry') return !(r.have.stone >= 1) && !r.more.stone && m.rows >= PIT;
    return !Object.keys(r.have).some(function (k) { return k !== 'stone' && k !== 'clay' && k !== 'flint'; }) && !forward(m);
  }
  /* Windlass, lamps, rails and drill come out of the stores and stay in the mine. */
  function gear(m, t) {
    var id, g; if (m.k !== 'mine') return;
    for (id in GEAR) { g = GEAR[id]; if (m.gear[g] || !(has(id) >= 1) || (g === 'cart' && G.reach(m).open < 22)) continue; G.addStock(id, -1); m.gear[g] = true; if (g === 'windlass') m.wood += 2; if (g === 'cart') m.owed.plank = (m.owed.plank || 0) + G.reach(m).open / 8; tell(m, FITTED[g], person((G.S.known[id] || {}).by) || G.pick(grown()), null, { what: id, small: G.minesOf(t).some(function (q) { return q !== m && q.gear[g]; }) }); G.emit('mine', { what: 'gear', mine: m, town: t, gear: g }); }
    /* An engine that has nothing left to burn does not pump, and the water comes back as far as it always came (js/49-fire.js). With coal under the boiler it goes out again. */
    if (m.gear.pump && !m.drained) { g = G.built('mine_pump').filter(function (b) { return b.mine === m.id; })[0]; if (g && g.dim && m.water === null && m.depth > G.waterRow(m)) { m.water = G.waterRow(m); m.inside.forEach(function (e) { if (e.cy >= m.water) { e.cx = MID; e.cy = Math.max(0, m.water - 1); } }); tell(m, PUMP_OUT, null, null, { small: true }); } else if (g && !g.dim && m.water !== null) { m.water = null; tell(m, PUMP_ON, null, null, { small: true }); } }
  }
  function grown() { return G.ownFolk().filter(function (p) { return G.age(p) >= 16; }); }
  function pumps(t) {
    G.built('mine_pump').forEach(function (b) {
      if (b.mine && G.byId(G.S.mines, b.mine)) return; var m = active(t, 'mine').filter(function (q) { return !q.gear.pump; }).sort(function (a, c) { return G.dist(a.x, a.y, b.x, b.y) - G.dist(c.x, c.y, b.x, b.y); })[0]; if (!m) return;
      b.mine = m.id; m.gear.pump = true; var wet = m.water !== null; m.water = null; limits(m); tell(m, wet ? PUMPED : PUMP_DRY, person(b.by), null, { what: 'mine_pump' }); settle(m); G.emit('mine', { what: 'gear', mine: m, town: t, gear: 'pump' });
    });
  }
  function shut(m, gone) { var n = G.mineNode(m), t = G.byId(G.S.towns, m.town); m.shut = Math.max(1, G.S.tick); m.stuck = null; m.inside.slice().forEach(function (e) { var p = person(e.id); if (p) G.release(p); }); m.inside = []; if (n && t) { var here = G.hereTown(); G.enterTown(t); G.removeNode(n.id); G.enterTown(here); } if (!gone) tell(m, dry(m) ? SHUTDRY : SHUT, null, null, { small: dry(m) }); else m.story.push({ t: G.S.tick, text: 'The way in is gone.' }); G.emit('mine', { what: 'shut', mine: m, town: t }); }

  /* Whoever digs has less time to sit and think: with every one of these things a town knows, the next idea takes a little longer. */
  var spark = G.spark; if (spark) G.spark = function (own) { var n = 0, i; if (!own) for (i = 0; i < IDEAS.length; i++) if (known(IDEAS[i])) n++; return spark.call(G, own) * (1 + 0.011 * n); };
  /* Somebody has carried stones home from too far away, once too often. The longer it has been like that, the sooner one of them has the idea. */
  function think(t) {
    var S = G.S, d = t.dig || (t.dig = {}), when = t.nextIdea !== undefined ? t : S, best = null, bs = 0, p, first, step; run(t).wish = {};
    IDEAS.forEach(function (id) {
      if (known(id) || !G.INV[id]) { delete d[id]; return; } var w, y; G.digWish(id); w = run(t).wish[id]; if (!(w > 0)) { delete d[id]; return; }
      if (d[id] === undefined) d[id] = Math.round(G.cal()); y = (G.cal() - d[id]) / C.DAY / C.YEAR; w *= y < 0.35 ? 0 : Math.min(1.6, 0.2 + y * 0.5); if (w > bs) { bs = w; best = id; }
    });
    if (!best || !G.rare(0.055 * bs)) return;
    first = S.projects.filter(function (q) { return q.first; }); if (first.length > 1 || first.some(function (q) { return G.INV[q.what] && G.INV[q.what].dig; })) return;
    step = G.feasible(G.INV[best]) ? best : G.missingFor(best).filter(function (id) { var it = G.item(id); return it && !it.war && G.feasible(it); })[0]; if (!step) return;          // nobody invents powder for a mine: a peaceful world never misses it
    p = G.folk().filter(function (q) { return G.age(q) >= 14 && !q.idea && !q.guest && !q.leaving && !q.sick && !q.at; }).sort(function (a, b) { return minded(b) - minded(a); })[0]; if (!p) return;
    G.haveIdea(p, step, G.INV[step].want, step === best ? null : best); when.nextIdea = Math.round(Math.max(when.nextIdea || 0, G.cal()) + G.pace() * 1.1);          // it takes the place of another idea
  }
  function minded(p) { return (p.bother.gather || 0) * 0.5 + (p.bother.carry || 0) * 0.3 + p.trait.curious * 40 + (p.skill.gather || 0) * 0.3; }
  /* The reason that goes with the idea. */
  G._.digWhy = function (id, p) {
    var t = G.hereTown(), l = WHY[id], x, q, n; if (!l || !t) return null; q = G.howFar(t, 'stone'); x = wanted(t)[0]; n = active(t, 'mine')[0];
    if (id === 'quarry' && !(q > 14)) l = l.slice(2); if (id !== 'quarry' && id !== 'mine' && id !== 'oil_well' && id !== 'salted_fish' && id !== 'gem_ring' && !n) return null;
    return G.cap(fill(l[Math.floor(G.hash(p.id, G.S.tick, 9) * l.length)], { n: p.name, he: p.sex === 'f' ? 'she' : 'he', his: p.sex === 'f' ? 'her' : 'his', s: G.inWords(q || 40), x: x ? G.oreWord(x) : 'copper', m: n ? n.name : 'the hole', t: called(t) }));
  };

  G.on('idea', function (e) { var q = e.project, id = q && (G.INV[q.what] || {}).dig ? q.what : q && q.toward, w = id && G.INV[id] && G.INV[id].dig && e.p ? G._.digWhy(id, e.p) : null; if (w) q.why = w; });

  /* ================================================================ what can happen down there, rarely */
  function trouble(m, t) {
    var a = grown().length, r = G.reach(m); if (m.k !== 'mine' || m.due || !m.worked || G.since(m.worked) > 1.2) return; if (G.cal() >= (m.air || 0) && m.air) { m.air = 0; settle(m); }
    if (!G.rare((0.0085 + r.open * 0.00005) * (1 + 1.3 * Math.max(0, (m.owed.log || 0) - 0.9)))) return;                       // without posts it comes down much more easily
    m.due = G.rnd() < 0.62 || a < 5 ? 'fall' : m.depth > 8 && G.rnd() < 0.6 ? 'air' : 'fall'; m.dueAt = G.S.tick;
  }
  /* True when nobody can go on working after it. */
  function befall(m, p) { var k = m.due; if (k === 'fall') { m.due = null; return fall(m, p, false); } if (k === 'air') { m.due = null; return G.galleriesAt && G.galleriesAt(m).some(function (g) { return g.open; }) ? false : badAir(m, p); } m.due = null; return false; }
  function badAir(m, p) {
    if (m.gear.bird) { tell(m, BIRD, p); return false; }
    m.air = Math.round(G.inYears(0.3)); tell(m, AIR, p); if (known('basket')) m.gear.bird = true;
    m.inside.forEach(function (e) { var q = person(e.id); if (q && q.act && q.act.dig) { q.health = Math.max(30, q.health - 8); home(q, q.act, m, e); G.bother(q, 'health', 18); } }); settle(m); G.emit('mine', { what: 'air', mine: m, town: G.town(m.town) }); return true;
  }
  /* A part comes down. force: how much of it (a tremor brings down more). Returns true if somebody is shut in. */
  function fall(m, p, force) {
    var r = G.reach(m), l = G.dugCells(m).filter(function (c) { return c[1] > 1 && r.dist[c[1] * W + c[0]] > 2 && !m.inside.some(function (e) { return e.cx === c[0] && e.cy === c[1]; }); }), c, near, n = 0, cut, t = G.town(m.town), who, list = [];
    if (!l.length) return false; c = l[Math.floor(G.rnd() * l.length)];
    if (p && G.rnd() < 0.42 && grown().length > 4) { near = entry(m, p); l.sort(function (a, b) { return r.dist[b[1] * W + b[0]] - r.dist[a[1] * W + a[0]]; }); near = near && G.wayDown(m, near.cx, near.cy); near = near && near.filter(function (q, i) { return i > 2 && i < near.length - 1 && l.some(function (z) { return z[0] === q[0] && z[1] === q[1]; }); }); if (near && near.length) c = near[near.length - 1]; }
    n = force ? 5 : m.gear.props && !((m.owed.log || 0) >= LATE) ? 2 + Math.floor(G.rnd() * 2) : 5; l.sort(function (a, b) { return Math.abs(a[0] - c[0]) + Math.abs(a[1] - c[1]) - Math.abs(b[0] - c[0]) - Math.abs(b[1] - c[1]); }).slice(0, n).forEach(function (q) { if (Math.abs(q[0] - c[0]) + Math.abs(q[1] - c[1]) > 3) return; G.fillCell(m, q[0], q[1]); list.push(q); });
    while (m.fell.length > 14) m.fell.shift();
    G.fx('puff', m.x + 0.5, m.y); r = G.reach(m); cut = m.inside.filter(function (e) { return r.dist[e.cy * W + e.cx] < 0; });
    if (cut.length) {
      if (grown().length < cut.length + 3) { list.forEach(function (q) { G.digCell(m, q[0], q[1]); }); settle(m); return false; }          // too few to dig anybody out: then it does not happen
      who = person(cut[0].id); m.stuck = { ids: cut.map(function (e) { return e.id; }), since: G.S.tick, work: 680 + 80 * list.length, cells: list };
      if (who && G.rnd() < 0.05 && mayFall(who)) { m.stuck = null; list.forEach(function (q) { G.digCell(m, q[0], q[1]); }); lose(m, who); return true; }
      tell(m, STUCK, who, null, { big: true }); m.inside.forEach(function (e) { var q = person(e.id); if (q && cut.indexOf(e) < 0 && q.act && q.act.dig) home(q, q.act, m, e); }); settle(m); G.emit('mine', { what: 'stuck', mine: m, town: t, who: who }); return true;
    }
    tell(m, force ? SHAKEN : (m.owed.log || 0) >= LATE ? FALL_BARE : p ? FALL : FALL_NIGHT, p, { r: G.inWords(c[1] + 1) }); settle(m); G.emit('mine', { what: 'fall', mine: m, town: t }); return false;
  }
  function mayFall(p) { var S = G.S; return S.people.length > 14 && grown().length > 6 && G.age(p) >= 20 && p.from !== 'garden' && !p.preg && !p.kids.some(function (id) { var q = person(id); return q && G.age(q) < 14; }) && G.since(S.digLost === undefined ? -1e9 : S.digLost) > 30; }
  function lose(m, p) { G.S.digLost = G.S.tick; tell(m, DEAD, p, null, { big: true }); out(p, m); p.act = null; G.die(p, 'the mine'); m.air = Math.round(G.inYears(0.5)); settle(m); G.emit('mine', { what: 'dead', mine: m, town: G.town(m.town) }); }
  /* The other sentence, for somebody who did not come up again. */
  var ends = G.woeEnds; G.woeEnds = function (why) { return why === 'the mine' ? ['{p} was {n}, and did not come up from the mine.', '{p} died in the mine at {n}.', 'They brought {p} up in the evening. {He} was {n}.'] : ends ? ends(why) : null; };
  /* Somebody is shut in down there, and everybody who can hold a tool goes, by day and by night. */
  G.helpBelow = function (p) {
    var l = G.S.mines, i, m, n, a; if (!l) return null;
    for (i = 0; i < l.length; i++) { m = l[i]; if (!m.stuck || m.town !== p.town) continue; a = G.age(p); if (a < 14 || a > 66 || p.sick || p.preg || p.carry || p.need.food < 14 || p.need.water < 14 || G.folk().filter(function (q) { return q.act && q.act.saves === m.id; }).length >= 7) return null; n = G.mineNode(m); return n && { type: 'dig', label: 'Running to ' + m.name, steps: [['go', n.x, n.y, 1, 1, 1], ['pick', n.id, null, 0, G.toolFor('mine').id || 'digging_stick', -1]], i: 0, n: 0, saves: m.id, busy: true }; }
    return null;
  };
  function free(m, p) {
    var q = m.stuck, w = person(q.ids[0]), crew = G.folk().filter(function (x) { return x.act && x.act.saves === m.id; }); m.stuck = null; q.cells.forEach(function (c) { G.digCell(m, c[0], c[1]); charge(m, c[0], 'gravel'); });
    q.ids.forEach(function (id) { var x = person(id), e = x && entry(m, x); if (!x || !x.act || !x.act.dig || !e) return; home(x, x.act, m, e); x.need.joy = Math.min(100, x.need.joy + 45); x.need.company = 100; crew.forEach(function (y) { if (y !== x) G.bond(x, y, 9); }); });
    crew.forEach(function (x) { x.need.joy = Math.min(100, x.need.joy + 22); if (G.deed && x !== w) G.deed(x, 'help', w, { quiet: 1 }); });
    if (w) { tell(m, p ? FREED : FREED_SELF, w, { h: p && p !== w ? p.name : 'Somebody' }, { big: false }); if (p) G.note(w, 'feeling', 'ui_heart', G.pick(['Sat in the dark in ' + m.name + ' and heard them digging. It was the best sound there is.', 'Counted the knocks on the other side until there was a hand.']), '', null); }
    settle(m); G.emit('mine', { what: 'free', mine: m, town: G.town(m.town), who: w });
  }
  /* When the ground moves (js/22-disasters.js): what it does to the mines of a town. */
  G._.shakeMines = function (t, force, odds) { var here = G.hereTown(), n = 0; G.enterTown(t); active(t, 'mine').forEach(function (m) { if (!m.stuck && G.rnd() < (odds || 0) + force * 0.06) { fall(m, m.inside.length ? person(m.inside[0].id) : null, true); n++; } }); G.enterTown(here); return n; };
  G.on('woe', function (e) { var w = e && (e.woe || e), t = w && w.town && G.byId(G.S.towns, w.town); if (t && (w.k === 'tremor' || w.k === 'quake') && e.what === 'strikes') G._.shakeMines(t, w.force || 1, w.k === 'quake' ? 0.25 : 0); });
  /* Salt goes a long way: in a year that is lived day by day they do not use more of it than in one that flies. */
  G.on('made', function (e) { if (e.id === 'salted_fish' && G.chance(1 - G.share())) G.addStock('salt', 1); });

  G._dig = { home: home, next: next, out: out, pace: pace, settle: settle, closed: closed, bare: bare, wanted: wanted, fill: fill, one: one };       // for js/42-under.js
  function feeling(p, m) { if (!G.chance(0.05 + (p.wasDown ? 0 : 0.6))) return; p.wasDown = 1; G.noteFeeling(p, 'down', 'ui_question', fill(G.pick(DOWN), words(m, p))); }

  /* ================================================================ the words */
  var DOWN = ['Went down into {m} in the morning and came up in the evening, and it had been the same hour all day.', 'Can still smell the wet stone of {m} on {his} hands.', 'Hums while working in {m}, because the dark hums back.', 'Counts the steps down into {m}. There is always one more on the way up.', 'Says the best thing about {m} is the way out.', 'Set a post in {m} and patted it, the way one pats a cow.', 'Knows every post in {m} by now. One of them used to be the tree behind the house.', 'Says that a mine is mostly carpentry, and that nobody had warned {him}.'];
  var POSTS = ['There is not a post left for {m}. Spent the day looking at trees, and thinking of them lying down and standing up again.', 'Went to {m} for nothing. Nobody goes in under a roof that is held up by hope.', 'Stood in front of {m} and waited for wood. The trees are in no hurry.', 'Would rather cut ten trees than sit under {m} without them.'];
  var TREES = ['{W} trees are down there in {m} by now, standing upright again.', '{n} counted the posts in {m} and made it {w} trees. {He} says that it is the only wood {he} knows without a single bird.', 'There is a wood under {t} now. It has {w} trees, no leaves, and a roof that drips.', '{W} trees hold up {m}. {n} knocks on some of them on the way in, for luck, and to hear what they say.', 'The hills near {t} have fewer trees on them and more in them. {M} stands on {w} by now.'];
  var WAIT = ['Nobody goes any further in {m} for now. They are out of posts, and the trees take their time.', 'The work in {m} stands still. Everything that could be a post is a post already.', '{n} sat at the entrance of {m} all day and waited for wood. The hill waited too.', 'Everybody who digs in {m} is out cutting trees. {n} says that a mine is mostly carpentry.'];
  var DARE = ['{n} would not wait for the wood and went on in {m}, with nothing overhead but good luck.', 'There are no posts in the newest part of {m}. {n} says that the rock managed without any for a very long time.', '{n} digs on in {m} without props. {He} whistles the whole time, and that is how everybody knows that {he} is not sure.', '{n} propped up the end of {m} with a broom and went on digging. Nobody else goes in there.'];
  var FALL_BARE = ['There were no posts in that corner of {m}, and now there is no corner.', 'The part of {m} that nobody had propped up came down, {r} deep. It had been creaking for days.', '{n} had meant to put in the posts tomorrow. Today a good piece of {m} lay down on the floor.', 'It came down in {m} exactly where the posts were missing. {n} says that {he} had been about to mention it.'];
  var OPENED = {
    quarry: ['{n} drew a line in the grass, and everybody dug on one side of it. That is {m} now.', 'The grass is gone in one place near {t}, and below it is rock, as far down as anybody has looked. They call it {m}.', '{M} is a hole with steps in it. {n} is prouder of the steps.', 'They cut the hill near {t} open like a loaf, to see whether it was the same all the way through. It is called {m}.'],
    mine: ['{n} followed the {x} into the ground until only {his} feet could be seen. Now there are posts and a ladder, and the place is called {m}.', 'The {x} did not stop where the rock stopped, so neither did they. The way in is called {m}.', '{M} is open. It goes straight down, it smells of wet stone, and there is {x} in the wall.', 'There is a ladder near {t} that goes the wrong way. At the bottom of it there is {x}. They call it {m}.'],
    blind: ['{n} was sure that there is something under {t}. There are posts and a ladder now, and so far it is mostly dark. They call it {m}.', '{M} is open. It goes straight down, and nobody has found anything yet but the way back up.', 'There is a ladder near {t} that goes the wrong way. {n} says it only has to go a little further. They call it {m}.'],
    well: ['The ground near {t} coughed twice, and then it spat on {n}. They call it {m}, and it is oil.', '{n} drove a pipe into the ground near {t} until the pipe answered. It is called {m}.', 'It smells terrible, it ruins every shirt, and {n} has not stopped smiling. {M} is running.'],
    dry: ['{n} drove a pipe into the ground near {t}, {r} steps of it, and the ground had nothing to say. They call it {m} all the same.', 'They have drilled for oil near {t}, and what came up was sand. {n} has named it {m}, out of politeness.', '{n} put an ear to the pipe of {m} and heard {his} own breath. There is no oil down there.', '{M} is {r} steps deep and as dry as toast. {n} says that now one knows at least where the oil is not.']
  };
  var SEEN = ['There is {x} in the wall of {m}, {r} down. {n} had it in {his} hand before {he} knew what it was.', '{n} struck something in {m} that did not sound like rock. It was {x}.', 'A thin line of {x} runs through the wall in {m}, and {n} intends to find out where it is going.', 'They were looking for something else in {m}, and it was {x}. Nobody complained.', '{R} down in {m}, the light fell on {x}.'];
  var SALT = ['{n} licked the wall in {m}. That is how they know it is salt.', 'There is a whole white room of salt in {m}. The goats already know.', 'The sweat on {n} was not the only salt in {m} today. There is a wall of it.'];
  var GEMS = ['Something in the wall of {m} looked back at {n}. It was a crystal, as clear as water and much more patient.', '{n} came up from {m} with a stone that had the evening in it.', 'There are crystals in {m}. {n} could not say what they are good for, and carried one home anyway.'];
  var DEEPER = ['{M} is {r} deep now. It takes a while until a dropped stone says so.', 'They are {r} down in {m}. Up here it rained all day, and nobody below knew.', '{M} goes down {r} now. In summer people find reasons to go in, because it is cool there.', '{R} down in {m}, and it gets warmer there instead of colder. Nobody can explain that.', 'From the bottom of {m} the sky is as big as a thumbnail. It is {r} deep now.'];
  var FITTED = {
    windlass: ['There is a windlass over {m} now. Two of them turn it, and a basket goes down empty and comes up full.', 'Nobody carries stone up the ladder in {m} anymore. {n} built something that does it, and it only squeaks.', 'A log with two handles sits over {m}. {n} says it is the strongest person in town.'],
    lamp: ['Small lamps burn in the niches of {m}. For the first time everybody can see what they have been hitting.', '{n} set a lamp in the wall of {m}. The dark went back a few steps and waited there.', 'There is light in {m} now. It turns out that there was a second gallery.'],
    cart: ['A cart runs on two planks in {m}. It only goes straight, which is more than can be said of the tunnel.', '{n} put a box on wheels into {m}. Everybody had to be pushed through once.', 'In {m} a cart does the walking now. The children have asked twice whether it needs anybody to ride in it.'],
    drill: ['The drill in {m} does in a morning what took {n} a month. It also wakes the dead.', 'There is a machine in {m} that bites. The rock had not expected that.', '{n} let go of the hammer in {m} and held on to the drill. {He} has not stopped shaking yet.']
  };
  var PUMPED = ['The engine at {m} pumped for nine days, and then there was a floor again.', 'What used to be a lake at the bottom of {m} is only wet boots now. The engine sees to it, day and night.', 'They put an engine beside {m}, and it drank the place dry. It will never be allowed to stop.'];
  var PUMP_OUT = ['The engine at {m} has stopped. There is nothing left to burn, and the water is coming back, in no hurry.', 'It is quiet at {m} for the first time in years. Somebody went to look at the coal, and there was none.'],
    PUMP_ON = ['The engine at {m} is running again. The floor came back after a while.', 'There is coal at {m} again, and the water has gone where it goes.'];
  var PUMP_DRY = ['There is an engine beside {m} now, for the water that will surely come.', 'The engine at {m} pumps whatever drips. The lamps like it better that way.', 'An engine stands ready beside {m}. The water can come whenever it likes.'];
  var WATER = ['{n} struck a wall in {m}, and the wall struck back with water. From {r} down everything is a lake now.', 'Water broke into {m}. They saved the tools, both lamps and one shoe. The lowest galleries are gone.', 'There is a pond at the bottom of {m} now, {r} down, black and very still. The work goes on above it.', 'It had been dripping in {m} for days. Today it stopped dripping and began to run. Nobody goes below {r} anymore.'];
  var FALL = ['{n} heard the posts creak in {m} and walked out, not fast, so as not to upset them. Then it came down.', 'In {m} the roof sat down on the floor, {r} down. It will have to be dug out again.', 'A piece of {m} came down, {r} deep. {n} had just gone to see about the noise somewhere else.', 'The wall of a gallery in {m} gave way. {n} was the only one near it, and now has a very good story and a bad ear.', 'Some of {m} fell in. Nobody was under it. They have put in twice as many posts, and look up a lot.'];
  var FALL_NIGHT = ['A part of {m} came down in the night. Nobody was in it. They put in more posts than there were before.', 'When they came to {m} in the morning, there was less of it. Nobody had been inside.', 'Somewhere in {m} the rock lay down to sleep, {r} deep. They will have to dig it out again.', 'There was a thump from {m} at supper. All of them counted each other, and nobody was missing.'];
  var SHAKEN = ['The ground shook, and a part of {m} came down, {r} deep.', 'After the shaking there was less of {m} than before.', 'Dust came out of {m} when the ground shook. A gallery is gone, {r} down.', 'The ground moved, and {m} moved with it. They will have to dig a part of it out again.'];
  var STUCK = ['The way out of {m} came down behind {n}. They can hear {him} knocking, and everybody is digging.', '{n} is on the wrong side of a wall in {m} that was not there this morning. Everybody who has a hand is digging.', 'A gallery fell in at {m}, and {n} is behind it. Nobody in {t} is doing anything else now.', '{n} did not come up from {m}. There is a knock from below, then another one. They all went.'];
  var FREED = ['They got {n} out of {m}. {He} asked for soup, and what the weather was like.', '{n} is out of {m}. The first thing {he} did was to go around and touch everybody\u2019s sleeve.', '{h} got a hand through the stones in {m}, and {n} took hold of it and would not let go for a while.', '{n} is out, gray from head to foot and quite well. {M} will have more posts from now on, and {he} will choose them.', 'It took all of them to get {n} out of {m}. Nobody in {t} slept, and nobody minded.'];
  var FREED_SELF = ['{n} came out of {m} by a gallery that everybody had forgotten, and asked why they were all standing there.', '{n} dug {his} own way out of {m} with a spoon and a good deal of temper.', 'While they were digging at the front of {m}, {n} walked up from behind and offered to help.'];
  var DEAD = ['A part of {m} came down, and {n} was under it. They dug until morning.', '{n} went down into {m} and did not come up again. The lamps at the entrance were left burning.', 'The roof gave way in {m} while {n} was inside. Everybody dug, and it was too late.', '{n} stayed behind in {m} for one more load. Nobody has worked there since.'];
  var AIR = ['The lamps in {m} went out one after the other, and {n} had the good sense to go out too. For a while nobody goes in.', 'There is something wrong with the air in {m}. {n} came up with a headache like a hammer. They will leave it open and wait.', '{n} grew very sleepy in {m} in the middle of the morning, and was pulled out by the feet. From now on a small bird goes down first.', 'The air in {m} has gone bad. Nobody can see it, which is the worst thing about it.'];
  var BIRD = ['The bird in {m} stopped singing, and everybody came up the ladder faster than they had ever gone down. The bird is well.', 'The little bird in {m} fell off its perch. All of them were outside before it had finished falling. It got honey, and the day off.', 'The bird in {m} went quiet today, and so did everybody else, on the way out. Now it sits by the fire and is made much of.', 'Bad air again in {m}. The bird noticed first, as it always does, and {n} carried it up inside {his} shirt.'];
  var SHUTDRY = ['Nothing ever came out of {m}. They pulled up the pipe and used it for something else.', '{M} is given up. It never gave anything, and nobody holds it against the hole.', 'They have stopped listening at {m}. It was dry on the first day and is dry now.', 'The pipe of {m} is gone. The hole is still there, and the children drop stones into it and count.'];
  var SHUT = ['{M} has nothing left to give. They pulled up the ladder and left the entrance open, in case anybody wants to look.', 'Nobody goes into {m} anymore. What was in it is in pots, walls and knives now.', 'They took the last of it out of {m} and said thank you, which felt strange, and then felt right.', '{M} is empty. The children play there now, and it is the best echo in {t}.'];
  var CRYSTAL = ['Behind a wall in {m} there was no wall. {n} held up a light, and the whole hollow looked back.', '{n} broke into a room in {m} where everything glitters. {He} sat down in it and forgot to come up for supper.', 'There is a hollow in {m} with crystals as long as an arm. One after the other they all went down, and came up very quiet.', '{n} thought {he} had dug through to the night sky. It was a cave full of crystals, in the middle of {m}.'];
  var HOLLOW = ['{n} broke through into a hollow in {m}, big enough to stand in. Nobody had ever stood in it.', 'There is a room in {m} that nobody dug. {n} said good day, just in case.', 'The pick went through the wall in {m}, and {n} nearly went after it. Behind it there is a cave, and a wind that comes from somewhere.', '{n} found a hollow in {m}. It has been empty since the beginning, and now it has a hat in it.'];
  var BONE = ['{n} found a bone in {m}, longer than a boat. Nobody could agree on which end was the front.', 'There is something in the rock in {m} with more ribs than anybody needs. {n} counted them twice.', '{n} dug out a tooth in {m} that needs two hands. Everybody has been looking at the hills a little differently since.', 'In {m} lies the bone of something enormous. The children want to know where the rest of it is, and so does {n}.', 'A knee as high as a table came out of the wall in {m}. {n} says that it must have been a very quiet animal, or somebody would have mentioned it.'];
  var LOST = ['{n} found a string of shells in {m}, and nothing around it but clay. {He} put it back and dug somewhere else.', 'In the wall of {m} there was a flint knife, and it fit {his} hand as if it had been waiting. {n} asked around. Nobody has lost one.', '{n} found a small carved goat with three legs in {m}. Somebody must have looked for it for days.', 'There was a fire here once. In {m}, a good way below the grass, {n} came upon a ring of black stones, and a bone somebody had gnawed.', '{n} dug up a stone in {m} with a hole through it, quite round. It took somebody a whole winter, a very long time ago.'];
  var POT = ['{n} found a pot in {m}, broken in four, with a thumbprint in the rim. The thumb fits {k}.', 'A pot came out of the ground in {m}, older than anybody. Somebody had mended it twice. {n} mended it a third time.', '{n} found the bottom of an old hut in {m}, and a cooking pot still standing where the fire had been. Their own great-grandparents had stepped out for a moment.', 'There was a cup in the clay in {m}. {n} washed it and gave it to {k}, and it is in use again.'];
  var WHY = {
    quarry: ['It is {s} hundred steps to the next loose stone by now, and {n} has walked all of them today, both ways.', 'The nearest stone is so far away by now that {n} takes lunch along.', 'There is not a stone left near {t} that has not been picked up and looked at.', '{n} sat down on the bare ground, because the rock that used to be there is in the wall of a house.', 'Everybody walks out in the morning for stones, and {n} has begun to wonder what the grass is lying on.'],
    mine: ['The vein was empty at the front, and {n} could see it going on into the hill.', '{n} scraped the last {x} out of the rock with a knife. Behind it there was more, just out of reach.', 'There is no {x} left to pick up near {t}. {n} does not believe that it simply stopped.', '{n} lay on {his} stomach in front of a hole in the rock all afternoon. There was {x} in there.'],
    windlass: ['{n} climbed out of {m} nine times today with a basket on {his} back.', 'Everything that comes out of {m} comes up the ladder on somebody, and today it was {n}.', '{n} dropped a full basket down {m}, and had to go and get it twice.'],
    mine_lamp: ['{n} worked all day in {m} and could not say at what.', '{n} hit the same wall in {m} for an hour, and then it turned out to be a post.', 'It is so dark in {m} that {n} said good morning to a rock.'],
    mine_cart: ['{n} dragged baskets through {m} until {his} knees gave out.', 'The way through {m} is longer than the way home, and {n} walked it bent over.', '{n} is tired of being the only thing in {m} that moves.'],
    mine_pump: ['{n} carried water out of {m} all day, and in the morning it was back.', 'The best of {m} lies under black water, and {n} has seen it shine down there.', '{n} counted ninety buckets out of {m}, and the pond had not noticed.'],
    rock_drill: ['{n} swung a hammer in {m} for a week, and the wall has a scratch.', 'The rock at the bottom of {m} is harder than {n}, and {n} is known for it.', '{n} woke up with {his} hands still closed around the hammer from {m}.'],
    blasting: ['{n} has looked at the same wall in {m} for a month. It is winning.', 'There is a rock in the middle of {m} that nothing can persuade.', '{n} remembered the noise of the powder, and then the rock in {m}.'],
    oil_well: ['{n} scooped up the last of the black puddle with a spoon.', 'The puddles are empty, and {n} does not believe that oil comes from puddles.', 'Everything that rattles in {t} wants oil, and {n} came home with half a cup.'],
    salted_fish: ['{n} left a fish on the white rock from the mine and forgot it. A week later it was still a fish.', 'Half the catch was thrown away again, and {n} had salt on {his} fingers.'],
    gem_ring: ['{n} has had the crystal in {his} pocket for a year, and takes it out when nobody is looking.', '{n} held the bright stone against a ring, only to see. Then {he} could not stop seeing it.']
  };
})();
