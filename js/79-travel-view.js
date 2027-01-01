/* Garden of Two — journeys through the air and on engines, in the picture: an airplane over the land with its shadow below, beside its meadow while people wait or visit, and on the map of the planet; the car and the
   train of those who drive. js/48-travel.js knows who goes with what, js/77-boats-view.js draws everybody on the water and asks here for whoever flies. Nothing in here changes the world. */
(function () {
  'use strict';
  var V = G.view, K = V && V.kit, R = G._.travel; if (!K || !R || !V.boats || !V.more || !G._.buildArt) return;                  // no display here
  var T = K.T, P = G.P, clock = K.clock, kept = new Map(), high = [], UP = 62, ROOM = 15;          // UP: pixels above the land, ROOM: tiles it takes to get there
  function keep(key, make) { var c = kept.get(key); if (c !== undefined) return c; if (kept.size > 120) kept.clear(); try { c = make() || null; } catch (e) { c = null; if (V.oops) V.oops(e); } kept.set(key, c); return c; }
  function smooth(u) { u = u < 0 ? 0 : u > 1 ? 1 : u; return u * u * (3 - 2 * u); }
  function art(k, f, state, right) { var n = K.sky.dark > 0.5, s = K.season(); return keep([k, f, state, right, n, s].join(), function () { var c = G._.buildArt(k, { frame: f, season: s, night: n, state: state, v: 0.5, paint: k === 'car' && G._.carPaint ? G._.carPaint({ id: 7, k: 'car', v: 0.5 }) : undefined }); return right ? K.mirror(c) : c; }); }
  function shadow(key, img) { return keep('s' + key, function () { var c = document.createElement('canvas'), g, y; c.width = img.width; c.height = Math.ceil(img.height / 2.5); g = c.getContext('2d'); for (y = 0; y < c.height; y++) g.drawImage(img, 0, Math.min(img.height - 1, Math.floor(y * 2.5)), img.width, 1, 0, y, img.width, 1); g.globalCompositeOperation = 'source-in'; g.fillStyle = 'rgba(22,18,56,0.24)'; g.fillRect(0, 0, c.width, c.height); return c; }); }
  /* How high it is: it climbs over the first tiles of its way and comes down over the last. */
  function height(t) { var l = t.legs[t.leg], p = l && l.pts, n = p && p.length; return !p || t.held ? 0 : UP * smooth(P.dist(t.x, t.y, p[0], p[1]) / ROOM) * smooth(P.dist(t.x, t.y, p[n - 2], p[n - 1]) / ROOM); }

  /* js/70-view.js draws what moves from the back to the front. The shadow lies among all that, the airplane is over everything. */
  var voyage = V.boats.voyage; V.boats.voyage = function (q) {
    var t = q.trip, up, f, right, img; if (!R.aloft(t)) return voyage(q); up = height(t); right = t.face > 0; f = K.calm() || t.held || !clock.n ? 0 : Math.floor(K.beat(60)) & 3;
    if (t.held) { img = art('airplane', 0, 0, right); if (img) K.put(img, Math.round(q.x - img.width / 2), Math.round(q.y - img.height + 4)); return true; } img = art('airplane', f, 1, right); if (!img) return true;
    K.put(shadow('a' + right, img), Math.round(q.x - img.width / 2 + up * 0.2), Math.round(q.y - img.height / 2.5 + 4)); high.push(img, Math.round(q.x - img.width / 2), Math.round(q.y - img.height + 2 - up + (K.calm() || up < 9 ? 0 : Math.sin(clock.life / 640 + t.id) * 2))); return true;
  };
  V.aloft = function () { for (var i = 0; i < high.length; i += 3) K.put(high[i], high[i + 1], high[i + 2]); high.length = 0; };
  /* One sees the car, and not four people who run after each other at forty miles an hour. */
  var person = V.herds && V.herds.person; if (person) V.herds.person = function (r) {
    var t = r.p.at && G.trip(r.p.at), k, img, f; if (!t || !t.ride || t.camp || (t.st !== 'out' && t.st !== 'back')) return person(r); if (t.crew[0] !== r.p.id) return true;
    k = t.ride === 'car' ? 'car' : 'steam_train'; f = K.calm() || !clock.n ? 0 : Math.floor(K.beat(90)) & 3; img = art(k, f, 1, t.face > 0); if (!img) return person(r); K.put(K.shade(Math.round(img.width * 0.42), 4), Math.round(r.x - img.width * 0.42), Math.round(r.y - 4)); K.put(img, Math.round(r.x - img.width / 2), Math.round(r.y - img.height + 2)); return true;
  };

  /* ---- on the map of the planet and on cards ---- */
  var rider = G._.riderPic, wheel = G._.wheelPic; G._.riderPic = function (id, now) { var t = G.trip(id), k; if (!t || t.why === 'war') return rider ? rider(id, now) : null; k = t.sea ? t.k : t.ride === 'train' ? 'steam_train' : t.ride; return k && G.art.icons[k] ? G.icon(k) : rider ? rider(id, now) : null; };
  G._.wheelPic = function (t, now, still) { return t.ride === 'car' ? art('car', 0, 1, false) : t.ride === 'train' ? art('steam_train', 0, 0, false) : wheel ? wheel(t, now, still) : null; };
  G.on('loaded', function () { kept.clear(); high.length = 0; });
})();
