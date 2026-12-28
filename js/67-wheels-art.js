/* Garden of Two — what animals pull, as it stands in the world: chariot, carriage, sleigh, stagecoach, omnibus and a wagon full of hay, from the side, from the front and from behind, with wheels that
   turn and with people in it whose heads one can see through the windows. js/29-wheels.js says who drives where (design/WHEELS.md), js/79-wheels-view.js puts it into the picture.

   G._.carPx(kind, o)      one layer of a vehicle, made of letters. o: dir 0 down 1 up 2 left 3 right, frame 0 to 3 (the wheels), layer 'back' (behind those who sit in it) or 'front', paint (three letters: light, plain,
                         deep), down (nothing is in front of it: the pole lies on the ground), trunk (somebody travels far), night (its lamps are lit), snow (it stands in snow)
   G._.teamLayers(kind, o) everything that belongs to one picture, from the back to the front: [{t: 'beast' | 'car' | 'person', x, y, ...}], places counted from the spot on the ground under the driver.
   G._.teamPx(kind, o)     all of it in one picture {px, ax, ay}, for the map, for cards and for looking at it. o: beasts [{k, o: as in G._.beastPic}], people [the driver first], and everything above */
(function () {
  'use strict';
  var UP = { q: 'r', r: 's', s: 'S', p: 'q', l: 'm', m: 'n', n: 'o', D: 'F', F: 'H', H: 'O', f: 'g', g: 'h', h: 'i', y: 'z', z: 'A', A: 'B', t: 'u', u: 'v', v: 'x', b: 'c', c: 'd', d: 'e', e: 'E', 5: '4', 4: '3', 3: '2', K: '5' };
  /* Where everything is, seen from the left side. w, h: the picture; x, y: the spot in it that lies under the driver on the ground; team: how far in front the animals stand; sits: the driver, then the others, as
     [x, y, how, which way they look]: how 'stand' (feet there), 'bench' (hips there), 'head' (in a window, its upper left corner there, and how wide and high it is) */
  var CAR = G._.CARS = {
    chariot: { w: 48, h: 40, x: 20, y: 38, team: [-33, 0, -29, -5], paint: 'srq', sits: [[22, 25, 'stand', 2], [33, 25, 'stand', 2]], front: { w: 36, h: 34, y: 32 }, runs: 1 },
    carriage: { w: 62, h: 52, x: 16, y: 50, team: [-34, 0, -30, -5], paint: 'srq', sits: [[11, 21, 'bench', 2], [40, 14, 'head', 2, 13, 11], [23, 14, 'head', 3, 13, 11]], front: { w: 42, h: 50, y: 48 } },
    sleigh: { w: 62, h: 42, x: 20, y: 40, team: [-38, 0, -34, -5], paint: 'HFD', sits: [[25, 25, 'bench', 2], [40, 24, 'bench', 2], [47, 23, 'bench', 2], [33, 23, 'bench', 2]], front: { w: 34, h: 38, y: 36 }, runners: 1 },
    stagecoach: { w: 72, h: 60, x: 18, y: 58, team: [-35, 0, -31, -5], paint: 'xvu', sits: [[12, 22, 'bench', 2], [47, 18, 'head', 2, 13, 11], [30, 18, 'head', 3, 13, 11]], front: { w: 46, h: 58, y: 56 } },
    omnibus: { w: 88, h: 52, x: 16, y: 50, team: [-34, 0, -30, -5], paint: 'onm', sits: [[11, 20, 'bench', 2], [22, 13, 'head', 2, 12, 11], [36, 13, 'head', 3, 12, 11], [50, 13, 'head', 2, 12, 11], [64, 13, 'head', 3, 12, 11]], front: { w: 42, h: 50, y: 48 } },
    hay: { w: 60, h: 50, x: 24, y: 48, team: [-35, 0, -31, -5], paint: 'edb', sits: [[18, 29, 'bench', 2], [33, 21, 'bench', 2], [46, 22, 'bench', 3], [40, 18, 'bench', 2], [27, 22, 'bench', 3]], front: { w: 36, h: 48, y: 46 } }
  };
  function tones(c, k) { c = String(c || CAR[k].paint); return c.length > 2 ? c : (UP[c[0]] || 'w') + c[0] + (c[1] || 'K'); }

  /* ================================================================ parts */
  /* A wheel with spokes. n: how many pairs of them; w: how thick the rim is; tire: iron around it. Its frames go around once from one spoke to the next. */
  function wheel(L, cx, cy, r, f, o) {
    var c = o.far ? ['b', 'a', 'a'] : o.c || ['e', 'd', 'b'], n = o.n || 4, w = o.w || 1.5, x, y, d, i, a; if (o.dark) L.disc(cx, cy, r, 'k');
    for (i = 0; i < n; i++) { a = i * Math.PI / n + (f || 0) * Math.PI / n / 4; for (d = 1 - r; d < r; d++) L.set(cx + Math.round(Math.cos(a) * d), cy + Math.round(Math.sin(a) * d), d < 0 ? c[0] : c[1]); }
    for (y = -r - 1; y <= r + 1; y++) for (x = -r - 1; x <= r + 1; x++) { d = Math.sqrt(x * x + y * y); if (d < r + 0.45 && d > r - w) L.set(cx + x, cy + y, d > r - 0.55 && o.tire ? (o.far ? 'K' : x + y < 0 ? '3' : '4') : x + y < -r * 0.5 ? c[0] : x + y < r * 0.6 ? c[1] : c[2]); }
    L.rect(cx - 1, cy - 1, 3, 3, c[2]).rect(cx, cy - 1, 1, 3, c[1]).rect(cx - 1, cy, 3, 1, c[1]).set(cx, cy, o.far ? 'b' : 'x');
  }
  /* The same seen along its axle: a tall bar in which one sees the spokes come by. */
  function rim(L, x, y0, y1, f, o) {
    var y, c = o.c || ['e', 'd', 'b']; for (y = y0; y <= y1; y++) L.set(x, y, c[0]).set(x + 1, y, (y + f) % 4 === 0 ? c[0] : c[1]).set(x + 2, y, c[2]); if (o.tire) L.rect(x, y0, 3, 1, '3').rect(x, y1, 3, 1, '4');
    L.rect(x + 1, Math.round((y0 + y1) / 2) - 1, 1, 3, 'x');
  }
  function add(P, L) { P.blit(L.outline(), 0, 0); return P; }
  function sheet(P) { return new G.Px(P.w, P.h); }
  function lamp(L, x, y, night) { L.rect(x, y, 3, 5, night ? 'x' : 'E').rect(x, y, 3, 1, 'v').rect(x, y + 4, 3, 1, 'u').set(x + 1, y + 2, night ? 'w' : 'v').set(x + 1, y - 1, 'v'); }
  /* A curved spring of iron with a strap of leather, from the frame up and over to the box. s: -1 bends to the left. */
  function spring(L, x, y0, y1, s) { var y, k; for (y = y0; y <= y1; y++) { k = (y - y0) / (y1 - y0); L.set(x + Math.round(s * Math.sin(k * 3.1) * 3), y, '4').set(x + 1 + Math.round(s * Math.sin(k * 3.1) * 3), y, '5'); } }

  /* ================================================================ from the side, looking left */
  var SIDE = {
    chariot: function (P, f, o, t, back) {
      var L = sheet(P), i, y; if (back) {
        wheel(L, 31, 28, 8, f, { n: 3, w: 1.3, far: 1 }); add(P, L); L = sheet(P);
        if (o.down) L.line(20, 30, 3, 36, 'd').line(20, 31, 3, 37, 'b'); else L.line(20, 30, 10, 27, 'd').line(20, 31, 10, 28, 'b').line(10, 27, 0, 21, 'd').line(10, 28, 0, 22, 'b');          // the pole goes up to the yoke
        L.poly([[18, 19], [24, 18], [32, 21], [41, 26], [41, 30], [18, 30]], t[2]); L.line(18, 18, 24, 17, 'v').line(24, 17, 32, 20, 'u').line(32, 20, 41, 25, 'u'); return add(P, L);          // the far rail, seen from the inside
      }
      L.poly([[14, 24], [16, 20], [20, 20], [27, 22], [35, 26], [42, 29], [42, 32], [15, 32]], t[1]); for (y = 21; y < 32; y++) for (i = 14; i < 44; i++) if (L.get(i, y) === t[1] && i < 18 + (31 - y) * 0.2) L.set(i, y, t[0]); L.rect(15, 30, 28, 2, t[2]);
      L.line(15, 20, 20, 19, 'x').line(20, 19, 27, 21, 'v').line(27, 21, 35, 25, 'v').line(35, 25, 42, 28, 'u').line(14, 21, 14, 31, 'x').rect(15, 32, 28, 1, 'd').rect(15, 33, 28, 1, 'b');
      L.stamp(20, 23, ['..v..', '.vxv.', 'vxrxv', '.vxv.', '..v..'].map(function (r) { return r.replace(/r/g, t[2]); })); add(P, L); L = sheet(P); wheel(L, 28, 29, 8, f, { n: 3, w: 1.6, dark: 1 }); return add(P, L);
    },
    carriage: function (P, f, o, t, back) {
      var L = sheet(P), y, x, i; if (back) {
        wheel(L, 21, 42, 6, f, { far: 1 }); wheel(L, 50, 40, 8, f, { far: 1 }); add(P, L); L = sheet(P); if (o.down) L.line(16, 41, 2, 47, 'd').line(16, 42, 2, 48, 'b'); else L.line(18, 40, 0, 35, 'd').line(18, 41, 0, 36, 'b');
        L.rect(16, 40, 36, 1, 'c').rect(16, 41, 36, 1, 'b'); add(P, L); L = sheet(P); spring(L, 12, 28, 40, -1); spring(L, 54, 22, 39, 1); return add(P, L);
      }
      if (o.trunk) { L.rect(52, 24, 8, 9, 'c').rect(52, 24, 8, 2, 'd').rect(52, 28, 8, 1, 'b').rect(55, 24, 1, 9, 'a').rect(58, 24, 1, 9, 'a').set(54, 28, 'v'); add(P, L); L = sheet(P); }
      body(L, 19, 12, 35, 27, t, 5); add(P, L); L = sheet(P);
      L.rect(17, 9, 39, 3, '5').rect(17, 9, 39, 1, '4').rect(19, 8, 35, 1, '5').rect(18, 12, 37, 1, 'v'); [17, 55].forEach(function (i) { L.set(i, 8, 'v').set(i, 7, 'x'); }); add(P, L);
      panes(P, [[23, 14, 13, 11], [40, 14, 13, 11]], o); L = sheet(P);
      L.rect(37, 13, 2, 23, 'v').rect(37, 13, 1, 23, 'x').rect(21, 27, 32, 1, 'v'); L.rect(35, 31, 1, 2, 'x').stamp(44, 30, ['.v.', 'vxv', '.v.']); P.blit(L, 0, 0);
      L = sheet(P); L.rect(5, 25, 13, 2, 'c').rect(5, 25, 13, 1, 'd').rect(3, 28, 5, 1, 'd').rect(3, 29, 5, 1, 'b').line(5, 27, 9, 33, 'b').rect(8, 27, 9, 6, t[2]).rect(8, 27, 9, 1, 'v'); lamp(L, 15, 19, o.night); add(P, L);
      L = sheet(P); wheel(L, 18, 43, 6, f, { c: [t[0], t[1], t[2]], tire: 1 }); wheel(L, 47, 41, 8, f, { c: [t[0], t[1], t[2]], tire: 1 }); return add(P, L);
    },
    sleigh: function (P, f, o, t, back) {
      var L = sheet(P), i, x, y; function runner(dx, dy, a, b) { var i; L.line(14 + dx, 39 + dy, 56 + dx, 39 + dy, a).line(12 + dx, 38 + dy, 56 + dx, 38 + dy, b); [[11, 37], [9, 36], [8, 35], [7, 34], [6, 32], [6, 31], [6, 30], [7, 28], [8, 27], [9, 26], [11, 26], [12, 27], [12, 28], [57, 37], [58, 36], [58, 35]].forEach(function (q) { L.rect(q[0] + dx, q[1] + dy, 2, 2, b); }); }
      if (back) {
        runner(4, -4, '4', 'b'); add(P, L); L = sheet(P); if (o.down) L.line(16, 34, 2, 38, 'd').line(16, 35, 2, 39, 'b'); else L.line(16, 33, 0, 26, 'd').line(16, 34, 0, 27, 'b'); add(P, L); L = sheet(P);
        L.poly([[20, 24], [30, 27], [44, 27], [49, 13], [54, 10], [56, 12], [52, 28], [22, 30]], t[2]).line(48, 13, 53, 9, 'v'); return add(P, L);
      }
      [20, 32, 46].forEach(function (i) { L.line(i, 33, i - 1, 38, 'c').line(i + 1, 33, i, 38, 'b'); }); add(P, L); L = sheet(P); runner(0, 0, '3', 'd'); add(P, L); L = sheet(P);
      L.poly([[13, 18], [15, 17], [19, 25], [25, 28], [42, 28], [47, 25], [50, 15], [55, 11], [58, 13], [55, 22], [52, 32], [47, 34], [22, 34], [16, 29]], t[1]);
      for (y = 10; y < 36; y++) for (x = 10; x < 60; x++) if (L.get(x, y) === t[1]) { if (L.get(x, y - 1) === '.') L.set(x, y, 'v'); else if (y > 31 || x > 54) L.set(x, y, t[2]); else if (L.get(x, y - 2) === '.' || L.get(x - 2, y) === '.') L.set(x, y, t[0]); }
      [[11, 18], [10, 17], [10, 16], [11, 15], [12, 15], [13, 16]].forEach(function (q) { L.set(q[0], q[1], 'v'); }); L.rect(20, 32, 30, 1, 'v'); [[24, 30], [31, 30], [38, 30], [45, 30]].forEach(function (q) { L.stamp(q[0], q[1] - 1, ['.x.', 'xvx', '.x.']); }); add(P, L);
      L = sheet(P); L.oval(35, 27, 12, 3, 'E').rect(22, 28, 28, 4, '.').speckle('E', 'w', 0.3, 3).speckle('E', 'd', 0.12, 8); L.d.forEach(function (c, i) { if (c !== '.' && Math.floor(i / L.w) === 27) L.d[i] = 'e'; }); return add(P, L);          // a fur over everybody's knees
    },
    stagecoach: function (P, f, o, t, back) {
      var L = sheet(P), i; if (back) {
        wheel(L, 25, 48, 7, f, { far: 1 }); wheel(L, 58, 46, 9, f, { far: 1 }); add(P, L); L = sheet(P); if (o.down) L.line(18, 46, 2, 54, 'd').line(18, 47, 2, 55, 'b'); else L.line(20, 45, 0, 40, 'd').line(20, 46, 0, 41, 'b');
        L.rect(18, 45, 44, 1, 'c').rect(18, 46, 44, 1, 'b'); add(P, L); L = sheet(P); spring(L, 15, 34, 45, -1); spring(L, 63, 28, 44, 1); return add(P, L);
      }
      L.rect(62, 28, 8, 12, 'c').rect(62, 28, 8, 2, 'd').rect(62, 39, 8, 1, 'a').line(62, 30, 69, 38, 'b').line(69, 30, 62, 38, 'b'); add(P, L); L = sheet(P);          // the boot behind
      L.rect(29, 5, 12, 6, 'c').rect(29, 5, 12, 1, 'e').rect(29, 8, 12, 1, 'b').rect(32, 5, 1, 6, 'a').rect(37, 5, 1, 6, 'a').set(35, 8, 'v').rect(43, 6, 8, 5, 'q').rect(43, 6, 8, 1, 'r').rect(46, 6, 1, 5, 'v').oval(56, 8, 3, 3, 'E').rect(55, 4, 3, 2, 'e').set(57, 8, 'q').set(56, 9, 'q'); add(P, L); L = sheet(P);          // trunks, and a sack of letters
      body(L, 25, 15, 36, 28, t, 4); add(P, L); L = sheet(P); L.rect(22, 11, 42, 3, 'b').rect(22, 11, 42, 1, 'd').rect(24, 14, 38, 1, 'a').rect(24, 9, 1, 2, '4').rect(61, 9, 1, 2, '4').rect(24, 9, 5, 1, '4'); add(P, L);
      panes(P, [[30, 18, 13, 11], [47, 18, 13, 11]], o); L = sheet(P);
      L.rect(44, 16, 2, 25, 't').rect(44, 16, 1, 25, 'x').rect(27, 31, 33, 1, 't').rect(27, 32, 33, 1, 'x').rect(42, 35, 1, 2, 'b').stamp(31, 34, ['q.q.q', '.q.q.', 'q.q.q']).stamp(50, 34, ['q.q.q', '.q.q.', 'q.q.q']); P.blit(L, 0, 0);
      L = sheet(P); L.rect(6, 26, 17, 2, 'c').rect(6, 26, 17, 1, 'd').rect(3, 30, 6, 1, 'd').rect(3, 31, 6, 1, 'b').line(6, 28, 11, 37, 'b').rect(10, 28, 13, 8, t[2]).rect(10, 28, 13, 1, 'x'); lamp(L, 20, 19, o.night); add(P, L);
      L = sheet(P); wheel(L, 22, 49, 7, f, { c: ['s', 'r', 'q'], tire: 1 }); wheel(L, 55, 47, 9, f, { c: ['s', 'r', 'q'], tire: 1 }); return add(P, L);
    },
    omnibus: function (P, f, o, t, back) {
      var L = sheet(P), i, y; if (back) { wheel(L, 24, 42, 6, f, { far: 1 }); wheel(L, 68, 41, 7, f, { far: 1 }); add(P, L); L = sheet(P); if (o.down) L.line(16, 41, 2, 47, 'd').line(16, 42, 2, 48, 'b'); else L.line(18, 40, 0, 35, 'd').line(18, 41, 0, 36, 'b'); return add(P, L); }
      L.rect(78, 14, 6, 21, 'K').rect(83, 14, 1, 24, 'v').rect(77, 36, 8, 2, '4').rect(79, 40, 7, 2, '4').rect(77, 36, 8, 1, '3').rect(79, 40, 7, 1, '3').rect(85, 38, 1, 2, '4'); add(P, L); L = sheet(P);          // the door is open, and two steps lead down
      L.rect(18, 11, 60, 27, t[1]).rect(18, 11, 1, 27, t[0]).rect(19, 11, 59, 1, t[0]).rect(76, 11, 2, 27, t[2]).rect(18, 34, 60, 4, t[2]).rect(18, 27, 60, 3, 'x').rect(18, 29, 60, 1, 'v'); for (i = 24; i < 74; i += 5) L.set(i, 32, t[0]); add(P, L);
      L = sheet(P); L.rect(15, 7, 70, 3, '5').rect(15, 7, 70, 1, '3').rect(17, 10, 66, 1, t[2]); add(P, L); panes(P, [[22, 13, 12, 11], [36, 13, 12, 11], [50, 13, 12, 11], [64, 13, 12, 11]], o);
      L = sheet(P); L.rect(5, 24, 13, 2, 'c').rect(5, 24, 13, 1, 'd').rect(3, 28, 5, 1, 'd').rect(3, 29, 5, 1, 'b').line(5, 26, 9, 33, 'b').rect(8, 26, 10, 10, t[2]).rect(8, 26, 10, 1, 'x'); lamp(L, 14, 17, o.night); add(P, L);
      L = sheet(P); wheel(L, 21, 43, 6, f, { c: ['x', 'v', 'u'], tire: 1 }); wheel(L, 65, 42, 7, f, { c: ['x', 'v', 'u'], tire: 1 }); return add(P, L);
    },
    hay: function (P, f, o, t, back) {
      var L = sheet(P), y; if (back) {
        wheel(L, 25, 42, 5, f, { far: 1 }); wheel(L, 48, 41, 6, f, { far: 1 }); add(P, L); L = sheet(P); if (o.down) L.line(18, 40, 3, 45, 'd').line(18, 41, 3, 46, 'b'); else L.line(5, 39, 20, 40, 'd').line(5, 40, 20, 41, 'b'); add(P, L); L = sheet(P);
        L.oval(39, 27, 16, 8, 'v').oval(36, 25, 13, 6, 'x').rect(18, 33, 42, 12, '.').speckle('x', 'v', 0.24, 5).speckle('v', 'u', 0.16, 7).speckle('x', 'X', 0.1, 9); return add(P, L);
      }
      L.oval(39, 31, 17, 5, 'v').oval(36, 30, 14, 4, 'x').rect(18, 34, 42, 8, '.').speckle('x', 'v', 0.28, 6).speckle('v', 'u', 0.18, 8).speckle('x', 'X', 0.1, 3); add(P, L); L = sheet(P);          // it lies over their knees as well
      for (y = 0; y < 3; y++) L.rect(23, 31 + y * 3, 34, 1, 'e').rect(23, 32 + y * 3, 34, 1, 'd').rect(23, 33 + y * 3, 34, 1, 'b'); [23, 34, 45, 55].forEach(function (i) { L.rect(i, 30, 2, 10, 'd').rect(i, 30, 1, 10, 'e'); }); L.rect(14, 33, 9, 2, 'd').rect(14, 33, 9, 1, 'e').rect(15, 35, 1, 4, 'b').rect(14, 38, 10, 1, 'b'); add(P, L);
      L = sheet(P); wheel(L, 22, 43, 5, f, { c: ['e', 'c', 'b'] }); add(P, L); L = sheet(P); wheel(L, 49, 42, 6, f, { c: ['e', 'c', 'b'] }); return add(P, L);
    }
  };
  /* The box of a coach: straight above, round below, light on the left. x, y: its upper left corner; r: how round. */
  function body(L, x, y, w, h, t, r) {
    var i, j, k, a, b; for (j = 0; j < h; j++) { k = Math.max(0, (j - h * 0.5) / (h * 0.5)); a = Math.round(Math.pow(k, 2.2) * r); b = Math.round(Math.pow(k, 2.2) * r); for (i = a; i < w - b; i++) L.set(x + i, y + j, i < a + 2 ? t[0] : i > w - b - 4 || j > h - 4 ? t[2] : t[1]); }
  }
  /* Windows. Whoever sits behind one is drawn into it afterward: G._.windowPx. */
  function panes(P, l, o) { l.forEach(function (q) { P.rect(q[0] - 1, q[1] - 1, q[2] + 2, q[3] + 2, 'v').rect(q[0], q[1], q[2], q[3], o.night ? 'u' : '5').rect(q[0] - 1, q[1] + q[3], q[2] + 2, 1, 'u').rect(q[0], q[1], q[2], 1, o.night ? 't' : 'K'); if (!o.night) P.line(q[0] + 1, q[1] + q[3] - 2, q[0] + 5, q[1] + 2, '4').line(q[0] + 2, q[1] + q[3] - 2, q[0] + 6, q[1] + 2, '4'); }); }

  /* ================================================================ from the front and from behind */
  function ends(k, P, f, o, t, back, up) {                                     // back: the layer behind the people; up: they drive away from us
    var L = sheet(P), w = P.w, m = w / 2, g = CAR[k].front.y, i, y;
    if (k === 'chariot') {
      if (back) { rim(L, 4, g - 17, g - 1, f, {}); rim(L, w - 7, g - 17, g - 1, 4 - f, {}); L.rect(6, g - 9, w - 12, 2, 'b'); add(P, L); L = sheet(P); if (up) L.rect(9, g - 16, 18, 7, t[2]).rect(9, g - 17, 18, 1, 'u'); else L.rect(9, g - 9, 18, 2, 'c'); return add(P, L); }
      if (up) { L.rect(8, g - 9, 20, 2, 'd').rect(8, g - 7, 20, 1, 'b').rect(8, g - 17, 2, 9, t[1]).rect(26, g - 17, 2, 9, t[2]).rect(8, g - 18, 2, 1, 'x').rect(26, g - 18, 2, 1, 'v'); return add(P, L); }          // open behind: one sees their heels
      L.poly([[8, g - 15], [12, g - 18], [23, g - 18], [28, g - 15], [28, g - 7], [8, g - 7]], t[1]); L.rect(8, g - 14, 2, 7, t[0]).rect(26, g - 14, 2, 7, t[2]).rect(8, g - 8, 20, 1, t[2]).line(8, g - 16, 12, g - 19, 'x').rect(12, g - 19, 12, 1, 'v').line(24, g - 19, 28, g - 16, 'u').stamp(15, g - 15, ['..vv..', '.vxxv.', 'vxrrxv', 'vxrrxv', '.vxxv.', '..vv..'].map(function (r) { return r.replace(/r/g, t[2]); })); return add(P, L);
    }
    if (k === 'sleigh') {
      if (back) { L.rect(6, g - 2, 2, 2, '3').rect(26, g - 2, 2, 2, '4').rect(6, g - 8, 2, 6, 'd').rect(26, g - 8, 2, 6, 'b'); add(P, L); L = sheet(P); if (!up) L.rect(7, g - 30, 20, 14, t[2]).rect(8, g - 31, 18, 1, 'v'); return add(P, L); }
      if (up) { L.rect(6, g - 27, 22, 20, t[1]).rect(8, g - 29, 18, 2, t[1]).rect(6, g - 27, 2, 20, t[0]).rect(26, g - 27, 2, 20, t[2]).rect(6, g - 9, 22, 2, t[2]).rect(8, g - 30, 18, 1, 'x').rect(6, g - 28, 2, 1, 'v').rect(26, g - 28, 2, 1, 'v').rect(8, g - 12, 18, 1, 'v').stamp(14, g - 23, ['..xx..', '.xvvx.', 'xv..vx', '.xvvx.', '..xx..']); return add(P, L); }
      L.oval(m - 0.5, g - 15, 10, 4, 'E').rect(5, g - 13, 24, 5, '.').speckle('E', 'w', 0.3, 3).speckle('E', 'd', 0.12, 8); add(P, L); L = sheet(P);
      L.rect(7, g - 14, 20, 8, t[1]).rect(9, g - 17, 16, 3, t[1]).rect(7, g - 14, 2, 8, t[0]).rect(25, g - 14, 2, 8, t[2]).rect(9, g - 18, 16, 1, 'x').rect(7, g - 15, 2, 1, 'v').rect(25, g - 15, 2, 1, 'v').rect(8, g - 7, 18, 1, t[2]).stamp(15, g - 14, ['.xx.', 'xvvx', 'xvvx', '.xx.']); [[5, g - 6], [4, g - 8], [5, g - 10], [27, g - 6], [28, g - 8], [27, g - 10]].forEach(function (q) { L.rect(q[0], q[1], 2, 2, 'd'); }); return add(P, L);
    }
    var bus = k === 'omnibus', stage = k === 'stagecoach', hay = k === 'hay', c = hay ? ['e', 'c', 'b'] : stage ? ['s', 'r', 'q'] : bus ? ['x', 'v', 'u'] : [t[0], t[1], t[2]], R = hay ? 12 : stage ? 17 : 15, x0 = hay ? 8 : 9, x1 = w - x0, top = hay ? g - 20 : stage ? g - 45 : g - 42, low = hay ? g - 8 : g - 11;
    if (back) { rim(L, x0 - 5, g - R, g - 1, f, { c: c, tire: !hay }); rim(L, x1 + 2, g - R, g - 1, 4 - f, { c: c, tire: !hay }); L.rect(x0 - 3, g - 8, x1 - x0 + 6, 2, 'b'); add(P, L); }
    if (hay) {
      L = sheet(P); if (back) { L.oval(m - 0.5, g - 22, 11, 8, 'v').oval(m - 2, g - 24, 8, 6, 'x').speckle('x', 'v', 0.24, 5).speckle('v', 'u', 0.16, 7); return add(P, L); }
      L.oval(m - 0.5, g - 19, 11, 4, 'v').oval(m - 2, g - 20, 8, 3, 'x').speckle('x', 'v', 0.24, 6); add(P, L); L = sheet(P); for (y = 0; y < 3; y++) L.rect(x0, g - 17 + y * 3, x1 - x0, 1, 'e').rect(x0, g - 16 + y * 3, x1 - x0, 1, 'd').rect(x0, g - 15 + y * 3, x1 - x0, 1, 'b'); L.rect(x0, g - 17, 1, 9, 'e').rect(x1 - 1, g - 17, 1, 9, 'a'); return add(P, L);
    }
    if (up ? !back : back) {                                                   // the box itself: before the driver when they drive away, behind him when they come
      L = sheet(P); for (y = top; y < low; y++) { i = Math.round(Math.pow(Math.max(0, (y - top - (low - top) * 0.55) / ((low - top) * 0.45)), 2.2) * (bus ? 0 : 4)); L.rect(x0 + i, y, x1 - x0 - 2 * i, 1, t[1]).rect(x0 + i, y, 2, 1, t[0]).rect(x1 - i - 2, y, 2, 1, t[2]); } L.rect(x0 + (bus ? 0 : 4), low - 2, x1 - x0 - (bus ? 0 : 8), 2, t[2]); add(P, L);
      L = sheet(P); if (stage) L.rect(m - 9, top - 9, 11, 6, 'c').rect(m - 9, top - 9, 11, 1, 'e').rect(m - 5, top - 9, 1, 6, 'a').rect(m + 3, top - 8, 6, 5, 'q').rect(m + 3, top - 8, 6, 1, 'r'); add(P, L); L = sheet(P); L.rect(x0 - 2, top - 3, x1 - x0 + 4, 3, stage ? 'b' : '5').rect(x0 - 2, top - 3, x1 - x0 + 4, 1, stage ? 'd' : '3').rect(x0, top, x1 - x0, 1, 'v'); add(P, L);
      if (up && bus) { P.rect(m - 6, top + 4, 12, low - top - 4, 'K').rect(m - 7, top + 3, 14, 1, 'v').rect(m - 7, top + 3, 1, low - top - 3, 'v').rect(m + 6, top + 3, 1, low - top - 3, 'v'); L = sheet(P); L.rect(m - 7, low + 1, 14, 2, '4').rect(m - 7, low + 1, 14, 1, '3').rect(m - 6, low + 5, 12, 2, '4').rect(m - 6, low + 5, 12, 1, '3'); return add(P, L); }
      if (up) { panes(P, [[m - 5, top + 5, 10, 7]], o); if (stage || o.trunk) { L = sheet(P); L.rect(m - 9, low - 11, 18, 10, 'c').rect(m - 9, low - 11, 18, 2, 'd').rect(m - 9, low - 7, 18, 1, 'b').rect(m - 5, low - 11, 1, 10, 'a').rect(m + 4, low - 11, 1, 10, 'a').rect(m - 1, low - 7, 2, 2, 'v'); add(P, L); } else P.stamp(m - 3, low - 9, ['..xx..', '.xvvx.', 'xv..vx', '.xvvx.', '..xx..']); return P; }
      return P;
    }
    if (up) return P;
    L = sheet(P); L.rect(x0 + 2, g - 24, x1 - x0 - 4, 11, t[2]).rect(x0 + 2, g - 24, x1 - x0 - 4, 1, 'x').rect(x0 + 2, g - 23, 1, 10, t[1]).rect(x0 + 1, g - 13, x1 - x0 - 2, 2, 'c').rect(x0 + 1, g - 13, x1 - x0 - 2, 1, 'd'); lamp(L, x0 - 1, g - 31, o.night); lamp(L, x1 - 2, g - 31, o.night); return add(P, L);          // the footboard hides the driver's feet
  }

  /* o: see above. The picture is as large for every frame, so that nothing jumps: G._.CARS has its size and the spot under the driver. */
  G._.carPx = function (k, o) {
    o = o || {}; var c = CAR[k], d = o.dir === undefined ? 2 : o.dir, f = (o.frame | 0) & 3, t = tones(o.paint, k), back = o.layer === 'back', P; if (!c) return new G.Px(1, 1);
    if (d < 2) return ends(k, new G.Px(c.front.w, c.front.h), f, o, t, back, d === 1);
    P = SIDE[k](new G.Px(c.w, c.h), d === 3 ? 3 - f : f, o, t, back); return d === 3 ? P.flip() : P;
  };
  /* A head in a window: what one sees of somebody who sits inside. o: dir (which way they look), w, h, stage, night */
  G._.windowPx = function (p, o) {
    var q = Object.create(p), S, P = new G.Px(o.w, o.h), x, y, c, top = 99, a = 99, b = 0; /* nobody keeps a hat on in there */ q.umbrella = null; q.tool = null; q.carry = null; q.head = null; S = G._.personPx(q, { dir: 2, pose: 'stand', frame: 0, stage: o.stage || (G.stage ? G.stage(p) : 'adult'), ribbon: o.ribbon });
    for (y = 0; y < S.h; y++) for (x = 0; x < S.w; x++) if (S.get(x, y) !== '.') { if (y < top) top = y; if (y < top + 9) { if (x < a) a = x; if (x > b) b = x; } }
    for (y = 0; y < o.h; y++) for (x = 0; x < o.w; x++) { c = S.get(Math.round((a + b) / 2 - o.w / 2) + x + (a + b & 1 ? 1 : 0), top + 3 + y); if (c !== '.') P.set(x, y, c); }
    return o.dir === 3 ? P.flip() : P;
  };

  /* ================================================================ all of it together */
  /* o: dir, wheel (0 to 3), beasts: how many (0: it stands there unhitched), people: how many, driver: is somebody on the seat, paint, trunk, night. Everything from the back to the front, counted from the spot under the driver. */
  G._.teamLayers = function (k, o) {
    var c = CAR[k], d = o.dir === undefined ? 2 : o.dir, n = o.beasts | 0, m = o.people | 0, s = d === 3 ? -1 : 1, l = [], i, q, F = c.front, first = o.driver === false ? 1 : 0;
    function car(layer) { l.push({ t: 'car', layer: layer, x: d < 2 ? -F.w / 2 : d === 3 ? c.x - c.w : -c.x, y: d < 2 ? -F.y + (d ? 0 : -17) : -c.y }); }
    function sit(i, x, y, how, dir, w, h) { l.push({ t: 'person', i: i, x: x, y: y, how: how, dir: dir, w: w, h: h }); }
    if (d > 1) {
      if (n > 1) l.push({ t: 'beast', i: 1, x: c.team[2] * s, y: c.team[3] }); car('back');
      for (i = m - 1; i >= first; i--) { q = c.sits[i]; if (q && q[2] !== 'head') sit(i, (q[0] - c.x) * s, q[1] - c.y, q[2], d === 3 ? 5 - q[3] : q[3]); }
      car('front'); for (i = first; i < m; i++) { q = c.sits[i]; if (q && q[2] === 'head') sit(i, d === 3 ? c.x - q[0] - q[4] : q[0] - c.x, q[1] - c.y, 'head', d === 3 ? 5 - q[3] : q[3], q[4], q[5]); }
      if (n) l.push({ t: 'beast', i: 0, x: c.team[0] * s, y: c.team[1] }); return l;
    }
    var stand = k === 'chariot', open = stand || k === 'sleigh' || k === 'hay', base = d ? 0 : -17, seat = stand ? -13 : k === 'sleigh' ? (d ? -23 : -15) : k === 'hay' ? -21 : -25;
    if (d === 1) for (i = n - 1; i >= 0; i--) l.push({ t: 'beast', i: i, x: n > 1 ? (i ? 7 : -7) : 0, y: -24 });
    car('back'); if (open) for (i = m - 1; i >= first; i--) if (i < 3) sit(i, m > 1 ? [-5, 6, 0][i] + (m > 2 && i < 2 ? (i ? 2 : -2) : 0) : 0, base + seat - (k === 'hay' && i ? 7 : i === 2 ? 2 : 0), stand ? 'stand' : 'bench', d); if (!open && !first) sit(0, 0, base + seat - (d ? 8 : 0), 'bench', d);
    car('front'); if (d === 0) for (i = n - 1; i >= 0; i--) l.push({ t: 'beast', i: i, x: n > 1 ? (i ? 7 : -7) : 0, y: 5 }); return l;
  };
  /* Where a picture of somebody goes who stands or sits at a spot: G._.personPx has the feet at (12, 22), G._.sitterPx the hips at (12, 18). */
  G._.teamSpot = function (q) { return q.how === 'stand' ? [q.x - 12, q.y - 22] : q.how === 'head' ? [q.x, q.y] : [q.x - (q.dir === 3 ? 11 : 12), q.y - 18]; };
  G._.teamPerson = function (p, q, o) {
    var S; if (q.how === 'head') return G._.windowPx(p, { dir: q.dir, w: q.w, h: q.h, stage: o && o.stage }); if (q.how === 'stand') return G._.personPx(p, { dir: q.dir, pose: (o && o.pose) || (q.i ? 'stand' : 'talk'), frame: (o && o.frame) || 0, stage: o && o.stage }); S = G._.sitterPx(p, { how: 'bench', dir: q.dir, stage: o && o.stage }); if (q.dir < 2) S.rect(0, 20, 24, 16, '.'); return S;
  };
  G._.teamPx = function (k, o) {
    var W = 184, H = 96, X = o.dir > 1 || o.dir === undefined ? (o.dir === 3 ? 100 : 84) : 92, Y = 84, P = new G.Px(W, H), d = o.dir === undefined ? 2 : o.dir, x0 = W, y0 = H, x1 = 0, y1 = 0, x, y, q;
    G._.teamLayers(k, Object.assign({}, o, { beasts: (o.beasts || []).length, people: (o.people || []).length })).forEach(function (l) {
      var b, a, s; if (l.t === 'car') P.blit(G._.carPx(k, Object.assign({}, o, { frame: o.wheel, layer: l.layer, down: !(o.beasts || []).length })), X + l.x, Y + l.y);
      else if (l.t === 'beast') { b = o.beasts[l.i]; a = G._.beastPic(b.k || 'horse', Object.assign({}, b.o || b, { dir: d, pose: o.pose || 'stand', frame: (o.gait | 0) + l.i * 2 & 3, halter: 1, tack: d > 1 ? 'collar' + (k === 'sleigh' ? ' bell' : '') : '' })); P.blit(a.px, X + l.x - a.ax, Y + l.y - a.ay); } else if (o.people[l.i]) { s = G._.teamSpot(l); P.blit(G._.teamPerson(o.people[l.i], l, { stage: o.stages && o.stages[l.i] }), X + s[0], Y + s[1]); }
    });
    for (y = 0; y < H; y++) for (x = 0; x < W; x++) if (P.d[y * W + x] !== '.') { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    q = new G.Px(Math.max(1, x1 - x0 + 1), Math.max(1, y1 - y0 + 1)); q.blit(P, -x0, -y0); return { px: q, ax: X - x0, ay: Y - y0 };
  };
})();
