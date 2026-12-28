/* Garden of Two — how people move. A movement is a function that gives the joints of picture f: hip [forward, to the side, up], lean and tilt of the back, N and F the near (tool) hand and the other one, counted from the
   shoulder, n and f the feet, counted from the spot on the ground they stand on, [forward, side, up] and the boot, swing of the hair, hem of the skirt [back, front, how it swings], load and tool how something is held.
   All of it in art pixels of a grown person. G._.MOVES says how many pictures there are and how fast they go (design/ART.md, "People"), G._.moveOf which movement somebody makes right now. */
(function () {
  'use strict';
  var B = G._.body, M = G._.MOVES = {}, HOW = B.HOW = {}, hash = G.hash;
  G._.STRIDE = { baby: 10, child: 18, teen: 32, adult: 36, elder: 29 }; G._.TALL = { baby: 12, child: 22, teen: 28, adult: 31, elder: 30 };
  function move(name, how, fn) { M[name] = how; HOW[name] = fn; }

  /* ---- on their feet ---- */
  /* One foot through the eight pictures of two steps: where the ankle is, how high, which boot, how far the knee is bent. A foot that stands goes back under them as far as they walk, so it stays where it is on the ground. */
  var STEP = [[8.5, 0, 'strike', 1], [4.5, 0, 'flat', 1.05], [-0.5, 0, 'flat', 1], [-4.5, 0, 'flat', 1], [-9.5, 0, 'off', 1.02], [-7.5, 3, 'kick', 1.16], [-1.5, 3, 'swing', 1.12], [5.5, 2, 'reach', 1.05]], BOB = [0, -1, 0, 1], SWING = [-7, -4.6, -0.6, 2.4, 4.4, 2.4, -0.6, -4.6], LIFT = [-6, -7.4, -8.3, -7.6, -6, -7.6, -8.3, -7.4];
  function foot(i, s) { var q = STEP[i & 7]; return { a: [q[0], s, q[1]], b: q[2], k: q[3] }; }
  function walking(f, v, view) {
    var side = view > 1, s = side ? undefined : v.stage === 'child' ? 1.2 : 1.4;
    return { hip: [0, side ? 0 : [0.6, 1, 0.6, 0, -0.6, -1, -0.6, 0][f] * 0.7, BOB[f & 3]], lean: v.sex === 'f' && v.stage !== 'child' ? 0 : 1, n: foot(f, s), f: foot(f + 4, s), N: { h: [SWING[f], 0.6, LIFT[f]] }, F: { h: [SWING[f + 4 & 7], 0.6, LIFT[f + 4 & 7]] }, swing: [-1, 0, 1, 0][f & 3], twist: side ? 0 : [-1, -0.5, 0, 0.5, 1, 0.5, 0, -0.5][f] * 0.7,
      hem: side ? [[-2.6, 2.6, 0], [-2.2, 2.2, -1], [-0.6, 0.4, 0], [0, 1.4, 1]][f & 3] : [[0, 1, 1], [0, 0.6, 0.5], [0, 0, 0], [0, 0, -0.5], [-1, 0, -1], [-0.6, 0, -0.5], [0, 0, 0], [0, 0, 0.5]][f] };
  }
  move('walk', { n: 8, by: 'feet' }, function (f, v, view, o) { var J = walking(f, v, view); if (o.p && o.p.tool) { J.tool = { deg: 30 }; J.N = { h: [3.4 + SWING[f] * 0.2, 0.8, -5 + (f & 1) * 0.4] }; } return J; });
  /* With both hands full they lean back a little, or walk very upright with something on their head. */
  move('carry', { n: 8, by: 'feet' }, function (f, v, view, o) {
    var J = walking(f, v, view), how = o.p && B.bears(v, o.p), b = f & 3; if (!how) return J; J.load = how; J.twist = 0;
    if (how === 'head') { J.lean = 0; J.F = { h: [0.6, view > 1 ? 1 : 1.6, 9], e: [-0.6, 1, 0.2] }; if (view < 2) J.N.h = [SWING[f] * 0.8, 1, LIFT[f]]; return J; }
    J.lean = -1; J.N = J.F = { h: [5.4, view > 1 ? 0 : -0.4, -8 - (b === 1 ? 0.6 : 0)], e: [-1, 0.6, -0.4] }; return J;
  });

  /* ---- standing: they breathe, blink, look around, put their weight on the other leg ---- */
  var REST = [0, 0, 0, 0, 1, 1, 1, 1, 1, 0, 0, 0, 0, 2, 0, 1, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0], LOOP = 28 * 220;
  function standing(view) { var side = view > 1; return { n: { a: [side ? -1 : 0, side ? undefined : 2, 0] }, f: { a: [side ? 2 : 0, side ? undefined : 2, 0] }, N: { h: [0.6, 1, -8.6] }, F: { h: [1, 1, -8.6] }, hem: [0, 0, 0] }; }
  function seq(s) { return REST.map(function (x, i) { return s[i] === undefined ? x : s[i]; }); }
  function set(J, o) { for (var k in o) J[k] = o[k]; return J; }
  /* The first three pictures are the same for everybody who stands: still, breathing in, a blink. */
  function living(J, f) { if (f === 1) J.rise = 1; if (f === 2) J.eyes = 'shut'; return J; }
  move('stand', { n: 8, by: 'life', ms: 220, seq: REST.slice(0, 20).concat([3, 3, 3, 3, 0, 0, 2, 0]) }, function (f, v, view, o) {
    var J = living(standing(view), f), how = o.p && B.bears(v, o.p); if (how) { J.load = how; if (how === 'head') J.F = { h: [0.6, view > 1 ? 1 : 1.6, 9], e: [-0.6, 1, 0.2] }; else J.N = J.F = { h: [5.4, view > 1 ? 0 : -0.4, -8], e: [-1, 0.6, -0.4] }; } else if (o.p && o.p.tool) { J.tool = { deg: 30 }; J.N = { h: [3, 1, -5.6] }; } if (f === 3) J.look = -1; if (f === 4) J.look = 1; return J;
  });
  move('stand_shift', { n: 6, by: 'life', ms: 220, seq: [0, 0, 3, 4, 4, 5, 5, 5, 5, 5, 4, 4, 4, 4, 4, 5, 5, 5, 5, 5, 4, 4, 4, 4, 3, 0, 2, 0] }, function (f, v, view) { var J = living(standing(view), f); if (f > 2) { J.hip = [0, f === 3 ? 0.6 : 1, 0]; J.tilt = -1; J.slant = 0.6; J.n = { a: [view > 1 ? -1 : 0, view > 1 ? undefined : 2, 0] }; J.f = { a: [view > 1 ? 3.6 : 1.4, view > 1 ? undefined : 2.6, 0] }; J.hem = [0, 0.6, 0.6]; if (f === 5) J.rise = 1; } return J; });
  move('stand_hip', { n: 6, by: 'life', ms: 220, seq: [0, 3, 4, 4, 4, 5, 5, 5, 5, 5, 4, 4, 4, 4, 4, 5, 5, 5, 5, 5, 4, 4, 4, 4, 3, 0, 0, 0] }, function (f, v, view) { var J = living(standing(view), f); if (f > 2) { J.N = { h: f === 3 ? [0.6, 1.2, -7.4] : [0.2, -1.4, -6], e: [-0.7, 1, 0] }; J.tilt = 1; J.hip = [0, -0.6, 0]; J.look = f > 3 && v.own & 1 ? 1 : 0; if (f === 5) J.rise = 1; } return J; });
  move('stand_folded', { n: 6, by: 'life', ms: 220, seq: [0, 3, 4, 4, 4, 5, 5, 5, 5, 5, 4, 4, 4, 4, 4, 5, 5, 5, 5, 5, 4, 4, 4, 4, 3, 0, 0, 0] }, function (f, v, view) { var J = living(standing(view), f); if (f > 2) { J.N = { h: f === 3 ? [3, -2, -6] : [3.4, -5.6, -4.4], e: [0, 0.6, -1] }; J.F = { h: f === 3 ? [3, -2, -6.6] : [2.8, -5.6, -5.4], e: [0, 0.6, -1] }; if (f === 5) J.rise = 1; } return J; });
  move('stand_behind', { n: 5, by: 'life', ms: 220, seq: seq([0, 3, 3, 3, 4, 4, 4, 4, 4, 3, 3, 3, 3, 3, 3, 4, 4, 4, 4, 4, 3, 3, 3, 3, 0]) }, function (f, v, view) { var J = living(standing(view), f); if (f > 2) { J.N = { h: [-3.6, -2.4, -7.4], e: [-1, 0.6, 0] }; J.F = { h: [-3.2, -2.4, -7], e: [-1, 0.6, 0] }; if (f === 4) J.rise = 1; } return J; });
  move('stand_scratch', { n: 7, by: 'life', ms: 220, seq: [0, 0, 1, 1, 1, 0, 0, 3, 4, 5, 4, 5, 4, 5, 4, 6, 3, 0, 0, 1, 1, 1, 1, 0, 0, 2, 0, 0] }, function (f, v, view) { var J = living(standing(view), f); if (f > 2) J.N = { h: f === 3 ? [3, 0.6, 0] : f === 4 ? [0.4, 0.4, 7.4] : f === 5 ? [0.4, 0, 6.2] : [1, 0.4, 7], e: [0.4, 1, -0.2] }; return J; });
  move('stand_stretch', { n: 8, by: 'life', ms: 220, seq: [0, 0, 0, 1, 1, 1, 0, 0, 3, 4, 5, 6, 6, 5, 6, 6, 5, 4, 7, 0, 0, 1, 1, 1, 0, 2, 0, 0] }, function (f, v, view) { var J = living(standing(view), f); if (f > 2) { J.N = J.F = { h: [[2, 2, 0], [1, 2.6, 6], [-0.6, 3, 9], [-1, 2, 9.4], [3, 3, -4]][f - 3], e: [0, 1, 0.2] }; if (f === 5 || f === 6) { J.rise = 1; J.eyes = 'shut'; J.mouth = 1; J.nod = 1; J.lean = -1; } } return J; });
  /* Children cannot stand still. */
  move('stand_sway', { n: 7, by: 'life', ms: 220, seq: [0, 3, 4, 4, 3, 0, 5, 6, 6, 5, 0, 3, 4, 4, 3, 0, 5, 6, 6, 5, 0, 0, 2, 0, 1, 1, 1, 0] }, function (f, v, view) { var J = living(standing(view), f), s; if (f > 2) { s = f < 5 ? 1 : -1; J.hip = [0, s * (f % 2 ? 0.6 : 1), 0]; J.tilt = -s; J.N = { h: [f % 2 ? 1.6 : 3, 1, -7.6] }; J.F = { h: [f % 2 ? -1 : -3, 1, -7.6] }; J.hem = [s < 0 ? -1 : 0, s > 0 ? 1 : 0, s]; J.swing = s; } return J; });

  /* ---- the smallest ---- */
  var ARMS = { h: [2, 1, -2] };
  function little(f) { var J = { mode: 'sit', N: ARMS, F: ARMS }; if (f === 1) J.rise = 1; if (f === 2) J.eyes = 'shut'; if (f === 3) { J.look = -1; } if (f === 4) { J.N = { h: [2, 1.4, 2] }; J.kick = 1; } if (f === 5) { J.N = { h: [3, 2, 3] }; J.eyes = 'happy'; } if (f === 6) { J.N = { h: [3, -1, 1] }; J.nod = -1; } if (f === 7) { J.N = J.F = { h: [3.4, 0.6, 1.4] }; J.eyes = 'happy'; J.mouth = 1; J.rise = 1; } return J; }
  var BABY = { walk: function (f) { return { mode: 'crawl', step: f }; }, sleep: function (f) { return { mode: 'lie', rise: f === 1, eyes: 'shut' }; } };

  /* The joints of picture f of a movement. Old people stoop, and take their time. */
  B.joints = function (name, f, v, view, o) {
    var J; if (v.stage === 'baby') { J = (BABY[name] || little)(f, v, view); J.f = f; return J; }
    J = (HOW[name] || HOW.stand)(f, v, view, o || {}); J.f2 = J.f; if (v.stage === 'elder' && !J.lies) { J.lean = (J.lean || 0) + 2; J.head = [0.6, 1]; J.N = lower(J.N); J.F = lower(J.F); } J.ribbon = o && o.ribbon; return J;
  };
  function lower(a) { return { h: [a.h[0] + 0.6, a.h[1], a.h[2]], e: a.e }; }

  /* ---- which movement somebody makes right now. t: the time in ms, r.off their own moment in it ---- */
  function pick(p, r, t, l) { var k = Math.floor((t + (r && r.off || 0)) / LOOP), x = hash(p.id || 0, k, 47), i; for (i = 0; i < l.length; i += 2) if ((x -= l[i + 1]) < 0) return l[i]; return l[0]; }
  var IDLE = { child: ['stand', 0.3, 'stand_sway', 0.45, 'stand_scratch', 0.12, 'stand_hip', 0.05, 'stand_stretch', 0.08], teen: ['stand', 0.4, 'stand_shift', 0.2, 'stand_hip', 0.14, 'stand_folded', 0.12, 'stand_scratch', 0.08, 'stand_stretch', 0.06], adult: ['stand', 0.36, 'stand_shift', 0.2, 'stand_hip', 0.16, 'stand_folded', 0.12, 'stand_behind', 0.06, 'stand_scratch', 0.06, 'stand_stretch', 0.04], elder: ['stand', 0.4, 'stand_behind', 0.34, 'stand_shift', 0.1, 'stand_hip', 0.1, 'stand_scratch', 0.06] };
  G._.moveOf = function (p, r, t) {
    var pose = p.pose, stage = (r && r.stage) || 'adult'; if (stage === 'baby') return pose === 'sleep' ? 'sleep' : pose === 'walk' || pose === 'carry' ? 'walk' : 'sit';
    if (pose === 'walk') return p.carry && p.carry.id ? 'carry' : 'walk'; if (M[pose]) { if (pose !== 'stand') return pose; } return p.tool || p.carry ? 'stand' : pick(p, r, t || 0, IDLE[stage] || IDLE.adult);
  };
})();
