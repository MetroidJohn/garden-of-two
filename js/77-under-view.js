/* Garden of Two — what one sees of the ways under the ground (js/42-under.js).
   In the cutaway a gallery leaves the picture at the side, with posts and, far in, a light; while they dig it ends in the dark, and says how far it is. A small wooden
   sign beside it says where it goes, and a click goes there. On the grass there is nothing to be seen, until one night the ground opens. */
(function () {
  'use strict';
  var C = 16, SKY = 80;
  function ways(m) { return G.galleriesAt ? G.galleriesAt(m).filter(function (g) { return g.k === 'gallery' && (g.a === m.id || g.b === m.id) && (g.open || g.done > 0); }) : []; }
  function end(g, m) { var a = g.a === m.id, cx = a ? g.ax : g.bx, cy = a ? g.ay : g.by, o = G.byId(G.S.mines || [], a ? g.b : g.a); return { cx: cx, cy: cy, dir: cx < 14 ? -1 : 1, edge: cx <= 2 || cx >= 25, to: o, mine: a, left: Math.max(1, Math.ceil(g.len * (1 - g.done))) }; }
  /* scene: a slice of js/76-mine-view.js, before the people are drawn into it. */
  G._.drawWays = function (s, now) {
    ways(s.m).forEach(function (g) {
      var e = end(g, s.m), from = e.dir < 0 ? e.cx * C + 2 : e.cx * C + C - 3, y0 = SKY + e.cy * C + 3, far = e.edge ? (g.open ? 74 : 8 + Math.round(g.done * 44)) : 9, i, x, y, d, c, k; if (!g.open && !e.mine) return;
      for (i = 0; i < far; i++) {
        x = from + i * e.dir; d = i / far; k = Math.round(Math.sin(i * 0.7 + e.cy) * 0.6 + Math.sin(i * 0.23) * 0.9);
        for (y = k > 0 ? 1 : 0; y < 12 + (k < 0 ? 1 : 0); y++) { if (g.open && d > 0.76 && Math.abs(y - 6) > 6.4 - (d - 0.76) * 22) continue; c = y > 10 ? (i % 5 ? '@' : 'T') : y === 0 ? 'a' : y === 1 ? 'K' : 'k'; s.px(x, y0 + y, c); }
        if (i % 13 === 5 && i < far - 3) for (y = 1; y < 11; y++) { s.px(x, y0 + y, 'd'); s.px(x + 1, y0 + y, 'b'); } if (i % 13 >= 3 && i % 13 <= 8 && i < far - 3) { s.px(x, y0 + 1, 'e'); s.px(x, y0 + 2, 'b'); }
      }
      if (e.edge) { x = from + (g.open ? 30 : Math.max(5, far - 6)) * e.dir; k = Math.floor(now / 160 + e.cy) % 3; if (g.open || s.m.inside.some(function (q) { return q.st === 'dig' && q.cy === e.cy && Math.abs(q.cx - e.cx) < 2; })) { s.light(x, y0 + 4, 'X'); s.light(x, y0 + 3 - (k ? 1 : 0), 'w'); s.light(x + (k - 1), y0 + 5, 'v'); if (s.lights) s.lights.push(Math.max(2, Math.min(s.w - 3, x)), y0 + 5, 170 + k * 9); } }
    });
  };
  /* What the pointer finds in there: {words, mine: the id of the mine at the other end}. */
  G._.galleryAt = function (s, x, y) {
    var l = ways(s.m), i, e, g, d; for (i = 0; i < l.length; i++) {
      g = l[i]; e = end(g, s.m); d = (x - (e.cx * C + 8)) * e.dir; if (!e.to || d < -7 || d > 60 || y < SKY + e.cy * C - 1 || y > SKY + e.cy * C + C) continue;
      return { words: g.open ? 'The way to ' + e.to.name + ', ' + G.inWords(g.len) + ' steps.' : e.mine ? 'They are digging toward ' + e.to.name + ' here. ' + G.cap(G.inWords(e.left)) + (e.left === 1 ? ' step' : ' steps') + ' to go.' : 'Somebody is knocking behind this wall.', mine: e.to.id };
    } return null;
  };
  if (typeof document === 'undefined') return;
  /* The signs: real words on small boards, over the picture. K: the kit of the panels, g: the glass of js/76-mine-view.js. */
  G._.waySigns = function (K, g, m, at) {
    var l = ways(m), box = g.node, has = g.signs || (g.signs = {}), seen = {};
    l.forEach(function (q) {
      var e = end(q, m), b = has[q.id], x, y, w, text, W = box.clientWidth, H = box.clientHeight; if (!e.to) return; seen[q.id] = 1; text = q.open ? 'To ' + e.to.name : e.mine ? G.cap(G.inWords(e.left)) + (e.left === 1 ? ' step' : ' steps') + ' to ' + e.to.name : 'Knocking';
      if (!b) { b = has[q.id] = document.createElement('button'); b.type = 'button'; b.className = 'way-sign'; b.addEventListener('click', function (ev) { ev.stopPropagation(); go(G.byId(G.S.mines, b._to)); }); box.appendChild(b); }
      b._to = e.to.id; if (b.textContent !== text) b.textContent = text; b.classList.toggle('east', e.dir > 0); w = b.offsetWidth || 90;
      x = (e.cx * C + 8 - at.x) * at.scale; y = (SKY + e.cy * C - at.y) * at.scale - (b.offsetHeight || 20) - 2; x = G.clamp(e.dir > 0 ? x : x - w, 5, W - w - 14); /* it stays at the side of the picture that the way leads to */ b.style.transform = 'translate(' + Math.round(x) + 'px,' + Math.round(y) + 'px)'; b.hidden = y < 2 || y > H - 22;
    });
    Object.keys(has).forEach(function (id) { if (!seen[id]) { has[id].remove(); delete has[id]; } });
  };
  function go(m) { var b = m && G.byId(G.S.builds, m.build); if (!b) return; if (m.town !== G.focus && G.focusTown) G.focusTown(m.town); if (G._.openMine) G._.openMine(b); if (G.view && G.view.goTo) G.view.goTo(m.x, m.y, { ms: 500 }); }
  G._.goThrough = function (id) { go(G.byId(G.S.mines || [], id)); };

  /* ---- on the grass ---- */
  var V = G.view; if (!V || !V.kit || !V.more || !V.more.move) return;
  var K = V.kit, was = V.more.move, HOLE = null, seat = {};
  function hole() {
    if (HOLE) return HOLE; var p = new G.Px(34, 24), i, a, x, y;
    p.oval(17, 14, 12, 7, '@'); for (i = 0; i < 22; i++) { a = i / 22 * 6.2832; x = 17 + Math.cos(a) * (11.5 + G.hash(i, 3, 5) * 2); y = 14 + Math.sin(a) * (6.4 + G.hash(i, 4, 5)); p.disc(x, y, 1.6 + G.hash(i, 5, 5) * 1.3, i % 3 ? 'T' : '@'); }          // the earth they have thrown up all around, light on the side of the sun
    for (i = 0; i < p.d.length; i++) if (p.d[i] !== '.' && (i < p.w || p.d[i - p.w] === '.')) p.d[i] = 'P'; for (i = 0; i < 9; i++) p.set(5 + G.hash(i, 6, 5) * 24, 8 + G.hash(i, 7, 5) * 13, i % 2 ? 'R' : '3'); p.outline();
    p.oval(17, 14, 8.6, 4.6, 'a').oval(17, 15, 8, 3.8, 'k'); for (x = 9; x < 26; x++) if (p.get(x, 11) === 'a') p.set(x, 11, 'V');
    p.rect(14, 2, 1, 15, 'e').rect(20, 2, 1, 15, 'c').rect(15, 2, 1, 14, 'b').rect(21, 2, 1, 14, 'a'); for (i = 0; i < 4; i++) p.rect(15, 4 + i * 4, 5, 1, 'd').rect(15, 5 + i * 4, 5, 1, 'a'); return (HOLE = p.canvas());          // and a ladder that looks out of it
  }
  function show(r) { K.put(hole(), r.x - 17, r.y - 16); }
  var lit = [], lamps = V.more.lights; V.more.lights = function () { if (lamps) lamps(); lit.forEach(function (r) { K.glow(r.x, r.y - 6, 46, false, true, 7); }); };       // their lamps, while they climb out
  V.more.move = function (dt) {
    was(dt); lit.length = 0; var S = G.S, l = S && S.galleries, i, g, r; if (!l || !K.add) return;
    for (i = 0; i < l.length; i++) { g = l[i]; if (g.k !== 'siege' || !g.open || g.town !== G.focus || S.tick - g.open > G.C.DAY * 3 || S.tick < g.open) continue; r = seat[g.id] || (seat[g.id] = { type: 'prop', id: 'hole' + g.id, x: (g.bx + 0.5) * K.T, y: (g.by + 0.6) * K.T, foot: g.by * K.T, draw: show }); if (r.x < K.see.x0 - 20 || r.x > K.see.x1 + 20 || r.y < K.see.y0 - 20 || r.y > K.see.y1 + 20) continue; if (S.tick - g.open < 200) lit.push(r); K.add(r); }
  };
})();
