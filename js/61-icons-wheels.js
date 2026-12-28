/* Item pictures for things that animals pull: chariot, carriage, sleigh, stagecoach and omnibus (design/WHEELS.md, js/14-wheels-items.js). How they are drawn is in design/ART.md. */
(function () {
  'use strict';
  const TAU = Math.PI * 2;
  /* The outermost pixels belong to the line around the picture. */
  const inside = px => { for (let i = 0; i < 16; i++) px.d[i] = px.d[240 + i] = px.d[i * 16] = px.d[i * 16 + 15] = '.'; return px; };
  /* A picture that is drawn anew for every moment: draw(px, f), and f 0 is the still one. */
  const live = (id, n, ms, draw, over) => G.defIcon(id, () => inside(draw(new G.Px(16, 16), 0)), { n, ms, film: (px, f) => { px.d = inside(draw(px.clear(), f)).d; }, over });
  /* One part in front of another: its dark line is seen only where it crosses what is behind it. */
  function before(px, q) { const l = q.clone().contour(); for (let i = 0; i < l.d.length; i++) if (l.d[i] !== '.' && (q.d[i] !== '.' || px.d[i] !== '.')) px.d[i] = l.d[i]; return px; }
  /* Small wheels are drawn by hand in two positions: spokes that stand, and spokes that lie across. */
  const RIM = { 5: ['.LL.', 'L##M', 'L##M', '.MM.'], 6: ['.LLM.', 'L###M', 'L###M', 'M###D', '.MDD.'], 7: ['..LLM..', '.L###M.', 'L#####M', 'L#####M', 'M#####D', '.M###D.', '..MDD..'] };
  function wheel(px, x, y, size, f, tones, hub) {
    const r = RIM[size], n = r.length, c = (n - 1) / 2, q = new G.Px(16, 16); r.forEach((l, j) => { for (let i = 0; i < l.length; i++) if (l[i] !== '.') q.set(x + i, y + j, l[i] === '#' ? 'a' : tones['LMD'.indexOf(l[i])]); });
    if (n % 2) for (let k = 1; k < c; k++) [[1, 0], [0, 1], [-1, 0], [0, -1]].forEach(([a, b]) => { const u = f % 2 ? a + b : a, v = f % 2 ? b - a : b, i = x + c + Math.round(u * k * (f % 2 && k > 1 ? 0.8 : 1)), j = y + c + Math.round(v * k * (f % 2 && k > 1 ? 0.8 : 1)); if (q.get(i, j) === 'a') q.set(i, j, tones[n > 5 ? 1 : 2]); }); else q.set(x + 1 + (f >> 1) % 2, y + 1 + ((f + 1) >> 1) % 2, tones[1]);
    if (n % 2) q.set(x + c, y + c, hub); return before(px, q);
  }

  /* ---- a rail that is high in front, one thin wheel, and nothing behind */
  live('chariot', 8, 110, function (px, f) {
    px.stamp(0, f === 3 ? -1 : 0, [
      '................',
      '..xv............',
      '.xsrvv..........',
      '.xsrrrvv........',
      '.vsrvrrrvv......',
      '.vsvxvrrrrvv....',
      '.vsrvrrrrrrqv...',
      '.vrrrrrrrrrqv...',
      '.tqrrrrrrrqqt...',
      '.xvvvvvvvvvvvt..',
      '.dc.............'
    ]);
    const q = new G.Px(16, 16), th = f / 8 * TAU / 6; for (let y = 5; y < 15; y++) for (let x = 3; x < 15; x++) { const u = x - 8.5, v = y - 10, d = Math.hypot(u, v), l = (-u * 0.6 - v * 0.8) / (d || 1); if (d < 4.7) q.set(x, y, d > 3.7 ? (l > 0.5 ? 'X' : l > -0.2 ? 'x' : l > -0.7 ? 'v' : 't') : 'a'); }
    for (let k = 0; k < 6; k++) for (let r = 1; r < 4; r += 0.5) q.set(8.5 + Math.cos(th + k * TAU / 6) * r, 10 + Math.sin(th + k * TAU / 6) * r, k % 3 ? 'd' : 'e'); return before(px, q.rect(8, 9, 2, 2, 'v').set(8, 9, 'X'));
  }, (px, f) => { const t = f - 2; if (t >= 0 && t < 5) px.set(13 + (t >> 1), 14 - (t >> 1), 'Q').set(14 + (t >> 2), 13 - (t >> 1), t < 3 ? 'E' : 'P'); });

  /* ---- a door with a window, and a belly that rocks on its springs */
  live('carriage', 12, 120, function (px, f) {
    const s = [0, 0, 1, 1, 0, 0, 0, -1, -1, 0, 0, 0][f]; px.rect(1, 9, 13, 1, 'v').set(1, 9, 'x').set(14, 8, 't').set(14, 9, 't').rect(1, 6, 2, 1, 'd').rect(1, 7, 2, 1, 'c').rect(2, 8, 1, 1, 'b');
    px.stamp(s, 0, [
      '................',
      '....KKKKKKKKK...',
      '...5445555555I..',
      '...xvvvvvvvvvt..',
      '...srvOOonvrrq..',
      '...srvOonnvrrq..',
      '...srvvvvvvrrq..',
      '...srrvrrvrrqq..',
      '....srvrxvrqq...',
      '....vrvrrvrqt...',
      '.....vvvvvvt....'
    ]); return wheel(wheel(px, 1, 10, 6, f, 'xvt', 'X'), 8, 8, 7, f, 'xvt', 'X');
  });

  /* ---- turned up in front, on runners, with a fur inside; it glides over the snow */
  live('sleigh', 12, 100, function (px, f) {
    const up = f === 4 || f === 5 ? 1 : 0; return px.stamp(0, -up, [
      '................',
      '................',
      '..xv.........vt.',
      '.xF.v.......xFt.',
      '.vF.........vFD.',
      '.vHF..wUwU..vFD.',
      '..vHF.UwUwUUvFD.',
      '..vHHFFFFFFFFFD.',
      '...HHFxFFxFFxDD.',
      '...vFFFFFFFFDDt.',
      '....vvvvvvvvvt..',
      '.e...c....c.....',
      '.de..c....c.....',
      '..deeeeeeeeeeed.'
    ]).rect(1, 14, 14, 1, 'w').set(4, 14, 'O').set(9, 14, 'O').set(12, 14, '1');
  }, (px, f) => { for (let i = 0; i < 4; i++) { const t = (f + i * 3) % 12; if (t < 6) px.set(13 + (t > 3 ? 1 : 0) + (i % 2), 13 - Math.round(Math.sin(t / 5 * Math.PI) * (2 + i % 2)), t < 4 ? 'w' : 'O'); } if (f % 6 < 2) px.set(6, 8, 'w').set(12, 8, 'X'); });

  /* ---- trunks on the roof, a high seat in front; every stone in the road lifts it */
  live('stagecoach', 12, 100, function (px, f) {
    const up = [0, 0, 0, 1, 1, 0, 0, 0, 1, 0, 0, 0][f], hop = [0, 0, 0, 1, 2, 1, 0, 0, 1, 1, 0, 0][f]; px.stamp(0, -hop, ['................', '.....edd.srrq...', '.....dcb.rqqq...', '.....cbb.qqqp...']); px.stamp(0, 4 - up, [
      '...bbbbbbbbbbb..',
      '.edxvvvvvvvvvu..',
      '.dcxOovOovOout..',
      '.cbvoovoovoout..',
      '..bvvvvvvvvvut..',
      '..cvvvxvvxvvut..',
      '..cuvvvvvvvutt..',
      '.ccctuuuuuut....'
    ]); return wheel(wheel(px, 1, 10, 6, f, 'edb', 'x'), 8, 8, 7, f, 'edb', 'x');
  }, (px, f) => { const t = f - 4; if (t >= 0 && t < 5) px.set(15 - (t > 3 ? 0 : 1), 14 - (t >> 1), 'Q').set(15, 13 - (t >> 1), 'P'); });

  /* ---- one window beside the other, somebody in each of them, and steps at the back */
  live('omnibus', 12, 110, function (px, f) {
    const up = f === 5 || f === 6 ? 1 : 0, nod = i => (f + i * 4) % 12 < 2 ? 1 : 0; px.stamp(0, 1 - up, [
      '................',
      '..4555555555II..',
      '..xxxxxxxxxxxv..',
      '..onnnnnnnnnnm..',
      '.dnOOnOOnOOnnm..',
      '.cnOonOonOonnm..',
      '.cnoonoonoonnm..',
      '..nnnnnnnnnnnmt.',
      '..xXxxxxxxxxxvt.',
      '..mmmmmmmmmmmlt.',
      '..lllllllllllt.'
    ]);
    [[4, 'b', '7'], [7, 'k', '8'], [10, 'v', '6']].forEach(([x, h, s], i) => { const y = 5 - up + nod(i); px.set(x, y, h).set(x + 1, y, h).set(x, y + 1, s).set(x + 1, y + 1, s); if (y < 6) px.set(x, y + 2, 'rFA'[i]).set(x + 1, y + 2, 'qDz'[i]); }); return wheel(wheel(px, 2, 10, 6, f, 'edb', 'x'), 8, 10, 6, f + 1, 'edb', 'x').set(14, 13, '4');
  });
})();
