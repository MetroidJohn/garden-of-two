/* A stand-in for the picture and the loudspeakers, so that js/76-life-sounds.js can be listened to in Node: everybody of the town in view, the clock of js/70-view.js, and a list of what was played.
     const stage = require('./sound-stage.js')(G); stage.run(seconds, {before: fn}); stage.heard = [{id, t, g, pan, rate, len, bus, buf}], stage.cost: milliseconds of work for stage.pictures pictures */
'use strict';
module.exports = function (G, o) {
  o = Object.assign({ W: 1280, H: 800, z: 3 }, o); const T = 16, by = new Map(), all = [], clock = { life: 0, now: 0, pace: 1, frame: 0, dt: 16 }, heard = [], loops = []; let sky = { wet: 0, dark: 0, snow: 0, season: 0 };
  const eye = { x: 0, y: 0 }, town = () => G.town(G.focus), look = () => { const P = G.S.people.filter(p => !p.at && p.town === G.focus); let best = -1; const c = town().camp; eye.x = c.x + 0.5; eye.y = c.y + 0.5; P.forEach(p => { const n = P.filter(q => G.dist(p.x, p.y, q.x, q.y) < 10).length; if (n > best) { best = n; eye.x = p.x; eye.y = p.y; } }); }; look();
  function follow() { all.length = 0; for (const p of G.S.people) { if (p.at || p.town !== G.focus) continue; let r = by.get(p.id); if (!r || r.p !== p) { r = { p, id: p.id, off: G.hash(p.id, 5, 12) * 4000, out: true, stage: G.stage(p) }; by.set(p.id, r); } const b = p.in && G.byId(G.S.builds, p.in); r.out = !b || b.k === 'leaf_bed' || b.k === 'lean_to'; all.push(r); } if (o.most) all.length = Math.min(all.length, o.most); }
  G.game = G.game || { speed: 1, flow: 1, state: 'playing', trip: null };
  G.view = G.view || {}; G.view.kit = { T, clock, all, works: [], sky, season: () => G.date().season, map: () => town().map, sheet: () => ({ W: o.W, H: o.H, Z: o.z, left: Math.round(eye.x * T * o.z - o.W / 2), top: Math.round(eye.y * T * o.z - o.H / 2), midX: o.W / 2, midY: o.H / 2 }) };
  const io = { play(b, q) { heard.push(Object.assign({ t: clock.now + (q.at || 0) * 1000, buf: b }, q)); return { stop() { } }; }, loop(b, bus) { const l = { b, bus, sets: [], from: clock.now }; loops.push(l); return { set(g, pan, rate) { l.sets.push([clock.now, g, pan, rate]); }, stop() { l.to = clock.now; } }; } };
  G.sound.use(io); const stage = { cost: 0, pictures: 0, heard, loops, eye, look, clock, io, sky, all, town, follow };
  /* So many seconds of life at 60 pictures a second. */
  stage.run = function (sec, q) { q = q || {}; let owed = 0; for (let f = 0; f < sec * 60; f++) { const s = G.game.speed; owed += s / 6; while (owed >= 1) { if (q.before) q.before(); G.tick(); owed--; } clock.dt = 1000 / 60; clock.now += clock.dt; clock.pace = s ? 1 + Math.log(s) * 0.42 : 0; clock.life += clock.dt * clock.pace; clock.frame++; follow(); sky.dark = G.darkness(); const c0 = process.cpuUsage(); G.sound.hear(clock.now); const c1 = process.cpuUsage(c0); stage.cost += (c1.user + c1.system) / 1000; stage.pictures++; G.soundPump(q.pump || 1e9); } return stage; };
  return stage;
};
