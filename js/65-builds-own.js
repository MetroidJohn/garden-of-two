/* Garden of Two — buildings that people think up themselves: five of the forms in js/12-forms-2.js stand outdoors, a bench, a swing, a tub, a sundial and a weather vane, each in all of its materials.
   Their small pictures for panels and hands come from js/12-forms.js, these are what one sees in the town: one tile on the ground, as large as they would be beside a person of 30 pixels. */
(function () {
  'use strict';
  const { mod, TAU } = G._.brush, hash = G.hash;
  const kind = o => Math.min(3, Math.floor((o.v || 0) * 4)), lay = (px, draw) => G._.lay(px, draw);
  /* Rows of tones: 6 a glint, 9 light, 8 middle, 7 dark, 0 the darkest tone of the material; every other letter is itself. */
  const tones = mat => { const m = G.MATS[mat]; return { 6: m[4] || m[1], 9: m[1], 8: m[2], 7: m[3], 0: m[5] || m[3] }; };
  const put = (px, x, y, rows, t) => { rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) if (r[i] !== '.') px.set(x + i, y + j, t[r[i]] || r[i]); }); return px; };
  /* A bar of the material: light above, dark below. grain: here and there a darker dot, for wood and stone. */
  const bar = (px, x, y, w, h, t, rough) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px.set(x + i, y + j, t[j === 0 ? (i === 0 ? 6 : 9) : j === h - 1 && h > 1 ? 7 : rough && hash(x + i >> 1, y + j, 3) < 0.18 ? 7 : 8]); return px; };
  const ROUGH = { plank: 1, stick: 1, stone: 1, bark: 1 };
  /* Grass at its feet, and in winter snow. */
  const tufts = (px, spots, o) => { if (o.season === 3) spots.forEach(([x, y]) => px.set(x - 1, y, 'w').set(x, y - 1, 'w').set(x, y, 'w').set(x + 1, y, 'O')); else spots.forEach(([x, y, k]) => px.set(x, y, 'g').set(x - 1, y - 1, 'h').set(x + 1, y - 1, 'i').set(x + (k ? 1 : -1), y - 2, o.season === 2 ? 'v' : 'j').set(x, y - 1, 'h')); return px; };
  /* Everything that looks at the sky gets a cap of snow, n deep. */
  const snowed = (px, o, n) => { if (o.season !== 3) return px; for (let x = 0; x < px.w; x++) for (let y = 1; y < px.h; y++) { const c = px.get(x, y); if (c === '.' || c === 'k') continue; const deep = (n || 1) + (hash(x >> 1, 5, 9) > 0.55 ? 1 : 0); for (let j = 0; j < deep; j++) if (px.get(x, y + j) !== '.') px.set(x, y + j, j === deep - 1 && deep > 1 ? 'O' : 'w'); break; } return px; };
  const build = (key, def) => { if (G.FORMS && G.FORMS[key]) G.FORMS[key].mats.forEach(mat => { const t = tones(mat), d = def(mat, t); G.defBuild('o_' + mat + '_' + key, Object.assign({ line: false, snow: false }, d)); }); };

  /* ================================================================ a bench: whoever sits down here sees who comes along */
  const CAT = [['............', '.u.u........', 'uvuvu.uuut..', 'ukvkuuvvuut.', 'uvsvuvvuvvut', '.uvvuvuvvuut', '..utttttttt.'], ['............', '............', '.u.u..uuut..', 'uvuvuuvvuut.', 'uvsvuvvuvvut', '.uvvuvuvvuut', '..utttttttt.']];
  build('bench', (mat, t) => ({ sw: 28, sh: 25,
    draw(px, o) {
      const r = ROUGH[mat], metal = mat === 'iron' || mat === 'steel', v = kind(o);
      if (mat === 'stone') {
        lay(px, q => { bar(q, 3, 3, 22, 8, t, 1); put(q, 5, 5, ['7777777777777777', '7..............9', '7..............9'].map(s => s.slice(0, 18).padEnd(18, '.')), t); q.rect(6, 5, 16, 1, t[7]).rect(6, 8, 16, 1, t[9]); });
        lay(px, q => { [4, 19].forEach(x => { bar(q, x, 16, 5, 7, t, 1); q.rect(x + 4, 17, 1, 6, t[0]); }); });
      } else {
        lay(px, q => { [3, 23].forEach(x => q.rect(x, 2, 2, 20, t[7]).rect(x, 2, 1, 20, metal ? t[8] : t[8])); if (metal) { for (let x = 7; x < 22; x += 3) q.rect(x, 3, 1, 9, t[8]).rect(x + 1, 3, 1, 9, t[0]); q.rect(3, 2, 22, 1, t[9]).rect(3, 3, 22, 1, t[7]); } else [2, 6].forEach(y => bar(q, 2, y, 24, 3, t, r)); });
        lay(px, q => { [[3, 3], [22, 3]].forEach(([x, w]) => q.rect(x, 16, w, 7, t[8]).rect(x, 16, 1, 7, t[9]).rect(x + w - 1, 16, 1, 7, t[0])); });
      }
      lay(px, q => { q.rect(2, 11, 24, 4, t[9]).rect(2, 12, 24, 1, t[8]).rect(2, 14, 24, 1, t[8]).rect(2, 15, 24, 2, t[7]).rect(2, 16, 24, 1, t[0]).rect(2, 11, 8, 1, t[6]); if (r) for (let x = 3; x < 25; x += 4) if (hash(x, 4, 7) < 0.6) q.set(x, 13, t[7]).set(x + 1, 13, t[7]); if (metal) for (let x = 4; x < 25; x += 2) q.set(x, 12, t[7]).set(x, 14, t[7]); });
      if (metal) lay(px, q => { [1, 25].forEach(x => q.rect(x, 7, 2, 6, t[8]).rect(x, 7, 1, 6, t[9])); });
      px.shade(4, 17, 20, 1); px.dim = null; if (v !== 2 && mat !== 'stone') px.shade(5, 11, 18, 1);
      if (o.season === 3) for (let x = 2; x < 26; x++) { const deep = hash(x >> 1, 6, 4) < 0.55 ? 2 : 1; px.rect(x, 11, 1, deep, 'w').set(x, 11 + deep, 'O'); }
      if (v === 1) lay(px, q => put(q, 15, 8, ['.srrq', 'srrrq', 'rwrwq', 'qqqqp'], t)); if (v === 1) lay(px, q => put(q, 6, 10, ['ww1ww', 'w31w3', 'qqqqq'], t));
      if (v === 3) lay(px, q => put(q, 5, 5, o.season === 3 ? ['......', '..w...', '.wwO..', 'JttttW', '.JttW.', '.JtWW.'] : ['.r..x.', 'rvrixi', '.hihih', 'JttttW', '.JttW.', '.JtWW.'], t));
      snowed(px, o); tufts(px, [[2, 23, 0], [14, 23, 1], [26, 23, 0]], o);
    },
    parts: [{ x: 13, y: 6, w: 13, h: 8, n: 2, ms: 1300, line: true, when: () => true, draw(px, f, o) { if (kind(o) === 0) px.stamp(1, 0, CAT[f]); } },
      { x: 4, y: 0, w: 9, h: 7, n: 12, ms: 260, line: true, draw(px, f, o) { if (kind(o) !== 2 || o.season === 3 && f > 5) return; const hop = f === 4 || f === 9 ? 1 : 0, x = f < 5 ? 1 : 3; px.stamp(x, 1 - hop + (f === 7 ? 1 : 0), f < 9 ? ['.nn..', 'vkOn.', '.OOnm', '..v..'] : ['..nn.', '.nOkv', 'mnOO.', '..v..']); } }] }));

  /* ================================================================ a swing: when nobody is on it, the wind is */
  const SEAT = { stick: 1, hide: 2, cloth: 2, rubber: 3, plastic: 1 };
  build('swing', (mat, t) => ({ sw: 30, sh: 47,
    draw(px, o) {
      const cold = o.season === 3; px.oval(15, 42, 8, 2.4, cold ? 'O' : 'R').oval(15, 42, 6, 1.5, cold ? '1' : 'T').set(9, 41, cold ? 'w' : 'P').set(20, 43, cold ? 'w' : 'P');
      lay(px, q => { q.limb([[8, 4], [9, 38]], 2, 'cba').limb([[22, 4], [21, 38]], 2, 'cba'); }); lay(px, q => { q.limb([[6, 4], [3, 44]], 3, 'dcb').limb([[24, 4], [27, 44]], 3, 'dcb'); q.set(5, 20, 'b').set(4, 31, 'a').set(25, 16, 'b').set(26, 30, 'a'); });
      lay(px, q => { q.rect(1, 2, 28, 4, 'c').rect(1, 2, 28, 1, 'e').rect(1, 3, 28, 1, 'd').rect(1, 5, 28, 1, 'b').rect(27, 2, 2, 4, 'E').set(28, 4, 'd').set(27, 5, 'd').set(4, 4, 'b').set(17, 3, 'c').set(18, 3, 'c').set(22, 4, 'b'); [10, 19].forEach(x => q.rect(x, 1, 2, 5, 'E').rect(x + 1, 1, 1, 5, 'd').set(x, 3, 'e')); [5, 24].forEach(x => q.rect(x, 4, 2, 1, 'E').rect(x, 5, 2, 1, 'e')); });
      if (kind(o) === 1 && !cold) lay(px, q => q.leaves([[3, 5, 3, 2, 0], [5, 9, 2, 3, 0], [4, 13, 2, 2, 0]], 5, o.season === 2 ? 'Vtuvx' : 'fghij')); if (kind(o) === 3) lay(px, q => put(q, 21, 6, ['..E..', '.rrq.', 'xvxvx', 'nonon', '.srq.', '..n..'], t));
      snowed(px, o); tufts(px, [[2, 45, 0], [27, 45, 1], [8, 40, 1], [22, 40, 0]], o);
    },
    parts: [{ x: 5, y: 5, w: 20, h: 42, n: 16, ms: 190, draw(px, f, o) {
      const s = Math.sin(f / 16 * TAU), near = Math.round(s), y = 28 + Math.round(s * 1.6), half = 5 + near, shape = SEAT[mat], lo = shape === 3 ? y - 2 : y; for (let j = 0; j < lo; j++) { const w = 4.5 + (half - 0.5 - 4.5) * j / lo; px.set(9.5 - w, j, j % 3 ? 'e' : 'c').set(9.5 + w, j, j % 3 ? 'd' : 'b'); }
      const q = new G.Px(20, 42); if (shape === 3) { for (let v = -5; v < 6; v++) for (let u = -5; u < 6; u++) { const d = Math.hypot(u, v); if (d < 5.4 && d > 2.3) q.set(9.5 + u, y + 2 + v, d > 4.4 ? (u + v < 0 ? t[9] : t[7]) : u + v < -2 ? '3' : u + v < 3 ? t[8] : t[0]); } }
      else if (shape === 2) for (let x = -half; x < half; x++) { const d = Math.round(2.4 * (1 - Math.pow((x + 0.5) / half, 2))); q.set(10 + x, y - 1 + d, t[9]).set(10 + x, y + d, t[8]).set(10 + x, y + 1 + d, t[7]); }
      else q.rect(10 - half, y, half * 2, 1, t[9]).rect(10 - half, y + 1, half * 2, 1, t[8]).rect(10 - half, y + 2, half * 2, 1, t[7]).set(10 - half, y, t[6]);
      if (o.season === 3 && shape !== 3) for (let x = -half + 1; x < half - 1; x++) q.set(10 + x, y - 1 + (shape === 2 ? 1 : 0), 'w'); px.blit(q.contour(), 0, 0);
    } }] }));

  /* ================================================================ a tub under the open sky, with foam, a towel, and somebody's duck */
  build('tub', (mat, t) => { const metal = mat === 'copper' || mat === 'iron'; return { sw: 30, sh: 32, lights: metal ? [[15, 27, 1.2]] : [],
    draw(px, o) {
      const cold = o.season === 3, r = mat === 'stone' || mat === 'plank', in_ = (x, y, cy, rx, ry) => { const u = (x - 14.5) / rx, v = (y - cy) / ry; return u * u + v * v <= 1; };
      if (metal) lay(px, q => { [5, 21].forEach(x => { q.rect(x, 24, 4, 5, '3').rect(x, 24, 4, 1, '1').rect(x + 3, 25, 1, 4, '4').rect(x, 28, 4, 1, '5'); }); }); else lay(px, q => { [[4, 24], [21, 24], [12, 26]].forEach(([x, y]) => put(q, x, y, mat === 'plastic' ? ['999', '87.', '7..'] : ['9988', '8887', '.870', '.77.'], t)); });
      if (metal) { px.rect(9, 27, 12, 2, 'a').coals(10, 27, 10, 3); }
      lay(px, q => { for (let y = 12; y < 27; y++) { const k = y < 14 ? 13 : 13 - Math.pow((y - 13) / 13, 2) * 5.2; for (let x = Math.ceil(14.5 - k); x <= 14.5 + k; x++) { const u = (x - 14.5) / k; q.set(x, y, u < -0.82 ? t[9] : u < -0.62 && y < 22 ? t[6] : u < 0.36 ? t[r && hash(x >> 1, y, 5) < 0.16 ? 7 : 8] : u < 0.8 ? t[7] : t[0]); } }
        if (mat === 'plank') { for (let x = 2; x < 28; x += 4) for (let y = 15; y < 26; y++) if (q.get(x, y) !== '.') q.set(x, y, t[7]); [17, 23].forEach(y => { for (let x = 0; x < 30; x++) if (q.get(x, y) !== '.') q.set(x, y, x < 9 ? '2' : x < 19 ? '4' : '5'); }); }
        if (mat === 'clay' || mat === 'stone') for (let x = 0; x < 30; x++) if (q.get(x, 19) !== '.') q.set(x, 19, x % 4 < 2 ? (mat === 'clay' ? 'e' : t[9]) : t[7]).set(x, 20, x % 4 === 1 ? t[0] : q.get(x, 20)); });
      lay(px, q => { for (let y = 6; y < 17; y++) for (let x = 0; x < 30; x++) if (in_(x, y, 11, 14, 4.9)) q.set(x, y, in_(x, y, 11, 12, 3.4) ? (y < 9 ? t[0] : 'm') : y < 9 ? t[8] : x < 8 ? t[6] : x < 22 ? t[9] : t[8]); });
      for (let y = 8; y < 15; y++) for (let x = 2; x < 28; x++) if (in_(x, y, 11.4, 11.6, 3)) px.set(x, y, hash(x >> 1, y, 8) < 0.62 ? (hash(x, y, 4) < 0.7 ? 'w' : 'O') : y < 10 ? 'n' : 'o');
      [[7, 9, 2], [20, 9, 2.4], [14, 8, 1.6]].forEach(([x, y, k]) => { px.disc(x, y, k, 'w').set(x + 1, y + 1, 'O').set(x - 1, y - 1, 'w').set(Math.round(x + k), y, '1'); });
      if (kind(o) !== 1) lay(px, q => put(q, 21, 10, ['srrrr.', 'srrrrq', 'swwwwq', 'srrrrq', 'swwwwq', 'srrrrq', 'srrrrq', 'q.q.q.'], t)); if (kind(o) === 1) lay(px, q => put(q, 1, 20, ['.EEEE.', 'eddddc', '.c..b.', '.c..b.', '.c..b.', '.c..b.', '.b..a.'], t)); if (kind(o) === 1) lay(px, q => put(q, 2, 17, ['wwU.', 'wUUY'], t));
      if (cold) { for (let x = 1; x < 29; x++) for (let y = 5; y < 13; y++) { if (px.get(x, y) === '.' || px.get(x, y) === 'k') continue; if (!in_(x, y, 11, 12, 3.4) && hash(x >> 1, 2, 6) < 0.8) px.set(x, y, 'w'); break; } } tufts(px, [[2, 30, 0], [27, 30, 1]], o);
    },
    parts: [{ x: 5, y: 4, w: 9, h: 9, n: 8, ms: 420, line: true, draw(px, f, o) { if (kind(o) === 2) return; const y = [0, 0, 1, 1, 1, 1, 0, 0][f], x = [0, 0, 0, 1, 1, 1, 1, 0][f]; put(px, 1 + x, 1 + y, ['.xx...', 'uxk...', '.xxx.x', '.xxxxv', '..vvu.'], tones(mat)); } },
      { x: 12, y: 0, w: 10, h: 12, n: 10, ms: 190, draw(px, f) { px.steam(3, 9, 9, f, 10, 0).steam(7, 7, 7, f, 10, 1); } }].concat(metal ? [{ x: 9, y: 24, w: 12, h: 5, n: 8, ms: 120, draw(px, f) { px.fire(1, 4, 10, 4, f, 8, 3); } }] : []) }; });

  /* ================================================================ a sundial that is right: its shadow goes with the hour of the day */
  const HOURS = 11, hour = () => { const t = G.S ? G.date().t : 170, end = (G.C && G.C.NIGHT) || 365; return t < 14 || t > end - 14 ? -1 : Math.min(HOURS - 1, Math.floor((t - 14) / (end - 28) * HOURS)); };
  build('sundial', (mat, t) => ({ sw: 28, sh: 34,
    draw(px, o) {
      const oval = (q, cx, cy, rx, ry, thick, c) => { for (let y = Math.floor(cy - ry); y <= cy + ry + thick; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) { const u = (x - cx) / rx, top = (y - cy) / ry, low = (y - thick - cy) / ry, on = u * u + top * top <= 1; if (on) q.set(x, y, u + top < -0.5 ? c[0] : u + top < 0.5 ? c[1] : c[2]); else if (u * u + low * low <= 1 && y > cy) q.set(x, y, u < -0.55 ? c[2] : u < 0.45 ? c[3] : c[4]); } };
      lay(px, q => oval(q, 13.5, 28, 11, 3, 2, 'w1234'.split(''))); lay(px, q => oval(q, 13.5, 25, 8, 2.4, 2, 'w1234'.split('')));
      lay(px, q => { for (let y = 14; y < 26; y++) { const k = 3.5 + Math.pow((y - 20) / 6, 2) * 1.6; for (let x = Math.ceil(13.5 - k); x <= 13.5 + k; x++) { const u = (x - 13.5) / k; q.set(x, y, u < -0.5 ? '1' : u < 0.25 ? '2' : u < 0.7 ? '3' : '4'); } } q.rect(11, 19, 2, 1, '3').rect(14, 22, 2, 1, '4'); }); px.shade(8, 15, 12, 2);
      lay(px, q => oval(q, 13.5, 10, 12.6, 4.6, 3, 'w1123'.split('')));
      for (let y = 6; y < 15; y++) for (let x = 2; x < 26; x++) { const u = (x - 13.5) / 10.4, v = (y - 10) / 3.5, d = u * u + v * v; if (d < 1 && d > 0.8) px.set(x, y, '3'); } [[3, 10], [23, 10], [13, 13], [14, 13], [6, 12], [21, 12], [6, 8], [21, 8], [9, 13], [18, 13]].forEach(([x, y]) => px.set(x, y, 'I'));
      if (o.v > 0.5) [[4, 27], [7, 30], [20, 29], [10, 23]].forEach(([x, y]) => px.set(x, y, 'h').set(x + 1, y, 'i')); if (o.season === 3) { for (let x = 3; x < 25; x++) for (let y = 5; y < 12; y++) if ('w12'.includes(px.get(x, y)) && hash(x >> 1, y, 7) < 0.4) px.set(x, y, 'w'); for (let x = 3; x < 25; x++) if (px.get(x, 26) !== '.' && hash(x, 3, 2) < 0.7) px.set(x, 26, 'w'); }
      lay(px, q => { for (let y = 0; y < 11; y++) for (let x = 0; x <= Math.round(y * 0.72); x++) q.set(13 - (y > 6 ? 1 : 0) + x - Math.round(y * 0.1), y, x === 0 ? t[y < 3 ? 6 : 9] : x > y * 0.5 ? t[7] : t[8]); }); tufts(px, [[2, 32, 0], [25, 32, 1]], o);
    },
    parts: Array.from({ length: HOURS }, (_, k) => ({ x: 0, y: 5, w: 28, h: 11, n: 1, ms: 9999, when: () => hour() === k, draw(px) { const a = Math.PI * (1.02 - k / (HOURS - 1) * 1.04), c = Math.cos(a), s = Math.sin(a), far = 1.12 - 0.42 * Math.sin(Math.PI * k / (HOURS - 1)); for (let r = 0.16; r < far * 0.86; r += 0.04) { const x = 13.5 + c * r * 10, y = 5.4 + s * r * 3.6; px.set(x, y, '4'); if (r < 0.5) px.set(x, y + 1 > 8 ? 8 : y + 1, '4'); } } })) }));

  /* ================================================================ a weather vane: the cock turns his beak into the wind */
  const COCK = ['..rr..............', '.srrr.........98..', '..998........9887.', 'vv68k8......98870.', '.v98887....988870.', '.rr888887998888770', '.r.98888888888870.', '....888888888870..', '.....7888888770...', '.......88770......', '........87........'], ARROW = ['....9....................9.', '...98...................98.', '..9889999999999999999998870', '.98888888888888887777777770', '..7887..................870', '...78....................70', '....7.....................0'];
  /* The same rows seen from the side a little: as wide as `by` of what they were, around the column cx. */
  const slim = (rows, cx, by) => rows.map(r => { let l = ''; for (let i = 0; i < r.length; i++) { const u = Math.round(cx + (i - cx) / by); l += u >= 0 && u < r.length ? r[u] : '.'; } return l; });
  const blow = () => (G.view && G.view.air && G.view.air.state && G.view.air.state.wind) || 0;
  build('weather_vane', (mat, t) => { const turned = (px, by) => { lay(px, q => put(q, 1, 12, slim(ARROW, 13, by), t)); lay(px, q => put(q, 5, 3, slim(COCK, 8.5, by), t)); }, vane = (n, ms, seq, when) => ({ x: 0, y: 0, w: 28, h: 20, n, ms, when, draw(px, f) { turned(px, [1, 0.9, 0.74, 0.5][seq[f]]); } }); return { sw: 28, sh: 46,
    draw(px, o) {
      lay(px, q => { q.rect(13, 12, 2, 28, '3').rect(13, 12, 1, 28, '2').rect(14, 12, 1, 28, '4'); }); lay(px, q => { q.rect(5, 22, 18, 1, '3').rect(5, 22, 6, 1, '1').rect(12, 21, 4, 3, '3').rect(12, 21, 2, 1, '1').rect(14, 23, 2, 1, '5').rect(4, 21, 2, 3, 'v').set(4, 21, 'X').set(5, 23, 'u').rect(22, 21, 2, 3, 'v').set(22, 21, 'x').set(23, 23, 'u'); });
      lay(px, q => { q.rect(9, 38, 10, 6, '2').rect(9, 38, 10, 1, '1').rect(9, 39, 1, 5, '1').rect(17, 39, 2, 5, '4').rect(10, 41, 7, 1, '3').rect(13, 39, 1, 2, '3').rect(12, 42, 1, 2, '3').rect(9, 43, 10, 1, '4'); }); if (o.v > 0.5) px.set(10, 38, 'h').set(11, 38, 'i').set(10, 39, 'h'); if (o.season === 3) px.rect(9, 38, 10, 1, 'w').rect(5, 21, 6, 1, 'w').rect(16, 21, 6, 1, 'w'); tufts(px, [[7, 44, 0], [21, 44, 1]], o); if (!o.live) turned(px, 1);
    },
    parts: [vane(20, 260, [0, 0, 0, 0, 1, 1, 0, 0, 0, 1, 2, 2, 1, 0, 0, 0, 0, 1, 1, 0], () => blow() < 0.35), vane(12, 130, [0, 1, 0, 1, 2, 1, 0, 0, 1, 0, 2, 1], () => blow() >= 0.35)] }; });
})();
