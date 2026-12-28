/* Garden of Two — buildings, part 4: the electric and modern ages (train, power house, car, airplane, wire pole, movie theater, hospital, solar panel, wind turbine, rocket), and ten all-purpose designs for the places people think up themselves.
   The rules are in design/ART.md and design/MOVING.md, the brushes in js/60-brush.js, more tools in js/65-builds-3.js (G._.town). */
(function () {
  'use strict';
  const hash = G.hash, lay = G._.lay, B = G._.brush, { TAU, clamp, lerp, noise, SHADE, LIT, RAMP } = B, { each, clad, whole, kind, build, round, stonework, smooth, cone, gable, cloud, tube, melt, guest, put, flying, today } = G._.town;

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
    { x: -4, y: 34, w: 34, h: 22, n: 24, ms: 110, draw(px, f, o) { const d = o.state === 1 ? ROLL[f] : 0; for (let i = 0; i < 4; i++) { const t = f / 10 - i * 0.14; if (t > 0 && t < 1) cloud(px, 27 - d - t * 11, 15 - t * 3 + i % 2, 1 + 2.6 * Math.sin(t * Math.PI)); } } },
    { x: 34, y: 0, w: 28, h: 22, n: 34, ms: 115, draw(px, f) { if (f < 20 || f > 30) return; for (let i = 0; i < 4; i++) { const t = (f - 20) / 10 - i * 0.12; if (t > 0 && t < 1) cloud(px, 15 + t * 6, 16 - t * 13, 0.9 + 2.4 * t); } } }
  ] });

  /* ---- car: small and round, chrome in front and behind; the driver looks out while it is on its way, and a cat sleeps on the warm hood while it is not. It looks to the left, six paints (G._.carPaint) ---- */
  const CAR = [['paint', 'suitcases'], ['open'], ['white'], ['wood']];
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
      p.disc(3, 16, 1.8, '3').rect(2, 15, 2, 3, night || far ? 'X' : 'x').set(2, 15, 'w').rect(42, 15, 2, 3, night || far ? 's' : 'q').set(42, 15, 's').rect(1, 18, 3, 1, '2');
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
      p.disc(22, 24, 4, wood[1]).disc(21.8, 23.8, 3.8, wood[0]).disc(22, 24, 2.8, o.night ? 'x' : 'm').rect(22, 21, 1, 7, wood[2]).rect(19, 24, 7, 1, wood[2]).set(20, 22, o.night ? 'w' : 'O').set(21, 22, o.night ? 'X' : 'o');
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
  dream('any_garden', 'wC', { sw: 46, sh: 64, lights: [[23, 17, 1.9]], sign: [31, 34], still: ['jets', 'nodding'], draw(px, o, M, T, n, winter) {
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
    { name: 'window', x: 9, y: 46, w: 14, h: 14, n: 8, ms: 120, draw(px, f, o, M, T) { const n = kind(o), q = new G.Px(14, 14); if (n === 0) q.rect(0, 0, 14, 14, 'a').fire(1, 12, 12, 11, f, 8, 3); else if (n === 1) { q.rect(0, 0, 14, 14, 'f').rect(0, 5, 14, 9, 'h').rect(0, 5, 14, 1, 'i'); for (let i = 0; i < 6; i++) { const t = (f / 8 + i * 0.37) % 1; q.set(2 + i * 2 + Math.round(Math.sin(t * 6)), 12 - Math.round(t * 8), 'j'); if (i % 2) q.set(3 + i * 2, 12 - Math.round(t * 8), 'i'); } } else if (n === 2) { q.rect(0, 0, 14, 14, 'y'); let x = 7, y = 0; for (let i = 0; i < 6; i++) { const u = 7 + Math.round((hash(i, f, 5) - 0.5) * 9), v = y + 2 + i % 2; q.line(x, y, u, v, f % 3 ? 'B' : 'w').line(x + 1, y, u + 1, v, 'A'); x = u; y = v; } } else each(q, 0, 0, 13, 13, (x, y) => 'rvjoAC'[Math.floor(((Math.atan2(y - 6.5, x - 6.5) / TAU + 1 + f / 48) % 1) * 6)]); for (let y = 0; y < 14; y++) for (let x = 0; x < 14; x++) if (Math.hypot(x - 6.5, y - 6.5) < 6.4) px.set(x, y, q.get(x, y)); px.set(3, 3, 'w').set(4, 2, 'w').set(3, 4, 'O'); } },
    { name: 'wheels', x: 24, y: 33, w: 22, h: 32, n: 8, ms: 95, fast: true, draw(px, f, o, M, T) { const t = T[5] + T[4] + T[3] + T[2] + T[1]; lay(px, p => p.cog(14, 21, 7.6, f / 8 / 10, { teeth: 10, tones: t })); lay(px, p => p.cog(8, 9, 4.6, -f / 8 / 6 + 0.06, { teeth: 6, tones: '12345' })); } },
    { name: 'needle', x: 6, y: 34, w: 8, h: 8, n: 12, ms: 190, draw(px, f) { const k = [0, 1, 2, 1, 1, 0, 1, 2, 2, 1, 0, 0][f]; px.line(4, 4, [3, 4, 5][k], [2, 2, 3][k], 'k').set(4, 4, 'q'); } },
    /* three lamps, one after the other */
    { x: 19, y: 37, w: 8, h: 3, n: 6, ms: 320, draw(px, f) { [['s', 'r'], ['X', 'x'], ['j', 'i']].forEach((c, i) => { if (f % 3 === i || f === 5) px.set(1 + i * 2, 1, c[0]).set(1 + i * 2, 0, c[1]); }); } },
    { x: 19, y: 6, w: 12, h: 22, n: 10, ms: 160, draw(px, f, o, M, T) { px.set(3 + f % 3, 21 - f % 4, T[5]).set(6 - f % 2, 20 - (f + 2) % 4, T[5]); if (f < 7) cloud(px, 5 + (f >> 2), 9 - f, f < 2 ? 1 : f < 5 ? 1.8 : 1); } },
    { x: 26, y: 22, w: 20, h: 14, n: 20, ms: 110, when: 'use', draw(px, f) { if (f < 9) for (let i = 0; i < 3; i++) { const t = f / 9 - i * 0.14; if (t > 0) cloud(px, 11 + t * 6, 9 - t * 7, 0.8 + t * 2); } } }
  ] });

  /* ---- a pool: water out of a fish of stone, tiles around it, something that floats ---- */
  dream('any_pool', 'nx', { sw: 46, sh: 54, lights: [[23, 36, 2]], sign: [2, 3], still: ['water', 'falls'], draw(px, o, M, T, n, winter) {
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
(function () {
  'use strict';

  /* ---- color ----
     Every palette letter with its neighbors: deep shade, shade, itself, light, sparkle. A painted sprite is drawn with the
     placeholders in MAIN (first letter of o.paint) and TRIM (second letter), and recolor() puts the real colors in at the end. */
  var MAIN = 'GNMLP', TRIM = 'QVTUW', TONES = {
    k: 'kK543', K: 'kkKyz', 5: 'kK543', 4: 'K5432', 3: '54321', 2: '4321w', 1: '321ww', w: '21www',
    a: 'kKabc', b: 'kabcd', c: 'abcde', d: 'bcdeE', e: 'bdeEw', E: 'deEww',
    f: 'kKfgh', g: 'kfghi', h: 'fghij', i: 'ghijX', j: 'hijXw',
    l: 'kKlmn', m: 'Klmno', n: 'lmnoO', o: 'mnoOw', O: 'noOww', D: 'kfDFH', F: 'fDFHO', H: 'DFHOw',
    p: 'kapqr', q: 'apqrs', r: 'pqrsS', s: 'qrsSw', S: 'rsSEw',
    t: 'abtuv', u: 'btuvx', v: 'tuvxX', x: 'uvxXw', X: 'vxXww',
    y: 'kKyzA', z: 'KyzAB', A: 'yzABw', B: 'zABww', C: 'zACBw'
  };
  /* The five tones of a letter, of M or T for the paint, or of five letters given directly. */
  function tones(c) {
    var t = c === 'M' ? MAIN : c === 'T' ? TRIM : c.length === 5 ? c : TONES[c];
    return { lo2: t[0], lo: t[1], mid: t[2], hi: t[3], hi2: t[4] };
  }
  function recolor(px, paint, usual) {
    var one = paint && TONES[paint[0]] ? paint[0] : usual[0], two = paint && TONES[paint[1]] ? paint[1] : usual[1], map = {}, i;
    if (one === two) two = 'w1xXeEOjB'.indexOf(one) < 0 ? 'E' : 'q';            // the same letter twice would hide every detail
    for (i = 0; i < 5; i++) { map[MAIN[i]] = TONES[one][i]; map[TRIM[i]] = TONES[two][i]; }
    return px.swap(map);
  }

  /* ---- plain shapes ---- */
  /* A panel in the tones of c. edges says which sides catch light (t, l) or fall into shade (r, b); all four unless given. */
  function box(px, x, y, w, h, c, edges) {
    var t = tones(c);
    edges = edges === undefined ? 'tlrb' : edges;
    px.rect(x, y, w, h, t.mid);
    if (edges.indexOf('b') >= 0) px.rect(x, y + h - 1, w, 1, t.lo);
    if (edges.indexOf('r') >= 0) px.rect(x + w - 1, y, 1, h, t.lo);
    if (edges.indexOf('l') >= 0) px.rect(x, y, 1, h, t.hi);
    if (edges.indexOf('t') >= 0) px.rect(x, y, w, 1, t.hi);
  }
  /* A lying tube: a bright line near the top, deep shade at the bottom. */
  function tube(px, x, y, w, h, c) {
    var t = tones(c), ramp = [t.hi, t.hi2, t.hi, t.mid, t.mid, t.mid, t.lo, t.lo], j;
    for (j = 0; j < h; j++) px.rect(x, y + j, w, 1, j === h - 1 ? t.lo2 : ramp[Math.min(7, Math.floor(j / (h - 1) * 8))]);
  }
  /* A standing tube, lit from the left. */
  function column(px, x, y, w, h, c) {
    var t = tones(c), i, f;
    for (i = 0; i < w; i++) { f = (i + 0.5) / w; px.rect(x + i, y, 1, h, f < 0.2 ? t.hi : f < 0.4 ? t.hi2 : f < 0.7 ? t.mid : f < 0.9 ? t.lo : t.lo2); }
  }
  /* The upper half of a ball, or of a squashed one. */
  function dome(px, cx, cy, rx, ry, c) {
    var t = tones(c), x, y, u, v, l;
    for (y = Math.ceil(cy - ry); y <= cy; y++) for (x = Math.ceil(cx - rx); x <= cx + rx; x++) {
      u = (x - cx) / (rx + 0.2); v = (y - cy) / (ry + 0.2);
      if (u * u + v * v > 1) continue;
      l = 0.55 * Math.sqrt(1 - u * u - v * v) - 0.55 * u - 0.6 * v;
      px.set(x, y, l > 0.95 ? t.hi2 : l > 0.78 ? t.hi : l > 0.36 ? t.mid : l > 0.05 ? t.lo : t.lo2);
    }
  }
  /* Openings with a round top: is (i, j) inside one of w x h, and one filled and framed. */
  function inArch(i, j, w, h) {
    var r = w / 2, u = i + 0.5 - r, v = r - j - 0.5;
    return i >= 0 && i < w && j >= 0 && j < h && (v <= 0 || u * u + v * v <= r * r + 0.3);
  }
  function arch(px, x, y, w, h, fill, rim, c) {
    var t = tones(c), i, j;
    for (j = -rim; j < h; j++) for (i = -rim; i < w + rim; i++) {
      if (inArch(i, j, w, h)) px.set(x + i, y + j, fill);
      else if (inArch(i + rim, j + rim, w + rim * 2, h + rim)) px.set(x + i, y + j, i + j < w * 0.35 ? t.hi : i < w * 0.7 ? t.mid : t.lo);
    }
  }

  /* ---- layers ---- */
  /* Deep snow on a sloping roof: a share of every column from the top, with a soft uneven lower edge. */
  function drift(px, share) {
    var x, y, top, h, d, k;
    for (x = 0; x < px.w; x++) {
      for (top = 0; top < px.h && px.get(x, top) === '.';) top++;
      for (h = 0; px.get(x, top + h) !== '.';) h++;
      k = (x % 4) / 4; k = G.hash(x >> 2, 7, 1) * (1 - k) + G.hash((x >> 2) + 1, 7, 1) * k;
      d = Math.min(h, Math.max(2, Math.round(h * share * (0.7 + 0.6 * k))));
      for (y = 0; y < d; y++) px.set(x, top + y, y === d - 1 || (y > 1 && G.hash(x >> 1, y, 3) < 0.12) ? 'O' : 'w');
    }
  }
  /* One piece on its own sheet, with its own snow and ink line, laid over what is there: pieces in front stay crisp.
     snow is a number of rows or, below 1, the share of a sloping roof that lies under deep snow. */
  function part(px, o, snow, draw) {
    var p = new G.Px(px.w, px.h);
    draw(p);
    if (snow && o.season === 3) { if (snow < 1) drift(p, snow); else p.snow(snow); }
    px.blit(p.outline(), 0, 0);
  }
  /* A texture cut to the shape of a polygon. */
  function clad(px, points, texture) {
    var cut = new G.Px(px.w, px.h).poly(points, 'k'), q = new G.Px(px.w, px.h);
    texture(q);
    cut.d.forEach(function (c, i) { if (c !== '.' && q.d[i] !== '.') px.d[i] = q.d[i]; });
  }

  /* ---- textures ---- */
  /* Like px.speckle, but only inside a box. */
  function fleck(px, x, y, w, h, on, c, amount, seed) {
    for (var j = y; j < y + h; j++) for (var i = x; i < x + w; i++) if (px.get(i, j) === on && G.hash(i, j, seed) < amount) px.set(i, j, c);
  }
  /* Courses of brick, a few of them lighter or darker than the rest. */
  function bricks(px, x, y, w, h, c, seed) {
    var t = tones(c), i, j, row, a, n;
    for (j = 0; j < h; j++) for (i = 0; i < w; i++) {
      row = Math.floor(j / 3); a = i + (row % 2 ? 3 : 0); n = G.hash(Math.floor(a / 6), row, seed);
      px.set(x + i, y + j, j % 3 === 2 || a % 6 === 5 ? t.lo : n < 0.14 ? t.lo2 : n > 0.76 ? t.hi : t.mid);
    }
  }
  /* Courses of cut stone laid over whatever is already filled. */
  function ashlar(px, x, y, w, h, c, seed) {
    var t = tones(c), i, j, row, a, n, v;
    for (j = 0; j < h; j++) for (i = 0; i < w; i++) if (px.get(x + i, y + j) !== '.') {
      row = Math.floor(j / 4); a = i + (row % 2 ? 3 : 0); n = G.hash(Math.floor(a / 7), row, seed); v = i / w;
      px.set(x + i, y + j, j % 4 === 3 || a % 7 === 6 ? (v > 0.7 ? t.lo2 : t.lo) :
        v > 0.78 || n < 0.22 ? t.lo : v < 0.16 || (j % 4 === 0 && v < 0.6) ? t.hi : t.mid);
    }
  }
  /* Upright boards, four pixels each, with a dark gap, a lit edge and a little grain. */
  function boards(px, x, y, w, h, c, seed) {
    var t = tones(c), i, j, n;
    for (i = 0; i < w; i++) for (j = 0; j < h; j++) {
      n = G.hash(Math.floor(i / 4), Math.floor((j + G.hash(i, 1, seed) * 9) / 5), seed);
      px.set(x + i, y + j, i % 4 === 3 ? t.lo2 : i % 4 === 0 ? t.hi : n > 0.72 ? t.lo : t.mid);
    }
  }
  /* A roof slope in overlapping slates, from the edge x0..x1 at y down to the longer edge x2..x3 at y2. */
  function slates(px, x0, x1, y, x2, x3, y2, c, seed) {
    var t = tones(c), ramp = [t.hi2, t.hi, t.mid, t.lo], i, j, k, l, r, row, a, n;
    for (j = y; j <= y2; j++) {
      k = (j - y) / (y2 - y); l = Math.round(x0 + (x2 - x0) * k); r = Math.round(x1 + (x3 - x1) * k); row = Math.floor((j - y) / 3);
      for (i = l; i <= r; i++) {
        a = i + (row % 2 ? 2 : 0); n = 0.7 + (i - l) / (r - l) * 1.5 + (G.hash(Math.floor(a / 4), row, seed) - 0.5) * 1.6;
        px.set(i, j, (j - y) % 3 === 2 ? (a % 4 ? t.lo : t.lo2) : a % 4 === 0 ? t.lo : ramp[Math.max(0, Math.min(3, Math.round(n)))]);
      }
    }
  }
  /* A straw cone laid in rings with ragged ends; the eaves hang a little lower in the middle. */
  function cone(px, cx, top, eave, wide, sag, rings, c, seed) {
    var t = tones(c), ramp = [t.lo2, t.lo, t.mid, t.hi, t.hi2], x, y, u, k, h, s, n, ring, below, rag, l;
    for (y = top; y <= eave + sag; y++) for (x = Math.ceil(cx - wide); x <= cx + wide; x++) {
      h = eave - top + sag * Math.sqrt(Math.max(0, 1 - Math.pow((x - cx) / wide, 2)));
      k = (y - top + 1) / h; u = (x - cx) / (wide * Math.pow(k, 0.92) + 0.4);
      if (Math.abs(u) > 1) continue;
      s = Math.round(u * wide * 0.6); ring = Math.floor(k * rings); below = (k * rings - ring) * h / rings;
      rag = G.hash(s, ring, seed) < 0.5 ? 1 : 0;
      if (ring >= rings) { if (k > 1 + rag / h) continue; ring = rings - 1; below = 5; }
      n = G.hash(s, ring, seed + 1); l = (u < -0.4 ? 3 : u < 0.35 ? 2 : 1.4) + (n < 0.28 ? -1 : n > 0.82 ? 1 : 0);
      if (ring && below < 1 + rag) l = u < 0 ? 1 : 0;                           // each ring shades the one below it
      px.set(x, y, ramp[Math.max(0, Math.min(4, Math.round(l)))]);
    }
  }
  /* Window glass: blue with a slanting glint by day, lamplight at night. */
  function glass(px, x, y, w, h, night, shift) {
    for (var j = 0; j < h; j++) for (var i = 0; i < w; i++) {
      var d = (i + j + shift) % 11;
      px.set(x + i, y + j, night ? (j === 0 || i === 0 ? 'v' : d === 3 || d === 4 ? 'X' : 'x') : d === 2 || d === 3 ? 'O' : j < h * 0.55 ? 'o' : 'n');
    }
  }
  /* Balls of steam in four sizes; (x, y) is the top left corner. */
  var PUFFS = [['w'], ['ww', 'w1'], ['.ww.', 'www1', 'ww11', '.11.'], ['..ww..', '.wwww.', 'wwwww1', 'wwww11', '.w111.', '..11..']];
  function puff(px, x, y, size) { px.stamp(x, y, PUFFS[size]); }

  /* ================================ the electric age ================================ */

  /* Two positions of each wheel, an eighth of a turn apart. */
  var BIG_WHEEL = [[
    '...12222...',
    '..2ssrrr3..',
    '.2srKrKrq3.',
    '2srKKrKKrq3',
    '2sKKKrKKKq3',
    '2srrrvrrrq4',
    '3rKKKrKKKq4',
    '3rrKKrKKrq4',
    '.3rqKrKqq4.',
    '..3rqqqq4..',
    '...34444...'
  ], [
    '...12222...',
    '..2ssrrr3..',
    '.2srKKKrq3.',
    '2srrKKKrrq3',
    '2sKKrKrKKq3',
    '2sKKKvKKKq4',
    '3rKKrKrKKq4',
    '3rrrKKKrrq4',
    '.3rrKKKqq4.',
    '..3rqqqq4..',
    '...34444...'
  ]], SMALL_WHEEL = [
    ['..222..', '.2srr3.', '2sKrKq3', '2rrvrq4', '3rKrKq4', '.3qqq4.', '..444..'],
    ['..222..', '.2srr3.', '2srKrq3', '2rKvKq4', '3rrKrq4', '.3qqq4.', '..444..']
  ];

  /* state 0 stands under steam, state 1 rolls: then the wheels and rods turn as well */

  /* The power house: a great copper coil hums behind the arch, and the wires leave from the roof. */
  G.defBuild('generator', {
    sw: 48, sh: 58, frames: 2, line: false, snow: false, smoke: [41, 1], lights: [[25, 47, 2.4], [42, 46, 1], [7, 41, 0.9]],
    draw: function (px, o) {
      var brick = 'abtrs', x, y, i, a;
      part(px, o, 2, function (p) {                                             // chimney
        bricks(p, 38, 6, 7, 26, brick, 5);
        p.rect(38, 6, 1, 26, 'r').rect(43, 6, 2, 26, 'b').stamp(37, 3, ['wwwwwwwww', 'eeeeeeedd', 'ddddddddd']);
        p.rect(38, 12, 2, 3, 'w').rect(40, 12, 3, 3, 'e').rect(43, 12, 2, 3, 'd');
      });
      part(px, o, 0, function (p) {                                             // arm with glass knobs for the wires
        [4, 11].forEach(function (x) { p.rect(x, 16, 1, 7, 'd').rect(x + 1, 16, 1, 7, 'b'); });
        p.rect(2, 16, 13, 1, 'd').rect(2, 17, 13, 1, 'b').stamp(3, 13, ['O....O....O', 'H....H....H', 'F....F....F']);
      });
      part(px, o, 0.55, function (p) { slates(p, 5, 42, 20, 1, 46, 32, '4', 3); p.rect(5, 20, 38, 1, '2'); });
      part(px, o, 0, function (p) {                                             // long wall
        bricks(p, 2, 33, 44, 24, brick, 1);
        p.rect(2, 33, 44, 2, 'b').rect(2, 35, 1, 20, 'r').rect(44, 35, 2, 20, 'b').rect(2, 55, 44, 1, '2').rect(2, 56, 44, 1, '3');
      });
      part(px, o, 0, function (p) {                                             // door and lamp
        box(p, 4, 45, 7, 12, 'g', 'lr');
        p.rect(3, 44, 9, 1, '1').rect(7, 45, 1, 12, 'f').rect(5, 47, 2, 4, 'f').rect(8, 47, 2, 4, 'f').set(9, 52, 'x');
      });
      part(px, o, 0, function (p) { p.rect(6, 39, 3, 1, '3').rect(6, 40, 3, 2, o.night ? 'X' : 'v'); });
      part(px, o, 0, function (p) {                                             // tall window
        arch(p, 40, 38, 4, 14, 'n', 1, '1');
        for (y = 0; y < 14; y++) for (x = 0; x < 4; x++) if (inArch(x, y, 4, 14)) {
          p.set(40 + x, 38 + y, y % 5 === 4 ? '4' : o.night ? 'vxxx'[y % 5] : (x + y) % 5 === 1 ? 'O' : y < 7 ? 'o' : 'n');
        }
        p.rect(39, 52, 6, 1, 'w');
      });
      part(px, o, 2, function (p) {                                             // front with its gable and coping stones
        clad(p, [[13, 57], [13, 25], [24.5, 13], [36, 25], [36, 57]], function (q) { bricks(q, 13, 12, 24, 45, brick, 2); });
        p.rect(13, 26, 1, 31, 'r').rect(35, 26, 2, 31, 'b').rect(13, 55, 24, 1, '2').rect(13, 56, 24, 1, '3');
        for (x = 0; x < 13; x++) {
          p.rect(12 + x, 25 - x, 1, 2, x < 11 ? 'w' : '1').set(12 + x, 27 - x, 'b');
          p.rect(37 - x, 25 - x, 1, 2, '2').set(37 - x, 27 - x, 'b');
        }
      });
      part(px, o, 0, function (p) {
        p.stamp(20, 20, [
          '...mmm...',
          '.mmnnXml.',
          '.mnnXxml.',
          'mnnXxmmml',
          'mnXxxxxml',
          'mnmmxvmml',
          '.mmxvmml.',
          '.mmvmmll.',
          '...lll...'
        ]);
      });
      arch(px, 16, 34, 18, 23, 'K', 2, '1');
      // the coil: copper ring, windings, the glow in the middle, the iron foot
      px.disc(24.5, 46.5, 8, 'b').disc(24.5, 46.5, 7, 't').disc(24.1, 46.1, 6.4, 'u').disc(23.6, 45.6, 5.4, 's').disc(24.3, 46.3, 5.2, 'u');
      for (i = 0; i < 12; i++) {
        a = (i + 0.5) / 6 * Math.PI; x = Math.cos(a); y = Math.sin(a);
        px.line(24.5 + 3 * x, 46.5 + 3 * y, 24.5 + 6.9 * x, 46.5 + 6.9 * y, x + y > 0 ? 'b' : 't');
      }
      px.disc(24.5, 46.5, 3.3, 'l').disc(24.5, 46.5, 2.6, 'n').disc(24.5, 46.5, o.frame ? 2.2 : 1.6, 'O').disc(24.5, 46.5, o.frame ? 1.2 : 0.8, 'w');
      px.rect(19, 53, 12, 1, '1').rect(19, 54, 12, 1, '3').rect(16, 55, 18, 1, '4').rect(16, 56, 18, 1, '5').rect(18, 54, 3, 2, '4').rect(29, 54, 3, 2, '4');
      if (o.frame) px.stamp(28, 37, ['w...', '.w..', 'wwO.', '..O.', '...O']);
      else px.stamp(17, 37, ['...w', '..w.', '.Oww', '.O..', 'O...']);
    }
  });

  /* Body in the two paint letters, facing left. state 0 is parked, state 1 drives: the wheels turn and it bounces a little. */
  var CAR = [
    '..........LLLLLLLL........',
    '........LLMMMMMMMMMN......',
    '.......LMoOonMoOonMMN.....',
    '.......LoOonnMOonnMMMN....',
    '.......LoonnnMonnnMMMN....',
    '......LMMMMMMMMMMMMMMMN...',
    '..LLLLLTTTTTTTTTTTTTTTV...',
    '.LMMMMMMMMMMMNMMMMMMMMMN..',
    '.LMMNMNMMMMMMNM1MMMMMMMMN.',
    'NMMMNMNMMMMMMNMMMMMMMMMMN.',
    'NMMMMMMMMMMMMNMMMMMMMMMMN.',
    'NMMMMMMMMMMMMNMMMMMMMMMMN.',
    'NMMMMMMMMMMMMMMMMMMMMMMMN.'
  ], TIRE = [
    ['..444..', '.45555.', '45.U.55', '45UwU5K', '55.U.5K', '.55555K', '..5KK..'],
    ['..444..', '.45555.', '45U.U55', '45.w.5K', '55U.U5K', '.55555K', '..5KK..']
  ];

  /* A cloth and wood biplane, facing left. state 0 is parked on its tail skid, state 1 flies with someone at the stick. */
  G.defBuild('airplane', {
    sw: 64, sh: 36, frames: 2, snow: false,
    draw: function (px, o) {
      var fly = o.state === 1, p = new G.Px(64, 36), x, y, top, bot, k;
      // parked, it leans back on its tail skid: columns lie lower towards the tail
      function lean(x) { return fly ? 0 : 1 + (x - 20) * 0.24; }
      // tail fin
      y = Math.round(lean(57));
      px.poly([[50, y + 14], [53, y + 6], [55, y + 4], [59, y + 4], [61, y + 7], [61, y + 17], [56, y + 18]], 'r');
      px.rect(60, y + 7, 2, 10, 'q').rect(59, y + 5, 1, 11, 'q').line(53, y + 6, 51, y + 12, 's').rect(55, y + 4, 3, 1, 's').set(54, y + 5, 's');
      // body: every column goes from light to shade, and the whole thins out towards the tail
      for (x = 14; x <= 60; x++) {
        k = (x - 14) / 46; y = lean(x) - Math.round(lean(x)); top = Math.round(12 + k * k * 3 + y); bot = Math.round(23 - k * 5.5 + y);
        for (y = top; y <= bot; y++) {
          k = (y - top) / (bot - top + 0.01);
          p.set(x, y, k < 0.14 ? 'X' : k < 0.34 ? 'x' : k < 0.68 ? 'v' : k < 0.9 ? 'u' : 't');
        }
      }
      p.rect(43, 15, 1, 4, 'u').rect(48, 15, 1, 4, 'u').rect(49, 14, 12, 1, 's').rect(48, 15, 14, 1, 'r').rect(50, 16, 12, 1, 'p');
      // engine and its exhaust
      '2w223334455'.split('').forEach(function (c, i) { p.rect(i % 10 ? 8 : 9, 13 + i, i % 10 ? 6 : 5, 1, c); });
      p.rect(14, 12, 1, 12, 'b').rect(7, 15, 1, 7, '4').rect(11, 20, 8, 1, '1').rect(11, 21, 9, 1, '5');
      // cockpit, and the pilot with a scarf in the wind when it flies
      if (fly) {
        p.stamp(41, 6, ['.ccc..', 'cddcb.', '3O3cb.', 'SSScb.', 'SSsc..', '.ww1..', 'ccccb.']);
        p.stamp(45, 7, o.frame ? ['......ww', '..wwwww1', 'www111..', '11......'] : ['.....w..', '.wwwwwww', 'www11.11', '11......']);
      }
      p.stamp(47, 12, ['XXXX...', 'xxxxXX.', 'vvxxxxX']).rect(39, 13, 8, 1, 'a').set(39, 12, 'c').line(37, 12, 39, 8, 'o').line(38, 12, 40, 8, 'O');
      // lower wing, wires, struts, upper wing
      p.rect(17, 21, 20, 1, 'X').rect(16, 22, 22, 1, 'x').rect(16, 23, 22, 1, 'v').rect(17, 24, 20, 1, 't');
      p.line(20, 9, 33, 21, '1').line(33, 9, 20, 21, '1');
      [19, 33].forEach(function (x) { p.rect(x, 9, 1, 13, 'd').rect(x + 1, 9, 1, 13, 'b'); });
      p.rect(15, 4, 23, 1, 'X').rect(14, 5, 25, 2, 'x').rect(13, 7, 26, 1, 'v').rect(14, 8, 24, 1, 't').set(13, 6, 'X');
      [20, 26, 32].forEach(function (x) { p.rect(x, 5, 1, 2, 'v'); });
      for (x = 0; x < 64; x++) for (y = 0; y < 36; y++) if (p.get(x, y) !== '.') px.set(x, y + Math.round(lean(x)), p.get(x, y));
      if (!fly) px.line(56, 28, 59, 33, 'c').line(57, 28, 60, 33, 'b').rect(58, 34, 4, 1, '4');
      if (o.season === 3 && !fly) px.snow(2);
      // wheels
      y = fly ? 29 : 31;
      px.line(20, 24, 17, y, 'b').line(26, 25, 19, y, 'c');
      px.stamp(14, y - 3, ['..444..', '.45555.', '45srr55', '45rxr5K', '55rrq5K', '.55555K', '..5KK..']);
      // propeller: a still blade, or two pictures that read as a blur
      y = fly ? 18 : 16; k = o.frame ? 3 : 0;
      if (fly) px.rect(4, y - 6 - k, 1, 13 + 2 * k, '1').rect(5, y - 9 + k, 1, 19 - 2 * k, 'O');
      else px.line(3, y - 8, 5, y, 'd').line(4, y - 8, 6, y, 'c').line(6, y, 8, y + 8, 'c').line(7, y, 9, y + 8, 'b');
      px.stamp(5, y - 1, ['srr', 'rrr', 'qqq']);
    }
  });

  /* A telegraph and power pole: glass knobs on two arms, most with a transformer, and now and then a bird. */
  G.defBuild('pole', {
    sw: 16, sh: 40, snow: false,
    draw: function (px, o) {
      px.rect(5, 37, 6, 1, 'h').rect(4, 38, 8, 1, 'g');
      px.rect(7, 4, 1, 34, 'e').rect(8, 4, 1, 34, 'd').rect(9, 4, 1, 34, 'b').rect(7, 4, 3, 1, 'E');
      px.rect(8, 18, 1, 3, 'c').rect(7, 24, 1, 4, 'd').rect(8, 29, 1, 3, 'c').rect(7, 33, 1, 4, 'd');
      px.line(4, 8, 8, 11, '3').line(12, 8, 9, 11, '4').line(5, 15, 8, 18, '3').line(11, 15, 9, 18, '4');
      [[1, 7, 14], [3, 14, 10]].forEach(function (a) { px.rect(a[0], a[1], a[2], 1, 'd').rect(a[0], a[1], 3, 1, 'e').rect(a[0], a[1] + 1, a[2], 1, 'b'); });
      px.stamp(1, 5, ['O..O......O..O', 'F..F......F..F']).stamp(3, 12, ['O........O', 'F........F']);
      if (o.v < 0.75) px.stamp(10, 19, ['..O.', '1234', '1234', '1234', '1234', '1234', '1234', '5555']);
      if (o.season === 3) px.snow(2);
      if (o.v < 0.25) px.stamp(5, 1, o.season === 3 ? ['.rr...', 'vkrrr.', '.Srrrq'] : ['.nn...', 'vknnn.', '.wnnnm']);
    }
  });

  /* ================================ the modern age ================================ */

  /* The movie theater: a film reel turns above a canopy whose bulbs chase each other. */
  G.defBuild('cinema', {
    sw: 48, sh: 52, frames: 2, line: false, snow: false, lights: [[24, 30, 3], [24, 13, 1.4], [24, 43, 1.8]],
    draw: function (px, o) {
      var i, x, y, a, f = o.frame % 2;
      function bulb(i) { return (i + f) % 2 ? 'X' : o.night ? 'u' : 'v'; }
      part(px, o, 0, function (p) { p.rect(1, 49, 46, 1, '1').rect(1, 50, 46, 1, '3'); });       // stone step
      part(px, o, 2, function (p) {                                             // flat roof and brick wings
        box(p, 3, 13, 42, 6, o.season === 3 ? 'O' : '4', 'tl');
        bricks(p, 2, 19, 44, 15, 'kpqrs', 4);
        box(p, 2, 34, 44, 15, 'q', 'lr');
        p.rect(2, 19, 44, 1, 'w').rect(2, 20, 44, 1, 'e').rect(2, 21, 44, 1, 'p').rect(44, 22, 2, 27, 'p').rect(2, 47, 44, 2, 'p');
      });
      part(px, o, 2, function (p) {                                             // cream front, stepped at the top
        [[16, 2], [13, 5], [10, 9]].forEach(function (s) {
          p.rect(s[0], s[1], 48 - 2 * s[0], 40, 'e').rect(46 - s[0], s[1], 2, 40, 'd').rect(s[0], s[1], 1, 40, 'w').rect(s[0], s[1], 48 - 2 * s[0], 1, 'w');
        });
        [12, 14, 33, 35].forEach(function (x) { p.rect(x, 12, 1, 30, x < 24 ? 'E' : 'd').rect(x + 1, 12, 1, 30, 'c'); });
      });
      part(px, o, 0, function (p) {                                             // the reel, an eighth of a turn between the pictures
        p.disc(23.5, 13.5, 7, '3').disc(23, 13, 6.6, '1').disc(23.6, 13.6, 6.1, '2');
        for (i = 0; i < 4; i++) {
          a = (i + f / 2) / 2 * Math.PI; x = 23 + Math.round(3.8 * Math.cos(a)); y = 13 + Math.round(3.8 * Math.sin(a));
          p.rect(x, y - 1, 2, 4, 'K').rect(x - 1, y, 4, 2, 'K');
        }
        p.stamp(23, 13, ['sr', 'rr']);
      });
      part(px, o, 0, function (p) {                                             // under the canopy: lit doors and two posters
        p.rect(6, 35, 36, 14, 'p').rect(6, 35, 36, 2, 'K').rect(6, 47, 36, 2, 'a');
        [15, 28].forEach(function (x) { box(p, x, 37, 5, 12, 'v', 'lr'); glass(p, x + 1, 38, 3, 10, true, x); });
        [7, 34].forEach(function (x) { box(p, x, 37, 7, 10, 'v', 'tr'); });
        p.stamp(8, 38, ['lllll', 'llXxl', 'lXxll', 'lXxll', 'llXxl', 'lllll', 'lhhll', 'hhghh']);
        p.stamp(35, 38, ['qqqqq', 'rrrrr', 'uvXvu', 'vXwXv', 'mnXnm', 'mkmkm', 'lkmkl', 'ggggg']);
      });
      part(px, o, 1, function (p) {                                             // ticket booth
        box(p, 20, 43, 8, 6, 'r', 'lr');
        p.rect(20, 36, 8, 1, 'x').rect(20, 37, 8, 1, 'u').rect(20, 43, 8, 1, 'x').stamp(23, 45, ['xx', 'xx', 'vv']);
        glass(p, 21, 38, 6, 5, o.night, 1);
      });
      part(px, o, 2, function (p) {                                             // canopy with a board of little pictures
        box(p, 3, 24, 42, 10, 'r', 'trb');
        p.rect(6, 26, 36, 5, 'X').rect(6, 31, 36, 1, 'x');
        for (i = 0; i < 19; i++) p.set(5 + i * 2, 25, bulb(i)).set(5 + i * 2, 32, bulb(i + 1));
        for (i = 0; i < 4; i++) p.set(4, 26 + i * 2, bulb(i)).set(43, 26 + i * 2, bulb(i + 1));
        p.stamp(9, 26, [
          '.qq.qq......n.........u...',
          'qqqqqqq....nn.n......uuu..',
          '.qqqqq....nnn.nn...uuuuuuu',
          '..qqq....mmmmmmmm...uuuuu.',
          '...q......mmmmmm....uu.uu.'
        ]);
      });
    }
  });

  G.defBuild('hospital', {
    sw: 64, sh: 54, line: false, snow: false, lights: [[32, 19, 1.4], [32, 45, 1.8], [11, 36, 1.4], [53, 36, 1.4]],
    draw: function (px, o) {
      function ward(p, x, y, i) {                                               // one window; some rooms sleep at night
        var lit = o.night && G.hash(i, 3, 8) > 0.3;
        p.rect(x - 1, y - 1, 8, 1, '2').rect(x - 1, y + 7, 8, 1, 'w').rect(x - 1, y + 8, 8, 1, '2');
        if (o.night && !lit) p.rect(x, y, 6, 2, 'm').rect(x, y + 2, 6, 5, 'l'); else glass(p, x, y, 6, 7, lit, i * 3);
        p.rect(x + 3, y, 1, 7, '1');
      }
      part(px, o, 2, function (p) {                                             // vents
        box(p, 6, 12, 6, 5, '2', 'tr'); p.rect(7, 14, 3, 1, '4');
        p.rect(51, 11, 1, 6, '2').rect(52, 11, 1, 6, '4').rect(54, 13, 1, 4, '2').rect(55, 13, 1, 4, '4');
      });
      part(px, o, 3, function (p) {                                             // two wings with flat roofs
        p.rect(3, 16, 58, 1, '2').rect(3, 17, 58, 4, '3').rect(2, 21, 60, 1, 'w').rect(2, 22, 60, 1, '2').rect(2, 23, 60, 1, '3');
        p.rect(2, 24, 60, 28, '1').rect(2, 24, 1, 28, 'w').rect(60, 24, 2, 28, '2').rect(43, 24, 2, 26, '2');
        p.rect(2, 36, 60, 1, 'H').rect(2, 37, 60, 1, 'F').rect(2, 50, 60, 1, '2').rect(2, 51, 60, 1, '3');
        [4, 12, 46, 54].forEach(function (x, i) { ward(p, x, 26, i); ward(p, x, 40, i + 6); });
      });
      part(px, o, 3, function (p) {                                             // the tall middle
        p.rect(22, 3, 20, 1, '2').rect(22, 4, 20, 3, '3').rect(21, 7, 22, 45, 'w').rect(21, 8, 22, 2, '2').rect(40, 10, 3, 42, '1').rect(21, 50, 22, 2, '2');
      });
      part(px, o, 0, function (p) {
        p.stamp(26, 14, [
          '..rrr...rrr..',
          '.rssrr.rrrrr.',
          'rsSsrrrrrrrrq',
          'rsssrrrrrrrrq',
          'rsrrrrrrrrrrq',
          '.rrrrrrrrrrq.',
          '..rrrrrrrrq..',
          '...rrrrrrq...',
          '....rrrrq....',
          '.....rrq.....',
          '......q......'
        ]);
      });
      part(px, o, 0, function (p) {                                             // glass doors under a canopy
        box(p, 26, 38, 12, 14, 'F', 'l');
        glass(p, 27, 39, 4, 13, o.night, 2); glass(p, 33, 39, 4, 13, o.night, 5);
        p.rect(30, 45, 1, 3, 'w').rect(33, 45, 1, 3, 'w');
      });
      part(px, o, 2, function (p) { box(p, 23, 32, 18, 4, 'F', 'tb'); p.rect(24, 36, 1, 16, '3').rect(39, 36, 1, 16, '3'); });
      part(px, o, 1, function (p) {                                             // clipped bushes, in flower half the year
        [3, 44].forEach(function (x) { box(p, x, 48, 17, 5, 'h'); p.rect(x + 1, 47, 15, 1, 'i').rect(x, 48, 17, 1, 'h').set(x, 48, 'i'); });
        fleck(p, 1, 47, 62, 6, 'h', 'g', 0.25, 6); fleck(p, 1, 47, 62, 5, 'h', 'i', 0.2, 7);
        if (o.season < 2) fleck(p, 1, 47, 62, 5, 'h', o.season ? 'x' : 'C', 0.14, 8);
      });
    }
  });

  G.defBuild('solar_panel', {
    sw: 32, sh: 20,
    draw: function (px, o) {
      var x, y, u, v, dx, shine = Math.floor(o.v * 4) * 2;
      // stand
      px.rect(7, 14, 1, 4, '2').rect(8, 14, 1, 4, '4').rect(24, 14, 1, 4, '2').rect(25, 14, 1, 4, '4').rect(6, 18, 4, 1, '3').rect(23, 18, 7, 1, '3');
      px.line(27, 6, 28, 17, '4').line(28, 6, 29, 17, '5');
      // the rows shift left on the way down, so that it leans towards the sun
      for (y = 2; y <= 15; y++) for (x = 0, dx = 1 + Math.round((15 - y) * 0.3); x < 26; x++) {
        u = (x - 1) % 6; v = (y - 3) % 4;
        px.set(x + dx, y, y === 2 || x === 0 ? 'w' : y === 15 ? '4' : y === 14 || x === 25 ? '2' :      // frame
          u === 5 || v === 3 || u + v === 0 ? 'n' : u * v === 0 ? 'm' : 'l');                           // cells with a lit edge
      }
      for (y = 4; y <= 12; y++) {                                               // glint of the sun, or a little moonlight
        x = 15 - y + shine;
        px.set(x, y, o.night ? 'm' : 'o').set(x + 1, y, o.night ? 'n' : 'O').set(x + 4, y, o.night ? 'm' : 'o');
      }
    }
  });

  /* Three long blades; four pictures make a third of a turn, which looks like endless turning. */
  G.defBuild('wind_turbine', {
    sw: 44, sh: 82, frames: 4, line: false, snow: false, lights: [[22, 18, 0.7], [22, 69, 0.9]],
    draw: function (px, o) {
      var cx = 22, cy = 23;
      part(px, o, 0, function (p) {
        var x, y, i, w, s;
        for (y = 26; y <= 77; y++) {                                            // tower: a pixel wider every nine rows, left and right in turn
          i = Math.floor((y - 26) / 9); w = 4 + i;
          for (x = 0; x < w; x++) { s = (x + 0.5) / w; p.set(cx - 2 - (i >> 1) + x, y, s < 0.3 ? 'w' : s < 0.62 ? '1' : s < 0.86 ? '2' : '3'); }
        }
        // door, lamp and concrete foot
        p.rect(20, 69, 5, 9, '3').rect(20, 69, 5, 1, '2').rect(21, 70, 3, 8, 'F').rect(21, 70, 1, 8, 'H').set(23, 74, 'x').set(22, 68, o.night ? 'X' : 'v');
        p.rect(14, 78, 16, 1, '1').rect(13, 79, 18, 1, '3').rect(13, 79, 4, 1, '2').rect(13, 80, 18, 1, '4');
        if (o.season === 3) p.rect(14, 78, 6, 1, 'w').rect(25, 78, 5, 1, 'w').rect(13, 79, 3, 1, 'O');
        // housing behind the hub, with a warning light
        box(p, 19, 19, 7, 8, '2', 'lrb');
        p.rect(20, 18, 5, 1, '1').set(22, 17, o.night ? 'r' : 'q');
      });
      part(px, o, 0, function (p) {                                             // blades, measured along (r) and across (s) their direction
        for (var i = 0; i < 3; i++) for (var y = 1; y < 46; y++) for (var x = 1; x < 43; x++) {
          var a = (i / 3 + o.frame / 12) * Math.PI * 2 - Math.PI / 2, c = Math.cos(a), d = Math.sin(a);
          var r = (x - cx) * c + (y - cy) * d, s = (y - cy) * c - (x - cx) * d, half = r < 6 ? 0.9 + (r - 2) * 0.4 : 2.5 * (1 - (r - 6) / 18);
          if (r > 2 && r < 20.6 && s > -0.75 && s < half) p.set(x, y, (r > 14.4 && r < 17.6 ? 'rq' : 'w2')[s > half * 0.4 ? 1 : 0]);
        }
        p.disc(cx, cy, 2.4, '2').disc(cx - 0.5, cy - 0.5, 1.6, 'w').set(cx + 1, cy + 1, '3');
      });
    }
  });

  /* state 0 waits on the pad beside its tower, quite still (the frames of the flame flicker fast), state 1 climbs on its flame:
     nothing of the ground is drawn then */
  var FLAME = [                                                                 // half widths, row by row
    [5, 6, 6, 6, 6, 6, 6, 5, 5, 5, 4, 4, 4, 3, 3, 3, 2, 2, 1, 1, 0],
    [5, 5, 6, 6, 7, 6, 6, 6, 5, 5, 5, 4, 4, 3, 3, 2, 2, 2, 1, 1, 1, 0, 0]
  ], PORTHOLE = {
    day: ['..333..', '.4oOo3.', '4oOonn2', '4OonnmX', '4onnmm2', '.4nmm2.', '..222..'],
    night: ['..333..', '.4xXx3.', '4xXXXx2', '4XXXxx2', '4xXxxv2', '.4xxv2.', '..222..']
  };
  G.defBuild('rocket', {
    sw: 32, sh: 92, frames: 2, snow: false, lights: [[14, 80, 2.4], [27, 8, 0.8], [14, 40, 0.8]],
    draw: function (px, o) {
      var fly = o.state === 1, f = o.frame % 2, cx = 14, top = fly ? 1 : 16, tall = 60, foot = top + tall, x, y, i, k, half;
      if (fly) {
        FLAME[f].forEach(function (w, i) {
          y = foot + 4 + i;
          px.rect(cx - w, y, w * 2 + 1, 1, 'r');
          if (w > 1) px.rect(cx - w + 1, y, w * 2 - 1, 1, 'u');
          if (w > 2 && i) px.rect(cx - w + 2, y, w * 2 - 3, 1, 'v');
          if (w > 3) px.rect(cx - w + 4, y, w * 2 - 7, 1, 'X');
        });
      } else {
        // launch tower: a lattice with two arms and a warning light
        for (y = 14; y < 84; y++) {
          i = (y - 14) % 14;
          px.set(23, y, 'u').set(30, y, 't').set(23 + (i < 7 ? i : 14 - i), y, i < 7 ? 'v' : 't');
          if (i === 0) px.rect(23, y, 8, 1, 'u');
        }
        px.rect(27, 8, 1, 6, 't').set(27, 7, 'r').rect(23, 13, 8, 1, 'v');
        [34, 55].forEach(function (y) { px.rect(19, y, 5, 1, 'v').rect(19, y + 1, 5, 1, 't'); });
        // concrete pad
        px.rect(2, 83, 28, 1, '1').rect(2, 84, 28, 2, '2').rect(1, 86, 30, 1, '3').rect(1, 87, 30, 4, '4');
        for (x = 2; x < 30; x += 4) px.rect(x, 88, 2, 2, 'v');
      }
      // nozzle and side fins
      px.rect(cx - 3, foot, 7, 1, '3').rect(cx - 4, foot + 1, 9, 2, '4').rect(cx - 4, foot + 1, 2, 2, '2').rect(cx - 4, foot + 3, 9, 1, '5');
      [[-1, 'r', 's', 's'], [1, 'q', 'r', 'p']].forEach(function (s) {
        var d = s[0], fin = [[6, 40], [12, 54], [12, 67], [9, 67], [8, 61], [4, 57]].map(function (q) { return [cx + d * q[0], top + q[1]]; });
        px.poly(fin, s[1]).line(cx + d * 7, top + 42, cx + d * 12, top + 54, s[2]).line(cx + d * 12, top + 55, cx + d * 12, top + 66, s[3]);
      });
      // body: one even curve from the nose to a waist above the nozzle, red at the nose and in two bands
      for (y = 0; y < tall; y++) {
        k = y / tall; half = k < 0.45 ? 7.5 * Math.sin(Math.pow(k / 0.45, 0.8) * Math.PI / 2) : 7.5 - Math.pow((k - 0.45) / 0.55, 2) * 3.5;
        for (x = Math.ceil(cx - half - 0.3); x <= cx + half + 0.3; x++) {
          k = (x - cx) / Math.max(half, 1); i = k < -0.75 ? 1 : k < -0.2 ? 0 : k < 0.25 ? 1 : k < 0.65 ? 2 : 3;
          px.set(x, top + y, (y < 14 || y === 16 || (y > 45 && y < 49) ? 'srqp' : 'w123')[i]);
        }
      }
      px.rect(cx - 7, top + 33, 15, 1, '3').rect(cx - 6, top + 33, 6, 1, '2');
      // round window, hatch, middle fin
      px.stamp(cx - 3, top + 21, PORTHOLE[o.night ? 'night' : 'day']);
      px.stamp(cx - 2, top + 37, ['33333', '31223', '31223', '31253', '31223', '31223']);
      px.rect(cx, top + 48, 1, 19, 'r').rect(cx - 1, top + 50, 1, 17, 's').rect(cx + 1, top + 50, 1, 17, 'p');
      if (!fly) {
        if (o.season === 3) px.snow(2);
        puff(px, 3, 78, 3); puff(px, 19, 81, 1);                                // mist from the cold fuel
      }
    }
  });

  /* ================================ buildings Claude dreams up ================================
     Ten designs that fit almost any idea. Large surfaces take the first paint letter (M), details the second (T); wood,
     stone, glass and leaves keep their own colors. usual is the paint when none is given. */
  function dream(id, usual, def) {
    G.defBuild(id, Object.assign({ sw: 32, sh: 39, line: false, snow: false }, def, {
      draw: function (px, o) { def.draw(px, o); recolor(px, o.paint, usual); }
    }));
  }







  /* A stone gate on steps, with a sun disc hanging in it. */

  /* A cottage garden: tall flowers behind a picket fence, and a leafy arch over the way in. */

  /* A cog of eight teeth in two positions, half a tooth apart. */
  var COG = [[
    '......###......',
    '......###......',
    '..##.#####.##..',
    '..###########..',
    '...#########...',
    '..###########..',
    '###############',
    '###############',
    '###############',
    '..###########..',
    '...#########...',
    '..###########..',
    '..##.#####.##..',
    '......###......',
    '......###......'
  ], [
    '....##...##....',
    '....##...##....',
    '...#########...',
    '..###########..',
    '###############',
    '###############',
    '..###########..',
    '..###########..',
    '..###########..',
    '###############',
    '###############',
    '..###########..',
    '...#########...',
    '....##...##....',
    '....##...##....'
  ]];

}());
