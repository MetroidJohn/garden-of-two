/* Garden of Two — people before a wild animal: slinging, throwing, shooting, striking, holding it off with a torch, and what it looks like when it comes too close. The same joints as in js/62-people-moves.js and js/62-people-work.js.
   What goes through the air leaves the hand once: for that there are two movements, one that goes on and on while they aim (sling_whirl) and one that is shown a single time (sling_go; js/79-wild-view.js says when it began, and G._.MOVES has once: true).
   G._.ARMS[weapon] = [while they aim, when it flies, how long that takes]. G._.wildMove(p) says what somebody does whose step is 'shoot' or 'stab'. */
(function () {
  'use strict';
  var B = G._.body, M = G._.MOVES, HOW = B.HOW, TAU = Math.PI * 2;
  function move(name, how, fn) { M[name] = how; HOW[name] = fn; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function held(o, other) { return o.p && o.p.tool && o.p.tool !== 'stone' ? o.p.tool : other; }
  function cord(P, x0, y0, x1, y1, sag, c) { var i, n = Math.max(2, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))); for (i = 0; i <= n; i++) P.set(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n + Math.sin(i / n * Math.PI) * (sag || 0)), c || (i & 1 ? 'E' : 'd')); }
  /* The air where something has just been, from turn a to turn b of an oval. */
  function whirr(P, x, y, rx, ry, a, b) { var i, t, u, v; for (i = 0; i <= 22; i++) { t = i / 22; u = Math.round(x + Math.cos(lerp(a, b, t)) * rx); v = Math.round(y + Math.sin(lerp(a, b, t)) * ry); if (P.get(u, v) === '.') P.set(u, v, t > 0.8 ? '1' : t > 0.5 ? '2' : '3'); } }
  function ahead(g) { return g.side ? g.m : g.back ? 1 : -1; }
  /* Behind them when they look away from us, before them otherwise. */
  function drawn(J, view, fn) { J[view === 1 ? 'beyond' : 'last'] = fn; return J; }

  /* ---- the sling: round and round above the head, one cord let go, the arm follows through ---- */
  move('sling_whirl', { n: 8, by: 'life', ms: 62 }, function (f, v, view) {
    var s = view > 1, J = B.stance(view, 3, 4), a = f / 8 * TAU; J.N = { h: [s ? -0.6 + Math.cos(a) * 1.2 : 0.4, 1.6, 8.6 + Math.sin(a) * 0.6], e: [-0.6, 1, 0.2] }; J.F = { h: s ? [6.6, 0, -1] : [5, 1, -2], palm: 1 }; J.lean = s ? -0.6 : 0; J.hip = [Math.cos(a) * 0.5, 0, -1]; J.swing = f & 1 ? 1 : 0;
    return drawn(J, view, function (P, g) { var h = g.at(g.aN[1]), m = ahead(g), x = h[0] + Math.round(Math.cos(a) * 12 * m), y = h[1] - 2 + Math.round(Math.sin(a) * 4); whirr(P, h[0], h[1] - 2, 12 * m, 4, a - 1.9, a - 0.15); cord(P, h[0], h[1] - 1, x, y, 0); P.set(x, y, '2').set(x + 1, y, 't').set(x, y + 1, 'W').set(x + 1, y + 1, 'W'); });
  });
  move('sling_go', { n: 6, once: true, ms: 85 }, function (f, v, view) {
    var s = view > 1, J = B.stance(view, 4, 5), q = [[-3, 7, -2], [5, 7.4, 2], [8, 2, 5], [6.4, -3.6, 5], [3, -6, 3], [1, -7.6, 0]][f]; J.lean = s ? q[2] : 0; J.hip = [q[2] * 0.4, 0, -1]; J.twist = s ? 0 : q[2] * 0.3; J.N = { h: s ? [q[0], 0, q[1]] : [Math.max(2, q[0]), 2 - f * 0.5, q[1]], e: [-0.5, 0.9, 0.2] }; J.F = { h: f < 2 ? [5, 1, -2] : [-1, 1, -7] };
    return drawn(J, view, function (P, g) { var h = g.at(g.aN[1]), m = ahead(g), e = [[-9, -5], [2, -11], [11, -3], [9, 4], [5, 9], [1, 9]][f]; if (f === 1 || f === 2) whirr(P, h[0], h[1], 10 * m, 10, f === 1 ? -3 : -1.9, f === 1 ? -1.5 : -0.3); cord(P, h[0], h[1], h[0] + e[0] * m, h[1] + e[1], f > 3 ? 1 : 0); cord(P, h[0], h[1], h[0] + e[0] * 0.7 * m, h[1] + e[1] * 0.8 + 2, 1, 'd'); P.set(h[0] + e[0] * m, h[1] + e[1], 'W').set(h[0] + e[0] * m + 1, h[1] + e[1], 't'); });
  });

  /* ---- a bent stick, or a stone: far back over the shoulder, then the whole body goes after it ---- */
  move('toss_aim', { n: 4, by: 'life', ms: 150, seq: [0, 1, 1, 2, 2, 3, 2, 1] }, function (f, v, view, o) { var s = view > 1, J = B.stance(view, 4, 4); J.lean = s ? -1 - f * 0.5 : 0; J.hip = [-0.6 - f * 0.2, 0, -1]; J.twist = s ? 0 : 1; J.N = { h: s ? [-3.6 - f * 0.4, 0, 3 + (f & 1) * 0.6] : [-1, 3.6, 3], e: [-0.8, 0.8, 0] }; J.F = { h: s ? [6.8, 0, 0] : [6, 1, -1.6], palm: 1 }; J.tool = { id: held(o, 'throwing_stick'), deg: s ? -30 - f * 6 : 20 }; return J; });
  move('toss_go', { n: 6, once: true, ms: 80 }, function (f, v, view, o) { var s = view > 1, J = B.stance(view, 4, 5), q = [[-2, 6, -1], [4, 6, 2], [8, 1, 5], [6, -4, 4], [3, -6.6, 2], [1.4, -7.6, 1]][f]; J.lean = s ? q[2] : 0; J.hip = [q[2] * 0.4, 0, -1]; J.twist = s ? 0 : -q[2] * 0.4; J.N = { h: s ? [q[0], 0, q[1]] : [Math.max(2, q[0]), 3 - f, q[1]], e: [-0.5, 0.9, 0.2] }; J.F = { h: f < 2 ? [4, 1, -3] : [-1, 1, -7] }; if (!f) J.tool = { id: held(o, 'throwing_stick'), deg: s ? 0 : 10 }; if (f === 1 || f === 2) J.last = function (P, g) { var h = g.at(g.aN[1]); whirr(P, h[0], h[1] + 4, 7 * ahead(g), 8, f === 1 ? -2.8 : -1.9, f === 1 ? -1.4 : -0.4); }; return J; });

  /* ---- the spear, from the bare hand and from the thrower; the bow ---- */
  function spearOf(o) { var id = o.p && o.p.tool; return B.slim(/spear/.test(id || '') && id !== 'spear_thrower' ? id : 'wooden_spear'); }
  move('spear_aim', { n: 4, by: 'life', ms: 170, seq: [0, 1, 2, 2, 3, 2, 3, 2, 1, 2] }, function (f, v, view, o) { B.tool = spearOf(o); return HOW.throw([1, 2, 3, 2][f], v, view, o); });
  move('spear_go', { n: 6, once: true, ms: 90 }, function (f, v, view, o) { var J; B.tool = spearOf(o); J = HOW.throw([4, 5, 6, 7, 8, 9][f], v, view, o); if (f) J.tool = J.last = null; return J; });
  /* The light spear lies along the board and the hook pushes it: twice as long an arm. */
  function thrower(J, view, deg, spear) { return drawn(J, view, function (P, g) { var h = g.at(g.aN[1]), m = ahead(g), a = deg * Math.PI / 180, u = Math.sin(a) * m, w = -Math.cos(a), x = h[0] - u * 11, y = h[1] - w * 11; P.line(h[0] + u * 2, h[1] + w * 2, x, y, 'e').line(h[0] + u * 2, h[1] + w * 2 + 1, x, y + 1, 'b'); P.set(x, y - 1, 'w').set(x + u, y - 2, '1'); if (spear) { P.line(x + u * 2, y - 2, h[0] + u * 19, h[1] - 2 + w * 19, 'E').line(x + u * 2, y - 1, h[0] + u * 19, h[1] - 1 + w * 19, 'c'); P.set(x + u * 2, y - 3, 'r').set(x + u * 3, y - 3, 'r').set(h[0] + u * 20, h[1] - 2 + w * 20, '1').set(h[0] + u * 21, h[1] - 2 + w * 21, 'w'); } }); }
  move('hurl_aim', { n: 4, by: 'life', ms: 170, seq: [0, 1, 2, 2, 3, 2, 3, 2, 1, 2] }, function (f, v, view, o) { var J = HOW.throw([1, 2, 3, 2][f], v, view, o); J.tool = null; return thrower(J, view, view > 1 ? 80 : view ? 30 : 150, true); });
  move('hurl_go', { n: 6, once: true, ms: 85 }, function (f, v, view, o) { var s = view > 1, J = HOW.throw([4, 5, 6, 7, 8, 9][f], v, view, o); J.tool = null; J.last = null; return thrower(J, view, (s ? [60, 190, 250, 300, 330, 350] : [20, 190, 200, 200, 190, 190])[f], f === 0); });
  move('bow_aim', { n: 6, by: 'life', ms: 130, seq: [0, 1, 1, 2, 3, 4, 5, 4, 5, 4, 5, 4] }, function (f, v, view, o) { return HOW.shoot(f, v, view, o); });
  move('bow_go', { n: 4, once: true, ms: 110 }, function (f, v, view, o) { return HOW.shoot([7, 7, 7, 8][f], v, view, o); });

  /* ---- three stones on cords: they whirl beside the head, and open as they fly ---- */
  function stones(P, x, y, a, r, m) { var i, u, w; for (i = 0; i < 3; i++) { u = Math.round(x + Math.cos(a + (i - 1) * 0.5) * r * m); w = Math.round(y + Math.sin(a + (i - 1) * 0.5) * r * 0.55); cord(P, x, y, u, w, 0); P.set(u, w, '1').set(u + 1, w, '3').set(u, w + 1, '4').set(u + 1, w + 1, '5'); } }
  move('bolas_whirl', { n: 8, by: 'life', ms: 68 }, function (f, v, view) { var s = view > 1, J = B.stance(view, 3, 4), a = f / 8 * TAU; J.N = { h: [s ? -0.4 : 0.4, 2, 8.4 + Math.sin(a) * 0.6], e: [-0.6, 1, 0.2] }; J.F = { h: s ? [6, 0, -2] : [5, 1, -3], palm: 1 }; J.hip = [Math.sin(a) * 0.5, 0, -1]; return drawn(J, view, function (P, g) { var h = g.at(g.aN[1]), m = ahead(g); whirr(P, h[0], h[1] - 1, 12 * m, 6.6, a - 2, a - 0.7); stones(P, h[0], h[1] - 1, a, 12, m); }); });
  move('bolas_go', { n: 6, once: true, ms: 85 }, function (f, v, view, o) { var J = HOW.toss_go(f, v, view, o); J.tool = null; if (!f) drawn(J, view, function (P, g) { var h = g.at(g.aN[1]); stones(P, h[0], h[1], -2, 11, ahead(g)); }); return J; });

  /* ---- hand to hand ---- */
  /* The club goes up with both hands, hangs there for a moment, and comes down with all their weight. */
  move('bash', { n: 9, by: 'life', ms: 80, seq: [0, 1, 2, 3, 3, 3, 4, 5, 6, 6, 7, 8, 0, 0] }, function (f, v, view, o) {
    var s = view > 1, J = B.stance(view, 4, 5), q = [[4, -2, 30, 1], [2, 3, 0, 0], [-1, 7, -35, -2], [-2, 8, -55, -2.6], [4, 7, 20, 2], [8, 0, 85, 5], [7, -4, 115, 6], [6, -4, 90, 4], [5, -3, 50, 2]][f]; J.lean = s ? q[3] : 0; J.hip = [q[3] * 0.5, 0, f === 6 ? -2 : -1]; J.N = { h: s ? [q[0], 0, q[1]] : [Math.max(3, q[0]), 0.4, view && f > 4 ? 2 : q[1]], e: [-0.6, 0.9, 0.2] }; J.F = { on: 'tool', e: [-0.5, 0.8, -0.2] };
    J.tool = { id: B.slim(held(o, 'club')), deg: s ? q[2] : (view ? [10, 0, -10, -15, 5, 20, 30, 20, 10] : [10, 0, -10, -15, 60, 150, 180, 150, 60])[f], to: -2 }; J.swing = f > 3 && f < 7 ? -1 : 0; if (f === 5 || f === 6) J.last = function (P, g) { var h = g.at(g.aN[1]), m = ahead(g); whirr(P, h[0], h[1], 11 * m, 11, f === 5 ? -2 : -0.9, f === 5 ? -0.2 : 0.4); }; return J;
  });
  /* Before the blow: wound up, a little to and fro. And the blow itself, from the picture in which it lands. */
  function strikes(name, of, ready, lands) { move(name + '_aim', { n: ready.length, by: 'life', ms: 150, seq: [0, 0, 1, 1, 2, 1, 2, 2, 1, 0].map(function (i) { return Math.min(i, ready.length - 1); }) }, function (f, v, view, o) { var J = HOW[of](ready[f], v, view, o); J.last = null; return J; }); move(name + '_go', { n: lands.length, once: true, ms: 80 }, function (f, v, view, o) { return HOW[of](lands[f], v, view, o); }); }
  strikes('bash', 'bash', [1, 2, 3], [5, 6, 6, 7, 8]); strikes('thrust', 'thrust', [0, 1, 2], [4, 4, 5, 6, 7]); strikes('slash', 'slash', [9, 1, 2], [4, 5, 6, 7, 8]); strikes('punch', 'punch', [0, 1, 4], [2, 2, 3, 0]);
  /* A torch between oneself and the teeth: thrust out, swept aside, and the fire behind it in the air. */
  move('ward', { n: 8, by: 'life', ms: 110, seq: [0, 1, 2, 2, 1, 0, 3, 4, 5, 4, 3, 0, 1, 2, 6, 7, 6, 2] }, function (f, v, view, o) {
    var s = view > 1, J = B.stance(view, 4, 4), q = [[4, 0, 30, 0], [6, 0.6, 55, 1.6], [8.4, 1, 75, 3], [5, 3, 20, 0], [6.4, 1, 60, 1], [7, -2, 100, 2], [8, 3, 50, 2], [8.4, -0.6, 90, 3]][f]; J.lean = s ? q[3] : 0; J.hip = [q[3] * 0.6, 0, -1]; J.N = { h: s ? [q[0], 0, q[1]] : [5, [1, 1, 0, 3, 1, -2, 2, -1][f], q[1]], e: [-0.6, 0.8, -0.2] }; J.F = { h: s ? [2.4, 0, -3] : [3, 1, -3], e: [-0.8, 0.8, -0.3] }; J.tool = { id: held(o, 'torch'), deg: s ? q[2] : q[2] * (view ? 0.5 : 0.6) }; J.mouth = f === 2 || f === 7 ? 1 : 0;
    if (f === 2 || f === 5 || f === 7) J.last = function (P, g) { var h = g.at(g.aN[1]), m = ahead(g), i; for (i = 0; i < 7; i++) P.set(h[0] + m * Math.round(6 + G.hash(i, f, 3) * 8), h[1] - Math.round(G.hash(i, f, 4) * 10), 'Xxvu'[i & 3]); }; return J;
  });

  /* ---- when it has come too close ---- */
  /* An arm before the face, bent back, step by step away from it. */
  move('fend', { n: 6, by: 'life', ms: 110, seq: [0, 1, 0, 2, 3, 2, 0, 1, 4, 5, 4] }, function (f, v, view) { var s = view > 1, J = B.stance(view, 5, 2), k = [0, 0.6, 1, 1.4, 0.4, 0.8][f]; J.lean = s ? -2 - k : 0; J.hip = [-1 - k * 0.5, 0, -1.6 - k * 0.4]; J.N = { h: s ? [4.6, 0, 3 + k] : [4.4, -2.4, 4 + k], e: [0.4, 0.9, 0.5], over: true }; J.F = { h: s ? [5.6, 0, -0.6 + (f & 1)] : [5, 0, -1], palm: 1, over: true }; J.head = [-0.8, 0]; J.eyes = f === 2 || f === 3 ? 'shut' : 'open'; J.mouth = f & 1; J.swing = f & 1 ? 1 : -1; return J; });
  function ground(view, up, back) { var s = view > 1; return { seat: 3 + up, hip: [s ? -3 - back : 0, 0, 0], lean: s ? -3 : 0, n: { knee: s ? [3, 1, 7] : [3, 2.6, 6], a: s ? [7, 1, 1.4] : [6, 2.6, 1.4], b: 'flat' }, f: { knee: s ? [1, 1, 5] : [3, 2.6, 4.4], a: s ? [5, 1, 1.4] : [7, 2.6, 1.4], b: 'flat' }, N: { h: [0, 0, 0] }, F: { on: 'hip', h: [-5, 3, -2.4], e: [-1, 0.6, 0.3] } }; }
  /* Knocked off their feet: back, off the ground, down. */
  move('felled', { n: 6, once: true, ms: 90 }, function (f, v, view) {
    var s = view > 1, J; if (f < 3) { J = B.stance(view, [3, 1, -2][f], [3, 5, 8][f]); J.lean = s ? [-2, -4, -6][f] : 0; J.hip = [[-1, -3, -5][f], 0, [-1, -3, -7][f]]; J.N = { h: [[3, 5, 6][f], 1, [3, 4, 3][f]], e: [-0.4, 1, 0.2], palm: 1 }; J.F = { h: [[4, 2, -3][f], 2, [2, 4, 0][f]], e: [-0.6, 1, 0.2], palm: 1 }; J.f.a[2] = [0, 3, 5][f]; J.head = [-0.6, 0]; J.mouth = 1; J.nod = 1; J.hem = [0.6, 1.4, 1]; return J; }
    J = ground(view, f === 3 ? 0 : f === 4 ? 1.4 : 0, 3); J.N = f === 3 ? { h: [3, 2, 3], palm: 1 } : { h: [5, 0, 2], palm: 1 }; J.mouth = 1; J.eyes = f === 3 ? 'shut' : 'open'; if (f === 3) J.last = function (P, g) { for (var i = 0; i < 9; i++) P.set(g.X - g.m * 3 + Math.round((G.hash(i, 2, 5) - 0.5) * 24), g.Y - Math.round(G.hash(i, 3, 5) * 4), i & 1 ? 'Q' : 'P'); }; return J;
  });
  /* On the ground, heels and hands, backwards, an arm before the face. */
  move('scramble', { n: 6, by: 'life', ms: 105 }, function (f, v, view) { var s = view > 1, k = [0, 1, 2, 2, 1, 0][f], J = ground(view, f === 1 || f === 2 ? 1 : 0, 2 + k * 0.5); J.n.a[0] += s ? 2 - k : 1 - k * 0.5; J.f.a[0] += s ? k : k * 0.5; J.n.knee[2] += 1 - k * 0.5; J.N = { h: s ? [5, 0, 1 + k] : [4.4, -1.6, 2 + k], e: [-0.2, 0.9, 0.5], palm: 1, over: true }; J.F.h = [-4 - k, 3, -2.6]; J.mouth = f === 1 || f === 2 ? 1 : 0; J.swing = f & 1 ? 1 : -1; return J; });
  /* Flat on their back, a hand on what hurts. */
  move('downed', { n: 4, by: 'life', ms: 300, lies: true, seq: [0, 0, 1, 1, 1, 0, 0, 2, 2, 3, 3, 0] }, function (f, v) { var J = { lies: 2, hip: [0, 0, 0], hem: [-0.4, -0.6, 0], eyes: f > 1 ? 'open' : 'shut' }; J.n = { a: [1, 1, 0], b: 'flat' }; J.f = { a: [2.4, 1, 1.6], b: 'flat', k: f === 3 ? 1.2 : 1.12 }; J.N = { h: [3.8, 0, -4.4 + (f & 1) * 0.3], e: [-1, 0.4, -0.4] }; J.F = { h: [3.4, 0, -5], e: [-1, 0.4, -0.4] }; J.puff = f === 1; return J; });
  /* Standing bent, one hand pressed on the other arm. */
  move('clutch', { n: 4, by: 'life', ms: 240, seq: [0, 0, 1, 1, 1, 0, 0, 2, 2, 0, 1, 1, 3, 3, 0] }, function (f, v, view) { var s = view > 1, J = B.stance(view, 1, 2); J.lean = s ? 1.6 : 0; J.tilt = -0.8; J.rise = f === 1; J.N = { h: s ? [3, 0, -3.4] : [3, -5, -3], e: [-0.6, 0.8, -0.6], over: true }; J.F = { h: s ? [3.6, 0, -6] : [1.6, 0.6, -6.6] }; J.head = [0.6, 1]; J.nod = -1; J.eyes = f === 2 ? 'shut' : 'open'; if (f === 3) J.mouth = 1; return J; });
  /* The bees are after them: they run, and both arms beat the air around the head. */
  move('flail', { n: 8, by: 'feet' }, function (f, v, view, o) { var J = HOW.walk(f, v, view, { p: null }), s = view > 1, a = f / 8 * TAU * 2; J.lean = s ? 3 : 0; J.hip[2] += f & 1 ? 1 : 0; J.N = { h: [s ? 1 + Math.cos(a) * 4 : 1, 2.4 + Math.cos(a) * 1.6, 7 + Math.sin(a) * 3], e: [-0.4, 1, 0.2], palm: 1 }; J.F = { h: [s ? 3 - Math.cos(a) * 4 : 1, 2.4 - Math.cos(a) * 1.6, 7 - Math.sin(a) * 3], e: [-0.4, 1, 0.2], palm: 1 }; J.head = [0.6, 1]; J.mouth = f & 2 ? 1 : 0; J.eyes = f > 5 ? 'shut' : 'open'; J.swing = f & 1 ? 1 : -1; return J; });
  move('swat', { n: 8, by: 'life', ms: 75 }, function (f, v, view) { var J = HOW.flail(f, v, view, {}), S = B.stance(view, 2, 2); J.n = S.n; J.f = S.f; J.hip = [0, Math.sin(f / 8 * TAU) * 0.8, f & 1 ? -1 : 0]; J.lean = 0; J.hem = [0, 0, f & 1]; return J; });

  /* ---- which of them ---- */
  var ARMS = G._.ARMS = { sling: ['sling_whirl', 'sling_go'], throwing_stick: ['toss_aim', 'toss_go'], stone: ['toss_aim', 'toss_go'], stick: ['toss_aim', 'toss_go'], wooden_spear: ['spear_aim', 'spear_go'], stone_spear: ['spear_aim', 'spear_go'], spear_thrower: ['hurl_aim', 'hurl_go'], bow: ['bow_aim', 'bow_go'], bolas: ['bolas_whirl', 'bolas_go'], musket: ['fire', 'fire'] };
  function weapon(p, s) { var a = p.armed; return s && s[2] || p.tool || a && a.w || p.gear && p.gear.hand || ''; }
  /* ... when it has left the hand: w is the weapon. */
  G._.shotMove = function (w) { return (ARMS[w] || (/spear/.test(w || '') ? ARMS.wooden_spear : ARMS.throwing_stick))[1]; };
  G._.wildMove = function (p) {
    var a = p.act, s = a && a.steps && a.steps[a.i], k = s && s[0], w; if (k === 'wild' && s[1] === 'stand') return p.tool === 'torch' ? 'ward' : p.pose === 'dance' ? 'cheer' : p.pose === 'talk' ? 'swat' : null; if (k !== 'shoot' && k !== 'stab') return null; w = weapon(p, s); if (k === 'shoot' && p.pose !== 'work') return null;
    if (k === 'shoot') return (ARMS[w] || (/spear/.test(w) ? ARMS.wooden_spear : w ? ARMS.throwing_stick : ARMS.stone))[0];
    if (p.pose === 'stand' || p.pose === 'talk') return /torch|lantern/.test(w) ? 'ward' : w && w !== 'fist' ? 'guard' : 'fend';          // nobody runs at a bear that only stands there
    return G._.blowMove(w)[0];
  };
  /* [while they wait for their moment, when it lands] */
  G._.blowMove = function (w) {
    var m = /torch|lantern/.test(w) ? 'ward' : /spear|stick$|lever|hoe/.test(w) && w !== 'throwing_stick' && w !== 'stick' ? 'thrust' : /club|stick$|hammer|stone$/.test(w) ? 'bash' : w && w !== 'fist' ? 'slash' : 'punch'; return m === 'ward' ? [m, m] : [m + '_aim', m + '_go'];
  };
  /* While somebody is in the middle of it, nothing but this counts; js/79-wild-view.js knows more (who has just let go, who was bitten, who has bees after them) and puts itself in front of this. */
  var was = G._.moveOf; G._.moveOf = function (p, r, t) { var m = p.pose !== 'walk' && p.pose !== 'carry' && p.pose !== 'sleep' && (!r || r.stage !== 'baby') && G._.wildMove(p); return m && M[m] ? m : was(p, r, t); };
})();
