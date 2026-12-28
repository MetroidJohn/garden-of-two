/* Garden of Two — buildings, part 4: the electric and modern ages (train, power house, car, airplane, wire pole, movie theater, hospital, solar panel, wind turbine, rocket), and ten all-purpose designs for the places people think up themselves.
   The rules are in design/ART.md and design/MOVING.md, the brushes in js/60-brush.js, more tools in js/65-builds-3.js (G._.town). */
(function () {
  'use strict';
  const hash = G.hash, lay = G._.lay, B = G._.brush, { TAU, clamp, lerp, noise, SHADE, RAMP } = B, { each, clad, whole, kind, build, round, stonework, smooth, cone, gable, cloud, tube, melt, guest, put, today } = G._.town;

  /* ---- color: every letter of the palette as six tones from dark to light, the letter itself the fourth, so that any two letters somebody chooses can paint a whole house ---- */
  const SIX = {}; [['kkkI54321www', 'I54321w'], ['kkkabcdeEXX', 'abcdeE'], ['kkkfghijXX', 'fghij'], ['kfgNMGLjXX', 'NMGL'], ['kka@TRPQEX', '@TRPQ'], ['I54ZYUww', 'ZYU'], ['kka09876ww', '09876'], ['kkkpqrsSXX', 'pqrsS'], ['kkaVWtJeEX', 'VWtJ'], ['aVtuvxXww', 'uvxX'], ['kkklmnoOww', 'lmnoO'], ['kkfDFHOww', 'DFH'], ['kkKyzABSww', 'yzAB'], ['kpqCBSww', 'C']].forEach(([all, own]) => { for (const c of own) { const i = all.indexOf(c); SIX[c] = all.slice(i - 3, i + 3); } }); SIX.k = SIX.I; SIX.K = SIX.y;
  function paints(o, usual) { let a = o.paint && SIX[o.paint[0]] ? o.paint[0] : usual[0], b = o.paint && SIX[o.paint[1]] ? o.paint[1] : usual[1]; if (a === b) b = 'w1XxeEOjBU'.includes(a) ? 'q' : 'E'; return [SIX[a], SIX[b]]; }

  /* ---- steam train: engine and tender on a piece of track of their own. It stands there and breathes; when somebody drives it (state 1) it rolls to the end of the rails and back ---- */
  const TRAIN = { body: ['kkfghi', 'kkapqr', 'kklmno', 'kkI543'] }, ROLL = [0, 0, 0, 1, 2, 4, 6, 8, 9, 10, 10, 10, 10, 10, 9, 8, 6, 4, 2, 1, 0, 0, 0, 0];
  /* A wheel of iron with a red heart. */
  function driver(p, x, y, r, turn, w) { each(p, x - r, y - r, x + r, y + r, (u, v) => { const a = u - x, b = v - y, d = Math.hypot(a, b), l = -a * 0.6 - b * 0.8; if (d > r + 0.1) return null; if (d > r - 1.1) return l > 0.4 * r ? '1' : l > -0.4 * r ? '3' : '5'; if (d > r - 2.4) return l > 0 ? 'r' : 'q'; for (let k = 0; k < w; k++) { const c = (turn + k / w) * TAU, s = a * Math.cos(c) + b * Math.sin(c), t = Math.abs(b * Math.cos(c) - a * Math.sin(c)); if (s > 0 && t < 0.8) return l > 0 ? 's' : 'r'; } return d < 1.6 ? '3' : 'k'; }); return p; }
  /* Everything that rolls, its front wheel at x: roll: how far it has come, in pixels. */
  function engine(px, dx, roll, o, f) {
    const n = kind(o), M = TRAIN.body[n], winter = o.season === 3, X = x => x + dx, iron = '33213344455II', lit = o.night, turn = -roll / (TAU * 7), tub = (h, k) => M[clamp([4, 5, 4, 4, 3, 3, 3, 2, 2, 2, 1, 1][Math.floor((h + 0.5) / k * 12)], 0, 5)];
    /* under the boiler: frame, a red beam */
    lay(px, p => { p.rect(X(8), 41, 48, 6, 'I').rect(X(8), 41, 48, 1, '4').rect(X(4), 42, 4, 5, 'r').rect(X(4), 42, 4, 1, 's').rect(X(4), 46, 4, 1, 'q').rect(X(56), 43, 16, 4, 'I').rect(X(56), 43, 16, 1, '4'); p.poly([[X(1), 53], [X(5), 47], [X(9), 47], [X(9), 53]], 'q'); [2, 4, 6, 8].forEach(i => p.line(X(i), 52, X(6 + (i >> 2)), 47, i % 4 ? 's' : 'r')); });
    /* the tender with its coal */
    lay(px, p => { p.rect(X(58), 28, 14, 15, M[3]).rect(X(58), 28, 14, 1, M[5]).rect(X(58), 28, 1, 15, M[4]).rect(X(70), 28, 2, 15, M[1]).rect(X(58), 42, 14, 1, M[1]).rect(X(60), 31, 9, 9, 'v').rect(X(61), 32, 8, 8, 't').rect(X(61), 32, 7, 7, M[2]); each(p, X(58), 20, X(71), 27, (x, y) => { const u = (x - X(64.5)) / 7, t = 27 - 5.4 * Math.sqrt(Math.max(0, 1 - u * u)) - hash(x - dx >> 1, 1, 4) * 1.6; return y < t ? null : winter && y < t + 1.6 ? 'w' : 'kI5k4I'[Math.floor(hash(x - dx, y, 3) * 6)]; }); });
    [[61.5, 48.4], [68.5, 48.4]].forEach(([x, y]) => lay(px, p => driver(p, X(x), y, 3.4, turn * 2, 5)));
    /* the boiler, bands of brass, the round front */
    lay(px, p => { for (let y = 0; y < 18; y++) p.rect(X(16), 23 + y, 30, 1, tub(y, 18)); [21, 29, 37].forEach(x => { for (let y = 0; y < 18; y++) p.rect(X(x), 23 + y, 1, 1, 'XXxxvvvuuutttVVVVV'[y]); }); for (let y = 0; y < 18; y++) p.rect(X(8), 23 + y, 8, 1, iron[Math.floor(y / 18 * 13)]); p.set(X(8), 23, '.').set(X(8), 40, '.').rect(X(7), 25, 1, 14, '5').rect(X(7), 26, 1, 5, '3'); p.rect(X(18), 32, 26, 1, '1').rect(X(18), 33, 26, 1, '4'); if (winter) p.rect(X(17), 23, 10, 1, 'w').rect(X(31), 23, 5, 1, 'w'); });
    /* chimney, sand box, dome, whistle, the lamp in front */
    lay(px, p => { for (let i = 0; i < 6; i++) p.rect(X(10 + i), 9, 1, 14, iron[i * 2 + 1]); for (let i = 0; i < 10; i++) p.rect(X(8 + i), 5, 1, 4, 'eJJJttWWVa'[i]); p.rect(X(8), 5, 10, 1, winter ? 'w' : 'E').rect(X(9), 4, 8, 1, 'k').rect(X(9), 21, 8, 2, '5').rect(X(9), 21, 4, 1, '3'); });
    lay(px, p => { each(p, X(24), 13, X(33), 23, (x, y) => { const u = x - X(28.5), w = y < 18 ? 4.4 * Math.sqrt(Math.max(0, 1 - Math.pow((18 - y) / 5.2, 2))) : 4.4 + (y > 21 ? 1 : 0); return Math.abs(u) > w ? null : 'XXxxvvuuttV'[clamp(Math.floor((u + 5) * 1.05), 0, 10)]; }); p.rect(X(37), 18, 2, 5, 'v').rect(X(37), 18, 1, 5, 'x').rect(X(36), 17, 4, 1, 'x').rect(X(21), 19, 2, 4, M[4]).rect(X(20), 18, 4, 1, M[5]); });
    lay(px, p => p.rect(X(3), 26, 5, 6, 'v').rect(X(3), 26, 5, 1, 'x').rect(X(2), 27, 2, 4, lit ? 'X' : 'O').set(X(2), 27, 'w').rect(X(7), 27, 1, 5, 't').rect(X(4), 25, 3, 1, '4'));
    /* the cab: a wide roof, an open window, somebody in it */
    lay(px, p => { p.rect(X(44), 15, 14, 28, M[3]).rect(X(44), 15, 1, 28, M[5]).rect(X(56), 15, 2, 28, M[1]).rect(X(47), 18, 9, 11, lit ? 'v' : 'k').rect(X(47), 18, 9, 2, lit ? 'u' : 'k').rect(X(46), 17, 11, 1, 'x').rect(X(46), 29, 11, 1, 'v').rect(X(46), 18, 1, 11, 'v').rect(X(56), 18, 1, 11, 't').rect(X(47), 33, 8, 7, M[2]).rect(X(47), 33, 8, 1, 'v').rect(X(47), 39, 8, 1, 't').rect(X(47), 33, 1, 7, 'v').rect(X(54), 33, 1, 7, 't'); });
    if (o.state === 1) put(px, guest(31 + n, { move: f % 12 < 8 ? 'sit' : 'sit_look', dir: 2, frame: f >> 3 }), X(53), 38, X(47), 18, X(55), 28); lay(px, p => { p.rect(X(41), 11, 20, 4, '4').rect(X(41), 11, 20, 1, winter ? 'w' : '2').rect(X(42), 10, 18, 1, winter ? 'w' : '3').rect(X(41), 14, 20, 1, 'I').rect(X(56), 12, 5, 2, '5'); }); px.shade(X(44), 15, 14, 2);
    /* cylinder and wheels, the rods in front of them */
    [[13.5, 48.5]].forEach(([x, y]) => lay(px, p => driver(p, X(x), y, 3.4, turn * 2, 5))); [[26, 45], [41, 45]].forEach(([x, y]) => lay(px, p => driver(p, X(x), y, 7.4, turn, 8)));
    lay(px, p => { for (let y = 0; y < 6; y++) p.rect(X(10), 40 + y, 9, 1, '213345'[y]); p.rect(X(10), 40, 1, 6, 'x').rect(X(18), 40, 1, 6, 'v'); }); const a = turn * TAU + 0.5, cx = Math.cos(a) * 4, cy = Math.sin(a) * 4; lay(px, p => { p.limb([[X(19), 43], [X(26) + cx, 45 + cy]], 2, '134').limb([[X(26) + cx, 45 + cy], [X(41) + cx, 45 + cy]], 3, 'w24').disc(X(26) + cx, 45 + cy, 1, 'v').disc(X(41) + cx, 45 + cy, 1, 'v'); });
    return px;
  }
  build('steam_train', { sw: 84, sh: 62, smoke: [23, 2], lights: [[14, 28, 1.8], [61, 23, 1.6]], draw(px, o) {
    const winter = o.season === 3; /* gravel, sleepers, rails */
    each(px, 0, 50, 83, 61, (x, y) => { const e = 50.5 + noise(x / 4, 1, 3) * 1.6, b = 61 - noise(x / 5, 2, 3) * 2; return y < e || y > b ? null : winter && noise(x / 5, y / 3, 7) > 0.42 ? (y > b - 1.4 ? '2' : 'w') : ['3', '4', '2', '4', '5', '3'][Math.floor(hash(x >> 1, y, 5) * 6)]; });
    lay(px, p => { for (let x = 1; x < 82; x += 8) p.rect(x, 53, 5, 7, 'b').rect(x, 53, 5, 1, winter ? 'w' : 'c').rect(x + 4, 54, 1, 6, 'a'); }); [52, 57].forEach(y => px.rect(0, y, 84, 1, winter ? 'w' : '1').rect(0, y + 1, 84, 1, '4').rect(0, y + 2, 84, 1, 'k')); px.rect(0, 53, 84, 2, 'I').rect(0, 52, 84, 1, '2');
    whole(px, 'steam_train', o, ['engine']);
  }, parts: [
    { name: 'engine', x: 0, y: 0, w: 84, h: 62, n: 24, ms: 130, draw(px, f, o) { const run = o.state === 1, d = run ? ROLL[f] : 0; engine(px, 10 - d, d, o, run ? f : 0); } },
    /* steam out of the cylinder, and sometimes the valve on top lets off */
    { hot: 1, x: -4, y: 34, w: 34, h: 22, n: 24, ms: 110, draw(px, f, o) { const d = o.state === 1 ? ROLL[f] : 0; for (let i = 0; i < 4; i++) { const t = f / 10 - i * 0.14; if (t > 0 && t < 1) cloud(px, 27 - d - t * 11, 15 - t * 3 + i % 2, 1 + 2.6 * Math.sin(t * Math.PI)); } } },
    { hot: 1, x: 34, y: 0, w: 28, h: 22, n: 34, ms: 115, draw(px, f) { if (f < 20 || f > 30) return; for (let i = 0; i < 4; i++) { const t = (f - 20) / 10 - i * 0.12; if (t > 0 && t < 1) cloud(px, 15 + t * 6, 16 - t * 13, 0.9 + 2.4 * t); } } }
  ] });

  /* ---- power house: a hall of brick with a glass arch, behind it a wheel wound with copper, as tall as a man; the wires leave from the roof ---- */
  const POWER = { wall: ['aVWttJ', 'aVWttJ', 'I54332', 'abcdde'], roof: ['slate', 'teal', 'tile', 'slate'], door: ['jhg', 'srq', 'onm', 'xvt'] };
  /* The machine, its middle at (cx, cy). Copper coils stand still around the wheel; the wheel turns. */
  function dynamo(px, cx, cy, turn, night) {
    lay(px, p => each(p, cx - 14, cy - 14, cx + 14, cy + 14, (x, y) => { const u = x - cx, v = y - cy, d = Math.hypot(u, v), l = (-u * 0.6 - v * 0.8) / (d || 1), a = Math.atan2(v, u) / TAU + 1; if (d > 13.4) return null; if (d > 12.2) return l > 0.4 ? '1' : l > -0.3 ? '3' : '5'; if (d > 8.4) { const q = (a * 12) % 1; return q < 0.16 ? 'k' : 'eJJttWWV'[clamp(Math.floor((q - 0.16) * 5 + (l > 0.3 ? 0 : l > -0.3 ? 1.6 : 3) + (d > 11 || d < 9.4 ? 1 : 0)), 0, 7)]; } if (d > 7.6) return 'k'; const b = ((a - turn) * 5 % 1 + 1) % 1; if (d > 6.2) return l > 0 ? 'X' : l > -0.6 ? 'v' : 't'; return d < 2 ? (l > 0 ? '1' : '3') : b < 0.34 ? (l > 0 ? 's' : 'r') : b < 0.42 ? 'q' : night ? 'l' : 'k'; })); return px;
  }
  build('generator', { sw: 62, sh: 86, smoke: [53, 2], lights: [[31, 62, 3], [55, 62, 1.2], [8, 52, 1.1]], draw(px, o) {
    const n = kind(o), winter = o.season === 3, W = POWER.wall[n], R = RAMP[POWER.roof[n]], cap = winter ? 'w' : '1';
    /* the chimney */
    lay(px, p => { p.bricks(48, 6, 57, 48, 4, W); p.shade(54, 6, 4, 43).rect(48, 6, 1, 43, W[5]); [[14, 4], [22, 2]].forEach(([y, h]) => p.rect(48, y, 7, h, 'w').rect(55, y, 3, h, '2')); p.rect(47, 4, 12, 3, '2').rect(47, 4, 12, 1, cap).rect(56, 4, 3, 3, '4').rect(49, 3, 8, 1, 'k'); });
    /* the masts of the wires, with bells of glass */
    lay(px, p => { p.rect(5, 26, 2, 16, 'c').rect(5, 26, 1, 16, 'e').rect(13, 24, 2, 18, 'c').rect(13, 24, 1, 18, 'e').rect(1, 29, 18, 2, 'd').rect(1, 30, 18, 1, 'b').rect(3, 35, 14, 2, 'd').rect(3, 36, 14, 1, 'b'); [2, 9, 16].forEach(x => p.rect(x, 26, 2, 3, 'H').set(x, 26, 'O').rect(x, 28, 2, 1, 'F')); [4, 10, 15].forEach(x => p.rect(x, 33, 2, 2, 'H').set(x, 33, 'O')); });
    /* the two wings under their roofs */
    lay(px, p => { p.bricks(2, 46, 60, 80, 5, W); p.shade(56, 46, 5, 34).shade(2, 46, 58, 3).stones(1, 79, 60, 84, 3, 5).rect(1, 79, 60, 1, cap); });
    [[0, 17, 1], [44, 61, 0]].forEach(([a, b, left]) => lay(px, p => { const inside = (x, y) => y >= 38 && y < 47 && (left ? x >= a + (46 - y) * 0.4 : x <= b - (46 - y) * 0.4) && x >= a && x <= b; p.tiles(a, 38, b, 46, inside, R, 6); if (winter) p.snowed(a, 37, b, 46, inside, 3); p.rect(a, 47, b - a + 1, 1, '3').rect(a, 48, b - a + 1, 1, '5'); if (winter) melt(p); }));
    lay(px, p => p.door(2, 55, 12, 25, { ramp: POWER.door[n], frame: 'w12', lit: o.night, step: false })); lay(px, p => { p.rect(6, 50, 4, 1, '4').rect(6, 51, 4, 2, o.night ? 'X' : 'v').rect(7, 53, 2, 1, o.night ? 'x' : 'u'); });
    lay(px, p => { p.rect(51, 53, 8, 20, '1').rect(58, 53, 1, 20, '3').rect(52, 52, 6, 1, 'w').rect(52, 54, 6, 18, o.night ? 'x' : 'm'); for (let y = 54; y < 72; y++) for (let x = 52; x < 58; x++) if (y % 6 === 5 || x === 55) p.set(x, y, '4'); else if ((x + y) % 7 < 2) p.set(x, y, o.night ? 'w' : 'o'); p.rect(50, 73, 10, 1, cap); });
    /* the hall stands forward, its gable climbs in steps */
    lay(px, p => {
      const top = x => { const a = Math.abs(x - 31); return a < 6 ? 14 : a < 11 ? 19 : a < 16 ? 24 : 30; }; clad(p, 13, 14, 49, 80, (x, y) => y >= top(x), (q, w, h) => q.bricks(0, 0, w - 1, h - 1, 8, W)); p.shade(45, 30, 5, 50); for (let y = 24; y < 80; y++) p.set(13, y, y >= 30 ? W[5] : p.get(13, y)); p.rect(12, 79, 39, 5, '3').stones(12, 79, 50, 84, 3, 7).rect(12, 79, 39, 1, cap);
      for (let x = 13; x < 50; x++) { const t = top(x); p.set(x, t, cap).set(x, t + 1, x > 42 ? '4' : '2'); } [[25, 14, 19], [20, 19, 24], [15, 24, 30]].forEach(([x, a, b]) => p.rect(x + 0, a, 1, b - a, '1').rect(62 - x, a, 1, b - a, '4'));
      p.disc(31, 27.5, 5.6, 'v').disc(30.8, 27.3, 5.4, 'x').disc(31, 27.5, 4.4, 'l').disc(30.7, 27.2, 4.2, 'm').stamp(28, 23, ['...Xx.', '..Xx..', '.Xxx..', '.xxxv.', '..xv..', '.xv...', '.v....']);
    });
    /* the arch: stones around it, iron bars, behind them the machine */
    const cx = 31, inside = (x, y, g) => y < 82 && (y > 52 ? Math.abs(x - cx) <= 14 + g : Math.hypot(x - cx, (y - 52) * 1.02) <= 14 + g);
    lay(px, p => { each(p, 14, 34, 48, 81, (x, y) => inside(x, y, 0) ? (o.night ? (y < 46 ? 'u' : y < 60 ? 'v' : 'x') : y < 48 ? 'k' : y < 76 ? 'I' : '5') : inside(x, y, 2.4) ? ((Math.floor(Math.atan2(y - 52, x - cx) * 5 + (y > 52 ? y / 4 : 0)) & 1) ? '1' : x > cx + 8 ? '3' : 'w') : null); p.rect(29, 35, 5, 4, 'w').rect(29, 38, 5, 1, '3').rect(33, 36, 1, 3, '2'); });
    if (!o.live) dynamo(px, 31, 62, 0.05, o.night); px.rect(17, 76, 29, 1, '1').rect(17, 77, 29, 2, '4').rect(17, 79, 29, 2, '5').rect(20, 74, 5, 2, '3').rect(37, 74, 5, 2, '3');
    [[24, 40], [38, 40]].forEach(([x]) => { for (let y = 39; y < 52; y++) if (inside(x, y, 0)) px.set(x, y, '4'); }); for (let x = 17; x < 46; x++) if (inside(x, 47, 0)) px.set(x, 47, '4'); if (!winter) px.tuft(60, 85, 0, 0.6);
  }, parts: [
    G._.brush.doorPart(2, 55, 12, 25, o => ({ ramp: POWER.door[kind(o)], frame: 'w12', step: false })),
    { name: 'wheel', x: 16, y: 47, w: 31, h: 29, n: 6, ms: 70, fast: true, draw(px, f, o) { dynamo(px, 15, 15, f / 6 / 5, o.night); } },
    /* lightning in a bottle: it jumps from brush to brush */
    { hot: 1, x: 18, y: 38, w: 28, h: 40, n: 14, ms: 85, draw(px, f) { const k = [1, 2, 0, 0, 3, 1, 0, 0, 0, 2, 3, 0, 0, 0][f]; if (!k) return; const s = k === 2 ? 1 : -1; let x = 13 + s * 13, y = 26; for (let i = 0; i < 5; i++) { const u = 13 + s * (13 - i * 0.6) - s * Math.round(hash(i, f, 4) * 3), v = y - 3; px.line(x, y, u, v, i % 2 ? 'w' : 'O'); x = u; y = v; } px.set(x, y, 'w').set(x + 1, y, 'o').set(x, y - 1, 'o'); } },
    /* somebody looks after it with an oil can */
    { x: 18, y: 48, w: 26, h: 28, n: 16, ms: 260, when: q => q.use || q.inside, draw(px, f, o) { const x = [2, 2, 2, 2, 3, 3, 2, 2, 23, 23, 23, 23, 22, 22, 23, 23][f]; put(px, guest(50 + kind(o) * 3, { move: 'work', dir: x < 9 ? 3 : 2, frame: f % 8, wear: 'woven_clothes' }), x, 32, 0, 0, 25, 27); } },
    /* the bells on the roof hum */
    { hot: 1, x: 0, y: 23, w: 20, h: 8, n: 22, ms: 110, draw(px, f) { if (f < 9) { const i = Math.floor(f / 3), x = 2 + i * 7; px.set(x, 3 - f % 3, 'w').set(x + 1, 2 - f % 2, 'o'); if (f % 3 === 1) px.set(x - 1, 2, 'O').set(x + 2, 3, 'O'); } } }
  ] });

  /* ---- car: small and round, chrome in front and behind; the driver looks out while it is on its way, and a cat sleeps on the warm hood while it is not. It looks to the left, six paints (G._.carPaint). Four looks: suitcases on the roof, no roof at all, white stripes, boards on its side ---- */
  function car(px, o, turn) {
    const n = kind(o), M = SIX[(o.paint || 'rs')[0]] || SIX.r, S = SIX[(o.paint || 'rs')[1]] || SIX.w, winter = o.season === 3 && !o.state, open = n === 1, far = o.state === 1, night = o.night, two = n === 2 ? 'kI4321' : S, U = 5, L = draw => lay(px, draw, 0, U, 45, 30);          // U: room above it for what lies on the roof
    const hood = x => x < 17 ? 15.6 - 3.2 * Math.sin(clamp((x - 1) / 15, 0, 1) * 1.45) + (x < 3 ? 1.4 : 0) : x > 34 ? 13 + 2.8 * Math.pow((x - 34) / 9, 2) + (x > 42 ? 1.2 : 0) : 12.6, roof = x => 3 + 9.6 * Math.pow(Math.abs((x - 24.5) / 12.4), 2.7);
    /* the cabin: glass all around, somebody inside, the roof */
    L(p => {
      if (!open) { each(p, 11, 2, 38, 13, (x, y) => { if (y < roof(x) || Math.abs(x - 24.5) > 12.2) return null; const d = y - roof(x), out = roof(x - 1.4) > y || roof(x + 1.4) > y; return d < 1 ? two[5] : d < 2.4 ? two[4] : d < 3.4 || out ? two[x > 33 ? 2 : 3] : 'l'; });
        each(p, 13, 6, 36, 13, (x, y) => { if (y < roof(x) + 3.4 || roof(x - 1.4) > y || roof(x + 1.4) > y || x === 23 || x === 24) return null; const d = x + y; return night && !far ? 'm' : d === 24 || d === 25 || d === 38 || d === 39 ? 'O' : d === 27 || d === 41 ? 'o' : y > 10 ? 'm' : 'n'; }); p.rect(23, 5, 1, 9, two[4]).rect(24, 5, 1, 9, two[2]); }
      else { p.line(13, 13, 17, 5, '1').line(14, 13, 18, 5, 'o').line(15, 13, 19, 5, 'O').rect(17, 4, 3, 1, 'w'); p.rect(29, 10, 5, 3, 'E').rect(29, 10, 5, 1, 'X').rect(33, 8, 7, 4, 'e').rect(33, 8, 7, 1, 'E').rect(33, 11, 7, 1, 'c'); }
    });
    if (far) { const g = guest(26 + n, { move: 'sit', dir: 2, frame: 0 }); put(px, g, open ? 25 : 21, U + (open ? 22 : 24), open ? 15 : 14, U + (open ? -4 : 6), open ? 34 : 22, U + 12); if (!open) px.rect(23, U + 5, 1, 8, two[4]).rect(24, U + 5, 1, 8, two[2]); }
    if (n === 0) lay(px, p => { p.rect(18, 6, 14, 1, '3').rect(19, 7, 1, 1, '4').rect(30, 7, 1, 1, '4').rect(18, 2, 7, 4, 'c').rect(18, 2, 7, 1, 'e').rect(24, 3, 1, 3, 'b').rect(20, 1, 3, 1, 'b').rect(26, 3, 5, 3, 'q').rect(26, 3, 5, 1, 's').rect(28, 3, 1, 3, 'x'); if (winter) p.rect(18, 2, 7, 1, 'w').rect(26, 3, 5, 1, 'w'); });
    /* the body: hood, doors, fenders */
    L(p => {
      each(p, 1, 9, 43, 24, (x, y) => { const h = hood(x); if (y < h || (y > 22 && (x < 3 || x > 41))) return null; const d = y - h; return d < 1 ? M[5] : d < 2.2 ? M[4] : y > 22 ? M[1] : y > 20 ? M[2] : n === 3 && x > 16 && x < 42 && y > 14 && y < 20 ? (y === 15 || y === 19 || x === 17 || x === 28 ? 'e' : (x * 3 + y * 5) % 11 === 0 ? 'b' : 'c') : y === 17 ? (n === 2 ? 'w' : M[3]) : y === 18 && n === 2 ? '1' : M[3]; });
      [[9.5, 23], [34.5, 23]].forEach(([x, y]) => { each(p, x - 8, y - 8, x + 8, y, (u, v) => { const d = Math.hypot(u - x, v - y); return d < 6 ? 'k' : d < 7 ? M[v < y - 4 ? 4 : 2] : d < 8 && v < y - 3 ? M[5] : null; }); });
      p.rect(16, 13, 1, 9, M[1]).rect(29, 13, 1, 9, M[2]).rect(26, 15, 2, 1, 'w').rect(17, 13, 12, 1, M[5]).rect(1, 20, 3, 2, '2').rect(0, 20, 4, 1, 'w').rect(1, 21, 3, 1, '4').rect(41, 20, 4, 1, 'w').rect(41, 21, 3, 1, '4').rect(16, 22, 13, 1, '3');
      p.disc(3, 16, 1.8, '3').rect(2, 15, 2, 3, night && far ? 'X' : 'x').set(2, 15, 'w').rect(42, 15, 2, 3, night && far ? 's' : 'q').set(42, 15, 's').rect(1, 18, 3, 1, '2');
    });
    [[9.5, 23.5], [34.5, 23.5]].forEach(([x, y]) => L(p => { each(p, x - 5, y - 5, x + 5, y + 5, (u, v) => { const a = u - x, b = v - y, d = Math.hypot(a, b), l = -a * 0.6 - b * 0.8; if (d > 5.05) return null; if (d > 3.4) return l > 2.4 ? '5' : l > -2 ? 'I' : 'k'; if (d > 2.6) return l > 0 ? '1' : '3'; const q = ((Math.atan2(b, a) / TAU - turn + 2) * 5) % 1; return d < 1 ? 'w' : q < 0.42 ? '4' : l > 0 ? '1' : '2'; }); }));
    if (winter) { if (!open) each(px, 13, U + 1, 36, U + 8, (x, y) => px.get(x, y) !== '.' && y - U < roof(x) + 2 && y - U >= roof(x) - 0.5 ? (x > 32 ? '1' : 'w') : null); for (let x = 3; x < 16; x++) px.rect(x, U + Math.round(hood(x)), 1, 2, x > 12 ? '1' : 'w'); for (let x = 36; x < 43; x++) px.rect(x, U + Math.round(hood(x)), 1, 1, '1'); }
    return px;
  }
  build('car', { sw: 45, sh: 35, frames: 4, ms: 90, lights: [[2, 22, 1.4]], draw(px, o) { car(px, o, o.state === 1 ? -o.frame / 4 / 5 : 0.03); }, parts: [
    /* the cat knows how long an engine stays warm */
    { x: 1, y: 8, w: 18, h: 12, n: 20, ms: 280, when: q => q.season !== 3, draw(px, f, o) { const up = f % 8 < 4 ? 0 : 1, look = f > 15; lay(px, p => { p.stamp(4, 4 - up + (up ? 1 : 0), look ? ['..t.t.....', '.JJtJ.....', '.kJkJJtt..', '.JwJJJJtt.', '..wwJtJttt', '...wwtttt.'] : ['..........', '....JJtt..', '.t.tJJJtt.', 'JJtJJtJttt', 'kJkJJJJttt', '.wwwwttttw']); }); px.set(14, 8, 'J').set(15, 7 - (f % 10 < 2 ? 1 : 0), 't').set(15, 6, 't'); } },
    /* a gleam runs along the chrome */
    { x: 0, y: 6, w: 45, h: 23, n: 30, ms: 100, when: 'day', draw(px, f, o) { if (f > 10) return; const c = 6 + f * 4; for (let y = 4; y < 12; y++) { const x = c - y; if (x > 12 && x < 36 && x !== 23 && y > 2.4 + 9.6 * Math.pow(Math.abs((x - 24.5) / 12.4), 2.7) && kind(o) !== 1) px.set(x, y, 'w'); } if (f > 6 && f < 10) px.star(2, 15, f - 6); } }
  ] });

  /* ---- airplane: linen over ribs, wires, a round engine. It looks to the left. State 0: it stands on its tail skid, state 1: it flies, with somebody at the stick ---- */
  const PLANE = [['aVtvxX', 'kpqrsS'], ['kpqrsS', 'cdeEXw'], ['aabdeEX', 'kklmno'], ['kfDFHO', 'aVuvxX']].map(q => q.map(t => t.slice(-6)));
  function airplane(px, o, f) {
    const n = kind(o), [M, T] = PLANE[n], fly = o.state > 0, winter = o.season === 3 && !fly, q = new G.Px(76, 50);          // drawn level, and leaned back on its tail afterwards
    /* a wing seen from above and in front: ribs under the linen, a dark edge toward us */
    const wing = (p, x, y, w, h, far) => { for (let j = 0; j < h; j++) { const cut = j === 0 || j === h - 1 ? 1 : 0; for (let i = cut; i < w - cut; i++) p.set(x + i, y + j, winter && j < h - 2 ? (i > w * 0.7 ? '1' : 'w') : (j % 4 === 2 && i > 1 && i < w - 1) ? M[3] : i < 2 ? M[5] : i < w * 0.35 ? M[5] : i < w * 0.75 ? M[4] : M[3]); if (far) for (let i = 0; i < w; i++) p.set(x + i, y + j, SHADE[p.get(x + i, y + j)] || p.get(x + i, y + j)); } p.rect(x + 1, y + h, w - 2, 1, M[2]).rect(x + 1, y + h + 1, w - 2, 1, M[1]); };
    lay(q, p => { p.limb([[28, 33], [31, 38]], 2, 'dcb').disc(31, 40, 3.2, 'I').disc(31, 40, 1.4, '3'); });          // the wheel on the far side
    lay(q, p => wing(p, 21, 23, 25, 4, true));
    /* tail: the fin and what steers up and down */
    lay(q, p => { p.poly([[59, 24], [62, 15], [65, 12], [70, 12], [73, 16], [73, 28], [66, 28]], T[3]).line(62, 15, 60, 23, T[5]).line(65, 12, 70, 12, T[5]).rect(71, 15, 2, 13, T[2]).rect(68, 13, 1, 14, T[1]).disc(65, 20, 2, 'w').set(65, 20, M[3]); });
    /* the body thins out toward the tail */
    lay(q, p => { for (let x = 14; x <= 72; x++) { const k = (x - 14) / 58, a = Math.round(19 + k * k * 4), b = Math.round(33 - k * 7); for (let y = a; y <= b; y++) { const t = (y - a) / (b - a + 0.01); p.set(x, y, t < 0.14 ? M[5] : t < 0.36 ? M[4] : t < 0.7 ? M[3] : t < 0.9 ? M[2] : M[1]); } if (x > 44 && x < 60 && x % 5 === 0) for (let y = a + 1; y < b; y++) p.set(x, y, M[2]); } p.rect(46, 23, 14, 2, T[3]).rect(46, 23, 14, 1, T[4]).disc(40, 26, 3.4, 'w').disc(40, 26, 2, T[3]).set(39, 25, T[5]); });
    lay(q, p => { p.poly([[60, 25], [74, 25], [74, 28], [58, 28]], T[4]).rect(60, 25, 14, 1, T[5]).rect(58, 28, 16, 1, T[1]); });
    /* the engine: a ring of cylinders behind the propeller */
    lay(q, p => { for (let y = 0; y < 17; y++) p.rect(y === 0 || y === 16 ? 10 : 9, 18 + y, 6, 1, '21123334445555II'[y] || 'I'); p.rect(15, 18, 1, 17, 'k').rect(8, 21, 1, 11, '4'); [20, 24, 28, 32].forEach(y => p.rect(10, y, 4, 1, 'I').rect(10, y + 1, 4, 1, '1')); p.rect(13, 33, 10, 2, '3').rect(13, 33, 10, 1, '1').rect(21, 33, 2, 2, 'k'); });
    /* whoever flies it, with a scarf */
    if (fly) { lay(q, p => p.stamp(47, 10, ['...bbb...', '..bcccb..', '.bcdddcb.', '.cdddddcb', '4oO4cccbb', '7773cccb.', '77777cbb.', '.7q77cb..', '..777b...', '..wwwwc..'].map(r => n === 2 ? r.replace(/7/g, '9') : r))); lay(q, p => { for (let i = 0; i < 13; i++) { const y = 19 + Math.round(1.6 * Math.sin((f / 4 - i / 8) * TAU) * Math.min(1, i / 4) - i * 0.15); p.rect(55 + i, y, 1, i > 9 ? 2 : 3, i % 4 === 3 ? '1' : 'w').set(55 + i, y + (i > 9 ? 1 : 2), '2'); } }); }
    lay(q, p => { p.rect(45, 19, 13, 2, 'c').rect(45, 19, 13, 1, 'e').rect(45, 20, 13, 1, 'a').line(42, 19, 45, 13, 'O').line(43, 19, 46, 13, 'o'); if (!fly) p.rect(47, 18, 9, 1, 'k'); });
    /* lower wing, struts and wires, upper wing */
    lay(q, p => wing(p, 19, 32, 26, 6)); [[22, 4], [39, 0]].forEach(([x], i) => { lay(q, p => p.rect(x, 12, 2, 21, 'c').rect(x, 12, 1, 21, 'e')); }); q.line(24, 16, 39, 32, '2').line(24, 32, 39, 16, '2'); lay(q, p => { p.rect(30, 14, 1, 6, 'b').rect(35, 14, 1, 6, 'b'); }); lay(q, p => wing(p, 18, 3, 27, 11));
    /* wheels, and the skid at the tail */
    lay(q, p => { p.limb([[23, 38], [22, 43]], 2, 'dcb').limb([[29, 38], [23, 43]], 2, 'dcb'); }); lay(q, p => p.disc(22, 44.5, 4.2, 'I').disc(21.6, 44.1, 3, '5').disc(22, 44.5, 1.8, T[3]).set(21, 44, T[5]));
    lay(q, p => p.line(69, 28, 71, 33, 'c').line(70, 28, 72, 33, 'b').rect(70, 33, 4, 1, '4'));
    /* the propeller: a blade at rest, a disc of light when it turns */
    if (fly) { const k = f % 4; for (let y = -13; y <= 13; y++) { const a = Math.abs(y); q.set(6, 26 + y, a > 11 ? '1' : (y + k * 5 + 60) % 9 < 4 ? 'w' : 'O'); if (a < 12 && (y * (k % 2 ? 1 : -1) + k * 3 + 60) % 6 < 3) q.set(k % 2 ? 5 : 7, 26 + y, a > 8 ? '2' : 'O'); if (a < 9 && (y + k * 2 + 60) % 7 < 2) q.set(k % 2 ? 7 : 5, 26 + y, 'w'); } } else lay(q, p => { p.limb([[8, 12], [6, 26], [5, 40]], 3, 'edb').rect(7, 11, 2, 3, 'x').rect(4, 39, 2, 3, 'v'); }); lay(q, p => p.disc(6.6, 26.5, 2.4, T[3]).set(5, 25, T[5]).set(6, 25, T[4]).set(8, 28, T[1]));
    const lean = x => fly ? 0 : Math.round((x - 22) * 0.17) - 2; for (let x = 0; x < 76; x++) for (let y = 0; y < 50; y++) { const c = q.d[y * 76 + x]; if (c !== '.') px.set(x, y + lean(x) + (fly ? 0 : 1) + 3, c); } return px;
  }
  build('airplane', { sw: 76, sh: 53, frames: 4, ms: 60, lights: [[10, 30, 1.4]], draw(px, o) { if (!o.state) lay(px, p => p.rect(60, 1, 2, 51, '3').rect(60, 1, 1, 51, '1').rect(59, 0 + 1, 4, 1, 'v')); airplane(px, o, o.frame); if (!o.state && o.season !== 3) px.tuft(44, 52, 0, 0.7).tuft(15, 52, 0, 0.6); }, parts: [
    /* a sleeve of cloth shows how the wind blows */
    { x: 58, y: -3, w: 28, h: 20, n: 8, ms: 150, draw(px, f) { lay(px, p => { for (let i = 0; i < 21; i++) { const h = 7 - i * 0.2, y = 6 + Math.round(1.7 * Math.min(1, i / 7) * Math.sin((f / 8 - i / 15) * TAU) + i * 0.3), w = Math.floor(i / 4) % 2, t = w ? ['w', '1', '2'] : ['v', 'u', 't']; for (let j = 0; j < h; j++) p.set(4 + i, y - Math.round(h / 2) + j, t[j < h * 0.35 ? 0 : j < h * 0.75 ? 1 : 2]); } }); } },
    /* the wind gives the propeller a push, now and then a sparrow uses the wing */
    { x: 24, y: 1, w: 20, h: 12, n: 34, ms: 180, when: q => !q.night, draw(px, f) { if (f > 22) return; const x = f < 8 ? 3 : f < 15 ? 7 : 10, hop = f === 8 || f === 15, down = f % 6 === 4; lay(px, p => p.stamp(x, hop ? 1 : 3, down ? ['......', '..dcc.', 'kdeccb', 'v.1..b'] : ['.cc...', 'vkdcc.', '.1eccb', '..a.a.'])); } }
  ] });

  /* ---- pole for the wires: two arms, bells of glass, a transformer, and whoever likes to sit up there ---- */
  build('pole', { sw: 28, sh: 64, draw(px, o) {
    const n = kind(o), winter = o.season === 3;
    lay(px, p => { p.rect(12, 6, 4, 55, 'c').rect(12, 6, 1, 55, 'e').rect(13, 6, 1, 55, 'd').rect(15, 6, 1, 55, 'b').rect(12, 5, 4, 1, winter ? 'w' : 'E'); for (let y = 12; y < 58; y += 5) { const k = hash(y, n, 3); p.rect(12 + Math.floor(k * 3), y, 1, 3, k > 0.5 ? 'b' : 'c'); } p.rect(11, 47, 6, 1, 'v').rect(11, 48, 6, 1, 't').rect(16, 47, 1, 2, 'W'); [[10, 40], [16, 36], [10, 32]].forEach(([x, y]) => p.rect(x, y, 2, 1, '3')); });
    [[2, 11, 24], [5, 20, 18]].forEach(([x, y, w]) => { lay(px, p => { p.line(x + 4, y + 2, 12, y + 7, '4').line(x + w - 5, y + 2, 15, y + 7, '5'); }); lay(px, p => p.rect(x, y, w, 2, 'd').rect(x, y, w, 1, winter ? 'w' : 'e').rect(x, y + 1, w, 1, 'b').rect(12, y - 1, 4, 4, '3').rect(12, y - 1, 4, 1, '1').rect(15, y, 1, 3, '5')); });
    [[3, 11], [8, 11], [18, 11], [23, 11], [6, 20], [20, 20]].forEach(([x, y]) => lay(px, p => p.rect(x, y - 4, 2, 3, 'H').set(x, y - 4, 'O').set(x + 1, y - 2, 'D').rect(x, y - 1, 2, 1, '4')));
    if (n !== 3) lay(px, p => { p.rect(17, 26, 8, 13, '3').rect(17, 26, 1, 13, '1').rect(18, 26, 1, 13, '2').rect(23, 26, 2, 13, '4').rect(17, 26, 8, 1, winter ? 'w' : '1').rect(17, 38, 8, 1, '5').rect(17, 30, 8, 1, '4').rect(17, 34, 8, 1, '4').rect(19, 23, 1, 3, 'H').rect(22, 23, 1, 3, 'H').set(19, 23, 'O').set(22, 23, 'O'); }); else lay(px, p => p.rect(17, 28, 6, 8, 'c').rect(17, 28, 6, 1, winter ? 'w' : 'e').rect(22, 29, 1, 7, 'a').rect(18, 30, 4, 4, 'E').rect(19, 31, 2, 2, 'k'));          // a box for the birds
    lay(px, p => { p.stamp(9, 59, ['.12...22.', '1223.2334', '2334334445']); if (winter) p.rect(10, 59, 2, 1, 'w').rect(15, 59, 2, 1, 'w'); }); if (!winter) px.tuft(7, 62, 0, 0.7).tuft(20, 62, 0, 0.6);
  }, parts: [
    /* three swallows talk the day over; one of them has a point to make */
    { x: 0, y: 0, w: 28, h: 12, n: 32, ms: 190, when: q => !q.night && q.season !== 3, draw(px, f, o) { const n = kind(o); [[5, 0], [13, 5], [18, 11]].forEach(([x, k], i) => { if (i > n % 3) return; const t = (f + k) % 16, up = t === 3 || t === 4, look = t > 9, q = new G.Px(9, 8).stamp(1, 1, look ? ['.ll....', 'vlml...', '.qllll.', '.wwlllk', '..k.k..'] : ['..ll...', '.lmlk..'.replace('k', '.'), 'vqllll.', '.wwlllk', '..k.k..']); px.blit((i === 1 ? q.flip() : q).contour(), x - 3, 3 - (up ? 2 : 0) + (i === 1 ? 0 : 1)); }); } },
    /* a robin at the box, in winter as well */
    { x: 14, y: 22, w: 14, h: 10, n: 26, ms: 230, draw(px, f, o) { if (kind(o) !== 3 || f > 15) return; const hop = f === 5 || f === 10; lay(px, p => p.stamp(3 + (f > 5 && f < 11 ? 2 : 0), hop ? 0 : 1, f % 4 === 2 ? ['......', '.cc...', 'vkcc..', '.uucb.', '.uucbk', '..k.k.'] : ['.cc...', 'vkcc..', '.uucc.', '.uuccb', '..w.bk', '..k.k.'])); } },
    /* the glass catches the sun; at night a spark runs over it */
    { x: 0, y: 4, w: 28, h: 18, n: 36, ms: 110, draw(px, f, o) { if (f > 6) return; const x = [3, 3, 8, 18, 18, 23, 23][f]; px.set(x, 3 + f % 2, 'w'); if (o.night) px.set(x + 1, 2, 'o').set(x - 1, 4, 'o'); else if (f % 2) px.set(x - 1, 3, 'O'); } }
  ] });

  /* ---- cinema: a tower with a great reel that turns, a sign without a single letter, a canopy full of bulbs that run around it in the evening ---- */
  const CINEMA = [['kpqrsS', 'aVuvxX', 'abdeEX'], ['kDFFHO', 'kpqrsS', '54321w'], ['kklmno', 'aVuvxX', 'aZYUww'], ['kyzABS', 'kDFFHO', 'abdeEX']];
  /* The reel, seen from the front, r wide. */
  function reel(px, cx, cy, r, turn, T, night) { lay(px, p => each(p, cx - r, cy - r, cx + r, cy + r, (x, y) => { const u = x - cx, v = y - cy, d = Math.hypot(u, v), l = (-u * 0.6 - v * 0.8) / (d || 1); if (d > r + 0.1) return null; if (d > r - 1.2) return l > 0.4 ? 'w' : l > -0.3 ? '2' : '4'; if (d < 1.5) return T[3]; if (d < 3) return l > 0 ? '1' : '3'; for (let k = 0; k < 5; k++) { const a = (turn + k / 5) * TAU, h = Math.hypot(u - Math.cos(a) * r * 0.58, v - Math.sin(a) * r * 0.58); if (h < r * 0.225) return night ? 'x' : 'I'; if (h < r * 0.225 + 0.9) return u - Math.cos(a) * r * 0.58 + v - Math.sin(a) * r * 0.58 < 0 ? '4' : 'w'; } return l > 0.4 ? '1' : l > -0.4 ? '2' : '3'; })); return px; }
  /* The three pictures on the canopy: a heart, a ship, a star; the moon over a mountain, a dog; a rocket. */
  const SHOWS = [['.rr.rr.', 'rSrrrrq', 'rrrrrrq', '.rrrrq.', '..rrq..', '...q...'], ['...w...', '..ww1..', '.www1..', '...c...', 'mmmmmmm', '.lmmml.'], ['...v...', '..xxv..', 'xxxxvvv', '.xxvvu.', '.xv.vu.', '.v...u.'], ['....XX.', '...XX..', '...XX..', '3..XXX.', '343.XXX', '34443..'], ['.b...b.', '.bcccb.', '.ckckc.', '.cccccc', '..cqcc.', '..ccc..'], ['...r...', '..w1r..', '..wo1..', '..w11..', '.rw1rq.', '..uvu..']];
  build('cinema', { sw: 64, sh: 84, lights: [[32, 52, 3], [32, 20, 2], [32, 72, 2]], draw(px, o) {
    const n = kind(o), [M, T, S] = CINEMA[n], winter = o.season === 3, cap = winter ? 'w' : S[5], night = o.night;
    /* the wings: smooth walls, each step a little lower */
    lay(px, p => { p.rect(2, 32, 60, 49, S[3]).rect(2, 32, 1, 49, S[5]).rect(56, 32, 6, 49, S[2]); for (let y = 37; y < 46; y += 3) p.rect(2, y, 60, 1, S[2]).rect(2, y + 1, 54, 1, S[4]); p.rect(1, 30, 62, 2, S[4]).rect(1, 30, 62, 1, cap).rect(1, 32, 62, 1, S[1]); });
    lay(px, p => { p.rect(8, 22, 48, 9, S[3]).rect(8, 22, 1, 9, S[5]).rect(50, 22, 6, 9, S[2]).rect(7, 20, 50, 2, S[4]).rect(7, 20, 50, 1, cap).rect(8, 22, 48, 1, S[1]); for (let x = 11; x < 55; x += 4) p.rect(x, 24, 1, 6, S[2]); });
    /* the tower in the middle, with ribs that run up to the sky */
    lay(px, p => { p.rect(19, 4, 26, 42, M[3]).rect(19, 4, 1, 42, M[5]).rect(20, 4, 2, 42, M[4]).rect(41, 4, 4, 42, M[2]); [[16, 10], [45, 10]].forEach(([x, y], i) => p.rect(x, y, 3, 36, i ? M[2] : M[4]).rect(x, y, 1, 36, i ? M[3] : M[5]).rect(x, y - 1, 3, 1, cap)); p.rect(18, 2, 28, 2, S[4]).rect(18, 2, 28, 1, cap).rect(18, 4, 28, 1, S[1]); [24, 40].forEach(x => p.rect(x, 5, 1, 41, T[2]).rect(x + 1, 5, 1, 41, T[4])); p.rect(27, 33, 11, 2, T[3]).rect(27, 37, 11, 2, T[3]).rect(27, 41, 11, 2, T[3]).rect(27, 33, 11, 1, T[5]).rect(27, 37, 11, 1, T[5]).rect(27, 41, 11, 1, T[5]); });
    if (!o.live) reel(px, 32, 18, 11, 0.04, T, night);
    /* below the canopy: a wall of tiles, glass doors, the box where one pays, two posters */
    lay(px, p => { p.rect(4, 58, 56, 23, M[2]).rect(4, 58, 56, 1, 'k'); for (let y = 60; y < 81; y++) for (let x = 4; x < 60; x++) if ((x + (y >> 2 & 1) * 3) % 6 === 0 || y % 4 === 3) p.set(x, y, M[1]); p.shade(4, 58, 56, 4).rect(2, 79, 60, 3, '4').rect(2, 79, 60, 1, winter ? 'w' : '2'); });
    [[19, 0], [36, 1]].forEach(([x, k]) => lay(px, p => { p.rect(x, 56, 9, 24, T[3]).rect(x, 56, 1, 24, T[5]).rect(x + 8, 57, 1, 23, T[1]).rect(x + 1, 57, 7, 22, night ? 'x' : 'm'); for (let y = 57; y < 79; y++) for (let i = 1; i < 8; i++) if ((i + y) % 9 < 2) p.set(x + i, y, night ? 'w' : 'o'); if (night) p.rect(x + 1, 73, 7, 6, 'v'); p.rect(x + (k ? 2 : 6), 66, 1, 5, 'v').set(x + (k ? 2 : 6), 66, 'X'); }));
    lay(px, p => { p.rect(28, 60, 8, 20, T[2]).rect(28, 60, 1, 20, T[4]).rect(27, 58, 10, 2, T[4]).rect(27, 58, 10, 1, T[5]).rect(29, 61, 6, 8, night ? 'X' : 'n').rect(29, 61, 2, 3, night ? 'w' : 'O').rect(27, 69, 10, 2, S[4]).rect(27, 69, 10, 1, S[5]).rect(30, 73, 4, 4, T[3]); });
    [[7, 0], [48, 1]].forEach(([x, k]) => lay(px, p => { p.rect(x, 60, 10, 15, 'v').rect(x, 60, 10, 1, 'X').rect(x + 9, 61, 1, 14, 't').rect(x + 1, 61, 8, 13, k ? 'l' : 'p'); p.stamp(x + 1, 63, SHOWS[(n + k * 3 + 2) % 6]).rect(x + 2, 71, 6, 1, 'w').rect(x + 3, 73, 4, 1, k ? 'o' : 's'); }));
    each(px, 26, 81, 37, 83, (x, y) => x < 27 ? 's' : x > 36 ? 'q' : 'r');
    /* the canopy: a white face, three pictures, a frame for the bulbs */
    px.shade(4, 58, 56, 5); lay(px, p => { p.poly([[4, 46], [59, 46], [62, 49], [1, 49]], M[4]).rect(1, 49, 62, 9, M[2]).rect(1, 49, 62, 1, M[5]).rect(1, 57, 62, 1, M[1]).rect(3, 50, 58, 7, night ? 'X' : 'w').rect(56, 50, 5, 7, night ? 'x' : '1'); [[8, 0], [28, 1], [48, 2]].forEach(([x, k]) => p.stamp(x, 50, SHOWS[(k + n * 2) % 6])); [19, 24, 39, 44].forEach((x, i) => p.rect(x, 53, 3, 1, i % 2 ? '3' : '4')); if (winter) p.rect(4, 46, 56, 2, 'w').rect(2, 48, 60, 1, '1'); });
    for (let x = 2; x < 62; x += 4) px.set(x, 49, night ? 'x' : 'v').set(x, 57, night ? 'x' : 'v');
  }, parts: [
    /* the bulbs run around the sign */
    { x: 0, y: 47, w: 64, h: 13, n: 4, ms: 140, when: 'night', draw(px, f) { const all = []; for (let x = 1; x < 63; x += 2) all.push([x, 1]); [3, 5, 7, 9].forEach(y => all.push([62, y])); for (let x = 62; x > 0; x -= 2) all.push([x, 11]); [9, 7, 5, 3].forEach(y => all.push([1, y])); all.forEach(([x, y], i) => { const k = (i - f + 40) % 4; px.set(x, y, k === 0 ? 'w' : k === 1 ? 'x' : k === 2 ? 'u' : 'q'); if (k === 0) px.set(x, y + (y < 6 ? -1 : 1), 'X'); }); } },
    /* tubes of light on the tower, bar after bar */
    { x: 14, y: 3, w: 36, h: 42, n: 8, ms: 190, when: 'night', draw(px, f, o) { const T = CINEMA[kind(o)][1]; [10, 26].forEach(x => { for (let y = 2; y < 42; y++) px.set(x, y, T[4]).set(x + 1, y, (y + f * 5) % 40 < 8 ? 'w' : T[5]); }); [38, 34, 30].forEach((y, i) => { const on = (f + 8 - i) % 8 < 4; px.rect(13, y, 11, 2, on ? T[4] : T[2]).rect(13, y, 11, 1, on ? 'w' : T[3]); }); [2, 31].forEach((x, i) => { for (let y = 8; y < 43; y += 3) px.set(x + 1, y, (y / 3 + f + i * 2 | 0) % 4 === 0 ? 'w' : 'x'); }); } },
    { name: 'reel', x: 20, y: 6, w: 25, h: 25, n: 10, ms: 150, draw(px, f, o) { reel(px, 12, 12, 11, f / 10 / 5, CINEMA[kind(o)][1], o.night); } },
    /* whoever sells the tickets */
    { x: 29, y: 61, w: 6, h: 8, n: 12, ms: 300, when: q => q.use || q.inside, draw(px, f, o) { px.somebody(0, 0, 6, 8, f, 12, o.night, 2); } }
  ] });

  /* ---- hospital: white walls, bands of glass, a heart that beats; a nurse passes behind the panes ---- */
  const CARE = [['kDFFHO', 'fghij'], ['kklmno', 'fghij'], ['kpqrsS', 'fghij'], ['kyzABB', 'fghij']], HEART = ['..sss..rrr..', '.sSSsrrrrrr.', 'sSSsrrrrrrrq', 'sSsrrrrrrrrq', 'ssrrrrrrrrrq', 'srrrrrrrrrqq', '.rrrrrrrrqq.', '..rrrrrrqq..', '...rrrrqq...', '....rrqq....', '.....rq.....'];
  build('hospital', { sw: 78, sh: 82, lights: [[39, 25, 1.7], [39, 66, 2.4], [14, 50, 1.8], [64, 50, 1.8]], draw(px, o) {
    const n = kind(o), T = CARE[n][0], winter = o.season === 3, cap = winter ? 'w' : '1', night = o.night;
    /* a band of windows with rooms behind them: a bed, a curtain, a plant */
    const band = (p, x, y, w, h, seed) => { p.rect(x, y, w, h, '3').rect(x, y, w, 1, '4').rect(x + 1, y + 1, w - 2, h - 2, night ? 'x' : 'n'); for (let i = 0; i < w - 2; i++) for (let j = 0; j < h - 2; j++) { const d = (i + j + seed * 5) % 13; if (d < 2 || d === 4) p.set(x + 1 + i, y + 1 + j, night ? 'w' : 'O'); else if (j > h - 6) p.set(x + 1 + i, y + 1 + j, night ? 'v' : 'm'); } for (let i = 7; i < w - 2; i += 7) p.rect(x + i, y, 1, h, '1').rect(x + i + 1, y + 1, 1, h - 2, night ? 'X' : 'O'); [[2, 0], [9, 1], [16, 2]].forEach(([i, k]) => { if (i + 5 > w) return; if ((k + seed) % 3 === 0) p.rect(x + i, y + h - 4, 5, 2, 'w').rect(x + i, y + h - 5, 2, 1, 'o').rect(x + i, y + h - 2, 5, 1, night ? 't' : '4'); else if ((k + seed) % 3 === 1) p.rect(x + i, y + 1, 2, h - 2, T[5]).rect(x + i + 1, y + 1, 1, h - 2, T[4]); else p.rect(x + i + 1, y + h - 5, 3, 2, 'h').set(x + i + 2, y + h - 6, 'i').rect(x + i + 1, y + h - 3, 3, 2, 't'); }); };
    /* both wings */
    [[2, 0], [50, 1]].forEach(([x, k]) => {
      lay(px, p => { p.rect(x, 34, 26, 45, k ? '1' : 'w').rect(x + (k ? 21 : 24), 34, k ? 5 : 2, 45, '2').rect(x, 32, 26, 2, '2').rect(x, 32, 26, 1, cap).rect(x, 34, 26, 1, '3'); band(p, x + 2, 38, 22, 13, k * 2 + n); band(p, x + 2, 57, 22, 13, k + 1 + n); p.rect(x, 53, 26, 2, T[3]).rect(x, 53, 26, 1, T[5]).rect(x + (k ? 21 : 24), 53, k ? 5 : 2, 2, T[2]).rect(x, 73, 26, 1, '2').rect(x, 76, 26, 3, '3').rect(x, 76, 26, 1, '2'); if (winter) p.rect(x + 2, 51, 22, 1, 'w').rect(x + 2, 70, 22, 1, 'w'); });
      /* on the roof: air, tanks, a garden */
      lay(px, p => k ? p.rect(55, 24, 13, 8, '2').rect(55, 24, 13, 1, cap).rect(65, 25, 3, 7, '4').rect(56, 26, 8, 5, '5') : p.rect(6, 28, 16, 4, 'c').rect(6, 28, 16, 1, 'e').rect(20, 28, 2, 4, 'b')); if (!k) lay(px, p => { p.leaves([[9, 26, 3.4, 2.8, 0.03], [14, 25, 3.8, 3.4, 0], [19, 26, 3, 2.8, -0.05]], 5, winter ? 'gh12w' : o.season === 2 ? 'VWtuv' : 'fghij'); if (winter) p.snow(1); });
    });
    /* the tower stands forward and carries the heart */
    lay(px, p => { p.rect(26, 10, 26, 69, 'w').rect(26, 10, 1, 69, 'w').rect(47, 10, 5, 69, '2').rect(25, 8, 28, 2, '2').rect(25, 8, 28, 1, cap).rect(26, 10, 26, 1, '3').rect(26, 14, 26, 1, T[4]).rect(26, 39, 26, 2, T[3]).rect(26, 39, 26, 1, T[5]).rect(47, 39, 5, 2, T[2]); });
    if (!o.live) lay(px, p => p.stamp(33, 19, HEART)); lay(px, p => { p.rect(29, 5, 9, 3, '3').rect(29, 5, 9, 1, cap).rect(44, 3, 2, 5, '3').rect(43, 1, 4, 2, night ? 's' : 'q').rect(43, 1, 2, 1, night ? 'w' : 'r'); });
    /* the hall: glass from the floor to the roof over the door */
    lay(px, p => { p.rect(29, 44, 20, 35, '3').rect(30, 45, 18, 33, night ? 'x' : 'n'); for (let y = 45; y < 78; y++) for (let x = 30; x < 48; x++) { const d = (x + y) % 17; if (d < 2 || d === 4) p.set(x, y, night ? 'w' : 'O'); else if (y > 70) p.set(x, y, night ? 'v' : 'm'); } p.rect(38, 45, 2, 33, '1').rect(30, 51, 18, 1, '1').rect(33, 72, 4, 4, T[2]).rect(33, 71, 4, 1, T[4]).rect(42, 68, 3, 3, 'h').rect(42, 71, 3, 4, 't').set(43, 67, 'i'); });
    px.shade(29, 55, 20, 3); lay(px, p => { p.rect(22, 50, 34, 4, T[3]).rect(22, 50, 34, 1, winter ? 'w' : T[5]).rect(22, 53, 34, 1, T[1]).rect(50, 51, 6, 3, T[2]); [24, 52].forEach((x, i) => p.rect(x, 54, 2, 25, i ? '3' : '1').rect(x + 1, 54, 1, 25, '3')); });
    lay(px, p => p.rect(24, 79, 30, 2, '2').rect(24, 79, 30, 1, cap).rect(24, 81, 30, 1, '4'));
    /* beds of flowers */
    [[4, 0], [56, 1]].forEach(([x, k]) => lay(px, p => { p.leaves([[x + 3, 77, 4, 3.4, 0], [x + 9, 76.4, 4.4, 3.8, 0.02], [x + 15, 77, 4, 3.4, -0.05]], 7 + k, winter ? 'gh12w' : o.season === 2 ? 'fghiv' : 'fghij'); if (winter) p.snow(1); else for (let i = 0; i < 7; i++) p.set(x + 1 + i * 2.4, 75 + Math.round(hash(i, k, 4) * 4), 'wCxT'.replace('T', T[4])[i % 4]); }));
  }, parts: [
    /* the heart: two beats and a rest */
    { name: 'heart', x: 31, y: 17, w: 16, h: 15, n: 10, ms: 120, draw(px, f) { const big = f === 1 || f === 2 || f === 5; lay(px, p => { p.stamp(2, 2, HEART); if (big) { const q = p.clone(); for (let y = 0; y < 15; y++) for (let x = 0; x < 16; x++) if (q.get(x, y) === '.' && (q.get(x - 1, y) !== '.' || q.get(x + 1, y) !== '.' || q.get(x, y + 1) !== '.' || q.get(x, y - 1) !== '.')) p.set(x, y, x < 7 && y < 8 ? 's' : x > 9 || y > 9 ? 'q' : 'r'); p.set(4, 4, 'w').set(5, 4, 'S'); } }); } },
    /* the doors slide apart */
    { x: 30, y: 55, w: 18, h: 23, n: 4, when: 'door', draw(px, f, o) { if (!f) return; const w = [0, 3, 6, 8][f]; px.rect(9 - w, 0, w * 2, 23, o.night ? 'X' : '5').rect(9 - w, 16, w * 2, 7, o.night ? 'x' : '4'); px.rect(9 - w - 1, 0, 1, 23, '1').rect(8 + w, 0, 1, 23, '1'); } },
    /* the nurse passes, upstairs, with a tray */
    { x: 3, y: 39, w: 72, h: 11, n: 44, ms: 130, when: q => q.use || q.inside || q.night, draw(px, f, o) { const x = -6 + f * 2, g = guest(81 + kind(o), { move: 'walk', dir: 3, frame: f % 8, wear: 'woven_clothes', sex: 'f' }), q = new G.Px(72, 11); if (x > 78) return; put(q, g, x, 32, 0, 0, 71, 10); q.rect(x + 5, 9, 5, 1, '1').rect(x + 6, 7, 2, 2, 'O').rect(x - 3, 0, 6, 1, 'w').set(x, 0, 'r'); for (let y = 0; y < 11; y++) for (let i = 0; i < 72; i++) { const c = q.get(i, y); if (c !== '.' && (i < 20 || i > 49) && (i < 20 ? i % 7 !== 6 : (i - 48) % 7 !== 6)) px.set(i, y, c); } } },
    /* the fan on the roof */
    { x: 56, y: 26, w: 8, h: 5, n: 4, ms: 70, draw(px, f) { [0, 4].forEach(x => { px.rect(x, 0, 4, 5, '5'); if (f % 2) px.rect(x + 1, 2, 2, 1, '2').set(x + 1, 1 + (f >> 1), '3'); else px.rect(x + 1 + (f >> 1), 1, 1, 3, '2'); }); } },
    { x: 41, y: 0, w: 8, h: 5, n: 16, ms: 170, when: 'night', draw(px, f) { if (f < 3) px.rect(2, 1, 4, 2, f === 1 ? 'w' : 'r').set(1, 1, 's').set(6, 2, 's'); } }
  ] });

  /* ---- solar panel: it follows the sun from morning to evening; below it is the only shade for a cat ---- */
  const noon = () => { const t = today(); return t < 125 || t > 370 ? 0 : t < 255 ? 1 : 2; };
  /* The panel on its frame, side: 0 looks to the left, 1 straight on, 2 to the right. */
  function panel(px, side, night, winter, n) {
    const k = (side - 1) * -0.17, C = ['lmn', 'kln', 'lmo', 'Kym'][n], at = (x, y) => y - Math.round((x - 22) * k), wide = 19;
    lay(px, p => each(p, 0, 0, 45, 34, (x, y) => { const v = at(x, y) - 7, u = Math.round(x - 22 - (9 - v) * 0.3); if (v < 0 || v > 18 || Math.abs(u) > wide) return null; if (v > 16) return v > 17 ? '5' : '3'; if (v === 0 || u === -wide) return 'w'; if (v === 16 || u === wide) return '3'; if (Math.abs(u) === 1 && v % 5) return '2'; if (u === 0) return '4'; const a = (u + 60) % 6, b = (v - 1) % 5; if (winter && v > 11 + noise(x / 4, 2, 5) * 4) return v > 14 ? '1' : 'w'; if (winter && v < 2) return 'w'; const d = x + y * 1.4, g = !night && (d % 34 < 3 || (d % 34 > 5 && d % 34 < 6.4)); return a === 0 || b === 4 ? C[2] : g ? 'o' : b === 0 || a === 1 ? C[1] : C[0]; })); return px;
  }
  build('solar_panel', { sw: 46, sh: 42, draw(px, o) {
    const n = kind(o), winter = o.season === 3; lay(px, p => { p.rect(20, 22, 4, 17, '3').rect(20, 22, 1, 17, '1').rect(23, 22, 1, 17, '5').line(21, 30, 10, 21, '4').line(22, 31, 11, 22, '5').line(23, 30, 34, 21, '4').line(22, 31, 33, 22, '5').rect(15, 38, 14, 2, '2').rect(15, 38, 14, 1, winter ? 'w' : '1').rect(15, 40, 14, 1, '4'); });
    lay(px, p => { p.rect(28, 30, 7, 9, '2').rect(28, 30, 7, 1, winter ? 'w' : '1').rect(33, 31, 2, 8, '4').rect(29, 32, 3, 2, 'I').rect(29, 36, 3, 1, '4'); }); px.line(28, 37, 23, 34, 'I');
    if (!o.live) panel(px, 1, o.night, winter, n); if (!winter) { px.tuft(5, 41, 0, 0.8).tuft(40, 41, 0, 0.7); if (n % 2) px.posy(37, 41, ['.w.', 'wxw', '.w.'], [[-2, 5], [2, 6]], 0); }
  }, parts: [
    /* the cat turns over when the shade has moved */
    { x: 0, y: 30, w: 22, h: 12, n: 24, ms: 260, when: q => !q.night && q.season !== 3, draw(px, f, o) { const c = kind(o) % 2 ? { J: '3', t: '4', w: '1' } : {}, up = f % 6 < 3 ? 0 : 1, tail = [0, 1, 2, 1][f >> 1 & 3], q = new G.Px(18, 10).stamp(2, 3 - up + up, f > 17 ? ['.t..t.........', '.JJJJ..JJt....', '.kJJk.JJJJt...', '.JwwJJJJJJJt..', '..wwJJtJJJJt..', '...wwwwwtttt..'] : ['..............', '.t..t.JJJtt...', '.JJJJJJtJJtt..', '.kJJkJJtJJJt..', '.JwwJJJJJJJt..', '..wwwwwwtttt..']).swap(c); px.blit(q.contour(), 0, 1); px.rect(15, 8 - (tail > 1 ? 1 : 0), 2, 1, c.J || 'J').set(17, 7 - tail, c.t || 't').set(17, 8 - tail, c.J || 'J'); } },
    ...[0, 1, 2].map(k => ({ x: 0, y: 0, w: 46, h: 36, when: () => noon() === k, draw(px, f, o) { panel(px, k, o.night, o.season === 3, kind(o)); } })),
    /* the sun runs over the glass */
    { x: 0, y: 0, w: 46, h: 34, n: 34, ms: 80, when: q => !q.night, draw(px, f) { if (f > 14) return; const s = noon(), k = (s - 1) * -0.17; for (let y = 0; y < 34; y++) for (let x = 0; x < 46; x++) { const v = y - Math.round((x - 22) * k) - 7, u = Math.round(x - 22 - (9 - v) * 0.3), d = x + v * 1.1 - 2 - f * 3.4; if (v > 0 && v < 16 && Math.abs(u) < 19 && Math.abs(d) < 1.2) px.set(x, y, Math.abs(d) < 0.7 ? 'w' : 'O'); } } },
    { x: 28, y: 31, w: 6, h: 4, n: 14, ms: 200, draw(px, f) { px.set(1, 1, f < 7 ? 'j' : 'h').set(3, 1, f % 5 === 0 ? 'x' : 't'); } }
  ] });

  /* ---- wind turbine: three blades, as long as the tower is high above the trees; ten pictures are a third of a turn ---- */
  function blades(px, cx, cy, R, turn) {
    for (let k = 0; k < 3; k++) {
      const a = (turn + k / 3) * TAU, dx = Math.sin(a), dy = -Math.cos(a), m = Math.max(Math.abs(dx), Math.abs(dy)), side = -dy * -0.6 + dx * -0.8 > 0 ? 1 : -1;
      lay(px, p => each(p, cx - R - 1, cy - R - 1, cx + R + 1, cy + R + 1, (x, y) => { const u = x - cx, v = y - cy, r = u * dx + v * dy, t = Math.round((u * -dy + v * dx) / m); if (r < 1 || r > R) return null; const h = (r < 7 ? 1 + r * 0.32 : 3.4 * Math.pow(1 - (r - 7) / (R - 5), 0.72)) / m; if (t < -1 || t > h) return null; const l = t * side, red = r > R - 11 && r < R - 5; return l > 0.6 * (side > 0 ? 1 : -1) || (side < 0 && t < 0) ? (red ? 's' : 'w') : t < h * 0.6 ? (red ? 'r' : '1') : red ? 'q' : '3'; }));
    }
    lay(px, p => p.disc(cx, cy, 3.3, '2').disc(cx - 0.4, cy - 0.4, 2.6, '1').disc(cx - 0.8, cy - 0.8, 1.3, 'w').set(cx + 2, cy + 1, '4').set(cx + 1, cy + 2, '4')); return px;
  }
  build('wind_turbine', { sw: 76, sh: 114, lights: [[38, 31, 0.7], [38, 98, 1]], draw(px, o) {
    const n = kind(o), winter = o.season === 3, T = [SIX.F, SIX.m, SIX.r, SIX.v][n], cx = 37.5;
    lay(px, p => { for (let y = 38; y < 108; y++) { const w = 2.6 + (y - 38) * 0.037; for (let x = Math.ceil(cx - w); x <= cx + w; x++) { const s = (x - cx) / w; p.set(x, y, s < -0.5 ? 'w' : s < 0.1 ? '1' : s < 0.6 ? '2' : '4'); } } [62, 84].forEach(y => { const w = 2.6 + (y - 38) * 0.037; for (let x = Math.ceil(cx - w); x <= cx + w; x++) p.set(x, y, x < cx ? '3' : '5'); }); for (let y = 88; y < 91; y++) { const w = 2.6 + (y - 38) * 0.037; for (let x = Math.ceil(cx - w); x <= cx + w; x++) p.set(x, y, T[x < cx - 1 ? 4 : x < cx + 2 ? 3 : 2]); } });
    /* the foot: a ring of concrete, a door, a box that hums */
    lay(px, p => { each(p, 24, 103, 51, 113, (x, y) => { const u = (x - cx) / 13.4, r = Math.sqrt(Math.max(0, 1 - u * u)); return Math.abs(u) > 1 || y < 108 - 4 * r || y > 109 + 3 * r ? null : y < 106 + 3 * r ? (winter ? 'w' : u < 0 ? '1' : '2') : u < 0.3 ? '3' : '4'; }); }); lay(px, p => { p.rect(33, 91, 9, 17, '3').rect(33, 91, 9, 1, '1').rect(34, 92, 7, 16, T[3]).rect(34, 92, 1, 16, T[5]).rect(40, 92, 1, 16, T[1]).rect(35, 95, 4, 1, T[1]).rect(35, 97, 4, 1, T[1]).set(39, 101, 'x').rect(32, 108, 11, 1, winter ? 'w' : '1').rect(32, 109, 11, 1, '4'); }); lay(px, p => p.rect(37, 88, 2, 2, o.night ? 'X' : 'v').rect(36, 87, 4, 1, '4'));
    lay(px, p => { p.rect(47, 101, 8, 9, T[2]).rect(47, 101, 8, 1, winter ? 'w' : T[4]).rect(47, 101, 1, 9, T[3]).rect(54, 102, 1, 8, T[1]); for (let y = 104; y < 108; y += 2) p.rect(49, y, 4, 1, T[1]); });
    /* the house of the wheels behind the hub, a lamp on it for whoever flies */
    lay(px, p => { p.rect(33, 30, 13, 10, '1').rect(34, 29, 11, 1, winter ? 'w' : 'w').rect(33, 30, 1, 9, 'w').rect(44, 31, 2, 9, '4').rect(33, 39, 13, 1, '3').rect(41, 32, 1, 6, '3').rect(40, 26, 2, 3, '3').rect(39, 25, 3, 2, o.night ? 'r' : 'q'); });
    if (!o.live) blades(px, 37.5, 35.5, 34, 0.04); if (!winter) { px.tuft(22, 112, 0, 0.8).tuft(57, 112, 0, 0.7); if (n % 2) px.posy(27, 113, ['.x.', 'xux', '.x.'], [[-3, 5], [1, 6]], 0); }
  }, parts: [
    { x: 38, y: 23, w: 5, h: 5, n: 14, ms: 160, when: 'night', draw(px, f) { if (f < 4) px.rect(1, 1, 3, 3, f === 1 || f === 2 ? 's' : 'r').set(2, 2, 'w'); } },
    { name: 'blades', x: 0, y: 0, w: 76, h: 72, n: 10, ms: 75, fast: true, draw(px, f) { blades(px, 37.5, 35.5, 34, 0.04 + f / 30); } },
    /* sheep do not mind it */
    { x: 0, y: 98, w: 26, h: 16, n: 30, ms: 240, when: q => !q.night, draw(px, f) { const eat = f % 15 < 10, x = f < 15 ? 0 : 1; lay(px, p => p.stamp(2 + x, 2, eat ? ['.....wwww1w1..', '...wwwwwwww11.', '..wwwwwwwwww12', '..wwwwwwwww112', 'kkwwwwwwww1122', 'kkkw1w111122..', 'k'.padEnd(3, '.') + (f % 4 < 2 ? 'k' : '.') + '.k.....k.k'.slice(0, 10), '...k..k...k..k'.slice(0, 14)] : ['..kk.wwww1w1..', '.kkkwwwwwwww1.', 'kkkkwwwwwwww12', '.kkwwwwwwwww12', '..wwwwwwww1122', '...w1w111122..', '....k.k...k.k.', '....k.k...k.k.'])); } }
  ] });

  /* ---- rocket: it stands beside its tower and breathes out cold mist (state 0), it climbs on its flame (state 1), and while it is gone the tower waits (state 2: the pad alone) ---- */
  const ROCKET = ['kpqrsS', 'kklmno', 'kfDFHO', 'aVuvxX'];
  /* The flame below the nozzle at (cx, y0), long high: it narrows, waves and tears. */
  function exhaust(px, cx, y0, long, f) { for (let j = 0; j < long + 3; j++) { const t = j / long, w = (7.2 * Math.pow(Math.max(0, 1 - t), 0.62) + 0.9 * Math.sin(j * 0.9 - f * 1.571)) * (j < 3 ? 0.7 + j * 0.1 : 1), m = cx + Math.sin(j * 0.45 - f * 1.571) * t * 1.6; if (w < 0.4) continue; for (let x = Math.round(m - w); x <= Math.round(m + w); x++) { const d = w - Math.abs(x - m); px.set(x, y0 + j, d < 0.9 ? 'r' : d < 1.9 ? 'u' : d < 3.2 ? 'v' : t < 0.5 && d > 4.4 ? 'w' : 'x'); } } return px; }
  function ship(px, cx, top, o, n, T, winter) {
    const H = 82, half = y => { const k = y / H; return k < 0.46 ? 9.4 * Math.sin(Math.pow(k / 0.46, 0.78) * Math.PI / 2) : 9.4 - Math.pow((k - 0.46) / 0.54, 2) * 3.6; }, foot = top + H;
    lay(px, p => { for (let i = 0; i < 11; i++) p.rect(cx - 5 + i, foot, 1, 5, '2w1233445II'[i]); p.rect(cx - 6, foot + 4, 13, 2, '4').rect(cx - 6, foot + 4, 4, 1, '2'); });
    [[-1, 0], [1, 1]].forEach(([d, k]) => lay(px, p => { const F = [[7, 50], [16, 68], [16, 87], [12, 87], [10, 78], [5, 74]].map(q => [cx + d * q[0], top + q[1]]); p.poly(F, T[k ? 2 : 3]).line(cx + d * 8, top + 52, cx + d * 16, top + 68, T[k ? 3 : 5]).line(cx + d * 16, top + 69, cx + d * 16, top + 87, T[k ? 1 : 4]).line(cx + d * 9, top + 60, cx + d * 13, top + 72, T[k ? 1 : 4]); }));
    lay(px, p => { for (let y = 0; y < H; y++) { const h = half(y); for (let x = Math.ceil(cx - h - 0.2); x <= cx + h + 0.2; x++) { const s = (x - cx) / Math.max(1, h), i = s < -0.8 ? 1 : s < -0.3 ? 0 : s < 0.2 ? 1 : s < 0.62 ? 2 : 3, nose = y < 20, band = (y > 55 && y < 60) || y === 22; let c = nose || band ? T[[4, 5, 3, 2][[1, 0, 2, 3].indexOf(i)] || 3] : ['w', 'w', '1', '3'][i]; if (nose) c = T[[5, 4, 3, 2][i]]; if (band) c = T[[4, 4, 3, 1][i]]; if (n === 1 && y > 24 && y < 33) c = ((Math.floor((Math.asin(clamp(s, -1, 1)) + 2) * 3) + (y > 28 ? 1 : 0)) % 2 ? ['4', '4', '5', 'I'] : ['w', 'w', '1', '3'])[i]; if (y === 46 || y === 64) c = ['2', '1', '3', '4'][i]; if (winter && y < 9) c = s > 0.4 ? '2' : 'w'; p.set(x, top + y, c); } } });
    lay(px, p => { p.disc(cx, top + 39, 4.6, '3').disc(cx - 0.4, top + 38.6, 4.2, '1').disc(cx, top + 39, 3.2, o.night ? 'x' : 'm').set(cx - 2, top + 37, 'w').set(cx - 1, top + 37, o.night ? 'X' : 'O').set(cx - 2, top + 38, o.night ? 'X' : 'O').rect(cx + 1, top + 41, 2, 1, o.night ? 'v' : 'l'); });
    lay(px, p => p.rect(cx - 3, top + 48, 7, 9, '2').rect(cx - 3, top + 48, 7, 1, '4').rect(cx + 3, top + 49, 1, 8, '4').rect(cx - 2, top + 49, 5, 7, '1').rect(cx + 1, top + 52, 1, 2, 'q')); lay(px, p => p.rect(cx - 1, top + 62, 3, 25, T[3]).rect(cx - 1, top + 62, 1, 25, T[5]).rect(cx + 1, top + 62, 1, 25, T[1]).set(cx, top + 61, T[5])); return px;
  }
  build('rocket', { sw: 48, sh: 126, frames: 4, ms: 80, lights: [[19, 112, 2.6], [39, 10, 1], [19, 50, 1]], draw(px, o) {
    const n = kind(o), winter = o.season === 3 && o.state !== 1, T = ROCKET[n], cx = 18, top = 11, cap = winter ? 'w' : '1';
    if (o.state !== 1) {
      /* the tower: a lattice, floors, a ladder, a lamp at the top */
      lay(px, p => { for (let y = 14; y < 110; y++) { const k = (y - 14) % 16, a = k < 8 ? k : 16 - k; p.set(34, y, 'v').set(35, y, 'u').set(44, y, 't').set(45, y, 'V').set(36 + a, y, k < 8 ? 'u' : 't'); if (k === 0) p.rect(33, y, 14, 1, 'x').rect(33, y + 1, 14, 1, 't'); } p.rect(32, 12, 16, 2, '3').rect(32, 12, 16, 1, cap).rect(39, 6, 1, 6, '4').rect(38, 4, 3, 2, 'q').set(38, 4, 'r'); if (winter) [30, 46, 62, 78, 94].forEach(y => p.rect(33, y, 9, 1, 'w')); });
      /* the pad with its trench */
      lay(px, p => { p.rect(1, 109, 46, 3, '1').rect(1, 109, 46, 1, cap).rect(1, 111, 46, 1, '3').rect(2, 112, 44, 12, '4').rect(2, 112, 1, 12, '3').rect(40, 112, 6, 12, '5').rect(11, 113, 16, 11, 'k').rect(12, 113, 14, 2, 'I'); for (let x = 3; x < 45; x += 4) if (x < 9 || x > 27) { p.rect(x, 115, 2, 3, 'v').set(x + 1, 115, 'x').rect(x + 1, 118, 2, 3, 'v'); } p.rect(1, 123, 46, 2, '5'); });
    }
    if (o.state === 2) { [[8, 106, 3.4], [15, 104, 4], [23, 106, 3.2], [28, 107, 2.2]].forEach(([x, y, r], i) => px.puff(x + (o.frame + i) % 2, y, r, '234')); return; }
    if (o.state === 1) exhaust(px, cx, top + 87, 25, o.frame);
    if (!o.state) { lay(px, p => { [[36, 16], [70, 14]].forEach(([y, w]) => p.rect(26, y, 10, 2, 'v').rect(26, y, 10, 1, 'x').rect(26, y + 2, 10, 1, 't')); }); }
    ship(px, cx, top, o, n, T, winter); if (!o.state) { lay(px, p => { p.rect(27, 58, 9, 2, '3').rect(27, 58, 9, 1, cap).rect(28, 52, 1, 6, '2').rect(33, 52, 1, 6, '2').rect(27, 52, 9, 1, '1'); }); px.line(27, 72, 34, 80, 'I').line(27, 73, 34, 81, '4'); [12, 25].forEach(x => px.rect(x, 104, 2, 5, '4')); }
  }, parts: [
    /* cold mist runs down its side */
    { x: 0, y: 82, w: 40, h: 32, n: 14, ms: 160, draw(px, f, o) { if (o.state) return; for (let i = 0; i < 6; i++) { const t = (f / 14 + i / 6) % 1, d = i % 2 ? 1 : -1, r = 0.9 + 3.2 * Math.sin(t * Math.PI); cloud(px, 18 + d * (7 + t * 9), 8 + t * 18, r, 'w12'); } } },
    /* the lift goes up, waits, comes down */
    { x: 36, y: 14, w: 9, h: 96, n: 24, ms: 170, draw(px, f, o) { if (o.state) return; const y = [84, 84, 84, 80, 72, 62, 52, 46, 44, 44, 44, 44, 44, 44, 44, 46, 52, 62, 72, 80, 84, 84, 84, 84][f]; px.rect(4, 0, 1, y, 'I'); lay(px, p => p.rect(1, y, 7, 10, 'x').rect(1, y, 7, 1, 'X').rect(7, y + 1, 1, 9, 't').rect(2, y + 2, 4, 5, o.night ? 'X' : 'm').rect(2, y + 2, 2, 1, o.night ? 'w' : 'O')); } },
    /* somebody in a white suit waves from the bridge */
    { x: 22, y: 40, w: 18, h: 20, n: 16, ms: 220, when: q => q.use || q.inside, draw(px, f, o) { if (o.state) return; const up = f > 5 && f < 13; lay(px, p => { p.stamp(5, 6, ['..www..', '.wwww1.', '.wOoo1.', '.wonm1.', '.w1112.', '..www1.', '.wwrw12', '.w1w112']); if (up) p.limb([[11, 13], [14, f % 2 ? 7 : 9]], 2, 'w12'); else p.limb([[11, 13], [12, 17]], 2, 'w12'); }); } },
    { x: 37, y: 2, w: 6, h: 6, n: 12, ms: 170, when: 'night', draw(px, f) { if (f < 3) px.rect(1, 1, 4, 3, f === 1 ? 's' : 'r').set(2, 2, 'w'); } }
  ] });

  /* ================================================================ ten designs for whatever people think up themselves
     Large surfaces take the first letter of the paint (M, six tones), details the second (T); wood, stone, glass and leaves keep their own colors. usual is the paint when none is given. */
  function dream(id, usual, def) {
    const parts = def.parts.map(q => Object.assign({}, q, { draw(px, f, o) { const [M, T] = paints(o, usual); q.draw(px, f, o, M, T); } }));
    build(id, Object.assign({}, def, { parts, draw(px, o) { const [M, T] = paints(o, usual); def.draw(px, o, M, T, kind(o), o.season === 3); whole(px, id, o, def.still || []); if (def.sign) sign(px, def.sign[0], def.sign[1], o); } }));
  }
  /* A board with the picture of what was thought up here, brought down from fourteen to ten pixels, for every place that has one. */
  function sign(px, x, y, o) {
    const id = o.b && o.b.k, it = id && G.item ? G.item(id) : null; if (!it || !(it.art || G.art.icons[id])) return px; const src = G._.iconPx(id), n = 10, s = 1.4;
    lay(px, p => { p.rect(x, y, 14, 14, 'b').rect(x, y, 14, 1, 'd').rect(x, y, 1, 14, 'c').rect(x + 1, y + 1, 12, 12, 'E').rect(x + 1, y + 1, 12, 1, 'e'); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const w = {}; let best = '.', most = 0; for (let v = 0; v < 2; v++) for (let u = 0; u < 2; u++) { const c = src.get(Math.floor(1 + (i + 0.25 + u * 0.5) * s), Math.floor(1 + (j + 0.25 + v * 0.5) * s)); w[c] = (w[c] || 0) + (c === '.' ? 0.8 : 1); if (w[c] > most) { most = w[c]; best = c; } } if (best !== '.') p.set(x + 2 + i, y + 2 + j, best); } });
    return px;
  }
  const ramp3 = T => T[4] + T[3] + T[2], ramp4 = M => M[1] + M[2] + M[3] + M[4], down = M => M[5] + M[4] + M[3] + M[2] + M[1] + M[0];
  const POTS = [['.a...a..', '..iTi...', '.iTtTh..', '..hihg..', '.JJtttW.', '..JttW..', '..JttW..', '...tW...'], ['..dddd..', '.eEEeed.', 'edbdbdbc', 'ebdbdbdc', 'edbdbdbc', '.cdcdcb.'], ['.e..e...', '.4444...', '4oOno5..', '3444455.', '2333445.', '2333445.', '.33445..']];

  /* ---- a hut: round, with a tall roof that leans a little, a door with an arch, a wind chime ---- */
  dream('any_hut', 'vr', { sw: 46, sh: 68, smoke: [35, 11], lights: [[19, 52, 2], [33, 47, 1.4]], sign: [31, 50], still: ['chime'], draw(px, o, M, T, n, winter) {
    lay(px, p => {
      round(p, 22.5, 36, 60, 17, 17.5, 5, (s, v, u) => { const d = 60 - v, z = Math.abs(((Math.round(u) + 40) % 6) - 3); if (d < 4) return stonework('12345I', 4, 3)(s, v, u); if (d === 9 || d === 15) return T[s > 0.6 ? 1 : s > 0.2 ? 2 : 3]; if (d > 9 && d < 15 && d - 10 === z) return T[s > 0.5 ? 2 : 4]; return smooth('wUYZ4', 6)(s, v, u); });
      p.disc(33, 48, 4.4, 'c').disc(32.7, 47.7, 4.4, 'd').disc(33, 48, 3.2, o.night ? 'x' : 'm').rect(33, 45, 1, 7, 'c').rect(30, 48, 7, 1, 'c').set(31, 46, o.night ? 'w' : 'O').set(32, 46, o.night ? 'X' : 'o').set(31, 47, o.night ? 'X' : 'o').rect(30, 53, 7, 1, winter ? 'w' : 'e');
      for (let x = 5; x < 41; x++) for (let y = 36; y < 42 + 3 * Math.sqrt(Math.max(0, 1 - Math.pow((x - 22.5) / 18, 2))); y++) p.shadeAt(x, y);
    });
    lay(px, p => p.door(11, 39, 14, 26, { ramp: ramp3(T), frame: 'dcb', lit: o.night, arch: true, step: false })); lay(px, p => p.rect(9, 65, 18, 2, '2').rect(9, 65, 18, 1, winter ? 'w' : '1').rect(9, 67, 18, 1, '4'));
    lay(px, p => { p.limb([[34, 24], [35, 18], [35, 13]], 4, '345').rect(32, 11, 7, 2, '3').rect(32, 11, 7, 1, winter ? 'w' : '1').rect(33, 10, 5, 1, 'k'); });
    lay(px, p => cone(p, 21, 5, 35, 21.5, 6, 6, M, 4 + n, { lean: 5, curve: [1.12, 1, 1.25, 0.9][n], snow: winter }));
    lay(px, p => p.rect(25, 1, 2, 5, 'c').set(25, 1, 'e').disc(25.5, 3, 1.6, T[3]).set(25, 2, T[5]).set(24, 3, T[4])); px.shade(12, 39, 12, 3);
    if (!winter) { const q = new G.Px(9, 9).stamp(0, 0, POTS[n % 3]).swap({ T: T[4], t: n === 0 ? 't' : 't' }); lay(px, p => p.blit(q, 34, 59)); px.tuft(6, 66, 0, 0.7); } else lay(px, p => { p.stamp(34, 60, POTS[1]).rect(35, 60, 6, 1, 'w').rect(36, 59, 4, 1, 'w'); });
  }, parts: [
    { x: 11, y: 39, w: 15, h: 28, n: 4, when: 'door', draw(px, f, o, M, T) { px.door(0, 0, 14, 26, { ramp: ramp3(T), frame: 'dcb', open: f, lit: o.night, arch: true, step: false }).shade(1, 0, 12, 3); } },
    { x: 30, y: 45, w: 7, h: 7, n: 12, ms: 310, when: 'home', draw(px, f, o) { const q = new G.Px(7, 7); q.somebody(0, 0, 7, 7, f, 12, o.night, 1).rect(3, 0, 1, 7, 'c').rect(0, 3, 7, 1, 'c'); for (let y = 0; y < 7; y++) for (let x = 0; x < 7; x++) if (Math.hypot(x - 3, y - 3) < 3.3 && q.get(x, y) !== '.') px.set(x, y, q.get(x, y)); } },
    { name: 'chime', x: 0, y: 40, w: 11, h: 17, n: 10, ms: 180, draw(px, f, o, M, T) { const g = [0, 0, 1, 1, 0, -1, -1, 0, 0, 0][f]; px.rect(5, 0, 1, 3, '4'); lay(px, p => p.rect(2, 3, 7, 1, 'e').rect(2, 4, 7, 1, 'c')); [[2, 6, 0], [4, 8, 1], [6, 7, 2], [8, 5, 0]].forEach(([x, h, d], i) => { const by = i % 2 ? -g : g; for (let j = 0; j < h; j++) px.set(x + (j > 2 ? by : 0), 5 + j, j === 0 ? '4' : d === 1 ? T[4] : d === 2 ? 'v' : '1').set(x + 1 + (j > 2 ? by : 0), 5 + j, j === 0 ? '.' : d === 1 ? T[2] : d === 2 ? 't' : '3'); }); } }
  ] });

  /* ---- a town house: narrow, its gable to the street, a shop window with an awning, a beam with a hook under the roof ---- */
  dream('any_house', 'rm', { sw: 46, sh: 82, smoke: [36, 2], lights: [[14, 64, 2.4], [22, 42, 1.8], [34, 58, 1]], sign: [30, 27], draw(px, o, M, T, n, winter) {
    const front = (x, y) => y > 6 + Math.abs(x - 22) * 1.12 && x > 4 && x < 40, wood = n % 2 ? 'w12' : 'dcb';
    lay(px, p => { p.bricks(32, 7, 38, 26, 3).rect(37, 7, 2, 20, 'V').rect(31, 5, 9, 2, '2').rect(31, 5, 9, 1, winter ? 'w' : '1').rect(38, 5, 2, 2, '4').rect(33, 4, 5, 1, 'k'); });
    lay(px, p => {
      clad(p, 5, 6, 39, 79, front, (q, w, h) => { if (n === 1) q.bricks(0, 0, w - 1, h - 1, 5, M); else if (n === 3) q.planks(0, 0, w, h, { dir: 'h', size: 3, ramp: ramp4(M), seed: 4 }); else for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) q.set(x, y, M[noise(x / 6, y / 4, 6) > 0.78 ? 2 : 3]); });
      each(p, 5, 6, 39, 79, (x, y) => front(x, y) && x > 34 ? SHADE[p.get(x, y)] : front(x, y) && x < 6 ? M[5] : null);
      p.window(16, 34, 13, 15, { panes: 2, bars: 1, lit: o.night, frame: wood, shutters: n === 2 ? ramp3(T) : null, sill: false }); if (winter) p.rect(15, 49, 15, 1, 'w').rect(15, 50, 15, 2, wood[1]); else p.flowerbox(15, 49, 15, 12 + n, 0);
      p.disc(22, 24, 4, wood[1]).disc(21.8, 23.8, 3.8, wood[0]).disc(22, 24, 2.8, o.night ? 'x' : 'm').rect(22, 21, 1, 7, wood[2]).set(20, 22, o.night ? 'w' : 'O').set(21, 22, o.night ? 'X' : 'o');
      p.rect(5, 53, 35, 2, wood[1]).rect(5, 53, 35, 1, wood[0]).rect(5, 55, 35, 1, wood[2]).stones(5, 75, 39, 79, 3, 6);
      p.rect(7, 57, 17, 18, wood[1]).rect(7, 57, 17, 1, wood[0]).rect(23, 58, 1, 17, wood[2]).pane(8, 58, 15, 15, o.night).rect(15, 58, 1, 15, wood[1]).rect(8, 66, 15, 1, wood[1]); if (o.night) p.rect(9, 63, 5, 3, 't').rect(17, 63, 4, 3, 'u'); else [[9, 64, T[4]], [11, 63, T[2]], [12, 64, 'x'], [17, 64, 'e'], [19, 63, T[3]], [20, 64, 'S'], [9, 70, 'H'], [12, 71, 'e'], [17, 71, T[4]], [20, 70, 'x']].forEach(q => p.rect(q[0], q[1], 2, 2, q[2]));
      p.rect(6, 75, 19, 1, winter ? 'w' : 'e').rect(6, 76, 19, 1, 'c'); p.door(26, 54, 13, 25, { ramp: ramp3(T), frame: wood, lit: o.night, step: false });
    });
    lay(px, p => p.rect(25, 79, 15, 2, '2').rect(25, 79, 15, 1, winter ? 'w' : '1').rect(25, 81, 15, 1, '4').rect(4, 79, 20, 1, '3').rect(4, 80, 20, 1, '5'));
    /* the awning over the shop window */
    px.shade(7, 62, 17, 2); lay(px, p => { for (let i = 0; i < 19; i++) { const w = Math.floor(i / 3) % 2, c = w ? '1w12'[0] : null, y0 = 53, t = w ? ['w', 'w', '1', '2'] : [T[5], T[4], T[3], T[2]]; for (let j = 0; j < 7; j++) p.set(6 + i - (j > 3 ? (i < 9 ? 0 : 0) : 0), y0 + j, winter && j < 2 ? 'w' : t[j < 1 ? 0 : j < 4 ? 1 : 2]); p.rect(6 + i, 60, 1, i % 3 === 1 ? 2 : 1, t[3]); } });
    /* the roof: its edge in white, tiles behind */
    lay(px, p => gable(p, 22, 6, 21, 7, 1.12, T, winter, 12 + n, [n % 2 ? 'w13' : 'Edb', n % 2 ? '234' : 'cba'])); for (let x = 5; x < 40; x++) for (let y = 0; y < 3; y++) px.shadeAt(x, 9 + Math.floor(Math.abs(x - 22) * 1.12) + y);
    lay(px, p => p.rect(20, 12, 5, 2, 'c').rect(20, 12, 5, 1, winter ? 'w' : 'e').rect(21, 14, 2, 1, 'a')); px.rect(22, 14, 1, 3, 'e').set(22, 17, '4').set(23, 18, '4').set(22, 19, '3');
    if (n === 0) lay(px, p => p.stamp(0, 71, ['.eed.', 'edbdc', 'ebdbc', 'edbdc', '.ccb.'])); if (!winter) px.tuft(2, 80, 0, 0.6);
  }, parts: [
    { x: 26, y: 54, w: 14, h: 26, n: 4, when: 'door', draw(px, f, o, M, T) { px.door(0, 0, 13, 25, { ramp: ramp3(T), frame: kind(o) % 2 ? 'w12' : 'dcb', open: f, lit: o.night, step: false }); } },
    { x: 17, y: 35, w: 11, h: 13, n: 16, ms: 260, when: 'home', draw(px, f, o) { const w = kind(o) % 2 ? '1' : 'c'; px.somebody(0, 0, 11, 13, f, 16, o.night, 2).rect(5, 0, 1, 13, w).rect(0, 6, 11, 1, w); } },
    /* the edge of the awning in the wind */
    { x: 5, y: 59, w: 21, h: 6, n: 10, ms: 150, draw(px, f, o, M, T) { lay(px, p => { for (let i = 0; i < 19; i++) { const w = Math.floor(i / 3) % 2, by = Math.sin((f / 10 - i / 11) * TAU) > 0.25 ? 1 : 0, t = w ? ['w', '1', '2'] : [T[4], T[3], T[1]]; p.rect(1 + i, 0, 1, 2, t[0]).rect(1 + i, 2, 1, 1 + (i % 3 === 1 ? 1 : 0) + by - (by && i % 3 !== 1 ? 1 : 0), t[2]); } }); } }
  ] });

  /* ---- a tower: round, of stone, a lookout of wood under a pointed roof, a long flag ---- */
  dream('any_tower', 'dq', { sw: 46, sh: 110, lights: [[23, 32, 2.6], [23, 96, 1.6], [23, 66, 0.9]], sign: [2, 66], still: ['flag'], draw(px, o, M, T, n, winter) {
    const cx = 22.5, wall = n === 1 ? stonework(down(M), 3, 4, 6) : n === 3 ? smooth(down(M), 5) : stonework(down(M), 4, 5, 7);
    /* the shaft and its foot */
    lay(px, p => { round(p, cx, 44, 103, 11.6, 14, 3, wall); if (n === 3) [54, 72].forEach(y => round(p, cx, y, y + 1, 12.3, 12.6, 3, s => T[s > 0.5 ? 2 : 4])); round(p, cx, 98, 104, 16, 16.4, 3, stonework('12345I', 4, 8)); round(p, cx, 97, 98, 16, 16, 3, () => winter ? 'w' : '1'); for (let y = 44; y < 54; y++) for (let x = 8; x < 38; x++) if (p.get(x, y) !== '.') p.shadeAt(x, y); });
    /* slits that follow the stairs, a lamp behind the lower one */
    [[17, 58], [24, 70]].forEach(([x, y], i) => px.rect(x, y, 5, 9, i ? '3' : '2').rect(x + 1, y - 1, 3, 1, '2').rect(x + 1, y + 1, 3, 7, o.night ? 'x' : 'k').rect(x + 1, y + 1, 3, 1, o.night ? 'v' : 'k').set(x + 1, y + 2, o.night ? 'w' : '5').rect(x, y + 9, 6, 1, winter ? 'w' : '1'));
    lay(px, p => { p.poly([[14, 84], [17, 79], [28, 79], [31, 84], [31, 107], [14, 107]], '2').rect(14, 83, 1, 24, '1').rect(31, 83, 1, 24, '4').rect(21, 78, 3, 3, '1'); p.door(16, 82, 13, 25, { ramp: ramp3(T), frame: 'cba', lit: o.night, arch: true, step: false }); p.rect(12, 107, 21, 1, winter ? 'w' : '1').rect(12, 108, 21, 1, '3').rect(12, 109, 21, 1, '5'); });
    /* the lookout: brackets, a floor, posts, a lamp in the dark */
    lay(px, p => { [10, 16, 27, 33].forEach((x, i) => p.line(x + (i < 2 ? 3 : 0), 51, x + (i < 2 ? -1 : 3), 45, 'b').line(x + (i < 2 ? 4 : 1), 51, x + (i < 2 ? 0 : 4), 45, 'c')); round(p, cx, 40, 43, 18, 18, 3, (s, v) => v === 40 ? (winter ? 'w' : 'E') : v === 41 ? 'd' : v === 42 ? 'c' : 'b'); });
    lay(px, p => { each(p, 7, 23, 38, 42, (x, y) => { const s = (x - cx) / 15.6; return Math.abs(s) <= 1 && y < 40 + 3 * Math.sqrt(1 - s * s) ? (o.night ? (Math.hypot(x - 22.5, y - 32) < 7 ? 'x' : Math.hypot(x - 22.5, y - 32) < 11 ? 'v' : 'u') : y < 29 ? 'k' : 'a') : null; }); p.rect(21, 27, 3, 2, '4').rect(20, 29, 5, 6, o.night ? 'X' : 'v').rect(21, 30, 2, 3, o.night ? 'w' : 'x').rect(20, 35, 5, 1, '4'); [[7, 'dcb'], [14, 'dcb'], [28, 'dcb'], [36, 'cba']].forEach(([x, t]) => p.rect(x, 24, 1, 18, t[0]).rect(x + 1, 24, 1, 18, t[1]).rect(x + 2, 24, 1, 18, t[2])); });
    lay(px, p => { for (let x = 5; x <= 40; x++) { const s = (x - cx) / 18, y = 33 + Math.round(3 * Math.sqrt(Math.max(0, 1 - s * s))); p.set(x, y, winter ? 'w' : x < 28 ? 'E' : 'e').set(x, y + 1, 'c'); if (x % 4 === 1) p.rect(x, y + 2, 1, 5, x < 28 ? 'd' : 'c').rect(x + 1, y + 2, 1, 5, 'a'); } });
    lay(px, p => cone(p, cx, 5, 22, 20, 5, 5, T, 7 + n, { curve: [1.25, 1, 1.5, 0.72][n], snow: winter })); px.shade(8, 27, 30, 2);
    lay(px, p => p.rect(22, 0, 1, 6, '4').rect(21, 5, 3, 1, 'v')); if (!winter) px.tuft(4, 108, 0, 0.7).tuft(41, 108, 0, 0.6);
    if (n === 2) lay(px, p => p.leaves([[35, 104, 3, 2.6, -0.05], [33, 99, 2.6, 2.6, 0], [35, 94, 2.2, 2.4, 0], [33, 88, 2, 2.4, 0.03]], 6, winter ? 'aabbc' : o.season === 2 ? 'VWtuv' : 'fghij'));
  }, parts: [
    { x: 16, y: 82, w: 14, h: 26, n: 4, when: 'door', draw(px, f, o, M, T) { px.door(0, 0, 13, 25, { ramp: ramp3(T), frame: 'cba', open: f, lit: o.night, arch: true, step: false }); } },
    { name: 'flag', x: 22, y: -9, w: 22, h: 16, n: 8, ms: 150, draw(px, f, o, M, T) { px.flag(2, 4, 15, 7, f, 8, T[1] + T[2] + T[3] + T[4] + T[5]); lay(px, p => p.rect(0, 0, 1, 12, '4').set(0, 0, 'x')); } },
    /* somebody keeps watch, and turns around every now and then */
    { x: 10, y: 22, w: 26, h: 16, n: 24, ms: 280, when: q => q.use || q.inside, draw(px, f) { const dir = f < 8 ? 2 : f < 11 ? 0 : f < 20 ? 3 : 0; put(px, guest(12, { dir, move: f % 12 < 6 ? 'stand' : 'listen', frame: f % 6 }), 12 + (f > 10 && f < 20 ? 3 : 0), 34, 0, 0, 25, 11); } }
  ] });

  /* ---- a dome: ribs and rings over a round wall, a lantern on top, windows like the ones of a ship ---- */
  dream('any_dome', 'ot', { sw: 46, sh: 70, lights: [[23, 57, 1.8], [23, 9, 1]], sign: [2, 52], still: ['star'], draw(px, o, M, T, n, winter) {
    const cx = 22.5, cy = 42, R = 20, H = [27, 27, 30, 25][n], stripes = n === 3, glass = n === 1;
    lay(px, p => { round(p, cx, 40, 63, 18.6, 18.6, 4, (s, v, u) => { if (v > 58) return stonework('12345I', 3, 5)(s, v, u); const a = ((Math.round(u) + 45) % 9); return a === 0 && n !== 1 ? T[s > 0.4 ? 2 : 4] : smooth('wUYZ4', 4)(s, v, u); }); });
    lay(px, p => {
      const w = y => { const t = clamp((cy + 4 - y) / (H + 4), 0, 1); return n === 2 ? R * Math.pow(Math.max(0, Math.cos(t * Math.PI / 2)), 0.62) * (1 + 0.1 * Math.sin(t * Math.PI)) : R * Math.sqrt(Math.max(0, 1 - t * t)); };
      for (let y = cy - H; y <= cy + 4; y++) for (let x = Math.ceil(cx - w(y)); x <= cx + w(y); x++) {
        const s = (x - cx) / Math.max(1, w(y)), rim = cy + 4 * Math.sqrt(Math.max(0, 1 - s * s)); if (y > rim) continue; const t = (cy + 4 - y) / (H + 4), a = Math.asin(clamp(s, -1, 1)) / Math.PI + 0.5, k = Math.floor(a * 9), f = a * 9 - k, l = -s * 0.62 + (t - 0.35) * 0.72 + Math.sqrt(Math.max(0, 1 - s * s)) * 0.34, sag = y - 4 * Math.sqrt(1 - s * s) * (1 - t), row = Math.floor((sag + 60) / 6), e = ((Math.round(sag) + 60) % 6);
        let i = l > 0.78 ? 5 : l > 0.42 ? 4 : l > 0.02 ? 3 : l > -0.36 ? 2 : 1; const rib = f * w(y) * 2 / 9 * Math.cos(Math.asin(s)) * 1.6 < 1.2 && Math.abs(s) < 0.97; let c = stripes && k % 2 ? T[i] : M[i];
        if (glass) c = rib || e === 0 ? T[clamp(i, 1, 5)] : o.night ? (l > 0.3 ? 'X' : l > -0.2 ? 'x' : 'v') : M[clamp(i + (hash(k, row, 3) > 0.7 ? 1 : 0), 0, 5)]; else if (rib) c = stripes ? T[clamp(i + 1, 0, 5)] : M[clamp(i - 1, 0, 5)]; else if (e === 0 && !stripes) c = M[clamp(i - 1, 0, 5)]; else if (e === 1 && !stripes && l > 0) c = M[clamp(i + 1, 0, 5)];
        if (winter && t > 0.42 + noise(x / 5, 1, 4) * 0.2) c = s > 0.45 ? '2' : s > 0 ? '1' : noise(x / 5, y / 4, 2) > 0.7 ? '1' : 'w'; p.set(x, y, c);
      }
    });
    /* the ring it rests on */
    lay(px, p => round(p, cx, 41, 44, 21, 21, 4, (s, v, u) => v === 41 ? (winter ? 'w' : T[s < 0.3 ? 5 : 4]) : v === 44 ? T[1] : (Math.round(u) + 60) % 5 === 0 ? 'x' : T[s > 0.6 ? 2 : 3]));
    for (let x = 4; x < 42; x++) for (let y = 0; y < 3; y++) { const s = (x - cx) / 21; px.shadeAt(x, Math.round(45 + 4 * Math.sqrt(Math.max(0, 1 - s * s))) + y); }
    /* portholes and the door */
    [7, 34].forEach((x, i) => lay(px, p => p.disc(x + 2, 55 - i * 0, 3.6, T[2]).disc(x + 1.7, 54.7, 3.4, T[i ? 3 : 4]).disc(x + 2, 55, 2.4, o.night ? 'x' : 'm').set(x + 1, 54, o.night ? 'w' : 'O').set(x + 2, 54, o.night ? 'X' : 'o').set(x + 1, 55, o.night ? 'X' : 'o')));
    lay(px, p => p.door(16, 43, 14, 25, { ramp: ramp3(T), frame: 'w12', lit: o.night, arch: true, step: false }).rect(13, 67, 20, 1, winter ? 'w' : '1').rect(13, 68, 20, 1, '3').rect(13, 69, 20, 1, '5'));
    /* the lantern on top */
    const top = cy - H; lay(px, p => { p.rect(18, top - 2, 9, 4, T[3]).rect(18, top - 2, 9, 1, T[5]).rect(25, top - 2, 2, 4, T[2]).rect(20, top - 7, 5, 5, o.night ? 'x' : 'n').rect(20, top - 7, 1, 5, T[4]).rect(24, top - 7, 1, 5, T[2]).set(22, top - 6, o.night ? 'w' : 'O').rect(19, top - 8, 7, 1, winter ? 'w' : T[5]).rect(20, top - 9, 5, 1, T[4]).rect(21, top - 10, 3, 1, T[3]); });
    if (!winter) { px.posy(5, 68, B.rows([['.T.', 'TxT'], ['.w.', 'wvw'], ['.T.', 'TxT'], ['.C.', 'CxC']][n].map(r => r.replace(/T/g, T[4]))), [[-2, 5], [2, 6]], 0); px.tuft(41, 68, 0, 0.7); }
  }, parts: [
    { x: 16, y: 43, w: 15, h: 26, n: 4, when: 'door', draw(px, f, o, M, T) { px.door(0, 0, 14, 25, { ramp: ramp3(T), frame: 'w12', open: f, lit: o.night, arch: true, step: false }); } },
    /* a golden ball with a ring that turns around it */
    { name: 'star', x: 16, y: -4, w: 14, h: 14, n: 10, ms: 150, draw(px, f, o, M, T) { const a = f / 10 * Math.PI, w = 5 * Math.cos(a), y = [7, 7, 4, 9][kind(o)] - 1; lay(px, p => { p.rect(6, y + 2, 1, 4, '4').disc(6, y, 1.9, 'v').set(5, y - 1, 'X').set(6, y - 1, 'x').set(5, y, 'x').set(7, y + 1, 't'); }); for (let i = 0; i < 28; i++) { const b = i / 28 * TAU, x = 6 + w * Math.cos(b), v = y + 4.6 * Math.sin(b), front = Math.sin(a) * Math.cos(b) > -0.2; if (front || Math.hypot(x - 6, v - y) > 3) px.set(x, v, front ? T[4] : T[2]); } } },
    /* the sun runs over it, once in a while */
    { x: 2, y: 12, w: 42, h: 32, n: 26, ms: 90, when: 'day', draw(px, f, o, M) { if (f > 11) return; const c = -4 + f * 5; for (let y = 2; y < 28; y++) for (let x = 0; x < 42; x++) { const u = (x - 20.5) / 18, v = (y - 30) / 27; if (u * u + v * v < 0.86 && v < 0 && Math.abs(x + y * 0.5 - c - 6) < 1.1 && (x + y) % 5) px.set(x, y, M[5] === 'w' || M[5] === 'X' ? 'w' : M[5]); } } },
    { x: 34, y: 53, w: 5, h: 5, n: 10, ms: 330, when: 'home', draw(px, f, o) { const q = new G.Px(5, 5).somebody(0, 0, 5, 5, f, 10, o.night, 3); for (let y = 0; y < 5; y++) for (let x = 0; x < 5; x++) if (Math.hypot(x - 2, y - 2) < 2.5 && q.get(x, y) !== '.') px.set(x, y, q.get(x, y)); } }
  ] });

  /* ---- a barn or a workshop: a roof with a bend, a double door with braces, hay or crates behind the hatch, a weathercock ---- */
  dream('any_shed', 'rw', { sw: 46, sh: 74, lights: [[40, 50, 1.4], [17, 60, 1]], sign: [30, 40], still: ['vane'], draw(px, o, M, T, n, winter) {
    /* a lean-to on its right side, with firewood under it */
    lay(px, p => { p.rect(33, 48, 10, 24, 'a').rect(41, 47, 2, 25, 'c').rect(41, 47, 1, 25, 'd'); for (let y = 0; y < 4; y++) for (let x = 0; x < 2; x++) { const u = 34 + x * 4, v = 70 - y * 4; p.rect(u, v - 2, 3, 3, 'd').set(u, v - 2, 'E').set(u + 1, v - 1, 'b').set(u + 2, v, 'c'); } });
    lay(px, p => { const slope = (x, y) => x > 30 && x < 45 && y > 34 + (x - 30) * 0.72 && y < 38 + (x - 30) * 0.72 + 4; p.tiles(30, 34, 45, 54, slope, 'shingle', 5); if (winter) each(p, 30, 34, 45, 54, (x, y) => slope(x, y) && !slope(x, y - 5) ? 'w' : null); });
    const edge = x => { const a = Math.abs(x - 18.5); return a < 11 ? 13 + a * 0.62 : 19.8 + (a - 11) * 1.75; }, front = (x, y) => x > 1 && x < 36 && y > edge(x);
    lay(px, p => {
      clad(p, 2, 12, 35, 70, front, (q, w, h) => n === 1 ? q.planks(0, 0, w, h, { dir: 'h', size: 4, ramp: ramp4(M), seed: 5 }) : q.planks(0, 0, w, h, { size: 4, ramp: ramp4(M), seed: 5 })); p.stones(2, 69, 35, 73, 4, 4); each(p, 2, 12, 35, 68, (x, y) => front(x, y) && x > 33 ? SHADE[p.get(x, y)] : null);
      /* the hatch in the gable, the double door below */
      p.rect(12, 22, 14, 14, T[4]).rect(12, 22, 14, 1, T[5]).rect(25, 22, 1, 14, T[2]).rect(13, 23, 12, 12, 'k'); if (n % 2) p.stamp(13, 28, ['....eeeeed..', '..EEEEEEEe..', '..EdddddEe..', '..EdeeedEeee', '..EdddddEeEd', '..EdeeedEeed', '..EEEEEEEecd']); else { for (let x = 13; x < 25; x++) { const h = 4 + Math.round(2.4 * Math.sin((x - 12) / 13 * Math.PI) + hash(x, 1, 3) * 1.6); for (let y = 0; y < h; y++) p.set(x, 34 - y, 'xvev'[Math.floor(hash(x, y, 4) * 4)]); p.set(x, 34 - h, 'X'); } }
      p.rect(6, 43, 25, 26, T[3]).rect(6, 43, 25, 1, T[5]).rect(6, 43, 1, 26, T[4]).rect(30, 43, 1, 26, T[1]); [7, 19].forEach(x => { p.planks(x, 44, 11, 25, { size: 3, ramp: M[0] + M[1] + M[2] + M[3], seed: 8 }).rect(x, 44, 11, 2, T[4]).rect(x, 67, 11, 2, T[3]).rect(x, 54, 11, 2, T[4]).rect(x, 44, 2, 25, T[4]).rect(x + 9, 44, 2, 25, T[3]); for (let i = 0; i < 2; i++) p.line(x + 1 + i, 66, x + 8 + i, 56, T[i ? 3 : 4]).line(x + 1 + i, 53, x + 8 + i, 46, T[i ? 3 : 4]); }); p.rect(18, 44, 1, 25, 'k').rect(16, 57, 1, 3, 'I').rect(20, 57, 1, 3, 'I');
    });
    /* the roof: boards along the edge, tiles behind it */
    lay(px, p => { const r = n === 2 ? RAMP.slate : n === 3 ? RAMP.tile : RAMP.shingle; for (let x = 0; x <= 37; x++) { const e = Math.round(edge(x)), left = x < 19, steep = Math.abs(x - 18.5) > 11, c = Math.floor(Math.abs(x - 18.5) / 4); for (let d = 1; d <= 8; d++) { const q = d + (c % 2) * 2, k = hash(q >> 2, c, left ? 5 : 6), i = left ? (q % 4 === 0 ? 2 : k > 0.5 ? 4 : 3) + (steep ? 0 : 1) : (q % 4 === 0 ? 0 : k > 0.6 ? 2 : 1) + (steep ? 0 : 1); p.set(x, e - d, winter && d > 1 + hash(x >> 1, 2, 5) * 2 ? (left ? 'w' : '1') : r[clamp(i, 0, 5)]); } for (let d = 0; d < 3; d++) p.set(x, e + d, left ? [T[5], T[4], T[2]][d] : [T[4], T[3], T[1]][d]); } });
    for (let x = 3; x < 35; x++) for (let y = 0; y < 3; y++) px.shadeAt(x, Math.round(edge(x)) + 3 + y); lay(px, p => p.rect(17, 19, 4, 2, 'c').rect(17, 19, 4, 1, 'e')); px.rect(19, 21, 1, 2, 'e');
    px.lantern(38, 52, o.night);
    if (n < 2) lay(px, p => { p.wheel(39, 67.5, 5.4, 0.06, { spokes: 6, iron: true }); if (winter) p.rect(36, 62, 6, 1, 'w'); }); else lay(px, p => { p.rect(35, 63, 9, 10, 'c').rect(35, 63, 2, 10, 'd').rect(42, 63, 2, 10, 'b').rect(35, 62, 9, 1, winter ? 'w' : 'e').rect(35, 65, 9, 1, '3').rect(35, 70, 9, 1, '4').rect(38, 63, 1, 10, 'b').rect(40, 63, 1, 10, 'b'); });
    if (!winter) px.tuft(3, 73, 0, 0.7);
  }, parts: [
    /* one leaf of the door swings to the inside */
    { x: 19, y: 44, w: 11, h: 25, n: 4, when: 'door', draw(px, f, o, M, T) { if (!f) return; const w = [11, 7, 4, 2][f]; px.rect(0, 0, 11, 25, o.night ? 'v' : 'k').rect(0, 16, 11, 9, o.night ? 'x' : 'a').rect(0, 0, 11, 3, o.night ? 'u' : 'k'); px.rect(11 - w, 0, w, 25, M[1]).rect(11 - w, 0, 1, 25, T[4]).rect(11 - w, 0, w, 2, T[3]).rect(11 - w, 10, w, 2, T[3]).rect(11 - w, 23, w, 2, T[2]); } },
    { name: 'vane', x: 10, y: -8, w: 19, h: 13, n: 12, ms: 240, draw(px, f, o, M, T) { const k = [0, 0, 0, 1, 2, 1, 0, 0, 0, 0, 1, 0][f]; lay(px, p => { p.rect(8, 8, 1, 5, '4'); p.stamp([1, 3, 5][k], 1, [['...........vv.', '..xvvvvvvv.v.', '.xvvvvvvvvv..', 'xvkvvvvvvvu..', 'uvvvvvvvvuu..', '...vu..vu....', '...v...v.....'], ['.......v.', '..xvvvv.v', '.xvvvvvv.', 'xvkvvvu..', 'uvvvvuu..', '..vu.vu..', '..v..v...'], ['.xvv..', 'xvvvv.', 'vkvkv.', 'vuuvv.', 'uvvvu.', '.v.v..', '.v.v..']][k]); p.rect(6, 8, 5, 1, '3'); }); } },
    /* a cat in the hatch */
    { x: 16, y: 25, w: 11, h: 10, n: 18, ms: 260, when: q => !q.night, draw(px, f) { const t = [0, 1, 1, 0, -1, -1][f % 6], look = f > 10; lay(px, p => p.stamp(1, 1, look ? ['3...3.', '33333.', '3k3k3.', '33C33.', '.w3333', '.w3333', '.33333'] : ['.3...3', '.33333', '.k33k3', '.33C33', '..3w33', '..3w33', '..3333'])); px.set(7, 7, '4').set(8, 7 + (t > 0 ? -1 : 0), '4').set(9, 6 - t, '3'); } }
  ] });

  /* ---- a stall: a striped awning, a counter full of things, somebody behind it who praises them ---- */
  const GOODS = [ /* three heaps for each of the four kinds: fruit, bread and cheese, pots, cloth and thread */
    [['...rs.rs...', '..rrsrrsr..', '.qrrqrrqrr.', 'eEeEeEeEeed', 'cdbdbdbdbdc', '.dbdbdbdbc.'], ['....xv.....', '..vxvvxv...', '.uvvuvvuvu.', 'eEeEeEeEeed', 'cdbdbdbdbdc', '.dbdbdbdbc.'], ['...ij.ih...', '..ihijihg..', '.ghihghihg.', 'eEeEeEeEeed', 'cdbdbdbdbdc', '.dbdbdbdbc.']],
    [['...Jee.....', '..Jeeet.Je.', '.Jtettt.eet', 'JeeettJeett', 'EEEEEEEEEEe', '.dcccccccb.'], ['...........', '....xXXx...', '..xXxXxxv..', '.vxxvxxxvv.', '.uvvvvvvuu.', 'EEEEEEEEEEe'], ['..e..e..e..', '.eJ.eJ.eJ..', '.Jt.Jt.Jt..', 'eEeEeEeEeed', 'cdbdbdbdbdc', '.dbdbdbdbc.']],
    [['..JttW.....', '...tW..nm..', '..JttWnnmm.', '.JxtxWOnnml', '.JtttWonmml', '..ttW..nml.'], ['....FF.....', '.o.FHFD.r..', 'oon.FD.rsq.', 'onnFHFDrrqq', 'onmFFDDrrqq', '.m..DD..qq.'], ['.wwwwwww...', 'w1w1w1w12..', '.2222222...', '.wwwwwwww..', 'w1n1n1n12..', '.22222222..']],
    [['...........', '.ssrrrrrrq.', '.Onnnnnnnm.', '.XxxvvvvvU.', '.HFFFFFFFD.', '.BAAAAAAAz.'], ['.d..d...d..', 'rsq.xXv.onm', 'rsq.xXv.onm', 'rrq.vxu.nnm', '.d..d...d..', 'EEEEEEEEEEe'], ['..rs....nn.', '.rsrs..onnm', '.qrrq..mnnm', '..qq....mm.', 'eEeEeEeEeed', 'cdbdbdbdbdc']]];
  function stripes(p, y0, y1, M, winter, wide0, wide1) { const pale = 'wX1OEU'.includes(M[3]) ? 'abcdee' : null, white = pale || '4321ww'; for (let y = y0; y <= y1; y++) { const w = lerp(wide0, wide1, (y - y0) / (y1 - y0)); for (let x = Math.ceil(22.5 - w); x <= 22.5 + w; x++) { const k = Math.floor(((x - 22.5) / w + 1) * 4.5), t = k % 2 ? white : M, i = (y === y0 ? 5 : y < y0 + 4 ? 4 : y > y1 - 2 ? 2 : 3) - (x > 36 ? 1 : 0); p.set(x, y, winter && y < y0 + 5 + hash(x >> 1, 2, 4) * 3 ? (x > 34 ? '1' : 'w') : t[clamp(i, 0, 5)]); } } return p; }
  dream('any_stall', 'rF', { sw: 46, sh: 60, lights: [[37, 25, 2.2]], sign: [16, 1], still: ['edge'], draw(px, o, M, T, n, winter) {
    /* inside: boards, a shelf, what hangs from the beam */
    lay(px, p => { p.planks(5, 13, 36, 27, { size: 5, ramp: o.night ? 'bctt' : 'kaab', seed: 3 }); p.rect(6, 25, 34, 1, o.night ? 'e' : 'c').rect(6, 26, 34, 1, 'k'); [[7, 'o'], [10, 'x'], [33, 'r'], [36, 'H']].forEach(([x, c], i) => p.rect(x, 21 + i % 2, 2, 4 - i % 2, c).set(x, 20 + i % 2, 'e').rect(x + 1, 22, 1, 3, SHADE[c] || c)); });
    lay(px, p => { [[2, 'edb'], [41, 'dcb']].forEach(([x, t]) => p.rect(x, 12, 1, 46, t[0]).rect(x + 1, 12, 1, 46, t[1]).rect(x + 2, 12, 1, 46, t[2])); });
    /* the counter and its cloth */
    lay(px, p => { for (let x = 4; x < 42; x++) { const f = Math.sin(x * 0.9 + n) + Math.sin(x * 0.37), i = f > 0.7 ? 4 : f < -0.8 ? 2 : 3, end = 56 + (x % 5 === 2 ? 1 : 0); for (let y = 42; y <= end; y++) p.set(x, y, y > end - 3 ? M[y === end ? 2 : i] : T[clamp(i - (x > 36 ? 1 : 0), 0, 5)]); } p.rect(1, 39, 44, 1, 'E').rect(1, 40, 44, 1, winter ? 'e' : 'e').rect(1, 41, 44, 1, 'c').rect(1, 42, 44, 1, 'a').shade(4, 43, 38, 2); });
    GOODS[n].forEach((g, i) => lay(px, p => p.stamp([3, 17, 31][i], 33, g))); 
    lay(px, p => stripes(p, 2, 14, M, winter, 18.5, 22)); lay(px, p => p.rect(4, 1, 38, 1, winter ? 'w' : 'e').rect(4, 2, 38, 1, 'c')); px.shade(4, 16, 37, 3);
    lay(px, p => p.rect(37, 17, 1, 4, 'I')); px.lantern(35, 21, o.night); lay(px, p => n % 2 ? p.stamp(1, 50, ['.EEEEEEE.', 'EddddddEb', 'EcccccccE'.slice(0, 8) + 'b', 'EddddddEb', 'EccccccEb', 'EddddddEb', '.bbbbbbb.']) : p.stamp(37, 49, ['..e...', '..qE..', '.eUEe.', 'eUUEee', 'eUEeed', 'eEeeed', '.eedd.'])); if (!winter) px.tuft(24, 59, 0, 0.6);
  }, parts: [
    { x: 11, y: 16, w: 24, h: 17, n: 16, ms: 240, when: q => q.use || q.inside, draw(px, f, o) { const n = kind(o); put(px, guest(20 + n * 3, { dir: 0, move: f < 9 ? 'talk' : f < 13 ? 'talk_both' : 'listen', frame: f % 6 }), 11 + [0, 0, 0, 0, 1, 1, 1, 0, 0, 0, -1, -1, -1, 0, 0, 0][f], 32, 0, 0, 23, 16); } },
    /* what hangs from the beam swings */
    { x: 7, y: 15, w: 31, h: 11, n: 10, ms: 190, draw(px, f, o, M, T) { const by = [0, 0, 1, 1, 0, 0, -1, -1, 0, 0][f], n = kind(o); [[2, 0], [25, 1]].forEach(([x, i]) => { const g = i ? -by : by; px.set(x + 1, 1, 'e').set(x + 1, 2, 'e'); lay(px, p => p.stamp(x - 1 + g, 3, [['.v.v.', 'vxvxu', 'uvuvu', '.u.u.'], ['.Je..', 'Jttt.', '.ttW.', '..W..'], ['..4..', '.3444', '.2333', '..33.'], ['.' + T[4] + T[3] + '..', T[4] + T[3] + T[3] + T[2] + '.', T[4] + T[3] + T[2] + T[2] + '.', '.' + T[2] + T[2] + '..']][n])); }); } },
    { name: 'edge', x: 0, y: 14, w: 46, h: 8, n: 10, ms: 150, draw(px, f, o, M) { const white = 'wX1OEU'.includes(M[3]) ? 'abcdee' : '4321ww'; lay(px, p => { for (let x = 1; x < 45; x++) { const k = Math.floor(((x - 22.5) / 22 + 1) * 4.5), t = k % 2 ? white : M, a = ((x - 22.5) / 22 + 1) * 4.5 - k, by = Math.sin((f / 10 - x / 23) * TAU) > 0.2 ? 1 : 0, h = 3 + Math.round(2 * Math.sin(a * Math.PI)) + by; for (let y = 0; y < h; y++) p.set(x, y, t[y === h - 1 ? 1 : by && y > 0 ? 4 : y ? 3 : 2]); } }); } }
  ] });

  const SUN = ['...............', '.......#.......', '..#....#....#..', '...#...#...#...', '.....#####.....', '....#######....', '....##...##....', '.#####.#.#####.', '....##...##....', '....#######....', '.....#####.....', '...#...#...#...', '..#....#....#..', '.......#.......', '...............'];
  /* ---- a monument: a gate of stone on steps, a golden disc that hangs in it and turns, candles at night ---- */
  dream('any_monument', '2v', { sw: 46, sh: 78, lights: [[10, 62, 1.3], [36, 62, 1.3], [23, 42, 1]], sign: [16, 58], still: ['disc'], draw(px, o, M, T, n, winter) {
    const S = down(M), cap = winter ? 'w' : M[5];
    lay(px, p => { [[1, 72, 44, 6], [4, 67, 38, 5], [7, 63, 32, 4]].forEach(([x, y, w, h], i) => { p.stones(x, y + 1, x + w - 1, y + h - 1, h - 1, 3 + i, M[4] + M[3] + M[3] + M[2] + M[1]).rect(x, y, w, 1, cap).rect(x + w - 6, y + 1, 6, h - 1, M[2]); }); });
    [7, 31].forEach((x, k) => lay(px, p => { for (let i = 0; i < 8; i++) { const c = [4, 5, 4, 3, 4, 3, 2, 1][i]; p.rect(x + i, 28, 1, 35, M[c]); } p.rect(x + 2, 32, 1, 27, M[3]).rect(x + 5, 32, 1, 27, M[1]); p.rect(x - 1, 60, 10, 3, M[3]).rect(x - 1, 60, 10, 1, M[5]).rect(x + 6, 61, 3, 2, M[1]); p.rect(x - 1, 27, 10, 4, T[3]).rect(x - 1, 27, 10, 1, T[5]).rect(x - 1, 30, 10, 1, T[1]).rect(x + 6, 28, 3, 2, T[2]); for (let i = 0; i < 4; i++) p.set(x + i * 2, 28, T[5]).set(x + i * 2 + 1, 29, T[1]); p.rect(x, 58, 8, 1, T[3]).rect(x + 5, 58, 3, 1, T[2]); }));
    lay(px, p => {
      p.stones(3, 17, 42, 26, 5, 6, M[4] + M[3] + M[3] + M[2] + M[1]).rect(3, 16, 40, 1, cap).rect(3, 26, 40, 1, M[1]).rect(37, 17, 6, 10, M[2]);
      for (let x = 5; x < 41; x++) { const a = [Math.abs(x % 6 - 3), Math.round(1.5 + 1.5 * Math.sin(x * 0.8)), x % 4 < 2 ? 1 : 2, x % 6 < 3 ? 0 : 3][n]; p.set(x, 20 + a, T[x < 30 ? 4 : 3]).set(x, 21 + a, T[x < 30 ? 2 : 1]); }
      p.stones(8, 10, 37, 15, 6, 9, M[4] + M[3] + M[3] + M[2] + M[1]).rect(8, 9, 30, 1, cap).rect(33, 10, 5, 6, M[2]); p.stones(14, 5, 31, 8, 4, 9, M[4] + M[3] + M[3] + M[2] + M[1]).rect(14, 4, 18, 1, cap).rect(28, 5, 4, 4, M[2]);
    });
    lay(px, p => p.disc(22.5, 2.4, 2.4, T[3]).set(21, 1, T[5]).set(22, 1, T[5]).set(21, 2, T[4]).set(24, 4, T[1])); for (let x = 7; x < 39; x++) px.shadeAt(x, 31).shadeAt(x, 32); px.rect(22, 27, 1, 6, 'd').rect(23, 27, 1, 6, 'b');
    /* what grows and lies at its foot */
    if (!winter) { const h = B.rows(['.T.', 'TxT', '.T.']).map(r => r.replace(/T/g, T[4])); px.posy(4, 77, h, [[-2, 5], [2, 6]], 0).posy(41, 77, h, [[-2, 6], [2, 5]], 0); if (n === 2) lay(px, p => p.leaves([[33, 60, 2.6, 2.2, 0], [36, 55, 2, 2.4, 0], [33, 50, 1.8, 2.2, 0.04]], 5, o.season === 2 ? 'VWtuv' : 'fghij')); }
    [[10, 63], [35, 63]].forEach(([x, y]) => { lay(px, p => p.rect(x - 1, y - 3, 3, 3, 'E').rect(x + 1, y - 3, 1, 3, 'e').rect(x + 3, y - 2, 2, 2, 'e').rect(x + 3, y - 2, 1, 2, 'E')); px.set(x, y - 4, 'k').set(x + 3, y - 3, 'k'); });
  }, parts: [
    { name: 'disc', x: 12, y: 32, w: 22, h: 22, n: 16, ms: 140, draw(px, f, o, M, T) {
      const a = f / 16 * TAU, c = Math.cos(a), w = Math.max(0.12, Math.abs(c)), n = kind(o), back = c < 0; lay(px, p => {
        p.rect(10, 0, 2, 3, 'd').rect(11, 0, 1, 3, 'b'); each(p, 1, 2, 20, 20, (x, y) => { const u = (x - 10.5) / w, v = y - 11, d = Math.hypot(u, v), l = -(x - 10.5) * 0.06 * (back ? -1 : 1) - v * 0.09 + c * 0.35; if (d > 8.6 && !(Math.abs(x - 10.5) < 1 && Math.abs(v) < 8.7)) return null; const q = Math.atan2(v, u * (back ? -1 : 1)) / TAU;
          const mark = n === 0 ? (SUN[Math.round(v) + 7] || '')[Math.round(u) + 7] === '#' : n === 1 ? Math.abs(((d / 2.4 - q + 9) % 1) - 0.5) < 0.24 && d < 6.4 : n === 2 ? d > 3.4 && d < 4.8 || d < 1.5 : d < 6.4 && Math.abs(Math.cos(q * TAU * 2.5)) * 6.4 > d && d > 1.6; const i = l > 0.45 ? 5 : l > 0 ? 4 : l > -0.5 ? 3 : 2; return mark ? T[clamp(i - 2, 0, 5)] : d > 7.4 ? T[clamp(i + 1, 0, 5)] : T[i]; }); });
      if (Math.abs(c) > 0.96) px.star(7, 6, f === 0 ? 2 : 1); } },
    { x: 7, y: 53, w: 32, h: 9, n: 8, ms: 130, when: 'night', draw(px, f) { [[3, 6], [6, 7], [28, 6], [31, 7]].forEach(([x, y], i) => { const k = (f + i * 3) % 8; px.set(x, y, 'x').set(x, y - 1, 'X').set(x, y - 2, k < 5 ? 'v' : '.'); if (k === 2 || k === 3) px.set(x + (k === 2 ? 1 : -1), y - 1, 'v'); }); } },
    /* a sparrow hops over the steps */
    { x: 6, y: 66, w: 34, h: 9, n: 22, ms: 170, when: q => !q.night, draw(px, f) { const x = [20, 20, 20, 17, 17, 14, 14, 14, 14, 11, 11, 11, 11, 11, 14, 14, 17, 17, 20, 20, 20, 20][f], hop = [3, 5, 9, 14, 16, 18].includes(f), down = f === 1 || f === 7 || f === 11 || f === 12 || f === 20; lay(px, p => p.stamp(x, hop ? 1 : 3, down ? ['......', '..dcc.', 'kdeccb', 'v.1..b'] : ['.cc...', 'vkdcc.', '.1eccb', '..a.a.'])); } }
  ] });

  /* ---- a garden: a gate under an arch of flowers, a fence, a fountain at the end of the path ---- */
  dream('any_garden', 'wC', { sw: 46, sh: 64, lights: [[23, 17, 1.9]], sign: [0, 47], still: ['jets', 'nodding'], draw(px, o, M, T, n, winter) {
    const leaf = winter ? 'abbcc' : o.season === 2 ? 'fghiv' : 'fghij';
    lay(px, p => { p.leaves([[5, 33, 6, 6, 0], [14, 30, 6, 6, 0.02], [23, 29, 6, 5, 0], [32, 30, 6, 6, -0.02], [41, 33, 5, 6, -0.08]], 9, winter ? 'fgg12' : leaf); p.rect(2, 36, 42, 8, winter ? 'g' : 'g').rect(2, 38, 42, 4, 'f'); if (winter) p.snow(2); });
    /* grass, and the path that comes toward us */
    each(px, 2, 40, 43, 62, (x, y) => { const w = 5 + (y - 40) * 0.24, a = Math.abs(x - 22.5); return a < w ? (a > w - 1.2 ? 'T' : winter ? (noise(x / 4, y / 3, 3) > 0.5 ? '1' : 'w') : noise(x / 4, y / 2.4, 3) > 0.62 ? 'P' : noise(x / 3, y / 2, 5) < 0.2 ? 'R' : 'Q') : winter ? (noise(x / 5, y / 3, 2) > 0.7 ? 'O' : 'w') : noise(x / 4, y / 3, 7) > 0.55 ? 'L' : 'G'; });
    /* the fountain */
    lay(px, p => { p.rect(20, 36, 6, 8, '3').rect(20, 36, 2, 8, '1').rect(24, 36, 2, 8, '4').rect(17, 43, 12, 3, '2').rect(17, 43, 12, 1, '1').rect(17, 45, 12, 1, '4'); each(p, 14, 31, 31, 39, (x, y) => { const s = (x - 22.5) / 8.4; return Math.abs(s) <= 1 && y >= 32 && y < 34 + 4 * Math.sqrt(1 - s * s) ? (s < -0.4 ? '2' : s < 0.4 ? '3' : '4') : null; }); p.rect(15, 32, 16, 1, winter ? 'w' : 'n').rect(14, 31, 18, 1, '1').rect(22, 28, 2, 4, '3').rect(22, 28, 1, 4, '1'); if (winter) p.rect(15, 31, 16, 1, 'w').rect(16, 30, 5, 1, 'w').rect(19, 33, 1, 3, 'O').rect(25, 33, 1, 4, 'O'); });
    /* the arch */
    [11, 32].forEach((x, i) => lay(px, p => { p.rect(x, 16, 3, 46, M[3]).rect(x, 16, 1, 46, M[5]).rect(x + 2, 16, 1, 46, M[1]); for (let y = 22; y < 60; y += 6) p.rect(x, y, 3, 1, M[2]); }));
    if (winter) { lay(px, p => { for (let i = 0; i <= 60; i++) { const a = Math.PI * i / 60, c = Math.cos(a), d = Math.sin(a); for (let r = 9; r < 12; r++) p.set(23 - c * r, 17 - d * r, r > 10 ? (i < 30 ? M[5] : M[4]) : r > 9 ? M[3] : M[1]); } }); lay(px, p => { [[10, 30, 9, 22], [9, 22, 12, 14], [12, 14, 17, 7], [17, 7, 25, 4], [25, 4, 32, 9], [32, 9, 36, 17], [36, 17, 35, 27], [9, 22, 6, 18], [14, 10, 11, 6], [20, 5, 19, 2], [30, 7, 34, 4], [36, 17, 40, 15], [35, 25, 39, 28], [10, 28, 7, 31]].forEach((q, i) => p.line(q[0], q[1], q[2], q[3], i < 7 ? 'c' : 'b')); each(p, 3, 1, 42, 26, (x, y) => p.get(x, y) !== '.' && p.get(x, y - 1) === '.' && hash(x, y, 3) < 0.7 ? 'w' : null); }); }
    else lay(px, p => {
      const blobs = []; for (let i = 0; i <= 8; i++) { const a = Math.PI * i / 8, x = 23 - Math.cos(a) * 11.4, y = 18 - Math.sin(a) * 12.4; blobs.push([x, y, 4.4, 3.8, i < 4 ? 0.06 : -0.04]); } blobs.push([10, 25, 3.4, 4, 0], [36, 26, 3.4, 4.4, -0.06], [11, 33, 2.4, 4, 0], [35, 35, 2.4, 3.6, -0.06]); p.leaves(blobs.sort((a, b) => b[4] - a[4]).reverse(), 4, leaf); { const many = o.season === 2 ? 9 : 17; for (let i = 0; i < many; i++) { const a = Math.PI * (i + 0.5) / many, r = 11 + hash(i, 1, 6 + n) * 4.6 - 1.6, x = Math.round(23 - Math.cos(a) * r), y = Math.round(18 - Math.sin(a) * r), k = x < 23 ? 4 : 3; p.set(x, y, T[k]).set(x + 1, y, T[k]).set(x, y + 1, T[k]).set(x + 1, y + 1, T[2]).set(x, y - 1, T[5]).set(x - 1, y, T[k]); } [[9, 24], [12, 30], [36, 24], [34, 31], [10, 36], [37, 37]].forEach(([x, y]) => p.set(x, y, T[4]).set(x + 1, y, T[3]).set(x, y + 1, T[3]).set(x, y - 1, T[5])); }
    });
    lay(px, p => p.rect(23, 9, 1, 4, 'I')); px.lantern(21, 12, o.night);
    /* the fence, a gate in the middle */
    const pickets = (x0, x1) => lay(px, p => { p.rect(x0, 49, x1 - x0 + 1, 2, M[3]).rect(x0, 49, x1 - x0 + 1, 1, winter ? 'w' : M[4]).rect(x0, 57, x1 - x0 + 1, 2, M[3]).rect(x0, 58, x1 - x0 + 1, 1, M[1]); for (let x = x0; x + 1 <= x1; x += 4) { p.rect(x, 45, 3, 17, M[3]).rect(x, 46, 1, 16, M[4]).rect(x + 2, 46, 1, 16, M[2]).set(x, 45, '.').set(x + 2, 45, '.').set(x + 1, 44, winter ? 'w' : M[5]).set(x + 1, 45, winter ? 'w' : M[4]); } }); pickets(1, 10); pickets(35, 44); garden_gate(px, 14, 46, 0, M);
  }, parts: [
    { x: 14, y: 46, w: 18, h: 16, n: 4, when: 'door', draw(px, f, o, M) { if (f) garden_gate(px, 0, 0, f, M, true); } },
    { name: 'jets', x: 12, y: 19, w: 22, h: 16, n: 8, ms: 100, when: q => q.season !== 3, draw(px, f) { for (let k = 0; k < 4; k++) { const w = [-8, -4, 4, 8][k]; for (let i = 0; i < 12; i++) { const t = i / 11, x = 10.5 + w * t, y = 8 - 18 * t * (1 - t) + t * 4; if ((i + f + k * 2) % 4 !== 3) px.set(x, y, t < 0.3 ? 'w' : (i + f) % 3 ? 'O' : 'o'); } } px.rect(3 + f % 3, 13, 2, 1, 'O').rect(15 - f % 3, 13, 2, 1, 'O'); } },
    /* the flowers behind the fence nod */
    { name: 'nodding', x: 0, y: 26, w: 46, h: 22, n: 10, ms: 210, when: q => q.season !== 3, draw(px, f, o, M, T) { const g = [0, 0.4, 0.8, 1, 1, 0.7, 0.3, 0, -0.3, -0.2][f]; [[3, 12, 0], [8, 9, 1], [38, 9, 1], [43, 13, 0]].forEach(([x, h, k], i) => { const by = Math.round(g * (i % 2 ? 1.2 : 1.8)); for (let j = 0; j < h; j++) px.set(x + Math.round(by * j / h), 20 - j, j % 5 === 3 ? 'i' : 'h'); px.set(x + 1, 16, 'i').set(x - 1, 14, 'i'); const c = k ? ['..' + T[4] + '..', '.' + T[5] + T[4] + T[3] + '.', '.' + T[4] + T[3] + T[2] + '.', '..' + T[2] + '..'] : ['.' + T[5] + T[4] + '.', T[4] + 'xv' + T[3], T[4] + 'vu' + T[3], '.' + T[3] + T[2] + '.']; lay(px, p => p.stamp(x + by - 2, 20 - h - 2, c)); }); } },
    { x: 4, y: 18, w: 38, h: 30, n: 28, ms: 120, when: q => !q.night && q.season !== 3, draw(px, f, o, M, T) { for (let k = 0; k < 2; k++) { const a = (f / 28 + k * 0.45) * TAU, x = Math.round(18 + 15 * Math.sin(a + k)), y = Math.round(16 + 10 * Math.sin(a * 2 + k * 2)), c = k ? 'x' : 'o'; if ((f + k) % 2) px.set(x, y, c).set(x, y + 1, 'k').set(x + 1, y, c); else px.rect(x - 1, y - 1, 1, 2, c).rect(x + 1, y - 1, 1, 2, c).set(x, y + 1, 'k'); } } }
  ] });
  /* Two leaves of a low gate, 18 wide; open 0 to 3, they swing away from us. */
  function garden_gate(px, x, y, open, M, clear) {
    const w = [9, 6, 3, 2][open]; if (clear) for (let j = 0; j < 16; j++) for (let i = 0; i < 18; i++) px.set(x + i, y + j, noise((x + i) / 4, (y + j) / 2.4, 3) > 0.62 ? 'P' : 'Q'); lay(px, p => { [x, x + 18 - w].forEach((u, k) => { for (let i = 0; i < w; i++) { const e = i % 3, h = Math.round(Math.sin((k ? w - i - 0.5 : i + 0.5) / w * 1.5) * 3); if (e < 2) p.rect(u + i, y + 3 - h, 1, 12 + h, M[e ? 2 : open ? 3 : 4]); } p.rect(u, y + 5, w, 1, M[3]).rect(u, y + 11, w, 2, M[3]).rect(u, y + 12, w, 1, M[1]); }); if (!open) p.rect(x + 8, y + 7, 2, 2, 'v').set(x + 8, y + 7, 'X'); }); return px;
  }

  /* ---- a machine: a cabinet with rivets, a round window behind which it works, wheels that take hold of each other, a flask, a needle, lamps ---- */
  dream('any_machine', 'Fv', { sw: 46, sh: 72, smoke: [10, 6], lights: [[15, 50, 2], [28, 20, 1.2]], sign: [2, 26], still: ['wheels', 'window', 'needle'], draw(px, o, M, T, n, winter) {
    const tube = 'eJJttWVa', iron = '21133445I';
    /* the pipe behind, the chimney */
    lay(px, p => { for (let i = 0; i < 9; i++) p.rect(6 + i, 9, 1, 25, iron[i]); [15, 24].forEach(y => { for (let i = 0; i < 11; i++) p.rect(5 + i, y, 1, 2, iron[Math.floor(i * 9 / 11)]); }); for (let i = 0; i < 13; i++) p.rect(4 + i, 6, 1, 3, T[[4, 5, 5, 4, 4, 3, 3, 3, 3, 2, 2, 1, 1][i]]); p.rect(6, 5, 9, 1, 'k').rect(4, 6, 13, 1, winter ? 'w' : T[5]); });
    lay(px, p => { for (let i = 0; i < 4; i++) { p.rect(19, 13 + i, 21 - i, 1, tube[i * 2]); p.rect(39 - i, 13 + i, 1, 27, tube[7 - i * 2]); } p.rect(17, 12, 2, 6, 'x').rect(18, 12, 1, 6, 'v').rect(35, 26, 6, 1, 'x').rect(35, 27, 6, 1, 'v'); if (winter) p.rect(21, 13, 16, 1, 'w'); });
    /* the body */
    lay(px, p => {
      p.rect(3, 34, 28, 32, M[3]).rect(5, 32, 24, 2, M[4]).rect(5, 31, 24, 1, winter ? 'w' : M[5]).rect(3, 34, 1, 31, M[5]).rect(4, 34, 1, 31, M[4]).rect(29, 34, 2, 32, M[1]).rect(28, 34, 1, 31, M[2]).rect(3, 64, 28, 2, M[1]).rect(5, 41, 24, 1, M[2]).rect(5, 42, 24, 1, M[4]);
      for (let x = 6; x < 29; x += 4) p.set(x, 35, M[5]).set(x + 1, 36, M[1]).set(x, 62, M[5]).set(x + 1, 63, M[1]); [45, 49, 53, 57].forEach(y => p.set(5, y, M[5]).set(6, y + 1, M[2]).set(27, y, M[4]).set(28, y + 1, M[1]));
      each(p, 6, 43, 25, 62, (x, y) => { const u = x - 15.5, v = y - 52.5, d = Math.hypot(u, v), l = (-u * 0.6 - v * 0.8) / (d || 1); return d > 8.6 ? null : d > 6.5 ? T[l > 0.5 ? 5 : l > 0 ? 4 : l > -0.6 ? 3 : 2] : 'k'; }); [[8, 45], [22, 45], [8, 59], [22, 59]].forEach(q => p.set(q[0] + 1, q[1] + 1, '1'));
    });
    lay(px, p => p.rect(5, 66, 6, 5, '4').rect(5, 66, 6, 1, '2').rect(9, 67, 2, 4, '5').rect(23, 66, 6, 5, '4').rect(23, 66, 6, 1, '2').rect(27, 67, 2, 4, '5').rect(3, 70, 10, 1, '5').rect(21, 70, 10, 1, '5'));
    /* a gauge, a flask on top, a lever */
    lay(px, p => p.disc(10, 38, 3.4, 'v').disc(9.8, 37.8, 2.5, 'w').set(8, 36, 'x').set(9, 35, 'X')); lay(px, p => { p.rect(18, 36, 9, 4, 'I').rect(18, 36, 9, 1, 'k').set(20, 38, 'q').set(22, 38, 'T').set(24, 38, 'g'); });
    lay(px, p => { p.rect(20, 30, 8, 2, '3').rect(20, 30, 8, 1, '1').rect(26, 30, 2, 2, '5'); each(p, 18, 17, 30, 30, (x, y) => { const d = Math.hypot((x - 24) / 5.6, (y - 25) / 5.2); return y < 19 ? (Math.abs(x - 24) < 1.6 ? 'O' : null) : d <= 1 ? (y > 23 ? T[x < 22 ? 4 : x > 26 ? 2 : 3] : x < 21 ? 'w' : 'O') : null; }); p.rect(22, 16, 4, 2, 'c').rect(22, 16, 4, 1, 'e').set(21, 23, 'w').set(20, 24, 'w'); });
    lay(px, p => p.rect(36, 61, 6, 10, '4').rect(36, 61, 1, 10, '2').rect(41, 61, 1, 10, 'I').rect(34, 70, 10, 1, '5').rect(34, 69, 10, 1, '3')); if (!winter) px.tuft(17, 71, 0, 0.6);
  }, parts: [
    /* what goes on behind the glass: a fire, something green that bubbles, lightning, a wheel of colors */
    { name: 'window', x: 9, y: 46, w: 14, h: 14, n: 8, ms: 120, draw(px, f, o, M, T) { const n = kind(o), q = new G.Px(14, 14); if (n === 0) q.rect(0, 0, 14, 14, 'a').fire(1, 12, 12, 11, f, 8, 3); else if (n === 1) { q.rect(0, 0, 14, 14, 'f').rect(0, 5, 14, 9, 'h').rect(0, 5, 14, 1, 'i'); for (let i = 0; i < 6; i++) { const t = (f / 8 + i * 0.37) % 1; q.set(2 + i * 2 + Math.round(Math.sin(t * 6)), 12 - Math.round(t * 8), 'j'); if (i % 2) q.set(3 + i * 2, 12 - Math.round(t * 8), 'i'); } } else if (n === 2) { q.rect(0, 0, 14, 14, 'y'); let x = 7, y = 0; for (let i = 0; i < 6; i++) { const u = 7 + Math.round((hash(i, f, 5) - 0.5) * 9), v = y + 2 + i % 2; q.line(x, y, u, v, f % 3 ? 'B' : 'w').line(x + 1, y, u + 1, v, 'A'); x = u; y = v; } } else each(q, 0, 0, 13, 13, (x, y) => 'rvjoAC'[Math.floor(((Math.atan2(y - 6.5, x - 6.5) / TAU + 1 + f / 8) % 1) * 6)]); for (let y = 0; y < 14; y++) for (let x = 0; x < 14; x++) if (Math.hypot(x - 6.5, y - 6.5) < 6.4) px.set(x, y, q.get(x, y)); px.set(3, 3, 'w').set(4, 2, 'w').set(3, 4, 'O'); } },
    { name: 'wheels', x: 24, y: 33, w: 22, h: 32, n: 8, ms: 95, fast: true, draw(px, f, o, M, T) { const t = T[5] + T[4] + T[3] + T[2] + T[1]; lay(px, p => p.cog(14, 21, 7.6, f / 8 / 10, { teeth: 10, tones: t })); lay(px, p => p.cog(8, 9, 4.6, -f / 8 / 6 + 0.06, { teeth: 6, tones: '12345' })); } },
    { name: 'needle', x: 6, y: 34, w: 8, h: 8, n: 12, ms: 190, draw(px, f) { const k = [0, 1, 2, 1, 1, 0, 1, 2, 2, 1, 0, 0][f]; px.line(4, 4, [3, 4, 5][k], [2, 2, 3][k], 'k').set(4, 4, 'q'); } },
    /* three lamps, one after the other */
    { x: 19, y: 37, w: 8, h: 3, n: 6, ms: 320, draw(px, f) { [['s', 'r'], ['X', 'x'], ['j', 'i']].forEach((c, i) => { if (f % 3 === i || f === 5) px.set(1 + i * 2, 1, c[0]).set(1 + i * 2, 0, c[1]); }); } },
    { x: 19, y: 6, w: 12, h: 22, n: 10, ms: 160, draw(px, f, o, M, T) { px.set(3 + f % 3, 21 - f % 4, T[5]).set(6 - f % 2, 20 - (f + 2) % 4, T[5]); if (f < 7) cloud(px, 5 + (f >> 2), 9 - f, f < 2 ? 1 : f < 5 ? 1.8 : 1); } },
    { x: 26, y: 22, w: 20, h: 14, n: 20, ms: 110, when: 'use', draw(px, f) { if (f < 9) for (let i = 0; i < 3; i++) { const t = f / 9 - i * 0.14; if (t > 0) cloud(px, 11 + t * 6, 9 - t * 7, 0.8 + t * 2); } } }
  ] });

  /* ---- a pool: water out of a fish of stone, tiles around it, something that floats ---- */
  dream('any_pool', 'nx', { sw: 46, sh: 54, lights: [[23, 36, 2]], sign: [28, 13], still: ['water', 'falls'], draw(px, o, M, T, n, winter) {
    const cx = 22.5, cy = 37;
    /* the wall behind, with a band of tiles */
    lay(px, p => { const top = x => 8 + Math.round(Math.pow(Math.abs(x - cx) / 16, 2) * 9) + (Math.abs(x - cx) > 12 ? 2 : 0); for (let x = 6; x < 40; x++) for (let y = top(x); y < 34; y++) p.set(x, y, y === top(x) ? (winter ? 'w' : M[5]) : y === top(x) + 1 ? M[4] : x > 35 ? M[1] : x < 8 ? M[4] : (y - 10) % 5 === 0 ? M[2] : (x + (Math.floor((y - 10) / 5) % 2) * 4) % 8 === 0 ? M[2] : M[3]); for (let x = 7; x < 39; x++) for (let y = 0; y < 5; y++) { const k = Math.floor(x / 4) + (y > 2 ? 1 : 0), e = y === 0 || y === 4; p.set(x, 24 + y, e ? T[2] : (Math.abs(x % 6 - 3) + Math.abs(y - 2)) < 2 ? T[5] : (Math.abs(x % 6 - 3) + Math.abs(y - 2)) < 3 ? T[3] : 'w'); } });
    lay(px, p => p.stamp(16, 11, ['...12222....', '..1222233..5', '.12k2223344.', '1222223234.5', '2k22223344..', '.3322334...5', '...3344.....'])); if (winter) px.rect(20, 10, 4, 1, 'w');
    /* the basin: its rim of stone, the inside */
    lay(px, p => { each(p, 0, 24, 45, 53, (x, y) => { const u = (x - cx) / 21.4, v = (y - cy) / 11.6, d = u * u + v * v, w = (y - cy - 4) / 11.6, wall = y > cy && u * u + w * w <= 1; if (d <= 1) { const i = Math.hypot((x - cx) / 17.4, (y - cy) / 8.6); if (i <= 1) return 'l'; const l = -u * 0.5 - v * 0.8, a = Math.floor((Math.atan2(v, u) / TAU + 1) * 22); return a % 2 && i > 1.02 ? (l > 0 ? M[5] : M[4]) : l > 0.1 ? M[4] : M[3]; } return wall ? (((x + 60) % 7) === 0 ? M[1] : y > cy + 12 ? M[1] : u < -0.4 ? M[3] : u < 0.4 ? M[2] : M[1]) : null; }); if (winter) each(p, 0, 26, 45, 50, (x, y) => { const i = Math.hypot((x - cx) / 17.4, (y - cy) / 8.6), u = (x - cx) / 21.4, v = (y - cy) / 11.6; return i > 1.04 && u * u + v * v < 0.94 && noise(x / 4, y / 3, 6) > 0.3 ? 'w' : null; }); });
    if (winter) each(px, 4, 28, 41, 46, (x, y) => { const i = Math.hypot((x - cx) / 17.4, (y - cy) / 8.6); return i > 1 ? null : i > 0.9 ? 'n' : (x + y * 2) % 17 === 0 ? 'w' : noise(x / 6, y / 3, 4) > 0.6 ? 'w' : noise(x / 6, y / 3, 4) > 0.42 ? 'O' : 'o'; });
    /* a towel, a pot, a pair of slippers */
    if (n % 2 === 0) lay(px, p => p.rect(33, 44, 8, 8, T[3]).rect(33, 44, 1, 8, T[5]).rect(40, 45, 1, 7, T[1]).rect(33, 47, 8, 1, 'w').rect(33, 49, 8, 1, 'w')); else lay(px, p => { p.stamp(35, 45, ['.JttW.', 'JJttWW', '.JttW.', '.JttW.', '..tW..']); if (!winter) p.leaves([[38, 40, 4, 3.4, 0], [35, 42, 2.4, 2, 0.04]], 5).set(36, 38, T[4]).set(40, 41, T[4]).set(38, 40, T[5]); });
    if (!winter) px.tuft(4, 53, 0, 0.6);
  }, parts: [
    { name: 'water', x: 4, y: 28, w: 38, h: 19, n: 10, ms: 150, when: q => q.season !== 3, draw(px, f, o) { px.water(0, 0, 38, 19, f, 10, { tones: o.night ? 'klmno' : 'lmnoO', deep: 3, seed: 3, inside: (x, y) => Math.hypot((x - 18.5) / 17.4, (y - 9) / 8.6) <= 1 }); for (let k = 0; k < 2; k++) { const t = (f / 10 + k / 2) % 1, r = 1 + t * 6; if (t < 0.85) for (let a = 0; a < 24; a++) { const x = 13 + r * Math.cos(a / 24 * TAU) * 1.4, y = 6.5 + r * 0.55 * Math.sin(a / 24 * TAU); if (Math.hypot((x - 18.5) / 16, (y - 9) / 7.6) < 1 && a % 5 !== 4 && y > 4) px.set(x, y, t < 0.4 ? 'w' : 'O'); } } } },
    { name: 'falls', x: 14, y: 14, w: 8, h: 23, n: 6, ms: 90, when: q => q.season !== 3, draw(px, f) { px.set(3, 1, 'O').set(2, 2, 'w'); px.falling(1, 3, 18, 3, f, 6); px.set(0, 19 - f % 2, 'w').set(5, 18 + f % 2, 'w').set(1, 20, 'O').set(4, 20, 'w').set(2, 19, 'w').set(3, 20, 'O'); } },
    /* what floats: a duck, a little boat, a ball, a lily with a frog */
    { x: 12, y: 27, w: 28, h: 17, n: 24, ms: 210, when: q => q.season !== 3, draw(px, f, o, M, T) {
      const n = kind(o), a = f / 24 * TAU, x = Math.round(13 + 6 * Math.sin(a)), y = Math.round(9 + 2 * Math.cos(a)), right = Math.cos(a) > 0; if (n === 3) { lay(px, p => p.oval(17, 12, 5, 1.8, 'h').rect(13, 11, 6, 1, 'i').stamp(15, 8, f % 12 > 9 ? ['.w.w.', 'ikiki', 'iiiii', '.jjj.'] : ['.....', 'ikiki', 'iiiih', '.hhh.'])); return; }
      const q = new G.Px(13, 9).stamp(1, 1, n === 0 ? ['..xx.......', 'uxkxx...x..', '.uxxxxxxx..', '..xxxvvxx..', '..vxxvvxv..', '...vvvvv...'] : n === 1 ? ['.....c.....', '....wc.....', '...wwc'.padEnd(11, '.'), '..wwwc1....', 'eeeeeeeeee.', '.cccccccc..'] : ['...rwwx....', '..rrwwxx...', '..rrwwxx...', '..rrwwxx...', '..qrwwxv...', '...q11v....']); px.blit((right && n < 2 ? q.flip() : q).contour(), x - 6, y - 7); for (let i = 0; i < 9; i++) if ((i + f) % 4) px.set(x - 4 + i, y, i % 3 ? 'O' : 'w'); } }
  ] });
})();
