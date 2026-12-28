/* Garden of Two — what one sees and hears of living nature: bees on their way between their tree and the flowers, a swarm in a bough, fluff in the wind in late summer, a bird that drops
   something, a birch that has moved into an empty house. js/26-nature.js knows how things are, js/63-young-art.js has the pictures. Seedlings and young trees need nothing from here: they are
   plants like all the others (G._.nodeLook). Nothing in this file changes the world, and nothing is counted that is not in view. */
(function () {
  'use strict';
  var V = G.view, K = V && V.kit, T = 16, TAU = Math.PI * 2, hash = G.hash; if (!K || !K.ctx) return;
  var see = K.see, sky = K.sky, clock = K.clock, town = null, homes = [], homesAt = -1e9, GOLD, DARK, WING, shown = 0, o = { Z: 3, speed: 1 };
  function hex(letters) { return letters.split('').map(function (c) { return G.PAL[c]; }); }
  function mod(a, n) { return ((a % n) + n) % n; }
  function inView(x, y, r) { return x > see.x0 - r && x < see.x1 + r && y > see.y0 - r && y < see.y1 + r; }

  /* ================================================================ who stands where: looked up now and then, not in every picture */
  function middle(q) { return { x: (q.x + (q.w || 1) / 2) * T, y: (q.y + (q.h || 1)) * T }; }
  /* The hole they come out of: under the bough of a bee tree, or at the foot of a basket. */
  function door(h) { var m = middle(h), e = K.things.get(h.id); if (h.k === 'skep') return { x: m.x - 1, y: m.y - 8 }; m = e ? { x: e.mid, y: e.base } : m; return { x: m.x + (Math.floor(h.v * 4) & 1 ? -14 : 13), y: m.y - 17 }; }
  function gather() {
    var t = town, l, i, j, n, q, d, s = K.season(), h; homesAt = clock.now; homes.length = 0; if (!G.beeHomes || !t.nature) return; l = G.beeHomes(t);
    for (i = 0; i < l.length; i++) {
      h = l[i]; if (!(h.bees > 6) || !inView(h.x * T, h.y * T, 15 * T)) continue; q = { h: h, d: door(h), to: [], n: Math.min(9, 1 + Math.round(h.bees / 11)) };
      for (j = 0; j < t.nodes.length; j++) { n = t.nodes[j]; d = Math.abs(n.x - h.x) + Math.abs(n.y - h.y); if (d > 17 || n.cut || n.young) continue; d = G.livingKind(n.k); if (d && d.feeds > 0.6 && (s === 0 || (n.k !== 'appletree' && n.k !== 'figtree'))) q.to.push([(n.x + 0.5) * T, (n.y + 1) * T - (n.k === 'flowers' || n.k === 'herbs' || n.k === 'flaxpatch' ? 14 : n.k === 'berrybush' ? 15 : 30)]); }
      G.S.builds.forEach(function (b) { if (b.town === t.id && (b.k === 'field' || b.k === 'flowerbed') && Math.abs(b.x - h.x) + Math.abs(b.y - h.y) < 17 && (b.k !== 'field' || b.state)) q.to.push([(b.x + b.w / 2) * T, (b.y + b.h / 2) * T], [(b.x + 0.5) * T, (b.y + b.h) * T - 7]); });
      if (q.to.length) homes.push(q);
    }
  }

  /* ================================================================ one bee: gold with a dark band, wings that blur, and now and then the sun in them */
  function bee(x, y, i) {
    var cx = K.ctx(), f = Math.floor(clock.life / 60 + i) % 3; if (!inView(x, y, 3)) return; shown++; x = Math.round(x); y = Math.round(y);
    cx.fillStyle = GOLD; K.dot(x, y, 3, 1); cx.fillStyle = DARK; K.dot(x + 1, y, 1, 1); K.dot(x + (i & 1 ? 3 : -1), y, 1, 1); cx.fillStyle = f === 2 ? G.PAL.w : WING; if (f) K.dot(x + 1, y - 1, f === 2 ? 1 : 2, 1); else K.dot(x + (i & 1), y - 1, 2, 1);
  }
  function flight(q, i, life) {
    var key = q.h.id * 7 + i, lap = 6200 + hash(key, 1, 90) * 5200, at = life + hash(key, 2, 90) * lap, no = Math.floor(at / lap), u = at / lap - no, to = q.to[Math.floor(hash(key, no, 91) * q.to.length)], v, x, y, dx = to[0] - q.d.x, dy = to[1] - q.d.y, len = Math.sqrt(dx * dx + dy * dy) || 1, s;
    if (u < 0.4) v = u / 0.4; else if (u < 0.62) v = 1; else if (u < 0.97) v = 1 - (u - 0.62) / 0.35; else return;
    v = v * v * (3 - 2 * v); s = u < 0.4 ? 1 : -1; x = q.d.x + dx * v; y = q.d.y + dy * v;
    if (v < 1) { y -= Math.sin(v * Math.PI) * Math.min(26, len * 0.22); x += (-dy / len) * Math.sin(v * Math.PI) * 9 * s + Math.sin(at / 130) * 1.6; y += Math.cos(at / 170) * 1.6; } else { x += Math.round(Math.sin(at / 420) * 3); y += Math.round(Math.cos(at / 610) * 2) - 1; }          // looking into one flower after the other
    bee(x, y, i);
  }
  function mild() { var t = G.S.sky && town.sky ? town.sky.kind : 'clear', w = G.warmth ? G.warmth(town) : 60; return sky.dark < 0.25 && w > 42 && !/^(rain|storm|snow|blizzard|wind)$/.test(t); }

  /* ================================================================ the swarm */
  var cloud = { type: 'prop' };
  function swarm(life) {
    var s = town.nature && town.nature.swarm, now = G.S.tick - (1 - mod(sky.t || 0, 1)) / G.steps(), x, y, i, a, r, u, to, hung, m; if (!s || s.held || now < s.at - 34 || now > s.until + 46) return;
    hung = { x: (s.x + 0.5) * T + 5, y: (s.y + 1) * T - 24 }; m = 26;
    if (now < s.at) { u = (now - s.at + 34) / 34; x = (s.fx + 0.5) * T + (hung.x - (s.fx + 0.5) * T) * u; y = (s.fy + 1) * T - 14 + (hung.y - (s.fy + 1) * T + 14) * u - Math.sin(u * Math.PI) * 18; r = 13; m = 46; }
    else if (now > s.until) { to = s.to && (G.byId(town.nodes, s.to) || G.byId(G.S.builds, s.to)); u = (now - s.until) / 46; x = hung.x + (to ? ((to.x + 0.5) * T - hung.x) * u : u * 260); y = hung.y + (to ? ((to.y + 1) * T - 14 - hung.y) * u : -u * 130) - Math.sin(u * Math.PI) * 20; r = 13; m = 46; }
    else { x = hung.x; y = hung.y; r = 9; }
    if (!inView(x, y, 40)) return; for (i = 0; i < m; i++) { a = life / (260 + hash(i, 1, 92) * 340) * (i & 1 ? 1 : -1) + hash(i, 2, 92) * TAU; u = r * (0.35 + 0.8 * hash(i, 3, 92)); bee(x + Math.cos(a) * u * 1.25, y + 5 + Math.sin(a * 1.3) * u, i); } if (G.sound && o.speed > 0 && o.speed <= 3) G.sound.near('swarm', x / T, y / T);
  }
  /* The drop itself hangs among everything else, in front of its tree. */
  function hangs() { var s = G.swarmIn && G.swarmIn(town); if (!s || s.held || !inView(s.x * T, s.y * T, 30)) return; cloud.x = (s.x + 0.5) * T + 5; cloud.y = (s.y + 1) * T - 24; cloud.foot = (s.y + 1) * T + 3; cloud.draw = hang; K.add(cloud); }
  var drops = null;
  function hang(r) { if (!drops) drops = [0, 1, 2].map(function (f) { return G._.swarmPic(f).canvas(); }); K.put(drops[Math.floor(clock.life / 170) % 3], r.x - 6, r.y); }

  /* ================================================================ seeds on the wind, in the last weeks of summer */
  var next = 0, PALE = hex('wXw');
  function late() { var c = G.climateOf ? G.climateOf(town) : null, d = G.date().day / G.C.YEAR; if (c && c.zone === 'equator') return !G.wetNow(town) && d % 0.5 < 0.2; if (c && c.south) d = (d + 0.5) % 1; return d > 0.36 && d < 0.62; }
  function fluff(dt) {
    var l = K.things, i, e, b, w, n; if (clock.life < next || K.calm() || sky.dark > 0.5 || sky.wet > 0.3 || !town.nature || !late()) { if (clock.life + 9000 < next) next = 0; return; } next = clock.life + 170 + Math.random() * 260; w = town.nature.wind; n = Math.floor(Math.random() * 40); i = 0;
    for (e of l.values()) { if (e.type !== 'node' || e.hid || !SEEDS[e.k] || e.o.cut || e.o.young || !inView(e.mid, e.base, 4)) continue; if (i++ < n) continue; b = K.bit(e.mid + (Math.random() - 0.5) * 12, e.base - (e.ph > 24 ? 14 + Math.random() * 14 : 9), Math.cos(w) * (13 + Math.random() * 12), Math.sin(w) * 8 - 3, 1.5, 5200 + Math.random() * 3000); b.cols = PALE; b.sway = 5 + Math.random() * 5; if (Math.random() < 0.35) b.w = 2; return; }
    next = clock.life + 30;                                                    // nothing that far down the list: try again at once
  }
  var SEEDS = { pine: 1, flowers: 1, tallgrass: 1, wildgrain: 1, flaxpatch: 1, reeds: 1 };

  /* ================================================================ a bird that drops something */
  var bird = { on: false, at: 0 }, FRUIT = { berrybush: 'q', appletree: 'r', figtree: 'z', oak: 'c', hazel: 'c' };
  function carrier(dt) {
    var b = bird, e, n, i, img, f; if (!b.on) {
      if (clock.life < b.at || K.calm() || sky.dark > 0.25 || o.speed > 3 || !town.nature) return; if (!b.at) { b.at = clock.life + 14000; return; } b.at = clock.life + 4000; n = Math.floor(Math.random() * 60); i = 0;
      for (e of K.things.values()) if (e.type === 'node' && !e.hid && FRUIT[e.k] && !e.o.cut && !e.o.young && inView(e.mid, e.base, -20) && i++ >= n) { b.on = true; b.t = 0; b.x = e.mid; b.y = e.base - e.ph * 0.7; b.dir = Math.random() < 0.5 ? -1 : 1; b.ink = FRUIT[e.k]; b.drop = 1300 + Math.random() * 1500; b.done = false; return; } return;
    }
    b.t += dt; b.x += b.dir * dt * 0.05; b.y -= dt * (b.t < 700 ? 0.03 : 0.004); f = Math.floor(b.t / 140) % 4; img = K.pics().bird[f > 1 ? 1 : 0]; K.ctx().globalAlpha = 0.2; K.ctx().fillStyle = G.PAL.k; K.dot(b.x + 1, b.y + 26 + Math.min(14, b.t / 60), 4, 1); K.ctx().globalAlpha = 1; K.put(img, b.x, b.y);
    if (!b.done) { K.ctx().fillStyle = G.PAL[b.ink]; K.dot(b.x + 2, b.y + 4, 2, 1); if (b.t > b.drop) { b.done = true; n = K.bit(b.x + 2, b.y + 4, b.dir * 9, 4, 90, 900); n.cols = [G.PAL[b.ink]]; n.w = 2; n.floor = b.y + 38; } }
    if (!inView(b.x, b.y, 24) || b.t > 14000) { b.on = false; b.at = clock.life + 24000 + Math.random() * 38000; }
  }

  /* ================================================================ a tree in an empty house: only what is above the roof */
  var tops = {};
  function topOf(n, season, v) { var key = n + ',' + season + ',' + v, id = 'y' + Math.min(3, n) + '_oak', px, out, x, y, h; if (tops[key]) return tops[key]; px = G._.nodePx(id, { season: season, v: v / 4 + 0.1 }); h = Math.round(px.h * (n > 1 ? 0.62 : 0.8)); out = new G.Px(px.w, h); for (y = 0; y < h; y++) for (x = 0; x < px.w; x++) out.set(x, y, px.get(x, y)); return (tops[key] = out.canvas()); }
  var props = [], used = 0;
  function lodger(e, n) { var r = props[used] || (props[used] = { type: 'prop' }); used++; r.x = e.mid + Math.round((hash(e.id, 1, 93) - 0.5) * e.pw * 0.3); r.y = e.base - e.ph * 0.74; r.foot = e.foot + 1; r.img = topOf(n, K.season(), e.id % 4); r.draw = tree; K.add(r); }
  function tree(r) { K.put(r.img, r.x - (r.img.width >> 1), r.y - r.img.height + 4); }

  /* ================================================================ once a picture */
  var was = V.more && V.more.move; V.more = V.more || {};
  V.more.move = function (dt) {
    var i, n; if (was) was(dt); town = G.town(G.focus); if (!town || !town.nature || !G.S) return; K.at(o); used = 0;
    for (i = 0; i < K.works.length; i++) if (K.works[i].o.bare !== undefined && inView(K.works[i].mid, K.works[i].base, 40) && (n = G.overgrown(K.works[i].o))) lodger(K.works[i], n);
    hangs(); if (clock.now - homesAt > 1400 || homesAt > clock.now) gather();
  };
  /* After everything that stands, before the night is laid over it: js/70-view.js calls V.woe.air at that moment, and this hangs on behind. */
  function above(dt) {
    var i, j, q, life = clock.life, n; if (!town || !town.nature || !G.S || o.speed > 40) return; if (!GOLD) { GOLD = G.PAL.v; DARK = G.PAL.k; WING = G.PAL.O; } shown = 0;
    if (o.speed <= 6 && homes.length && mild()) for (i = 0; i < homes.length; i++) { q = homes[i]; for (j = 0; j < q.n && shown < 64; j++) flight(q, j, life); if (o.speed > 0 && o.speed <= 3 && G.sound && inView(q.d.x, q.d.y, -30)) G.sound.near('hum', q.d.x / T, q.d.y / T); }
    swarm(life); fluff(dt); carrier(dt); V.stats.bees = shown;
  }
  var seen = 0, air = V.woe && V.woe.air; function hook() { var now = clock.now, dt = Math.min(60, Math.max(0, now - seen)); seen = now; above(dt * (clock.pace === 0 ? 0 : 1)); }
  if (V.woe) V.woe.air = function () { hook(); if (air) air(); }; else V.woe = { shake: function () { return null; }, ground: function () {}, thing: null, air: hook, shine: function () {} };

  /* ================================================================ a soft hum, close to them */
  if (G.sound && G.sound.more) G.sound.more(function (s) { return {
    hum: function () { var f = 176 + Math.random() * 26, i; for (i = 0; i < 3; i++) s.note([f * (1 + i * 0.012), f * (0.94 + Math.random() * 0.1)], i * 0.22, 0.5, 0.022, 'sawtooth'); },
    swarm: function () { var f = 150 + Math.random() * 24, i; for (i = 0; i < 5; i++) s.note([f * (1 + i * 0.03), f * (0.92 + Math.random() * 0.14)], i * 0.13, 0.55, 0.035, 'sawtooth'); s.hit(0, 0.6, 0.012, 420); }
  }; });
})();
