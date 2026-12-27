/* A stand-in for the simulation, for tests/view-page.html only: people walk about, work, talk, eat, dance and sleep, so the display has something to show.
   It reads the options from the address and starts the frames. */
(function () {
  var q = {}, C = G.C, alpha = 0, last = 0, still, plans = new Map(), r = G.seeded(5);
  location.search.slice(1).split('&').forEach(function (p) { var kv = p.split('='); if (kv[0]) q[kv[0]] = decodeURIComponent(kv[1] === undefined ? '1' : kv[1]); });
  function num(k, d) { return q[k] === undefined ? d : +q[k]; }

  G.fixture({ day: num('day', 3), t: num('t', 120), late: !!+(q.late || 0), sky: q.sky || 'clear', quiet: true });
  var S = G.S, M = S.map;
  function near(list, v) { return list[Math.floor(r() * list.length) % list.length]; }

  /* ---- a big, busy world for measuring ---- */
  function crowd() {
    var i, b, p, o, x, y, k, it, tries, kinds = 'hut brick_house timber_house modern_house kiln oven granary well smelter forge school library clock_tower star_tower windmill printing_press steam_engine statue bathhouse potters_wheel loom drying_rack lamp lamp lamp field field pen generator cinema hospital solar_panel wind_turbine car car airplane rocket steam_train balloon pole pole standing_stones'.split(' ');
    var full = new Set(), wear = 'leaf reed_cape hide_coat woven_clothes dyed_clothes wool_cloak modern_clothes'.split(' ');
    S.builds.forEach(function (b) { for (y = b.y - 1; y <= b.y + b.h; y++) for (x = b.x - 1; x <= b.x + b.w; x++) full.add(y * M.w + x); });
    for (i = 0; S.builds.length < 60 && i < 4000; i++) {
      k = kinds[S.builds.length % kinds.length]; it = G.item(k) || { w: 1, h: 1 }; x = 22 + Math.floor(r() * 50); y = 14 + Math.floor(r() * 46); b = true;
      for (var yy = y; yy < y + it.h && b; yy++) for (var xx = x; xx < x + it.w; xx++) { o = M.t[yy * M.w + xx]; if (full.has(yy * M.w + xx) || (o > 3 && o !== 9)) { b = false; break; } }
      if (!b) continue;
      S.builds.push({ id: G.id(), k: k, x: x, y: y, w: it.w || 1, h: it.h || 1, tick: S.tick - 500, by: S.people[0].id, v: r(), state: k === 'field' ? 2 : k === 'lamp' ? i % 2 : 0 });
      for (yy = y - 1; yy <= y + (it.h || 1); yy++) for (xx = x - 1; xx <= x + (it.w || 1); xx++) full.add(yy * M.w + xx);
    }
    S.nodes = S.nodes.filter(function (n) { return !full.has(n.y * M.w + n.x); });
    S.nodes.forEach(function (n) { full.add(n.y * M.w + n.x); });
    for (i = 0; S.nodes.length < 1000 && i < 20000; i++) {
      x = Math.floor(r() * M.w); y = Math.floor(r() * M.h); o = M.t[y * M.w + x]; if (full.has(y * M.w + x) || (o > 2 && o !== 9)) continue;
      full.add(y * M.w + x); S.nodes.push({ id: G.id(), k: near(['oak', 'pine', 'tallgrass', 'flowers', 'hazel', 'rocks', 'berrybush']), x: x, y: y, v: r(), have: {}, cut: 0 });
    }
    for (i = 0; S.people.length < 45; i++) {
      o = S.people[i % 9]; p = JSON.parse(JSON.stringify(o)); p.id = G.id(); p.say = null; p.in = null; p.x = p.px = 34 + r() * 26; p.y = p.py = 24 + r() * 28; p.born = S.tick - Math.round((1 + r() * 70) * C.DAY * C.YEAR);
      p.look = { skin: i % 6, hair: i % 8, style: (i >> 1) % 6, eyes: i % 4, beard: i % 3 ? 0 : 1, dye: i % 8 }; p.wear = { id: wear[i % wear.length], since: 0 }; p.pose = 'stand'; p.tool = null; p.carry = null; S.people.push(p);
    }
  }
  if (+q.crowd) crowd();
  if (+q.seen) M.seen.fill(1);
  if (+q.out) S.builds.forEach(function (b) { if (/^(car|airplane|balloon|rocket|steam_train)$/.test(b.k)) b.state = 1; });
  if (+q.fly) [['car', 42, 40], ['airplane', 50, 53], ['balloon', 56, 44], ['rocket', 36, 40]].forEach(function (a) { var it = G.item(a[0]); S.builds.push({ id: G.id(), k: a[0], x: a[1], y: a[2], w: it.w, h: it.h, tick: 0, by: 1, v: r(), state: 1 }); });

  /* ---- something to say: talk=1 puts words over the first few heads, talk=2 keeps a village chattering ---- */
  var LINES = ['Good morning, Ash.', 'Will you bring me some reeds? The basket is half done.', 'I saw deer by the ford this morning, five of them.', 'Yes.', 'My hands are cold, come and sit by the fire with me.', 'What if we tied two sticks together?', 'The mice eat before we do. What if our grain had legs?', 'Not today.', 'Look at that moon.'];
  if (+q.talk) S.people.forEach(function (p, i) { if (i < (+q.talk > 1 ? 99 : 2) || p.name === 'Mina') p.say = { icon: 'ui_talk', text: LINES[p.name === 'Mina' ? 6 : (i ? 4 : 1) + (i > 1 ? i : 0)] || LINES[i % LINES.length], until: S.tick + 1e6, kind: p.name === 'Mina' ? 'think' : 'say' }; });

  /* ---- people with something to do ---- */
  var shut = new Uint8Array(M.w * M.h);
  function walls() {
    shut.fill(0);
    for (var i = 0; i < shut.length; i++) if (M.t[i] > 4 && M.t[i] < 9 && M.t[i] !== 5) shut[i] = 1;
    S.nodes.forEach(function (n) { if (G.NODE[n.k].solid) { shut[n.y * M.w + n.x] = 1; if (n.k === 'oldtree') shut[n.y * M.w + n.x + 1] = 1; } });
    S.builds.forEach(function (b) { if (/^(field|leaf_bed|story_circle|bridge|water_channel)$/.test(b.k)) return; for (var y = b.y; y < b.y + b.h; y++) for (var x = b.x; x < b.x + b.w; x++) shut[y * M.w + x] = 1; });
  }
  function way(x0, y0, x1, y1) {                       // plain breadth-first search, good enough for a test
    var from = new Int32Array(M.w * M.h).fill(-1), line = [y0 * M.w + x0], goal = y1 * M.w + x1, i, c, k, out = [];
    from[line[0]] = line[0];
    for (i = 0; i < line.length && from[goal] < 0; i++) { c = line[i]; [1, -1, M.w, -M.w].forEach(function (d) { k = c + d; if (k >= 0 && k < shut.length && from[k] < 0 && !shut[k]) { from[k] = c; line.push(k); } }); }
    if (from[goal] < 0) return null;
    for (c = goal; c !== line[0]; c = from[c]) out.push([c % M.w + 0.5, Math.floor(c / M.w) + 0.5]);
    return out.reverse();
  }
  function plan(p) {
    var x = Math.round(36 + r() * 22), y = Math.round(28 + r() * 24), path = way(Math.floor(p.x), Math.floor(p.y), x, y);
    return { path: path || [], n: 0, then: near(['stand', 'work', 'work', 'talk', 'dance', 'eat', 'sit', 'think']), wait: 30 + r() * 70, load: r() < 0.4 };
  }
  function face(p, x, y) { p.dir = Math.abs(x - p.x) > Math.abs(y - p.y) ? (x < p.x ? 2 : 3) : (y < p.y ? 1 : 0); }
  function live(p) {
    var a = plans.get(p.id), d, t, step = 0.205;
    p.px = p.x; p.py = p.y;
    if (p.in || p.pose === 'sleep') return;
    if (!a) { if (r() < 0.03) { a = plan(p); plans.set(p.id, a); } else return; }
    if (a.n < a.path.length) {
      t = a.path[a.n]; d = G.dist(p.x, p.y, t[0], t[1]); face(p, t[0], t[1]); p.pose = a.load ? 'carry' : 'walk'; p.tool = null; p.carry = a.load ? { id: near(['berry']), n: 3 } : null;
      if (d <= step) { p.x = t[0]; p.y = t[1]; a.n++; } else { p.x += (t[0] - p.x) / d * step; p.y += (t[1] - p.y) / d * step; }
      return;
    }
    p.carry = null; p.pose = a.then; p.tool = a.then === 'work' ? near(['stone_axe']) : a.then === 'eat' ? 'fruit' : a.then === 'dance' ? 'bone_flute' : null;
    if (a.then === 'work' && Math.floor(a.wait) % 14 === 0) G.fx(near(['spark', 'chip', 'puff']), p.x + (p.dir === 2 ? -0.7 : 0.7), p.y - 0.3);
    if (a.then === 'dance' && Math.floor(a.wait) % 16 === 0) G.fx('note', p.x, p.y - 1.2);
    if (--a.wait < 0) plans.delete(p.id);
  }
  function beast(a) {
    a.px = a.x; a.py = a.y;
    if (a.go) { a.x += a.go[0]; a.y += a.go[1]; if (--a.go[2] <= 0) a.go = null; } else if (r() < 0.03) { var w = r() * 6.28; a.go = [Math.cos(w) * 0.07, Math.sin(w) * 0.05, 14]; a.face = Math.cos(w) < 0 ? -1 : 1; }
  }
  window.tick = function () { S.tick++; S.people.forEach(live); S.animals.forEach(beast); };

  G.game.speed = num('speed', 1); still = !!+(q.still || 0);
  if (!+(q.frozen || 0)) walls();
  G.view.init(document.getElementById('world'));
  G.emit('loaded');
  window.wait = 0;
  function frame(now) {
    var dt = Math.min(200, now - last), i; last = now;
    if (!still && G.game.speed) { alpha += dt / 1000 * C.TPS * G.game.speed; for (i = 0; alpha >= 1 && i < 60; i++) { alpha--; window.tick(); } if (alpha > 1) alpha = 1; }
    G.view.draw(still ? 1 : alpha, now);
    window.count = (window.count || 0) + 1;
    if (window.count === 3) { if (q.zoom || q.x) { G.view.goTo(num('x', G.view.cam.x), num('y', G.view.cam.y), { zoom: num('zoom', undefined), ms: 1 }); } if (q.pick) G.view.select({ type: q.pick.split(':')[0], id: +q.pick.split(':')[1] || S.people[0].id }); }
    if (window.count === 8) window.ready = true;
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(function (now) { last = now; frame(now); });
}());
