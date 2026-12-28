/* Garden of Two — which side somebody is on. Whoever has taken a weapon out of the stores wears a band around the arm in the color of the flag of their town, from the moment they have the weapon in their
   hand until it hangs on the wall again. Of two flags that look alike, whoever defends takes the second color of theirs. js/70-view.js asks for everybody it draws who is armed. */
(function () {
  'use strict';
  var V = G.view, K = V && V.kit; if (!K || !V.more) return;                                // no display here
  var inks = {}, mine = new Map();
  function gap(a, b) { var p = G.rgb(a), q = G.rgb(b), r = p[0] - q[0], g = p[1] - q[1], u = p[2] - q[2]; return Math.sqrt(r * r * 0.3 + g * g * 0.59 + u * u * 0.11); }
  function bright(a) { var p = G.rgb(a), hi = Math.max(p[0], p[1], p[2]), lo = Math.min(p[0], p[1], p[2]); return hi > 90 && hi - lo > hi * 0.35; }
  /* [light, middle, dark] around one palette letter. */
  function shades(c) { var l = G.REALM_INK || [], i; for (i = 0; i < l.length; i++) if (l[i][1] === c) return l[i]; return c === 'w' ? ['w', 'w', '1'] : [c, c, 'k']; }
  /* The colors of a flag. A town without one ties on whatever cloth there is, always the same. Two towns of one country have one flag, and then each takes its own. */
  function cloth(t, o) {
    var one = G.realmOf && o && G.realmOf(t) && G.realmOf(t) === G.realmOf(o), f = one ? t.flag : (G.flagOf && G.flagOf(t)) || t.flag, l = G.REALM_INK || [['r', 'r', 'k']];
    return f && f.inks && f.inks.length ? f.inks : [l[Math.floor(G.hash(t.id, 1, 7) * l.length)][1], l[Math.floor(G.hash(t.id, 2, 7) * l.length)][1]];
  }
  function bandOf(t, o, defends) {
    var key = t.id + '|' + (o ? o.id : 0) + (defends ? 'd' : 'a'), h = inks[key], c, foe; if (h && K.clock.now - h.at < 4000) return h.ink;
    c = cloth(t, o); c = c.filter(bright).concat(c.filter(function (x) { return !bright(x); }), ['w', 'k']);          // the strongest color of the flag: gray on a gray sleeve tells nobody anything
    if (defends && o) { foe = cloth(o, t)[0]; c = c.filter(function (x) { return gap(x, foe) > 70; }).concat(c); }
    h = inks[key] = { at: K.clock.now, ink: shades(c[0]) }; return h.ink;
  }
  /* Whose side somebody is on. Looked up once in a while: nobody changes sides that quickly. */
  function side(p) {
    var h = mine.get(p.id), t, f, l, i, home; if (h && h.S === G.S && K.clock.now - h.at < 1200) return h.ink;
    t = G.trip(p.at || p.leaving || p.guest); home = G.homeTown ? G.homeTown(p) : G.town(p.town); l = G.S.trips || [];
    if (!t) for (i = 0; i < l.length; i++) if (l[i].inn && l[i].crew.indexOf(p.id) >= 0) t = l[i];
    f = !t && G.fightIn && G.fightIn(home); h = { S: G.S, at: K.clock.now, ink: t ? bandOf(home, G.town(t.word && t.word.k === 'guard' ? home.id : t.to || t.foe || home.id), t.word && /^(guard|meet)$/.test(t.word.k)) : f ? bandOf(home, G.town(f.home), true) : bandOf(home, null, false) };
    if (mine.size > 90) mine.clear(); mine.set(p.id, h); return h.ink;
  }
  function row(x, y, w, c) { K.ctx().fillStyle = G.PAL[c]; K.dot(x, y, w, 1); }
  /* Twice around the arm, and the ends hang down a little. */
  function knot(x, y, w, c, tail) { row(x, y, w, c[0]); row(x, y + 1, w, c[1]); row(x, y + 2, w, c[2]); if (tail) { row(tail < 0 ? x - 1 : x + w, y + 2, 1, c[1]); row(tail < 0 ? x - 1 : x + w, y + 3, 1, c[1]); } }
  V.more.armed = function (r, pose, dir, frame, x, y, load) {
    var p = r.p, c = side(p), top = y - (pose === 4 ? 6 : 8), g, img; x = Math.round(x); if (pose === 5) return;
    if (dir < 2) { knot(x - 8, top, 3, c, -1); knot(x + 5, top, 3, c, 1); } else knot(dir === 2 ? x - 3 : x - 1, top, 4, c, dir === 2 ? 1 : -1);
    if (dir === 1 && (load || p.tool === p.armed.w || p.armed.w === 'stick')) { K.put(K.mirror(K.held(p.armed.w)), x - 12, y - 21); return; }          // from behind one sees it over the shoulder
    if (p.armed.w === 'stick' && !p.tool && !load) { g = G._.handSpot && G._.handSpot(p, { dir: dir, pose: pose === 1 ? 'walk' : 'stand', frame: frame, stage: r.stage }) || { x: 17, y: 15 }; img = K.held('stick'); K.put(dir === 2 ? K.mirror(img) : img, x - 12 + g.x + (dir === 2 ? -10 : -1), y - 22 + g.y - 9); }
  };
  G.on('loaded', function () { inks = {}; mine.clear(); });
})();
