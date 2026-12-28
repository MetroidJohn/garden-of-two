/* Garden of Two — ways that nobody sees (design/GROUND.md, part 5).

   Two mines of one town that have come near each other grow together: a gallery from the edge of the one to the edge of the other, dug by the same people with
   the same posts, and one day somebody knocks from the other side. After that one goes in here and comes out there, the water runs to the deeper one, the air
   is better, and one cart serves both. Two mines of two towns can meet as well, and then it depends on how the two get along.
   In a war a band that finds a wall in front of it may go under it, from its camp out of sight, for days, and come up at night between the houses, unless
   somebody inside has noticed. And a careful town with a wall may dig a way out for itself, for the children and the old, and keep it a secret for as long as
   one can keep a secret.

   S.galleries = [{id, k: 'gallery' | 'escape' | 'siege', a, b: mines, or null for an end in the open, ax, ay, bx, by: the cells where it opens (tiles on the grass for an
   end in the open), len, done: 0..1, town, since, open: tick or null, shut: tick or null, wood, why, story: [{t, text}]}]. An escape has build (the cellar it begins in) and
   who (those who know of it), a siege has foe, trip, heard and how. Nobody is ever between two places in the saved world: whoever goes through waits at one end. */
(function () {
  'use strict';
  var C = G.C, DAY = C.DAY, W = 28, D = G._dig, REACH = 40;
  function all() { return G.S.galleries || (G.S.galleries = []); }
  G.on('loaded', function () { if (!Array.isArray(G.S.galleries)) G.S.galleries = []; });
  function person(id) { return G.byId(G.S.people, id); }
  function mine(id) { return id ? G.byId(G.S.mines || [], id) : null; }
  function low(t) { return t.name.replace(/^The /, 'the '); }
  function known(id) { return !!G.S.known[id]; }
  function inTown(t, fn) { var back = G.hereTown(), r; G.enterTown(t); r = fn(); G.enterTown(back); return r; }
  function grown(t) { return G.S.people.filter(function (p) { return p.town === t.id && !p.at && !p.guest && G.age(p) >= 16; }); }
  function names(l) { return l.length > 3 ? G.list(l.slice(0, 2).map(function (p) { return p.name; })) + ' and ' + G.inWords(l.length - 2) + ' more' : G.list(l.map(function (p) { return p.name; })); }
  function he(p) { var f = p && p.sex === 'f'; return { n: p ? p.name : 'Somebody', he: f ? 'she' : 'he', him: f ? 'her' : 'him', his: f ? 'her' : 'his', He: f ? 'She' : 'He' }; }
  /* Into the chronicle, into the story of the gallery, and into those of the mines at its ends. */
  function tell(g, words, o, more) {
    var s = G.cap(D.fill(D.one(words), o)), who = (more && more.who) || []; g.story.push({ t: G.S.tick, text: s }); if (g.story.length > 12) g.story.splice(1, 1);
    [mine(g.a), mine(g.b)].forEach(function (m) { if (m) { m.story.push({ t: G.S.tick, text: s }); if (m.story.length > 14) m.story.splice(1, 1); } });
    if (!(more && more.small)) G.log(g.k === 'siege' ? 'war' : 'dig', s, { who: who, what: g.k === 'siege' ? null : 'mine', big: !!(more && more.big) }); G.emit('under', { what: (more && more.what) || 'word', gallery: g }); return s;
  }
  function add(g) { var l = all(), i; g = Object.assign({ id: G.id(), a: null, b: null, done: 0, since: G.S.tick, open: null, shut: null, wood: 0, owed: 0, next: 0, why: '', story: [] }, g); l.push(g); for (i = 0; l.length > 40 && i < l.length; i++) if (l[i].shut) { l.splice(i, 1); break; } return g; }
  G._.galleryOf = function (id) { return G.byId(all(), id); };
  G.galleriesAt = function (m) { return all().filter(function (g) { return !g.shut && (g.a === m.id || g.b === m.id); }); };

  /* ================================================================ from mine to mine */
  function placeOf(m) { return { x: (m.cx || 0) * 144 + m.x, y: (m.cy || 0) * 80 + m.y }; }
  function apart(m, n) { var a = placeOf(m), b = placeOf(n), dx = G.P ? G.P.dx(a.x, b.x) : b.x - a.x; return { x: dx, y: b.y - a.y, d: Math.sqrt(dx * dx + (b.y - a.y) * (b.y - a.y)) }; }
  /* Where a gallery from m to n would begin and end: at an edge that the tunnels of m have reached on that side, and at whatever of n is nearest to it. */
  function between(m, n) {
    var q = apart(m, n), r = G.reach(m), s = G.reach(n), best = null, side = Math.abs(q.x) < 5 ? 0 : q.x < 0 ? -1 : 1; if (q.d > REACH || q.d < 3) return null;
    G.dugCells(m).forEach(function (c) {
      if (c[1] < 2 || r.dist[c[1] * W + c[0]] < 0 || !(c[0] <= 2 && side <= 0 || c[0] >= W - 3 && side >= 0)) return;
      G.dugCells(n).forEach(function (e) { var dx, l; if (e[1] < 2 || s.dist[e[1] * W + e[0]] < 0) return; dx = q.x + e[0] - c[0]; l = Math.sqrt(dx * dx + q.y * q.y + (e[1] - c[1]) * (e[1] - c[1])) + (side && (e[0] - 13.5) * side > 3 ? 4 : 0); if (!best || l < best.len) best = { ax: c[0], ay: c[1], bx: e[0], by: e[1], len: l }; });
    });
    if (best) best.len = Math.max(3, Math.round(best.len)); return best && best.len <= REACH ? best : null;
  }
  /* What it would be good for: water that could run off, bad air, a vein over there, a shorter way to the stores. */
  function reason(t, m, n) {
    var w = D.wanted(t), a = G.reach(m).have, b = G.reach(n).have, s = G.built('stock')[0] || t.camp, i;
    if ((m.water !== null) !== (n.water !== null)) return 'water'; if (m.gear.bird || n.gear.bird) return 'air';
    for (i = 0; i < w.length; i++) if (!(a[w[i]] >= 3) !== !(b[w[i]] >= 3)) return 'vein';
    return Math.abs(G.dist(m.x, m.y, s.x, s.y) - G.dist(n.x, n.y, s.x, s.y)) > 9 ? 'way' : 'near';
  }
  function grow(t) {
    var l = G.minesOf(t).filter(function (m) { return m.k === 'mine' && !m.shut && !m.stuck; }), i, j, w, g, why, best = null, p; if (l.length < 2 || all().some(function (q) { return q.town === t.id && !q.open && !q.shut; })) return null;
    for (i = 0; i < l.length; i++) for (j = 0; j < l.length; j++) {
      if (i === j || all().some(function (q) { return !q.shut && (q.a === l[i].id && q.b === l[j].id || q.a === l[j].id && q.b === l[i].id); })) continue;
      w = between(l[i], l[j]); if (!w) continue; why = reason(t, l[i], l[j]); if (why === 'near' && w.len > 14) continue; if (!best || w.len < best.w.len) best = { w: w, a: l[i], b: l[j], why: why };
    }
    if (!best) return null; p = G.pick(grown(t)); g = add(Object.assign({ k: 'gallery', a: best.a.id, b: best.b.id, town: t.id, why: best.why }, best.w));
    tell(g, START[best.why], Object.assign(he(p), { a: best.a.name, b: best.b.name, w: G.inWords(g.len) }), { who: p ? [p.id] : [], what: 'begin' }); return g;
  }
  G._.growTogether = grow;
  /* The two mines share from now on what mines can share. */
  function join(g) {
    var m = mine(g.a), n = mine(g.b), deep, high; if (!m || !n) return; if (m.town !== n.town) return;
    [m, n].forEach(function (x) { x.air = 0; if (m.gear.cart || n.gear.cart) { if (!x.gear.cart) x.owed.plank = (x.owed.plank || 0) + G.reach(x).open / 8; x.gear.cart = true; } });
    if (m.gear.pump || n.gear.pump) [m, n].forEach(function (x) { x.water = null; x.drained = true; });
    else if ((m.water !== null) !== (n.water !== null)) { deep = m.depth >= n.depth ? m : n; high = deep === m ? n : m; if (high.water !== null) { high.water = null; high.drained = true; if (deep.water === null) deep.water = Math.max(4, Math.min(deep.depth - 1, Math.max(G.waterRow(deep), deep.depth - 3))); } }
    D.settle(m); D.settle(n);
  }
  function through(g, p) {
    var t = G.town(g.town), m = mine(g.a), n = mine(g.b); g.open = G.S.tick; g.done = 1; join(g);
    [m, n].forEach(function (x) { if (x) x.inside.forEach(function (e) { var q = person(e.id); if (q) { q.need.joy = 100; q.need.company = 100; if (p && q !== p) G.bond(p, q, 8); } }); });
    grown(t).forEach(function (q) { q.need.joy = Math.min(100, q.need.joy + 9); }); if (p) G.note(p, 'feeling', 'ui_heart', D.fill(G.pick(HAND), { a: m.name, b: n.name }), '', null);
    tell(g, g.again ? AGAIN : OPEN, Object.assign(he(p), { a: m.name, b: n.name, t: low(t), w: G.inWords(g.len) }), { who: p ? [p.id] : [], big: !g.again, what: 'open' }); g.again = 1;
  }
  /* Is there something over there that is not here? For the node at the entrance, and for whoever is down there and finds nothing. */
  function links(m) { return all().filter(function (g) { return g.open && !g.shut && g.k === 'gallery' && (g.a === m.id || g.b === m.id); }).map(function (g) { return { g: g, to: mine(g.a === m.id ? g.b : g.a) }; }).filter(function (q) { return q.to && q.to.town === m.town && !q.to.shut && !D.closed(q.to) && !D.bare(q.to); }); }
  G.overHas = function (m, item) { var l = links(m), i, n = 0, r; for (i = 0; i < l.length; i++) { r = G.reach(l[i].to); n += Math.max(0, Math.floor((r.have[item] || 0) - (l[i].to.loose[item] || 0))); } return n; };
  function cellIn(g, m) { return g.a === m.id ? [g.ax, g.ay] : [g.bx, g.by]; }
  function toward(p, a, m, e, c) { var d = a.dig, w = G.wayDown(m, c[0], c[1]); if (!w) return false; d.cell = null; e.to = [c[0], c[1]]; e.st = 'walk'; d.st = 'walk'; d.t = 0; d.at = 0; d.way = w; for (var i = w.length - 1; i >= 0; i--) if (w[i][0] === e.cx && w[i][1] === e.cy) { d.way = w.slice(i + 1); break; } return true; }
  G.overTo = function (p, a, m, e, item) {
    var l = links(m).filter(function (q) { return G.reach(q.to).edge.some(function (c) { return c[3] && G.CELL[c[2]].gives[item] > 0; }) && q.to.inside.length < 5; })[0];
    if (!l || a.dig.far || !toward(p, a, m, e, cellIn(l.g, m))) return false; a.dig.over = l.g.id; return true;
  };
  G.toBore = function (p, a, m, e) { var g = G._.galleryOf(a.bore); return !!g && !g.open && !g.shut && toward(p, a, m, e, cellIn(g, m)); };
  /* At the mouth of a gallery: on through it, or on with the digging of it. */
  G.atMouth = function (p, a, m, e) {
    var d = a.dig, g = G._.galleryOf(d.over || a.bore), n, c, t = G.S.tick % DAY, x; if (!g || g.shut) { d.over = null; return D.home(p, a, m, e); }
    if (d.over) {
      if (!g.open) { d.over = null; return D.home(p, a, m, e); } e.st = 'over'; if (++d.t < g.len * (m.gear.cart ? 2 : 3)) return 0;
      n = mine(g.a === m.id ? g.b : g.a); if (!n || n.shut || D.closed(n)) { d.over = null; return D.home(p, a, m, e); }
      D.out(p, m); c = cellIn(g, n); p.in = n.build; d.m = n.id; d.far = 1; d.over = null; n.inside.push(e = { id: p.id, cx: c[0], cy: c[1], item: e.item, st: 'walk' }); return D.next(p, a, n, e, a.steps[a.i][2], a.steps[a.i][5] || 0);
    }
    if (g.open) return D.home(p, a, m, e); e.st = 'dig'; e.to = [e.cx + (e.cx < W / 2 ? -1 : 1), e.cy];
    x = bite(g, p, a); if (x && g.done >= 1) through(g, p); if (!x || g.done >= 1 || d.n >= SHIFT || p.need.food < 13 || p.need.water < 13 || t > C.DUSK + 24) { g.next = Math.round(G.cal() + SHIFT / PACE * DAY * C.YEAR); return D.home(p, a, m, e); } return 0;
  };
  var SHIFT = 5, PACE = 34, TILE = 74;                                         // steps in one go, steps in a year, and how much work one step is
  /* One moment of work at the end of it. False when there is no wood to hold it up. */
  function bite(g, p, a) {
    var was = Math.floor(g.done * g.len + 1e-6), now, o; if (g.owed >= 1) { if (!((G.S.stock.log || 0) >= 1)) { g.dry = G.S.tick; return false; } G.addStock('log', -1); g.owed -= 1; g.wood++; }
    g.done = Math.min(1, g.done + D.pace(p, a.steps[a.i][4]) / TILE / g.len); if (g.done > 0.9999) g.done = 1; now = Math.floor(g.done * g.len + 1e-6);
    if (g.done >= 1 && g.owed + 0.18 > 0.2 && G.S.stock.log >= 1) { G.addStock('log', -1); g.owed = -0.18; g.wood++; }          // the last post, where the two walls meet
    if (now > was) { g.owed += 0.18; if (a.dig) a.dig.n++; if (a.steps[a.i][4] && G.useTool) G.useTool(a.steps[a.i][4]); if (g.k === 'gallery' && !g.knock && g.done > 0.66) { g.knock = G.S.tick; o = mine(g.b); tell(g, KNOCK, Object.assign(he(p), { a: mine(g.a).name, b: o.name }), { who: [p.id], what: 'knock' }); } }
    return true;
  }

  /* ---- the list of jobs ---- */
  var jobsBelow = G.digJobs, jobBelow = G.digJob, needBelow = G.digNeeds;
  G.digJobs = function (t, jobs) {
    if (jobsBelow) jobsBelow(t, jobs);
    all().forEach(function (g) { if (g.town !== t.id || g.open || g.shut || g.k === 'siege' || G.cal() < g.next || g.owed >= 1 && !(G.S.stock.log >= 1)) return; var m = mine(g.a); if (g.k === 'gallery' && (!m || D.closed(m) || D.bare(m))) return; if (!G.folk().some(function (p) { return p.act && p.act.bore === g.id; })) jobs.push({ k: 'bore', gallery: g.id, u: g.k === 'escape' ? 41 : 37 }); });
  };
  G.digNeeds = function (t) { var o = needBelow ? needBelow(t) : {}; all().forEach(function (g) { if (g.town === t.id && !g.open && !g.shut && g.k !== 'siege' && g.owed >= 0.7) o.log = (o.log || 0) + Math.ceil(g.owed); }); return o; };
  G.digJob = function (p, j) {
    if (j.k !== 'bore') return jobBelow ? jobBelow(p, j) : null;
    var g = G._.galleryOf(j.gallery), m = g && mine(g.a), n = m && G.mineNode(m), tool = G.toolFor('mine').id || G.toolFor('dig').id, b = G.built('stock')[0], home = b ? ['go', b.x, b.y, b.w, b.h, 1] : ['go', G.S.map.camp.x, G.S.map.camp.y, 1, 1, 1], c;
    if (!g || !tool || G.age(p) < 14 || p.preg || G.S.tick % DAY > C.DUSK - 60) return null; j.done = true;
    if (g.k === 'escape') { c = G.byId(G.S.builds, g.build); return c && { type: 'dig', label: 'Busy in the cellar, and will not say with what', steps: [['go', c.x, c.y, c.w, c.h, 1], ['do', 'enter', c.id], ['under', g.id, 'dig', SHIFT, tool], ['do', 'leave'], home], i: 0, n: 0, bore: g.id, skill: 'gather' }; }
    return n && { type: 'dig', label: 'Digging from ' + m.name + ' toward ' + mine(g.b).name, steps: [['go', n.x, n.y, 1, 1, 1], ['pick', n.id, null, 0, tool, 0], home, ['do', 'drop']], i: 0, n: 0, bore: g.id, node: n.id, skill: 'gather' };
  };
  /* A step of js/40-mind.js: digging in a cellar, or going through to the other end. */
  G.underStep = function (p, a, s) {
    var g = G._.galleryOf(s[1]), b; p.pose = 'work'; if (!g || g.shut) { p.in = null; return 1; }
    if (s[2] === 'dig') {
      if (g.open) return 1; a.dug = a.dug || 0; var was = Math.floor(g.done * g.len + 1e-6), ok = bite(g, p, { steps: [[0, 0, 0, 0, s[4]]], i: 0 }); a.dug += Math.floor(g.done * g.len + 1e-6) - was;
      if (g.done >= 1) { ready(g, p); return 1; } if (!ok || a.dug >= s[3] || p.need.food < 13 || p.need.water < 13) { g.next = Math.round(G.cal() + s[3] / PACE * DAY * C.YEAR); return 1; } return 0;
    }
    if (++a.n < g.len * 3) return 0; b = s[2] === 'out'; p.in = null; p.x = p.px = (b ? g.bx : g.ax) + 0.5; p.y = p.py = (b ? g.by : g.ay) + 0.5; p.pose = 'stand'; return 1;
  };

  /* ================================================================ a way out, for bad days */
  function wall(t) { return inTown(t, function () { return Math.min(8, G.built('palisade').length + (G.wallOf ? G.wallOf(t) : 0)); }); }
  function plan(t) {
    var c = t.camp, b, best = null, bs = -1e9, d = G.dangerFrom && G.dangerFrom() || null, x, y, s, i, m = G.S.map, len = d ? Math.sqrt(d.x * d.x + d.y * d.y) || 1 : 1, r;
    b = G.S.builds.filter(function (q) { var it = G.item(q.k); return q.town === t.id && !q.doomed && it && (it.beds >= 4 || /^(school|temple|library|granary|bathhouse)$/.test(q.k)) && G.dist(q.x, q.y, c.x, c.y) < 14; }).sort(function (p, q) { return G.dist(p.x, p.y, c.x, c.y) - G.dist(q.x, q.y, c.x, c.y); })[0]; if (!b) return null;
    for (i = 0; i < 160; i++) { r = 19 + G.rnd() * 9; s = G.rnd() * 6.2832; x = Math.round(b.x + Math.cos(s) * r); y = Math.round(b.y + Math.sin(s) * r * 0.85); if (x < 3 || y < 3 || x > m.w - 4 || y > m.h - 4 || !G.canStand(x, y) || !m.seen[y * m.w + x] || G.tileAt(x, y) === G.T.SHALLOW || G.wearAt(x, y) > 60) continue; s = (d ? -((x - c.x) * d.x + (y - c.y) * d.y) / len : 0) + (G.tileAt(x, y) === G.T.WOODS ? 9 : 0) - Math.abs(r - 22); if (s > bs && G.path(x, y, { x: c.x, y: c.y, w: 1, h: 1, near: 3 })) { bs = s; best = [x, y]; } }
    if (!best) return null; return { build: b.id, ax: b.x + (b.w >> 1), ay: b.y + b.h, bx: best[0], by: best[1], len: Math.round(G.dist(b.x + b.w / 2, b.y + b.h / 2, best[0], best[1])) };
  }
  function careful(t) {
    var w, p, g; if (t.wayOut === undefined) { if (wall(t) < 3) return; t.wayOut = G.chance(0.34) ? 1 : 0; } if (t.wayOut !== 1 || !(known('quarry') || known('mine') || known('stone_pick')) || grown(t).length < 6 || !G.rare(0.06)) return;
    if (all().some(function (q) { return q.k === 'escape' && q.town === t.id && !q.shut; })) return; w = plan(t); if (!w) return; p = grown(t).sort(function (a, b) { return b.trait.careful - a.trait.careful; })[0];
    g = add(Object.assign({ k: 'escape', town: t.id, who: p ? [p.id] : [] }, w)); t.wayOut = 2; tell(g, SECRET, Object.assign(he(p), { t: low(t), h: G.the(G.byId(G.S.builds, w.build).k) }), { who: p ? [p.id] : [], what: 'begin' });
  }
  G._.digEscape = function (t) { t.wayOut = 1; var w = plan(t), g; if (!w) return null; g = add(Object.assign({ k: 'escape', town: t.id, who: [] }, w)); t.wayOut = 2; return g; };
  /* A town that has been broken into thinks about it once more. */
  G.on('war', function (e) { var t = e.what === 'fought' && e.won === 'a' && e.trip && G.byId(G.S.towns, e.trip.to); if (t && t.wayOut === 0 && G.chance(0.3)) t.wayOut = 1; });
  function ready(g, p) { var t = G.town(g.town), b = G.byId(G.S.builds, g.build); g.open = G.S.tick; if (p && g.who.indexOf(p.id) < 0) g.who.push(p.id); tell(g, FINISHED, Object.assign(he(p), { t: low(t), h: b ? G.the(b.k) : 'the old cellar' }), { who: p ? [p.id] : [], what: 'open' }); }
  /* Children, old people and whoever holds a small one leave by it when others come over the hill. */
  function wayOut(t) { return all().filter(function (g) { return g.k === 'escape' && g.town === t.id && g.open && !g.shut && G.byId(G.S.builds, g.build); })[0]; }
  G.fleeBelow = function (p, trip) {
    var t = G.town(p.town), g = wayOut(t), a = G.age(p), b; if (!g || p.at || p.guest || a >= 13 && a < 58 && !p.preg && !p.kids.some(function (id) { var k = person(id); return k && G.age(k) < 4; })) return null; b = G.byId(G.S.builds, g.build);
    if (!g.used || G.S.tick - g.used > DAY * 2) { g.used = G.S.tick; tell(g, trip ? USED : BURNS, { t: low(t), h: G.the(b.k), n: p.name }, { who: [p.id], what: 'used' }); }
    return { type: 'hide', label: 'On the way out, under the ground', steps: [['go', b.x, b.y, b.w, b.h, 1], ['do', 'enter', b.id], ['under', g.id, 'out']].concat(trip ? [['hide', trip.id]] : [['pose', 'sit', 260]]), i: 0, n: 0, busy: true };
  };
  G.on('woe', function (e) { var w = e && e.woe, t = w && e.what === 'strikes' && w.k === 'fire' && w.town && G.byId(G.S.towns, w.town); if (t && wayOut(t)) inTown(t, function () { G.folk().forEach(function (p) { var a = p.at || p.in && G.mineAt && G.mineAt(p.in) ? null : G.fleeBelow(p, null); if (a) { G.release(p); p.act = a; } }); }); });
  function whisper(g) {                                                        // a secret is something one tells to one person at a time
    if (!g.open || !g.who || !G.rare(0.035)) return; var t = G.town(g.town), l = g.who.map(person).filter(function (p) { return p && !p.at && p.town === t.id && G.age(p) > 5; }), p = G.pick(l), q; if (!p) return;
    q = grown(t).filter(function (x) { return x !== p && g.who.indexOf(x.id) < 0; }).sort(function (a, b) { return (p.bond[b.id] || 0) - (p.bond[a.id] || 0); })[0]; if (!q) return; g.who.push(q.id); if (g.who.length > 24) g.who.shift();
    if (g.who.length < 4 || G.chance(0.3)) tell(g, TOLD, Object.assign(he(p), { q: q.name, t: low(t), h: G.the((G.byId(G.S.builds, g.build) || { k: 'granary' }).k) }), { who: [p.id, q.id], small: g.who.length > 5, what: 'told' }); G.bond(p, q, 5);
  }

  /* ================================================================ under the wall */
  function warOf(t) { var tie = G.tie(G.town(t.home), G.town(t.to)); return tie && tie.war && t.word && tie.war.id === t.word.war ? tie.war : null; }
  function crewOf(t) { return t.crew.map(person).filter(Boolean); }
  /* Asked by js/49-war.js when a band stands before a town, as long as it is light: true while they are not going to attack, because they dig. */
  G.siege = function (t) {
    var w, g; if (t.climb) return false; g = t.hole && G._.galleryOf(t.hole); if (t.hole && (!g || g.shut)) { t.hole = 0; return false; }
    w = warOf(t); if (g) { if (w) { t.wait = true; return true; } g.shut = G.S.tick; t.hole = 0; return false; }
    if (!w || t.hole !== undefined) return false; t.hole = 0; if (!clever(t, w)) return false; g = beginSiege(t, w); if (!g) return false; t.hole = g.id; t.wait = true; return true;
  };
  function clever(t, w) {
    var town = G.town(t.to), home = G.town(t.home), crew = crewOf(t), c = crew.slice().sort(function (a, b) { return b.trait.careful + b.trait.curious * 0.4 - a.trait.careful - a.trait.curious * 0.4; })[0], n = wall(town);
    if (w.sly === true) { w.sly = 1; return true; } if (w.sly !== undefined || n < 3 || crew.length < 3 || !(G.knows(home, 'stone_pick') || G.knows(home, 'quarry') || G.knows(home, 'mine'))) return false;
    w.sly = G.chance(0.25 * (0.55 + 0.7 * (c ? c.trait.careful : 0.5) + (n > 5 ? 0.15 : 0))) ? 1 : 0; return w.sly === 1;       // decided once in a war, by whoever thinks before walking into a wall
  }
  function beginSiege(t, w) {
    var town = G.town(t.to), home = G.town(t.home), crew = crewOf(t), c = crew.slice().sort(function (a, b) { return b.trait.careful - a.trait.careful; })[0], g = inTown(town, function () {
      var P = G.P, s = G.built('stock')[0] || town.camp, last = t.legs[t.legs.length - 1].pts, k = Math.max(0, last.length - 8), e = G.exitTo(P.dx((town.cx || 0) * P.CW + town.camp.x, P.wrap(last[k])), last[k + 1] - (town.cy || 0) * P.CH - town.camp.y) || town.camp, dx = e.x - s.x, dy = e.y - s.y, d = Math.sqrt(dx * dx + dy * dy) || 1, best = null, r, i, j, len, ax, ay, m = G.S.map;
      for (r = 2; r < 9 && !best; r++) for (j = -r; j <= r && !best; j++) for (i = -r; i <= r; i++) if (Math.max(Math.abs(i), Math.abs(j)) === r && G.canStand(s.x + i, s.y + j) && G.canStand(s.x + i + 1, s.y + j) && G.canStand(s.x + i, s.y + j + 1) && G.wearAt(s.x + i, s.y + j) < 254) { best = [s.x + i, s.y + j]; break; }
      if (!best) return null; len = Math.min(27, Math.max(18, d * 0.8)); ax = G.clamp(Math.round(best[0] + dx / d * len), 2, m.w - 3); ay = G.clamp(Math.round(best[1] + dy / d * len), 2, m.h - 3);
      return add({ k: 'siege', town: town.id, foe: home.id, trip: t.id, ax: ax, ay: ay, bx: best[0], by: best[1], len: Math.max(10, Math.round(G.dist(ax, ay, best[0], best[1]))), heard: null, how: null });
    }); if (!g) return null;
    tell(g, UNDERTAKE, Object.assign(he(c), { b: low(town), a: low(home), who: names(crew), w: G.inWords(g.len) }), { who: t.crew.slice(), what: 'begin' }); return g;
  }
  /* One day of it: so many steps for every pair of hands, fewer in rock, and posts from whatever trees stand near the camp. */
  function siegeDay(g) {
    var t = G.trip(g.trip), town = G.town(g.town), crew = t ? crewOf(t).filter(function (p) { return p.at === t.id && !p.sick; }) : [], w = t && warOf(t), steps = 0, x, q, soft, r;
    if (!t || !w || !crew.length || G.S.noWar) { g.shut = G.S.tick; if (t) t.hole = 0; return; }
    q = G.lookBelow(town, Math.round(g.ax + (g.bx - g.ax) * g.done), Math.round(g.ay + (g.by - g.ay) * g.done)); soft = { stone: 0.62, hard: 0.42 }[G.cellAt(q, 14, 4)] || 1;
    crew.forEach(function (p) { steps += (1.15 + (p.skill.gather || 0) * 0.008) * soft; }); g.owed += Math.min(steps, g.len * (1 - g.done)) * 0.18;
    inTown(town, function () {
      var l = G.S.nodes.filter(function (n) { return G.NODE[n.k].fells && !n.cut && n.have.log >= 1 && G.dist(n.x, n.y, g.ax, g.ay) < 15; }).sort(function (a, b) { return G.dist(a.x, a.y, g.ax, g.ay) - G.dist(b.x, b.y, g.ax, g.ay); });
      while (g.owed >= 1 && l.length) { x = G.takeFrom(l[0], 'log', 3); if (!x) { l.shift(); continue; } g.owed -= x; g.wood += x; l.shift(); }
    });
    g.done = Math.min(1, g.done + steps / g.len); r = 0.05 * (soft === 1 ? 1.35 : 0.8) * (g.owed > 1.5 ? 2.2 : 1);
    if (g.how === 'dig' || g.how === 'water') { meetBelow(g, t, w, town, crew); return; }
    if (G.chance(r)) { caveIn(g, t, w, town, crew); return; }
    if (!g.heard && G.chance(0.09 + 0.1 * g.done + (G.law && G.law('watch', town) ? 0.07 : 0))) notice(g, t, town);
  }
  /* A bowl of water that trembles. Then it depends on who decides there. */
  function notice(g, t, town) {
    var l = grown(town), p = G.pick(l.length ? l : [null]), h = town.rule && town.rule.leader ? person(town.rule.leader) : null, c, dig, wet; if (!p) return; g.heard = G.S.tick; h = h && h.town === town.id ? h : l.slice().sort(function (a, b) { return b.trait.careful - a.trait.careful; })[0];
    dig = inTown(town, function () { return l.length >= 6 && (known('stone_pick') || known('digging_stick')); }) ? 0.4 + h.trait.hardy * 0.8 : 0; wet = inTown(town, function () { var q = G.waterNear(g.bx, g.by); return G.built('well').length || q && G.dist(q.x, q.y, g.bx, g.by) < 16; }) ? 0.25 + h.trait.curious * 0.7 : 0; c = 0.3 + h.trait.careful * 0.9;
    c = G.rnd() * (dig + wet + c); g.how = c < dig ? 'dig' : c < dig + wet ? 'water' : 'sit';
    tell(g, SIGNS, Object.assign(he(p), { b: low(town) }), { who: [p.id], big: true, what: 'heard' }); tell(g, ANSWER[g.how], Object.assign(he(h), { b: low(town) }), { who: [h.id], what: g.how }); l.forEach(function (q) { G.bother(q, 'safe', 12); });
  }
  function hurt(p, days) { var S = G.S; p.sick = S.tick + G.int(2, 2 + days) * DAY; p.wound = S.tick; p.helped = false; p.health = Math.max(24, p.health - 26); }
  function mayLose(p, w, town) { var n = grown(town).length; return n > 7 && G.age(p) >= 18 && p.from !== 'garden' && (w.lost[town.id] || 0) < n / 6; }
  function lose(p, w, home, at) { var was = p.town, r; p.town = home.id; r = G.die(p, 'the way under ' + at); if (!r) { p.town = was; return false; } w.lost[home.id] = (w.lost[home.id] || 0) + 1; w.tired[home.id] = (w.tired[home.id] || 0) + 20; G.folkChanged(); return true; }
  function meetBelow(g, t, w, town, crew) {
    var home = G.town(t.home), l = grown(town).filter(function (p) { return !p.sick && !p.preg && G.age(p) < 60; }).sort(function (a, b) { return b.trait.hardy - a.trait.hardy; }).slice(0, 4), p = G.pick(crew), q = l[0]; g.shut = G.S.tick;
    if (g.how === 'water') tell(g, FLOODED, Object.assign(he(p), { b: low(town), a: low(home), who: names(crew) }), { who: crew.map(function (x) { return x.id; }), big: true, what: 'flooded' });
    else { hurt(p, 2); if (q && G.chance(0.4)) hurt(q, 1); w.hurt[home.id] = (w.hurt[home.id] || 0) + 1; tell(g, MET, Object.assign(he(p), { b: low(town), a: low(home), q: q ? q.name : 'somebody', who: names(l.slice(0, 2)) }), { who: [p.id].concat(q ? [q.id] : []), big: true, what: 'met' }); }
    grown(town).forEach(function (x) { x.need.joy = Math.min(100, x.need.joy + 12); }); w.tired[home.id] = Math.min(130, (w.tired[home.id] || 0) + 13); after(g, t, w, 0.3);
  }
  function caveIn(g, t, w, town, crew) {
    var home = G.town(t.home), p = G.pick(crew), dead = crew.length > 2 && mayLose(p, w, home) && G.chance(0.1); g.shut = G.S.tick; hurt(p, 3); w.hurt[home.id] = (w.hurt[home.id] || 0) + 1;
    tell(g, dead ? BURIED : FELL, Object.assign(he(p), { b: low(town), a: low(home), w: G.inWords(Math.max(2, Math.round(g.len * (1 - g.done)))) }), { who: [p.id], big: true, what: 'fell' }); if (dead) lose(p, w, home, 'the wall of ' + low(town));
    w.tired[home.id] = Math.min(130, (w.tired[home.id] || 0) + 11); after(g, t, w, 0.35);
  }
  /* It has come to nothing. Some walk up to the wall after all, most go home. */
  function after(g, t, w, odds) { t.hole = 0; if (crewOf(t).filter(function (p) { return !p.sick; }).length > 3 && G.chance(odds)) return; goHome(t, w); }
  function goHome(t, w) { t.wait = false; t.st = 'stay'; t.until = G.S.tick; t.for = t.to; w.turn = t.to; w.next = Math.max(w.next, G.S.tick + Math.round(DAY * G.range(5, 9))); t.to = null; }
  /* The night on which the ground opens. */
  function surface(g) {
    var t = G.trip(g.trip), w = t && warOf(t), town = G.town(g.town), crew; if (!t || !w || G.S.noWar) { g.shut = G.S.tick; if (t) t.hole = 0; return; }
    if (g.how === 'sit' && G.chance(0.4)) { crew = crewOf(t); g.shut = G.S.tick; t.hole = 0; tell(g, RING, Object.assign(he(crew[0]), { b: low(town), a: low(G.town(t.home)), who: names(crew) }), { who: t.crew.slice(), big: true, what: 'ring' }); w.tired[t.home] = Math.min(130, (w.tired[t.home] || 0) + 18); goHome(t, w); return; }
    t.climb = 1; g.open = G.S.tick; G.raid(t); g.shut = G.S.tick;
  }
  G._.surfaceNow = surface;
  /* Three places in the fight of js/49-war.js: where they stand, who is awake, and how it is told. */
  G.comeUp = function (t, town) {
    var g = G._.galleryOf(t.hole); if (!g) return; t.exit = { x: g.bx, y: g.by, w: 1, h: 1 };
    inTown(town, function () { crewOf(t).forEach(function (p, i) { var k, x = g.bx, y = g.by; for (k = 0; k < 14; k++) { x = g.bx + [0, 1, 0, -1, 0, 1, -1, 1, -1, 2, -2, 0, 0, 2][(k + i) % 14]; y = g.by + [0, 0, 1, 0, -1, 1, 1, -1, -1, 0, 0, 2, -2, 1][(k + i) % 14]; if (G.canStand(x, y)) break; } p.x = p.px = x + 0.5; p.y = p.py = y + 0.5; }); G.fx('puff', g.bx + 0.5, g.by + 0.5); G.fx('chip', g.bx + 0.5, g.by + 0.2, 'stone'); });
  };
  G.fromBelow = function (t, f, n) { var g = G._.galleryOf(t.hole); f.walls = 0; f.tower = false; f.watch = false; f.guns = 0; f.below = g && g.how === 'sit' ? 'met' : 'sly'; return f.below === 'met' ? f.a.length + 2 : Math.max(2, f.a.length - 2); };
  G.on('war', function (e) { var f = e.trip && e.trip.fight, m; if (e.what !== 'fight' || !f || !f.below) return; f.rally = null; m = f.below === 'met'; f.d.forEach(function (id) { var p = person(id); f.hp[id] = Math.round(f.hp[id] * (m ? 1.12 : 0.76)); if (!m && p && !f.from && G.chance(0.5)) p.armed = f.arms[id] = { w: 'stick', s: 0, h: 0, p: 0.5 }; }); /* out of bed, with whatever stood beside it */ if (m) f.a.forEach(function (id) { f.hp[id] = Math.round(f.hp[id] * 0.86); }); G.emit('under', { what: 'up', gallery: G._.galleryOf(e.trip.hole), trip: e.trip }); });
  G.holeWords = function (t, f, who) { return f.below ? G.pick(UP[f.below][who === 'a' ? 'a' : who === 'd' ? 'd' : 'none']) : null; };
  var endsAbove = G.woeEnds; G.woeEnds = function (why) { return /^the way under/.test(why) ? ['{p} was {n}, and did not come out of ' + why + '.', '{p} died in ' + why + ', at {n}.', 'They dug {p} out with their hands, and it was too late. {He} was {n}.'] : endsAbove ? endsAbove(why) : null; };

  /* ================================================================ neighbors who meet in the dark */
  function strangers() {
    var l = (G.S.mines || []).filter(function (m) { return m.k === 'mine' && !m.shut; }), i, j, w, a, b, tie, g, p, q, good; if (!G.tie) return;
    for (i = 0; i < l.length; i++) for (j = i + 1; j < l.length; j++) {
      if (l[i].town === l[j].town || Math.abs(l[i].cx - l[j].cx) > 1 || Math.abs(l[i].cy - l[j].cy) > 1 || all().some(function (q) { return q.a === l[i].id && q.b === l[j].id || q.a === l[j].id && q.b === l[i].id; }) || !G.rare(0.03)) continue;
      w = between(l[i], l[j]) || between(l[j], l[i]); if (w) { meet(l[i], l[j], w); return; }
    }
  }
  function meet(m, n, w) {
    var a = G.town(m.town), b = G.town(n.town), tie = G.tie(a, b), p = G.pick(grown(a)), q = G.pick(grown(b)), good = !tie.war && !tie.closed && !tie.row && tie.warmth > 46, g, o, r = G.reach(m).edge.concat(G.reach(n).edge).map(function (c) { return Object.keys(G.CELL[c[2]].gives)[0]; }).filter(function (k) { return k && k !== 'stone' && k !== 'clay' && k !== 'flint'; })[0] || 'coal'; if (!p || !q) return null;
    g = add(Object.assign({ k: 'gallery', a: m.id, b: n.id, town: a.id, foe: b.id, why: 'met', done: 1 }, w)); o = Object.assign(he(p), { q: q.name, a: low(a), b: low(b), m: m.name, x: G.oreWord(r) });
    if (good) { g.open = G.S.tick; tie.warmth = Math.min(100, tie.warmth + 9); G.bond(p, q, 22); p.need.joy = q.need.joy = 100; tell(g, FRIENDS, o, { who: [p.id, q.id], big: true, what: 'friends' }); }
    else { g.shut = G.S.tick; tell(g, FOES, o, { who: [p.id, q.id], big: true, what: 'foes' }); if (!tie.war && !tie.row && G.fallOut) G.fallOut(tie, 'seam', { a: low(a), b: low(b), ore: o.x }); else tie.warmth = Math.max(0, tie.warmth - 7); }
    return g;
  }
  G._.meetUnder = meet;

  /* ================================================================ every day, and every moment */
  var dailyBelow = G.diggingDaily; G.diggingDaily = function (t) {
    if (dailyBelow) dailyBelow(t); all(); if (G.rare(0.016)) grow(t); careful(t);
    all().forEach(function (g) {
      if (g.town !== t.id || g.shut) return; var m = mine(g.a), n = mine(g.b);
      if (g.k === 'gallery') { if (!m || !n || m.shut || n.shut) { g.shut = G.S.tick; return; } if (g.open && m.town === n.town && G.rare(0.0022) && !m.inside.length && !n.inside.length) { g.open = null; g.done = 0.7; g.knock = 0; g.next = Math.round(G.inYears(0.4)); [m, n].forEach(function (x) { x.drained = false; }); tell(g, CLOSED, { a: m.name, b: n.name, t: low(t) }, { what: 'closed' }); } }
      if (g.k === 'escape') { if (!G.byId(G.S.builds, g.build)) { g.shut = G.S.tick; t.wayOut = 1; } else whisper(g); }
    });
  };
  var tickBelow = G.minesTick; G.minesTick = function () {
    if (tickBelow) tickBelow(); var S = G.S, l = S.galleries, t = S.tick % DAY, i; if (!l || t !== 90 && t !== 408 || !G.owns()) return;
    for (i = 0; i < l.length; i++) if (l[i].k === 'siege' && !l[i].shut) { if (t === 90) siegeDay(l[i]); else if (l[i].done >= 1) surface(l[i]); }
    if (t === 90) strangers();
  };
  /* For the cards of both mines: "It meets Second Try, eleven down." */
  G.galleryWords = function (m) {
    return G.galleriesAt(m).map(function (g) { var o = mine(g.a === m.id ? g.b : g.a), y = g.a === m.id ? g.ay : g.by; if (!o || g.k !== 'gallery') return ''; return g.open ? ' ' + G.cap(G.inWords(y + 1)) + ' down it meets ' + o.name + '.' : ' They are digging toward ' + o.name + ', ' + G.inWords(Math.max(1, Math.ceil(g.len * (1 - g.done)))) + ' steps to go.'; }).join('');
  };
  /* What a band outside a wall is doing, for the card of the journey. */
  G.siegeWords = function (t) { var g = t.hole && G._.galleryOf(t.hole); return g && !g.shut && !t.climb ? 'Camped out of sight of ' + low(G.town(g.town)) + ', and digging. ' + G.cap(G.inWords(Math.max(0, Math.ceil(g.len * (1 - g.done))))) + ' steps to go.' : null; };

  /* ================================================================ the words */
  var START = {
    water: ['Water stands in one of the two, {a} or {b}, and the other is dry. {n} says that water is lazy and only has to be shown the way.', '{n} wants to dig a gallery between {a} and {b}, {w} steps long, so that the water has somewhere to go that is not where they are.', 'Between {a} and {b} there are only {w} steps of rock, and a great deal of water on one side of them. They have begun to dig.', '{n} emptied one bucket too many out of the hole, and now they dig from {a} toward {b}. Let the lower one drink it.'],
    air: ['The air in {a} has been bad once already. {n} says that a mine with two noses breathes better, and they dig toward {b}.', 'They dig from {a} toward {b}, {w} steps, only for the draft. The bird is in favor of it.', '{n} held up a wet finger in {a} and felt nothing at all. They have begun a gallery to {b}, so that there is a wind.', 'A gallery from {a} to {b}, says {n}, and nobody will ever get a headache down there again.'],
    vein: ['There is ore in one of the two, {a} or {b}, and people in the other. {n} drew a line between them on the floor, {w} steps long, and they dig along it.', '{n} swears that the vein goes on from {a} to {b}. They are digging after it to find out.', 'What they need lies on the far side of {w} steps of rock. They have begun to dig from {a} toward {b}.', '{n} put an ear to the wall in {a} and heard them working in {b}. It would be a short way, if it were a way.'],
    way: ['It is a long walk home from one of the two, and a short one from the other. They dig a gallery from {a} to {b}, {w} steps, and will carry everything out by the nearer door.', '{n} has worn out two pairs of shoes between {a} and {b}, on top. Now they dig a way below.', 'They have begun a gallery from {a} to {b}. {n} says that it does not rain down there.', 'From {a} to {b} it is an hour over the hill and {w} steps through it. They have picked up their picks.'],
    near: ['{n} heard hammering behind the wall in {a}, and it was not an echo. It is only {w} steps to {b}. They have begun to dig.', '{a} and {b} have come so close that one can hear the others laugh. {n} wants to know what about, and digs.', 'There are {w} steps of rock between {a} and {b}. {n} says that it looks silly, and has begun with them.', 'They dig from {a} toward {b} now. {n} could not really say why. It is there, says {n}.']
  };
  var KNOCK = ['Somebody knocked in {b}, from inside the wall. It was {n}, in {a}. Everybody stopped and knocked back.', 'In {b} they put down their picks today and listened. There was knocking, three times, and then {n} laughing, quite far away.', '{n} knocked on the rock in {a} at noon, and the rock knocked back. It was {b}.', 'One can hear them now in {b}: somebody is coming through the rock from {a}. {n} hums while {he} digs.', 'They have started a kind of talk between {a} and {b}. One knock is good morning. Two knocks is lunch.'];
  var OPEN = ['There is a hole in the wall between {a} and {b}, and through the hole came the hand of {n}. They all shook it.', '{n} went into {a} this morning and came out of {b} at noon, and told everybody twice.', '{a} and {b} are one now, {w} steps from wall to wall. The two crews met in the middle, with lamps, and nobody knew what to say, so they ate.', 'The last stone between {a} and {b} fell out toward {n}, and behind it was a face. It was a face {he} sees every evening at supper, and {he} was never so glad to see it.', 'A draft went through {a} today and blew out all the lamps, and it smelled of {b}. In the dark they cheered.'];
  var AGAIN = ['The gallery between {a} and {b} is open again. {n} walked through it slowly, looking up.', '{a} and {b} have found each other a second time. This time they used more posts.', 'One can go through again from {a} to {b}. {n} went first, because {n} always does.', 'They have dug out the gallery between {a} and {b}. The lamp somebody had left there was still in its niche.'];
  var CLOSED = ['The gallery between {a} and {b} came down in the night. Nobody was in it. Now it is a long walk again.', 'Something settled between {a} and {b}, and the way through is gone. The lamps in both burn very still.', 'They cannot get through from {a} to {b} anymore. The rock wanted its room back.', 'A piece of the gallery between {a} and {b} has fallen in. They knocked, from habit. Nobody knocked back.'];
  var HAND = ['Put a hand through the wall in {a}, and somebody in {b} took it.', 'Went down in {a} and came up in {b}, and the sun was on the wrong side.', 'Broke through to {b} today. It is just more rock, and it was the best thing in years.'];
  var SECRET = ['Something is being dug under {h} in {t}. Nobody is supposed to know. {n} carries the earth out at night, in a bread basket.', '{n} thinks that a wall keeps people in as well as out. There is a hole in the floor of {h} in {t} now, with a rug on it.', '{n} has begun to dig a way out under {h} in {t}, for a day that will hopefully never come. {He} says that it is a cellar.', 'There is fresh earth on the flower beds in {t}, and {n} is tired in the mornings. The floor of {h} sounds hollow in one place.'];
  var FINISHED = ['The way out under {h} in {t} is finished. It ends in a bush, beyond the wall. {n} tried it once, came back over the hill, and said nothing.', 'One can leave {t} now without anybody seeing it. {n} put the floor of {h} back over it and swept.', '{n} pushed up a piece of turf from below and looked around. There was a rabbit, and no wall. Under {h} in {t} there is a way out now.', 'The secret under {h} in {t} has two ends since today. {n} hopes that nobody will ever need either of them.'];
  var USED = ['The children and the old people of {t} went down through the floor of {h}, one after the other, and {n} held the lamp.', 'When they came for {t}, the little ones were already gone. There is a way under {h}, and it ends in a bush.', '{n} lifted the rug in {h}, and behind {n} they all went down, holding on to each other\u2019s sleeves. Nobody in {t} had to be told to be quiet.', 'Under {h} in {t} it was dark and dry and very full. They came out beyond the wall and waited until it was over.'];
  var BURNS = ['The sky over {t} was red, and the smallest went out under {h}, below the smoke. {n} counted them at both ends.', 'While it burned, the children and the old people of {t} walked out under the ground, from {h} to a bush beyond the wall.', 'The way under {h} was not dug for a fire, but it does not mind. {n} led the little ones of {t} out through it.', 'Nobody in {t} could see a hand before their eyes. Under {h} the air was good, and {n} went first.'];
  var TOLD = ['{n} told {q} about the way out under {h}, and nobody else. {q} has been looking at the floor ever since.', '{q} knows about {h} now. {n} made {q} swear on something, and it was the wrong thing.', '{n} only wanted to say that there is nothing under {h} in {t}. After that {q} had to be told everything.', 'The secret under {h} has one more owner. It is {q}. {n} could not sleep with it alone.'];
  var UNDERTAKE = ['{who} looked at the wall of {b} for a while, from under the trees. Then {n} drew a line in the earth that did not go over it.', '{b} has a wall, and {n} has a pick. {who} have made their camp where nobody can see it, and they are digging.', '{n} said that nobody ever puts a guard on the floor. {who} are lying in a wood outside {b}, and it is {w} steps to the middle of it, below.', 'The band from {a} did not come out of the wood at {b}. There is a hole behind a blackberry bush, and {n} was the first to go in.', '{who} could have run at the wall of {b}. {n} asked them to think about it, and now they dig.'];
  var SIGNS = ['{n} put down a bowl of water in {b}, and the water would not lie still.', 'In {b} somebody had left dried peas on a drum. In the middle of the night they began to dance, and {n} was the only one awake to see it.', 'The old dog of {b} has been staring at the floor since yesterday. {n} lay down beside it and put an ear to the ground, and got up very quickly.', 'There is a crack in a cellar in {b} that was not there on market day. {n} held a candle to it, and the flame bent.', '{n} dropped a spoon in {b} and bent down for it, and heard somebody cough. There is no cellar under that house.', 'The hens in {b} will not sit in one corner of the yard. {n} stood there for a while, and then {he} would not either.'];
  var ANSWER = {
    dig: ['{n} did not ring any bell. {He} asked for four people with picks and quiet feet, and they began to dig toward the sound.', 'Under {b} two holes are growing toward each other now. {n} is in front in one of them.', 'They dig in {b} as well, very quietly, with cloth around the picks. {n} stops every hundred blows and listens.'],
    water: ['{n} looked at the well, and at the floor, and at the well again. All of {b} is carrying water.', 'In {b} they have dug a ditch, not a long one. It leads from the water to a place where the ground sounds hollow. {n} has a hand on the board.', '{n} said that guests should be offered something to drink. They have rolled every barrel in {b} to the same spot.'],
    sit: ['There is nothing to be seen in {b}. But every night they sit in a circle around one spot on the grass, and {n} tells them not to whisper.', '{n} had chairs brought to the place where the ground trembles. {b} sits there and waits, which is worse than anything.', 'They could have dug, in {b}, or let the water in. {n} said: let them come. Nobody has slept since.']
  };
  var MET = ['Under {b} two walls became one hole, and on both sides stood people with lamps and picks. For a moment nobody moved. Then the lamps went out. {n} was carried back to {a} with a broken arm.', '{who} broke through into the tunnel below {b} and found {n} there, eating. It was short and very loud, and afterward the tunnel was not there anymore.', 'They heard each other for the last three steps. When the rock between them fell, {q} from {b} said good evening, and then they all began to push. The people from {a} got out at their end, and it came down behind them.', '{q} put a pick through the wall under {b}, and somebody on the other side took hold of it. They pulled for a while. Then the posts gave way, and {n} from {a} is glad to be alive.'];
  var FLOODED = ['At {b} they let the water in. {who} came out of the hole at the other end faster than they had ever gone in, and one of them had lost a shoe and all taste for it.', 'A ditch, a board, and the way under the wall of {b} was a well. Nobody drowned. {who} sat in the grass and wrung out their shirts.', '{n} thought at first that it was sweat. Then it was up to the knees. {b} had found the tunnel, and had emptied a pond into it.', 'The people from {a} had come under {b} to surprise somebody. They were surprised, up to the neck, and swam home, says {b}.'];
  var FELL = ['The tunnel to {b} came down {w} steps before the end. They pulled {n} out by the boots. Nobody inside the wall ever knew.', 'It rained on the camp outside {b}, and the ground got heavy. The tunnel fell in, and {n} with it, up to the chest. They dug {him} out and looked at each other.', 'The earth under the wall of {b} did not want to be looked into. It closed behind {n}, and it took them until evening to get {him} back.', '{n} heard the posts crack under {b} and shouted, and they all ran, bent over, in the dark. The tunnel is a long dent in the grass now.'];
  var BURIED = ['The tunnel to {b} came down {w} steps before the end, and {n} was in front.', 'They had nearly reached the wall of {b} when it fell in. All of them got out but {n}.', 'The ground outside {b} sank by a hand, in a long line. {n} was under it.'];
  var RING = ['In the middle of the night a piece of turf rose in {b}, and under it was the face of {n}. All around sat the whole town, with lamps and spears, and nobody said a word. {n} said good evening, and pulled the turf back over {his} head.', '{who} came up in {b} and found themselves in the middle of a circle. An old woman asked whether they had wiped their boots. They went back the way they had come.', 'They opened the ground in {b} at the darkest hour, and it was as bright as noon. Everybody was there. {n} looked at the spears, counted them, and climbed down again.', '{b} had waited for nine nights. When the ground finally opened, somebody handed {n} a cup of water. The people from {a} drank it, and left.'];
  var UP = {
    sly: {
      a: ['In the middle of the night the ground opened between the houses of {b}, and {who} climbed out of it, with lamps under their coats. The wall was behind them, and one of them opened the gate from inside.', '{b} had a wall and a guard on it, and all of them were looking the other way. {who} came up through the grass beside the stores.', 'A dog barked in {b}, once. When people came to their doors, {who} were already standing in the square with earth in their hair.', 'Nobody had thought of the floor. {who} came out of it in the darkest hour, and {b} was awake too late.'],
      d: ['The ground opened in the middle of {b}, and the people from {a} climbed out of it one by one. That was the trouble with it: one by one. {b} had time to count them, and to push them back.', 'They came up between the houses of {b} at night, right under the window of somebody who could not sleep. The whole town was in the street in its shirt, and {a} went home without a thing.', 'They had dug for days to get into {b}, and were out again before the lamps were lit, by the hole they had come from.', 'A piece of the square in {b} fell in, and the people from {a} stood in it up to the waist. It is hard to fight from there.'],
      none: ['They came up in the middle of {b}, at night, and there was a great deal of running in the dark. When it got light, nobody could say who had won, and the hole was still there.', 'The ground opened in {b}, and for an hour nobody knew who was who. Then the people from {a} went back the way they had come.', 'In the dark in {b} everybody pushed everybody. Toward morning the people from {a} were gone, and so was one of the ladders.', 'A lamp came out of the grass in {b}, and then a head. It went on like that until morning, back and forth, and nothing came of it but a very large hole.']
    },
    met: {
      a: ['{b} had sat around that spot for nights and was waiting with every spear it owned. {who} came up all the same, and got through.', 'They knew it in {b}, and they stood in a ring, and it did not help. {who} came out of the ground like water out of a spring.', '{b} had heard them for days. {who} came up in the middle of it, into the light of twenty lamps, and it was very bad, and they won.', 'There were chairs around the hole in {b}, and people on them. {who} came up all the same, and the chairs were the first thing to go.'],
      d: ['{b} had heard them coming for days. When the people from {a} pushed up the turf, the whole town was sitting around it.', 'Whoever climbs out of the ground should not be expected. The people from {a} were, and {b} sent them back down.', 'In {b} they had put chairs around the place. The people from {a} came up into a circle of spears, and did not stay long.', 'There had been a bowl of water on that spot in {b}, and it had told on them. The people from {a} got as far as the belt.'],
      none: ['{b} was waiting, and they came all the same. They stood face to face around a hole in the ground until it got light, and then nobody wanted to be the first.', 'It went back and forth around the hole in {b} until morning. Then the people from {a} went down again, and {b} filled it in with everything it had.']
    }
  };
  var FRIENDS = ['Deep in {m} the pick of {n} went through the wall, and on the other side stood {q} from {b} with a lamp. They looked at each other. Then they laughed until dust came down.', '{a} and {b} have met under the hill. {n} had dug from one side and {q} from the other, and neither had asked anybody. They have put a table there.', 'There is a door between {a} and {b} now, and it is underground. {n} and {q} shook hands through it in the dark, and got hold of the wrong hands at first.', '{n} from {a} heard somebody sing in the rock, knew the song, and joined in. It was {q} from {b}. By evening there was a hole, and soup went through it both ways.'];
  var FOES = ['In {m} the wall fell in, and behind it stood {q} from {b}. {n} had a lamp and a pick, and {q} had a lamp and a pick, and neither knew what one says then. They have put planks across.', '{a} and {b} have met under the hill, over a vein of {x}. {n} says that it begins on this side. {q} says that it ends on that one.', '{n} from {a} broke through into a tunnel that was already there. It belongs to {b}. {q} asked what {he} was looking for. {n} said: {x}. So did {q}.', 'Two crews stood in {m}, one from {a} and one from {b}, with a hole between them, and counted each other. Then both began to fill it in again, from both sides, without a word.'];
})();
