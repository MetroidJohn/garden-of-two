/* Garden of Two — small 8-bit sounds, made on the spot from square, triangle and noise voices. Nothing plays before the first
   click in the page, everything is quiet and short, and when the world runs fast most of it stays silent. */
(function () {
  'use strict';
  var ctx = null, out = null, noise = null, last = {}, on = true;
  try { on = localStorage.getItem('garden-of-two-sound') !== 'off'; } catch (e) { }
  function start() {
    if (ctx || !on) return;
    try {
      ctx = new (window.AudioContext || window.webkitAudioContext)(); out = ctx.createGain(); out.gain.value = 0.16; out.connect(ctx.destination); if (G.sound.wire) G.sound.wire(ctx, out);          // js/76-life-sounds.js: one slider and one limiter for everything
      noise = ctx.createBuffer(1, ctx.sampleRate * 0.3, ctx.sampleRate); var d = noise.getChannelData(0), i, v = 0; for (i = 0; i < d.length; i++) { if (i % 6 === 0) v = Math.random() * 2 - 1; d[i] = v; }
    } catch (e) { ctx = null; }
  }
  /* One note: pitch (or a slide [from, to]), when it starts, how long, how loud, which voice. */
  function note(f, at, len, vol, kind) {
    var t = ctx.currentTime + at, o = ctx.createOscillator(), g = ctx.createGain();
    o.type = kind || 'square'; o.frequency.setValueAtTime(f[0] || f, t); if (f[1]) o.frequency.exponentialRampToValueAtTime(f[1], t + len);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.008); g.gain.exponentialRampToValueAtTime(0.001, t + len);
    o.connect(g); g.connect(out); o.start(t); o.stop(t + len + 0.02);
  }
  function hit(at, len, vol, low) {
    var t = ctx.currentTime + at, s = ctx.createBufferSource(), g = ctx.createGain(), f = ctx.createBiquadFilter();
    s.buffer = noise; f.type = 'lowpass'; f.frequency.value = low; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + len);
    s.connect(f); f.connect(g); g.connect(out); s.start(t); s.stop(t + len);
  }
  function tune(list, step, len, vol, kind) { list.forEach(function (f, i) { if (f) note(f, i * step, len, vol, kind); }); }
  var SOUNDS = {
    idea: function () { tune([660, 880, 1175], 0.07, 0.16, 0.35, 'triangle'); },
    'new': function () { tune([523, 659, 784, 1047, 0, 1047], 0.1, 0.24, 0.4); tune([262, 330, 392, 523], 0.1, 0.3, 0.4, 'triangle'); },
    birth: function () { tune([784, 988, 880, 1175], 0.13, 0.3, 0.32, 'triangle'); },
    love: function () { tune([587, 740, 880], 0.14, 0.35, 0.28, 'triangle'); },
    farewell: function () { tune([440, 392, 330, 294], 0.26, 0.55, 0.26, 'triangle'); },
    arrive: function () { tune([392, 523, 494, 587], 0.12, 0.2, 0.28, 'triangle'); },
    chop: function () { hit(0, 0.08, 0.4, 900); note([180, 90], 0, 0.07, 0.25, 'triangle'); },
    craft: function () { hit(0, 0.05, 0.22, 2600); note([900, 700], 0, 0.04, 0.12); },
    splash: function () { hit(0, 0.2, 0.22, 1500); },
    build: function () { hit(0, 0.1, 0.35, 600); hit(0.13, 0.08, 0.25, 700); },
    horn: function () { tune([196, 196, 262, 196], 0.24, 0.42, 0.3, 'sawtooth'); tune([98, 98, 131, 98], 0.24, 0.42, 0.34, 'triangle'); },
    clash: function () { hit(0, 0.05, 0.28, 5200); note([1750, 1320], 0, 0.06, 0.1); },
    bow: function () { hit(0, 0.07, 0.12, 3400); note([420, 260], 0, 0.05, 0.1, 'triangle'); },
    shot: function () { hit(0, 0.16, 0.42, 900); note([260, 80], 0, 0.1, 0.24, 'triangle'); },
    boom: function () { hit(0, 0.5, 0.6, 240); note([110, 38], 0, 0.45, 0.5, 'triangle'); },
    bells: function () { tune([784, 988, 1175, 1568, 1175], 0.2, 0.6, 0.28, 'triangle'); tune([392, 494, 587, 784, 587], 0.2, 0.6, 0.2, 'triangle'); },
    click: function () { note(740, 0, 0.04, 0.2); },
    /* Under the ground, very soft, while somebody is looking in: a pick on stone and what comes back of it, a drop, the cart. js/76-mine-view.js */
    below_pick: function () { var f = 1500 + Math.random() * 500; hit(0, 0.03, 0.1, 4200); note([f, f * 0.8], 0, 0.035, 0.035, 'triangle'); hit(0.15, 0.03, 0.025, 1500); },
    below_drop: function () { var f = 820 + Math.random() * 380; note([f, f * 1.9], 0, 0.05, 0.05, 'sine'); note([f, f * 1.9], 0.16, 0.05, 0.016, 'sine'); },
    below_cart: function () { hit(0, 0.26, 0.03, 260); hit(0.04, 0.02, 0.04, 1300); hit(0.2, 0.02, 0.03, 1300); },
    /* Living together: somebody talking to a crowd, a pebble in a jar, two people who have run out of words, a vote that is over. */
    murmur: function () { var s = Math.floor(performance.now() / 1000), i, f; for (i = 0; i < 6; i++) { f = 132 + G.hash(s, i, 3) * 58; if (G.hash(s, i, 4) < 0.8) note([f, f * 0.86], i * 0.13, 0.12, 0.13, 'triangle'); } hit(0.1, 0.7, 0.025, 500); },
    pebble: function () { hit(0, 0.03, 0.2, 5200); note([1500, 1150], 0, 0.04, 0.1, 'triangle'); hit(0.09, 0.02, 0.1, 4200); note([1250, 1000], 0.09, 0.03, 0.05, 'triangle'); },
    thud: function () { hit(0, 0.1, 0.42, 420); note([140, 62], 0, 0.1, 0.36, 'triangle'); note([330, 296], 0.09, 0.08, 0.13); note([262, 185], 0.18, 0.13, 0.13); },
    cheer: function () { hit(0, 0.28, 0.08, 1800); tune([523, 659, 784, 659, 880], 0.07, 0.14, 0.2, 'triangle'); hit(0.2, 0.28, 0.07, 2400); }
  };
  G.sound = {
    get on() { return on; },
    setOn: function (v) { on = !!v; if (!on && G.sound.unwire) G.sound.unwire(); try { localStorage.setItem('garden-of-two-sound', on ? 'on' : 'off'); } catch (e) { } if (on) start(); else if (ctx) { ctx.close(); ctx = null; } },
    play: function (name) {
      var now = performance.now(), gap = { shot: 120, clash: 150, bow: 200, boom: 700, chop: 260, craft: 320, splash: 500, build: 300, click: 40, idea: 500 }[name] || 900;
      if (!on || !ctx || !SOUNDS[name] || now - (last[name] || -9999) < gap) return;
      last[name] = now; try { SOUNDS[name](); } catch (e) { }
    }
  };
  G.sound.more = function (make) { var l = make({ note: note, hit: hit, tune: tune }), k; for (k in l) SOUNDS[k] = l[k]; };          // js/74-disaster-view.js brings its own
  G.sound.set = G.sound.setOn;                          // the switch in the menu
  function calm() { return !G.game || G.game.speed <= 3; }
  function hear(what, fn) { G.on(what, function (e) { if (!G._.EVENT_SOUNDS) fn(e); }); }          // js/76-life-sounds.js tells all of this better, if it is there
  /* Something that can be heard only from close by, and only at a speed ears can follow. x, y: tiles of the town in view. */
  G.sound.near = function (name, x, y) {
    var p, now = performance.now(); if (!on || !ctx || !SOUNDS[name] || !calm() || !G.view || !G.view.toScreen || (G.far && G.far.on)) return;
    if (now - (last[name] || -9999) < ({ murmur: 2300, pebble: 90, thud: 330 }[name] || 900)) return;
    p = G.view.toScreen(x, y); if (!p || p.x < 0 || p.y < 0 || p.x > innerWidth || p.y > innerHeight) return;
    last[name] = now; try { SOUNDS[name](); } catch (e) { }
  };
  hear('rule', function (e) { var c = e.town && e.town.camp; if (e.how === 'vote' && c && e.town.id === G.focus) G.sound.near('cheer', c.x + 0.5, c.y + 0.5); });
  hear('idea', function () { if (calm()) G.sound.play('idea'); });
  hear('new', function () { G.sound.play('new'); });
  hear('birth', function () { if (calm()) G.sound.play('birth'); });
  hear('love', function () { if (calm()) G.sound.play('love'); });
  hear('death', function () { G.sound.play('farewell'); });
  hear('arrive', function () { if (calm()) G.sound.play('arrive'); });
  hear('war', function (e) { if (e.what === 'begins') G.sound.play('horn'); else if (e.what === 'peace' || e.what === 'free') G.sound.play('bells'); else if ((e.what === 'seen' || (e.what === 'fight' && !(e.trip && e.trip.fight && e.trip.fight.seen))) && calm()) G.sound.play('horn'); });
  hear('clash', function (e) {
    if (e.fist && e.town === G.focus) { G.sound.near('thud', e.x, e.y); return; }        // bare hands: js/49-feuds.js
    if (!calm() || !G.view || !G.view.toScreen || e.town !== G.focus) return;
    var p = G.view.toScreen(e.x, e.y); if (p && p.x > -60 && p.y > -60 && p.x < innerWidth + 60 && p.y < innerHeight + 60) G.sound.play(e.gun ? 'boom' : e.shot ? 'shot' : e.far ? 'bow' : 'clash');
  });
  hear('fx', function (e) {                             // work can be heard only at normal speed and only when it is in view
    if (!G.game || G.game.speed !== 1 || !G.view || !G.view.toScreen) return;
    var k = { chip: 'chop', spark: 'craft', splash: 'splash', puff: 'build' }[e.type], p; if (!k) return;
    p = G.view.toScreen(e.x, e.y); if (p && p.x > 0 && p.y > 0 && p.x < innerWidth && p.y < innerHeight) G.sound.play(k);
  });
  /* Thunder: s seconds after the light, loud 0..1. Close by it cracks before it rolls; far away it only rolls. js/73-weather-view.js */
  G.sound.thunder = function (s, loud) {
    var i, t; if (!on || !ctx || !calm() || (G.far && G.far.on)) return;
    try { if (loud > 0.8) { hit(s, 0.22, 0.5, 2600); hit(s + 0.05, 0.3, 0.7, 700); } for (i = 0, t = s; i < (loud > 0.8 ? 7 : 5); i++, t += 0.16 + G.hash(i, Math.floor(s * 99), 5) * 0.14) { hit(t, 0.3, (loud > 0.8 ? 0.75 : 0.34) * (1 - i / 9), 190 - i * 14); note([62 - i * 3, 34], t, 0.34, (loud > 0.8 ? 0.4 : 0.2) * (1 - i / 8), 'triangle'); } } catch (e) { }
  };
  /* Rain and wind as long as they last: two quiet hisses that rise and fall. n: 0..1. */
  var beds = {};
  function bed(name, n) {
    var b = beds[name], i, d, v = 0, s, now; if (!ctx) { beds = {}; return; } if (b && b.ctx !== ctx) b = beds[name] = null; if (!b && n < 0.05) return;
    if (!b) {
      s = ctx.createBufferSource(); s.buffer = ctx.createBuffer(1, ctx.sampleRate * 2.6, ctx.sampleRate); d = s.buffer.getChannelData(0); for (i = 0; i < d.length; i++) { if (i % (name === 'rain' ? 3 : 9) === 0) v = Math.random() * 2 - 1; d[i] = v; }
      b = beds[name] = { ctx: ctx, s: s, g: ctx.createGain(), f: ctx.createBiquadFilter(), n: 0 }; b.f.type = 'bandpass'; b.f.frequency.value = name === 'rain' ? 3200 : 420; b.f.Q.value = name === 'rain' ? 0.4 : 1.6; b.g.gain.value = 0; s.loop = true; s.connect(b.f); b.f.connect(b.g); b.g.connect(out); s.start();
    }
    now = ctx.currentTime; b.g.gain.setTargetAtTime(n * (name === 'rain' ? 0.16 : 0.34) * (name === 'wind' ? 0.7 + 0.3 * Math.sin(now * 1.3) : 1), now, 0.5); if (name === 'wind') b.f.frequency.setTargetAtTime(330 + 160 * Math.sin(now * 0.7), now, 0.6);
  }
  G.sound.air = function (rain, wind) { var q = on && calm() && G.game && G.game.speed > 0 && !(G.far && G.far.on) ? 1 : 0; try { bed('rain', rain * q); bed('wind', wind * q); } catch (e) { } };
  if (typeof window !== 'undefined') ['pointerdown', 'keydown'].forEach(function (e) { window.addEventListener(e, start, { once: true, capture: true }); });
})();
