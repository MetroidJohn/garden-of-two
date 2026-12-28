/* Item pictures: what comes along in the sky once in a long while, and the pictures people see in the stars (js/39-sky.js). How they are drawn is in design/ART.md. */
(function () {
  'use strict';
  const { rows, TAU, mod } = G._.brush, hash = G.hash;
  /* Light has no line around it, so these pictures draw theirs themselves where they need one. */
  const light = (id, n, ms, draw) => G.defIcon(id, () => { const p = new G.Px(16, 16); draw(p, 0); return p; }, { line: false, n, ms, film: (px, f) => { draw(px.clear(), f); } });
  /* A piece of the night, with its corners cut. */
  const night = (px, tones) => { for (let y = 1; y < 15; y++) { const in_ = y === 1 || y === 14 ? 2 : y === 2 || y === 13 ? 1 : 0; for (let x = 1 + in_; x < 15 - in_; x++) px.set(x, y, tones[Math.min(tones.length - 1, Math.floor((y - 1) * tones.length / 14))]); } return px.outline(); };

  /* The head burns, and the tail streams away from it: seven streaks, the outer ones shorter. */
  light('sky_comet', 12, 110, (px, f) => {
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
      const u = x - 4.2, v = y - 11.2, t = (u - v) * 0.707, s = (u + v) * 0.707, k = Math.round(s), a = Math.abs(k), far = [14.5, 11.5, 13, 9][a] + Math.sin(f / 12 * TAU * (a % 2 ? 1 : 2) + k * 1.9) * 1.4; if (t < 0.5 || a > 3 || Math.abs(s) > 2.4 + t * 0.07 || t > far) continue;
      const run = mod(t - f * 0.5 + hash(k, 3, 5) * 6, 6); if (t > 6.5 && run < 1.1 || t > 8 && a % 2 && run < 3) continue;
      px.set(x, y, t < 3 ? (a > 1 ? 'O' : 'X') : t < 6 ? (a > 1 ? 'o' : 'O') : t < 8.5 ? (a ? 'n' : 'o') : a === 2 ? 'A' : a ? 'z' : 'n');
    }
    px.disc(4.2, 11.2, 2.9, 'x').disc(4.4, 11, 2.1, 'X').disc(4.6, 10.8, 1.2, 'w').set(2, 13, 'v').set(3, 14, 'v').set(4, 14, 'v').set(1, 12, 'v').set(2, 14, 'u').set(1, 13, 'u');
  });

  /* Black in the middle of the day; its crown trembles, and at one edge the first light comes back. */
  light('sky_eclipse', 24, 130, (px, f) => {
    for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, c = Math.cos(a), s = Math.sin(a), far = (i % 3 === 0 ? 7.3 : i % 3 === 1 ? 6.2 : 5.6) + (i % 3 === 0 ? 0 : Math.sin(f / 24 * TAU * 2 + i * 2.1) * 0.7); for (let r = 4.6; r <= far; r += 0.45) px.set(7.5 + c * r, 7.5 + s * r, r < 5.6 ? 'x' : r < 6.6 ? 'v' : 'u'); }
    for (let y = 1; y < 15; y++) for (let x = 1; x < 15; x++) { const u = x - 7.5, v = y - 7.5, d = Math.hypot(u, v); if (d < 5.3) px.set(x, y, d > 4.3 ? (u + v < -2 ? 'w' : u + v < 3 ? 'X' : 'x') : d > 3.5 && u + v < -3.4 ? 'I' : 'k'); }
    const k = f - 12; if (k >= 0 && k < 7) { const big = k > 1 && k < 5; px.set(11, 5, 'w').set(10, 4, 'w'); if (big) px.stamp(9, 2, ['..X..', '.XwX.', 'XwwwX', '.XwX.', '..X..']); }
  });

  /* The shadow of the earth lies on the moon and makes it red; it moves off, and comes back. */
  const SEA = rows(`
    ....aaaaaa....
    ..aaaaaaaaab..
    .aaaabbaaaaab.
    .aabbbaaaaaab.
    aaabbcaabbaabb
    aaaabaaabcaabb
    aaaaaaaaaaaabb
    aabaaaaabaabbb
    aabbaabbcbaabb
    aaaaaabbbaabbc
    .abaabaaaabbc.
    .aabbbaaabbbc.
    ..bbaabbbbcc..
    ....bbbccc....`);
  light('sky_redmoon', 34, 130, (px, f) => {
    const k = f - 10, cx = k < 0 ? 7.5 : k < 12 ? 7.5 + k * 1.5 : -9 + (k - 12) * 1.5; for (let y = 0; y < 14; y++) for (let x = 0; x < 14; x++) { const c = SEA[y][x]; if (c === '.') continue; const lit = Math.hypot(x + 1 - cx, (y - 6.5) * 0.7) > 9.6, i = 'abc'.indexOf(c); px.set(x + 1, y + 1, lit ? 'w12'[i] : x + y < 7 && !i ? 's' : x + y > 20 ? 'qqp'[i] : 'rqp'[i]); } px.outline();
  });

  /* One star after the other falls. */
  light('sky_shower', 24, 100, (px, f) => {
    night(px, 'llllm'); [[3, 5], [12, 12], [7, 13], [10, 8], [2, 10]].forEach(([x, y], i) => px.set(x, y, mod(f + i * 5, 24) < 4 ? 'w' : 'n'));
    [[13, 2, 0], [7, 1, 3], [16, 7, 21], [10, 0, 12], [4, 2, 14], [15, 3, 9]].forEach(([x, y, k]) => { const t = mod(f + 6 - k, 24); if (t > 12) return; ['w', 'X', 'x', 'O', 'o', 'n'].forEach((c, j) => { const q = t - j, u = Math.round(x - q), v = Math.round(y + q); if (q < 0 || u < 1 || u > 14 || v < 1 || v > 14 || '.k'.includes(px.get(u, v))) return; px.set(u, v, c); if (!j && !'.k'.includes(px.get(u + 1, v))) px.set(u + 1, v, 'X'); if (!j && !'.k'.includes(px.get(u, v - 1))) px.set(u, v - 1, 'X'); }); });
  });

  /* A curtain of light over a dark wood: its hem is the brightest, and it fades upward in long rays. */
  light('sky_lights', 16, 150, (px, f) => {
    night(px, 'l'); const t = f / 16 * TAU; [[2, 3], [12, 2], [7, 2]].forEach(([x, y], i) => px.set(x, y, (f + i * 5) % 16 < 3 ? 'w' : 'n'));
    for (let x = 1; x < 15; x++) { const hem = Math.round(9.2 + Math.sin(x * 0.55 + t) * 1.7), high = 6.2 + Math.sin(x * 1.7 + 1) * 1.3 + Math.sin(x * 0.8 - t) * 1.2; for (let j = 0; j < high; j++) { const y = hem - j, c = px.get(x, y); if (c === '.' || c === 'k') continue; const q = j / high; px.set(x, y, j === 0 ? 'H' : q < 0.3 ? 'j' : q < 0.48 ? 'i' : q < 0.66 ? 'F' : q < 0.84 ? 'z' : 'y'); } }
    [2, 3, 2, 1, 2, 1, 1, 2, 1, 2, 3, 4, 3, 2].forEach((h, i) => { for (let y = 15 - h; y < 15; y++) if (px.get(i + 1, y) !== '.') px.set(i + 1, y, y === 14 && i % 3 ? 'I' : 'k'); });
  });

  /* Somebody draws lines from star to star, and there it is: a picture nobody has seen before. */
  const STARS = [[2, 6], [5, 10], [8, 7], [11, 3], [13, 9], [10, 13]], WAYS = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 1]];
  light('sky_sign', 36, 120, (px, f) => {
    night(px, 'llll'); [[4, 3], [7, 13], [13, 5], [3, 12]].forEach(([x, y], i) => px.set(x, y, mod(f + i * 7, 36) < 5 ? 'o' : 'm'));
    const drawn = f < 12 ? 99 : (f - 14) / 3; WAYS.forEach(([a, b], i) => { const part = Math.min(1, drawn - i); if (part <= 0) return; const p = STARS[a], q = STARS[b], n = Math.max(Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1])); for (let k = 1; k < n * part; k++) px.set(p[0] + (q[0] - p[0]) * k / n, p[1] + (q[1] - p[1]) * k / n, 'A'); });
    STARS.forEach(([x, y], i) => { const big = i % 2 === 0 || Math.floor(drawn) === i; px.set(x, y, 'w'); if (big) [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([u, v]) => { const c = px.get(x + u, y + v); if (c !== '.' && c !== 'k') px.set(x + u, y + v, 'x'); }); });
  });
})();
