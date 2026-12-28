/* Garden of Two — what animals pull, as it stands in the world: chariot, carriage, sleigh, stagecoach, omnibus, a farm wagon, a cart and a wagon full of hay, from both sides, from the front and from behind, with
   wheels that turn, springs that give and people in it whose heads one can see through the windows. js/29-wheels.js says who drives where (design/WHEELS.md), js/79-wheels-view.js puts it into the picture.

   G._.carPx(kind, o)      one layer of a vehicle, made of letters. o: dir 0 down 1 up 2 left 3 right, frame 0 to 5 (the wheels), layer 'back' (behind those who sit in it) or 'front', paint (three letters: light, plain,
                         deep), down (nothing is in front of it: the pole lies on the ground), up (the springs lift it by a pixel), trunk (somebody travels far), night (its lamps are lit), load (what lies in it: an item, or two letters), cover
   G._.teamLayers(kind, o) everything that belongs to one picture, from the back to the front: [{t: 'beast' | 'car' | 'person', x, y, ...}], places counted from the spot on the ground under the driver.
   G._.teamPx(kind, o)     all of it in one picture {px, ax, ay}, for the map, for cards and for looking at it. o: beasts [{k, o: as in G._.beastPic}], people [the driver first], and everything above */
(function () {
  'use strict';
  const B = G._.brush, LIT = B.LIT, SHADE = B.SHADE, hash = G.hash, clamp = B.clamp;
  /* Where everything is, seen from the left side. w, h: the picture; x, y: the spot in it that lies under the driver on the ground; team: how far in front the animals stand; sits: the driver, then the others, as
     [x, y, how, which way they look]: how 'stand' (feet there), 'drive' and 'bench' (they sit there), 'head' (in a window, its upper left corner there, and how wide and high it is); front: the same for the views from the front and from behind */
  const CAR = G._.CARS = {
    chariot: { w: 56, h: 40, x: 26, y: 37, team: [-37, 0, -33, -6], paint: 'srq', sits: [[27, 27, 'stand', 2], [38, 27, 'stand', 2]], front: { w: 40, h: 34, y: 31 }, runs: 1 },
    carriage: { w: 74, h: 63, x: 18, y: 60, team: [-37, 0, -33, -6], paint: 'srq', sits: [[17, 25, 'drive', 2], [50, 19, 'head', 2, 13, 12], [31, 19, 'head', 3, 13, 12]], front: { w: 46, h: 62, y: 59 } },
    sleigh: { w: 74, h: 50, x: 26, y: 47, team: [-44, 0, -40, -6], paint: 'HFD', sits: [[27, 32, 'drive', 2], [44, 30, 'bench', 2], [53, 29, 'bench', 2], [35, 30, 'bench', 2]], front: { w: 38, h: 46, y: 43 }, runners: 1 },
    stagecoach: { w: 88, h: 74, x: 20, y: 71, team: [-39, 0, -35, -6], paint: 'xvu', sits: [[19, 29, 'drive', 2], [59, 27, 'head', 2, 13, 12], [37, 27, 'head', 3, 13, 12]], front: { w: 50, h: 72, y: 69 } },
    omnibus: { w: 102, h: 64, x: 18, y: 61, team: [-37, 0, -33, -6], paint: 'onm', sits: [[16, 27, 'drive', 2], [30, 18, 'head', 2, 12, 12], [45, 18, 'head', 3, 12, 12], [60, 18, 'head', 2, 12, 12], [75, 18, 'head', 3, 12, 12]], front: { w: 46, h: 62, y: 59 } },
    hay: { w: 78, h: 62, x: 21, y: 59, team: [-37, 0, -33, -6], paint: 'edb', sits: [[18, 31, 'drive', 2], [37, 21, 'bench', 2], [57, 22, 'bench', 3], [47, 18, 'bench', 2], [28, 24, 'bench', 3]], front: { w: 42, h: 58, y: 55 } },
    wagon: { w: 74, h: 58, x: 21, y: 55, team: [-37, 0, -33, -6], paint: 'edb', sits: [[18, 27, 'drive', 2]], front: { w: 42, h: 56, y: 53 } },
    cart: { w: 56, h: 46, x: 18, y: 43, team: [-35, 0, -31, -6], paint: 'edb', sits: [[16, 21, 'drive', 2]], front: { w: 38, h: 40, y: 37 } }
  };
  /* Five tones of a paint of three letters. */
  function paint(c, k) { c = String(c || CAR[k].paint); if (c.length < 3) c = (LIT[c[0]] || 'w') + c[0] + (c[1] || SHADE[c[0]] || 'k'); return (LIT[c[0]] || c[0]) + c.slice(0, 3) + (SHADE[c[2]] || c[2]); }
  const WOOD = 'Eedcb', DARK = 'dcbak', IRON = '12345', GOLD = 'Xxvut';

  /* ================================================================ a pen that draws to the left or to the right. The thing is turned around, the light is not: it always comes from the top left */
  function pen(w, h, flip) {
    const P = new G.Px(w, h), X = x => flip ? w - 1 - x : x, q = {
      P, w, h, flip,
      set(x, y, c) { P.set(X(Math.round(x)), y, c); return q; }, rect(x, y, a, b, c) { P.rect(flip ? w - x - a : x, y, a, b, c); return q; }, line(x0, y0, x1, y1, c) { P.line(X(x0), y0, X(x1), y1, c); return q; },
      stamp(x, y, rows) { rows = typeof rows === 'string' ? B.rows(rows) : rows; const n = Math.max(...rows.map(r => r.length)); rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) if (r[i] !== '.') q.set(x + i, y + j, r[i]); }); return n ? q : q; },
      /* a board that lies, a post that stands: r five tones */
      board(x, y, a, b, r) { for (let j = 0; j < b; j++) q.rect(x, y + j, a, 1, j === 0 ? r[1] : j === b - 1 && b > 1 ? r[3] : r[2]); return q; },
      post(x, y, a, b, r) { const s = flip ? w - x - a : x; for (let i = 0; i < a; i++) P.rect(s + i, y, 1, b, i === 0 ? r[1] : i === a - 1 && a > 1 ? r[3] : r[2]); return q; },
      beam(x0, y0, x1, y1, a, r) { P.limb([[X(x0), y0], [X(x1), y1]], a, [r[1], r[2], r[3]]); return q; }, curve(pts, a, r) { P.limb(pts.map(p => [X(p[0]), p[1]]), a, [r[1], r[2], r[3]]); return q; },
      /* a shape with a front: light along its upper and left edge, dark along the right one and below. inside(x, y) in the numbers of the drawing */
      shape(x0, y0, x1, y1, inside, r, o) { o = o || {}; const d = flip ? -1 : 1; for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { if (!inside(x, y)) continue; let c = 2; if (!inside(x, y - 1)) c = 1; else if (!inside(x - d, y) || !inside(x - 2 * d, y)) c = 1; else if (!inside(x, y + 1) || !inside(x, y + 2)) c = 3; else if (!inside(x + d, y) || !inside(x + 2 * d, y) || (o.round && !inside(x + 4 * d, y))) c = 3; q.set(x, y, r[c]); } return q; },
      wheel(cx, cy, r, f, o) { P.wheel(X(cx) + (flip ? -0.5 : 0.5), cy + 0.5, r + 0.1, (flip ? -1 : 1) * -f / 6 / (o.spokes || 8), o); return q; },
      /* a part with a line of its own, laid over what is there; by: how much higher */
      part(fn, by) { const L = pen(w, h, flip); fn(L); P.blit(L.P.contour(), 0, -(by || 0)); return q; }
    }; return q;
  }
  const far = r => r.slice(2) + (SHADE[r[4]] || r[4]) + 'k', wheelTones = r => (r[4] + r[3] + r[2] + r[1] + r[0]);
  /* The near wheels, and those on the other side: a little further back and dark. rim: five tones from light to deep */
  function near(q, l, f, r, o) { q.part(L => l.forEach(([x, y, a]) => L.wheel(x, y - a, a, f, Object.assign({ iron: 1, ramp: wheelTones(r), spokes: a > 8 ? 10 : 8 }, o)))); }
  function beyond(q, l, f, r, o) { q.part(L => l.forEach(([x, y, a]) => L.wheel(x + 4, y - 2 - a, a, f + 2, Object.assign({ ramp: wheelTones(far(r)), spokes: a > 8 ? 10 : 8, iron: 0 }, o)))); }
  /* A lantern beside the driver. */
  function lamp(L, x, y, night) { L.rect(x, y, 4, 6, 'I').rect(x + 1, y + 1, 2, 4, night ? 'x' : 'o').set(x + 1, y + 1, night ? 'X' : 'O').set(x + 1, y + 2, night ? 'w' : 'o').rect(x, y - 1, 4, 1, 'v').set(x + 1, y - 2, 'x').set(x + 2, y - 2, 'v').rect(x + 1, y + 6, 2, 1, 'v'); }
  /* A curved spring of iron, and the leather strap the box hangs on. */
  function spring(L, x, y0, y1, s) { const n = y1 - y0; for (let i = 0; i <= n; i++) { const k = i / n, d = Math.round(s * Math.sin(k * 3.1) * 4); L.set(x + d, y0 + i, '3').set(x + d + 1, y0 + i, '5'); } L.rect(x - 1, y0, 3, 2, 'c'); }
  /* Hay in a heap: the upper edge of it by top(x). */
  function hay(L, x0, x1, base, top, seed) { for (let x = x0; x <= x1; x++) { const t = Math.round(top(x) + hash(x, 1, seed) * 1.6); for (let y = t; y <= base; y++) { const n = B.noise(x / 3.2, y / 2, seed), d = y - t, k = (base - t) || 1; let c = d < 2 ? 1 : n > 0.62 ? 1 : n < 0.3 ? 3 : 2; if (d / k > 0.7) c = Math.min(4, c + 1); if (hash(x, y, seed + 3) < 0.08) c = 0; L.set(x, y, 'XxvtW'[c]); } if (hash(x, 2, seed) < 0.24) L.set(x, t - 1, 'x').set(x + (hash(x, 3, seed) < 0.5 ? 1 : -1), t - 2, 'X'); } }
  /* What lies in a wagon: sacks and bundles in two colors, or the thing itself, three times. */
  function cargo(q, load, spots, floor) {
    if (!load) return; const it = load.length > 2 && G._.iconPx ? load : null;
    q.part(L => spots.forEach(([x, y], i) => { if (it) { const p = G._.iconPx(it); for (let v = 0; v < 16; v++) for (let u = 0; u < 16; u++) { const c = p.get(u, v); if (c !== '.' && y + v < floor) L.set(x + u, y + v, c); } return; } const a = load[0], b = load[1] || SHADE[a] || a; for (let v = 0; v < 13; v++) for (let u = 0; u < 14; u++) { const d = Math.hypot((u - 6.5) / 7, (v - 7.5) / 6.4); if (d < 1 && y + v < floor) L.set(x + u, y + v, d > 0.8 && u + v > 14 ? SHADE[b] || b : u + v < 9 ? a : hash(u >> 1, v, i + 4) < 0.3 ? b : a); } }));
  }

  /* ================================================================ from the side, drawn looking to the left. q the pen, f the wheels, R the paint, y the row of the ground */
  /* The pole between the animals, or on the ground when nobody pulls. */
  function pole(q, x, y0, y1, g, o) { q.part(L => { if (o.down) L.beam(x, y0, 2, g - 1, 2, WOOD); else L.beam(x, y0, 0, y1, 2, WOOD); }); }
  /* The box of a coach: straight above, round below. */
  const belly = (x0, y0, x1, y1, r) => (x, y) => { if (x < x0 || x > x1 || y < y0 || y > y1) return false; const k = (y - y0) / (y1 - y0); if (k < 0.55) return true; const a = Math.round(Math.pow((k - 0.55) / 0.45, 2.1) * r); return x >= x0 + a && x <= x1 - a; };
  /* Windows. Whoever sits behind one is drawn into it afterward: windowPx. */
  function panes(q, l, o) { l.forEach(([x, y, a, b]) => { q.rect(x - 1, y - 1, a + 2, 1, 'x').rect(x - 1, y, 1, b + 1, 'v').rect(x + a, y, 1, b + 1, 'u').rect(x, y + b, a, 1, 't').rect(x - 1, y + b, a + 2, 1, 'u'); q.P.pane(q.flip ? q.w - x - a : x, y, a, b, o.night); if (!o.night) q.rect(x, y, a, 1, 'I').rect(x, y + 1, a, 1, 'l'); }); }
  const FLOWER = ['.x.', 'xvx', '.x.'], CREST = ['..x..', '.xvx.', 'xvXvx', '.uvu.', '..u..'];
  const SIDE = {
    chariot(q, f, o, R, back) {
      const g = 36, up = o.up ? 1 : 0; if (back) {
        beyond(q, [[32, g, 8]], f, WOOD, { spokes: 6, rim: 1.4 }); q.part(L => { if (o.down) L.curve([[20, 30], [10, 34], [2, 36]], 2, WOOD); else L.curve([[21, 30], [12, 30], [5, 26], [0, 21]], 2, WOOD); });
        q.part(L => L.shape(18, 12, 46, 29, (x, y) => y >= 13 + Math.pow((x - 18) / 28, 1.6) * 13 && y <= 29, R[2] + R[3] + R[3] + R[4] + R[4]).line(18, 12, 30, 15, 'v').line(30, 15, 46, 26, 'u'), up); return;
      }
      q.part(L => {
        const top = x => x < 20 ? 15 + (20 - x) * 1.4 : 15 + Math.pow((x - 20) / 26, 1.9) * 13; L.shape(16, 12, 46, 30, (x, y) => y >= top(x) && y <= 30 && x >= 16 + Math.max(0, y - 26) * 0.4, R);
        for (let x = 17; x < 46; x++) { const y = Math.round(top(x)); L.set(x, y, x < 28 ? 'X' : 'x').set(x, y + 1, 'v'); } L.board(16, 29, 31, 2, GOLD).set(16, 21, 'x').set(16, 22, 'v'); for (let i = 0; i < 6; i++) L.set(19 + i * 5, 27, 'v'); L.stamp(21, 19, CREST);
      }, up);
      near(q, [[31, g, 8]], f, WOOD, { spokes: 6, rim: 1.6 });
    },
    carriage(q, f, o, R, back) {
      const g = 59, up = o.up ? 1 : 0; if (back) {
        pole(q, 20, 49, 44, g, o); beyond(q, [[22, g, 7], [59, g, 9]], f, R); q.part(L => L.board(17, 47, 47, 2, DARK)); q.part(L => { spring(L, 24, 38, 47, -1); spring(L, 64, 32, 47, 1); }); return;
      }
      if (o.trunk) q.part(L => { L.board(64, 33, 9, 3, DARK).rect(64, 36, 9, 8, 'b').rect(64, 36, 1, 8, 'c').rect(72, 36, 1, 8, 'a').rect(64, 40, 9, 1, 'a').rect(66, 33, 1, 11, 'd').rect(70, 33, 1, 11, 'd').set(68, 39, 'v').set(68, 40, 'u'); }, up);
      q.part(L => {
        L.shape(27, 13, 65, 44, belly(27, 13, 65, 44, 6), R, { round: 1 }); L.P.shade(q.flip ? q.w - 66 : 27, 13, 39, 3); L.rect(28, 33, 37, 1, 'v').rect(28, 32, 37, 1, 'x'); L.rect(46, 15, 1, 28, R[4]).rect(47, 15, 1, 28, R[1]); L.rect(44, 36, 1, 3, 'x').set(44, 38, 'v'); L.stamp(54, 35, CREST).set(33, 37, 'x').set(36, 37, 'x').set(34, 38, 'v').set(35, 38, 'v').rect(30, 41, 14, 1, R[3]).rect(50, 41, 11, 1, R[3]);
      }, up);
      q.part(L => { L.board(24, 9, 45, 1, IRON).rect(24, 10, 45, 1, '5').rect(25, 11, 43, 1, 'I').rect(26, 8, 41, 1, '4').rect(29, 7, 35, 1, '5'); [24, 67].forEach(x => L.rect(x, 7, 2, 2, 'v').set(x, 6, 'x')); L.rect(27, 12, 39, 1, 'v'); }, up);
      panes(q, [[31, 19 - up, 13, 12], [50, 19 - up, 13, 12]], o);
      q.part(L => { L.shape(12, 27, 25, 40, (x, y) => x >= 12 + Math.max(0, 33 - y) * 0.2 && x <= 25 && y >= 27 && y <= 40 && x >= 12 + Math.max(0, y - 36) * 1.2, R[2] + R[2] + R[3] + R[4] + R[4]).rect(12, 29, 14, 1, 'v'); L.board(8, 25, 17, 2, DARK).rect(10, 24, 14, 1, 'r').rect(10, 24, 5, 1, 's'); L.beam(12, 28, 7, 35, 2, DARK).board(3, 35, 8, 2, WOOD).set(3, 34, 'c'); lamp(L, 25, 20, o.night); }, up);
      near(q, [[19, g, 7], [55, g, 9]], f, R);
    },
    sleigh(q, f, o, R, back) {
      const g = 46, runner = (L, dx, dy, a, b) => { L.curve([[14 + dx, 33 + dy], [9 + dx, 31 + dy], [6 + dx, 34 + dy], [7 + dx, 39 + dy], [13 + dx, 44 + dy], [20 + dx, 45 + dy], [68 + dx, 45 + dy], [70 + dx, 42 + dy]], 2, a); L.line(13 + dx, 46 + dy, 68 + dx, 46 + dy, b); };
      if (back) { q.part(L => { runner(L, 4, -4, far(IRON), '5'); [24, 38, 54].forEach(x => L.post(x + 4, 36, 2, 5, DARK)); }); q.part(L => { if (o.down) L.beam(18, 38, 2, 45, 2, WOOD); else L.beam(20, 38, 0, 32, 2, WOOD); }); q.part(L => L.shape(20, 12, 68, 37, (x, y) => y <= 37 && (x > 56 ? y >= 12 + (x - 62) * (x - 62) * 0.12 : y >= 30 - Math.max(0, 26 - x) * 0.9), R[2] + R[3] + R[3] + R[4] + R[4]).line(58, 13, 66, 13, 'v')); return; }
      q.part(L => { [22, 36, 54].forEach(x => { L.post(x, 38, 2, 7, WOOD); L.beam(x + 5, 38, x + 1, 44, 1, WOOD); }); runner(L, 0, 0, IRON, '1'); });
      q.part(L => {
        const top = x => x < 24 ? 22 + Math.pow((x - 15) / 9, 2) * 9 : x < 54 ? 32 : 32 - Math.pow((x - 53) / 12, 1.3) * 20; L.shape(14, 10, 67, 40, (x, y) => y >= top(x) && y <= 40 - Math.pow(Math.abs(x - 42) / 27, 6) * 7 && x >= 14 + Math.max(0, y - 32) * 0.9 && x <= 67 - Math.max(0, y - 14) * 0.18, R, { round: 1 });
        for (let x = 15; x < 67; x++) { const y = Math.round(top(x)); if (y < 40) L.set(x, y, 'X').set(x, y + 1, 'v'); } L.curve([[15, 22], [12, 19], [13, 15], [17, 15], [17, 18]], 2, GOLD); L.rect(22, 38, 40, 1, 'v'); for (let i = 0; i < 5; i++) L.stamp(25 + i * 8, 34, FLOWER); L.stamp(56, 24, CREST);
      });
      /* a fur over everybody's knees, and a lantern on the bow */
      q.part(L => { for (let x = 22; x < 58; x++) { const t = 28 + Math.round(Math.sin(x * 0.55) * 0.8 + hash(x, 1, 4) * 0.8); for (let y = t; y < 33 + Math.round(hash(x, 2, 4) * 1.5); y++) L.set(x, y, y === t ? 'w' : hash(x, y, 6) < 0.2 ? 'e' : y > 31 ? 'd' : 'E'); } }); q.part(L => lamp(L, 13, 24, o.night));
    },
    stagecoach(q, f, o, R, back) {
      const g = 70, up = o.up ? 1 : 0, W2 = 'Ssrqp'; if (back) { pole(q, 22, 59, 53, g, o); beyond(q, [[25, g, 8], [69, g, 10]], f, W2); q.part(L => L.board(18, 56, 58, 2, DARK)); q.part(L => { spring(L, 28, 46, 56, -1); spring(L, 75, 42, 56, 1); }); return; }
      q.part(L => { L.shape(75, 37, 86, 52, (x, y) => x >= 75 && x <= 86 - Math.max(0, y - 46) * 0.6 && y >= 37 && y <= 52, DARK); L.line(76, 39, 85, 50, 'd').line(85, 39, 76, 50, 'c').rect(75, 44, 11, 1, 'a'); }, up);
      /* trunks, a red box, a sack of letters on the roof, held by a rail */
      q.part(L => { L.board(37, 10, 15, 3, WOOD).rect(37, 13, 15, 6, 'c').rect(37, 13, 1, 6, 'd').rect(51, 13, 1, 6, 'b').rect(40, 10, 1, 9, 'b').rect(48, 10, 1, 9, 'b').rect(44, 12, 2, 2, 'v').set(44, 13, 'u'); L.board(53, 13, 9, 2, 'SsrqP').rect(53, 15, 9, 4, 'r').rect(61, 13, 1, 6, 'q').rect(57, 13, 1, 6, 'v'); L.shape(63, 9, 72, 19, (x, y) => Math.pow((x - 67.5) / 5, 2) + Math.pow((y - 14.5) / 5, 2) <= 1 || (y > 14 && x > 63 && x < 72) || (y < 11 && Math.abs(x - 67.5) < 2), 'wUEed').rect(66, 11, 4, 1, 'c').set(67, 15, 'q').set(68, 15, 'q').set(68, 16, 'q'); }, up);
      q.part(L => {
        L.shape(32, 21, 76, 53, belly(32, 21, 76, 53, 8), R, { round: 1 }); L.P.shade(q.flip ? q.w - 77 : 32, 21, 45, 3); L.rect(33, 41, 43, 1, 'q').rect(33, 42, 43, 1, 'r').rect(34, 40, 41, 1, R[1]); L.rect(53, 23, 1, 29, R[4]).rect(54, 23, 1, 29, R[1]); L.rect(51, 45, 1, 3, 'q'); L.stamp(38, 45, ['q.q.q', '.q.q.', 'q.q.q', '.q.q.']).stamp(62, 45, ['q.q.q', '.q.q.', 'q.q.q', '.q.q.']);
      }, up);
      q.part(L => { L.board(29, 19, 50, 2, DARK).rect(31, 21, 46, 1, 'a'); [31, 45, 60, 75].forEach(x => L.rect(x, 16, 1, 3, '4')); L.rect(30, 16, 47, 1, '3'); }, up);
      panes(q, [[37, 27 - up, 13, 12], [59, 27 - up, 13, 12]], o);
      q.part(L => { L.shape(14, 31, 30, 47, (x, y) => x >= 14 + Math.max(0, y - 40) * 1.1 && x <= 30 && y >= 31 && y <= 47, R[2] + R[3] + R[3] + R[4] + R[4]).rect(14, 33, 17, 1, 'r').rect(14, 34, 17, 1, 'q'); L.board(10, 29, 20, 2, DARK).rect(12, 28, 17, 1, 'b').rect(12, 28, 6, 1, 'd'); L.beam(14, 32, 8, 41, 2, DARK).board(3, 41, 9, 2, WOOD).set(3, 40, 'c'); lamp(L, 30, 22, o.night); }, up);
      near(q, [[22, g, 8], [65, g, 10]], f, W2);
    },
    omnibus(q, f, o, R, back) {
      const g = 60, up = o.up ? 1 : 0, Y2 = 'XXxvu'; if (back) { pole(q, 20, 50, 45, g, o); beyond(q, [[24, g, 7], [77, g, 8]], f, Y2); q.part(L => L.board(18, 47, 70, 2, DARK)); return; }
      q.part(L => { L.rect(90, 16, 8, 26, 'K').rect(90, 16, 8, 2, 'k').post(97, 14, 2, 31, GOLD).board(88, 42, 12, 2, IRON).board(91, 47, 10, 2, IRON).post(99, 44, 1, 3, IRON).board(92, 52, 9, 2, IRON).post(100, 49, 1, 3, IRON); }, up);
      q.part(L => {
        L.shape(24, 12, 90, 45, (x, y) => x >= 24 && x <= 90 && y >= 12 && y <= 45, R); L.P.shade(q.flip ? q.w - 91 : 24, 12, 67, 3); L.rect(25, 33, 65, 2, 'X').rect(25, 35, 65, 1, 'v'); for (let i = 0; i < 8; i++) L.stamp(28 + i * 8, 37, FLOWER); L.rect(25, 43, 65, 1, R[3]); [43, 58, 73].forEach(x => L.rect(x, 14, 1, 19, R[3]).rect(x + 1, 14, 1, 19, R[1]));
      }, up);
      q.part(L => { L.board(21, 7, 79, 1, IRON).rect(20, 8, 80, 1, '4').rect(21, 9, 78, 1, '5').rect(23, 10, 68, 1, 'I').rect(24, 11, 66, 1, 'v'); [30, 50, 70, 88].forEach(x => L.rect(x, 4, 1, 3, 'v')); L.rect(28, 3, 63, 1, 'x').rect(28, 4, 63, 1, 'u'); }, up);
      panes(q, [[30, 18 - up, 12, 12], [45, 18 - up, 12, 12], [60, 18 - up, 12, 12], [75, 18 - up, 12, 12]], o);
      q.part(L => { L.shape(12, 29, 24, 43, (x, y) => x >= 12 + Math.max(0, y - 38) && x <= 24 && y >= 29 && y <= 43, R[2] + R[3] + R[3] + R[4] + R[4]).rect(12, 31, 13, 1, 'x'); L.board(8, 27, 17, 2, DARK).rect(10, 26, 13, 1, 'b').rect(10, 26, 5, 1, 'd'); L.beam(12, 30, 7, 37, 2, DARK).board(3, 37, 8, 2, WOOD).set(3, 36, 'c'); lamp(L, 24, 20, o.night); }, up);
      near(q, [[21, g, 7], [73, g, 8]], f, Y2);
    },
    /* a wagon with ladders for sides and as much hay on it as it will hold */
    hay(q, f, o, R, back) {
      const g = 58, up = o.up ? 1 : 0; if (back) { pole(q, 18, 47, 43, g, o); beyond(q, [[24, g, 7], [61, g, 8]], f, WOOD); q.part(L => { L.board(15, 45, 56, 2, DARK); ladder(L, 20, 73, 24, 41, far(WOOD).slice(0, 4) + 'k'); }); q.part(L => hay(L, 21, 73, 42, x => 13 + Math.pow(Math.abs(x - 47) / 26, 2.4) * 22 + (o.sway ? Math.sin(x / 9) * 0.8 : 0), 5), up); return; }
      q.part(L => { hay(L, 19, 75, 44, x => 29 + Math.pow(Math.abs(x - 47) / 28, 3) * 9 + Math.sin(x / 5) * 1.2, 8); L.line(66, 6, 58, 30, 'e').line(67, 6, 59, 30, 'c').stamp(64, 1, ['5.5.5', '4.4.4', '44444', '..4..']); }, up);
      q.part(L => { ladder(L, 16, 74, 33, 46, WOOD); L.board(13, 46, 60, 3, WOOD); L.board(11, 33, 10, 2, WOOD).post(13, 35, 2, 11, WOOD).beam(13, 37, 8, 42, 2, WOOD).board(4, 42, 8, 2, WOOD); }, up);
      near(q, [[20, g, 7], [58, g, 8]], f, WOOD);
    },
    wagon(q, f, o, R, back) {
      const g = 54, up = o.up ? 1 : 0; if (back) {
        pole(q, 18, 43, 39, g, o); beyond(q, [[24, g, 7], [59, g, 9]], f, WOOD); q.part(L => L.board(15, 41, 53, 2, DARK)); q.part(L => { for (let y = 25; y < 40; y++) L.rect(21, y, 49, 1, y < 27 ? 'c' : y < 31 ? 'b' : 'a'); for (let x = 24; x < 70; x += 9) L.post(x, 24, 2, 14, DARK); }, up);
        if (!o.cover && o.load) cargo(q, o.load, [[23, 14], [48, 14], [35, 11], [28, 20], [42, 20], [54, 20]], 40);
        if (o.cover) q.part(L => { L.shape(25, 4, 72, 28, (x, y) => canvas(x, y) && x < 31, 'cbaak'); }); return;
      }
      if (o.cover) q.part(L => {
        L.shape(27, 3, 73, 30, (x, y) => canvas(x, y) && x >= 27, 'wwUYZ'); [33, 44, 55, 66].forEach(x => { for (let y = 5; y < 29; y++) if (canvas(x, y)) L.set(x, y, 'Y').set(x + 1, y, y < 20 ? 'w' : 'U'); }); for (let i = 0; i < 9; i++) L.set(30 + i * 5, 29, 'c'); L.stamp(47, 12, ['oo.oo', 'nonon', '.nnn.', '..n..']);
      }, up);
      q.part(L => {
        for (let j = 0; j < 4; j++) L.board(17, 28 + j * 3, 51, 3, j === 0 ? WOOD : 'Eedcb'.slice(j > 2 ? 1 : 0) + (j > 2 ? 'b' : '')); [18, 32, 46, 64].forEach(x => { L.post(x, 26, 3, 15, WOOD); L.set(x + 1, 30, '4').set(x + 1, 36, '4'); }); L.board(16, 40, 54, 2, WOOD);
        L.board(12, 27, 13, 2, WOOD).rect(13, 26, 10, 1, 'E').post(14, 29, 2, 10, WOOD).beam(14, 32, 9, 37, 2, WOOD).board(5, 37, 8, 2, WOOD);
      }, up);
      /* a bucket of grease and a lantern under the box */
      q.part(L => { L.line(39, 42, 39, 44, '4').stamp(37, 45, ['ddcc', 'dccb', '.cb.']); if (o.cover) lamp(L, 66, 43, o.night); }, up); near(q, [[20, g, 7], [55, g, 9]], f, WOOD);
    },
    cart(q, f, o, R, back) {
      const g = 42, up = o.up ? 1 : 0; if (back) {
        q.part(L => { if (o.down) L.beam(18, 31, 2, 41, 2, WOOD); else L.beam(18, 30, 0, 27, 2, WOOD); }); beyond(q, [[34, g, 8]], f, WOOD); q.part(L => { for (let y = 20; y < 32; y++) L.rect(19, y, 33, 1, y < 22 ? 'c' : y < 25 ? 'b' : 'a'); }, up); if (o.load) cargo(q, o.load, [[20, 9], [35, 9], [27, 6], [22, 14], [34, 14]], 32); return;
      }
      q.part(L => { for (let j = 0; j < 3; j++) L.board(15, 22 + j * 3, 35, 3, WOOD); [16, 31, 47].forEach(x => { L.post(x, 20, 3, 12, WOOD); L.set(x + 1, 24, '4'); }); L.board(13, 31, 38, 2, WOOD); L.board(11, 21, 9, 2, WOOD).beam(13, 24, 8, 30, 2, WOOD).board(5, 30, 7, 2, WOOD); }, up);
      near(q, [[30, g, 8]], f, WOOD);
    }
  };
  /* The canvas over a wagon: longer above than below, open in front. */
  const canvas = (x, y) => { const k = (y - 4) / 25, a = 25 + k * 4 - Math.sin(k * 3.1) * 1, b = 73 - k * 3; if (y < 4 || y > 29) return false; const e = Math.min(x - a, b - x); return x >= a && x <= b && (y > 7 || e > (7 - y) * 1.6); };
  /* The side of a hay wagon: two rails with rungs between them, leaning out. */
  function ladder(L, x0, x1, y0, y1, r) { for (let x = x0 + 3; x < x1 - 1; x += 5) L.beam(x, y0, x + 0.6, y1, 1, r); L.board(x0, y0, x1 - x0, 2, r).board(x0 + 1, y0 + Math.round((y1 - y0) * 0.55), x1 - x0 - 2, 2, r); }

  /* ================================================================ from the front and from behind */
  /* A wheel seen along its axle: a tall narrow thing in which one sees the nails of the tire come by. */
  function rim(L, x, base, r, f, R, right) {
    const n = r * 2 + 1; for (let j = 0; j < n; j++) { const y = base - j, e = j === 0 || j === n - 1, nail = (((y + f) % 5) + 5) % 5 === 0; if (e) { L.rect(x + 1, y, 2, 1, j ? '2' : '4'); continue; } L.set(x, y, R[1]).set(x + 1, y, nail ? '1' : '3').set(x + 2, y, nail ? '2' : '4').set(x + 3, y, R[3]); }
    L.rect(right ? x + 4 : x - 2, base - r - 1, 2, 1, R[1]).rect(right ? x + 4 : x - 2, base - r, 2, 2, R[3]);
  }
  const pair = (q, m, half, base, r, f, R) => q.part(L => { rim(L, m - half - 4, base, r, f, R, 0); rim(L, m + half, base, r, f + 2, R, 1); });
  const COACH = {
    carriage: { half: 14, top: 15, low: 46, seat: 26, r: [7, 9], trim: 'v' }, stagecoach: { half: 16, top: 22, low: 56, seat: 30, r: [8, 10], trim: 'r', wheels: 'Ssrqp' }, omnibus: { half: 15, top: 14, low: 47, seat: 27, r: [7, 8], trim: 'x', wheels: 'XXxvu', flat: 1 }
  };
  function ends(k, q, f, o, R, back, away) {
    const g = CAR[k].front.y, m = q.w / 2, up = o.up ? 1 : 0, c = COACH[k];
    if (c) {
      const x0 = m - c.half, x1 = m + c.half - 1, W2 = c.wheels || R, box = c.flat ? (x, y) => x >= x0 && x <= x1 && y >= c.top && y <= c.low : belly(x0, c.top, x1, c.low, 5), roof = () => q.part(L => {
        if (k === 'stagecoach') { L.board(m - 12, c.top - 13, 13, 3, WOOD).rect(m - 12, c.top - 10, 13, 6, 'c').rect(m - 12, c.top - 10, 1, 6, 'd').rect(m, c.top - 10, 1, 6, 'b').rect(m - 9, c.top - 13, 1, 9, 'b').rect(m - 3, c.top - 13, 1, 9, 'b').board(m + 3, c.top - 11, 9, 2, 'SsrqP').rect(m + 3, c.top - 9, 9, 5, 'r').rect(m + 11, c.top - 9, 1, 5, 'q').rect(m + 7, c.top - 11, 1, 7, 'v'); L.rect(x0, c.top - 6, 1, 3, '4').rect(x1, c.top - 6, 1, 3, '4').rect(x0, c.top - 6, c.half * 2, 1, '3'); }
        const w2 = k === 'stagecoach' ? DARK : IRON; L.rect(x0 - 1, c.top - 4, c.half * 2 + 2, 1, w2[2]).rect(x0 - 2, c.top - 3, c.half * 2 + 4, 1, w2[2]).rect(x0 - 2, c.top - 2, c.half * 2 + 4, 1, w2[3]).rect(x0, c.top - 1, c.half * 2, 1, 'v'); if (k === 'carriage') [x0 - 1, x1 - 1].forEach(x => L.rect(x, c.top - 6, 2, 2, 'v').set(x, c.top - 7, 'x'));
      }, up);
      const body = () => { q.part(L => { L.shape(x0, c.top, x1, c.low, box, R, { round: 1 }); L.P.shade(x0, c.top, c.half * 2, 3); L.rect(x0 + 1, c.top + Math.round((c.low - c.top) * 0.62), c.half * 2 - 2, 1, 'x').rect(x0 + 1, c.top + Math.round((c.low - c.top) * 0.62) + 1, c.half * 2 - 2, 1, c.trim); }, up); roof(); };
      if (back) { pair(q, m, c.half - 1, g - (away ? 0 : 6), c.r[away ? 1 : 1], f, W2); q.part(L => L.board(x0 - 1, g - c.r[0] - 2, c.half * 2 + 2, 2, DARK)); if (!away) { body(); panes(q, [[m - 10, c.top + 5 - up, 8, 8], [m + 2, c.top + 5 - up, 8, 8]], o); pair(q, m, c.half - 1, g, c.r[0], f, W2); } return; }
      if (away) {
        body(); if (k === 'omnibus') { q.rect(m - 7, c.top + 4 - up, 14, c.low - c.top - 5, 'K').rect(m - 7, c.top + 4 - up, 14, 2, 'k').rect(m - 8, c.top + 3 - up, 16, 1, 'x').rect(m - 8, c.top + 4 - up, 1, c.low - c.top - 5, 'v').rect(m + 7, c.top + 4 - up, 1, c.low - c.top - 5, 'u'); if (o.night) q.rect(m - 2, c.top + 7 - up, 4, 4, 'x').rect(m - 1, c.top + 8 - up, 2, 2, 'w'); q.part(L => { L.board(m - 8, c.low + 1, 16, 2, IRON).board(m - 9, c.low + 5, 18, 2, IRON); }, up); return; }
        panes(q, [[m - 6, c.top + 6 - up, 12, 9]], o); if (k === 'stagecoach' || o.trunk) q.part(L => { const y = c.low - 11; L.board(m - 11, y, 22, 3, WOOD).rect(m - 11, y + 3, 22, 9, 'b').rect(m - 11, y + 3, 1, 9, 'c').rect(m + 10, y + 3, 1, 9, 'a').rect(m - 7, y, 2, 12, 'd').rect(m + 5, y, 2, 12, 'd').rect(m - 1, y + 4, 3, 3, 'v').set(m, y + 5, 'k'); }, up); else q.part(L => L.stamp(m - 2, c.low - 8, CREST), up); q.part(L => { lamp(L, x0 - 3, c.top + 9, o.night); lamp(L, x1, c.top + 9, o.night); }, up); return;
      }
      q.part(L => { L.shape(m - 11, c.seat + 5, m + 10, c.seat + 16, (x, y) => x >= m - 11 && x <= m + 10 && y >= c.seat + 5 && y <= c.seat + 16, R[2] + R[2] + R[3] + R[4] + R[4]).rect(m - 10, c.seat + 6, 20, 1, 'x').stamp(m - 2, c.seat + 9, CREST); L.board(m - 12, c.seat + 16, 24, 2, WOOD); lamp(L, m - 17, c.seat - 3, o.night); lamp(L, m + 13, c.seat - 3, o.night); }, up); return;
    }
    if (k === 'chariot') {
      if (back) { pair(q, m, 12, g, 8, f, WOOD); q.part(L => { L.board(m - 12, g - 9, 24, 2, DARK); if (away) L.shape(m - 11, g - 22, m + 10, g - 9, (x, y) => y >= g - 22 + Math.pow(Math.abs(x - m + 0.5) / 11, 2) * 3 && y <= g - 9 && x >= m - 11 && x <= m + 10, R[2] + R[3] + R[3] + R[4] + R[4]); }, up); return; }
      if (away) { q.part(L => { L.board(m - 11, g - 9, 22, 2, WOOD).post(m - 12, g - 20, 3, 11, R).post(m + 9, g - 20, 3, 11, R).rect(m - 12, g - 21, 3, 1, 'x').rect(m + 9, g - 21, 3, 1, 'v'); }, up); return; }
      q.part(L => { const top = x => g - 23 + Math.pow(Math.abs(x - m + 0.5) / 12, 2.4) * 6; L.shape(m - 12, g - 24, m + 11, g - 7, (x, y) => x >= m - 12 && x <= m + 11 && y >= top(x) && y <= g - 7 - Math.max(0, Math.abs(x - m + 0.5) - 9), R, { round: 1 }); for (let x = m - 12; x < m + 12; x++) { const y = Math.round(top(x)); L.set(x, y, x < m + 4 ? 'X' : 'x').set(x, y + 1, 'v'); } L.stamp(m - 3, g - 18, ['..xx..', '.xvvx.', 'xvXXvx', 'xvXxvx', '.uvvu.', '..uu..']); }, up); return;
    }
    if (k === 'sleigh') {
      if (back) { q.part(L => { [m - 13, m + 11].forEach(x => { L.post(x, g - 9, 2, 8, WOOD); L.rect(x - 1, g - 1, 4, 2, '3').rect(x - 1, g, 4, 1, '5'); }); L.board(m - 12, g - 10, 24, 2, DARK); }); if (!away) q.part(L => { L.shape(m - 12, g - 38, m + 11, g - 12, (x, y) => y >= g - 38 + Math.pow(Math.abs(x - m + 0.5) / 12, 3) * 6 && y <= g - 12 && x >= m - 12 && x <= m + 11, R[2] + R[3] + R[3] + R[4] + R[4]); for (let x = m - 11; x < m + 11; x++) L.set(x, g - 38 + Math.round(Math.pow(Math.abs(x - m + 0.5) / 12, 3) * 6), 'v'); }); return; }
      if (away) { q.part(L => { const top = x => g - 36 + Math.pow(Math.abs(x - m + 0.5) / 12, 3) * 7; L.shape(m - 12, g - 36, m + 11, g - 9, (x, y) => x >= m - 12 && x <= m + 11 && y >= top(x) && y <= g - 9, R, { round: 1 }); for (let x = m - 12; x < m + 12; x++) { const y = Math.round(top(x)); L.set(x, y, 'X').set(x, y + 1, 'v'); } L.rect(m - 11, g - 13, 22, 1, 'v').stamp(m - 4, g - 28, ['...xx...', '..xvvx..', '.xv..vx.', 'xv.xx.vx', 'uv.uu.vu', '.uv..vu.', '..uvvu..', '...uu...']); }); return; }
      q.part(L => { for (let x = m - 11; x < m + 11; x++) { const t = g - 19 + Math.round(hash(x, 1, 4) * 0.9); for (let y = t; y < g - 11; y++) L.set(x, y, y === t ? 'w' : hash(x, y, 6) < 0.2 ? 'e' : 'E'); } });
      q.part(L => { L.shape(m - 12, g - 16, m + 11, g - 5, (x, y) => x >= m - 12 && x <= m + 11 && y >= g - 16 + Math.pow(Math.abs(x - m + 0.5) / 12, 2) * 3 && y <= g - 5 - Math.max(0, Math.abs(x - m + 0.5) - 9), R, { round: 1 }); for (let x = m - 12; x < m + 12; x++) L.set(x, g - 16 + Math.round(Math.pow(Math.abs(x - m + 0.5) / 12, 2) * 3), 'x'); L.stamp(m - 2, g - 13, CREST); L.curve([[m - 13, g - 5], [m - 16, g - 7], [m - 15, g - 11]], 2, GOLD).curve([[m + 12, g - 5], [m + 15, g - 7], [m + 14, g - 11]], 2, GOLD); }); q.part(L => lamp(L, m - 2, g - 23, o.night)); return;
    }
    /* wagon, cart, hay */
    const hy = k === 'hay', ct = k === 'cart', half = ct ? 11 : 13, low = g - (ct ? 9 : 12), top = low - (hy ? 13 : ct ? 9 : 12), r = ct ? 8 : away ? 9 : 7;
    if (back) {
      if (!away && !ct) pair(q, m, half, g - 6, 8, f, WOOD); pair(q, m, half, g, r, f, WOOD); q.part(L => L.board(m - half - 1, low + 2, half * 2 + 2, 2, DARK));
      if (hy) q.part(L => hay(L, m - 15, m + 14, low, x => top - 19 + Math.pow(Math.abs(x - m + 0.5) / 15, 2.6) * 16, 5), up); else { q.part(L => { for (let y = top - 3; y < low; y++) L.rect(m - half + 1, y, half * 2 - 2, 1, y < top - 1 ? 'c' : 'b'); }, up); if (o.load && !o.cover) cargo(q, o.load, [[m - 13, top - 9], [m - 2, top - 10], [m - 8, top - 6]], low - 2); if (o.cover && !away) q.part(L => { L.shape(m - 15, top - 22, m + 14, top + 4, (x, y) => Math.pow(Math.abs(x - m + 0.5) / 15, 2.6) + Math.pow(Math.max(0, top - 6 - y) / 16, 2.6) <= 1, 'wwUYZ'); L.shape(m - 11, top - 18, m + 10, top + 4, (x, y) => Math.pow(Math.abs(x - m + 0.5) / 11, 2.6) + Math.pow(Math.max(0, top - 5 - y) / 13, 2.6) <= 1, 'cbaak'); }, up); } return;
    }
    if (o.cover && away) q.part(L => { L.shape(m - 15, top - 22, m + 14, top + 4, (x, y) => Math.pow(Math.abs(x - m + 0.5) / 15, 2.6) + Math.pow(Math.max(0, top - 6 - y) / 16, 2.6) <= 1, 'wwUYZ'); L.shape(m - 6, top - 12, m + 5, top + 3, (x, y) => Math.pow(Math.abs(x - m + 0.5) / 6, 2.4) + Math.pow(Math.max(0, top - 3 - y) / 9, 2.4) <= 1, 'cbaak').line(m - 1, top - 14, m - 1, top - 11, 'Z'); }, up);
    if (hy) q.part(L => hay(L, m - 14, m + 13, low - 1, x => top + 1 + Math.pow(Math.abs(x - m + 0.5) / 14, 3) * 4, 8), up);
    q.part(L => { const n = ct ? 3 : 4; if (hy) { L.board(m - 15, top + 4, 30, 2, WOOD).board(m - 14, low - 2, 28, 3, WOOD); for (let i = 0; i < 6; i++) L.post(m - 13 + i * 5, top + 6, 2, 5, WOOD); } else { for (let j = 0; j < n; j++) L.board(m - half, low - (n - j) * 3 + 1, half * 2, 3, WOOD); L.post(m - half - 1, top - 1, 3, low - top + 2, WOOD).post(m + half - 2, top - 1, 3, low - top + 2, WOOD).post(m - 1, top, 2, low - top, WOOD); } if (!away) L.board(m - 10, top - 1, 20, 2, WOOD).board(m - 9, low + 1, 18, 2, WOOD); else if (!hy) L.set(m - 6, top + 3, '3').set(m + 5, top + 3, '3').line(m - 6, top + 4, m - 6, low - 1, '4').line(m + 5, top + 4, m + 5, low - 1, '4'); }, up);
  }

  /* o: see above. The picture is as large for every frame, so that nothing jumps: G._.CARS has its size and the spot under the driver. */
  G._.carPx = function (k, o) {
    o = o || {}; const c = CAR[k]; if (!c) return new G.Px(1, 1); const d = o.dir === undefined ? 2 : o.dir & 3, f = (((o.frame | 0) % 6) + 6) % 6, back = o.layer === 'back', side = d > 1, q = pen(side ? c.w : c.front.w, side ? c.h : c.front.h, d === 3), R = paint(o.paint, k); if (side) SIDE[k](q, f, o, R, back); else ends(k, q, f, o, R, back, d === 1); return q.P;
  };
  /* A head in a window: what one sees of somebody who sits inside. o: dir (which way they look), w, h, stage, night */
  function windowPx(p, o) {
    const q = Object.create(p); q.umbrella = null; q.tool = null; q.carry = null; q.head = null; q.gear = null; q.armed = null;                      /* nobody keeps a hat on in there */ const S = G._.personPx(q, { dir: o.dir, move: 'bench', frame: o.frame || 0, stage: o.stage || (G.stage ? G.stage(p) : 'adult'), ribbon: o.ribbon }), P = new G.Px(o.w, o.h); let top = 99, a = 99, b = 0;
    for (let y = 0; y < S.h; y++) for (let x = 0; x < S.w; x++) if (S.get(x, y) !== '.') { if (y < top) top = y; if (y < top + 8) { if (x < a) a = x; if (x > b) b = x; } }
    for (let y = 1; y < o.h; y++) for (let x = 0; x < o.w; x++) { const c = S.get(Math.round((a + b) / 2 - o.w / 2) + x + (o.dir === 3 ? 0 : 1), top + y); if (c !== '.') P.set(x, y, c); }
    for (let i = 0; i < 5; i++) { const x = o.w - 4 + (i >> 1) - i, y = 2 + i, c = P.get(x, y); if (c !== '.' && !o.night) P.set(x, y, LIT[c] || c); } return P;                                                      /* the glass in front of them shines a little */
  }

  /* ================================================================ all of it together */
  /* o: dir, beasts: how many (0: it stands there unhitched), people: how many, driver: is somebody on the seat. Everything from the back to the front, counted from the spot under the driver. */
  G._.teamLayers = function (k, o) {
    const c = CAR[k], d = o.dir === undefined ? 2 : o.dir & 3, n = o.beasts | 0, m = o.people | 0, s = d === 3 ? -1 : 1, l = [], F = c.front, first = o.driver === false ? 1 : 0, car = layer => l.push({ t: 'car', layer, x: d < 2 ? -F.w / 2 : d === 3 ? c.x - c.w + 1 : -c.x, y: d < 2 ? -F.y + (d ? 0 : -19) : -c.y }), sit = (i, x, y, how, dir, w, h) => l.push({ t: 'person', i, x, y, how, dir, w, h });
    if (d > 1) {
      if (n > 1) l.push({ t: 'beast', i: 1, x: c.team[2] * s, y: c.team[3] }); car('back');
      for (let i = m - 1; i >= first; i--) { const q = c.sits[i]; if (q && q[2] !== 'head') sit(i, (q[0] - c.x) * s, q[1] - c.y, q[2], d === 3 ? 5 - q[3] : q[3]); }
      car('front'); for (let i = first; i < m; i++) { const q = c.sits[i]; if (q && q[2] === 'head') sit(i, d === 3 ? c.x - q[0] - q[4] + 1 : q[0] - c.x, q[1] - c.y, 'head', d === 3 ? 5 - q[3] : q[3], q[4], q[5]); }
      if (n) l.push({ t: 'beast', i: 0, x: c.team[0] * s, y: c.team[1] }); return l;
    }
    const base = d ? 0 : -19, coach = COACH[k], open = !coach, seat = coach ? coach.seat - F.y : k === 'chariot' ? -9 : k === 'sleigh' ? -15 : k === 'hay' ? -27 : k === 'cart' ? -20 : -26;
    if (d === 1) for (let i = n - 1; i >= 0; i--) l.push({ t: 'beast', i, x: n > 1 ? (i ? 8 : -8) : 0, y: -28 });
    if (d && !first && (coach || k === 'wagon' || k === 'cart')) sit(0, 0, base + seat - (coach ? 10 : 5), 'drive', d); car('back'); if (open && !(d && (k === 'wagon' || k === 'cart'))) for (let i = m - 1; i >= first; i--) if (i < 3 && c.sits[i]) sit(i, m > 1 ? [-6, 6, 0][i] : 0, base + seat - (k === 'hay' && i ? 8 : i === 2 ? 3 : 0), k === 'chariot' ? 'stand' : i ? 'bench' : 'drive', d); if (coach && !first && !d) sit(0, 0, base + seat, 'drive', d);
    car('front'); if (d === 0) for (let i = n - 1; i >= 0; i--) l.push({ t: 'beast', i, x: n > 1 ? (i ? 8 : -8) : 0, y: 7 }); return l;
  };
  /* Somebody in their place: a picture with fx, fy, the spot that belongs on the x, y of the layer. */
  G._.teamPerson = function (p, q, o) {
    o = o || {}; let S; if (q.how === 'head') { S = windowPx(p, { dir: q.dir, w: q.w, h: q.h, stage: o.stage, frame: o.frame, night: o.night }); S.fx = S.fy = 0; return S; } S = G._.personPx(p, { dir: q.dir, move: q.how === 'stand' ? o.move || 'stand' : q.how, frame: o.frame || 0, stage: o.stage, ribbon: o.ribbon }); return S;
  };
  /* What the animals in front of it wear. */
  const tackOf = k => 'collar' + (k === 'sleigh' ? ' bell' : '');
  /* Reins from a hand to a mouth, with a little sag. */
  G._.rein = function (P, a, b, sag) { const n = Math.max(2, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]))); for (let i = 0; i <= n; i++) { const t = i / n; P.set(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t + Math.sin(t * Math.PI) * sag, 'V'); } };
  /* A car rolls over the map with eight pictures of its horses, but only two of its wheels: its layers are drawn once and kept. */
  const layers = new Map();
  function carOnce(k, o) { const key = [k, o.dir, o.frame, o.layer, o.paint, o.down, o.up, o.trunk, o.night, o.load, o.cover].join(); let p = layers.get(key); if (!p) { if (layers.size > 60) layers.clear(); layers.set(key, p = G._.carPx(k, o)); } return p; }
  G._.teamPx = function (k, o) {
    const hands = [], W = 220, H = 120, d = o.dir === undefined ? 2 : o.dir & 3, X = d === 2 ? 96 : d === 3 ? 124 : 110, Y = 104, P = new G.Px(W, H), beasts = o.beasts || [], people = o.people || []; let x0 = W, y0 = H, x1 = 0, y1 = 0;
    G._.teamLayers(k, Object.assign({}, o, { beasts: beasts.length, people: people.length, driver: people[0] ? undefined : false })).forEach(l => {
      if (l.t === 'car') P.blit(carOnce(k, Object.assign({}, o, { frame: o.wheel, layer: l.layer, down: !beasts.length })), X + l.x, Y + l.y);
      else if (l.t === 'beast') { const b = beasts[l.i], a = G._.beastPic(b.k || 'horse', Object.assign({}, b.o || b, { dir: d, pose: o.pose || 'stand', frame: ((o.gait | 0) + l.i * 3) & 7, halter: 1, ridden: 1, tack: tackOf(k) })); P.blit(a.px, X + l.x - a.ax, Y + l.y - a.ay); if (d > 1 && !l.i && hands[0]) G._.rein(P, hands[0], [X + l.x - a.ax + a.tx, Y + l.y - a.ay + a.ty], 3); } else if (people[l.i]) { const S = G._.teamPerson(people[l.i], l, { stage: o.stages && o.stages[l.i] }); P.blit(S, X + l.x - S.fx, Y + l.y - S.fy); if (!l.i && d > 1) { const h = G._.handSpot(people[0], { move: l.how === 'stand' ? 'drive' : l.how, dir: d, frame: 0, stage: o.stages && o.stages[0] }); hands[0] = [X + l.x + (h ? h.fx : 0), Y + l.y + (h ? h.fy : -8) - (l.how === 'stand' ? 12 : 0)]; } }
    });
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (P.d[y * W + x] !== '.') { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    const q = new G.Px(Math.max(1, x1 - x0 + 1), Math.max(1, y1 - y0 + 1)); q.blit(P, -x0, -y0); return { px: q, ax: X - x0, ay: Y - y0 };
  };
})();
