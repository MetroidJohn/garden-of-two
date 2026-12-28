/* Garden of Two — buildings, part 13: the places people think of once there is a climate, a law, a flood and a neighbor to write to (design/MORE.md).
   A town hall, a courthouse, a post house, a greenhouse, a dike, a dam, a treadwheel crane, a house on stilts, an ice house, a storm cellar, a cistern, a law stone, a wrestling ring, a fish pond, a tree nursery,
   a fire pump, a siren, a weather radar and a recycling yard. Each one draws its own line and its own snow. */
(function () {
  'use strict';
  const B = G._.brush, hash = G.hash, noise = B.noise, clamp = B.clamp, lay = G._.lay, TAU = B.TAU, kind = o => Math.min(3, Math.floor((o.v || 0) * 4));
  const STONE = 'w12345Ik', st = n => STONE[n < 0 ? 0 : n > 7 ? 7 : Math.round(n)];

  /* ================================================================ what several of them are made of */
  /* Grass where something meets the ground, in the colors of the season. list: [[x, y, which of four tufts], ...] */
  const TUFTS = [['..i...j.', 'i.hi.ih.', '.ihgihg.', '..ghgg..'], ['.j..i..', '..ihi.i', 'i.hgih.', '..ggg..'], ['..j.', 'i.i.', '.hhi', '.gg.'], ['...j...', '.i.h.i.', 'jhi.hih', '.ihghh.', '..ggg..']], TURN = [null, null, { j: 'E', i: 'e', h: 'd', g: 'c' }, { j: 'w', i: 'w', h: '1', g: '2' }];
  const grass = (px, o, list) => { list.forEach(([x, y, n]) => { const m = TURN[o.season], t = TUFTS[n & 3]; t.forEach((l, j) => { for (let i = 0; i < l.length; i++) if (l[i] !== '.') px.set(x - (l.length >> 1) + i, y - t.length + 1 + j, m ? m[l[i]] : l[i]); }); }); return px; };
  /* Light on whatever is near a lamp at night: warm right beside it, a little lighter farther away. (js/65-builds-9.js uses it as well, and `extra` below.) */
  const shine = G._.shine = (px, cx, cy, r) => { for (let y = Math.floor(cy - r); y <= cy + r; y++) for (let x = Math.floor(cx - r * 1.2); x <= cx + r * 1.2; x++) { const d = Math.hypot((x - cx) / 1.2, y - cy) / r + ((x + y) & 1) * 0.06, c = px.get(x, y); if (c !== '.' && d <= 1) px.set(x, y, d < 0.42 ? B.WARM[c] || c : B.LIT[c] || c); } return px; };
  /* A round column with its foot and its head, w wide. */
  function column(px, x, y0, y1, w, t) { t = t || 'w1124'; for (let y = y0; y <= y1; y++) for (let i = 0; i < w; i++) px.set(x + i, y, t[Math.min(4, Math.floor(i / w * 5))]); return px.rect(x - 1, y0, w + 2, 1, 'w').rect(x - 1, y0 + 1, w + 2, 1, '2').rect(x + w, y0, 1, 2, '3').rect(x - 1, y1 - 1, w + 2, 1, '1').rect(x - 1, y1, w + 2, 1, '3').rect(x + w, y1 - 1, 1, 2, '4'); }
  /* A flight of steps toward us, n of them, h high each, wider from step to step. y: the top of the first. swept: in winter somebody has cleared the middle. */
  function stairs(px, x0, x1, y, n, h, by, cold) { for (let k = 0; k < n; k++) { const a = x0 - k * by, b = x1 + k * by; for (let x = a; x <= b; x++) for (let j = 0; j < h; j++) { const snow = cold && j < h - 1 && (x < a + (x1 - x0) * 0.2 || x > b - (x1 - x0) * 0.2) && noise(x / 3, k, 7) > 0.25; px.set(x, y + k * h + j, snow ? (j ? 'O' : 'w') : j === 0 ? 'w' : j === h - 1 ? (k === n - 1 ? '5' : '4') : x > b - 4 ? '4' : B.mod(x * 3 + k * 7, 31) < 2 ? '4' : '2'); } } return px; }
  /* A row of small turned posts under a rail. */
  function balusters(px, x0, x1, y, h, cold) { for (let x = x0; x <= x1; x++) { const k = (x - x0) % 3; for (let j = 2; j < h - 1; j++) px.set(x, y + j, k === 0 ? 'w' : k === 1 ? '2' : '5'); px.set(x, y, 'w').set(x, y + 1, '2').set(x, y + h - 1, '1').set(x, y + h, '3'); } if (cold) px.rect(x0, y - 1, x1 - x0 + 1, 1, 'w'); return px; }
  /* A tall window with a round top, w x h on the outside, in a frame of stone; sill below it. */
  function archWindow(px, x, y, w, h, lit, t, cold) {
    t = t || 'w13'; const r = w / 2; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const u = i + 0.5 - r, v = r - j - 0.5, d = v > 0 ? Math.hypot(u, v) : Math.abs(u); if (d > r) continue; if (d > r - 1.1) { px.set(x + i, y + j, u + (v > 0 ? -v : 0) < 0 ? t[0] : t[2]); continue; } const g = i + j; px.set(x + i, y + j, lit ? (g < 5 ? 'X' : j > h * 0.72 ? 'v' : 'x') : j < r - 1 || i === 1 ? 'l' : g % 11 === 6 || g % 11 === 7 ? 'o' : g % 11 === 9 ? 'n' : 'm'); }
    for (let j = 1; j < h; j++) if (w > 6) px.set(x + Math.floor(r) - (w % 2 ? 0 : 1), y + j, lit ? 't' : t[1]); for (let k = 1; k * 5 + r < h - 1; k++) px.rect(x + 1, Math.round(y + r) + k * 5 - 2, w - 2, 1, lit ? 't' : t[1]); return px.rect(x - 1, y + h, w + 2, 1, cold ? 'w' : t[0]).rect(x - 1, y + h + 1, w + 2, 1, t[2]);
  }
  /* The face of a clock, r wide, with a ring of gold. at: where its hands are, 0 to 12. */
  function clock(px, cx, cy, r, at, lit) {
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) { const d = Math.hypot(x, y); if (d > r + 0.3) continue; px.set(cx + x, cy + y, d > r - 0.8 ? (x + y < -1 ? 'x' : x + y > 2 ? 't' : 'v') : lit ? (d > r - 2 ? 'x' : 'X') : d > r - 1.9 && x + y > 1 ? '1' : 'w'); }
    [[0, -1], [1, 0], [0, 1], [-1, 0]].forEach(([a, b]) => px.set(cx + a * (r - 2), cy + b * (r - 2), '4')); const m = (at % 1) * TAU, h = at / 12 * TAU; for (let i = 0; i <= r - 2; i++) px.set(cx + Math.sin(m) * i, cy - Math.cos(m) * i, 'I'); for (let i = 0; i <= r - 3.6; i++) px.set(cx + Math.sin(h) * i, cy - Math.cos(h) * i, 'q'); return px.set(cx, cy, 'I');
  }
  /* A dome in ribs, its lower edge at y, rx to each side and h high. ramp: six tones, dark to light. */
  function dome(px, cx, y, rx, h, ramp, cold, seed) { ramp = B.RAMP[ramp] || ramp; for (let j = 0; j <= h; j++) for (let x = Math.ceil(cx - rx); x <= cx + rx; x++) { const v = j / (h + 0.6), w = Math.sqrt(1 - v * v) * rx, u = (x - cx) / Math.max(0.5, w); if (Math.abs(u) > 1.02) continue; const a = Math.asin(clamp(u, -1, 1)) / Math.PI + 0.5, k = B.mod(a * 9, 1), lie = cold && v > 0.4 + noise(x / 3, 1, seed || 3) * 0.25; let i = u < -0.75 ? 3 : u < 0 ? 4 : u < 0.5 ? 3 : u < 0.85 ? 2 : 1; if (k < 0.16) i += 1; else if (k > 0.86) i -= 1; if (j < 2) i -= 1; px.set(x, y - j, lie ? (u > 0.6 ? '2' : u > 0.2 ? '1' : 'w') : ramp[clamp(i, 0, 5)]); } return px; }
  /* A clipped bush in a pot. */
  const POT = ['tJJttW', '.VWWV.', '.JttW.', '.tWWV.', '..VV..'];
  const potted = (px, o, x, y, r) => { lay(px, q => q.stamp(x - 3, y - 4, POT)); if (o.season === 3) lay(px, q => q.leaves([[x, y - 5 - r, r, r]], 5, 'ffghh').rect(x - 2, y - 5 - r * 2, 4, 1, 'w').rect(x - 3, y - 4 - r * 2, 5, 1, 'w').set(x + 2, y - 4 - r * 2, 'O')); else lay(px, q => q.leaves([[x, y - 5 - r, r, r]], 5, o.season === 2 ? 'fghie' : 'fghij')); return px; };
  /* Somebody, as large as everybody else, for whoever stands on a balcony, in a wheel or behind a counter. n: which of four. */
  const FOLK = [{ sex: 'f', hair: 4, dye: 3, skin: 1, style: 2 }, { sex: 'm', hair: 2, dye: 1, skin: 1, style: 1, beard: 1 }, { sex: 'm', hair: 6, dye: 5, skin: 2, style: 3, beard: 1 }, { sex: 'f', hair: 3, dye: 6, skin: 3, style: 4 }];
  const extra = G._.extra = (n, o) => { const q = FOLK[n & 3]; return G._.personPx({ id: 900 + n, sex: q.sex, look: { skin: q.skin, hair: q.hair, style: q.style, eyes: 0, beard: q.beard || 0, dye: q.dye }, wear: { id: o.wear || 'dyed_clothes', since: 0 }, tool: o.tool, trait: {}, need: {} }, Object.assign({ move: 'stand', dir: 0, stage: 'adult' }, o)); };
  /* A pigeon: 0 looks, 1 pecks, 2 struts, 3 takes off. */
  const PIGEON = [['..44..', '.wkv..', '.FD...', '45544.', '.II554', '..s...'], ['......', '......', '..554.', '.5II54', 'FD455.', 'vk..s.'], ['...44.', '..wkv.', '.DF5..', '45545.', '4II55.', '.s....'], ['I..I..', '45.I5.', '.45I54', '..FD4k', '455I..', '......']], pigeon = (px, x, y, k, white) => lay(px, q => { q.stamp(x, y, PIGEON[k]); if (white) q.swap({ 4: 'w', 5: '1', I: '3', F: 'w', D: '2' }); });

  /* ================================================================ the town hall: a wide stair, a balcony on four columns, tall windows, and over everything a clock, a bell and a flag */
  const HALL = { roof: ['tile', 'blue', 'teal', 'slate'], cloth: ['srq', 'onm', 'HFD', 'xvt'], door: ['srq', 'onm', 'HFD', 'dcb'], flag: ['pqrsS', 'lmnoO', 'fDFHO', 'tuvxX'] };
  function townHall(px, o) {
    const n = kind(o), cold = o.season === 3, night = o.night, ramp = B.RAMP[HALL.roof[n]], cloth = HALL.cloth[n]; let x, y;
    /* the main house: two floors of plaster between corners of cut stone */
    px.plaster(5, 58, 54, 48, 0, 3 + n); for (y = 58; y < 104; y++) { const k = Math.floor((y - 58) / 4) & 1; for (x = 0; x < (k ? 5 : 4); x++) px.set(5 + x, y, (y - 58) % 4 === 3 ? '3' : x === (k ? 4 : 3) ? '2' : x === 0 ? 'w' : '1').set(58 - x, y, (y - 58) % 4 === 3 ? '4' : x === 0 ? '4' : x === (k ? 4 : 3) ? '2' : '3'); }
    px.rect(4, 80, 56, 1, 'w').rect(4, 81, 56, 1, '1').rect(4, 82, 56, 1, '3').shade(5, 83, 54, 1); px.stones(4, 101, 59, 107, 4, 21).rect(4, 100, 56, 1, '1');
    [[11, 0], [46, 1]].forEach(([a, k]) => { archWindow(px, a, 85, 8, 14, night, 'w13', cold); px.rect(a - 1, 62, 10, 16, '1').rect(a - 1, 62, 10, 1, 'w').rect(a + 8, 63, 1, 15, '3').window(a, 63, 8, 14, { panes: 2, bars: 2, lit: night, frame: '123', sill: false }); if (cold) px.rect(a - 1, 78, 10, 1, 'w').rect(a - 1, 79, 10, 1, '2'); else px.flowerbox(a - 1, 78, 10, 7 + k + n, 0); });
    px.shade(5, 58, 54, 3);
    /* the roof in its whole plane, with two small dormers */
    const L = y => 13 - Math.round((y - 38) * 0.62), roof = (a, b) => a >= L(b) && a <= 63 - L(b); lay(px, q => { q.tiles(0, 38, 63, 56, roof, ramp, 31); for (x = L(38); x <= 63 - L(38); x++) q.set(x, 37, ramp[x % 6 ? 5 : 3]).set(x, 38, ramp[2]); for (y = 39; y < 57; y++) q.set(L(y), y, ramp[5]).set(63 - L(y), y, ramp[1]); if (cold) q.snowed(0, 37, 63, 56, roof, 5 + n); q.rect(3, 57, 58, 1, cold ? 'w' : '1').rect(3, 58, 58, 1, '3'); });
    [[10, 0], [48, 1]].forEach(([a]) => lay(px, q => { q.rect(a, 46, 7, 9, 'U').rect(a + 6, 47, 1, 8, 'Z').window(a + 1, 47, 5, 7, { panes: 1, lit: night, frame: '123', sill: false }); for (y = 0; y < 4; y++) q.rect(a + 3 - y, 42 + y, 1 + y * 2, 1, cold ? 'w' : ramp[4]).set(a + 3 + y, 42 + y, cold ? '1' : ramp[2]); q.rect(a - 1, 46, 9, 1, cold ? 'w' : ramp[1]); }));
    /* the shadow of the tower and of the middle part */
    for (y = 40; y < 57; y++) px.shade(43, y, 3 + ((y - 40) >> 2), 1); for (y = 60; y < 100; y++) px.shade(45, y, 5, 1);
    /* the tower: clock, bell, dome */
    lay(px, q => { q.plaster(22, 32, 20, 20, 0, 11); for (y = 32; y < 50; y++) q.set(22, y, 'w').set(23, y, y % 4 === 3 ? '2' : '1').set(24, y, y % 4 === 3 ? '3' : '1').set(41, y, '4').set(40, y, y % 4 === 3 ? '4' : '3').set(39, y, y % 4 === 3 ? '3' : '2'); q.rect(20, 30, 24, 1, cold ? 'w' : 'w').rect(20, 31, 24, 1, '1').rect(20, 32, 24, 1, '3').shade(22, 33, 20, 1); });
    clock(px, 32, 40, 6, 10.17, night);
    lay(px, q => { q.rect(23, 18, 18, 12, night ? 'V' : 'k'); if (night) q.rect(27, 20, 10, 10, 'W').rect(29, 22, 6, 6, 'u'); q.rect(23, 28, 18, 2, '2').rect(23, 28, 18, 1, '1'); [23, 29, 34, 39].forEach((a, k) => { q.rect(a, 18, 2, 10, k > 2 ? '3' : 'w').rect(a + 1, 18, 1, 10, k > 2 ? '4' : '2'); }); q.rect(22, 17, 20, 1, 'w').rect(22, 18, 20, 1, '3'); });
    lay(px, q => { dome(q, 31.5, 16, 10, 8, ramp, cold); q.rect(30, 5, 4, 3, 'x').rect(32, 6, 2, 2, 'v').rect(31, 4, 2, 1, 'X'); }); lay(px, q => q.rect(31, 0, 1, 5, 'e').rect(32, 0, 1, 5, 'b'));
    /* the middle part stands forward: a gable with a wreath of gold, a window as high as a door, and the balcony */
    lay(px, q => { q.plaster(19, 56, 26, 27, 0, 8).rect(19, 56, 2, 27, 'w').rect(43, 56, 2, 27, '2'); for (y = 0; y < 10; y++) { const h = Math.round(1 + y * 1.55); q.rect(32 - h, 47 + y, h * 2, 1, y > 2 ? 'U' : '1'); for (x = 0; x < 3; x++) q.set(31 - h - x + 1, 47 + y, cold ? 'w' : 'w12'[x === 0 ? 2 : x === 1 ? 1 : 0]).set(32 + h + x - 1, 47 + y, cold ? '1' : x === 0 ? '2' : '3'); } q.rect(16, 57, 32, 1, 'w').rect(16, 58, 32, 1, '2').rect(16, 59, 32, 1, '4'); });
    px.stamp(29, 50, ['.ixxi.', 'ixvvxi', 'hv..vh', '.hvvh.']).rect(25, 60, 14, 23, '1').rect(25, 60, 14, 1, 'w').rect(38, 61, 1, 22, '3').window(26, 61, 12, 21, { panes: 2, bars: 2, lit: night, frame: '123', sill: false }); [[20, 0], [40, 1]].forEach(([a, k]) => { for (y = 61; y < 78; y++) for (x = 0; x < 4; x++) if (y < 76 || (x > 0 && x < 3) || (y < 77)) px.set(a + x, y, y === 61 ? 'x' : y === 67 || y === 71 ? 'x' : cloth[Math.min(2, x + (k ? 1 : 0) - (x > 2 ? 1 : 0))]); });       // cloth in the colors of the house
    /* the way in, dark behind the columns */
    px.rect(18, 83, 28, 24, 'Z'); px.shade(18, 83, 28, 24); px.rect(24, 82, 16, 25, '1').rect(39, 83, 1, 24, '3').door(25, 82, 14, 25, { arch: 1, ramp: HALL.door[n], lit: night, step: false }); px.shade(18, 83, 28, 4);
    lay(px, q => { q.rect(15, 80, 34, 1, 'w').rect(15, 81, 34, 1, '1').rect(15, 82, 34, 1, '3'); balusters(q, 16, 47, 73, 7, cold); q.rect(15, 72, 3, 9, '1').rect(15, 72, 3, 1, 'w').rect(17, 73, 1, 8, '3').rect(46, 72, 3, 9, '2').rect(46, 72, 3, 1, 'w').rect(48, 73, 1, 8, '4'); });
    [17, 42].forEach(a => lay(px, q => column(q, a, 83, 106, 4))); [22, 38].forEach((a, k) => lay(px, q => column(q, a - (k ? 0 : 0), 83, 106, 3)));
    [[14, 0], [49, 1]].forEach(([a]) => { px.rect(a, 86, 1, 2, '5'); if (night) shine(px, a, 91, 8); px.lantern(a - 2, 88, night); });
    lay(px, q => stairs(q, 14, 49, 107, 3, 3, 3, cold)); [[9, 0], [54, 1]].forEach(([a]) => potted(px, o, a, 114, 4));
    grass(px, o, [[4, 115, 1], [60, 115, 2]]);
  }

  /* ================================================================ the courthouse: a high stair, six columns, a gable with the scales in it, a copper dome gone green, and on top of it the scales themselves, that never quite come to rest */
  const COURT = { door: ['dcb', 'HFD', 'srq', 'onm'], dome: ['teal', 'teal', 'blue', 'gold'] };
  /* A pair of scales in gold, tip: how far they lean, -2 to 2. */
  function scales(px, cx, y, tip) { lay(px, q => { q.rect(cx, y, 1, 14, 'x').rect(cx + 1, y, 1, 14, 't').set(cx, y - 1, 'X').set(cx + 1, y - 1, 'v').rect(cx - 2, y + 13, 6, 1, 'v').rect(cx - 3, y + 14, 8, 1, 'u'); for (let i = -8; i <= 9; i++) q.set(cx + i, y + 2 + Math.round(tip * i / 8), i < 0 ? 'X' : i > 5 ? 'v' : 'x').set(cx + i, y + 3 + Math.round(tip * i / 8), 'u'); [[-8, -tip], [9, tip]].forEach(([a, d]) => { const b = y + 3 + d; q.set(cx + a, b + 1, 'e').set(cx + a - 1, b + 2, 'e').set(cx + a + 1, b + 2, 'c').set(cx + a - 2, b + 3, 'e').set(cx + a + 2, b + 3, 'c').rect(cx + a - 3, b + 4, 7, 1, 'x').rect(cx + a - 2, b + 5, 5, 1, 'u'); }); }); return px; }
  function courthouse(px, o) {
    const n = kind(o), cold = o.season === 3, night = o.night, brick = (x, y, w, h) => { px.bricks(x, y, x + w - 1, y + h - 1, 5 + n); return px; }; let x, y;
    /* the house behind: brick in two wings with a tall window each */
    brick(5, 50, 54, 32); px.stones(4, 78, 59, 82, 5, 3).rect(4, 47, 56, 1, cold ? 'w' : 'w').rect(4, 48, 56, 1, '1').rect(4, 49, 56, 1, '3').shade(5, 50, 54, 2); for (y = 50; y < 78; y++) { const k = Math.floor((y - 50) / 4) & 1; for (x = 0; x < (k ? 4 : 3); x++) px.set(5 + x, y, (y - 50) % 4 === 3 ? '3' : x ? '1' : 'w').set(58 - x, y, (y - 50) % 4 === 3 ? '4' : x ? '3' : '4'); }
    balusters(px, 5, 58, 42, 5, cold);
    /* the drum and the dome */
    lay(px, q => { for (y = 34; y < 45; y++) for (x = 17; x < 47; x++) { const u = (x - 31.5) / 15; q.set(x, y, y === 34 ? (u > 0.5 ? '1' : 'w') : y === 35 ? '3' : st((u < -0.7 ? 0.6 : u < 0.1 ? 1 : u < 0.6 ? 2 : 3))); } for (let k = 0; k < 6; k++) { const a = 19 + k * 5 - (k > 2 ? 1 : 0) + (k > 4 ? 0 : 0); q.rect(a, 37, 3, 7, night ? 'x' : 'm').rect(a, 37, 3, 1, night ? 'v' : 'l').set(a, 38, night ? 'X' : 'o').set(a, 39, night ? 'w' : 'o'); } });
    lay(px, q => { dome(q, 31.5, 33, 15, 14, COURT.dome[n], cold, 4); q.rect(28, 16, 8, 3, '1').rect(28, 16, 8, 1, 'w').rect(33, 17, 3, 2, '3').rect(29, 19, 6, 1, '4'); });
    /* the porch: dark behind six columns, the door, the gable with its picture */
    px.rect(13, 55, 38, 28, 'Z'); px.shade(13, 55, 38, 28); [[16, 0], [42, 1]].forEach(([a]) => archWindow(px, a, 60, 6, 15, night, '234', false)); px.rect(25, 56, 14, 26, '1').rect(38, 57, 1, 25, '3').door(26, 56, 12, 26, { ramp: COURT.door[n], lit: night, step: false, pane: true }); px.shade(13, 55, 38, 5);
    for (y = 52; y < 79; y++) px.shade(53, y, 4, 1);
    lay(px, q => { q.rect(9, 48, 46, 7, '1').rect(9, 48, 46, 1, 'w').rect(9, 50, 46, 1, '2').rect(9, 54, 46, 1, '3').rect(50, 49, 5, 6, '3'); for (x = 11; x < 50; x += 4) q.set(x, 52, '3').set(x + 1, 52, '3'); for (y = 0; y < 14; y++) { const h = 1 + y * 1.75; for (x = Math.ceil(31.5 - h); x <= 31.5 + h; x++) { const e = h - Math.abs(x - 31.5); q.set(x, 35 + y, e < 1.4 ? (x < 32 ? (cold ? 'w' : 'w') : cold ? 'w' : '2') : e < 3 ? (x < 32 ? (cold ? 'w' : '1') : '3') : y > 11 ? '1' : ['D', 'l', 'D', 'p'][n]); } } });
    lay(px, q => q.stamp(26, 41, ['.....xv....', '.xXxxxvvvu.', '.x...xv..u.', 'xXv..xv.xvu', '.v..xXvu.u.'].map(r => r))); px.set(31, 40, 'X');
    [11, 17, 23, 38, 44, 50].forEach((a, k) => lay(px, q => column(q, a, 55, 82, 3, k > 4 ? '12234' : 'w1124')));
    lay(px, q => stairs(q, 9, 54, 83, 4, 3, 2, cold));
    /* what stands on both sides of the stair: a block of stone with a bowl of light on it */
    [[1, 0], [55, 1]].forEach(([a, k]) => { lay(px, q => q.rect(a, 80, 8, 14, k ? '2' : '1').rect(a, 80, 8, 1, 'w').rect(a, 81, 8, 1, '1').rect(a + 6, 82, 2, 12, k ? '4' : '3').rect(a + 1, 84, 4, 6, k ? '3' : '2').rect(a + 1, 84, 4, 1, '4').rect(a, 93, 8, 1, '4')); if (night) shine(px, a + 3.5, 74, 10); lay(px, q => q.rect(a + 2, 77, 4, 3, '4').rect(a + 2, 77, 1, 3, '2').rect(a, 75, 8, 2, 't').rect(a, 75, 3, 2, 'J').rect(a + 6, 75, 2, 2, 'V')); if (!night) px.rect(a + 1, 74, 6, 1, cold ? 'w' : 'a'); });
    scales(px, 31, 2, 0); grass(px, o, [[2, 95, 2], [61, 95, 1]]);
  }

  /* ================================================================ the post house: a counter to the street, pigeons that know the way home under the gable, a horn over the door, and a horse that waits for the next bag */
  const POST = { roof: ['blue', 'slate', 'teal', 'tile'], door: ['dcb', 'srq', 'HFD', 'onm'] }, HORN = ['.xvv....', 'xX..v...', 'xv..vxvu', '.xXvvvvu', '..vuu.vu'];
  function hole(px, x, y, lit) { return px.rect(x, y, 4, 5, 'k').set(x, y, 'c').set(x + 3, y, 'c').rect(x, y + 3, 4, 2, lit ? 'u' : 'a').rect(x - 1, y + 5, 6, 1, 'E').rect(x - 1, y + 6, 6, 1, 'b'); }
  function postHouse(px, o) {
    const n = kind(o), cold = o.season === 3, night = o.night, ramp = B.RAMP[POST.roof[n]]; let x, y, i;
    /* below: a wall of field stones with the counter, the door and the place of the horse */
    px.rubble(4, 54, 46, 82, 11 + n); px.post(4, 54, 81, 2, 'dcb').post(45, 54, 81, 2, 'cba'); px.rect(33, 58, 12, 24, 'k').rect(33, 74, 12, 8, 'a'); for (y = 58; y < 82; y++) px.set(32, y, 'd').set(33, y, 'b').set(44, y, 'c'); px.rect(32, 57, 14, 1, 'e').rect(32, 58, 14, 1, 'c'); if (night) px.rect(34, 59, 10, 3, 'V');
    px.rect(5, 60, 14, 13, 'c').rect(5, 60, 14, 1, 'e').rect(6, 61, 12, 11, night ? 'v' : 'a').rect(6, 61, 12, 2, night ? 'u' : 'k'); [[7, 64, 'w'], [9, 65, 'Y'], [13, 64, 'e'], [15, 65, 'w']].forEach(q => px.rect(q[0], q[1], 2, 3, q[2])); px.rect(6, 68, 12, 1, 'c').rect(6, 69, 12, 3, night ? 't' : 'b');       // pigeonholes for letters at the back
    px.door(20, 56, 12, 25, { ramp: POST.door[n], lit: night, step: false, pane: false }); px.rect(19, 81, 14, 1, '1').rect(19, 82, 14, 1, '3'); px.shade(4, 54, 43, 3);
    /* the roof in its whole plane */
    const L = b => 5 - Math.round((b - 20) * 0.2), roof = (a, b) => a >= L(b) && a <= 50 - L(b); lay(px, q => { q.tiles(0, 20, 50, 51, roof, ramp, 23); for (x = 5; x < 46; x++) q.set(x, 19, ramp[x % 6 ? 5 : 3]).set(x, 20, ramp[2]); for (y = 21; y < 52; y++) q.set(L(y), y, ramp[5]).set(50 - L(y), y, ramp[1]); if (cold) q.snowed(0, 19, 50, 51, roof, 6 + n); q.rect(0, 52, 51, 1, cold ? '1' : 'c').rect(0, 53, 51, 1, 'a'); });
    for (y = 22; y < 50; y++) for (x = 0; x < 5; x++) if (roof(41 + x, y) && y > 26 + x) px.shadeAt(41 + x, y);
    lay(px, q => { q.stones(38, 8, 45, 24, 3, 5).rect(43, 8, 3, 17, '4').rect(37, 6, 10, 3, '2').rect(37, 6, 10, 1, cold ? 'w' : '1').rect(45, 7, 2, 2, '4').rect(39, 6, 6, 1, 'I'); });
    /* the gable stands forward on the ends of its beams: plaster, timber, and the holes of the pigeons */
    lay(px, q => { for (y = 10; y < 52; y++) for (x = 10; x < 41; x++) if (Math.abs(x - 25) <= (y - 9.4) * 0.95) q.set(x, y, noise(x / 6, y / 4, n) > 0.8 ? 'Y' : 'U'); q.rect(10, 50, 31, 4, 'c'); for (x = 10; x < 41; x++) q.set(x, 50, 'e').set(x, 53, 'a'); for (x = 12; x < 40; x += 5) q.rect(x, 51, 2, 2, 'd'); });
    px.post(10, 28, 49, 2).post(39, 28, 49, 2, 'cba').rail(12, 38, 36, 2).post(24, 37, 49, 2).brace(13, 48, 22, 39).brace(37, 48, 28, 39); hole(px, 23, 20, night); [15, 23, 31].forEach(a => hole(px, a, 28, night && a > 20)); px.shade(12, 38, 28, 1);
    lay(px, q => { for (y = 0; y < 19; y++) for (i = 0; i < 5; i++) { const h = Math.round(y * 0.96); q.set(25 - h - i + 1, 9 + y, cold ? (i > 1 ? 'w' : 'O') : i === 4 ? ramp[5] : i === 3 ? ramp[4] : i === 2 ? ramp[y % 4 ? 3 : 1] : i ? 'c' : 'a').set(25 + h + i, 9 + y, cold ? (i > 1 ? '1' : '2') : i === 4 ? ramp[1] : i === 3 ? ramp[2] : i === 2 ? ramp[y % 4 ? 2 : 0] : i ? 'b' : 'a'); } }); px.rect(24, 6, 3, 4, 'c').rect(24, 6, 1, 4, 'd').rect(24, 6, 3, 1, cold ? 'w' : 'e');
    /* the flap over the counter, the board one leans on, letters, a parcel; the red box for whoever comes at night */
    lay(px, q => { for (y = 0; y < 5; y++) for (x = 0; x < 17; x++) q.set(4 + x - (y >> 1), 57 + y, x % 6 < 3 ? (y === 4 ? 'q' : 'r') : y === 4 ? '1' : 'w'); if (cold) q.rect(4, 56, 16, 1, 'w'); }); px.shade(6, 62, 12, 2);
    lay(px, q => { q.rect(3, 73, 17, 1, cold ? 'w' : 'E').rect(3, 74, 17, 1, 'd').rect(3, 75, 17, 1, 'b').rect(5, 76, 1, 4, 'c').rect(17, 76, 1, 4, 'b'); }); px.rect(5, 72, 4, 1, 'w').rect(6, 71, 4, 1, '1').set(7, 72, 'r');
    lay(px, q => { q.rect(1, 70, 7, 12, 'r').rect(1, 70, 2, 12, 's').rect(6, 70, 2, 12, 'q').rect(0, 68, 9, 2, 'r').rect(0, 68, 4, 1, 's').rect(1, 67, 7, 1, 's').rect(2, 72, 4, 1, 'k').rect(2, 75, 4, 3, 'U').rect(2, 75, 4, 1, 'w').set(3, 76, 'r').set(4, 76, 'r'); if (cold) q.rect(1, 66, 6, 1, 'w'); });
    lay(px, q => { q.stamp(11, 75, ['EEEqEEEd', 'eeeqeeec', 'qqqqqqqp', 'eeeqeeec', 'eeeqeeec', 'dddpdddb', 'cccpcccb']); });
    px.rect(31, 55, 1, 3, 'I').rect(28, 55, 4, 1, 'I'); grass(px, o, [[3, 83, 2], [24, 83, 2], [46, 83, 1]]);
  }

  /* ================================================================ the greenhouse: summer behind glass. In winter it is the only green thing there is */
  const CROP = [                                                               // up a string: tomatoes, oranges, cotton, pepper, vines, flowers
    { t: 'jihg', f: ['s', 'r', 'q'] }, { t: 'jihg', f: ['x', 'v', 'u'] }, { t: 'jihg', f: ['w', 'w', '2'] }, { t: 'ihgf', f: ['r', 'q', 'p'] }, { t: 'jihg', f: ['A', 'z', 'y'] }, { t: 'jihg', f: ['B', 'C', 'q'] }];
  function crop(px, x, y, h, k, o, sway) { const c = CROP[k % 6], young = o.season === 0; for (let j = 0; j < h; j++) { const a = x + Math.round(Math.sin(j * 0.8 + k) * 0.8) + (sway && j > h * 0.5 ? sway : 0); px.set(a, y - j, 'g'); if (j % 3 === 1 && j < h - 1) { const d = (j / 3 | 0) & 1 ? 1 : -1; px.set(a + d, y - j, c.t[1]).set(a + d * 2, y - j - 1, c.t[0]).set(a + d * 2, y - j, c.t[2]).set(a + d, y - j - 1, c.t[1]).set(a - d, y - j - 1, c.t[2]); if (j > 3 && !(young && j > 6) && hash(j, k, 5) < 0.75) px.set(a - d, y - j, c.f[0]).set(a - d + (d > 0 ? -1 : 1), y - j, c.f[1]).set(a - d, y - j + 1, c.f[1]).set(a - d + (d > 0 ? -1 : 1), y - j + 1, c.f[2]); } } return px.set(x, y - h, c.t[0]).set(x + 1, y - h + 1, c.t[1]).set(x - 1, y - h + 1, c.t[1]); }
  const GLASSY = { day: 'nooO', night: 'uvxX' };
  function greenhouse(px, o) {
    const n = kind(o), cold = o.season === 3, night = o.night; let x, y, k;
    /* what is inside, seen through the panes: air, plants in their rows, the path in the middle */
    px.rect(4, 34, 56, 28, night ? 'x' : 'O'); for (y = 34; y < 62; y++) for (x = 4; x < 60; x++) { const d = B.mod(x + y, 19); px.set(x, y, night ? (y > 52 ? 'v' : d < 3 ? 'X' : 'x') : d < 3 ? 'w' : y > 50 ? 'H' : d < 9 ? 'O' : 'o'); }
    for (x = 4; x < 60; x++) { const h = Math.round(4 + 4 * noise(x / 4, 1, n + 3)); for (y = 0; y < h; y++) px.set(x, 61 - y, 'gghi'[Math.min(3, Math.floor(y * 4 / h))]); } [8, 14, 20, 42, 48, 55].forEach((a, i) => crop(px, a, 60, 17 + (i * 5 + n) % 6, i + n, o));
    /* the frame of the wall, on bricks */
    lay(px, q => { q.bricks(3, 62, 60, 68, 4).rect(2, 61, 60, 1, cold ? 'w' : '1').rect(2, 62, 60, 1, '3'); for (x = 3; x < 61; x += 8) q.rect(x, 33, 1, 28, x > 50 ? '2' : 'w').rect(x + 1, 33, 1, 28, x > 50 ? '4' : '2'); });
    for (x = 3; x < 61; x += 8) px.rect(x, 33, 1, 28, x > 50 ? '1' : 'w').rect(x + 1, 33, 1, 28, x > 50 ? '3' : '2'); px.rect(3, 46, 58, 1, '1');
    /* the slope of glass */
    const L = b => 9 - Math.round((b - 12) * 0.36), roof = (a, b) => a >= L(b) && a <= 63 - L(b); lay(px, q => {
      for (y = 12; y < 33; y++) for (x = 0; x < 64; x++) if (roof(x, y)) { const t = (y - 12) / 21, d = B.mod(x + y * 2, 27), g = noise(x / 5, y / 4, n + 9); q.set(x, y, night ? (d < 3 ? 'X' : y > 26 ? 'v' : 'x') : d < 4 ? 'w' : d < 6 ? 'O' : t > 0.55 && g > 0.55 ? 'H' : t > 0.7 && g > 0.4 ? 'F' : t < 0.3 ? 'O' : 'o'); }
      for (k = 0; k <= 8; k++) for (y = 12; y < 33; y++) { const a = Math.round(B.lerp(L(y), 63 - L(y), k / 8)); q.set(a, y, k > 6 ? '2' : 'w'); if (k < 8) q.set(a + 1, y, k > 5 ? '4' : '3'); } for (y of [18, 25]) for (x = L(y); x <= 63 - L(y); x++) q.set(x, y, x > 52 ? '2' : '1');
      if (cold) for (x = 0; x < 64; x++) { const end = 14 + Math.round(9 * noise(x / 7, 1, 5)); for (y = 11; y <= end; y++) if (roof(x, y) || y === 11 && roof(x, 12)) q.set(x, y, y === end ? 'O' : 'w'); } for (x = L(12); x <= 63 - L(12); x++) q.set(x, 10, cold ? 'w' : 'w').set(x, 11, '2'); q.rect(1, 33, 62, 1, cold ? 'w' : 'w').rect(1, 34, 62, 1, '3'); });
    for (let a = 12; a < 53; a += 9) lay(px, q => q.rect(a, 7, 1, 3, 'w').set(a, 6, 'x'));
    if (!night) px.shade(4, 35, 56, 1);
    /* the porch stands forward, its door of glass */
    lay(px, q => { for (y = 0; y < 14; y++) { const h = 1 + y; for (x = 32 - h; x < 32 + h; x++) q.set(x, 15 + y, night ? (x + y & 7 ? 'x' : 'X') : B.mod(x + y, 9) < 3 ? 'O' : 'o'); q.set(32 - h - 1, 15 + y, 'w').set(32 - h, 15 + y, cold ? 'w' : '1').set(32 + h, 15 + y, '3').set(32 + h - 1, 15 + y, '2'); } q.rect(18, 29, 28, 1, 'w').rect(18, 30, 28, 1, '2').rect(18, 31, 28, 1, '4'); q.rect(31, 19, 2, 10, 'w').rect(32, 19, 1, 10, '2'); q.rect(20, 32, 24, 37, night ? 'x' : 'o'); for (y = 32; y < 69; y++) for (x = 20; x < 44; x++) if (B.mod(x + y, 17) < 3) q.set(x, y, night ? 'X' : 'w'); });
    crop(px, 23, 67, 24, 4 + n, o); crop(px, 41, 67, 22, 1 + n, o); px.rect(19, 32, 2, 37, 'w').rect(21, 32, 1, 37, '2').rect(43, 32, 2, 37, '2').rect(44, 32, 1, 37, '4').rect(25, 32, 1, 37, '1').rect(39, 32, 1, 37, '3'); glassDoor(px, 26, 38, 13, 31, 0, night); px.rect(26, 37, 13, 1, 'w').rect(21, 36, 23, 1, '1').rect(24, 69, 17, 1, '1').rect(24, 70, 17, 1, '3');
    /* a barrel under the gutter, a can, pots that are waiting for spring */
    lay(px, q => q.stamp(5, 58, ['..444444..', '.4mnnooml.', '4333333445', 'edcdccdcba', 'Edcdccdcba', '4333333445', 'edcdccdcba', 'edcdccdcba', '4333333445', '.dcdccbba.'])); if (cold) px.rect(8, 59, 6, 1, 'w'); lay(px, q => q.stamp(50, 61, ['.44.....', '4..4..2.', '4333.23.', '1223423.', '12234...', '12234...', '.334....']));
    grass(px, o, [[4, 70, 2], [48, 70, 1], [60, 70, 0]]);
  }
  /* A door of panes in a white frame, open 0 to 3. */
  function glassDoor(px, x, y, w, h, open, lit) { const lw = [w, Math.round(w * 0.66), Math.round(w * 0.36), 2][open]; px.rect(x, y, w, h, lit ? 'x' : 'g'); if (open) { px.rect(x, y, w, 4, lit ? 'v' : 'f'); for (let j = 4; j < h; j += 3) px.set(x + w - 3, y + j, 'i').set(x + w - 4, y + j + 1, 'h'); px.rect(x, y + h - 5, w, 5, lit ? 'u' : 'R'); } for (let j = 0; j < h; j++) for (let i = 0; i < lw; i++) { const edge = i === 0 || i === lw - 1 || j === 0 || j === h - 1 || (j % 9 === 8 && lw > 3) || (i === lw >> 1 && !open); px.set(x + i, y + j, edge ? (i === lw - 1 && lw > 2 ? '3' : 'w') : lit ? 'X' : B.mod(i + j, 9) < 2 ? 'w' : 'O'); } if (!open) px.set(x + w - 3, y + (h >> 1) + 2, 'v').set(x + w - 3, y + (h >> 1) + 3, 't'); return px; }

  /* ================================================================ dike: earth, stones and patience between a town and its river. Several of them join, G._.joins says on which sides; what is on them depends on their place in the world, so nothing repeats */
  const TURF = [['j', 'L', 'G', 'M'], ['j', 'L', 'G', 'M'], ['E', 'e', 'P', 'R'], ['w', 'w', '1', 'O']];
  /* Field stones on a slope: what color lies at (u, y), u in the world, v how far down the slope. */
  function pitched(u, v, cold) { const r = Math.floor(v / 6), k = u + (r & 1 ? 4 : 0) + Math.floor(hash(Math.floor(u / 16), r, 2) * 2), c = Math.floor(k / 8), a = B.mod(k, 8), b = v % 6, d = hash(c, r, 7), round = (b === 0 && (a === 0 || a === 6)) || (b === 4 && a === 6); if (hash(c, r, 9) < 0.08) return cold ? 'O' : b === 5 ? '@' : hash(u, v, 4) < 0.4 ? 'h' : 'g'; if (b === 5 || a === 7 || round) return cold && hash(u >> 1, v, 7) < 0.3 ? 'O' : noise(u / 9, v / 5, 6) > 0.6 && !cold ? 'g' : '5'; const n = (d < 0.25 ? 1 : 0) + (b === 0 || a === 0 ? 0 : b === 4 || a === 6 ? 2 : 1); return cold && b === 0 ? 'w' : '12345'[n]; }
  function dikeRow(px, o) {
    const b = o.b, X = (b ? b.x : 0) * 16, W = 48, j = G._.joins ? G._.joins(b) : 0, cold = o.season === 3, turf = TURF[o.season], H = 42, base = 39; let x, y, i; const drop = x => { const d = Math.min(j & 1 ? 99 : x - 1, j & 2 ? 99 : W - 2 - x); return d < 14 ? Math.pow(1 - Math.max(0, d) / 14, 2) * 22 : 0; }, top = x => Math.round(5 + drop(x) + (noise((x + X) / 7, 1, 3) - 0.5) * 2);
    lay(px, q => { for (x = j & 1 ? 0 : 1; x < (j & 2 ? W : W - 1); x++) { const t = top(x), u = x + X, deep = 10 - Math.min(4, drop(x) * 0.2); for (y = t; y < base; y++) { const d = y - t; let c;
      if (d < deep) c = d === 0 ? turf[0] : d > 2 && d < 7 && noise(u / 5, d / 2, 5) > 0.24 ? (cold ? (noise(u / 6, d / 2, 8) > 0.5 ? '1' : 'O') : d === 3 ? 'Q' : noise(u / 4, d, 8) > 0.66 ? 'R' : 'P') : d > deep - 2 ? turf[3] : turf[noise(u / 4, d / 2, 9) > 0.62 ? 1 : 2];
      else if (d < deep + 1.5) c = cold ? '2' : 'N'; else if (y > base - 6) { const e = y - base + 6, k = B.mod(u, 11); c = k === 0 || k === 1 ? 'b' : e === 0 ? (cold ? 'w' : 'E') : e === 5 ? 'a' : hash(u, e, 5) < 0.25 ? 'c' : e < 3 ? 'e' : 'd'; } else c = pitched(u, y - 15, cold); q.set(x, y, c); } } });
    for (x = 0; x < W; x++) if (px.get(x, base - 7) !== '.') px.shadeAt(x, base - 7);
    /* somebody has rammed in a board with stripes, to see how high the river comes; a few sandbags; both only here and there */
    const mark = hash(X, 3, 21); if (mark < 0.3 && drop(24) === 0) lay(px, q => { for (y = 10; y < 34; y++) q.rect(22, y, 4, 1, Math.floor(y / 4) & 1 ? 'r' : 'w').set(25, y, Math.floor(y / 4) & 1 ? 'q' : '2'); if (cold) q.rect(22, 9, 4, 1, 'w'); }); else if (mark > 0.7) lay(px, q => { [[13, 32], [22, 32], [17, 28]].forEach(([a, c]) => q.stamp(a, c, ['.EEeeed.', 'EeeedeeB'.replace('B', 'c'), 'eedeeedc', '.dddccc.'])); if (cold) q.rect(18, 28, 5, 1, 'w'); });
    for (i = 0; i < 4; i++) { x = 4 + Math.floor(hash(i, X, 7) * 40); if (drop(x) < 3) grass(px, o, [[x, top(x) + 1, i + (X >> 4)]]); if (!cold && o.season < 2 && i < 2 && drop(x) < 3) px.set(x + 1, top(x) - 3, 'wxCA'[(X / 16 + i) & 3]); } grass(px, o, [[6 + hash(X, 1, 8) * 8, 40, 0], [30 + hash(X, 2, 8) * 10, 40, 2]]);
  }
  /* The same running away from us: the path between two strips of grass, and the stones on both sides. */
  function dikeSide(px, o) {
    const b = o.b, L = 48, Y = (b ? b.y : 0) * 16, j = G._.joins ? G._.joins(b) : 0, cold = o.season === 3, turf = TURF[o.season], H = L + 26, W = 34, cx = 16.5; let x, y;
    lay(px, q => { for (y = 0; y < H - 2; y++) { const v = y + Y, end = Math.max(0, y - L - 2), up = j & 1 ? 0 : Math.max(0, 11 - y), half = 15 + (noise(v / 6, 1, 4) - 0.5) * 1.6 - up * up * 0.09 - (end > 16 ? (end - 16) * 0.4 : 0); for (x = 0; x < W; x++) { const u = x - cx, a = Math.abs(u); if (a > half || y < (j & 1 ? 0 : 2)) continue; let c;
      if (end && end > 4 - Math.sqrt(Math.max(0, 1 - Math.pow(u / 15, 2))) * 4) { const e = y - (H - 8); c = e >= 0 ? (B.mod(x, 11) < 2 ? 'b' : e === 0 ? (cold ? 'w' : 'E') : e > 4 ? 'a' : hash(x, e, 5) < 0.25 ? 'c' : e < 3 ? 'e' : 'd') : pitched(x + 3, end + 4, cold); if (u > 10) c = B.SHADE[c] || c; }
      else if (a < 9) { const g = noise(x / 3, v / 5, 5); c = a < 3.4 + noise(v / 5, 2, 6) * 1.6 ? (cold ? (g > 0.5 ? '1' : 'O') : u < -2.4 ? 'Q' : g > 0.66 ? 'R' : 'P') : turf[u < -6 ? 1 : g > 0.62 ? 1 : u > 6 ? 3 : 2]; }
      else if (a < 10) c = u < 0 ? turf[0] : cold ? '2' : 'N'; else { const r = Math.floor(v / 7), k = B.mod(v, 7), h = hash(r, u < 0 ? 1 : 2, 7), n = (u < 0 ? 0 : 1) + (h < 0.3 ? 1 : 0) + (k === 0 ? 0 : 1); c = k === 6 || (a > half - 1 && k > 4) ? '5' : cold && u < 0 && k < 3 ? 'w' : '12345'[n]; if (hash(r, u < 0 ? 3 : 4, 9) < 0.12 && !cold) c = k & 1 ? 'g' : 'h'; } q.set(x, y, c); } } });
    if (j & 1) for (x = 0; x < W; x++) if (px.get(x, 0) !== '.' && px.get(x, 1) !== '.') px.set(x, 0, px.get(x, 1)); for (let i = 0; i < 5; i++) { y = 6 + Math.floor(hash(i, Y, 7) * 40); grass(px, o, [[cx + (i & 1 ? 7 : -7) + hash(i, Y, 8) * 2, y, i]]); } if (!(j & 2)) grass(px, o, [[5, H - 1, 2], [27, H - 1, 1]]);
  }

  /* ================================================================ the dam: the river waits here until it is wanted, falls through three gates, and turns on every lamp in town */
  const GATES = [18, 32, 46], crest = x => 31 - Math.round(Math.sqrt(Math.max(0, 1 - Math.pow((x - 38) / 34, 2))) * 5);
  function lake(px, f, o) { const cold = o.season === 3; for (let y = 5; y < 30; y++) for (let x = 6; x < 71; x++) { if (y >= crest(x) - 1 || y < 6 + Math.abs(x - 38) * 0.09 + noise(x / 6, 1, 5) * 2) continue; const v = noise(x / 7 + 0.4 * Math.sin(f / 8 * TAU), y / 2.2, 4), d = B.mod(x + y * 7 - f * 2.5, 20); px.set(x, y, cold && noise(x / 8, y / 4, 6) > 0.4 ? (noise(x / 4, y / 2, 8) > 0.6 ? 'O' : 'w') : d < 3 && v > 0.45 ? (y > 14 ? 'O' : 'o') : y < 11 ? 'o' : v > 0.6 ? 'm' : 'n'); } return px; }
  /* What comes down, at a moment f of 8. */
  function spill(px, f, o) {
    const cold = o.season === 3; GATES.forEach((x, k) => { if (cold && k !== 1) return; for (let y = 47; y < 74; y++) for (let i = 0; i < 9; i++) { const w = y < 50 ? 1 : 0; if (i < w || i > 8 - w) continue; const t = B.mod(y * 1.4 - f * 1.5 * 1 - Math.floor(hash(i, k, 5) * 12), 12); px.set(x + i - 1, y, t < 4 ? 'w' : t < 8 ? 'O' : i === 8 || t > 10.4 ? 'n' : 'o'); } });
    for (let y = 69; y < 86; y++) for (let x = 7; x < 58; x++) { const u = (x - 32) / 25, v = (y - 77) / 8.6, d = u * u + v * v; if (d > 1 + (noise(x / 4, 1, 6) - 0.5) * 0.16) continue; const near = Math.min(...GATES.map((g, k) => cold && k !== 1 ? 99 : Math.abs(x - g - 3))), w = hash((x + f * 3) >> 1, (y + f * 5) >> 1, 8), foam = near < 7 && y < 80 && w < 1 - (y - 70) * 0.09; px.set(x, y, foam ? (w < 0.5 ? 'w' : 'O') : cold && near > 14 ? (d > 0.7 ? '1' : 'O') : B.mod(x * 2 + y * 5 - f * 2.5, 20) < 3 ? 'O' : noise(x / 6, y / 2 - f / 4, 3) > 0.6 ? 'm' : d > 0.8 ? 'm' : 'n'); }
    return px;
  }
  function dam(px, o) {
    const cold = o.season === 3, night = o.night, turf = TURF[o.season]; let x, y, i; lake(px, 0, o);
    /* a hill on each side holds it: turf above, rock below, firs that were there before */
    [0, 1].forEach(k => lay(px, q => { for (y = 3; y < 85; y++) for (x = 0; x < 76; x++) { const a = k ? 75 - x : x, w = 9 + (y - 8) * 0.11 + noise(y / 7, k, 3) * 4 - (y < 12 ? (12 - y) * 1.1 : 0) + (k && y > 52 ? -5 : 0), out = 1 + noise(y / 6, k, 8) * 2.4 + (y < 16 ? (16 - y) * 0.3 : 0) + (y > 76 ? (y - 76) * 0.6 : 0); if (a < out || a > w) continue; const g = y < 20 + noise(x / 5, k, 7) * 9 || a < out + 2; q.set(x, y, g ? turf[noise(x / 3, y / 3, 6) > 0.6 ? 1 : a > w - 1.5 ? 3 : 2] : (() => { const r = Math.floor((y + x * 0.6) / 6), v = Math.floor(y + x * 0.6) % 6, d = noise(x / 4, y / 5, 9 + k); return v === 5 ? '5' : v === 0 && d > 0.3 ? (cold ? 'w' : k ? '2' : '1') : st((k ? 3 : 2) + (d > 0.6 ? 1 : 0) + (hash(r, k, 3) < 0.3 ? 1 : 0)); })()); } }));
    [[5, 20, 15], [70, 23, 17], [3, 38, 11]].forEach(([a, b, h]) => lay(px, q => { q.rect(a, b - 1, 1, 3, 'b'); for (let j = 0; j < h; j++) { const w = Math.min(5, 0.6 + (j % 4) * 0.8 + j * 0.17); for (i = Math.ceil(a - w); i <= a + w; i++) q.set(i, b - h + j, cold && j % 4 < 2 && i <= a ? 'w' : i < a - w * 0.3 ? 'h' : i < a + w * 0.4 ? 'g' : 'f'); } }));
    /* the wall: poured in blocks, leaning back, dark where water has run for years */
    lay(px, q => { for (y = 24; y < 76; y++) for (x = 7; x < 69; x++) { const t = crest(x), d = y - t, in1 = 8 + (y - 28) * 0.13; if (d < 6 || x < in1 || x > 75 - in1) continue; const u = (x - 38) / 30, seam = B.mod(x + 4, 14) === 0 || (y + 3) % 10 === 0, stain = noise(x / 2, 3, 5) > 0.7 && noise(x / 2, y / 14, 6) > 0.4; q.set(x, y, st(1.5 + (u > 0.5 ? 1.6 : u > 0 ? 0.8 : 0) + (seam ? 1.2 : 0) + (stain ? 1 : 0) + (d < 9 ? 1.6 : 0) + (noise(x / 9, y / 7, 7) > 0.7 ? -0.7 : 0))); } });
    GATES.forEach((g, k) => { px.rect(g - 3, 40, 13, 9, '1').rect(g - 3, 40, 13, 1, 'w').rect(g + 9, 41, 1, 8, '4').rect(g - 2, 41, 11, 8, 'k').rect(g - 2, 41, 11, 2, 'I').rect(g - 2, 43, 11, 2, '4').rect(g - 2, 43, 11, 1, '3'); for (i = 0; i < 11; i += 5) px.rect(g - 2 + i, 41, 1, 4, '2'); });
    if (!cold) spill(px, 0, o); else { spill(px, 0, o); [0, 2].forEach(k => lay(px, q => { [[0, 14], [2, 21], [4, 17], [6, 23], [8, 12]].forEach(([a, h]) => { for (let j = 0; j < h; j++) q.set(GATES[k] - 1 + a, 46 + j, j < 1 ? 'w' : j > h - 3 ? 'o' : 'O').set(GATES[k] + a, 46 + j, j < h - 4 ? 'w' : '.'); }); })); }
    /* the way along the top, its rail, and the little house of whoever minds the gates */
    lay(px, q => { for (x = 6; x < 70; x++) { const t = crest(x); q.set(x, t, cold ? 'w' : 'w').set(x, t + 1, '1').set(x, t + 2, B.mod(x, 9) ? '2' : '3').set(x, t + 3, '1').set(x, t + 4, '3').set(x, t + 5, '4'); } }); lay(px, q => { for (x = 7; x < 69; x++) { const t = crest(x); q.set(x, t - 3, x < 50 ? '2' : '3'); if (x % 5 === 2) q.rect(x, t - 3, 1, 6, x < 50 ? '1' : '3'); } });
    lay(px, q => { q.rect(30, 9, 16, 18, 'U').rect(42, 9, 4, 18, 'Z').rect(30, 25, 16, 2, '3').window(32, 13, 8, 7, { panes: 2, lit: night, frame: '123', sill: false }).rect(28, 6, 20, 4, 'F').rect(28, 6, 20, 1, cold ? 'w' : 'H').rect(43, 7, 5, 3, 'D').rect(28, 9, 20, 1, 'f'); if (cold) q.rect(28, 5, 19, 2, 'w'); });
    [[12, 0], [63, 1]].forEach(([a]) => { const t = crest(a); lay(px, q => q.rect(a, t - 12, 1, 12, '3').rect(a + 1, t - 12, 1, 12, '5').rect(a - 1, t - 14, 4, 1, '4')); px.rect(a - 1, t - 13, 4, 3, night ? 'x' : 'o').set(a - 1, t - 13, night ? 'w' : 'O').rect(a - 1, t - 10, 4, 1, '4'); });
    /* the house where the wheels turn */
    lay(px, q => { q.plaster(53, 62, 21, 23, 2, 4).rect(70, 62, 4, 23, 'Z').rect(53, 81, 21, 4, '3').rect(53, 81, 21, 1, '1').rect(53, 84, 21, 1, '5'); for (i = 0; i < 6; i++) q.rect(52 - (i >> 1), 56 + i, 23 + (i >> 1) * 2 - (i > 3 ? 1 : 0), 1, cold && i < 5 ? 'w' : 'JttWWV'[i]); q.rect(51, 61, 25, 1, 'a'); q.rect(55, 65, 13, 13, '4').rect(55, 65, 13, 1, '2').rect(56, 66, 11, 11, night ? 'u' : 'I'); });
    turbine(px, 61, 71, 0, night); lay(px, q => { [[56, 0], [63, 1], [70, 0]].forEach(([a]) => q.rect(a, 48, 1, 8, '4').rect(a - 1, 46, 3, 1, 'H').rect(a - 1, 48, 3, 1, 'H').set(a, 45, '1').set(a, 47, '1')); }); px.line(57, 46, 62, 47, '5').line(64, 47, 69, 46, '5').line(71, 46, 75, 44, '5'); grass(px, o, [[4, 86, 0], [48, 87, 2], [72, 87, 1]]);
  }
  /* A wheel of blades behind the large window. turn: 0 to 1. */
  function turbine(px, cx, cy, turn, lit) { for (let y = -5; y <= 5; y++) for (let x = -5; x <= 5; x++) { const d = Math.hypot(x, y); if (d > 5.4) continue; const a = B.mod((Math.atan2(y, x) / TAU - turn) * 8 + d * 0.1, 1); px.set(cx + x, cy + y, d < 1.5 ? (x + y < 0 ? 'x' : 'u') : a < 0.45 ? (lit ? 'x' : x + y < 0 ? '1' : '2') : a < 0.62 ? (lit ? 't' : '4') : lit ? 'V' : 'k'); } return px; }

  /* ================================================================ the treadwheel crane: one person walks, and a block of stone goes up */
  const CR = { cx: 24, cy: 92, r: 20, tx: 57, ty: 14 };
  function treadwheel(px, dx, dy, turn, walker) {
    const cx = CR.cx - dx, cy = CR.cy - dy, R = CR.r; let x, y, k;
    for (y = Math.floor(cy - R); y <= cy + R; y++) for (x = Math.floor(cx - R); x <= cx + R; x++) { const u = x - cx, v = y - cy, d = Math.hypot(u, v); if (d > R - 1.5) continue; const a = B.mod((Math.atan2(v, u) / TAU - turn) * 24, 1); px.set(x, y, d > R - 5 ? (a < 0.2 ? 'a' : a < 0.4 ? (v > 0 ? 'd' : 'c') : v > 0 ? 'c' : 'b') : noise(x / 5, y / 4, 6) > 0.7 ? '@' : 'a'); }          // the boards one walks on, and the dark behind
    if (walker) walker(px, cx, cy);
    lay(px, q => { for (y = Math.floor(cy - R - 1); y <= cy + R + 1; y++) for (x = Math.floor(cx - R - 1); x <= cx + R + 1; x++) { const u = x - cx, v = y - cy, d = Math.hypot(u, v), l = (-u * 0.6 - v * 0.8) / (d || 1); if (d <= R + 0.3 && d > R - 2.4) { const a = B.mod((Math.atan2(v, u) / TAU - turn) * 8, 1); q.set(x, y, a < 0.05 && d > R - 1.4 ? 'b' : l > 0.5 ? 'E' : l > -0.2 ? 'e' : l > -0.7 ? 'd' : 'c'); } } });
    for (k = 0; k < 4; k++) { const a = (turn + k / 8) * TAU, c = Math.cos(a), s = Math.sin(a); for (let t = -R + 2.5; t < R - 2; t += 0.5) { px.set(cx + c * t, cy + s * t, 'd'); px.set(cx + c * t + (Math.abs(s) > 0.7 ? 1 : 0), cy + s * t + (Math.abs(s) > 0.7 ? 0 : 1), 'b'); } } lay(px, q => q.disc(cx, cy, 2.4, '3').set(cx - 1, cy - 1, '1').set(cx, cy, 'I').set(cx + 1, cy + 1, '4')); return px;
  }
  function hanging(px, x, y0, y, sway, cold) { const X = Math.round(x + sway); for (let j = y0; j < y; j++) { const a = Math.round(x + sway * (j - y0) / Math.max(1, y - y0)); px.set(a, j, (j & 3) === 1 ? 'c' : 'E').set(a + 1, j, 'b'); } px.line(X, y, X - 5, y + 6, 'E').line(X + 1, y, X + 6, y + 6, 'c'); lay(px, q => { q.rect(X - 6, y + 6, 14, 11, '2').rect(X - 6, y + 6, 14, 2, cold ? 'w' : 'w').rect(X - 6, y + 7, 14, 1, '1').rect(X - 6, y + 8, 1, 9, '1').rect(X + 6, y + 7, 2, 10, '4').rect(X - 6, y + 16, 14, 1, '5').rect(X - 3, y + 11, 2, 1, '3').rect(X + 2, y + 13, 3, 1, '3').rect(X - 3, y + 6, 2, 11, 'E').rect(X - 2, y + 6, 1, 11, 'd').rect(X + 3, y + 6, 2, 11, 'e').rect(X + 4, y + 6, 1, 11, 'c'); }); return px; }
  function crane(px, o) {
    const cold = o.season === 3, night = o.night; let i, y; const beam = (q, x0, y0, x1, y1, w, t) => { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)); for (let k = 0; k <= n; k++) for (let i = 0; i < w; i++) { const steep = Math.abs(y1 - y0) > Math.abs(x1 - x0), x = Math.round(B.lerp(x0, x1, k / n)), y = Math.round(B.lerp(y0, y1, k / n)); q.set(x + (steep ? i : 0), y + (steep ? 0 : i), hash(k >> 2, i, 6) < 0.16 ? t[t.length - 1] : t[Math.min(t.length - 1, Math.floor(i * t.length / w))]); } };
    lay(px, q => { for (i = 2; i < 58; i++) q.set(i, 111, cold && i % 7 ? 'w' : 'E').set(i, 112, 'd').set(i, 113, i % 8 === 3 ? 'b' : 'd').set(i, 114, 'c').set(i, 115, 'a'); [[4, 1], [46, 1]].forEach(([a]) => q.rect(a, 115, 9, 2, '3').rect(a, 115, 9, 1, '1')); });
    /* legs at the back, the mast, the long arm with its basket of stones at the short end */
    lay(px, q => { beam(q, 50, 111, 42, 66, 4, 'cba'); beam(q, 6, 111, 20, 88, 3, 'cba'); }); treadwheel(px, 0, 0, 0.03, null);
    lay(px, q => { beam(q, 40, 111, 40, 26, 6, 'edcb'); [34, 58, 84, 100].forEach(b => { for (let j = 0; j < 4; j++) for (i = -1; i < 7; i++) q.set(40 + i, b + j, (i + j) % 3 ? 'E' : 'd'); }); q.rect(39, 24, 8, 3, '3').rect(39, 24, 8, 1, cold ? 'w' : '1').rect(45, 25, 2, 2, '5'); });
    lay(px, q => { beam(q, 11, 58, CR.tx, CR.ty, 5, 'Eedcb'); beam(q, 42, 52, 53, 20, 3, 'dcb'); if (cold) for (i = 0; i <= 44; i++) q.set(12 + i, 57 - Math.round(i * 0.97), 'w'); }); lay(px, q => { q.rect(6, 57, 13, 11, 'c'); for (i = 0; i < 13; i++) for (y = 57; y < 68; y++) q.set(6 + i, y, (i + (y >> 1)) % 4 === 0 ? 'b' : y % 3 === 0 ? 'e' : 'd'); q.rect(6, 57, 13, 1, 'E').rect(6, 67, 13, 1, 'a'); q.stamp(6, 52, ['...112...12..', '.1122231223..', '12223342223..', '.2233.33344..', '.............'].map(r => r)); });
    /* the rope from the axle over both rollers */
    px.line(CR.cx + 1, CR.cy - 3, 41, 36, 'E').line(41, 36, CR.tx, CR.ty, 'e'); [[41, 35], [CR.tx, CR.ty]].forEach(([a, b]) => lay(px, q => q.disc(a, b, 3, '3').disc(a - 0.5, b - 0.5, 1.8, '2').set(a, b, 'I').set(a - 2, b - 1, 'w'))); px.rect(CR.tx + 2, CR.ty + 2, 1, 6, 'E');
    /* the next blocks, a mallet, a lamp */
    lay(px, q => { [[47, 102, 11], [51, 94, 9]].forEach(([a, b, w]) => q.rect(a, b, w, 8, '2').rect(a, b, w, 1, cold ? 'w' : 'w').rect(a, b + 1, w, 1, '1').rect(a + w - 2, b + 1, 2, 7, '4').rect(a, b + 7, w, 1, '5')); q.rect(48, 110, 3, 1, 'd'); }); if (night) shine(px, 38, 78, 9); px.rect(36, 73, 5, 1, 'I').lantern(35, 74, night); grass(px, o, [[3, 117, 0], [32, 117, 2], [57, 117, 1]]);
  }

  /* ================================================================ a house on stilts: whatever the river does, the beds stay dry. A boat is tied up below, just in case */
  const REED = ['.b.', '.bi', 'ibh', 'ihh', '.hg', 'ihg', '.hg', '.hg'], WASHED = [['srqpp', 'onmll', 'wwU2Z'], ['xvutV', 'BAzyy', 'HFDff'], ['HFDff', 'wwU2Z', 'onmll'], ['BAzyy', 'srqpp', 'xvutV']];
  function puddle(px, f, o, cx, cy, rx, ry) { const cold = o.season === 3; for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) { const u = (x - cx) / rx, v = (y - cy) / ry, d = u * u + v * v + (noise(x / 5, y / 3, 5) - 0.5) * 0.4; if (d > 1) continue; px.set(x, y, cold ? (d > 0.72 || noise(x / 4, y / 2, 8) > 0.6 ? 'w' : 'O') : d > 0.84 ? (v < 0 ? 'l' : 'm') : B.mod(x * 2 + y * 9 - f * 3, 24) < 3 && noise(x / 5, y, 3) > 0.35 ? 'O' : noise(x / 5 + f / 8, y / 2, 7) > 0.62 ? 'o' : noise(x / 7, y / 3, 9) > 0.6 ? 'm' : 'n'); } return px; }
  function stiltHouse(px, o) {
    const n = kind(o), cold = o.season === 3, night = o.night, straw = n !== 2; let x, y, i; puddle(px, 0, o, 25, 77, 22, 6);
    lay(px, q => { [[12, 'baa'], [25, 'baa'], [37, 'baa']].forEach(([a, t]) => { for (y = 55; y < 74; y++) for (i = 0; i < 3; i++) q.set(a + i, y, t[i]); }); for (i = 0; i < 13; i++) q.set(13 + i, 70 - i, 'a').set(27 + i, 58 + i, 'a'); });
    lay(px, q => { [5, 18, 30, 42].forEach((a, k) => { for (y = 54; y < 80; y++) for (i = 0; i < 4; i++) q.set(a + i, y, y < 58 ? 'cbba'[i] : hash(y >> 2, a + i, 5) < 0.16 ? 'b' : k > 2 ? 'dcba'[i] : 'edcb'[i]); if (cold) q.rect(a, 77, 4, 1, 'w'); else q.rect(a - 1, 78, 6, 1, 'O'); }); });
    /* the house: boards or woven reed, a door with a curtain, a window */
    lay(px, q => { if (n & 1) q.planks(8, 27, 34, 25, { size: 5, dir: 'h', seed: 3 + n, ramp: 'bcde' }); else { for (y = 27; y < 52; y++) for (x = 8; x < 42; x++) { const w = (Math.floor(x / 3) + Math.floor(y / 3)) & 1; q.set(x, y, w ? (y % 3 === 0 ? 'e' : y % 3 === 2 ? 'c' : 'd') : x % 3 === 0 ? 'E' : x % 3 === 2 ? 'c' : 'e'); } } q.post(8, 27, 51, 2, 'dcb').post(24, 27, 51, 2, 'dcb').post(40, 27, 51, 2, 'cba'); });
    px.rect(12, 30, 11, 22, 'b').rect(12, 30, 11, 1, 'e').rect(13, 31, 9, 21, night ? 'v' : 'k'); if (night) px.rect(15, 35, 5, 12, 'x').rect(16, 37, 3, 8, 'X'); else px.rect(13, 44, 9, 8, 'a'); px.window(29, 33, 9, 9, { panes: 2, bars: 1, lit: night, sill: false }).rect(28, 42, 11, 1, cold ? 'w' : 'e').rect(28, 43, 11, 1, 'b'); px.shade(8, 27, 34, 4);
    /* the roof hangs low, two poles crossed over each end */
    const L = b => 11 - Math.pow((b - 4) / 25, 0.85) * 10, roof = (a, b) => a >= L(b) && a <= 49 - L(b); lay(px, q => { if (straw) q.thatch(0, 4, 49, 29, roof, 24 + n); else q.tiles(0, 4, 49, 29, roof, 'shingle', 24); for (y = 4; y < 30; y++) for (x = 40; x < 50; x++) if (roof(x, y) && x > 49 - L(y) - 5) q.shadeAt(x, y); if (cold) q.snowed(0, 3, 49, 29, roof, 6 + n); q.rect(10, 3, 30, 2, cold ? 'w' : 'c').rect(10, 3, 30, 1, cold ? 'w' : 'e'); });
    [[12, 0], [37, 0]].forEach(([a]) => lay(px, q => { for (i = 0; i < 8; i++) q.set(a - 3 + i, 7 - i, 'd').set(a - 3 + i, 8 - i, 'b').set(a + 4 - i, 7 - i, 'e').set(a + 4 - i, 8 - i, 'c'); }));
    /* the deck, its rail, the line for the washing, a ladder down to the boat */
    lay(px, q => { q.rect(2, 52, 46, 1, cold ? 'w' : 'E').rect(2, 53, 46, 2, 'd').rect(2, 55, 46, 1, 'a'); for (x = 4; x < 48; x += 6) q.rect(x, 53, 1, 2, 'b'); });
    lay(px, q => { [2, 24, 45].forEach(a => q.rect(a, 42, 2, 10, 'd').rect(a + 1, 42, 1, 10, 'b')); q.rect(24, 45, 23, 1, 'e').rect(24, 46, 23, 1, 'b'); }); lay(px, q => { q.line(12, 50, 9, 78, 'e').line(13, 50, 10, 78, 'c').line(19, 50, 16, 78, 'd').line(20, 50, 17, 78, 'b'); for (i = 0; i < 6; i++) q.rect(13 - Math.round(i * 0.5), 55 + i * 4, 6, 1, 'E').rect(13 - Math.round(i * 0.5), 56 + i * 4, 6, 1, 'c'); });
    if (!cold) [[2, 80], [46, 79], [44, 82]].forEach(([a, b]) => { const m = o.season === 2 ? { i: 'x', h: 'v', g: 'd', b: 'c' } : {}; REED.forEach((l, j) => { for (i = 0; i < 3; i++) if (l[i] !== '.') px.set(a - 1 + i, b - 7 + j, m[l[i]] || l[i]); }); }); grass(px, o, [[4, 83, 2], [26, 83, 2], [40, 83, 1]]);
  }

  /* ================================================================ the ice house: thick walls under a cap of straw, a low door that faces north, and winter kept in straw */
  const CUBE = ['..wwwwwwO.', '.wwwwwwOoo', 'wwwwwwwOoo', 'OOwOOOOonn', 'OwOOOOOonn', 'wOOOoOOonn', 'OOOoOOOonm', 'OOoOOOOom.', 'oooooooo..'];
  function iceHouse(px, o) {
    const n = kind(o), cold = o.season === 3, night = o.night; let x, y;
    lay(px, q => { for (y = 9; y < 60; y++) for (x = 2; x < 48; x++) { const v = (59 - y) / 50, w = Math.sqrt(Math.max(0, 1 - Math.pow(v, 2.4))) * 22.4, u = (x - 24.5) / Math.max(1, w); if (Math.abs(u) > 1) continue; const cap = 27 + noise(x / 5, 1, 6) * 7 + u * u * 5; const lie = cold && y < cap - 4 - noise(x / 4, 2, 8) * 5; if (lie) { q.set(x, y, u > 0.6 ? '1' : noise(x / 5, y / 4, 9) > 0.66 ? 'O' : 'w'); continue; } if (y < cap) { const row = Math.floor((y + u * u * 4 + hash(x >> 1, 3, 4) * 2) / 6), v6 = B.mod(y + u * u * 4 + hash(x >> 1, 3, 4) * 2, 6), h = hash(x, row, 5); q.set(x, y, 'abcdeE'[clamp((v6 < 1 ? 1 : v6 < 2 ? 2 : v6 > 4.8 ? 5 : h < 0.28 ? 3 : 4) - (u > 0.45 ? 1 : 0) - (u > 0.8 ? 1 : 0), 0, 5)]); } else if (y < cap + 1.5) q.set(x, y, 'a'); else { const a = Math.asin(clamp(u, -1, 1)) * 21 + 60, r = Math.floor((y - 9) / 4), k = B.mod(a + (r & 1 ? 4 : 0), 8), t = (y - 9) % 4, L = u < -0.8 ? 1 : u < -0.1 ? 0 : u < 0.5 ? 1 : u < 0.8 ? 2 : 3, ramp = ['eJtWVa', 'eEdcba', '12345I', 'eJtWVa'][n]; q.set(x, y, ramp[clamp(L + (t === 3 || k < 1 ? 2 : t === 0 ? 0 : hash(Math.floor((a + (r & 1 ? 4 : 0)) / 8), r, 5) < 0.25 ? 2 : 1), 0, 5)]); } } });
    /* a small chimney lets the warm air out */
    lay(px, q => { q.bricks(21, 3, 28, 13, 3).rect(27, 3, 2, 11, 'V').rect(20, 1, 10, 2, '2').rect(20, 1, 10, 1, cold ? 'w' : '1').rect(28, 2, 2, 1, '4').rect(22, 6, 1, 3, 'k').rect(24, 6, 1, 3, 'k').rect(26, 6, 1, 3, 'k'); });
    for (y = 34; y < 58; y++) px.shade(38, y, 5, 1);
    /* the porch, its arch, the dark behind it full of ice in straw */
    lay(px, q => { for (y = 0; y < 9; y++) q.rect(23 - y, 26 + y, 3 + y * 2, 1, y < 2 ? 'w' : '1'); q.stones(12, 35, 37, 58, 4, 9); for (y = 0; y < 11; y++) for (x = 0; x < 3; x++) q.set(24 - y - x - 1, 24 + y, cold ? 'w' : 'Eed'[x]).set(24 + y + x + 1, 24 + y, cold ? '1' : 'cba'[x]); });
    for (y = 32; y < 59; y++) for (x = 16; x < 34; x++) { const u = x + 0.5 - 25, v = 41 - y, d = v > 0 ? Math.hypot(u, v) : Math.abs(u); if (d < 7.5) px.set(x, y, night ? (y < 40 ? 'l' : 'm') : y < 40 ? 'k' : 'l'); else if (d < 9) px.set(x, y, u - Math.max(0, v) < 0 ? 'w' : '3'); }
    lay(px, q => { [[18, 47, 0], [24, 48, 0], [20, 40, 1]].forEach(([a, b, k]) => CUBE.forEach((l, j) => { for (let i = 0; i < l.length; i++) if (l[i] !== '.' && a + i < 32 && b + j < 58) q.set(a + i, b + j, k ? { w: 'O', O: 'o', o: 'n', n: 'm', m: 'l' }[l[i]] : l[i]); })); }, 0, 0, px.w, px.h); for (x = 18; x < 32; x++) px.set(x, 57, hash(x, 1, 4) < 0.5 ? 'E' : 'e').set(x, 58, hash(x, 2, 4) < 0.5 ? 'd' : 'e');
    lay(px, q => { for (y = 36; y < 58; y++) for (x = 0; x < 7; x++) { const b = y + Math.round(x * 0.4); q.set(34 + x, b, x % 3 === 2 ? 'b' : x === 0 ? 'e' : (y === 41 || y === 53) ? '3' : 'c'); } q.set(39, 48, 'x').set(39, 49, 'u'); });            // the thick door stands open
    if (night) shine(px, 41, 34, 9); px.rect(39, 29, 4, 1, 'I').lantern(39, 30, night);
    /* a sledge with what the lake gave, straw, a saw in winter */
    lay(px, q => { q.rect(1, 56, 17, 1, 'E').rect(1, 57, 17, 1, 'd').rect(2, 58, 1, 2, 'c').rect(14, 58, 1, 2, 'c').rect(0, 60, 19, 1, 'c').set(0, 59, 'd'); }); (cold ? [[1, 47], [9, 47], [5, 39]] : [[4, 47]]).forEach(([a, b]) => lay(px, q => q.stamp(a, b, CUBE))); lay(px, q => q.stamp(40, 54, ['..eeE..', '.eEedE.', 'EdeeEed', 'eeEdeec', 'dedeedc'])); grass(px, o, [[22, 61, 2], [36, 61, 1], [47, 61, 0]]);
  }

  /* ================================================================ the storm cellar: two doors in a green hump, steps down into lamplight, and everybody fits */
  function cellarDoor(px, k, open) { const t = k ? 'dcbcb' : 'edcdc'; lay(px, q => { for (let y = 0; y < 21; y++) for (let x = 0; x < 9; x++) { if (!open) q.set((k ? 25 : 16) + x, 18 + y, y === 0 ? 'E' : y === 20 ? 'a' : y === 5 || y === 15 ? (x < 7 ? '3' : 'c') : y === 6 || y === 16 ? (x < 7 ? 'I' : 'b') : x === 8 ? 'a' : t[x % 5]); else { const s = Math.round(x * (0.55 - open * 0.06)), a = k ? 34 + x : 15 - x; q.set(a, 18 + y - s + (k ? 0 : 0), y === 0 ? 'e' : y === 20 ? 'a' : y === 5 || y === 15 ? '4' : x === 8 ? 'a' : (k ? 'cbaba' : 'dcbcb')[x % 5]); } } if (!open && k) q.rect(27, 27, 1, 4, '1').rect(28, 27, 1, 4, '4'); }); return px; }
  function stormCellar(px, o) {
    const n = kind(o), cold = o.season === 3, night = o.night, turf = TURF[o.season]; let x, y;
    lay(px, q => { for (y = 5; y < 43; y++) for (x = 1; x < 49; x++) { const u = (x - 25) / 23.6, v = (42 - y) / 36, d = u * u + v * v; if (d > 1 + (noise(x / 3, 1, 4) - 0.5) * 0.12) continue; const l = -u * 0.7 + v * 0.9, r = noise(x / 4, y / 3, 6 + n); q.set(x, y, l > 0.95 && r > 0.4 ? turf[0] : l > 0.5 ? (r > 0.55 ? turf[1] : turf[2]) : l > -0.1 ? (r > 0.7 ? turf[1] : r < 0.3 ? turf[3] : turf[2]) : r > 0.5 ? turf[3] : cold ? '2' : 'N'); } });
    if (!cold) [[9, 22], [12, 15], [20, 9], [31, 9], [39, 15], [43, 25], [6, 31]].forEach(([a, b], k) => { grass(px, o, [[a, b, k]]); if (o.season < 2) px.set(a + 1, b - 4, 'wxCB'[(k + n) & 3]).set(a + 1, b - 3, 'wxCB'[(k + n) & 3]); });
    /* the frame of stone, and what one sees when the doors stand open: steps, shelves with jars, a lamp */
    lay(px, q => { q.stones(11, 14, 38, 41, 4, 12 + n).rect(10, 13, 30, 2, '1').rect(10, 13, 30, 1, 'w'); if (cold) q.rect(10, 12, 30, 1, 'w'); }); px.rect(16, 18, 18, 23, night ? 'V' : 'k'); for (let i = 0; i < 6; i++) px.rect(17, 22 + i * 3, 16, 1, night ? 'vvuuut'[i] : '554433'[i]).rect(17, 23 + i * 3, 16, 1, night ? 'utttWW'[i] : 'IIII55'[i]); if (night) px.rect(22, 18, 6, 4, 'x').rect(23, 19, 4, 2, 'X');
    cellarDoor(px, 0, 0); cellarDoor(px, 1, 0); px.rect(33, 18, 1, 23, 'a').shade(16, 18, 18, 1); if (night) { px.rect(24, 18, 2, 23, 'v').rect(16, 39, 18, 1, 'u'); shine(px, 25, 41, 6); }
    lay(px, q => { q.rect(38, 4, 3, 14, '3').rect(38, 4, 1, 14, '1').rect(40, 4, 1, 14, '5').rect(37, 3, 5, 2, '2').rect(37, 3, 5, 1, cold ? 'w' : '1'); }); lay(px, q => q.stamp(2, 33, ['.4444.', '4....I', 'eEEEed', 'bcdcdb', 'edcdcb', '43334I', 'edcdcb', '.dccb.'])); grass(px, o, [[12, 43, 2], [40, 43, 1], [47, 43, 0]]);
  }

  /* ================================================================ the cistern: rain from a whole winter under one roof. It is cool in there, and it drips */
  function vault(px, f, o) { const cold = o.season === 3, lit = o.night; for (let y = 16; y < 50; y++) for (let x = 8; x < 38; x++) { const u = x + 0.5 - 23, v = 31 - y, d = v > 0 ? Math.hypot(u, v) : Math.abs(u); if (d > 14) continue; const px0 = B.mod(x - 8, 10), post = px0 === 7 || px0 === 8, bay = x - Math.floor((x - 5) / 10) * 10 - 10, rib = Math.hypot(bay, (y - 31) * 0.6) > 5.4 && y < 31; let c; if (y < 35) c = post ? (px0 === 7 ? '3' : '4') : rib ? (y < 22 ? 'I' : '5') : y < 24 ? 'k' : 'I'; else { const s = Math.round(Math.sin(y * 1.7 + f * TAU / 8) * 0.9), p = B.mod(x + s - 8, 10), w = noise(x / 4 + f / 5, y / 1.6, 5); c = y === 35 ? (B.mod(x + f, 7) < 4 ? 'O' : 'o') : p === 7 || p === 8 ? (y > 43 ? 'n' : 'F') : w > 0.72 ? 'O' : y < 39 ? 'l' : y < 44 ? 'm' : 'n'; } px.set(x, y, c); } return px; }
  function cistern(px, o) {
    const n = kind(o), cold = o.season === 3, ramp = ['cdeEXw', '4321ww', 'WtJeEX', '4321ww'][n]; let x, y;
    lay(px, q => { q.rect(18, 5, 10, 7, ramp[2]).rect(18, 5, 2, 7, ramp[4]).rect(26, 5, 2, 7, ramp[0]).rect(20, 7, 1, 4, 'k').rect(22, 7, 2, 4, 'k').rect(25, 7, 1, 4, 'k'); for (y = 0; y < 5; y++) q.rect(22 - y, 1 + y, 2 + y * 2, 1, cold ? 'w' : ramp[3]).set(23 + y, 1 + y, cold ? '1' : ramp[1]); });
    lay(px, q => { dome(q, 22.5, 38, 21, 28, ramp, cold, 7); for (y = 38; y < 55; y++) for (x = 1; x < 45; x++) { const u = (x - 22.5) / 21.8, r = Math.floor((y - 38) / 5), k = B.mod(x + (r & 1) * 5, 10), v = (y - 38) % 5; q.set(x, y, st((u < -0.8 ? 1 : u < 0.5 ? 1.6 : u < 0.8 ? 2.6 : 3.4) + (v === 4 || k === 9 ? 1.8 : v === 0 || k === 0 ? -0.8 : hash(Math.floor((x + (r & 1) * 5) / 10), r, 5) < 0.25 ? 0.8 : 0))); } q.rect(0, 37, 46, 1, 'w').rect(0, 38, 46, 1, '3'); });
    /* the open arch: pillars, and the same pillars upside down */
    lay(px, q => { for (y = 13; y < 53; y++) for (x = 4; x < 42; x++) { const u = x + 0.5 - 23, v = 31 - y, d = v > 0 ? Math.hypot(u, v) : Math.abs(u); if (d > 17.6 || d < 14) continue; const k = v > 0 ? B.mod((Math.atan2(v, u) / Math.PI) * 11, 1) : B.mod(y, 5) / 5; q.set(x, y, k > 0.8 ? '4' : d > 16.6 ? (u - Math.max(0, v) < 0 ? 'w' : '2') : u > 5 ? '2' : '1'); } }); vault(px, 0, o);
    lay(px, q => { q.rect(3, 50, 40, 1, cold ? 'w' : 'w').rect(3, 51, 40, 2, '1').rect(3, 53, 40, 1, '3').rect(1, 54, 44, 1, '1').rect(1, 55, 44, 2, '2').rect(1, 57, 44, 1, '4').rect(38, 51, 5, 2, '2').rect(38, 55, 7, 2, '3'); }); lay(px, q => q.stamp(33, 42, ['..444...', '.4...4..', 'eEEEEed.', 'bnnmmlb.', 'edcdcdb.', '433334I.', 'edcdcdb.', 'dcdcdcb.', '.dcccb..'])); px.line(40, 45, 43, 50, 'E').rect(43, 50, 1, 5, 'e').set(43, 55, 'd'); grass(px, o, [[4, 59, 2], [22, 59, 2], [43, 59, 1]]);
  }

  /* ================================================================ the law stone: what is allowed and what is not, cut in for everybody who can read, and it cannot be argued with */
  const LINES = [[6, 9], [5, 11], [5, 10], [6, 10], [5, 11], [5, 8]], GIVEN = ['.....xv.....', '....xXvu....', '.....vu.....', '.55......55.', '.55..55..55.', '55555..55555', '555......555', '55........55', '.5........5.'];
  function lawStone(px, o) {
    const dark = kind(o) < 2, cold = o.season === 3, r = dark ? '12345Ik' : 'wwE1Yd4c', ink = dark ? '1' : '4'; let x, y, i;
    lay(px, q => { q.stones(1, 41, 25, 45, 5, 4).rect(1, 41, 25, 1, cold ? 'w' : 'w').rect(3, 37, 21, 4, '2').rect(3, 37, 21, 1, cold ? 'w' : '1').rect(20, 38, 4, 3, '4').rect(3, 40, 21, 1, '4'); });
    lay(px, q => { for (y = 2; y < 37; y++) for (x = 4; x < 23; x++) { const u = (x - 13) / 9, v = Math.max(0, 10 - y) / 8.6, d = u * u + v * v; if (d > 1.03) continue; const g = noise(x / 3, y / 4, 6); q.set(x, y, r[clamp(Math.round((u < -0.75 || (v > 0 && d > 0.78 && u < 0.2) ? 0 : u < 0.2 ? 2 : u < 0.7 ? 3 : 4) + (g > 0.74 ? 1 : g < 0.2 ? -1 : 0)), 0, r.length - 1)]); } });
    /* somebody hands it to somebody else, under the sun; and then line after line */
    GIVEN.forEach((l, j) => { for (i = 0; i < 12; i++) if (l[i] !== '.') px.set(7 + i, 5 + j, l[i] === '5' ? ink : l[i]); }); px.rect(6, 15, 15, 1, ink).rect(6, 16, 15, 1, dark ? '5' : 'w'); LINES.forEach(([a, w], k) => { for (x = 0; x < w + 3; x++) if (hash(x >> 1, k, 5) > 0.2 && x + a < 20) px.set(a + 1 + x, 18 + k * 3, ink).set(a + 1 + x, 19 + k * 3, hash(x, k, 7) < 0.4 ? ink : px.get(a + 1 + x, 19 + k * 3)); });
    if (!cold) { [[5, 30, 'h'], [5, 31, 'g'], [6, 32, 'h'], [20, 26, 'v'], [21, 27, 'e']].forEach(q => px.set(q[0], q[1], q[2])); } else px.rect(8, 1, 9, 1, 'w').rect(6, 2, 4, 1, 'w');
    lay(px, q => { if (cold) q.stamp(1, 36, ['..ghg.', '.hrhgh', 'ghghrg']); else q.stamp(0, 35, [['..C.B..', '.xhCihB', 'hihhigh', '.ghhg..'], ['..r.w..', '.xhrihw', 'hihhigh', '.ghhg..'], ['..u.v..', '.xduedv', 'dedcdec', '.cddc..']][o.season]); }); lay(px, q => { [[19, 4], [22, 3]].forEach(([a, h]) => q.rect(a, 41 - h, 2, h, 'U').rect(a + 1, 41 - h, 1, h, 'Y')); }); if (o.night) shine(px, 21, 36, 8); grass(px, o, [[3, 47, 2], [23, 47, 1]]);
  }

  /* ================================================================ a ring of sand and rope to settle it in. People step into it, so it lies flat */
  const TEAM = [['srq', 'onm'], ['xvt', 'BAz'], ['srq', 'xvt'], ['HFD', 'BCq']];
  function wrestlingRing(px, o) {
    const n = kind(o), cold = o.season === 3, cx = 30, cy = 35, posts = []; let x, y, i;
    for (y = 9; y < 61; y++) for (x = 1; x < 60; x++) {
      const u = (x - cx) / 28, v = (y - cy) / 24.5, r = Math.hypot(u, v), d = r + (noise(x / 3, y / 3, 3) - 0.5) * 0.07; if (d > 1) continue; let c = d > 0.95 ? (cold ? 'w' : 'R') : noise(x / 7, y / 5, 6) > 0.66 ? 'E' : 'e';
      const rake = B.mod(r * 26 + Math.sin(Math.atan2(v, u) * 5) * 0.5, 3); if (r > 0.56 && rake < 0.7 && d < 0.93) c = 'd'; if (Math.abs(r - 0.54) < 0.022) c = 'w'; else if (Math.abs(r - 0.56) < 0.016) c = 'c'; if (cold && d > 0.8 && noise(x / 4, y / 3, 9) > 0.45) c = noise(x / 4, y / 3, 9) > 0.55 ? 'w' : 'O'; if (u < -0.4 && c === 'e' && r > 0.7) c = 'E'; px.set(x, y, c);
    }
    /* what feet have written into it: a round of steps, a long slide, two lines to start from */
    for (i = 0; i < 15; i++) { const a = i / 15 * TAU + n, k = 0.34 + (i & 1) * 0.08; x = Math.round(cx + Math.cos(a) * 28 * k); y = Math.round(cy + Math.sin(a) * 24 * k); px.rect(x, y, 2, 1, 'c').set(x + (i & 1), y + 1, 'd').set(x, y - 1, 'E'); } for (i = 0; i < 13; i++) px.set(cx - 5 + i, cy + 5 - Math.round(i * 0.4), 'c').set(cx - 5 + i, cy + 6 - Math.round(i * 0.4), 'E'); [[cx - 5, 0], [cx + 4, 1]].forEach(([a]) => px.rect(a, cy - 4, 2, 8, 'w').rect(a + 2, cy - 4, 1, 8, 'd'));
    for (i = 0; i < 12; i++) { const a = (i + 0.5) / 12 * TAU; posts.push([Math.round(cx + Math.cos(a) * 26.5), Math.round(cy + Math.sin(a) * 23), i]); }
    const ropes = back => { for (i = 0; i < 12; i++) { const a = posts[i], b = posts[(i + 1) % 12]; if ((a[1] + b[1] < cy * 2) !== back) continue; for (let k = 0; k <= 26; k++) { const t = k / 26; [10, 5].forEach(h => { const X = B.lerp(a[0], b[0], t), Y = Math.round(B.lerp(a[1], b[1], t) - h + Math.sin(t * Math.PI) * 1.5); px.set(X, Y, k % 3 ? 'E' : 'w').set(X, Y + 1, 'b'); }); } } }, stand = back => posts.slice().sort((p, q) => p[1] - q[1]).forEach(q => { if ((q[1] < cy) !== back) return; lay(px, p => { const t = TEAM[n][q[0] < cx ? 0 : 1]; for (let j = -13; j < 2; j++) p.set(q[0] - 1, q[1] + j, 'e').set(q[0], q[1] + j, 'c').set(q[0] + 1, q[1] + j, 'b'); p.rect(q[0] - 1, q[1] - 13, 3, 1, cold ? 'w' : 'E').rect(q[0] - 1, q[1] - 11, 3, 2, t[0]).set(q[0] + 1, q[1] - 11, t[2]).set(q[0] + 1, q[1] - 10, t[2]).rect(q[0] - 1, q[1] - 9, 3, 1, t[1]); }); });
    ropes(true); stand(true); ropes(false); stand(false);
    /* the drum that says when to begin, and a cloth for each side */
    lay(px, q => q.stamp(43, 2, ['...EEEEEE...', '.EUUUUUUUUe.', 'EUUUwwUUUUYe', 'tEUUUUUUUYEV', 'tWEEEYYYEEaV', 'xtWWtWtWWVau', 'tWxWWxWWxVaV', 'tWWxxWxxWVaV', 'xtWWtWtWWVau', '.tWWWWWWVVa.', '..VVVVVVVa..'])); lay(px, q => q.rect(40, 5, 1, 6, 'e').rect(39, 3, 3, 3, 'U').set(41, 5, 'Y'));
    [[4, 0], [54, 1]].forEach(([a, k]) => { px.stamp(a - 2, 1, []); lay(px, q => { for (y = 9; y < 24; y++) q.set(a, y, 'e').set(a + 1, y, 'c').set(a + 2, y, 'b'); q.rect(a - 1, 8, 5, 2, '4').rect(a - 1, 8, 5, 1, '2'); }); if (!o.night) px.rect(a, 7, 3, 1, 'a'); });
    if (o.season === 2) [[12, 48, 'u'], [46, 52, 'v'], [18, 18, 'r'], [40, 21, 'u'], [33, 55, 'x']].forEach(q => px.set(q[0], q[1], q[2]).set(q[0] + 1, q[1], q[2]).set(q[0] + 1, q[1] + 1, 'q'));
  }

  /* ================================================================ the fish pond: dinner, swimming in circles. In winter somebody keeps a hole open */
  const shore = (x, y) => Math.pow(Math.abs((x - 29) / 26.5), 2.5) + Math.pow(Math.abs((y - 22) / 17), 2.5), SKIN = ['uvx', 'wrw', 'xXx', '312', 'wuv', 'I53'], KOI = [['..1112.....', '.11133112.2', '1k3111133.2', '.1113311222', '...112....2'], ['..1112.....', '.11133112..', '1k311113322', '.1113311222', '...112..2..']];
  function pond(px, f, o) { const cold = o.season === 3; for (let y = 4; y < 41; y++) for (let x = 2; x < 57; x++) { const d = shore(x, y); if (d > 1) continue; const open = Math.hypot((x - 38) / 8, (y - 25) / 5.4), w = noise(x / 7 + f / 16, y / 3, 5); px.set(x, y, cold && open > 1 ? (open < 1.35 ? 'w' : (x * 3 + y * 7) % 71 < 2 || noise(x / 6, y / 4, 8) > 0.72 ? 'o' : noise(x / 5, y / 3, 6) > 0.5 ? 'w' : 'O') : d > 0.72 && y < 17 ? 'l' : d > 0.8 ? 'm' : B.mod(x * 2 + y * 8 - f * 3, 48) < 3 && w > 0.4 ? 'O' : w > 0.68 ? 'o' : d < 0.22 || w < 0.24 ? 'm' : 'n'); } return px; }
  function fishPond(px, o) {
    const n = kind(o), cold = o.season === 3; let x, y, i; pond(px, 0, o);
    const rim = []; for (i = 0; i < 38; i++) { const a = i / 38 * TAU, c = Math.cos(a), s = Math.sin(a), k = Math.pow(Math.pow(Math.abs(c), 2.5) + Math.pow(Math.abs(s), 2.5), -0.4); rim.push([29 + c * k * 26.4, 22 + s * k * 16.6, i]); } const R = [['.1112.', '112223', '122233', '.3344.'], ['..112..', '.112223', '1122233', '1222334', '.33445.'], ['.112.', '11223', '12233', '.344.']];
    rim.sort((a, b) => a[1] - b[1]).forEach(([a, b, k]) => { if (k % 9 === 4 && b > 22) return; lay(px, q => { const s = R[(k * 7 + n) % 3]; q.stamp(Math.round(a - s[0].length / 2), Math.round(b - 2), cold ? [s[0].replace(/[12]/g, 'w'), s[1].replace(/[12]/g, 'w')].concat(s.slice(2)) : s); }); });
    lay(px, q => { for (y = 0; y < 8; y++) for (x = 0; x < 17; x++) q.set(3 + x, 30 + y, y === 7 ? 'a' : x % 4 === 3 ? 'b' : y === 0 ? (cold ? 'w' : 'E') : hash(x >> 2, y, 5) < 0.2 ? 'c' : x % 4 === 0 ? 'e' : 'd'); q.rect(17, 38, 2, 3, 'c').rect(18, 38, 1, 3, 'a').rect(4, 38, 2, 3, 'c'); }); if (!cold) lay(px, q => q.stamp(5, 26, ['..444..', '.E...E.', 'eEEEEed', 'dcdcdcb', '.cdcdb.']));          // planks to stand on, and a basket of crumbs
    if (!cold) { const m = o.season === 2 ? { i: 'x', h: 'v', g: 'd', b: 'c' } : {}; [[47, 13], [50, 16], [44, 11], [53, 19]].forEach(([a, b], k) => { REED.forEach((l, j) => { for (i = 0; i < 3; i++) if (l[i] !== '.') px.set(a - 1 + i, b - 9 + j, m[l[i]] || l[i]); }); px.rect(a, b - 1, 1, 3, m.h || 'h'); }); } grass(px, o, [[3, 41, 2], [30, 43, 1], [54, 41, 0]]);
  }

  /* ================================================================ the tree nursery: somebody plants what somebody else will sit under */
  const KINDS = [['fghij', 'fghij', 'WtuvX'], ['fghij', 'fghij', 'pqrsS'], ['fghij', 'ffghi', 'tuvxX']];
  function sprout(px, o, x, y, h, k, seed, w) {
    const cold = o.season === 3, tall = h > 17, top = y - h; if (tall) lay(px, q => q.rect(x + 4, top + Math.round(h * 0.36), 1, Math.round(h * 0.62), 'e').rect(x + 5, top + Math.round(h * 0.36), 1, Math.round(h * 0.62), 'b')); lay(px, q => { for (let j = Math.round(h * 0.3); j < h; j++) q.set(x, top + j, 'c').set(x + 1, top + j, 'a'); });
    if (k === 3) lay(px, q => { for (let j = 0; j < h - 4; j++) { const a = Math.min(tall ? 5.4 : 3.6, 0.6 + (j % 4) * 0.8 + j * 0.2); for (let i = Math.ceil(x + 0.5 - a); i <= x + 0.5 + a; i++) q.set(i, top + j, cold && j % 4 < 2 && i <= x + 1 ? 'w' : i < x - a * 0.35 ? 'h' : i < x + a * 0.4 ? 'g' : 'f'); } });
    else if (cold) { px.line(x, top + 8, x - 4, top + 2, 'b').line(x + 1, top + 7, x + 5, top + 2, 'a').line(x, top + 6, x, top - 1, 'b').line(x - 2, top + 5, x - 2, top + 1, 'b').line(x + 3, top + 5, x + 3, top, 'a').set(x - 4, top + 1, 'w').set(x, top - 2, 'w').set(x + 5, top + 1, 'w').set(x - 2, top, 'w'); if (tall) lay(px, q => q.rect(x - 1, y - 9, 4, 8, 'e').rect(x + 2, y - 9, 1, 8, 'c').rect(x - 1, y - 8, 4, 1, 'b').rect(x - 1, y - 4, 4, 1, 'b')); }       // bare, and wrapped in straw against the cold
    else { const r = tall ? 3.9 : 2.7; lay(px, q => q.leaves([[x + 0.5, top + r, r, r * 0.9], [x - r * 0.6, top + r * 1.7, r * 0.8, r * 0.7], [x + 1 + r * 0.7, top + r * 1.6, r * 0.8, r * 0.7]], seed, KINDS[k][o.season], B.wind(w || 0, seed))); if (k === 1 && !w) for (let j = 0; j < 4; j++) { const a = Math.round(x - r + hash(j, seed, 3) * r * 2.2), b = Math.round(top + 2 + hash(j, seed, 4) * r * 1.8); if (px.get(a, b) !== '.' && px.get(a + 1, b) !== '.') px.set(a, b, o.season === 0 ? 'w' : 's').set(a + 1, b, o.season === 0 ? 'C' : 'r'); } }
    if (tall && !cold) px.rect(x, y - 8, 5, 1, 'E').rect(x + 1, y - 7, 4, 1, 'd'); return px;
  }
  const ROWS = [[8, 27, 24], [21, 27, 24], [34, 27, 24], [47, 27, 24], [6, 45, 13], [15, 45, 13], [24, 45, 13], [33, 45, 13]];
  function nursery(px, o, w, only) {
    const n = kind(o), cold = o.season === 3; let x, y; const earth = (y0, h, x0, x1) => { for (y = 0; y < h; y++) for (x = x0; x <= x1; x++) { const e = Math.min(x - x0, x1 - x) + noise(y / 2, x < 30 ? 1 : 2, 5) * 3 - 1; if (e < 0) continue; const g = noise(x / 4, (y + y0) / 2, 7); px.set(x, y0 + y, cold && g > 0.4 ? (g > 0.5 ? 'w' : 'O') : y === 0 ? 'P' : y === h - 1 ? '@' : y % 3 === 1 ? 'R' : g > 0.66 ? 'R' : 'T'); } };
    if (!only) { lay(px, q => { for (x = 2; x < 58; x += 11) q.rect(x, 9, 3, 17, 'd').rect(x + 2, 9, 1, 17, 'b').rect(x, 9, 3, 1, cold ? 'w' : 'E'); q.rect(2, 13, 56, 1, 'e').rect(2, 14, 56, 1, 'c').rect(2, 20, 56, 1, 'e').rect(2, 21, 56, 1, 'c'); }); earth(24, 8, 1, 58); }
    ROWS.slice(0, 4).forEach(([a, b, h], i) => sprout(px, o, a, b + 1, h - Math.round(hash(i, n, 5) * 3), (i + n) % 4, i + 3, w)); if (!only) earth(41, 9, 1, 42); ROWS.slice(4).forEach(([a, b, h], i) => sprout(px, o, a, b + 1, h - Math.round(hash(i, n, 9) * 3), (i * 3 + n + 1) % 4, i + 13, w)); if (only) return px;
    lay(px, q => q.stamp(45, 31, ['ddd...', '.d....', '.dc...', '.dc...', '.dc...', '.dc...', '.dc...', '.dc...', '.dc...', '1332..', '12334.', '12334.', '12334.', '.233..', '..3...'])); lay(px, q => q.stamp(49, 41, ['..444...', '4...4.2.', '4333.23.', '122342..', '12234...', '.334....'])); lay(px, q => { [[43, 48], [51, 48]].forEach(([a, b], k) => q.stamp(a, b - (k ? 0 : 1), ['tJJttW', '.VWWV.', '.JttW.', '..VV..'])); }); px.stamp(53, 44, ['.i.', 'ihi', '.g.']); grass(px, o, [[4, 52, 0], [28, 52, 2], [57, 52, 1]]);
  }

  /* ================================================================ the fire pump: two at each end of the long handle, one at the hose, everybody else shouting. state 1: at work */
  const PUMP = ['srqp', 'srqp', 'onml', 'HFDf'];
  function handle(px, y, tilt) { lay(px, q => { for (let i = 0; i < 48; i++) { const b = y + Math.round((i - 23.5) / 23.5 * tilt); q.set(1 + i, b, 'e').set(1 + i, b + 1, 'd').set(1 + i, b + 2, 'b'); } [[0, -tilt], [43, tilt]].forEach(([a, t]) => q.rect(a, y + t - 1, 7, 1, 'E').rect(a, y + t, 7, 3, 'd').rect(a, y + t + 3, 7, 1, 'b').rect(a + 1, y + t - 1, 1, 5, '3').rect(a + 5, y + t - 1, 1, 5, '4')); q.rect(22, y - 1, 6, 5, '3').rect(22, y - 1, 6, 1, '1').rect(26, y, 2, 4, '5'); }); return px; }
  function firePump(px, o, tilt) {
    const c = PUMP[kind(o)], cold = o.season === 3, busy = o.state & 1; let i, x, y;
    lay(px, q => { [[16, 0], [33, 1]].forEach(([a, k]) => { for (y = 11; y < 26; y++) for (i = 0; i < 3; i++) q.set(a + i, y, k ? '345'[i] : '134'[i]); }); });
    /* the dome of brass that keeps the water flowing */
    lay(px, q => { for (y = 6; y < 27; y++) for (x = 19; x < 32; x++) { const u = (x - 25) / 6.2, v = Math.max(0, 12 - y) / 6.4, d = u * u + v * v; if (d > 1.05) continue; q.set(x, y, y === 18 || y === 19 ? (u < 0 ? 'v' : 't') : u < -0.7 ? 'x' : u < -0.2 ? (y > 9 && y < 17 ? 'X' : 'x') : u < 0.3 ? 'v' : u < 0.75 ? 'u' : 't'); } q.rect(23, 3, 4, 3, 'v').rect(23, 3, 2, 1, 'X').rect(26, 4, 1, 2, 't'); if (cold) q.rect(22, 5, 6, 1, 'w'); }); if (tilt !== null) handle(px, 9, tilt === undefined ? 1 : tilt);
    /* the box, painted and polished */
    lay(px, q => { q.rect(6, 25, 39, 15, c[1]).rect(6, 25, 39, 1, c[0]).rect(6, 26, 1, 14, c[0]).rect(41, 26, 4, 14, c[2]).rect(6, 39, 39, 1, c[3]).rect(9, 28, 32, 1, 'x').rect(9, 36, 32, 1, 'u').rect(9, 29, 1, 7, 'x').rect(40, 29, 1, 7, 'u').rect(4, 40, 43, 2, 'd').rect(4, 40, 43, 1, 'E').rect(4, 41, 43, 1, 'b'); if (cold) q.rect(6, 24, 10, 1, 'w').rect(36, 24, 8, 1, 'w'); }); px.stamp(21, 28, ['...x...', '..xXv..', 'xxXwxvu', '.xXxvu.', '..vvu..', '.v...u.']);
    [12, 38].forEach(a => lay(px, q => q.wheel(a, 40, 7, 0.05, { iron: true, spokes: 8, ramp: c[3] + 'qrsx'.slice(0, 0) + 'bcde' }))); lay(px, q => { q.stamp(20, 36, ['..ccccccc..', '.cdddddddb.', 'cdcbbbbbcdb', 'cdbcdddbcdb', 'cdbdkkdbcdb', 'cdbcdddbcdb', 'cdcbbbbbcdb', '.cdddddddb.', '..bbbbbbb..']); });          // the hose, rolled up
    lay(px, q => { [[1, 40], [45, 41]].forEach(([a, b], k) => { if (!k || !busy) q.stamp(a, b - 1, ['.44444.', '4.....I', 'eEEEEed', 'bcdcdcb', '433334I', '.dccdb.']); }); }); if (busy) { lay(px, q => { q.line(8, 32, 1, 26, 'c').line(8, 33, 1, 27, 'b').rect(0, 22, 3, 5, 'v').rect(0, 22, 1, 5, 'X').rect(2, 22, 1, 5, 't'); }); } grass(px, o, [[6, 48, 0], [26, 48, 2], [47, 48, 1]]);
  }

  /* ================================================================ the siren: two pairs of horns on a mast. state 1: it means it */
  function sirenPost(px, o) {
    const on = o.state & 1, cold = o.season === 3, night = o.night; let i, y;
    lay(px, q => { q.stones(8, 82, 26, 89, 4, 5).rect(7, 81, 21, 1, 'w').rect(7, 82, 21, 1, '3'); if (cold) q.rect(7, 80, 20, 1, 'w'); }); lay(px, q => { for (y = 14; y < 82; y++) for (i = 0; i < 5; i++) q.set(15 + i, y, B.mod(y, 22) < 5 && y > 28 ? 'srrqp'[i] : 'w1234'[i]); for (y = 44; y < 80; y += 5) q.rect(12, y, 11, 1, '3').set(12, y, '1').set(22, y, '5').rect(12, y + 1, 11, 1, '5'); });
    lay(px, q => { q.rect(20, 60, 11, 14, 'F').rect(20, 60, 11, 1, 'H').rect(20, 61, 1, 13, 'H').rect(29, 61, 2, 13, 'D').rect(20, 73, 11, 1, 'f').rect(22, 63, 5, 3, 'k').rect(23, 64, 3, 1, on ? 'r' : 'i'); q.stamp(23, 67, ['..x', '.xv', 'xvu', '.vu', '.v.']); if (cold) q.rect(20, 59, 10, 1, 'w'); }); lay(px, q => { q.rect(11, 14, 13, 20, '3').rect(11, 14, 13, 1, '1').rect(11, 15, 2, 19, '2').rect(21, 15, 3, 19, '4').rect(11, 23, 13, 2, '5').rect(11, 33, 13, 1, '5'); });
    [[18, 0], [28, 1]].forEach(([b, k]) => [-1, 1].forEach(d => lay(px, q => { for (i = 0; i < 11; i++) { const h = [1.6, 1.6, 1.8, 2.1, 2.5, 3, 3.5, 4.1, 4.8, 5.4, 5.7][i], X = d < 0 ? 10 - i : 24 + i; for (y = -Math.round(h); y <= Math.round(h); y++) { const t = (y + h) / (h * 2); q.set(X, b + y, i === 10 ? (t < 0.4 ? 's' : 'r') : i === 9 ? 'q' : t < 0.2 ? 'w' : t < 0.45 ? (d < 0 ? 'x' : 'v') : t < 0.7 ? 'v' : t < 0.9 ? 'u' : 't'); } } if (cold) for (i = 3; i < 10; i++) q.set(d < 0 ? 10 - i : 24 + i, b - Math.round([0, 0, 0, 2.1, 2.5, 3, 3.5, 4.1, 4.8, 5.4][i]) - 1, 'w'); })));
    lay(px, q => { q.rect(11, 11, 13, 3, '4').rect(11, 11, 13, 1, '2'); beacon(q, 17, 10, on || night ? 0 : -1); if (cold && !on) q.rect(14, 1, 6, 1, 'w'); }); grass(px, o, [[6, 90, 2], [29, 90, 1]]);
  }
  /* The lamp on top, seen from the side. turn: where its beam points, 0 to 7, or -1: it is off. */
  function beacon(px, cx, y, turn) { for (let j = 0; j < 9; j++) for (let x = -5; x <= 5; x++) { const v = Math.max(0, j - 4) / 5, u = x / 5.2; if (u * u + v * v > 1.02) continue; const b = turn < 0 ? 9 : Math.abs(u - [-0.9, -0.55, 0, 0.55, 0.9, 9, 9, 9][turn & 7]); px.set(cx + x, y - j, b < 0.18 ? 'w' : b < 0.42 ? 'X' : b < 0.66 ? 'S' : u < -0.45 && v > 0 ? 's' : u < 0.3 ? 'r' : u < 0.75 ? 'q' : 'p'); } return px; }

  /* ================================================================ the weather radar: a dish that never stops looking around, and somebody below who reads what it sees */
  function dish(px, cx, cy, turn, cold) {
    const a = turn * TAU, c = Math.cos(a), s = Math.sin(a), rx = Math.max(3.4, 17 * Math.abs(c)), ry = 14, X = cx + s * 3; lay(px, q => {
      if (c <= 0) q.rect(Math.round(cx + s * 12 - 2), cy - 1, 4, 4, '4').rect(Math.round(cx + s * 12 - 2), cy - 1, 4, 1, '2');
      for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(X - rx); x <= X + rx; x++) {
        const u = (x - X) / rx, v = (y - cy) / ry, d = u * u + v * v; if (d > 1.02) continue; if (c > 0) { q.set(x, y, d > 0.84 ? (u + v < -0.2 ? 'w' : u + v > 0.7 ? '3' : '1') : Math.abs(Math.sqrt(d) - 0.55) < 0.05 || Math.abs(u) * rx < 0.6 || Math.abs(v) * ry < 0.6 ? '3' : u + v > 0.5 ? 'w' : u + v > -0.1 ? '1' : u + v > -0.7 ? '2' : '3'); continue; }
        const rib = Math.abs(u) * rx < 0.7 || Math.abs(Math.abs(u) - 0.58) < 0.07 || Math.abs(v) * ry < 0.7 || Math.abs(Math.sqrt(d) - 0.6) < 0.05; q.set(x, y, d > 0.88 ? '4' : st(1.4 + (u + v) * 1.5 + (rib ? 1.4 : 0))); }
      if (cold) for (let x = Math.ceil(X - rx * 0.8); x <= X + rx * 0.8; x++) q.set(x, Math.round(cy - ry * Math.sqrt(Math.max(0, 1 - Math.pow((x - X) / rx, 2)))), 'w');
    });
    if (c > 0.05) { const hx = Math.round(cx + s * 12), hy = cy + 1; [[-0.62, -0.6], [0.62, -0.56], [0, 0.84]].forEach(([u, v]) => px.line(X + u * rx, cy + v * ry, hx, hy, '5')); lay(px, q => q.rect(hx - 2, hy - 2, 4, 4, 'r').rect(hx - 2, hy - 2, 4, 1, 's').rect(hx + 1, hy - 1, 1, 3, 'q')); } else lay(px, q => q.rect(Math.round(X) - 2, cy - 3, 5, 7, '4').rect(Math.round(X) - 2, cy - 3, 2, 7, '2')); return px;
  }
  function radarMast(px, o) {
    const night = o.night, cold = o.season === 3; let i, y; const w = y => 6 + (y - 42) * 0.26;
    lay(px, q => { for (i = 0; i < 5; i++) { const a = 43 + i * 10, b = a + 10; q.line(26 - w(a), a, 25 + w(b), b, '3').line(26 - w(a), a + 1, 25 + w(b), b + 1, '5').line(25 + w(a), a, 26 - w(b), b, '2').line(25 + w(a), a + 1, 26 - w(b), b + 1, '4').rect(Math.round(26 - w(b)), b, Math.round(w(b) * 2), 2, '2').rect(Math.round(26 - w(b)), b + 1, Math.round(w(b) * 2), 1, '4'); } for (y = 42; y < 96; y++) { const k = Math.floor((y - 42) / 9) & 1; [[-1, 'srq', 'w12'], [1, 'rqp', '123']].forEach(([d, r, g]) => { for (i = 0; i < 3; i++) q.set(Math.round(26 + d * w(y)) - 1 + i, y, (k ? r : g)[i]); }); } });
    lay(px, q => { q.rect(13, 38, 26, 4, '2').rect(13, 38, 26, 1, cold ? 'w' : 'w').rect(13, 41, 26, 1, '4').rect(33, 39, 6, 2, '3'); for (i = 13; i < 39; i += 5) q.rect(i, 32, 1, 6, '3'); q.rect(13, 32, 26, 1, '1').rect(13, 35, 26, 1, '3'); }); lay(px, q => { q.rect(23, 24, 7, 14, '3').rect(23, 24, 2, 14, '1').rect(28, 24, 2, 14, '4').rect(21, 34, 11, 4, '2').rect(21, 34, 11, 1, 'w').rect(29, 35, 3, 3, '4'); });
    /* the hut with its screen, a gray box that blinks */
    lay(px, q => { q.plaster(3, 72, 22, 24, 0, 5).rect(21, 72, 4, 24, 'Z').rect(3, 93, 22, 3, '3').rect(3, 93, 22, 1, '1').rect(1, 68, 26, 5, 'm').rect(1, 68, 26, 1, cold ? 'w' : 'n').rect(1, 72, 26, 1, 'l').rect(22, 69, 5, 3, 'l'); if (cold) q.rect(1, 66, 25, 2, 'w'); }); px.shade(3, 73, 22, 2); px.rect(5, 76, 10, 11, '1').rect(5, 76, 10, 1, 'w').rect(6, 77, 8, 9, night ? 'g' : 'f'); sweep(px, 10, 81, 0); px.door(16, 73, 9, 21, { ramp: 'HFD', lit: night, step: false, pane: false });
    lay(px, q => { q.rect(35, 80, 9, 16, '2').rect(35, 80, 9, 1, 'w').rect(35, 81, 1, 15, '1').rect(42, 81, 2, 15, '4').rect(35, 95, 9, 1, '5'); for (y = 84; y < 94; y += 3) q.rect(37, y, 4, 1, '5'); if (cold) q.rect(35, 79, 8, 1, 'w'); }); px.line(44, 90, 49, 96, '5').line(30, 40, 33, 80, '5'); grass(px, o, [[3, 98, 2], [31, 98, 0], [48, 98, 1]]);
  }
  const masts = {};
  function weatherRadar(px, o) { const k = o.season + (o.night ? 4 : 0); if (!masts[k]) { masts[k] = new G.Px(52, 99); radarMast(masts[k], o); } px.blit(masts[k], 0, 0); dish(px, 26, 17, 0.06 + (o.frame || 0) / 16, o.season === 3); }
  /* What the radar sees: a green round with a hand that goes around it and showers that light up. turn: 0 to 1. */
  function sweep(px, cx, cy, turn) { for (let y = -4; y <= 4; y++) for (let x = -4; x <= 3; x++) { const d = Math.hypot(x + 0.5, y), a = B.mod(turn - Math.atan2(y, x + 0.5) / TAU, 1); if (d > 4.4) continue; const rain = noise(x / 2 + 9, y / 2 + 4, 5) > 0.6; px.set(cx + x, cy + y, a < 0.05 ? 'j' : a < 0.16 ? 'i' : rain ? (a < 0.5 ? 'x' : 'h') : d > 3.6 ? 'h' : 'g'); } return px; }

  /* ================================================================ the recycling yard: what was thrown away comes here to be something else */
  function magnet(px, x, down, has, f) { lay(px, q => { q.rect(x - 6, 3, 13, 7, '4').rect(x - 6, 3, 13, 1, '2').rect(x + 4, 4, 3, 6, '5').rect(x - 4, 2, 3, 2, 'I').rect(x + 2, 2, 3, 2, 'I').rect(x - 3, 5, 4, 3, 'n').set(x - 3, 5, 'O'); }); for (let y = 10; y < 15 + down; y++) px.set(x, y, (y & 3) === 1 ? '3' : '5').set(x + 1, y, 'I'); lay(px, q => { q.rect(x - 5, 15 + down, 12, 3, 'r').rect(x - 5, 15 + down, 12, 1, 's').rect(x + 4, 16 + down, 3, 2, 'q').rect(x - 6, 18 + down, 14, 2, '3').rect(x - 6, 18 + down, 14, 1, '1').rect(x + 5, 19 + down, 3, 1, '5'); if (has) q.stamp(x - 5, 20 + down, ['.12.233.4.3', '12332.4455.', '.334.23.44.', '..4...3.5..']); }); return px; }
  const SCRAP = [['1', '2', '3', '4', 'J', 't'], ['H', 'O', 'o', 'O', 'n', 'i'], ['r', 'v', 'n', 'x', 'q', 'A']];
  function recycling(px, o) {
    const n = kind(o), cold = o.season === 3, night = o.night; let x, y, i, k;
    lay(px, q => { for (y = 24; y < 52; y++) for (x = 2; x < 60; x++) q.set(x, y, y === 24 ? (cold ? 'w' : 'w') : y === 25 ? '1' : B.mod(x - 2, 19) === 0 || (y - 24) % 9 === 0 ? '4' : st(2 + (x > 52 ? 1 : 0) + (y > 44 ? 1 : 0) + (noise(x / 4, y / 4, 6) > 0.72 ? 1 : 0))); [2, 21, 40, 57].forEach((a, k) => q.rect(a, 21, 4, 36, k > 2 ? '3' : '2').rect(a, 21, 4, 2, 'w').rect(a, 23, 1, 34, k > 2 ? '2' : '1').rect(a + 3, 23, 1, 34, k > 2 ? '5' : '4')); }); px.rect(6, 51, 51, 6, 'Z'); for (x = 6; x < 57; x++) for (y = 51; y < 57; y++) if (noise(x / 5, y / 2, 4) > 0.6) px.set(x, y, '4');
    /* metal, glass and all the rest, each on a heap of its own */
    [[13.5, 0], [32.5, 1], [50.5, 2]].forEach(([cx, k]) => lay(px, q => { for (i = 0; i < 70; i++) { const h = i / 70, a = cx + (hash(i, k + n * 3, 4) - 0.5) * 15 * (1 - h * 0.8), b = 54 - h * 19 + hash(i, k, 5) * 2, c = SCRAP[k][Math.floor(hash(i, k, 6) * 6)], w = 2 + Math.floor(hash(i, k, 8) * 3), l = B.LIT[c] || c; if (Math.abs(a - cx) > 8) continue; q.rect(a, b, w, 2, c).rect(a, b, w, 1, l).set(a + w - 1, b + 1, B.SHADE[c] || c); if (k === 1 && (i === 20 || i === 31 || i === 46)) q.stamp(a, b - 5, i === 31 ? ['.o.', '.O.', 'onm', 'Onm', 'onm'] : ['.h.', 'ihg', 'iwg', 'ihg', 'hgg']); } if (k === 0) q.stamp(cx - 7, 41, ['..2.2..', '.12332.', '2331332', '.3...4.', '2331332', '.23334.', '..3.4..']); if (k === 2) q.stamp(cx - 3, 38, ['.xvvu.', 'xXvvut', 'xvvvut', 'xvvvut', '.vuut.']); if (cold) for (x = cx - 7; x < cx + 7; x++) { y = 20; while (y < 52 && q.get(x, y) === '.') y++; if (hash(x, k, 9) < 0.7) q.set(x, y, 'w'); } }));
    /* the bridge the magnet runs along, lamps on its legs */
    lay(px, q => { [[0, 'xvt'], [58, 'vut']].forEach(([a, t]) => { for (y = 4; y < 57; y++) for (i = 0; i < 3; i++) q.set(a + i + 1, y, t[i]); }); q.rect(1, 5, 60, 5, 'v').rect(1, 5, 60, 1, cold ? 'w' : 'x').rect(1, 9, 60, 1, 't'); for (x = 4; x < 60; x += 6) for (i = 0; i < 3; i++) q.set(x + i, 8 - i, 'k').set(x + i + 1, 8 - i, 'k'); }); [6, 52].forEach(a => { px.rect(a, 12, 5, 1, '4').rect(a, 13, 5, 2, night ? 'X' : 'O').rect(a, 14, 5, 1, night ? 'x' : 'o'); });
    /* what leaves again: bales, neatly tied; the green box; a bench to sort on */
    lay(px, q => { [[17, 52, 'r', 'q', 's'], [28, 53, '2', '4', '1']].forEach(([a, b, c, d, l]) => { q.rect(a, b, 10, 9, c).rect(a, b, 10, 1, l).rect(a + 8, b + 1, 2, 8, d).rect(a, b + 8, 10, 1, d); for (i = 0; i < 10; i++) q.set(a + 1 + (i * 4) % 7, b + 2 + (i * 5) % 6, i & 1 ? d : l); q.rect(a + 2, b, 1, 9, 'I').rect(a + 7, b, 1, 9, 'I'); if (cold) q.rect(a, b - 1, 9, 1, 'w'); }); });
    lay(px, q => { q.rect(42, 48, 15, 13, 'h').rect(41, 46, 17, 3, 'i').rect(41, 46, 17, 1, cold ? 'w' : 'j').rect(42, 49, 1, 12, 'i').rect(54, 49, 3, 12, 'g').rect(42, 60, 15, 1, 'f').rect(43, 61, 2, 2, 'I').rect(54, 61, 2, 2, 'I'); }); px.stamp(45, 51, ['...www..', '..w..w.w', '.w....ww', 'ww...www', 'www..w..', 'w.w..w..', '..wwww..']); lay(px, q => { q.rect(3, 52, 12, 2, 'e').rect(3, 52, 12, 1, 'E').rect(3, 54, 12, 1, 'b').rect(4, 55, 2, 7, 'd').rect(12, 55, 2, 7, 'b').rect(4, 48, 3, 4, 'H').rect(4, 48, 1, 4, 'O').rect(9, 47, 2, 5, 'h').set(9, 47, 'j').rect(12, 50, 3, 2, 'r'); }); grass(px, o, [[3, 63, 2], [38, 63, 0], [58, 63, 1]]);
  }

  /* ================================================================ all of them, and what moves on them */
  const look = G._.buildLook;
  const def = (id, sw, sh, draw, more) => G.defBuild(id, Object.assign({ sw, sh, line: false, snow: false, draw }, more));
  def('town_hall', 64, 116, townHall, { lights: [[32, 95, 2.8], [15, 91, 1.6], [50, 91, 1.6], [32, 41, 1.4]], parts: [
    B.doorPart(25, 82, 14, 25, q => ({ arch: 1, ramp: HALL.door[kind(q)], step: false })),
    { x: 33, y: -4, w: 17, h: 15, n: 8, ms: 150, draw(px, f, o) { px.flag(0, 5, 14, 7, f, 8, HALL.flag[kind(o)]); } },
    /* the bell swings, and the hands of the clock go around */
    { x: 27, y: 18, w: 11, h: 11, n: 12, ms: 130, draw(px, f) { const s = Math.round(1.6 * Math.sin(f / 12 * TAU)); px.rect(5, 0, 1, 2, '4'); lay(px, q => q.stamp(2 + s, 2, ['..xv..', '.xXvu.', '.xvvu.', 'xXvvut', '..kt..'])); } },
    { x: 26, y: 34, w: 13, h: 13, n: 12, ms: 1700, draw(px, f, o) { clock(px, 6, 6, 6, 10 + f / 12, o.night); px.set(6, 12, '.').set(5, 12, '.').set(7, 12, '.'); } },
    /* somebody has something to say to everybody */
    { x: 20, y: 48, w: 24, h: 25, n: 14, ms: 180, when: 'use', draw(px, f, o) { const q = extra(kind(o), { move: 'talk_both', frame: f % 7 }); px.blit(q, 12 - q.fx, 31 - q.fy); } },
    { x: 11, y: 64, w: 43, h: 12, n: 16, ms: 260, when: 'home', draw(px, f, o) { px.somebody(1, 0, 6, 12, f, 16, o.night, 1).somebody(36, 0, 6, 12, (f + 7) % 16, 16, o.night, 2); [4, 39].forEach(x => px.rect(x - 1, 0, 1, 12, '2')); [4, 8].forEach(y => px.rect(1, y, 6, 1, '2').rect(36, y, 6, 1, '2')); } },
    { x: 16, y: 103, w: 34, h: 12, n: 16, ms: 260, when: 'day', draw(px, f) { pigeon(px, 2 + (f > 7 ? 3 : 0), 5, [0, 1, 1, 0, 1, 0, 2, 2, 0, 1, 1, 0, 0, 2, 2, 2][f]); pigeon(px, 24, 1, [0, 0, 0, 1, 1, 0, 0, 0, 1, 0, 0, 0, 1, 1, 0, 0][f], true); } }
  ] });
  const bowlFire = (x, y, w) => ({ x, y, w: w + 6, h: 16, n: 8, ms: 105, when: 'night', draw(px, f) { G._.blaze(px, (w + 5) / 2, 14, w, 9, f, 8, 4, 1); } });
  def('courthouse', 64, 96, courthouse, { lights: [[5, 72, 2.4], [58, 72, 2.4], [32, 70, 2.4], [32, 40, 1.4]], parts: [
    B.doorPart(26, 56, 12, 26, q => ({ ramp: COURT.door[kind(q)], step: false })),
    { x: 18, y: -4, w: 28, h: 23, n: 12, ms: 240, draw(px, f) { scales(px, 13, 6, [0, 1, 1, 2, 2, 1, 0, -1, -1, -2, -1, 0][f]); } }, bowlFire(-2, 60, 6), bowlFire(52, 60, 6),
    /* somebody goes through their papers once more */
    { x: 40, y: 52, w: 20, h: 34, n: 9, ms: 280, when: 'home', draw(px, f, o) { const q = extra(kind(o) + 1, { move: 'read', frame: f }); px.blit(q, 9 - q.fx, 33 - q.fy); } },
    { x: 14, y: 84, w: 36, h: 11, n: 16, ms: 250, when: 'day', draw(px, f) { pigeon(px, 3 + [0, 0, 1, 2, 3, 3, 3, 3, 3, 3, 2, 1, 0, 0, 0, 0][f], 4, [0, 0, 2, 2, 2, 0, 1, 1, 0, 1, 2, 2, 0, 1, 0, 1][f]); pigeon(px, 27, 1, [1, 0, 0, 0, 0, 1, 1, 0, 0, 0, 0, 1, 0, 0, 0, 1][f]); } }
  ] });
  def('post_house', 51, 84, postHouse, { lights: [[12, 66, 2], [38, 66, 1.4]], smoke: [42, 5], parts: [
    B.doorPart(20, 56, 12, 25, q => ({ ramp: POST.door[kind(q)], step: false, pane: false })),
    /* the horse looks out, chews and nods */
    { x: 33, y: 58, w: 12, h: 24, n: 16, ms: 260, draw(px, f, o) { const a = G._.beastPic && G._.beastPic('horse', { dir: 0, frame: 0, pose: 'stand', bred: 2, halter: 1, coat: [{}, { base: 'white', spots: 'none' }, { base: 'black', spots: 'none' }, {}][kind(o)] }), y = [0, 0, 0, 1, 1, 1, 0, 0, 0, 0, 1, 2, 2, 1, 0, 0][f]; if (a) px.blit(a.px, 6 - Math.round(a.ax), 1 + y); lay(px, q => { q.rect(-1, 17, 14, 7, 'd'); for (let x = 0; x < 12; x += 3) q.rect(x, 17, 1, 7, 'b'); q.rect(-1, 17, 14, 1, 'E').rect(-1, 20, 14, 2, 'c').rect(-1, 20, 14, 1, 'e'); }); } },
    { x: 24, y: 55, w: 12, h: 10, n: 12, ms: 170, draw(px, f) { const s = Math.round(Math.sin(f / 12 * TAU)); px.set(5, 0, 'I').set(5, 1, 'I'); lay(px, q => q.stamp(1 + s, 2, HORN)); } },
    /* somebody sorts letters behind the counter */
    { x: 6, y: 62, w: 12, h: 10, n: 8, ms: 200, when: 'use', draw(px, f, o) { const q = extra(kind(o) + 2, { move: 'talk', frame: f }); px.blit(q, 6 - q.fx, 31 - q.fy); px.rect(1 + (f >> 1), 7, 4, 3, 'w').rect(1 + (f >> 1), 7, 4, 1, 'U').set(4 + (f >> 1), 8, 'r'); } },
    /* pigeons: one at home, one that has just come back with news */
    { x: 12, y: 24, w: 28, h: 12, n: 24, ms: 230, when: 'day', draw(px, f) { px.set(16, 6 + (f % 7 === 3 ? 1 : 0), 'w').rect(16, 7, 2, 2, '1').set(15, 7, 'u'); if (f < 14) pigeon(px, f < 2 ? 22 - f * 2 : 19, f < 2 ? 0 : 3, f < 2 || f > 12 ? 3 : [0, 0, 1, 0, 1, 0, 0, 1, 0, 0, 0][f - 2] || 0, true); } },
    { x: 24, y: -4, w: 12, h: 9, n: 20, ms: 280, when: 'day', draw(px, f) { pigeon(px, 1 + [0, 0, 1, 2, 3, 3, 3, 3, 3, 2, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0][f], 2, [0, 0, 2, 2, 2, 0, 0, 1, 0, 2, 2, 0, 1, 0, 1, 1, 0, 0, 0, 0][f]); } }
  ] });
  def('greenhouse', 64, 71, greenhouse, { lights: [[14, 48, 2.4], [50, 48, 2.4], [32, 50, 2.4]], parts: [
    { x: 26, y: 38, w: 13, h: 31, n: 4, when: 'door', draw(px, f, o) { if (f) glassDoor(px, 0, 0, 13, 31, f, o.night); } },
    /* drops run down the panes, each at its own pace */
    { x: 4, y: 12, w: 56, h: 48, n: 16, ms: 140, draw(px, f, o) { [[5, 0, 24], [11, 7, 20], [17, 3, 10], [38, 9, 18], [45, 2, 24], [51, 12, 20], [30, 5, 9], [24, 11, 5]].forEach(([x, at, len], i) => { const t = (f + at) % 16; if (t > 11) return; const y = 5 + Math.round(t * t * 0.09 * len / 6) + (i % 3) * 4 + (x > 14 && x < 42 ? -4 : 14); px.set(x, y, 'w').set(x, y + 1, o.night ? 'w' : 'O').set(x, y + 2, o.night ? 'u' : 'n'); }); } },
    /* somebody waters what grows there */
    { x: 40, y: 35, w: 20, h: 27, n: 8, ms: 180, when: 'use', draw(px, f, o) { const q = extra(kind(o), { move: 'pour', dir: 3, frame: f }); px.blit(q, 7 - q.fx, 29 - q.fy); for (let y = 0; y < 27; y++) { px.set(11, y, 'w').set(12, y, '3').set(3, y, 'w').set(4, y, '3'); } px.rect(0, 11, 20, 1, '1'); } },
    { x: 8, y: 0, w: 48, h: 13, n: 14, ms: 180, when: q => q.season === 3, draw(px, f) { px.steam(12, 12, 10, f, 14, 1).steam(34, 12, 9, f, 14, 3); } },
    { x: 6, y: 34, w: 52, h: 24, n: 24, ms: 130, when: q => !q.night && q.season < 3, draw(px, f) { const t = f / 24 * TAU, x = 10 + 5 * Math.sin(t), y = 12 + 7 * Math.sin(2 * t); px.set(x, y, 'x').set(x + 1, y, 'k').set(x, y - 1, f & 1 ? 'w' : '1'); } }
  ] });
  /* Grass and flowers on the dike, and a wagtail that lives there. */
  const breeze = (x, y, w, h, list) => ({ x, y, w, h, n: 8, ms: 240, draw(px, f, o) { const by = [0, 0, 0, 1, 1, 1, 1, 0][f]; if (o.season !== 3) list.forEach(([a, b], i) => { if (hash(i, Math.floor(o.v * 4), 5) < 0.6) px.set(a + by, b - 3, o.season === 2 ? 'E' : 'wxBC'[(i + Math.floor(o.v * 4)) & 3]).set(a + (by && 1), b - 2, 'h').set(a, b - 1, 'h').set(a + 1, b - 1, 'i').set(a, b, 'g'); }); } });
  const wagtail = (x, y) => ({ x, y, w: 14, h: 10, n: 24, ms: 210, when: q => !q.night, draw(px, f, o) { if (kind(o) !== 2 || f > 15) return; const at = [0, 0, 1, 2, 3, 3, 3, 4, 5, 6, 6, 6, 5, 4, 2, 0][f]; lay(px, q => q.stamp(1 + at, 2 + (f === 0 || f === 15 ? -1 : 0), f % 5 === 4 ? ['.......', '.....II', '..233wk', '.2331w.', 'I..5.5.'] : ['.....I.', '....Iwk', 'I.233w.', '.I2331.', '...5.5.'])); } });
  const DIKE = { parts: [breeze(4, 0, 42, 14, [[6, 12], [17, 9], [27, 10], [37, 12]]), wagtail(18, -2)] }; def('dike', 48, 42, dikeRow, DIKE); def('dike_row', 48, 42, dikeRow, DIKE); def('dike_side', 34, 74, dikeSide, { parts: [breeze(0, 0, 34, 60, [[9, 14], [25, 24], [8, 38], [24, 50]]), wagtail(8, 20)] });
  def('dam', 76, 88, dam, { lights: [[13, 20, 1.6], [64, 20, 1.6], [38, 16, 1.8], [61, 71, 2.4]], parts: [
    { x: 0, y: 0, w: 76, h: 34, n: 8, ms: 210, draw(px, f, o) { const q = new G.Px(76, 34), was = still(o); lake(q, f, o); for (let i = 0; i < px.d.length; i++) if (q.d[i] !== '.' && 'mnoOw'.includes(was.d[i])) px.d[i] = q.d[i]; } },
    { x: 0, y: 46, w: 76, h: 41, n: 8, ms: 85, draw(px, f, o) { const q = new G.Px(76, 88); spill(q, f, o); for (let y = 0; y < 41; y++) for (let x = 0; x < 53; x++) { const c = q.get(x, y + 46); if (c !== '.' && !(o.season === 3 && y < 27 && (x < 28 || x > 42))) px.set(x, y, c); } for (let i = 0; i < 5; i++) { const t = (f / 8 + i / 5) % 1; px.puff(20 + i * 7 + t * 3, 24 - t * 9, 1.8 * (1 - t), 'wwO'); } } },
    /* the wheel hums, and somebody goes along the top to see that all is well */
    { x: 55, y: 65, w: 13, h: 13, n: 8, ms: 60, fast: true, draw(px, f, o) { px.rect(0, 0, 13, 13, '4').rect(0, 0, 13, 1, '2').rect(1, 1, 11, 11, o.night ? 'u' : 'I'); turbine(px, 6, 6, f / 64, o.night); } },
    { x: 46, y: -6, w: 24, h: 34, n: 32, ms: 190, when: q => !q.night, draw(px, f, o) { const go = f < 11 || (f > 15 && f < 27), at = f < 11 ? f : f < 16 ? 11 : f < 27 ? 27 - f : 0, q = extra(kind(o) + 1, go ? { move: 'walk', dir: f < 11 ? 3 : 2, frame: f & 7 } : { move: 'think', dir: 0, frame: f & 7 }), x = 6 + at; px.blit(q, x - q.fx, 33 - q.fy); for (let i = 0; i < 24; i++) { const t = crest(46 + i) + 6; for (let y = t - 2; y < 34; y++) px.set(i, y, '.'); if (px.get(i, t - 3) !== '.') px.set(i, t - 3, '2'); if ((46 + i) % 5 === 2) for (let y = t - 3; y < t; y++) if (px.get(i, y) !== '.') px.set(i, y, '1'); } } }
  ] });
  const kept = {}; function still(o) { const k = o.season + (o.night ? 4 : 0); if (!kept[k]) { const q = new G.Px(76, 88); dam(q, o); kept[k] = q; } return kept[k]; }
  /* Up, a rest, down again: both parts of the crane count the same moments. */
  const LIFT = Array.from({ length: 32 }, (_, f) => f < 14 ? (1 - Math.cos(f / 14 * Math.PI)) / 2 : f < 17 ? 1 : f < 30 ? (1 + Math.cos((f - 16) / 14 * Math.PI)) / 2 : 0), walks = q => q.use && !q.night;
  def('crane', 66, 118, crane, { lights: [[37, 78, 1.8]], parts: [
    { x: 2, y: 70, w: 45, h: 44, n: 32, ms: 150, when: walks, draw(px, f, o) { const up = f < 15, go = up || (f > 16 && f < 30), step = up ? f : 30 - f; treadwheel(px, 2, 70, 0.03 + step / 32, (q, cx, cy) => { const p = extra(kind(o), { move: go ? 'walk' : 'stand', dir: 3, frame: step & 7 }); q.blit(p, Math.round(cx + 1) - p.fx, Math.round(cy + CR.r - 4) - p.fy); }); for (let y = 0; y < 44; y++) for (let x = 38; x < 45; x++) px.set(x, y, '.'); } },
    { x: 46, y: 14, w: 20, h: 100, n: 32, ms: 150, when: walks, draw(px, f, o) { hanging(px, 12, 3, Math.round(80 - 42 * LIFT[f]), Math.sin(f / 32 * TAU * 3) * 1.2, o.season === 3); } },
    { x: 46, y: 14, w: 20, h: 100, n: 12, ms: 260, when: q => !walks(q), draw(px, f, o) { hanging(px, 12, 3, 58, Math.sin(f / 12 * TAU) * 1.3, o.season === 3); } }
  ] });
  def('stilt_house', 50, 84, stiltHouse, { lights: [[17, 40, 2.2], [33, 37, 1.6]], smoke: [25, 4], parts: [
    { x: 2, y: 70, w: 46, h: 14, n: 8, ms: 230, when: q => q.season !== 3, draw(px, f, o) { const q = new G.Px(50, 84); puddle(q, f, o, 25, 77, 22, 6); for (let y = 0; y < 14; y++) for (let x = 0; x < 46; x++) { const c = q.get(x + 2, y + 70), a = x + 2; if (c !== '.' && ![4, 17, 29, 41].some(k => a >= k && a < k + 6) && !(a > 7 && a < 21)) px.set(x, y, c); } } },
    /* the washing on its line, each piece in its own time */
    { x: 23, y: 24, w: 25, h: 22, n: 12, ms: 170, when: q => !q.night, draw(px, f, o) { const c = WASHED[kind(o)]; px.rect(1, 5, 23, 1, 'w'); px.cloth(2, 6, ['a.aaa.a', 'aaaaaaa', 'aaaaaaa', '.aaaaa.', '.aaaaa.', '.aaaaa.', '.aaaaa.'].map(r => r), { a: c[0].split('').reverse().join('') }, f, 12, 0.5); px.cloth(11, 6, ['bbbbb', 'bbbbb', 'bb.bb', 'bb.bb', 'bb.bb', 'bb.bb'], { b: c[1].split('').reverse().join('') }, (f + 4) % 12, 12, 0.7); px.cloth(18, 6, ['cccc', 'cccc', 'cccc', 'cccc', 'cccc'], { c: c[2].split('').reverse().join('') }, (f + 8) % 12, 12, 0.5); } },
    /* the boat bobs */
    { x: 21, y: 68, w: 28, h: 14, n: 10, ms: 260, draw(px, f, o) { const y = 2 + [0, 0, 0, 1, 1, 1, 1, 1, 0, 0][f]; lay(px, q => q.stamp(1, y, ['E......................d.', 'eE....................dc.', 'deEEEEEEEEEEEEEEEEEEEedc.', '.deaaaaccaaaaaccaaaaadc..', '.cddeeeeeeeeeeeeeeeeddb..', '..cdddddddddddddddddcb...', '...bcccccccccccccccbb....', '....bbbbbbbbbbbbbbb......'])); if (o.season !== 3) for (let x = 5; x < 22; x += 3) px.set(x + (f >> 2), y + 9, 'O'); } },
    /* somebody sits on the edge with a rod */
    { x: 26, y: 28, w: 30, h: 50, n: 9, ms: 260, when: q => q.inside > 0 && !q.night, draw(px, f, o) { const q = extra(kind(o) + 1, { move: 'sit_look', dir: 3, frame: f }); px.blit(q, 8 - q.fx, 25 - q.fy); px.line(12, 15, 20, 7, 'e').set(20, 7, 'c'); for (let y = 8; y < 45; y++) if (y % 4) px.set(20, y, y < 20 ? '1' : '2'); px.set(20, 45 + (f % 5 === 3 ? 1 : 0), 'r').set(20, 46 + (f % 5 === 3 ? 1 : 0), 'w'); } }
  ] });
  def('ice_house', 50, 63, iceHouse, { lights: [[41, 34, 1.7]], parts: [
    /* the cold comes out along the ground */
    { x: 6, y: 40, w: 34, h: 21, n: 16, ms: 210, draw(px, f) { for (let i = 0; i < 6; i++) { const t = (f / 16 + i / 6) % 1; if (t > 0.86) continue; px.puff(19 + (i % 2 ? -1 : 1) * t * 11 + Math.sin(i) * 2, 17 - t * 2 + (i % 3), 2.4 * Math.sin(Math.PI * Math.min(1, t * 1.15)), 'wOO'); } } },
    { x: 14, y: 39, w: 20, h: 20, n: 20, ms: 130, draw(px, f) { px.star(8, 9, f - 2).star(14, 13, f - 9).star(5, 15, f - 14); } },
    { x: -8, y: 28, w: 24, h: 34, n: 8, ms: 230, when: 'use', draw(px, f, o) { const q = extra(kind(o) + 1, { move: 'saw', dir: 3, frame: f, wear: 'wool_cloak' }); px.blit(q, 10 - q.fx, 32 - q.fy); } }
  ] });
  def('storm_cellar', 50, 45, stormCellar, { lights: [[25, 34, 1.8]], parts: [
    { x: 4, y: 8, w: 42, h: 34, n: 4, when: 'door', draw(px, f, o) { if (!f) return; const q = new G.Px(50, 45); q.rect(16, 18, 18, 23, o.night ? 'V' : 'k'); for (let i = 0; i < 6; i++) q.rect(17, 22 + i * 3, 16, 1, 'vvuuut'[i]).rect(17, 23 + i * 3, 16, 1, 'utttWW'[i]); q.rect(22, 18, 6, 4, 'x').rect(23, 19, 4, 2, 'X'); cellarDoor(q, 0, f); cellarDoor(q, 1, f); px.blit(q, -4, -8); } },
    { x: 34, y: -5, w: 12, h: 10, n: 8, ms: 150, draw(px, f) { const w = [4, 3, 1, 3][f & 3]; lay(px, q => { q.rect(5, 6, 1, 3, '4').rect(5 - w, 2, w * 2 + 1, 5, '2').rect(5 - w, 2, w * 2 + 1, 1, 'w').rect(5 + w, 3, 1, 4, '4'); for (let i = -w + 1; i < w; i += 2) q.rect(5 + i, 3, 1, 4, f & 1 ? '4' : '3'); }); } },
    { x: 6, y: 1, w: 20, h: 14, n: 18, ms: 300, when: q => !q.night, draw(px, f, o) { if (kind(o) === 3) return; const k = f < 12 ? 0 : f < 15 ? 1 : 0, t = f % 6 < 3 ? 0 : 1; lay(px, q => { q.stamp(5, 5, k ? ['..J.J....', '..JJJ....', '..kJk....', '.JwwJJJ..', 'JJwwJJJJ.', '.J.J.J.J.'] : ['.J.J.....', '.JJJ.....', 'JtJtJJJ..', '.JwJJJJJ.', '.JJJJJJJJ']); q.set(14, 9 - t, 'J').set(14, 8 - t, 't'); if (kind(o) === 1) q.swap({ J: '2', t: '4', w: 'w' }); if (kind(o) === 2) q.swap({ J: 'b', t: 'a', w: 'E' }); }); } }
  ] });
  def('cistern', 46, 60, cistern, { parts: [
    { x: 8, y: 34, w: 30, h: 16, n: 8, ms: 170, draw(px, f, o) { const q = new G.Px(46, 60); vault(q, f, o); for (let y = 0; y < 16; y++) for (let x = 0; x < 30; x++) { const c = q.get(x + 8, y + 34); if (c !== '.' && !(x > 23 && y > 6)) px.set(x, y, c); } } },
    /* one drop after the other, and its rings */
    { x: 12, y: 17, w: 24, h: 30, n: 20, ms: 95, draw(px, f) { if (f < 9) { const y = 2 + Math.round(f * f * 0.24); px.set(8, y, 'w').set(8, y + 1, 'O'); } else if (f < 16) { const r = (f - 8) * 1.4; for (let a = 0; a < 40; a++) { const x = 8 + Math.cos(a / 40 * TAU) * r, y = 23 + Math.sin(a / 40 * TAU) * r * 0.32; if (x > -3 && x < 24) px.set(x, y, f < 12 ? 'w' : 'O'); } if (f < 12) px.set(8, 20 - (f - 9), 'w'); } if (f === 3) px.set(18, 4, 'w'); if (f > 3 && f < 12) px.set(18, 4 + Math.round((f - 3) * (f - 3) * 0.28), 'O'); } }
  ] });
  def('law_stone', 26, 48, lawStone, { lights: [[21, 34, 1.4]], parts: [
    /* light runs along the lines, as if somebody were reading them */
    { x: 5, y: 17, w: 17, h: 18, n: 24, ms: 110, draw(px, f, o) { const k = Math.floor(f / 4), at = (f % 4) * 3; if (k > 5) return; const [a, w] = LINES[k]; for (let x = at; x < at + 4 && x < w + 2; x++) if (hash(x >> 1, k, 5) > 0.2 && x + a < 20) px.set(a - 4 + x, 1 + k * 3, kind(o) < 2 ? 'x' : 'u'); } },
    { x: 17, y: 30, w: 9, h: 10, n: 6, ms: 120, draw(px, f) { [[2, 6], [5, 7]].forEach(([x, y], i) => { const s = (f + i * 2) % 6; px.set(x, y, 'x').set(x, y - 1, s & 1 ? 'x' : 'v').set(x, y - 2, s % 3 === 1 ? 'v' : '.').set(x + (s > 3 ? 1 : 0), y - (s > 2 ? 2 : 1), 'v').set(x, y, 'X'); }); } }
  ] });
  def('wrestling_ring', 60, 62, wrestlingRing, { lights: [[5, 5, 2.4], [55, 5, 2.4]], parts: [bowlFire(-1, -9, 6), bowlFire(49, -9, 6),
    { x: 38, y: -1, w: 20, h: 16, n: 8, ms: 140, when: 'use', draw(px, f) { const d = [3, 1, 0, 1, 3, 2, 1, 2][f]; lay(px, q => q.line(4, 1 + d, 8, 5, 'e').set(8, 5, 'U').set(9, 5, 'U').set(8, 6, 'Y').set(9, 6, 'Y')); if (f === 2 || f === 3) px.set(3, 3, 'w').set(17, 3, 'w').set(2, 1, 'w').set(18, 1, 'w'); } },
    { x: 14, y: 22, w: 32, h: 26, n: 10, ms: 130, when: 'use', draw(px, f) { for (let i = 0; i < 4; i++) { const t = ((f + i * 2.5) % 10) / 10, x = 16 + Math.cos(i * 2.2) * 9, y = 15 + Math.sin(i * 2.2) * 6; if (t < 0.7) px.puff(x + t * 4, y - t * 5, 2.4 * Math.sin(Math.PI * (t / 0.7)), 'EeP'); } } }
  ] });
  def('fish_pond', 58, 44, fishPond, { parts: [
    { x: 3, y: 5, w: 53, h: 35, n: 16, ms: 170, draw(px, f, o) { if (o.season === 3) return; const q = new G.Px(58, 44), was = stillPond(o); pond(q, f, o); for (let y = 0; y < 35; y++) for (let x = 0; x < 53; x++) { const c = was.get(x + 3, y + 5), d = q.get(x + 3, y + 5); if (d !== '.' && 'lmnoO'.includes(c) && shore(x + 3, y + 5) < 0.96) px.set(x, y, d); } } },
    /* each of them has a round of its own */
    { x: 3, y: 5, w: 53, h: 35, n: 48, ms: 150, draw(px, f, o) {
      const cold = o.season === 3, n = kind(o), was = stillPond(o); (cold ? [[35, 20, 4, 1.4, 0.1], [35, 21, 3, 1, 0.6]] : [[15, 12, 7, 4, 0.1], [35, 11, 9, 4, 0.55], [26, 18, 11, 4, 0.8], [38, 25, 7, 3, 0.3], [24, 28, 9, 2, 0.65]]).forEach(([x, y, a, b, at], i) => { const way = i & 1 ? -1 : 1, t = (f / 48 + at) * TAU * way, X = Math.round(x + Math.cos(t) * a), Y = Math.round(y + Math.sin(t) * b), left = Math.sin(t) * way > 0, s = SKIN[(i + n) % 6], l = KOI[(f + i) >> 1 & 1]; for (let j = 0; j < 5; j++) for (let k = 0; k < 11; k++) { const u = X - 5 + k, v = Y - 2 + j, c = l[j][left ? k : 10 - k]; if (c === '.' || !'lmnoO'.includes(was.get(u + 3, v + 5))) continue; if ('lmn'.includes(was.get(u + 3, v + 7))) px.set(u, v + 2, px.get(u, v + 2) === '.' ? 'l' : px.get(u, v + 2)); px.set(u, v, c === 'k' ? 'k' : s[c - 1]); } });
      if (cold) return; [[9, 9, 0], [40, 27, 1], [43, 15, 0], [23, 29, 1], [30, 7, 1]].forEach(([x, y, k], i) => { const b = (f + i * 9) % 48 < 24 ? 0 : 1; px.stamp(x - 3, y - 1 + b, k ? ['.jihh.', 'ihghhg', 'hhhhgg', '.hggf.'] : ['.jiih', 'ihhg.', 'hhhhg', '.ggf.']); if (o.season < 2 && (i + n) % 3 === 0) px.stamp(x - 1, y - 3 + b, ['.B.', 'BwC', '.C.']); }); const r = (f % 24) - 4; if (r > 0 && r < 9) for (let a = 0; a < 44; a++) { const x = 28 + Math.cos(a / 44 * TAU) * r, y = 20 + Math.sin(a / 44 * TAU) * r * 0.5; if ('mno'.includes(was.get(Math.round(x) + 3, Math.round(y) + 5)) && px.get(Math.round(x), Math.round(y)) === '.') px.set(x, y, r < 5 ? 'w' : 'O'); } } }
  ] });
  const ponds = {}; function stillPond(o) { const k = o.season + kind(o) * 4; if (!ponds[k]) { ponds[k] = new G.Px(58, 44); fishPond(ponds[k], o); } return ponds[k]; }
  const GUST = [0, 0, 0, 0, 1, 2, 3, 2, 1, 0, 0, 0];
  def('tree_nursery', 60, 53, (px, o) => nursery(px, o), { parts: [
    { x: 0, y: 0, w: 60, h: 53, n: 12, ms: 170, when: q => q.season !== 3, draw(px, f, o) { if (!GUST[f]) return; const q = new G.Px(60, 53); nursery(q, o, GUST[f], true); px.blit(q, 0, 0); } },
    { x: 36, y: 16, w: 24, h: 34, n: 8, ms: 190, when: 'use', draw(px, f, o) { const q = extra(kind(o), { move: 'pour', dir: 2, frame: f }); px.blit(q, 15 - q.fx, 32 - q.fy); } },
    { x: 8, y: 2, w: 40, h: 14, n: 24, ms: 210, when: q => !q.night, draw(px, f, o) { if (f > 17) return; const at = f < 2 ? 0 : f < 9 ? 1 : f < 11 ? 2 : 3, x = [30, 27, 15, 5][at], y = [0, 6, 1, 6][at], k = at === 0 || at === 2 || f === 17 ? 1 : 0; lay(px, q => q.stamp(x, y, k ? ['n....n', 'nm..mn', '.mnnm.', '.nnkx.', '..xx..'] : f % 4 === 3 ? ['......', '..mm..', 'nnmnk.', '.mnxxu', '..t.t.'] : ['...nn.', '..nnkx', 'mnnxx.', '.mnx..', '..t.t.'])); } }
  ] });
  const PUMPING = [3, 2, 0, -2, -3, -3, -1, 1], working = o => o.state & 1;
  def('fire_pump', 50, 49, (px, o) => firePump(px, o, null), { parts: [
    { x: 0, y: 0, w: 50, h: 18, n: 8, ms: 110, when: 'use', draw(px, f) { handle(px, 9, PUMPING[f]); } },
    { x: 0, y: 0, w: 50, h: 18, n: 8, ms: 110, when: q => !q.use, draw(px, f, o) { handle(px, 9, working(o) ? PUMPING[f] : 1); } },
    /* the water, as high as a roof */
    { x: -14, y: -34, w: 34, h: 62, n: 8, ms: 80, draw(px, f, o) { if (!working(o)) return; for (let i = 0; i < 74; i++) { const t = i / 73, x = 15 - t * 11 + t * t * 4, y = 55 - Math.sin(t * 2.4) * 52 * (t < 0.65 ? 1 : 1.02), k = B.mod(i - f * 1.5, 6); if (t > 0.9 && k > 3) continue; px.set(x, y, k < 2 ? 'w' : 'O').set(x + 1, y, k < 4 ? 'O' : 'o'); if (t > 0.5 && k === 0) px.set(x - 2 - t * 2, y + 1, 'w'); } for (let i = 0; i < 6; i++) { const t = (f / 8 + i / 6) % 1; px.set(9 - i + t * 4, 4 + t * 26 + i, 'O'); } } },
    { x: 17, y: 2, w: 16, h: 24, n: 20, ms: 130, draw(px, f) { px.star(5, 8, f - 3); if (f > 5 && f < 12) px.set(4, 4 + (f - 5) * 2, 'w').set(5, 4 + (f - 5) * 2, 'w'); } }
  ] });
  def('siren', 35, 91, sirenPost, { lights: [[17, 6, 2.2]], parts: [
    { x: 10, y: 0, w: 15, h: 12, n: 8, ms: 95, draw(px, f, o) { if (working(o) || o.night) beacon(px, 7, 10, f); } },
    /* what one hears: rings that run out of the horns */
    { x: -14, y: 4, w: 63, h: 40, n: 8, ms: 95, draw(px, f, o) { if (!working(o)) return; [-1, 1].forEach(d => [14, 24].forEach((y0, k) => { for (let i = 0; i < 3; i++) { const t = ((f + k * 3) / 8 + i / 3) % 1, r = 3 + t * 13; for (let a = -9; a <= 9; a++) { const b = a / 9 * 0.95; if (t > 0.66 && a & 1) continue; px.set(31 + d * (16 + Math.cos(b) * r * 0.7), y0 + Math.sin(b) * r, t < 0.34 ? 'X' : t < 0.66 ? 'x' : 's'); } } })); } },
    { x: 7, y: -9, w: 20, h: 14, n: 24, ms: 260, when: q => !q.night, draw(px, f, o) { if (working(o) || kind(o) > 1 || f > 13) return; pigeon(px, f < 2 || f > 11 ? 12 : 6, f < 2 || f > 11 ? 0 : 4, f < 2 || f > 11 ? 3 : f % 5 === 2 ? 1 : 0); } }
  ] });
  def('weather_radar', 52, 99, weatherRadar, { frames: 16, ms: 170, lights: [[10, 81, 2], [26, 40, 1.4]], parts: [
    { x: 5, y: 76, w: 10, h: 11, n: 12, ms: 170, draw(px, f, o) { px.rect(0, 0, 10, 11, '1').rect(0, 0, 10, 1, 'w').rect(1, 1, 8, 9, o.night ? 'g' : 'f'); sweep(px, 5, 5, f / 12); } },
    { x: 35, y: 80, w: 9, h: 8, n: 10, ms: 230, draw(px, f, o) { px.set(3, 2, f & 1 ? 'i' : 'g').set(5, 2, f % 5 < 2 ? 'x' : 't'); if (f < 3) px.set(4, 2, 'r'); } },
    { x: 22, y: 34, w: 9, h: 6, n: 8, ms: 240, when: 'night', draw(px, f) { if (f < 4) px.rect(4, 2, 2, 2, 'r').set(4, 2, 's').set(3, 2, 'q').set(6, 2, 'q'); } }
  ] });
  const HAUL = Array.from({ length: 24 }, (_, f) => f < 4 ? [0, f * 5, 0] : f < 6 ? [0, 17, 1] : f < 10 ? [0, 17 - (f - 5) * 4.2, 1] : f < 15 ? [(f - 9) * 6.4, 0, 1] : f < 17 ? [32, 6, 1] : f < 19 ? [32, 6, 0] : [32 - (f - 18) * 6.4, 0, 0]);
  def('recycling_yard', 62, 64, recycling, { lights: [[8, 14, 1.8], [54, 14, 1.8]], parts: [
    /* the magnet picks something up, carries it over and lets it fall */
    { x: 4, y: 0, w: 54, h: 46, n: 24, ms: 170, when: 'use', draw(px, f) { const [x, d, has] = HAUL[f]; magnet(px, 11 + Math.round(x), Math.round(d), has, f); } },
    { x: 4, y: 0, w: 54, h: 46, n: 10, ms: 260, when: q => !q.use, draw(px, f) { magnet(px, 26, Math.round(1.5 + 0.8 * Math.sin(f / 10 * TAU)), 0, f); } },
    { x: -6, y: 28, w: 22, h: 35, n: 8, ms: 180, when: 'use', draw(px, f, o) { const q = extra(kind(o), { move: 'pluck', dir: 3, frame: f }); px.blit(q, 8 - q.fx, 33 - q.fy); } },
    { x: 22, y: 26, w: 22, h: 24, n: 20, ms: 130, draw(px, f) { px.star(6, 12, f - 2).star(14, 8, f - 8).star(10, 17, f - 14); } }
  ] });
  /* ================================================================ how they stand in the world */
  /* Which neighbors a piece of dike runs into: 1 on the left or above, 2 on the right or below. */
  G._.joins = b => {
    if (!b || b.k !== 'dike' || !G.S || !G.S.builds) return b && b.join ? b.join : 0; const up = b.h > b.w, list = G.S.builds; let j = 0;
    for (let i = 0; i < list.length; i++) { const q = list[i]; if (q.k !== 'dike' || q === b) continue; if (up ? q.x < b.x + b.w && q.x + q.w > b.x : q.y < b.y + b.h && q.y + q.h > b.y) { if (up ? q.y + q.h === b.y : q.x + q.w === b.x) j |= 1; if (up ? q.y === b.y + b.h : q.x === b.x + b.w) j |= 2; } } return j;
  };
  /* A dike is drawn for its own place, so that several of them join; one that runs away from us looks different. */
  G._.buildLook = b => b.k === 'dike' ? (b.h > b.w ? 'dike_side' : 'dike_row') : look(b);
  /* People walk on the sand of the ring and along the edge of the pond, so both are drawn before everybody who stands. */
  const flat = G._.liesFlat; G._.liesFlat = b => b.k === 'wrestling_ring' || b.k === 'fish_pond' || (flat ? flat(b) : false);
})();
