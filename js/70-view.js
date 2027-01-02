/* Garden of Two — the display: camera, land, light, weather, everything that stands or moves, and the pointer.
   It only reads the world (G.S) and never changes it. Everything is placed from one whole-pixel corner, an art pixel is always a whole
   number of screen pixels (but for the blink of a zoom), and nothing is ever smoothed, so nothing shimmers.

   Painted in this order: land, water glints, flat things, then everything that stands, by its feet, each with its shadow; fliers;
   cloud shadows; mist; weather; the light layer; glowing specks; and last bubbles, markers and names.

   Units: tiles for the world, art pixels (16 to a tile) for pictures, device pixels for the canvas. */
(function () {
  var V = G.view = {};
  var T = 16;                                       // art pixels in a tile
  var ZOOMS = [1, 2, 3, 4, 5];                      // CSS pixels per art pixel
  var VOID = '#12262c';                             // the colour of the mist, and of what lies beyond the land
  var TALL = 120;                                   // no picture is taller than this, in art pixels
  var WALKED_ON = { field: 1, leaf_bed: 1, story_circle: 1, bridge: 1, water_channel: 1 };
  var OPEN_BEDS = { leaf_bed: 1, lean_to: 1 };      // people asleep in these stay in plain sight
  var dice = G.seeded(9041);                        // for looks only; the world's own randomness is never touched

  var cv = null, cx = null;                         // the canvas
  var W = 1, H = 1, dpr = 1;                        // its size in device pixels, and how many of those make a CSS pixel
  var Z = 3, left = 0, top = 0;                     // device pixels per art pixel; the view's corner in device pixels from the land's corner
  var see = { x0: 0, y0: 0, x1: 1, y1: 1 };         // the same view in art pixels
  var world = null, M = null;                       // the G.S everything below was built for, and its map
  var calm = false;                                 // this person asked their computer for less motion
  var clock = { now: 0, dt: 16, life: 0, pace: 1, frame: 0 }; // life runs only while the world does
  var sky = { t: 0, season: 0, dark: 0, wet: 0, snow: 0, gray: 0 };

  function paper(w, h) { var c = document.createElement('canvas'); c.width = Math.max(1, w); c.height = Math.max(1, h); return c; }
  function mod(a, n) { return ((a % n) + n) % n; }
  function smooth(k) { k = k < 0 ? 0 : k > 1 ? 1 : k; return k * k * (3 - 2 * k); }
  function speed() { return G.game && G.game.speed !== undefined ? G.game.speed : 1; }
  function hex(letters) { return letters.split('').map(function (c) { return G.PAL[c]; }); }

  /* A picture with its top left corner at art pixel x, y, on whole device pixels. */
  function put(img, x, y) {
    if (img.film) img = G._.nowOf(img, clock.life);                          // an item that moves: js/60-art.js
    cx.drawImage(img, Math.round(x * Z) - left, Math.round(y * Z) - top, Math.round(img.width * Z), Math.round(img.height * Z));
  }
  /* A block of art pixels in the current fill colour. */
  function dot(x, y, w, h) { cx.fillRect(Math.round(x * Z) - left, Math.round(y * Z) - top, Math.ceil(w * Z), Math.ceil(h * Z)); }

  /* ================================================ the camera ================================================ */

  var cam = V.cam = { x: 48, y: 36, zoom: 3 };      // the tile in the middle of the view, and CSS pixels per art pixel
  var margin = { left: 0, top: 0, right: 0, bottom: 0 };        // CSS pixels at each side covered by panels
  var sizes = [3];                                  // the values Z may rest at, small to large
  var chosen = false;                               // the person has picked a zoom, so a new window size leaves it alone
  var trip = { on: false, t: 0, ms: 1, x0: 0, y0: 0, x1: 0, y1: 0 };
  var zooming = { on: false, t: 0, ms: 1, z0: 3, z1: 3, fixed: false, sx: 0, sy: 0, wx: 0, wy: 0 };
  var glide = { on: false, x: 0, y: 0 };            // where the keys, or the end of a drag, are taking the view
  var chased = null;                                // id of the person the view follows

  function middleX() { return W / 2 + (margin.left - margin.right) * dpr / 2; }
  function middleY() { return H / 2 + (margin.top - margin.bottom) * dpr / 2; }

  function listSizes() {
    sizes = [];
    ZOOMS.forEach(function (z) { var s = Math.max(1, Math.round(z * dpr)); if (sizes.indexOf(s) < 0) sizes.push(s); });
  }
  function nearestSize(z) { return sizes.reduce(function (a, b) { return Math.abs(b - z) < Math.abs(a - z) ? b : a; }); }
  /* What suits this window: small ones show people at 2x, desktops at 3x, very large screens at 4x and 5x. */
  function usualSize() {
    var side = Math.sqrt(W * H) / dpr;
    return nearestSize((side < 720 ? 2 : side < 1550 ? 3 : side < 2200 ? 4 : 5) * dpr);
  }

  /* Everything near the village is placed from the corner of its own land. Where that corner lies on the planet: */
  function originX() { return (M && M.cx || 0) * G.P.CW; }
  function originY() { return (M && M.cy || 0) * G.P.CH; }
  /* East and west go on for ever: after a year's walk the view is home again. North and south end at the poles. */
  function aim() {
    var round = G.P.W, l, t, lo = (G.P.TOP - originY()) * T * Z - margin.top * dpr, hi = (G.P.TOP + G.P.H - originY()) * T * Z - H + margin.bottom * dpr;
    if (!pinch.on && !hand.down) { if (cam.x > round / 2) { cam.x -= round; glide.x -= round; trip.x0 -= round; trip.x1 -= round; } else if (cam.x < -round / 2) { cam.x += round; glide.x += round; trip.x0 += round; trip.x1 += round; } }
    l = cam.x * T * Z - middleX(); t = G.clamp(cam.y * T * Z - middleY(), lo, hi);
    cam.x = (l + middleX()) / (T * Z); cam.y = (t + middleY()) / (T * Z); cam.zoom = Z / dpr;
    left = Math.round(l); top = Math.round(t); look();
  }
  function look() { see.x0 = left / Z; see.y0 = top / Z; see.x1 = (left + W) / Z; see.y1 = (top + H) / Z; }

  function startZoom(z, ms, sx, sy) {
    zooming.on = true; zooming.t = 0; zooming.ms = calm ? 1 : ms; zooming.z0 = Z; zooming.z1 = z;
    zooming.fixed = sx !== undefined && chased === null;
    if (zooming.fixed) {                             // the point under the pointer stays under the pointer
      zooming.sx = sx; zooming.sy = sy;
      zooming.wx = (sx + left) / (T * Z); zooming.wy = (sy + top) / (T * Z);
    }
  }
  function zoomStep(steps, sx, sy) {
    var from = nearestSize(zooming.on ? zooming.z1 : Z), i = sizes.indexOf(from) + steps;
    if (i < 0 && G.far) { leave(); return; }          // out to the map, and on into space: js/72-far.js
    i = G.clamp(i, 0, sizes.length - 1);
    chosen = true;
    if (sizes[i] !== Z || zooming.on) { trip.on = glide.on = false; startZoom(sizes[i], 220, sx, sy); }
  }

  function leave() {
    var c = paper(W, H); c.getContext('2d').drawImage(cv, 0, 0);
    chased = null; trip.on = glide.on = zooming.on = false; hand.down = false; fingers.clear(); over = null; pinch.on = false;
    G.far.open(G.P.wrap(cam.x + originX()), cam.y + originY(), c);
  }
  /* The far view hands over again: x, y on the planet. o.home: on to the village, at the usual size. */
  V.arrive = function (x, y, o) {
    cam.x = G.P.dx(G.P.wrap(originX()), x); cam.y = y - originY(); Z = sizes[0]; chosen = true; zooming.on = trip.on = glide.on = false; aim(); landed = clock.now; changeTown();
    if (o && o.home) { chosen = false; startZoom(usualSize(), 650); zooming.fixed = false; }
  };
  var landed = -9999;
  function moveCamera(dt) {
    var k, r;
    if (trip.on) {
      trip.t += dt; k = smooth(trip.t / trip.ms);
      cam.x = trip.x0 + (trip.x1 - trip.x0) * k; cam.y = trip.y0 + (trip.y1 - trip.y0) * k;
      if (trip.t >= trip.ms) trip.on = false;
    } else if (rover !== null && !hand.down && G.trip) {
      r = G.trip(rover); if (!r || (r.st === 'stay' && r.to) || r.inn) { k = r && r.crew[0]; rover = null; if (k) V.follow(k); }
      else { k = 1 - Math.exp(-dt / (speed() > 3 ? 420 : 240)); cam.x += (G.P.dx(G.P.wrap(originX()), r.x) - cam.x) * k; cam.y += (r.y - originY() - 0.5 - cam.y) * k; }
    } else if (chased !== null && !hand.down) {
      r = folkBy.get(chased);
      if (!r) chased = null;
      else {                                         // the faster the world runs, the lazier the camera, or it would whip about
        k = 1 - Math.exp(-dt / (speed() > 10 ? 700 : speed() > 3 ? 380 : 170));
        cam.x += (r.x / T - cam.x) * k; cam.y += (r.y / T - 0.5 - cam.y) * k;
      }
    } else if (glide.on) {
      k = 1 - Math.exp(-dt / 95);
      cam.x += (glide.x - cam.x) * k; cam.y += (glide.y - cam.y) * k;
      if (Math.abs(glide.x - cam.x) + Math.abs(glide.y - cam.y) < 0.01) glide.on = false;
    }
    if (zooming.on) {
      zooming.t += dt; k = Math.min(1, zooming.t / zooming.ms);
      Z = k === 1 ? zooming.z1 : zooming.z0 * Math.pow(zooming.z1 / zooming.z0, smooth(k));
      if (zooming.fixed) { cam.x = zooming.wx - (zooming.sx - middleX()) / (T * Z); cam.y = zooming.wy - (zooming.sy - middleY()) / (T * Z); }
      if (k === 1) zooming.on = false;
    }
    aim();
  }

  /* ================================================ the land and the mist ================================================ */

  /* One canvas per season, at one pixel per art pixel, painted in pieces: what is in view at once, the rest in idle moments. */
  var PW = 8, PH = 4, cols = 0, rows = 0;            // size of a piece in tiles, and how many make up the land
  var lands = [null, null, null, null], mist = null, ghost = null;
  var shown = 0, coming = -1, turn = { t: 0, ms: 1 };             // the season on the page, and the one fading in over it
  var was = { seen: null, wear: null, t: null };    // how each tile looked when it was last painted
  var parted = { on: false, x0: 0, y0: 0, x1: 0, y1: 0 };        // tiles where the mist has just parted
  var wisps = [];                                   // old mist fading away: {on, t, x, y, w, h} in tiles

  function newSheet() {
    var c = G._.quilt(M.w * T, M.h * T);                // looks like a canvas, but only the parts exist that something is on: js/69-sheets.js
    return { cv: c, cx: c, done: new Uint8Array(cols * rows), left: cols * rows, stale: [], flag: new Uint8Array(M.w * M.h) };
  }
  function wearKind(v) { return v === 255 ? 3 : v === 254 ? 2 : v >= 90 ? 1 : 0; }

  function paintLand(ctx, season, x0, y0, x1, y1) {
    if (G.ground && G.ground.paint) G.ground.paint(ctx, season, x0, y0, x1, y1); else plainLand(ctx, season, x0, y0, x1, y1);
  }
  function paintMist(ctx, x0, y0, x1, y1) {
    if (G.ground && G.ground.fog) { G.ground.fog(ctx, x0, y0, x1, y1); return; }
    ctx.clearRect(x0 * T, y0 * T, (x1 - x0) * T, (y1 - y0) * T); ctx.fillStyle = VOID;
    for (var y = y0; y < y1; y++) for (var x = x0; x < x1; x++) if (!M.seen[y * M.w + x]) ctx.fillRect(x * T, y * T, T, T);
  }
  /* Something plain to stand on until js/64-ground.js is there. */
  var PLAIN = ['GGM1', 'LLQ1', 'NNN1', 'QQQ1', 'ZZZ1', 'nnnn', 'mmmm', '3331', 'ggWg', 'GGM1', '1111', 'PPP1', 'hhhh'];
  function plainLand(ctx, season, x0, y0, x1, y1) {
    var x, y, k, n;
    for (y = y0; y < y1; y++) for (x = x0; x < x1; x++) {
      k = M.t[y * M.w + x]; n = wearKind(M.wear[y * M.w + x]);
      ctx.fillStyle = G.PAL[n ? ['', 'd', '2', '5'][n] : PLAIN[k][season]]; ctx.fillRect(x * T, y * T, T, T);
      ctx.fillStyle = G.PAL[n ? 'c' : season === 3 ? '1' : 'g']; ctx.fillRect(x * T + Math.floor(G.hash(x, y, 1) * 14), y * T + Math.floor(G.hash(x, y, 2) * 14), 2, 1);
    }
  }

  function paintPiece(sheet, season, i) {
    var x = i % cols * PW, y = Math.floor(i / cols) * PH, x1 = Math.min(M.w, x + PW), y1 = Math.min(M.h, y + PH);
    if (season < 0) paintMist(sheet.cx, x, y, x1, y1); else paintLand(sheet.cx, season, x, y, x1, y1);
    sheet.done[i] = 1; sheet.left--;
  }
  /* The missing piece nearest to the middle of the view, among the pieces x0..x1, y0..y1, or -1. */
  function nearest(sheet, x0, y0, x1, y1) {
    var u = (see.x0 + see.x1) / 2 / T / PW - 0.5, v = (see.y0 + see.y1) / 2 / T / PH - 0.5, x, y, d, best = -1, least = 1e9;              // 0 missing, 1 painted, 2 painted but no longer right
    for (y = y0; y <= y1; y++) for (x = x0; x <= x1; x++) if (sheet.done[y * cols + x] !== 1) { d = (x - u) * (x - u) * 4 + (y - v) * (y - v) + (sheet.done[y * cols + x] ? 1e6 : 0); if (d < least) { least = d; best = y * cols + x; } }
    return best;
  }
  /* Paint what is missing in view, until the time is up. False when something is still missing then: the caller shows a stand-in under it. */
  function fillView(sheet, season, end) {
    if (!sheet.left) return true;
    var x0 = G.clamp(Math.floor(see.x0 / T / PW), 0, cols - 1), x1 = G.clamp(Math.floor(see.x1 / T / PW), 0, cols - 1);
    var y0 = G.clamp(Math.floor(see.y0 / T / PH), 0, rows - 1), y1 = G.clamp(Math.floor(see.y1 / T / PH), 0, rows - 1), i;
    if (season >= 0 && G.ground && G.ground.ready && (i = nearest(sheet, x0, y0, x1, y1)) >= 0 && !G.ground.ready(M, end || Infinity)) return sheet.done[i] === 2;
    while ((i = nearest(sheet, x0, y0, x1, y1)) >= 0) { if (end && performance.now() > end) return sheet.done[i] === 2; paintPiece(sheet, season, i); }
    return true;
  }
  /* Work through what is not painted yet until the time is up. Returns true when the sheet is complete. */
  function finish(sheet, season, end) {
    var i, n = M.w;
    while (sheet.stale.length) {
      i = sheet.stale.pop(); sheet.flag[i] = 0;
      paintLand(sheet.cx, season, Math.max(0, i % n - 1), Math.max(0, Math.floor(i / n) - 1), Math.min(n, i % n + 2), Math.min(M.h, Math.floor(i / n) + 2));
      if (performance.now() > end) return false;
    }
    if (sheet.left && season >= 0 && G.ground && G.ground.ready && !G.ground.ready(M, end)) return false;
    while (sheet.left && (i = nearest(sheet, 0, 0, cols - 1, rows - 1)) >= 0) { paintPiece(sheet, season, i); if (performance.now() > end) return false; }
    return true;
  }
  /* What stands in for ground that is not painted yet: another season's picture of it if there is one, over a sketch with one dot a tile. */
  var stand0 = { of: null, season: -1, pic: null };
  function standIn(season) {
    if (stand0.of !== M || stand0.season !== season) { stand0.of = M; stand0.season = season; stand0.pic = sketch({ land: M }, season); }
    cx.drawImage(stand0.pic, -left, -top, Math.round(M.w * T * Z), Math.round(M.h * T * Z));
    for (var i = 1; i < 4; i++) if (lands[(season + i) % 4]) putSheet(lands[(season + i) % 4].cv, 0, 0, M.w, M.h);
  }
  /* Spare moments, a few milliseconds at a time: whatever may be looked at next is made ready, the likeliest first. */
  function idleWork(ms) {
    var end = performance.now() + ms, s = coming >= 0 ? coming : shown, next = (s + 1) % 4;
    if (!picturesAhead(end)) return;
    if (!lands[s]) lands[s] = newSheet();
    if (!finish(lands[s], s, end) || !finish(mist, -1, end) || !deepRow() || !neighbors(end) || !otherTowns(end)) return;
    if (!lands[next]) { if (coming >= 0) return; lands[next] = newSheet(); }
    if (finish(lands[next], next, end) && (!V.air || !V.air.ahead || V.air.ahead(end))) rehearse(next, end);
  }

  /* Whatever stands here and has no picture yet gets one, so that nothing has to be drawn all at once when one arrives. */
  function picturesAhead(end) {
    var n, l, i; for (n = 0; n < 3; n++) for (l = [works, stand, lie][n], i = 0; i < l.length; i++) if (!l[i].img) { if (l[i].type === 'build') lookBuild(l[i]); else lookNode(l[i]); if (performance.now() > end) return false; }
    return true;
  }

  /* ---- the last few towns ----
     What was painted of a town stays when the view goes to another one, and around the camps of the others the ground is painted ahead of time: so nobody
     waits for a map on the way back and forth. was: how the tiles looked when they were painted. */
  var homes = new Map(), KEPT = 7;
  function putAway() {                               // the town that is left keeps the season it was last seen in
    var h; if (!M || !mist) return;
    if (parted.on) outdate(mist, parted.x0 - 3, parted.y0 - 3, parted.x1 + 3, parted.y1 + 3);
    h = { lands: [null, null, null, null], mist: mist, was: { seen: was.seen, wear: was.wear, t: was.t }, used: ++wildClock, pics: new Map(things), all: true }; h.lands[shown] = lands[shown]; homes.set(M, h); tidyHomes();
  }
  function outdate(sheet, x0, y0, x1, y1) {          // tiles
    for (var y = Math.max(0, Math.floor(y0 / PH)); y <= Math.min(rows - 1, Math.floor(y1 / PH)); y++) for (var x = Math.max(0, Math.floor(x0 / PW)); x <= Math.min(cols - 1, Math.floor(x1 / PW)); x++) if (sheet.done[y * cols + x] === 1) { sheet.done[y * cols + x] = 2; sheet.left++; }
  }
  function tidyHomes() { var old; while (homes.size > KEPT) { old = null; homes.forEach(function (q, m) { if (!old || q.used < homes.get(old).used) old = m; }); homes.delete(old); } }
  function newHome(m) { var h = { lands: [null, null, null, null], mist: newSheet(), was: { seen: Uint8Array.from(m.seen), t: Uint8Array.from(m.t), wear: Uint8Array.from(m.wear, wearKind) }, used: ++wildClock }; homes.set(m, h); tidyHomes(); return h; }
  /* Back again: what has changed in the meantime is painted anew, the rest is as it was. */
  function takeOut(h) {
    var n = M.w, i, s, x, y;
    lands = h.lands; mist = h.mist; homes.delete(M);
    for (i = 0; i < M.t.length; i++) {
      x = i % n; y = (i / n) | 0;
      if (wearKind(M.wear[i]) !== h.was.wear[i] || M.t[i] !== h.was.t[i]) for (s = 0; s < 4; s++) if (lands[s]) outdate(lands[s], x - 1, y - 1, x + 1, y + 1);
      if (M.seen[i] !== h.was.seen[i]) outdate(mist, x - 3, y - 3, x + 3, y + 3);
    }
  }
  function painter() { return brush || (brush = G._.makeGround()); }
  function placeOf(m) { return { x: G.P.wrap((m.cx || 0) * G.P.CW), y: (m.cy || 0) * G.P.CH }; }
  /* The ground around a place in another town's land, as far as it is seen from the smallest size: true when it is there. */
  function paintAhead(m, x, y, end) {
    var h = homes.get(m) || newHome(m), o = placeOf(m), s = G.lookSeason ? G.lookSeason(Math.max(0, G.S.tick - 1), G.P.wrap(o.x + x), o.y + y) : shown, w = Math.min(50, W / T / sizes[0] / 2 + 1), v = Math.min(32, H / T / sizes[0] / 2 + 1), a, b, c, d, i, p = painter(), n;
    if (m.w !== M.w || m.h !== M.h || !p.ready) return true;
    h.used = ++wildClock; if (!h.lands[s]) { h.lands = [null, null, null, null]; h.lands[s] = newSheet(); }
    if (!p.ready(m, end)) return false;
    for (b = Math.max(0, Math.floor((y - v) / PH)); b <= Math.min(rows - 1, Math.floor((y + v) / PH)); b++) for (a = Math.max(0, Math.floor((x - w) / PW)); a <= Math.min(cols - 1, Math.floor((x + w) / PW)); a++) {
      i = b * cols + a; c = Math.min(m.w, a * PW + PW); d = Math.min(m.h, b * PH + PH);
      for (n = 0; n < 2; n++) if (!(n ? h.mist : h.lands[s]).done[i]) { if (performance.now() > end) return false; if (n) p.fog(h.mist.cx, a * PW, b * PH, c, d, m); else p.paint(h.lands[s].cx, s, a * PW, b * PH, c, d, m); n ? (h.mist.done[i] = 1, h.mist.left--) : (h.lands[s].done[i] = 1, h.lands[s].left--); }
    }
    return true;
  }
  /* Its houses and what grows near its camp, too: their pictures are drawn before anybody comes to look. */
  function thingsAhead(t, end) {
    var h = homes.get(t.map), M0 = M, shown0 = shown, o, c, s; if (!h || h.all) return true;
    if (!h.pics) { c = t.camp || t.map.camp; h.pics = new Map(); h.next = 0; h.list = G.S.builds.filter(function (b) { return b.town === t.id; }).concat((t.nodes || []).filter(function (n) { return Math.abs(n.x - c.x) < 24 && Math.abs(n.y - c.y) < 16; })); }
    for (s = 0; s < 3 && !h.lands[s]; s++);
    G.enterTown(t); M = t.map; shown = s;
    try { while (h.next < h.list.length && performance.now() < end) { o = h.list[h.next++]; if (!h.pics.has(o.id)) h.pics.set(o.id, o.w && o.h && !o.have ? newBuild(o) : newNode(o)); } } finally { M = M0; shown = shown0; G.enterTown(G.town(G.focus)); }
    if (h.next < h.list.length) return false;
    h.all = true; h.list = null; return true;
  }
  function otherTowns(end) {
    var l = G.S.towns, i, t; if (!l || l.length < 2 || speed() > 10 || (G.game && (G.game.trip || G.game.flow > 1))) return true;
    for (i = 0; i < l.length && i < KEPT; i++) { t = l[i]; if (t.map && t.map !== M && t.map.t && t.map.wear && (homes.size < KEPT || homes.has(t.map)) && !paintAhead(t.map, (t.camp || t.map.camp).x, (t.camp || t.map.camp).y, end)) return false; }
    for (i = 0; i < l.length && i < KEPT; i++) if (l[i].map !== M && homes.has(l[i].map) && !thingsAhead(l[i], end)) return false;
    return true;
  }
  /* The wild country next to this land, if anybody has been there. */
  function neighbors(end) {
    var x, y, cy, w; if (!G.P) return true;
    for (y = -1; y <= 1; y++) for (x = -1; x <= 1; x++) if (x || y) {
      cy = (M.cy || 0) + y; if (cy < -G.P.ROW || cy >= G.P.NY - G.P.ROW || !G.P.trodden((M.cx || 0) + x, cy)) continue;
      w = wildLand((M.cx || 0) + x, cy, end); if (!w.whole || performance.now() > end) return false; if (painter().ready && !brush.ready(w.land, end)) return false;
    }
    return true;
  }
  /* For the far view, before it hands over: is everything painted that will be in sight when life takes over at this place of the planet? Goes on with it until the time is up. */
  V.soon = function (x, y, end) {
    if (!world || world !== G.S || !M) return true;
    var q = G.P.land(x, y), t = G.P.townAt(q.cx, q.cy), o, was0, r; if (!t || !t.map) return true;
    o = G.P.originOf(t.id); x = G.P.dx(G.P.wrap(o.x), x); y -= o.y; if (t.map !== M) return paintAhead(t.map, x, y, end);
    was0 = { x0: see.x0, y0: see.y0, x1: see.x1, y1: see.y1 }; r = sizes[0]; see.x0 = x * T - W / r / 2; see.x1 = x * T + W / r / 2; see.y0 = y * T - H / r / 2; see.y1 = y * T + H / r / 2;
    if (!lands[shown]) lands[shown] = newSheet();
    r = fillView(lands[shown], shown, end) && fillView(mist, -1, end) && picturesAhead(end); see.x0 = was0.x0; see.y0 = was0.y0; see.x1 = was0.x1; see.y1 = was0.y1;
    return r;
  };

  function onGround(d) {
    if (!world || G.S !== world || !M || G.S.map !== M) return;
    var i = d.y * M.w + d.x, s, sheet;
    if (M.seen[i] !== was.seen[i]) {
      was.seen[i] = M.seen[i];
      if (!parted.on) { parted.on = true; parted.x0 = parted.x1 = d.x; parted.y0 = parted.y1 = d.y; }
      parted.x0 = Math.min(parted.x0, d.x); parted.x1 = Math.max(parted.x1, d.x); parted.y0 = Math.min(parted.y0, d.y); parted.y1 = Math.max(parted.y1, d.y);
      if (wearKind(M.wear[i]) === was.wear[i] && M.t[i] === was.t[i]) return;
    }
    was.wear[i] = wearKind(M.wear[i]); was.t[i] = M.t[i];
    for (s = 0; s < 4; s++) { sheet = lands[s]; if (sheet && !sheet.flag[i]) { sheet.flag[i] = 1; sheet.stale.push(i); } }
  }
  /* The mist parts softly: what was there is kept aside for half a second and fades over the cleared land. */
  function partMist() {
    var x0 = Math.max(0, parted.x0 - 2), y0 = Math.max(0, parted.y0 - 2), x1 = Math.min(M.w, parted.x1 + 3), y1 = Math.min(M.h, parted.y1 + 3), i, w = null;
    parted.on = false;
    for (i = 0; i < wisps.length; i++) if (!wisps[i].on) w = wisps[i];
    if (w && speed() < 10) {
      ghost.cx.take(mist.cx, x0 * T, y0 * T, (x1 - x0) * T, (y1 - y0) * T);
      w.on = true; w.t = 0; w.x = x0; w.y = y0; w.w = x1 - x0; w.h = y1 - y0;
    }
    paintMist(mist.cx, x0, y0, x1, y1);
    things.forEach(hideInMist);
  }

  /* The part of a full-size sheet that is in view, between the given tiles. */
  function putSheet(img, x0, y0, x1, y1) {
    var ax = Math.max(x0 * T, Math.floor(see.x0)), ay = Math.max(y0 * T, Math.floor(see.y0)), bx = Math.min(x1 * T, Math.ceil(see.x1)), by = Math.min(y1 * T, Math.ceil(see.y1)), dx, dy;
    if (bx <= ax || by <= ay) return;
    if (img.show) { img.show(cx, ax, ay, bx, by, Z, left, top); return; }
    dx = Math.round(ax * Z) - left; dy = Math.round(ay * Z) - top;
    cx.drawImage(img, ax, ay, bx - ax, by - ay, dx, dy, Math.round(bx * Z) - left - dx, Math.round(by * Z) - top - dy);
  }
  function drawLand(dt) {
    var s = sky.season;
    if (coming < 0 && s !== shown) {                 // a new season fades in as soon as it is painted where we look
      if (!lands[s]) lands[s] = newSheet();
      coming = s; turn.t = 0; turn.ms = speed() > 10 ? 700 : speed() > 3 ? 1300 : 2600;
    }
    var end = performance.now() + (speed() > 10 ? 4 : 5), ok;
    if (coming >= 0 && (fillView(lands[coming], coming, end) || turn.t > 0)) { turn.t += dt; if (turn.t >= turn.ms) { shown = coming; coming = -1; } }
    if (!lands[shown]) lands[shown] = newSheet();
    ok = fillView(lands[shown], shown, performance.now() + 9); if (!ok) standIn(shown);
    if (lands[shown].stale.length) finish(lands[shown], shown, performance.now() + 2);
    putSheet(lands[shown].cv, 0, 0, M.w, M.h);
    if (coming >= 0) { cx.globalAlpha = Math.ceil(turn.t / turn.ms * 8) / 8; putSheet(lands[coming].cv, 0, 0, M.w, M.h); cx.globalAlpha = 1; }
    if (G.ground && G.ground.shimmer) {
      cx.setTransform(Z, 0, 0, Z, -left, -top);
      G.ground.shimmer(cx, clock.now, Math.max(0, Math.floor(see.x0 / T)), Math.max(0, Math.floor(see.y0 / T)), Math.min(M.w, Math.ceil(see.x1 / T)), Math.min(M.h, Math.ceil(see.y1 / T)));
      cx.setTransform(1, 0, 0, 1, 0, 0); cx.globalAlpha = 1;
    }
  }
  function drawMist(dt) {
    var i, w;
    if (parted.on) partMist();
    if (!fillView(mist, -1, performance.now() + 7)) { cx.fillStyle = VOID; for (i = 0; i < M.seen.length; i++) if (!M.seen[i] && !mist.done[Math.floor(Math.floor(i / M.w) / PH) * cols + Math.floor(i % M.w / PW)]) dot(i % M.w * T, Math.floor(i / M.w) * T, T, T); }       // nobody sees what is not known, not even for a moment
    putSheet(mist.cv, 0, 0, M.w, M.h);
    for (i = 0; i < wisps.length; i++) {
      w = wisps[i]; if (!w.on) continue;
      w.t += dt; if (w.t > 500) { w.on = false; continue; }
      cx.globalAlpha = 1 - Math.floor(w.t / 100) / 5; putSheet(ghost.cv, w.x, w.y, w.x + w.w, w.y + w.h);
    }
    cx.globalAlpha = 1;
  }

  /* ================================================ the country around ================================================
     The village's own land is painted and kept above. Everything past its edges is wild land from the planet: painted when it comes into
     view, a little per frame, and forgotten again when many others have been looked at since. */

  var wilds = new Map(), around = [], brush = null, wildClock = 0;
  function wildLand(cx0, cy0, end) {
    var P = G.P, cx1 = ((cx0 % P.NX) + P.NX) % P.NX, key = cx1 + ',' + cy0, w = wilds.get(key), land = P.trodden(cx1, cy0) ? P.look(cx1, cy0, end) : null, old;
    if (!w || (land && w.land !== land)) {
      w = { land: land || { cx: cx1, cy: cy0, x: cx1 * P.CW, y: cy0 * P.CH, w: P.CW, h: P.CH, name: key, wild: true }, lands: [null, null, null, null], old: null, mist: null, stand: [], lie: [], used: 0, looked: false, any: 0, tiny: null, key: key, grown: [], next: 0, whole: false, cuts: land && land.cuts };
      wilds.set(key, w); if (wilds.size > 40) { old = null; wilds.forEach(function (q) { if (q !== w && (!old || q.used < old.used)) old = q; }); wilds.delete(old.key); }
    }
    w.used = ++wildClock; if (land && w.cuts !== land.cuts) recut(w, land);
    if (land && !w.whole) growWild(w, end);
    return w;
  }
  function growWild(w, end) {
    var l = w.land.nodes, n, e;
    while (w.next < l.length) {
      if ((w.next & 15) === 15 && end && performance.now() > end) return;
      n = l[w.next]; n.id = -1 - w.next++; if (G.wayAt && G.wayAt(w.land.x + n.x, w.land.y + n.y)) continue; e = newNode(n); e.season = shown;          // nothing stands in the middle of a pass
      w.grown.push(e);
    }
    w.grown.forEach(function (q) { (q.flat ? w.lie : w.stand).push(q); }); w.grown = []; w.stand.sort(byFoot); w.lie.sort(byFoot); w.whole = true; w.looked = false;
  }
  /* Which parts of a wild land somebody has seen: 0 nothing, 1 some, 2 all of it. In a sheet's list of pieces 1 is painted, 2 painted but no longer right, 3 nobody can see it. */
  function knowWild(w) {
    var l = w.land, s, i, n = 0, e, was0, x, y, j, rim;
    if (w.looked) return;
    w.looked = true; if (!l.t) { w.any = 0; return; }              // not worked out yet: it stays in the mist for a few pictures more
    was0 = l.seen ? l.seen.slice() : null; s = G.P.seenIn(l); rim = w.rim; w.rim = false;
    for (i = 0; i < s.length; i++) n += s[i];
    w.any = n === 0 ? 0 : n === s.length ? 2 : 1;
    [w.stand, w.lie].forEach(function (l) { for (i = 0; i < l.length; i++) { e = l[i].o; l[i].hid = !s[e.y * w.land.w + e.x]; } });
    if (was0) for (i = 0; i < s.length; i++) if (s[i] !== was0[i]) for (y = Math.max(0, Math.floor((Math.floor(i / l.w) - 3) / PH)); y <= Math.min(rows - 1, Math.floor((Math.floor(i / l.w) + 3) / PH)); y++) for (x = Math.max(0, Math.floor((i % l.w - 3) / PW)); x <= Math.min(cols - 1, Math.floor((i % l.w + 3) / PW)); x++) {
      j = y * cols + x; if (w.mist && w.mist.done[j] === 1) { w.mist.done[j] = 2; w.mist.left++; }
      w.lands.concat(w.old).forEach(function (q) { if (q && q.done[j] === 3) { q.done[j] = 0; q.left++; } });
    }
    if (rim && w.mist) for (j = 0; j < w.mist.done.length; j++) if (w.mist.done[j] === 1 && (j % cols === 0 || j % cols === cols - 1 || j < cols || j >= cols * (rows - 1))) { w.mist.done[j] = 2; w.mist.left++; }
  }
  G.on('trod', function (e) {                        // somebody has come to a place nobody knew: only there, and right next to it, does anything look different
    var a = e && e.name ? e.name.split(',') : null;
    wilds.forEach(function (w) { var d = a ? Math.abs(G.P.dx(w.land.x, a[0] * G.P.CW)) / G.P.CW : 0, v = a ? Math.abs(w.land.cy - a[1]) : 0; if (d <= 1 && v <= 1) { w.looked = false; if (d || v) w.rim = true; } });
  });
  /* A quick stand-in, one dot a tile, for what is not painted yet. */
  function sketch(w, season) {
    var c = paper(w.land.w, w.land.h), g = c.getContext('2d'), im = g.createImageData(w.land.w, w.land.h), i, k, q;
    for (i = 0; i < w.land.t.length; i++) { k = w.land.t[i]; q = G.rgb((PLAIN[k] || 'hhhh')[season]); im.data[i * 4] = q[0]; im.data[i * 4 + 1] = q[1]; im.data[i * 4 + 2] = q[2]; im.data[i * 4 + 3] = 255; }
    g.putImageData(im, 0, 0);
    return c;
  }
  /* Paints what of a sheet is in view and still missing, until the time is up. True when nothing is missing. */
  function fillWild(w, sheet, season, end) {
    var x0 = G.clamp(Math.floor(see.x0 / T / PW), 0, cols - 1), x1 = G.clamp(Math.floor(see.x1 / T / PW), 0, cols - 1), y0 = G.clamp(Math.floor(see.y0 / T / PH), 0, rows - 1), y1 = G.clamp(Math.floor(see.y1 / T / PH), 0, rows - 1), x, y, i, a, b, c, d;
    if (!sheet.left) return true;
    var some = false, all = true;                     // is anything to be done, and is there at least something everywhere?
    for (y = y0; y <= y1; y++) for (x = x0; x <= x1; x++) { d = sheet.done[y * cols + x]; if (d !== 1 && d !== 3) some = true; if (!d) all = false; }
    if (some && season >= 0 && brush.ready && !brush.ready(w.land, end)) return all;
    for (y = y0; some && y <= y1; y++) for (x = x0; x <= x1; x++) {
      i = y * cols + x; if (sheet.done[i] === 1 || sheet.done[i] === 3) continue;
      if (performance.now() > end) { for (all = true; i <= y1 * cols + x1; i++) if (!sheet.done[i] && i % cols >= x0 && i % cols <= x1) all = false; return all; }
      a = x * PW; b = y * PH; c = Math.min(M.w, a + PW); d = Math.min(M.h, b + PH); sheet.done[i] = 1; sheet.left--;
      if (season < 0) brush.fog(sheet.cx, a, b, c, d, w.land); else if (seenNear(w.land, a, b, c, d)) brush.paint(sheet.cx, season, a, b, c, d, w.land); else sheet.done[i] = 3;
    }
    return true;
  }
  /* Somebody is digging out there: only the squares around the new tiles are painted once more. */
  function recut(w, land) {
    w.cuts = land.cuts; (land.cut || []).forEach(function (q) { w.lands.forEach(function (s) { if (!s) return; for (var y = Math.max(0, Math.floor((q[1] - 9) / PH)); y <= Math.min(rows - 1, Math.floor((q[1] + 9) / PH)); y++) for (var x = Math.max(0, Math.floor((q[0] - 9) / PW)); x <= Math.min(cols - 1, Math.floor((q[0] + 9) / PW)); x++) if (s.done[y * cols + x] === 1) { s.done[y * cols + x] = 2; s.left++; } }); });
  }
  function seenNear(l, a, b, c, d) {                 // ground that nobody can see through the mist need not be painted
    for (var y = Math.max(0, b - 3); y < Math.min(l.h, d + 3); y++) for (var x = Math.max(0, a - 3); x < Math.min(l.w, c + 3); x++) if (l.seen[y * l.w + x]) return true;
    return false;
  }
  /* Runs fn with the view measured from the corner of another land, ox and oy tiles from the village's own. */
  function from(ox, oy, fn, a, b) {
    var l = left, t = top;
    left = l - Math.round(ox * T * Z); top = t - Math.round(oy * T * Z); look();
    fn(a, b);
    left = l; top = t; look();
  }
  /* The wild lands in view: [{w, ox, oy}], from the north down. */
  function listAround() {
    var end = performance.now() + (speed() > 10 ? 4 : 7), P = G.P, x0 = Math.floor(see.x0 / T / P.CW), x1 = Math.floor(see.x1 / T / P.CW), y0 = Math.floor(see.y0 / T / P.CH), y1 = Math.floor(see.y1 / T / P.CH), x, y, cy, w, t;
    around.length = 0;
    for (y = y0; y <= y1; y++) for (x = x0; x <= x1; x++) {
      if (x === 0 && y === 0) continue;
      cy = (M.cy || 0) + y; if (cy < -P.ROW || cy >= P.NY - P.ROW) continue;
      w = wildLand((M.cx || 0) + x, cy, end); knowWild(w); around.push({ w: w, ox: x * P.CW, oy: y * P.CH });
    }
  }
  function drawWildGround(dt) {
    var end = performance.now() + (speed() > 10 ? 4 : 7), i;
    painter();
    for (i = 0; i < around.length; i++) from(around[i].ox, around[i].oy, wildGround, around[i].w, end);
  }
  function wildGround(w, end) {
    var s = shown, sheet;
    if (!w.any) return;                              // nobody has been here: it stays the colour of the mist
    if (!w.lands[s]) { w.old = w.lands[0] || w.lands[1] || w.lands[2] || w.lands[3]; w.lands = [null, null, null, null]; w.lands[s] = newSheet(); w.tiny = sketch(w, s); }
    sheet = w.lands[s];
    if (!fillWild(w, sheet, s, end)) {                // until the new season is painted the old one stays
      cx.drawImage(w.tiny, -left, -top, Math.round(M.w * T * Z), Math.round(M.h * T * Z)); if (w.old) putSheet(w.old.cv, 0, 0, M.w, M.h);
    }
    putSheet(sheet.cv, 0, 0, M.w, M.h);
    if (G.ground && G.ground.stir) G.ground.stir(w.land);          // what moves on it: js/71-land-view.js
  }
  function drawWildThings(south) {
    for (var i = 0; i < around.length; i++) {
      if ((around[i].oy > 0) !== south) continue;
      var a = around[i], x0 = a.ox * T, y0 = a.oy * T, own = (V.stones && V.stones.length ? rovers.concat(V.stones).sort(function (p, q) { return p.foot - q.foot; }) : rovers).filter(function (r) { return r.x >= x0 && r.x < x0 + M.w * T && r.y >= y0 && r.y < y0 + M.h * T; });
      if (a.w.any || own.length) from(a.ox, a.oy, wildThings, a.w, own);
    }
  }
  function drawRover(r, ox, oy) { var l = left, t = top; left = l + Math.round(ox * T * Z); top = t + Math.round(oy * T * Z); look(); drawMover(r); left = l; top = t; look(); }
  function wildThings(w, own) {
    var l, i, e, n, j = 0, ox = own.length ? Math.floor(own[0].x / T / G.P.CW) * G.P.CW : 0, oy = own.length ? Math.floor(own[0].y / T / G.P.CH) * G.P.CH : 0;
    for (n = 0; n < 2; n++) {
      l = n ? w.stand : w.lie;
      for (i = firstFoot(l, see.y0 - 4); i < l.length; i++) {
        e = l[i]; if (e.foot > see.y1 + TALL) break;
        if (e.hid || e.x > see.x1 || e.x + e.w < see.x0 || e.y > see.y1) continue;
        if (e.season !== shown) { e.season = shown; lookNode(e); }
        while (n && j < own.length && own[j].foot - oy * T <= e.foot) drawRover(own[j++], ox, oy);
        drawThing(e); V.stats.drawn++;
      }
    }
    while (j < own.length) drawRover(own[j++], ox, oy);
    if (G.mouthsIn) G.mouthsIn(w.land).forEach(drawMouth);
  }
  /* Where a tunnel comes out in the wild: js/25-passes.js. */
  function drawMouth(q) { var img = safely('mouth' + [q.k, q.s, shown, sky.dark > 0.5 ? 1 : 0].join(), 32, 37, function () { return G._.buildArt(q.k, { frame: 0, season: shown, night: sky.dark > 0.5, state: q.s, v: 0.5 }); }); put(img, q.x * T + T / 2 - Math.round(img.width / 2), q.y * T + T - img.height + 1); }
  function drawWildMist(dt) {
    var end = performance.now() + 5, i;
    for (i = 0; i < around.length; i++) from(around[i].ox, around[i].oy, wildMist, around[i].w, end);
  }
  function wildMist(w, end) {
    if (w.any === 2) return;
    if (!w.any) { veilWild(); return; }
    if (!w.mist) w.mist = newSheet();
    if (!fillWild(w, w.mist, -1, end)) { cx.globalAlpha = 0.6; veilWild(); cx.globalAlpha = 1; }
    putSheet(w.mist.cv, 0, 0, M.w, M.h);
  }
  /* Deep mist over a whole land: one small piece of it, repeated. */
  var deepMist = null, deepRows = 0;
  function deepRow() {                               // it is painted in strips, in spare moments if there are any before somebody gets there. True when it is there
    if (deepRows >= 16) return true;
    if (!deepMist) deepMist = paper(256, 256);
    painter().fog(deepMist.getContext('2d'), 0, deepRows, 16, deepRows + 2, { w: M.w, h: M.h, seen: new Uint8Array(M.w * M.h), cx: 0, cy: G.P.NY - G.P.ROW - 1, wild: true }); deepRows += 2;
    return deepRows >= 16;
  }
  function veilWild() {
    var x0 = Math.max(0, see.x0), y0 = Math.max(0, see.y0), x1 = Math.min(M.w * T, see.x1), y1 = Math.min(M.h * T, see.y1), x, y;
    while (!deepRow()) ;
    for (y = Math.floor(y0 / 256) * 256; y < y1; y += 256) for (x = Math.floor(x0 / 256) * 256; x < x1; x += 256) putPart(deepMist, x, y, Math.max(x, 0), Math.max(y, 0), Math.min(x + 256, M.w * T), Math.min(y + 256, M.h * T));
  }
  function putPart(img, x, y, x0, y0, x1, y1) {
    if (x1 <= x0 || y1 <= y0) return;
    var dx = Math.round(x0 * Z) - left, dy = Math.round(y0 * Z) - top;
    cx.drawImage(img, x0 - x, y0 - y, x1 - x0, y1 - y0, dx, dy, Math.round(x1 * Z) - left - dx, Math.round(y1 * Z) - top - dy);
  }

  /* ================================================ pictures ================================================ */

  /* One picture that cannot be drawn must not take the world down with it: say so once, and show a plain block instead. */
  var blamed = {};
  function safely(name, w, h, make) {
    try { return make(); } catch (err) {
      if (!blamed[name]) { blamed[name] = true; if (window.console) console.warn('The picture of "' + name + '" could not be drawn: ' + err.message); }
      return new G.Px(w, h).rect(1, 1, w - 2, h - 2, 'd').rect(1, 1, w - 2, 4, 'q').outline().canvas();
    }
  }
  function iconOf(id) { return safely(id, 16, 16, function () { return G.icon(id); }); }

  /* A shadow on the ground: a flat oval with a hard edge, cool, never black. */
  var shades = {}, UMBRA = 'rgba(24,26,72,0.3)';
  function shade(rx, ry) {
    var key = rx + 'x' + ry, c = shades[key], g, x, y;
    if (c) return c;
    c = shades[key] = paper(rx * 2 + 1, ry * 2 + 1); g = c.getContext('2d'); g.fillStyle = UMBRA;
    for (y = -ry; y <= ry; y++) for (x = -rx; x <= rx; x++) if (x * x / (rx + 0.35) / (rx + 0.35) + y * y / (ry + 0.35) / (ry + 0.35) <= 1) g.fillRect(x + rx, y + ry, 1, 1);
    return c;
  }
  /* A picture and its shadow on one canvas, so each thing is drawn in one go. Returns {img, ox, oy}: where the picture's own corner is. */
  var grounded = new Map();
  function withShade(img, rx, ry, dx, dy) {
    var got = grounded.get(img), s, sx, sy, ox, oy, c, g;
    if (got) return got;
    s = shade(rx, ry); sx = Math.round(img.width / 2 - rx + dx); sy = img.height - ry + dy;
    ox = Math.max(0, -sx); oy = 0;
    c = paper(Math.max(img.width + ox, sx + s.width + ox), Math.max(img.height, sy + s.height)); g = c.getContext('2d');
    g.drawImage(s, sx + ox, sy); g.drawImage(img, ox, oy);
    got = { img: c, ox: ox, oy: oy }; grounded.set(img, got);
    return got;
  }
  /* A building stands in the morning sun: its shadow lies on the ground to the right, slanted, as long as the building is high, and a thin one along its foot. */
  function withWallShade(img, w) {
    var got = grounded.get(img), c, g, d, x, y, r = 0, l = 0, H = img.height, top = H, far, from, to, m, q;
    if (got) return got;
    d = img.getContext('2d').getImageData(0, 0, img.width, H).data;
    for (y = 0; y < H && top === H; y++) for (x = 0; x < img.width; x += 2) if (d[(y * img.width + x) * 4 + 3]) { top = y; break; }
    l = img.width; for (y = Math.max(0, H - 9); y < H - 1; y++) { for (x = img.width - 1; x > r; x--) if (d[(y * img.width + x) * 4 + 3]) { r = x; break; } for (x = 0; x < l; x++) if (d[(y * img.width + x) * 4 + 3]) { l = x; break; } }          // where it touches the ground, on the right and on the left
    q = Math.min(1, (H - top) / 76); far = Math.round(3 + 14 * q); m = Math.round((H - top) * 0.4);
    c = paper(Math.max(img.width, r + far + 2), H + 2); g = c.getContext('2d'); g.fillStyle = UMBRA;
    for (x = Math.max(l, r - 14); x <= r + far; x++) { to = H - (x <= r ? 2 : 3 + Math.round((x - r) / far * 4 * q)); from = H - m + (x <= r ? 0 : Math.round((x - r) * 0.62)); if (from < to) g.fillRect(x, from, 1, to - from); }
    if (r - l > 4) { g.fillRect(l + 2, H - 2, r - l - 1, 3); g.fillRect(l + 4, H + 1, r - l - 5, 1); }
    g.globalCompositeOperation = 'destination-out'; g.fillStyle = '#000'; for (y = Math.max(0, H - m); y < H; y++) for (x = 0; x < img.width; x++) if (d[(y * img.width + x) * 4 + 3]) g.fillRect(x, y, 1, 1);
    g.globalCompositeOperation = 'source-over'; g.drawImage(img, 0, 0);
    got = { img: c, ox: 0, oy: 0 }; grounded.set(img, got);
    return got;
  }

  function art(rows, line) { var p = G.Px.rows(rows); return (line ? p.outline(line) : p).canvas(); }
  var tiny = null;                                  // small pictures of the display's own, drawn once
  /* Lists of pictures: a speck plays its list once over its life, or again and again if the list has a pace of its own (.turn, in ms for each). */
  function drawTiny() {
    function all(list, line) { return list.map(function (r) { return art(r.split(' '), line); }); }
    function order(list, l) { return l.map(function (i) { return list[i]; }); }
    function turning(list, ms) { list.turn = ms; return list; }
    /* what hangs on a stalk of air: upright, leaning to one side, upright, leaning to the other */
    function swaying(rows, line) { var r = rows.split(' '), h = r.length, lean = function (by) { return art(r.map(function (l, y) { return y < h / 2 ? by > 0 ? '.' + l : l + '.' : by > 0 ? l + '.' : '.' + l; }), line); }; return turning([art(r, line), lean(1), art(r, line), lean(-1)], 230); }
    var hearts = all(['..... .C.r. .rrq. ..q.. .....', '....... .BC.rr. .CCrrq. .rrrrq. ..rrq.. ...q... .......', '......... ..CC.rr.. .CwBrrrr. .CBCrrrq. .rrrrrrq. ..rrrrq.. ...rrq... ....q.... .........', '........... ..CCC.rrr.. .CBBCrrrrr. .CwBCrrrrq. .CCCrrrrrq. .rrrrrrrrq. ..rrrrrrq.. ...rrrrq... ....rrq.... .....q..... ...........'], 'p');
    var stars = all(['x', '.x. xXx .x.', '..x.. ..X.. xXwXx ..X.. ..x..', '...x... ...x... ...X... xxXwXxx ...X... ...x... ...x...', '...v... .x...x. ...X... v.XwX.v ...X... .x...x. ...v...', '..v.. ..... v.x.v ..... ..v..', 'v']);
    tiny = {
      heart: order(hearts, [0, 1, 2, 3, 2, 2, 3, 2, 2, 1, 0]), heartSmall: order(hearts, [0, 1, 1, 1, 1, 1, 1, 0]),
      note: swaying('........ ....x... ....xv.. ....x.v. ....x.u. ....x... ..vvx... .vxvx... .vvvu... ..uu.... ........', 'k'), notes: swaying('.......... ...BBBBBB. ...CCCCCC. ...B....C. ...B....C. .CCB..CCC. .BCC..BCC. .CCr..CCr. ..........', 'k'), noteLow: swaying('...... ...O.. ...o.. ...o.. ...o.. .oOo.. .Oon.. .onn.. ......', 'k'),
      star: order(stars, [0, 1, 2, 3, 4, 3, 2, 5, 6]), glint: order(stars, [0, 1, 2, 1, 0]),
      zee: all(['..... .oo.. ..o.. ..oo. .....', '...... .OOOO. ...o.. ..o... .OOOO. ......', '........ .OOOOOO. .nnnoO. ...oOn. ..oOn.. .OOOOOO. .nnnnnn. ........'], 'l'),
      arrow: art(['...........', '.xxxxxxxvu.', '..xvvvvvu..', '...xvvvu...', '....xvu....', '.....u.....', '...........'], 'k'),
      dust: puffs('EQR'), smoke: puffs('w12'), soot: puffs('234'), steam: puffs('wOo'), cloudlet: puffs('wOo'),
      drops: all(['.O. oOn onn .n.', '.O. oOn onn .n.', '.O. oOn onn .n.']), ring: all(['OO', '.OO. O..o .oo.', '..OOO.. O.....o ..ooo..', '.O.OO.... O........ ........o ....oo.o.']), crown: all(['.O. .O.', 'O...O .O.O.', 'o.....o ....... ..ooo..', '..o.o..']),
      chip: turning(all(['Ed dc', 'Edc', 'E d c', 'dc Ed']), 70), stone: turning(all(['12 34', '123', '2 4', '23 14']), 80),
      say: bubble('say'), think: bubble('think'), sayLeft: bubble('say', true), thinkLeft: bubble('think', true),
      bird: [art(['a.......a', '.b.....b.', '.cb...bc.', '..cbkbc..', '...bkb...']), art(['....k....', '..bckcb..', '.cb.b.bc.', '.b.....b.', 'a.......a'])], flyers: {}
    };
    tiny.leaf = leafPics('ih'); tiny.leafDark = leafPics('hg'); tiny.leafGold = leafPics('vu'); tiny.leafRed = leafPics('rt'); tiny.leafBrown = leafPics('dc'); tiny.leafNear = leafPics('vuq', 2); tiny.leafGreen = leafPics('ihg', 2); tiny.petal = leafPics('BC', 1); tiny.petalWhite = leafPics('wB', 1);
    tiny.paper = ['xv', 'Cq', 'jh', 'on', 'BA', 'w2', 'sr'].map(function (c) { return turning(all([c[0] + c[0] + ' ' + c[1] + c[1], c[0] + c[0] + c[1], c[0] + ' ' + c[1], c[1] + c[1] + ' ' + c[0] + c[0], c[1]]), 75); });
  }
  /* A leaf that tumbles, in two tones or three: flat, on its edge, seen from below, upright. kind 1 is a petal, 2 a large leaf that is close to us. */
  var LEAF = [['.aa. aaab .bb.', 'aaa. .abb', 'aabb', '..bb aab.', '.a. aab aab .b.', '.a ab b.'], ['aa ab', 'aab', '.a ab', 'a b'], ['..aa.. .aabab aababb .abbb. ..c...', 'aaab.. .aabbb ....bc', 'aaabbc', '....bc .aabb. aab...', '..a.. .aab. aabab aabbb .bbb. ..c..', '..aa .aab aabb abb. c...']];
  function leafPics(c, kind) { var l = LEAF[kind || 0].map(function (r) { return art(r.replace(/a/g, '1').replace(/b/g, '2').replace(/c/g, '3').replace(/1/g, c[0]).replace(/2/g, c[1]).replace(/3/g, c[2] || c[1]).split(' ')); }); l.turn = kind === 1 ? 210 : 150; return l; }
  /* A puff, light at its upper left: it grows and shrinks again, nothing fades. .by: one picture for every width, from 1 to 10 pixels. */
  var ROUND = ['1', '22', '333', '2442', '35553', '466664', '3577753', '46888864', '579999975', '4688aaaa8864'.slice(1, 11)];
  function puffs(tones) {
    function round(px, d, by, c) { ROUND[d - 1].split('').forEach(function (n, y) { n = parseInt(n, 16); px.rect(by + (d - n) / 2, by + y, n, 1, c); }); }
    var by = ROUND.map(function (q, i) { var d = i + 1, px = new G.Px(d, d); round(px, d, 0, tones[d < 2 ? 1 : 2]); if (d > 1) round(px, d - (d > 6 ? 2 : 1), 0, tones[1]); if (d > 3) round(px, Math.max(1, Math.round(d * 0.46)), d > 6 ? 1 : 0, tones[0]); else if (d > 1) px.set(0, 0, tones[0]); if (d === 3) px.set(2, 2, '.'); return px.canvas(); }), l;
    l = [2, 4, 6, 7, 8, 7, 6, 5, 3, 1].map(function (d) { return by[d - 1]; }); l.by = by; return l;
  }
  /* A bird on its way to the right, seen from above and in front of it: the wing behind it and the one on our side. Eight pictures are one beat, the ninth is for sailing. at: where the wings are joined, top and low: the wing from above and from below, from its root to the feathers at its tip. */
  var BIRDS = {
    goose: { body: '.........22.. .........2kuu 123333322222. .w1233321... ..wwwww......', at: [6, 3], span: 9, wide: 4, top: '3245', low: '2145', ms: 78, sails: 0.12 }, crow: { body: '........KK.. ..5KKKK5KkI4 kkKKKKKKkk.. .kkkkkkk....', at: [5, 2], span: 7, wide: 4, top: 'K5kk', low: 'IKkk', ms: 74 },
    gull: { body: '........ww. .1wwwww1wkv 111wwww11w. ...22222...', at: [5, 2], span: 8, wide: 3, top: '132k', low: '213k', ms: 100, sails: 0.5 }, stork: { body: '...........www.. ...........wkwrr ..kwwwwwwwwww... rrrkwwwwww...... ....122.........', at: [8, 3], span: 10, wide: 5, top: 'w1kk', low: '12kk', ms: 125, sails: 0.66 }, swallow: { body: 'l....... .llmmlls l..UUU..', at: [4, 1], span: 5, wide: 2, top: 'mlll', low: 'mlll', ms: 46, sails: 0.4 }
  };
  function flyer(k, f, left) {
    var key = k + f + (left ? 'l' : ''), b = BIRDS[k], body = b.body.split(' '), px, a = f / 8 * Math.PI * 2, up = f > 7 ? 0.12 : Math.sin(a), tip = f > 7 ? 0.2 : Math.sin(a - 0.75), S = b.span, c = b.wide, sx = b.at[0] + 3, sy = S + 5 + b.at[1]; if (tiny.flyers[key]) return tiny.flyers[key];
    function wing(side, t) {
      var wx = sx - 1 - S * 0.06, wy = sy + side + (side * 0.28 - up * 0.42) * S, tx = sx - 2 - S * 0.42 - Math.abs(tip) * 1.2, ty = sy + side + (side * 0.62 - tip * 0.95) * S;
      px.poly([[sx + c * 0.45, sy], [wx + c * 0.5, wy], [wx - c * 0.45, wy + 0.4], [sx - c * 0.55, sy]], t[0]).poly([[wx + c * 0.5, wy], [tx + 0.6, ty], [tx, ty], [wx - c * 0.5, wy + 0.4]], t[1]);
      px.line(wx + c * 0.45, wy, tx + 0.6, ty, t[2]).line(sx - c * 0.5, sy, wx - c * 0.5, wy, t[2]).line(tx, ty, (tx * 2 + wx - c * 0.5) / 3, (ty * 2 + wy) / 3, t[3]).set(tx, ty, t[3]);
    }
    px = new G.Px(body[0].length + 6, S * 2 + 12); wing(-1, up > 0 ? b.low : b.top); px.stamp(3, S + 5, body); wing(1, up > 0.2 ? b.low : b.top); px.outline('k'); return (tiny.flyers[key] = (left ? px.flip() : px).canvas());
  }
  /* Room for a 16 x 16 picture. The tail of it runs down beside the head to the mouth, or, for a thought, two puffs do. Its tip is at TIP, or at the same place from the other end where it hangs on the left of somebody. */
  var TIP = [2, 27], BW = 28;
  function bubble(kind, turned) {
    var p = new G.Px(BW, 30), y, t;
    if (kind === 'say') { p.rect(6, 1, 18, 19, 'w').rect(5, 2, 20, 17, 'w').rect(4, 3, 22, 15, 'w'); for (y = 19; y < 28; y++) { t = (y - 19) / 8; p.rect(Math.round(9 - 6.6 * Math.pow(t, 1.4) - 2.4 * (1 - t)), y, Math.max(1, Math.round(5 * (1 - t))), 1, 'w'); } }
    else { p.rect(6, 4, 18, 13, 'w'); [[8, 5, 3.6], [14.5, 4.4, 3.8], [21, 5, 3.6], [23.4, 10.5, 3.2], [21, 15.6, 3.6], [14.5, 16.4, 3.4], [8, 15.6, 3.6], [6.2, 10.5, 3.2]].forEach(function (q) { p.disc(q[0], q[1], q[2], 'w'); }); p.oval(7, 22.5, 2.4, 1.6, 'w').oval(3, 26.6, 1.2, 1, 'w'); }
    p = underlit(turned ? p.flip() : p); if (kind === 'say') for (y = 21; y < 29; y++) for (t = 0; t < BW; t++) if (p.get(t, y) === '1' || p.get(t, y) === '2') p.set(t, y, 'w');          // the tail is too thin for a shade of its own
    return p.canvas();
  }

  /* A thing small enough to be held: its picture brought down from 14 to 10 pixels, each new pixel taking the strongest colour under it. */
  var held = {};
  function heldPic(id, turned) {
    var key = id + (turned ? '>' : ''), p, q, x, y;
    if (held[key]) return held[key];
    return (held[key] = safely(id, 12, 12, function () {
      function small(f) {
        p = shrink(G._.iconPx(id, f), 10); if (!turned) return p.canvas();
        q = new G.Px(p.h, p.w); for (y = 0; y < p.h; y++) for (x = 0; x < p.w; x++) q.set(p.h - 1 - y, x, p.get(x, y)); return q.canvas();          // a clean quarter turn
      }
      var c = small(0), def = G.art.icons[id]; if (def && def.film && def.n > 1) c.film = { n: def.n, ms: def.ms, at: 0, all: [c], draw: small }; return c;          // a torch flickers in the hand as well
    }));
  }
  function shrink(src, n) {
    var out = new G.Px(n + 2, n + 2), step = 14 / n, x, y, i, j, c, best, sum, mass, w, wx, wy;
    for (y = 0; y < n; y++) for (x = 0; x < n; x++) {
      sum = {}; mass = 0; best = '.';
      for (j = Math.floor(y * step); j < (y + 1) * step; j++) for (i = Math.floor(x * step); i < (x + 1) * step; i++) {
        c = src.get(i + 1, j + 1); if (c === '.' || c === 'k') continue;
        wx = Math.min(i + 1, (x + 1) * step) - Math.max(i, x * step); wy = Math.min(j + 1, (y + 1) * step) - Math.max(j, y * step); w = wx * wy;
        mass += w; sum[c] = (sum[c] || 0) + w; if (best === '.' || sum[c] > sum[best]) best = c;
      }
      if (mass > step * step * 0.4) out.set(x + 1, y + 1, best);
    }
    return out.outline();
  }

  /* ================================================ things that stay put ================================================ */

  var things = new Map();                           // id -> entry, for every plant, rock and building
  var stand = [], lie = [];                         // the same entries, sorted by where they touch the ground; lie is what people walk over
  var works = [];                                   // the entries of buildings only
  var tally = { nodes: null, n: -1, builds: null, b: -1, at: 0 }, stamp = 0, turnNo = 0;

  /* How long each frame of a moving picture lasts, where the usual does not suit. */
  var BEAT = { campfire: 125, kiln: 150, oven: 170, smelter: 140, forge: 150, windmill: 230, wind_turbine: 110, steam_engine: 130, generator: 240, cinema: 420, pen: 900, canoe: 900, sailboat: 1000,
    balloon: 600, car: 90, airplane: 60, rocket: 80, steam_train: 150, water_channel: 380 };
  BEAT.idol = 200;                                  // the fire some of them hold
  BEAT.mine = 190; BEAT.mine_pump = 340; BEAT.oil_well = 420;                               // the wheel over a shaft, the beam of the pump, the iron horse
  Object.assign(BEAT, { stilt_house: 420, post_house: 1300, town_hall: 420, cistern: 260, crane: 190, dam: 130, fish_pond: 260, siren: 210, weather_radar: 170, wrestling_ring: 150, recycling_yard: 330, fire_pump: 230 });      // js/65-builds-13.js
  var SWAYS = { oak: 0.62, pine: 0.6, hazel: 0.62, figtree: 0.6, appletree: 0.6, hive: 0.55, rubbertree: 0.6, oldtree: 0.55, reeds: 0.55, tallgrass: 0.5, flaxpatch: 0.5, wildgrain: 0.5 };
  /* Homes light their windows when somebody is in; other buildings keep these hours. */
  var HOME = /^(hut|brick_house|timber_house|modern_house|stilt_house|any_hut|any_house)$/;
  var DAY_SMOKE = { kiln: 1, smelter: 1, forge: 1, oven: 1, steam_engine: 1, generator: 1, steam_train: 1 };

  function entry(o, type) {
    return { o: o, type: type, id: o.id, mark: 0, k: '', code: -1, turn: G.hash(o.id, 3, 77), flat: false, hid: false, sway: 0,
      x: 0, y: 0, w: 1, h: 1, foot: 0, mid: 0, base: 0, img: null, px: 0, py: 0, pw: 1, ph: 1,
      frames: 1, pics: null, lights: null, smoke: null, lit: false, inside: 0, asleep: 0, home: false, trip: null, season: 0 };
  }
  function newNode(n) {
    var e = entry(n, 'node'), tree = n.k in SWAYS && SWAYS[n.k] > 0.52 && n.k !== 'oldtree' && n.k !== 'reeds';
    e.k = n.k;                                      // trees stand a pixel or three off the middle of their tile, so a wood is not a grid
    e.mid = (n.x + (n.k === 'oldtree' ? 1 : 0.5)) * T + (n.k === 'oldtree' ? 0 : Math.round((G.hash(n.x, n.y, 31) - 0.5) * (tree ? 7 : 4)));
    e.base = (n.y + 1) * T + (tree ? Math.round((G.hash(n.x, n.y, 32) - 0.5) * 4) : 0);
    e.foot = e.base - 3; e.season = shown;
    e.flat = !!(G.art.nodes[n.k] && G.art.nodes[n.k].flat);
    if (lateNow()) roughly(e, 30, TALL); else lookNode(e); hideInMist(e);
    return e;
  }
  function newBuild(b) {
    var e = entry(b, 'build');
    e.season = shown; e.mid = (b.x + b.w / 2) * T; e.base = (b.y + b.h) * T; e.foot = e.base - 2;
    e.flat = !!WALKED_ON[b.k] || !!(G._.liesFlat && G._.liesFlat(b)); if (lateNow()) roughly(e, b.w * T + 40, TALL); else lookBuild(e); hideInMist(e);
    return e;
  }
  /* Drawing the picture of a house or a tree takes some milliseconds. When a frame has no time left for it, whatever has a picture keeps the old one a little longer, and what
     has none waits until it is needed: then it only has a place, larger than it will be. Whatever is in sight is drawn at once: see drawThing. */
  var artUntil = 0;
  function lateNow() { return artUntil > 0 && performance.now() > artUntil; }
  function roughly(e, w, h) { e.px = e.x = Math.round(e.mid - w / 2); e.py = e.y = e.base - h; e.pw = e.w = w; e.ph = h; e.h = h + 4; }

  function fullness(n) {
    var g = G.NODE[n.k] && G.NODE[n.k].gives, id;
    for (id in g) return G.NODE[n.k].once && G.held ? (n.have[id] >= 1 ? Math.max(0.3, Math.min(1, n.have[id] / G.held(n, id))) : 0) : G.clamp((n.have[id] || 0) / g[id].max, 0, 1);       // the first thing it gives is what shows
    return 1;
  }
  /* Has this plant changed its looks? The code is one small number, so nothing is made while nothing changes. */
  function lookNode(e) {
    var n = e.o, look = G._.nodeLook ? G._.nodeLook(n) : n.k, full = fullness(n), code = e.season * 64 + Math.floor(n.v * 4) * 8 + Math.round(full * 3) * 2 + (n.cut ? 1 : 0), img, pic, rx;
    if (code === e.code && look === e.look) return;
    if (lateNow()) return;
    e.code = code; e.look = look;                    // a seedling, a young tree, an old trunk in the grass: js/63-young-art.js
    img = safely(n.k, 16, 16, function () { return G._.nodeArt(look, { season: e.season, v: n.v, full: full, cut: !!n.cut }); });
    if (e.flat) pic = { img: img, ox: 0, oy: 0 };
    else {
      rx = !n.cut && G.art.nodes[look] && G.art.nodes[look].foot || Math.round(img.width * (n.cut ? 0.3 : img.height > 24 ? 0.42 : 0.4));
      pic = withShade(img, rx, Math.max(2, Math.round(rx * (img.height > 24 ? 0.36 : 0.26))), img.height > 24 ? 4 : 1, -2);
    }
    e.gusts = n.cut || !G.art.nodes[look] ? 1 : G.art.nodes[look].gusts || 1; e.sway = n.cut ? 0 : e.gusts > 1 ? 0.5 : look === n.k ? SWAYS[n.k] || 0 : 0; e.winds = null;
    settle(e, img, pic);
  }
  function settle(e, img, pic) {
    e.img = pic.img; e.px = Math.round(e.mid - img.width / 2); e.py = e.base - img.height; e.pw = img.width; e.ph = img.height;
    e.x = e.px - pic.ox; e.y = e.py - pic.oy; e.w = pic.img.width; e.h = pic.img.height;
  }

  /* Which design a building is drawn with. Places Claude dreamed up use one of the ten all-purpose designs in their own colours;
     what people thought up themselves (it has a form) stands there as its own small picture. */
  function buildKind(b) { return G._.buildLook(b); }
  function lookBuild(e) {
    var b = e.o, k = buildKind(b), def = G.art.builds[k], done = b.k === 'site' ? Math.floor((b.done || 0) * 12) : 0;
    var state = e.trip && e.trip.on ? 1 : G._.fireLook ? G._.fireLook(b, e.use) : b.state || 0, code = e.season + (e.lit ? 4 : 0) + state * 8 + done * 128 + (b.wreck ? 1 + Math.floor(b.wreck * 6) : 0) * 2048 + (b.hurt || 0) * 65536;
    if (b.look && G._.lookCode) code += G._.lookCode(b.look) * 524288;                       // an idol: people go on working on it, and gifts pile up in front
    var dig = G._.mineCode ? G._.mineCode(b) : null; if (dig) code += dig.code * 34359738368;      // a mine, a quarry: they grow with what has been dug (js/76-mine-view.js)
    if (G._.joins && b.k === 'dike') code += G._.joins(b) / 8;                               // a dike looks different where the next piece begins
    if (b.look && b.dim) code += 0.5;                                                          // the bowl of an idol, and nothing burns in it
    if (code === e.code && e.k === b.k) return;
    if (lateNow()) return;
    if (e.k === 'site' && b.k !== 'site') { burst('dust', e.mid, e.base - 4, 14, b.w * 8); burst('star', e.mid, e.base - 14, 8, b.w * 8); }
    e.code = code; e.k = b.k; e.flat = !!WALKED_ON[b.k] || !!(G._.liesFlat && G._.liesFlat(b)); e.home = HOME.test(k);
    e.frames = (def && def.frames) || 1; e.ms = (def && def.ms) || 0; e.parts = def && def.parts && (!b.look || def.keep) && b.k !== 'site' && !b.wreck && !b.hurt ? def.parts : null;          /* keep: its parts fit whatever it looks like (a mine) */ e.lights = (def && def.lights) || null; e.smoke = (def && def.smoke) || null;
    e.pics = []; e.partPics = null; e.state = state; e.kind = k;
    if (b.look && G._.idolLights) e.lights = G._.idolLights(b.look, state);                  // the fire of an idol sits higher the further they have come with it
    e.look = dig ? dig.look : null; if (dig) { if (!(def && def.keep)) e.parts = null; if (dig.lights) e.lights = dig.lights; if (dig.still) e.frames = 1; }
    settle(e, buildPic(e, 0).art, e.pics[0]);
  }
  var AFLOAT = { canoe: 1, sailboat: 1, ship: 1 };          // what lies on the water throws no shadow like a wall
  function paintOf(e) { var b = e.o; return b.k === 'car' ? G._.carPaint(b) : e.kind !== b.k && G.item ? (G.item(b.k) || {}).paint : undefined; }          // the two colors of a place somebody has thought up, for its moving parts as well
  /* The paint box caches the simple cases. Sites come in any size, and cars and dreamed-up places in any colour, so those are made here. */
  function buildPic(e, frame) {
    var b = e.o, img, pic;
    if (e.pics[frame]) return e.pics[frame];
    img = safely(b.k, b.w * T, b.h * T, function () { return drawBuild(e, frame); });
    pic = e.flat || AFLOAT[e.kind] || e.kind === 'campfire' || e.kind === 'quarry' || b.k === 'site' ? { img: img, ox: 0, oy: 0 } : withWallShade(img, Math.min(img.width, b.w * T));
    return (e.pics[frame] = { img: pic.img, ox: pic.ox, oy: pic.oy, art: img });
  }

  function drawBuild(e, frame) {
    var b = e.o, o = { frame: frame, season: e.season, night: e.lit, state: e.state, v: b.v || 0, live: !!e.parts };          // live: its parts are drawn in front of it, so sails and wheels are not in the still picture
    if (e.look && !b.look) o.look = e.look;
    if (b.look || e.look) return G._.placePx(b, o).canvas();
    if (b.k !== 'site' && b.k !== 'car' && e.kind === b.k && !b.wreck && !b.hurt) return G._.buildArt(e.kind, o);
    if (b.k === 'car') o.paint = G._.carPaint(b);
    return G._.placePx(b, o).canvas();
  }

  /* Plants whose tile and neighbours nobody has seen are not drawn at all; the mist covers the rest. */
  function hideInMist(e) {
    var x = Math.floor(e.mid / T), y = Math.floor((e.base - 1) / T), i, j, s = false;
    for (j = -1; j <= 1 && !s; j++) for (i = -1; i <= 1; i++) if (M.seen[G.clamp(y + j, 0, M.h - 1) * M.w + G.clamp(x + i, 0, M.w - 1)]) { s = true; break; }
    e.hid = !s;
  }

  function byFoot(a, b) { return a.foot - b.foot || a.mid - b.mid; }
  /* Bring the entries in line with the world when something was added or taken away. */
  function syncThings() {
    var S = G.S, i, e, changed = false;
    stamp++;
    for (i = 0; i < S.nodes.length; i++) { e = things.get(S.nodes[i].id); if (!e) { e = newNode(S.nodes[i]); things.set(e.id, e); changed = true; } e.o = S.nodes[i]; e.mark = stamp; }
    works.length = 0;
    for (i = 0; i < S.builds.length; i++) {
      if (S.builds[i].town !== undefined && S.builds[i].town !== G.focus) continue;
      e = things.get(S.builds[i].id); if (!e) { e = newBuild(S.builds[i]); things.set(e.id, e); changed = true; }
      e.o = S.builds[i]; e.mark = stamp; works.push(e);
    }
    things.forEach(function (t, id) { if (t.mark !== stamp) { things.delete(id); changed = true; } });
    if (changed || resort) {
      resort = false; stand.length = lie.length = 0;
      things.forEach(function (t) { (t.flat ? lie : stand).push(t); });
      stand.sort(byFoot); lie.sort(byFoot);
    }
    tally.nodes = S.nodes; tally.n = S.nodes.length; tally.builds = S.builds; tally.b = S.builds.length; tally.at = clock.now;
  }
  var resort = false;

  /* Every frame: buildings are looked over fully, plants a twentieth at a time. In a change of season each turns in its own moment. */
  function tendThings() {
    var S = G.S, i, e, flat;
    artUntil = performance.now() + 4;
    if (S.nodes !== tally.nodes || S.nodes.length !== tally.n || S.builds !== tally.builds || S.builds.length !== tally.b || clock.now - tally.at > 2500) syncThings();
    for (i = 0; i < works.length; i++) {
      e = works[i]; flat = e.flat; turnSeason(e);
      e.out = !!(G._.unlit && G._.unlit(e.o) && !(e.use && !e.o.dim)); e.lit = !e.out && sky.dark > (e.frames > 1 ? 0.18 : 0.3 + e.turn * 0.4) && (!e.home || e.inside > 0);          // out: there is nothing left to burn in it (js/49-fire.js)
      lookBuild(e);
      if (e.flat !== flat) resort = true;
    }
    turnNo = (turnNo + 1) % 20;
    for (i = turnNo; i < stand.length; i += 20) if (stand[i].type === 'node') { turnSeason(stand[i]); lookNode(stand[i]); }
    for (i = turnNo; i < lie.length; i += 20) if (lie[i].type === 'node') { turnSeason(lie[i]); lookNode(lie[i]); }
    if (resort) syncThings();
    artUntil = 0;
  }
  function turnSeason(e) {
    if (coming < 0) e.season = shown; else if (turn.t / turn.ms > e.turn * 0.9) e.season = coming;
  }
  /* Draw next season's pictures ahead of time, a few per idle moment. */
  var rehearsed = -1, rehearsal = 0;
  function rehearse(season, end) {
    var n;
    if (rehearsed !== season) { rehearsed = season; rehearsal = 0; }
    while (rehearsal < stand.length && performance.now() < end) {
      n = stand[rehearsal++];
      if (n.type === 'node' && !n.hid) rehearseOne(n, season);
    }
  }

  function rehearseOne(n, season) { safely(n.k, 16, 16, function () { return G._.nodeArt(G._.nodeLook ? G._.nodeLook(n.o) : n.k, { season: season, v: n.o.v, full: fullness(n.o), cut: !!n.o.cut }); }); }

  /* A gust crosses the land from the left every quarter minute; where it passes, crowns and grasses lean over by one pixel. */
  function gust(e) {
    if (calm) return 0;
    var d = mod(sky.blow || 0, 80) - 6 - (e.mid / T - see.x0 / T) - e.base / T * 0.25 + see.y0 / T * 0.25 - e.turn * 2.5; if (e.gusts > 1) return d > 0 && d < 2.4 ? Math.sin(d / 2.4 * Math.PI) : d > 3.2 && d < 4.8 ? Math.sin((d - 3.2) / 1.6 * Math.PI) * 0.6 : 0;
    return (d > 0 && d < 1.7) || (d > 3.4 && d < 4.4) ? 1 : 0;
  }
  /* The same plant, bent by the wind. */
  function windy(e, g) {
    var f = Math.min(e.gusts - 1, 1 + Math.floor(g * (e.gusts - 1))), l = e.winds || (e.winds = []), n = e.o, img, rx; if (l[f]) return l[f]; if (lateNow()) return e.img;
    img = safely(n.k, 16, 16, function () { return G._.nodeArt(e.look, { season: e.season, v: n.v, full: fullness(n), cut: false, wind: f }); }); if (e.flat) return (l[f] = img); rx = G.art.nodes[e.look] && G.art.nodes[e.look].foot || Math.round(img.width * (img.height > 24 ? 0.42 : 0.4));
    return (l[f] = withShade(img, rx, Math.max(2, Math.round(rx * (img.height > 24 ? 0.36 : 0.26))), img.height > 24 ? 4 : 1, -2).img);
  }
  /* Who works in or beside which building: looked at a few times in a second. And whenever somebody goes in or comes out, a door opens and falls shut again. */
  var usedAt = -1e9;
  function whoWorks() {
    var i, j, r, p, e; if (clock.now - usedAt < 380) return; usedAt = clock.now; for (i = 0; i < works.length; i++) works[i].use = 0;
    for (i = 0; i < folk.length; i++) {
      r = folk[i]; p = r.p; if (p.pose !== 'work' && !p.in) continue; if (p.in) { e = things.get(p.in); if (e && p.pose !== 'sleep') e.use = (e.use || 0) + 1; continue; }
      for (j = 0; j < works.length; j++) { e = works[j]; if (r.x > e.o.x * T - 14 && r.x < (e.o.x + e.o.w) * T + 14 && r.y > e.o.y * T - 10 && r.y < (e.o.y + e.o.h) * T + 16) { e.use++; break; } }
    }
  }
  function knock(id) { var e = things.get(id); if (e) e.openAt = clock.life; }
  /* What moves by itself in front of a building: G.defBuild in js/60-art.js says how. */
  var DOOR = { swing: 260, open: 900, shut: 340 }, asked = { use: 0, inside: 0, asleep: 0, night: false, season: 1, speed: 1 }, howNow = { season: 1, night: false, state: 0, v: 0 };
  function drawParts(e) {
    var l = e.parts, i, q, n, f, w, t; howNow.season = e.season; howNow.night = e.lit; howNow.state = e.state; howNow.v = e.o.v || 0; howNow.paint = paintOf(e); w = e.season + (e.lit ? 4 : 0) + e.state * 8; if (e.partsFor !== w || !e.partPics) { e.partsFor = w; e.partPics = []; }          // each of its small pictures is looked up once
    for (i = 0; i < l.length; i++) {
      q = l[i]; w = q.when; n = q.n || 1; f = 0; if (e.out && (q.hot || w === 'night')) continue;          // no flame, no steam, no moths
      if (w === 'door') { t = e.openAt === undefined ? 1e9 : clock.life - e.openAt; if (t >= 0 && t < DOOR.swing + DOOR.open + DOOR.shut) f = Math.min(n - 1, Math.floor((t < DOOR.swing ? t / DOOR.swing : t < DOOR.swing + DOOR.open ? 1 : (DOOR.swing + DOOR.open + DOOR.shut - t) / DOOR.shut) * n)); }
      else {
        if (w) {
          if (typeof w === 'function') { asked.use = e.use || 0; asked.inside = e.inside; asked.asleep = e.asleep; asked.night = sky.dark > 0.5; asked.season = e.season; asked.speed = speed(); if (!w(asked)) continue; }
          else if (w === 'use' ? !e.use : w === 'home' ? !e.inside : w === 'night' ? sky.dark <= 0.5 : w === 'day' ? sky.dark > 0.5 : w === 'warm' ? e.season === 3 : false) continue;
        }
        if ((!calm || q.fast) && !(e.out && q.fast)) f = Math.floor((q.fast ? beat(q.ms || 150) : clock.life / (q.ms || 150)) + e.turn * 97) % n;          // fast: wheels and beams go as fast as time does, flags and curtains only as fast as an eye can follow
      }
      t = e.partPics[i * 64 + f]; if (!t) t = e.partPics[i * 64 + f] = G._.partArt(e.kind, i, f, howNow); put(t, e.px + q.x, e.py + q.y);
    }
  }
  function drawThing(e) {
    var img, f, cut, x, y, w, pic;
    if (!e.img) { f = artUntil; artUntil = 0; if (e.type === 'build') lookBuild(e); else lookNode(e); artUntil = f; if (e.x > see.x1 || e.x + e.w < see.x0 || e.y > see.y1) return; }
    img = e.img;
    if (V.woe && V.woe.thing && V.woe.thing(e)) { if (e.parts && e.type === 'build') { f = e.o.up && !e.flat ? 7 : 0; e.py -= f; drawParts(e); e.py += f; } return; }                       // under ash, burning, burnt, on posts: js/74-disaster-view.js. Its sails, hands and doors belong to it as well
    if (e.frames > 1) {
      f = e.ms || BEAT[e.kind] || (e.frames > 2 ? 150 : 480); f = Math.floor(beat(f) + e.turn * 4000 / f) % e.frames;
      pic = buildPic(e, f); img = pic.img;
    }
    f = e.sway ? gust(e) : 0; if (!f || e.gusts > 1) { put(f ? windy(e, f) : img, e.x, e.y); if (e.parts) drawParts(e); return; }
    cut = Math.round(e.ph * e.sway); w = Math.round(e.w * Z); x = Math.round(e.x * Z) - left; y = Math.round(e.y * Z) - top;
    cx.drawImage(img, 0, cut, e.w, e.h - cut, x, y + Math.round(cut * Z), w, Math.round((e.h - cut) * Z));
    cx.drawImage(img, 0, 0, e.w, cut, x + Math.round(Z), y, w, Math.round(cut * Z));
  }

  /* ================================================ people and animals ================================================ */

  var folk = [], folkBy = new Map(), beasts = [], beastBy = new Map();
  var movers = [], moving = 0;                      // what moves and is in view this frame, sorted by its feet

  function newFolk(p) {
    return { type: 'person', p: p, id: p.id, x: p.x * T, y: p.y * T, foot: 0, out: true, bed: false, arts: [], look: '', off: G.hash(p.id, 5, 12) * 4000, tall: 17, sayId: null, sayText: '', sayAt: 0, sayPic: null, sayKind: 'say', lean: 0.5, rise: 0, leanTo: 0.5, riseTo: 0, fresh: true, place: null };
  }
  function newBeast(a) { return { type: 'animal', p: a, id: a.id, x: a.x * T, y: a.y * T, foot: 0, up: 0, arts: {}, leg: 0, off: G.hash(a.id, 6, 12) * 4000, w: 12, h: 10 }; }

  /* Keep one record per living person or animal, in the same order as the world's own list. */
  function follow(list, recs, by, make) {
    var i, r;
    for (i = 0; i < list.length; i++) {
      r = recs[i];
      if (r && r.p === list[i]) continue;
      r = by.get(list[i].id);
      if (!r) { r = make(list[i]); by.set(r.id, r); }
      r.p = list[i]; recs[i] = r;
    }
    recs.length = list.length;
    if (by.size !== list.length) { by.clear(); for (i = 0; i < recs.length; i++) by.set(recs[i].id, recs[i]); }
  }
  /* Between the last tick and this one, exactly where they are at this moment, at every speed. */
  function slide(r, alpha) { var p = r.p; r.x = (p.px + (p.x - p.px) * alpha) * T; r.y = (p.py + (p.y - p.py) * alpha) * T; }
  /* Everything that goes round and round, with ms for one picture of it: as fast as time runs, up to `least` ms for a picture. Faster than that a screen cannot show it, and wheels would seem to turn backward. */
  var beats = {};
  function beat(ms, least) { var b = beats[ms] || (beats[ms] = { n: 0, least: least || 27 }); return b.n; }
  function beatAll(dt) { for (var k in beats) { beats[k].n += dt * Math.min(clock.n / k, 1 / beats[k].least); if (beats[k].n > 1e6) beats[k].n -= 1e6; } }
  /* The feet go by the way that was walked, so that nobody glides. Whoever is faster takes longer steps and more of them; with three times the speed everybody's feet are three times
     as quick.  */
  function gait(r, x0, y0) {
    var n = clock.n, dt = clock.dt, dx = r.x - x0, dy = r.y - y0, d = Math.sqrt(dx * dx + dy * dy) / T, v, q; if (!n || !dt || d > 9) return;
    v = d / (dt / 1000 * G.C.TPS * n) / 0.27; r.v = r.v === undefined ? v : r.v + (v - r.v) * 0.14;          // 1: how they walked in the first year
    q = d * T / G._.STRIDE[r.stage] / Math.pow(Math.max(1, r.v), 0.35); r.leg = (r.leg || 0) + 4 * Math.min(q, dt / 134); if (r.leg > 4000) r.leg -= 4000;          // four to a loop of two steps: as far as the feet reach in the picture, so nobody glides, and never more than one picture of them in one of the screen
  }

  /* The people at home in the town in view. */
  var homeFolk = [], homeAt = -1, homeOf = null, homeN = 0;
  function locals() {
    var P = G.S.people, i;
    if (homeAt === G.S.tick && homeOf === G.focus && homeN === P.length) return homeFolk;
    homeAt = G.S.tick; homeOf = G.focus; homeN = P.length; homeFolk = [];
    for (i = 0; i < P.length; i++) if (!P[i].at && (P[i].town === undefined || P[i].town === G.focus)) homeFolk.push(P[i]);
    return homeFolk;
  }
  /* The fire of a camp on the road, the same as at home, stands among those who lie around it. */
  function drawCampfire(r) { var f = calm ? 0 : Math.floor(beat(110) + r.id) & 7, img = safely('campfire ' + f, 28, 42, function () { return G._.buildArt('campfire', { frame: f, season: 1, night: true, state: 0, v: 0.5 }); }); put(img, Math.round(r.x - img.width / 2), Math.round(r.y - img.height + 5)); }
  /* Everybody on a journey who passes through the view: walkers in a loose row, boats with their crew inside. The stand-in lets the view give
     them a pose without touching the person. */
  var roving = new Map();
  function moveTravelers(dt) {
    var list = (G.S.trips || []).concat(G.diggersBeyond ? G.diggersBeyond() : []), i, j, t, x, y, r, p, post, k = 1 - Math.exp(-dt / 110 * G.clamp(clock.n, 1, 5)), crew, kids, key, x0, y0;
    rovers.length = fires.length = 0;
    for (i = 0; i < list.length; i++) {
      t = list[i]; if (t.st === 'gather' || t.st === 'pack' || (t.st === 'stay' && t.to && !t.tail) || (t.inn && !t.tail)) continue;          // tail: those who have not stepped over the edge yet
      if (G.under && G.under(t.x, t.y)) continue;      // inside the mountain
      x = G.P.dx(G.P.wrap(originX()), t.x) * T; y = (t.y - originY()) * T;
      if (x < see.x0 - 90 || x > see.x1 + 90 || y < see.y0 - 60 || y > see.y1 + 110) continue;
      if (t.sea) {
        key = 'b' + t.id; r = roving.get(key); if (!r) { r = { type: 'boat', x: x, y: y, foot: 0, id: t.id }; roving.set(key, r); }
        if (Math.abs(r.x - x) > 200 || Math.abs(r.y - y) > 200) { r.x = x; r.y = y; }
        r.trip = t; r.x += (x - r.x) * k; r.y += (y - r.y) * k; r.foot = r.y + 6; amongWhom(r); continue;
      }
      crew = t.tail ? [0].concat(t.tail) : t.crew;
      for (j = 0, kids = 0; j < crew.length && j < 9; j++) {
        p = G.byId(G.S.people, crew[j]); if (!p) continue;
        r = roving.get(p.id); if (!r || Object.getPrototypeOf(r.p) !== p) { r = newFolk(Object.create(p)); r.x = x; r.y = y; roving.set(p.id, r); if ((t.st === 'out' ? t.home : t.to) === G.focus && Math.abs(p.x * T - x) < 90 && Math.abs(p.y * T - y) < 90) { r.x = p.x * T; r.y = p.y * T; } }          // whoever has just walked out of the town goes on from there
        r.p.pose = t.camp ? 'sleep' : t.st === 'stay' && !t.tail || t.wait ? (j % 2 ? 'sit' : 'stand') : 'walk'; r.p.dir = t.camp || t.st === 'stay' && !t.tail || t.wait ? 0 : t.up ? (t.up < 0 ? 1 : 0) : t.face < 0 ? 2 : 3; r.p.say = null; r.p.tool = p.armed && !t.camp ? p.armed.w : null; r.p.carry = t.why === 'trade' && j === 0 && !t.camp ? { id: 'basket', n: 1 } : t.load && t.load[p.id] && !t.camp ? t.load[p.id] : null; r.p.in = null;
        if (t.why === 'dig' && t.st === 'stay' && !t.camp) { r.p.pose = 'work'; r.p.tool = G.digIcon ? G.digIcon(t) : 'stone_pick'; r.p.dir = t.up ? (t.up < 0 ? 1 : 0) : t.face < 0 ? 2 : 3; }
        post = t.battle && V.fieldPose ? V.fieldPose(t, j, p) : null; if (post) { r.p.pose = post.pose; r.p.dir = post.dir; if (post.idle) r.p.tool = null; }          // they stand across from somebody: js/77-meeting-view.js
        dressed(r); if (r.stage === 'baby') { kids++; if (!t.camp) continue; }
        if (Math.abs(r.x - x) > 260 || Math.abs(r.y - y) > 260) { r.x = x; r.y = y; }
        x0 = r.x; y0 = r.y; if (post) { r.x += (x + post.x - r.x) * k; r.y += (y + post.y - r.y) * k; if (Math.abs(r.x - x0) + Math.abs(r.y - y0) > dt * 0.045) { r.p.pose = 'walk'; gait(r, x0, y0); } } else { r.x += (x + (t.camp ? (j % 2 ? 34 : -34) + (j >> 1 & 1) * 5 : t.up ? 8 - (j % 2) * 17 : -t.face * j * 19) - r.x) * k; r.y += (y + (t.camp ? (j >> 1) * 13 - 3 : (t.up ? -t.up * j * 13 : 0) + (j % 2) * 6) - r.y) * k; if (r.p.pose === 'walk') gait(r, x0, y0); }
        r.foot = r.y; r.out = true; r.bed = false; r.place = null; amongWhom(r);
      }
      if (t.camp && t.fire !== 0) { key = 'c' + t.id; r = roving.get(key); if (!r) { r = { type: 'prop', draw: drawCampfire, id: t.id }; roving.set(key, r); } r.x = x; r.y = r.foot = y; amongWhom(r); fires.push({ x: x, y: y - 5, id: t.id }); }
    }
    if (roving.size > 80) roving.clear();
    if (V.field) V.field(dt, amongWhom, roving);
    rovers.sort(function (a, b) { return a.foot - b.foot; });
  }
  /* In the village's own land they stand among the villagers; elsewhere among the trees of that land. */
  var rovers = [];
  function amongWhom(r) { if (r.x >= 0 && r.y >= 0 && r.x < M.w * T && r.y < M.h * T) movers[moving++] = r; else rovers.push(r); }
  var fires = [];                                   // travelers' fires this frame, for the night light

  function moveFolk(alpha) {
    var i, r, p, e, n, x0, y0;
    follow(locals(), folk, folkBy, newFolk);
    for (i = 0; i < works.length; i++) works[i].inside = works[i].asleep = 0;
    for (i = 0; i < folk.length; i++) {
      r = folk[i]; p = r.p; x0 = r.x; y0 = r.y; slide(r, alpha); if (p.pose === 'walk' || p.pose === 'carry') gait(r, x0, y0);
      if (r.within !== p.in) { if (r.within) knock(r.within); if (p.in && r.within !== undefined) knock(p.in); r.within = p.in || null; }
      e = p.in ? things.get(p.in) : null; r.place = e; r.bed = !!e && !!OPEN_BEDS[e.k]; r.out = (!e || r.bed) && !(G.under && G.under(p.x, p.y, G.town(G.focus))) && !(p.beyond && p.act && p.act.type === 'dig');
      if (e) { n = e.inside++; if (p.pose === 'sleep') e.asleep++; if (r.bed) lieDown(r, e, n); }
      r.foot = r.bed ? e.foot + 0.5 + n * 0.1 : r.y;
      if ((i + clock.frame) % 30 === 0 || !r.look || r.dry !== (!!p.umbrella && !p.carry)) { r.dry = !!p.umbrella && !p.carry; dressed(r); }          // an umbrella opens and closes at once
      speech(r);
      if (r.out) join(r, 12, 26, 4);
    }
  }
  /* Side by side in the bed: how many fit is the building's own business (item.beds). */
  function lieDown(r, e, n) {
    var beds = Math.max(2, (G.item(e.k) && G.item(e.k).beds) || 2), wide = e.o.w * T, slot = wide / beds;
    r.x = e.o.x * T + slot * (n % beds + 0.5); r.y = e.base - (e.k === 'leaf_bed' ? 9 : 7);
  }
  /* Forget cached pictures when clothes, hat, shoes or age change. */
  function dressed(r) {
    var p = r.p, stage = G.stage ? G.stage(p) : 'adult', look = stage + (stage === 'child' ? Math.floor(G.age(p) / 2) : '') + p.wear.id + (p.armed && p.armed.h ? 'helmet' : p.head) + p.feet + (p.preg ? 1 : 0) + p.look.hair;
    r.stage = stage; r.tall = G._.tallOf(p, stage);
    look += r.ribbon = G._.ribbonOf && Z > dpr * 1.4 ? G._.ribbonOf(p, stage) : '';              // the colors of their group, too small to see from far away
    if (look !== r.look) { r.look = look; r.arts.length = 0; }
  }
  function speech(r) {
    var s = r.p.say, m = V.aside ? V.aside(r) : null; r.soft = !!m; r.way = m && m.way !== undefined ? m.way : 0.5; if (m) s = m.text ? m : null;          // what they say to themselves while nobody talks with them: js/78-chatter-view.js
    if (!s || (!m && G.S.tick > s.until)) { r.sayId = null; r.sayText = ''; return; }
    if (s.icon === r.sayId && s.kind === r.sayKind && (s.text || '') === r.sayText) return;
    r.sayId = s.icon || 'ui_talk'; r.sayKind = s.kind; r.sayText = s.text || ''; r.sayPic = iconOf(r.sayId); r.sayAt = clock.now; r.fresh = true;
  }

  /* The wild ones that nobody knows by name. js/67-beast-art.js has all their pictures, from both sides and in every movement; here is only decided which of them is shown. */
  var MOOD = { deer: ['graze', 0.5, 'stand', 0.86, 'lie'], boar: ['graze', 0.6, 'stand', 0.86, 'lie'], goat: ['graze', 0.5, 'stand', 0.9, 'lie'], rabbit: ['graze', 0.42, 'stand', 0.76, 'sit'], hen: ['graze', 0.62, 'stand', 0.92, 'lie'], duck: ['stand', 0.5, 'graze', 0.7, 'lie'] };
  /* On which side there is water right before the nose of whoever stands here: 2 left, 3 right, 0 nowhere. reach: how close the water has to be, a little less than its mouth is away. Asked again only when it has moved. */
  function shore(r, reach) { var k = Math.round(r.x) + Math.round(r.y) * 16384; if (r.spot !== k) { r.spot = k; r.shore = deep(r.x, r.y) ? 0 : deep(r.x - reach, r.y) ? 2 : deep(r.x + reach, r.y) ? 3 : 0; } return r.shore; }
  /* Rings on the water around a mouth that drinks. */
  function sip(x, y, off) { var i, t, w; for (i = 0; i < 2; i++) { t = calm ? 0.3 + i * 0.4 : ((clock.life + off) / 1300 + i * 0.5) % 1; w = 2 + Math.round(t * 6); cx.globalAlpha = 1 - t * 0.8; cx.fillStyle = G.PAL[i ? 'O' : 'o']; dot(x - w, y, 2, 1); dot(x + w - 1, y, 2, 1); dot(x - (w >> 1), y + Math.round(w * 0.34), w, 1); dot(x - (w >> 1), y - Math.round(w * 0.34), w, 1); } cx.globalAlpha = 1; }
  var DRINKS = { deer: 11, boar: 11, goat: 9, rabbit: 4 };
  function moodOf(r) {
    var k = r.p.k, n = Math.floor((clock.life + r.off * 3) / 8000), q = G.hash(r.id, n, 71), l = MOOD[k] || MOOD.deer, late = sky.dark > 0.62; if (k === 'duck' && r.swims) return late ? 'sleep' : q < 0.7 ? 'swim' : 'dive';
    if (!late && q < 0.55 && DRINKS[k] && (r.turn = shore(r, DRINKS[k]))) return 'drink';
    return late ? (q < 0.8 ? 'sleep' : 'stand') : q < l[1] ? l[0] : q < l[3] ? l[2] : l[4];
  }
  function moveBeasts(alpha) {
    var i, r, a, k, d, g, high, x0, y0;
    follow(G.S.animals, beasts, beastBy, newBeast);
    for (i = 0; i < beasts.length; i++) {
      r = beasts[i]; a = r.p; k = a.k; x0 = r.x; y0 = r.y; slide(r, alpha); r.foot = r.y; r.goes = Math.abs(a.x - a.px) + Math.abs(a.y - a.py) > 0.004; if ((i + clock.frame) % 20 === 0 || r.swims === undefined) r.swims = k === 'duck' && ((g = G.tileAt(a.x, a.y)) === G.T.SHALLOW || g === G.T.DEEP);
      d = Math.sqrt((r.x - x0) * (r.x - x0) + (r.y - y0) * (r.y - y0));
      if (r.goes && speed() !== 0) { if (d < 40 && clock.dt) r.v = r.v ? r.v + (d / clock.dt * 1000 - r.v) * 0.1 : d / clock.dt * 1000; else d = 0; g = G._.beastGait(k, 0, r.v || 0, a.st === 'flee' || !!a.run); r.how = r.swims ? 'swim' : g[0]; r.leg = (r.leg + Math.min(d / g[1], clock.dt / 134)) % 1; } else { r.v = 0; r.how = moodOf(r); }          // their feet go by the way they come, as with people
      high = k === 'butterfly' ? (r.goes ? 9 + 3 * Math.sin((clock.life + r.off) / 420) : 4) : k === 'bird' && r.goes ? 16 : 0; r.up += (high - r.up) * Math.min(1, clock.dt / 160);
      join(r, 24, 40, 6);
    }
  }

  /* Add to what is drawn this frame, if in view. */
  function join(r, w, above, below) {
    if (r.x + w < see.x0 || r.x - w > see.x1 || r.y - above > see.y1 || r.y + below < see.y0) return;
    movers[moving++] = r;
  }
  function sortMovers() {                           // nearly in order from one frame to the next, so this is quick
    var i, j, r;
    movers.length = moving;
    for (i = 1; i < moving; i++) { r = movers[i]; for (j = i - 1; j >= 0 && movers[j].foot > r.foot; j--) movers[j + 1] = movers[j]; movers[j + 1] = r; }
  }

  /* ---- people with any number of pictures for whatever they do ----
     js/62-people-art.js says which movements there are (G._.MOVES), which one somebody makes right now (G._.moveOf) and draws them with everything they wear, hold and carry (G._.personArt). All of it is described in design/ART.md. */
  function pictureOf(r, m) {
    var n = m.seq ? m.seq.length : m.n || 1, ms = m.ms || 120, f; if (n < 2) return 0;
    if (m.once) f = Math.min(n - 1, Math.max(0, Math.floor((clock.life - (r.since || 0)) / ms)));          // shown a single time, from r.since on: js/79-wild-view.js
    else if (m.by === 'feet') f = Math.floor((r.leg || 0) / 4 * n) % n;
    else if (m.by === 'blow') f = Math.floor((beat(ms, ms / n * 0.75) + r.off / ms + 0.393) % 1 * n);          // picture 0 is the moment it lands, when it is heard: 0.607 of the way through the beat
    else if (m.by === 'life') f = calm ? 0 : Math.floor((clock.life + r.off) / ms) % n;                       // only as fast as an eye can follow, however fast time runs
    else f = Math.floor(beat(ms) + r.off / ms) % n;
    return m.seq ? m.seq[f] : f;
  }
  /* What lies in their hands, on their back and on their arm: when any of it changes, new pictures are needed. */
  function holds(p) { var g = p.gear, c = p.carry, a = p.armed; return (p.tool || '') + '|' + (c && c.id || '') + (c && c.parts ? '+' + Object.keys(c.parts).length : '') + (g ? '|' + g.hand + g.back + g.belt + g.feet + g.wrap + g.face : '') + (p.umbrella ? 'u' : '') + (a ? '|' + a.w + (a.s ? 's' : '') + (a.h ? 'h' : '') : ''); }
  /* How deep the water is at a place in the picture, in dots: planks and ice carry people. */
  function deep(x, y) {
    var t; x = Math.floor(x / T); y = Math.floor(y / T);
    if (x >= 0 && y >= 0 && x < M.w && y < M.h) t = G.paceAt(x, y) > 1 ? 0 : G.tileAt(x, y); else t = G.P.tile(G.P.wrap(originX() + x), originY() + y);
    return t === G.T.SHALLOW ? 5 : t === G.T.DEEP ? 10 : 0;
  }
  /* How deep somebody has sunk in. Asked once for every tile they step on, and in the water a little to all sides as well, because the shore is drawn with bends. */
  function wading(r) {
    var k = Math.floor(r.y / T + 4096) * 65536 + Math.floor(r.x / T); if (r.tile !== k) { r.tile = k; r.wade = deep(r.x, r.y); }
    return r.wade && deep(r.x - 6, r.y) && deep(r.x + 6, r.y) && deep(r.x, r.y - 6) && deep(r.x, r.y + 5) ? r.wade : 0;
  }
  var figures = { at: -1, ms: 0 };                  // what new pictures of people have cost in this frame
  function drawPerson(r) {
    if (V.boats && V.boats.person(r)) return;                                 // in a boat: js/77-boats-view.js
    if (V.herds && V.herds.person(r)) return;                                 // on a horse, milking, in front of a wagon: js/79-herds-view.js
    var l = G._.MOVES, p = r.p, name = G._.moveOf(p, r, clock.life), m = l[name] || l.stand, dir = m.dir !== undefined ? m.dir : r.faces > -1 && p.pose !== 'walk' ? r.faces : p.dir & 3, x = r.x, y = r.y, f, i, img, w, now = holds(p), looks = !!(G.looksOut && G.looksOut(p)), band = p.armed && V.more && V.more.band ? V.more.band(p) : null, wade = r.bed || m.wet || m.lies || r.part || name === 'skate' ? 0 : wading(r);
    if (looks) now += '?'; if (band) now += band.join(''); if (wade) now += 'w' + wade; if (now !== r.holds) { r.holds = now; r.arts.length = 0; } if (r.part) { y -= r.lift || 0; if (typeof r.part === 'number') dir = r.part - 10; else if (p.pose === 'talk') { name = r.part; m = l[name]; } }          // before the jar, or on a stump with something to say
    f = m.by === 'feet' && speed() === 0 ? (p.pose === 'walk' || p.pose === 'carry' ? Math.floor((r.leg || 0) / 4 * m.n) % m.n : 0) : pictureOf(r, m); if (m.no === undefined) m.no = Object.keys(l).indexOf(name);
    i = (m.no * 4 + dir) * 32 + f; img = r.arts[i]; r.low = m.lies ? r.tall - 12 : G._.lowOf(name, r.stage) - (p.umbrella && !p.carry ? 11 : p.carry && p.carry.id && G._.onHead(p, r.stage) ? 14 : 0) + wade;
    if (!img && figures.at !== clock.frame) { figures.at = clock.frame; figures.ms = 0; }
    if (!img && figures.ms > 3 && r.was) img = r.was;                          // enough new pictures for one frame: for a moment they keep the one they had
    if (!img) { w = performance.now(); img = r.arts[i] = safely('person ' + name, 24, 32, function () { return G._.personArt(p, { move: name, dir: dir, frame: f, stage: r.stage, ribbon: r.ribbon, band: band, looks: looks, wade: wade }); }); figures.ms += performance.now() - w; } r.was = img;
    if (!r.bed && !m.wet && !wade) { w = m.lies ? (r.stage === 'child' ? 9 : r.stage === 'baby' ? 6 : 14) : r.stage === 'baby' ? 5 : r.stage === 'child' ? 6 : 8; put(shade(w, m.lies || r.low > 4 ? 3 : 2), x - w + (m.lies ? 1 : 2), y - (m.lies || r.low > 4 ? 4 : 3)); }
    put(img, x - (img.fx === undefined ? img.width >> 1 : img.fx), y - (img.fy === undefined ? img.height - 2 : img.fy));
  }
  /* How high their head is right now: whoever sits or lies has it lower, and what stands on it or is held above it counts as well. */
  function headAt(r) { return r.tall - (r.low || 0); }
  /* The same picture, looking the other way. */
  var mirrored = new Map();
  function mirror(img) {
    var c = mirrored.get(img), g;
    if (img.film) return mirror(G._.nowOf(img, clock.life)); if (!c) { c = paper(img.width, img.height); g = c.getContext('2d'); g.translate(img.width, 0); g.scale(-1, 1); g.drawImage(img, 0, 0); mirrored.set(img, c); }
    return c;
  }

  function beastArt(r, how, frame, dir) {
    var key = how + frame + dir, img; if (r.season !== shown) { r.season = shown; r.arts = {}; r.look = null; } img = r.arts[key]; if (img) return img;
    r.look = r.look || G._.wildLook(r.p, shown); img = safely(r.p.k, 12, 10, function () { var a = G._.beastArt(r.p.k, Object.assign({}, r.look, { pose: how, frame: frame, dir: dir })), c = a.img; c.ax = a.ax; c.ay = a.ay; c.tx = a.tx; return c; }); return (r.arts[key] = img);
  }
  function drawBeast(r) {
    if (V.wild && V.wild.beast(r)) return;                                    // one that threatens, charges, bites: js/79-wild-view.js
    var a = r.p, k = a.k, how = r.how || 'stand', t = clock.life + r.off, dir = a.face === 1 ? 3 : 2, flies = k === 'bird' || k === 'butterfly', frame, img, w, x = r.x, y = r.y;
    if (k === 'butterfly') { how = 'fly'; frame = calm ? 0 : r.goes ? [0, 1, 2, 1][Math.floor(beat(80) + r.off / 80) % 4] : [0, 0, 0, 1, 2, 2, 2, 1][Math.floor(t / 260) % 8]; }          // on a flower it opens and shuts its wings slowly
    else if (k === 'bird') { how = r.up > 3 ? 'fly' : 'sit'; frame = how === 'fly' ? Math.floor(beat(70) + r.off / 70) % 6 : calm ? 0 : G._.beastNow(k, 'sit', t); }
    else if (r.goes && !r.swims) frame = Math.floor(r.leg * 8) & 7; else frame = calm ? 0 : G._.beastNow(k, how, t);
    if (r.swims && how === 'sleep') { how = 'swim'; frame = calm ? 4 : [4, 4, 4, 4, 9, 9, 9, 9][Math.floor(t / 420) & 7]; } if (r.swims && r.goes) frame = Math.floor(t / 200) & 1;
    if (how === 'drink') dir = r.turn; img = beastArt(r, how, frame, dir); r.w = img.width; r.h = img.height; if (how === 'drink' && frame < 4) sip(Math.round(x) + (dir === 3 ? 2 : -2) + img.tx - img.ax, Math.round(y), r.off); w = flies ? (r.up > 6 ? 2 : 3) : Math.max(3, Math.round(img.width * (k === 'deer' || k === 'goat' ? 0.3 : 0.36)));
    if (!r.swims) put(shade(w, w > 5 ? 2 : 1), x - w + (flies ? 0 : 1), y - (w > 5 ? 3 : 2)); put(img, x - (img.ax === undefined ? img.width >> 1 : img.ax), y - (img.ay === undefined ? img.height - 1 : img.ay) - r.up);
  }

  /* ================================================ things that drive and fly ================================================
     The simulation only says out (state 1) or home (state 0). Where they are is worked out here, from the building's id and how long they
     have been out. Every lap begins and ends at home, and the lap under way is always finished before they rest. */

  var LAP = { car: 1, airplane: 27000, balloon: 64000, rocket: 1 };
  var CLIMB = 1500, UP = 6500, DOWN = 6500;          // rocket: rumbling on the pad, going up, coming down, in milliseconds

  function travel(e, dt) {
    var b = e.o, t = e.trip;
    if (!LAP[b.k]) return; if (gone(b)) { if (t) { t.on = false; t.x = t.y = t.up = 0; } return; }
    if (!t) t = e.trip = { on: false, t: 0, n: 0, ms: 1, x: 0, y: 0, up: 0, right: false, path: null, far: 0, ride: { type: 'vehicle', e: e, foot: 0 } };
    if (!t.on) {
      if (b.state !== 1) return;
      t.on = true; t.t = 0; t.n++; t.far = 0;
      if (b.k === 'car') planDrive(e); else t.ms = LAP[b.k];
    }
    t.t += dt * clock.n;
    if (b.k === 'rocket') flyRocket(e, t);
    else {
      if (t.t >= t.ms) { t.t -= t.ms; t.n++; if (b.state !== 1) { t.on = false; t.x = t.y = t.up = 0; t.right = false; return; } if (b.k === 'car') planDrive(e); }
      if (b.k === 'car') driveCar(e, t); else if (b.k === 'airplane') flyPlane(e, t); else flyBalloon(e, t);
    }
  }
  function flyPlane(e, t) {
    var u = t.t / t.ms, g = u - Math.sin(2 * Math.PI * u) / (2 * Math.PI) * 0.55, a = Math.PI / 2 + 2 * Math.PI * g, over = e.base > 17 * T, was = t.x;
    var rx = Math.min(16 * T, e.mid - 3 * T, M.w * T - e.mid - 3 * T), ry = 6.5 * T;
    t.x = rx * Math.cos(a); t.y = (Math.sin(a) - 1) * ry * (over ? 1 : -1);
    t.up = 46 * smooth((u - 0.035) / 0.15) * smooth((0.965 - u) / 0.15);
    if (Math.abs(t.x - was) > 0.02) t.right = t.x > was;
  }
  function flyBalloon(e, t) {
    var u = t.t / t.ms, v = smooth(G.clamp((u - 0.1) / 0.8, 0, 1)) * 2 * Math.PI, side = e.turn < 0.5 ? -1 : 1;
    t.x = Math.sin(v) * 9 * T * side; t.y = -Math.sin(v * 2) * 3 * T;
    t.up = 62 * smooth(u / 0.14) * smooth((1 - u) / 0.14) + (u > 0.05 && u < 0.95 ? 2 * Math.sin(t.t / 900) : 0);
  }
  function flyRocket(e, t) {
    var k;
    t.x = t.y = 0;
    if (t.t < CLIMB) { t.up = 0; t.x = speed() ? Math.floor(t.t / 60) % 2 : 0; }
    else if (t.t < CLIMB + UP) { k = (t.t - CLIMB) / UP; t.up = 1500 * k * k * k; }
    else if (t.far < 6000 || e.o.state === 1) { t.far += clock.dt * clock.n; t.t = CLIMB + UP; t.up = 1e5; }   // out of sight until it is called home
    else { k = (t.t - CLIMB - UP) / DOWN; t.up = 1500 * Math.pow(1 - Math.min(1, k), 3); if (k >= 1) { t.on = false; t.up = 0; burst('soot', e.mid, e.base - 2, 12, 14); return; } }
    if (t.up < 60 && clock.frame % 4 === 0 && speed()) burst('soot', e.mid, e.base - 2, 2, 16);
  }

  /* A drive: along the paths as far as they lead, a turn, and back again. */
  function planDrive(e) {
    var t = e.trip, n = M.w * M.h, cost = new Float32Array(n).fill(1e9), from = new Int32Array(n).fill(-1), shut = shutTiles(e), line = [e.o.y * M.w + e.o.x], i, j, k, c, x, y, best = -1, score, top0 = -1, pts, far;
    cost[line[0]] = 0;
    for (i = 0; i < line.length && i < 9000; i++) {
      c = line[i]; x = c % M.w; y = Math.floor(c / M.w);
      if (cost[c] > 46) continue;
      for (j = 0; j < 4; j++) {
        k = c + (j === 0 ? 1 : j === 1 ? -1 : j === 2 ? M.w : -M.w);
        if (k < 0 || k >= n || shut[k] || (j < 2 && Math.floor(k / M.w) !== y)) continue;
        score = cost[c] + [3.2, 1.5, 1.2, 1][wearKind(M.wear[k])] + (j > 1 ? 0.4 : 0);
        if (score < cost[k] - 0.01) { cost[k] = score; from[k] = c; line.push(k); }
      }
    }
    for (i = 0; i < n; i++) if (cost[i] < 1e9 && from[i] >= 0) {               // far away, on a road if there is one, and not the same place every time
      far = Math.abs(i % M.w - e.o.x) + Math.abs(Math.floor(i / M.w) - e.o.y);
      score = far + wearKind(M.wear[i]) * 5 + G.hash(i, e.id, t.n) * 12 - cost[i] * 0.4;
      if (score > top0) { top0 = score; best = i; }
    }
    pts = [];
    for (i = best; i >= 0; i = from[i]) pts.push([(i % M.w + 0.5) * T, (Math.floor(i / M.w) + 0.8) * T]);
    pts.push([e.mid, e.base - 1]); pts.reverse();
    t.path = soften(pts); t.ms = Math.max(4000, t.path.len * 2 / T * 105 + 2600);          // faster than anybody on foot, or why would they have built it
  }
  function shutTiles(own) {
    var shut = new Uint8Array(M.w * M.h), i, k, x, y;
    for (i = 0; i < shut.length; i++) { k = M.t[i]; if (k === 5 || k === 6 || k === 7 || k === 8 || !M.seen[i]) shut[i] = 1; }
    things.forEach(function (e) {
      var o = e.o, w = o.w || (o.k === 'oldtree' ? 2 : 1), h = o.h || 1;
      if (e === own || (e.type === 'node' && !(G.NODE[o.k] && G.NODE[o.k].solid)) || o.k === 'bridge') { if (o.k === 'bridge') for (y = 0; y < h; y++) for (x = 0; x < w; x++) shut[(o.y + y) * M.w + o.x + x] = 0; return; }
      for (y = 0; y < h; y++) for (x = 0; x < w; x++) shut[(o.y + y) * M.w + o.x + x] = 1;
    });
    return shut;
  }
  /* Round off the corners twice, and measure the way. */
  function soften(pts) {
    var pass, i, out, a, b, len = 0;
    for (pass = 0; pass < 2; pass++) {
      out = [pts[0]];
      for (i = 0; i + 1 < pts.length; i++) { a = pts[i]; b = pts[i + 1]; out.push([a[0] * 0.75 + b[0] * 0.25, a[1] * 0.75 + b[1] * 0.25], [a[0] * 0.25 + b[0] * 0.75, a[1] * 0.25 + b[1] * 0.75]); }
      out.push(pts[pts.length - 1]); pts = out;
    }
    out = { x: [], y: [], at: [], len: 0 };
    for (i = 0; i < pts.length; i++) { if (i) len += G.dist(pts[i][0], pts[i][1], pts[i - 1][0], pts[i - 1][1]); out.x.push(pts[i][0]); out.y.push(pts[i][1]); out.at.push(len); }
    out.len = len;
    return out;
  }
  function driveCar(e, t) {
    var u = t.t / t.ms, half = u < 0.5 ? u / 0.46 : (1 - u) / 0.46, p = t.path, d = smooth(Math.min(1, half)) * 0.35 + Math.min(1, half) * 0.65, i, k, x, y;
    d *= p.len;
    for (i = 1; i < p.at.length - 1 && p.at[i] < d; i++);
    k = p.at[i] > p.at[i - 1] ? G.clamp((d - p.at[i - 1]) / (p.at[i] - p.at[i - 1]), 0, 1) : 0;
    x = p.x[i - 1] + (p.x[i] - p.x[i - 1]) * k - e.mid; y = p.y[i - 1] + (p.y[i] - p.y[i - 1]) * k - e.base + 1;
    if (Math.abs(x - t.x) > 0.12) t.right = x > t.x;
    t.x = x; t.y = y; t.up = half > 0.02 && half < 0.98 && Math.floor(t.t / 180) % 3 === 0 ? 1 : 0;
  }

  /* The flat dark shape something in the air throws on the ground. */
  var cast = new Map();
  function castOf(img) {
    var c = cast.get(img), g, y;
    if (c) return c;
    c = paper(img.width, Math.ceil(img.height / 2.5)); g = c.getContext('2d'); g.imageSmoothingEnabled = false;
    for (y = 0; y < c.height; y++) g.drawImage(img, 0, Math.min(img.height - 1, Math.floor(y * 2.5)), img.width, 1, 0, y, img.width, 1);
    g.globalCompositeOperation = 'source-in'; g.fillStyle = 'rgba(22,18,56,0.24)'; g.fillRect(0, 0, c.width, c.height);
    cast.set(img, c);
    return c;
  }
  function vehiclePic(e) {
    var t = e.trip, f = e.frames > 1 && speed() ? Math.floor(beat(BEAT[e.kind] || 120)) % e.frames : 0, img = buildPic(e, f).art;
    return t.right ? mirror(img) : img;
  }
  function vehicleShade(e) {
    var t = e.trip, img;
    if (!t || !t.on || t.up > 300 || t.up < 2 || !e.pics) return;
    img = castOf(vehiclePic(e));
    put(img, e.mid + t.x - img.width / 2, e.base + t.y - img.height + 2);
  }
  function drawVehicle(e) {
    var t = e.trip, img;
    if (t.up > 2000 || !e.pics) return;                                       // no pictures yet: there was no time for them in this frame
    img = vehiclePic(e);
    if (t.up < 2) put(shade(Math.round(img.width * 0.4), 3), e.mid + t.x - Math.round(img.width * 0.4), e.base + t.y - 4);
    put(img, e.mid + t.x - Math.round(img.width / 2), e.base + t.y - t.up - img.height);
  }

  /* ================================================ small moving specks ================================================ */

  var bits = [], bitNo = 0, busy = 0;
  (function () { for (var i = 0; i < 420; i++) bits.push({ on: false, t: 0, ms: 1, wait: 0, x: 0, y: 0, vx: 0, vy: 0, g: 0, sway: 0, off: 0, drag: 0, pics: null, cols: null, w: 1, h: 1, over: true, floor: 0, tail: 0, land: null }); })();
  /* Take the next speck, or the oldest when all are in use. pics is a list of pictures played over its life (or around and around: drawTiny), cols a list of colours. tail: how long it trails behind itself,
     in thousandths of a second. land: the pictures it turns into on the floor. */
  function bit(x, y, vx, vy, g, ms) {
    var b = bits[bitNo]; bitNo = (bitNo + 1) % bits.length;
    b.on = true; b.t = 0; b.wait = 0; b.x = x; b.y = y; b.vx = vx; b.vy = vy; b.g = g; b.ms = ms; b.sway = 0; b.off = dice() * 7; b.drag = 0; b.pics = b.cols = null; b.w = b.h = 1; b.over = true; b.floor = 1e9; b.tail = 0; b.land = null; b.shaft = b.small = false;
    return b;
  }
  var GLINT = hex('wwOo'), GLIDE = hex('OBA'), SHAFT = hex('d');
  var FIRE = hex('XXxvuq'), DROPS = hex('OOoon'), GOLD_DUST = hex('Xxv');
  function leafSort() { var s = sky.season, d = dice(); return s === 0 ? tiny.leaf : s === 1 ? (d < 0.5 ? tiny.leaf : tiny.leafDark) : s === 2 ? (d < 0.45 ? tiny.leafGold : d < 0.8 ? tiny.leafRed : tiny.leafBrown) : tiny.cloudlet; }

  /* A handful of one kind of speck around a place, in art pixels. */
  function burst(kind, x, y, n, wide) {
    var i, b, a, l = tiny[kind];
    for (i = 0; i < n; i++) {
      a = dice() * Math.PI * 2;
      if (kind === 'star') { b = bit(x + (dice() - 0.5) * 2 * wide, y - dice() * wide, 0, -5 - dice() * 7, 0, 760 + dice() * 320); b.pics = i % 3 ? tiny.star : tiny.glint; b.wait = dice() * 520; }
      else { b = bit(x + (dice() - 0.5) * 2 * wide, y - dice() * 3, Math.cos(a) * 10, -4 - dice() * 9, 0, 680 + dice() * 460); b.pics = l; b.small = i % 3 === 2; b.drag = 1.6; b.over = false; }
    }
  }
  /* A flash that lasts a moment, with rays: iron on iron, powder that goes off. */
  function flash(x, y, wait) { var b = bit(x, y, 0, 0, 0, 150); b.pics = tiny.star; b.wait = wait || 0; return b; }
  var FX = {
    heart: function (x, y) { for (var i = 0; i < 3; i++) { var b = bit(x + (i - 1) * 6, y + 2, 0, -13 - i % 2 * 4, 0, 1600 + i * 160); b.pics = i === 1 ? tiny.heart : tiny.heartSmall; b.sway = 2.5; b.wait = i * 170; } },
    spark: function (x, y) { flash(x, y); for (var i = 0; i < 9; i++) { var a = -Math.PI * (0.06 + 0.88 * dice()), v = 30 + dice() * 46, b = bit(x, y, Math.cos(a) * v, Math.sin(a) * v, 150, 380 + dice() * 280); b.cols = FIRE; b.tail = 34; } },
    note: function (x, y) { var i, b; for (i = 0; i < 2; i++) { b = bit(x + (i ? 5 : -4), y, i ? 5 : -4, -15, 0, 1700); b.pics = [tiny.note, tiny.notes, tiny.noteLow][Math.floor(dice() * 3)]; b.sway = 3; b.wait = i * 320; } },
    puff: function (x, y) { burst('dust', x, y, 4, 4); },
    /* A white cloud from the mouth of a gun. */
    smoke: function (x, y) { flash(x, y); burst('smoke', x, y, 7, 4); for (var i = 0; i < 5; i++) { var b = bit(x, y, (dice() - 0.5) * 90, (dice() - 0.5) * 50, 60, 220); b.cols = FIRE; b.tail = 30; } },
    /* An arrow, from one to the other. */
    arrow: function (x, y, to) { if (!to) return; var tx = to.x * T, ty = to.y * T, dx = tx - x, dy = ty - y, d = Math.sqrt(dx * dx + dy * dy) || 1, ms = d / 0.3, b = bit(x, y, dx / ms * 1000, dy / ms * 1000 - 14, 28000 / ms, ms); b.cols = SHAFT; b.shaft = true; },
    leaf: function (x, y) { for (var i = 0; i < 3; i++) { var b = bit(x + (dice() - 0.5) * 14, y - 4 - dice() * 9, (dice() - 0.5) * 12, 9 + dice() * 6, 0, 1100 + dice() * 700); b.pics = leafSort(); b.sway = 3; b.over = false; } },
    splash: function (x, y) { var i, b; for (i = 0; i < 2; i++) { b = bit(x, y + 1, 0, 0, 0, 520); b.pics = tiny.ring; b.wait = i * 210; b.over = false; } for (i = 0; i < 9; i++) { b = bit(x + (dice() - 0.5) * 6, y - 1, (dice() - 0.5) * 40, -28 - dice() * 30, 150, 640); b.cols = DROPS; b.tail = 26; b.floor = y + 1 + dice() * 3; b.land = tiny.ring; } },
    star: function (x, y) { burst('star', x, y, 7, 8); },
    /* The light of a falling star, as it runs over the ground: bright where there is water, a breath of it on the grass. */
    shoot: function (x, y) {
      var a = 0.35 + dice() * 0.5, dx = (dice() < 0.5 ? -1 : 1) * Math.cos(a), dy = Math.sin(a), n = 26, i, b, tx, ty, k; if (sky.dark < 0.5) return;
      for (i = 0; i < n; i++) { tx = x + dx * (i - n / 2) * 7; ty = y - 6 + dy * (i - n / 2) * 7; k = M.t[Math.floor(ty / T) * M.w + Math.floor(tx / T)]; b = bit(tx, ty, 0, 0, 0, k === 5 || k === 6 ? 420 : 230); b.cols = k === 5 || k === 6 ? GLINT : GLIDE; b.w = k === 5 || k === 6 ? 5 : 4; b.h = i % 3 ? 1 : 2; b.wait = i * 15; }
    },
    chip: function (x, y, extra) { var rock = extra && G.RAW[extra] && !/^(log|stick|bark)$/.test(extra), i, b; for (i = 0; i < 5; i++) { b = bit(x, y - 3, (dice() - 0.5) * 56, -26 - dice() * 26, 140, 620 + dice() * 260); b.pics = rock ? tiny.stone : tiny.chip; b.floor = y + 3 + dice() * 4; } if (rock) { b = bit(x, y - 4, 0, 0, 0, 170); b.pics = tiny.glint; } b = bit(x, y - 2, 0, -5, 0, 460); b.pics = tiny.dust; b.small = true; b.over = false; },
    tear: function (x, y) { for (var i = 0; i < 4; i++) { var b = bit(x + (i % 2 ? 4 : -4), y, (i % 2 ? 1 : -1) * (5 + dice() * 5), -10 - dice() * 6, 70, 1100); b.pics = tiny.drops; b.floor = y + 26; b.land = tiny.crown; b.wait = i * 190; } },
    /* The great moment: a ring of stars thrown wide, paper scraps in every colour, and hearts of light rising. */
    'new': function (x, y, extra) {
      var i, a, b, few = speed() >= 10 ? 0.5 : 1;
      for (i = 0; i < 14 * few; i++) { a = i / (14 * few) * Math.PI * 2; b = bit(x + Math.cos(a) * 5, y - 10 + Math.sin(a) * 4, Math.cos(a) * 62, Math.sin(a) * 44, 0, 860); b.pics = tiny.star; b.drag = 2.6; }
      for (i = 0; i < 34 * few; i++) { a = -Math.PI * (0.12 + 0.76 * dice()); b = bit(x, y - 10, Math.cos(a) * (40 + dice() * 60), Math.sin(a) * (70 + dice() * 70), 92, 1500 + dice() * 900); b.pics = tiny.paper[i % tiny.paper.length]; b.drag = 1.1; b.sway = 2; b.wait = dice() * 120; }
      for (i = 0; i < 9 * few; i++) { b = bit(x + (dice() - 0.5) * 30, y - 4 - dice() * 10, 0, -16 - dice() * 14, 0, 1100 + dice() * 500); b.pics = i % 2 ? tiny.star : tiny.glint; b.wait = 260 + dice() * 700; }
      for (i = 0; i < 14 * few; i++) { a = dice() * Math.PI * 2; b = bit(x, y - 10, Math.cos(a) * (50 + dice() * 50), Math.sin(a) * 50 - 30, 60, 700 + dice() * 300); b.cols = GOLD_DUST; b.tail = 40; b.drag = 1; }
      if (extra && G.item(extra)) { b = bit(x, y - 26, 0, -7, 0, 2200); b.pics = [iconOf(extra)]; }
    }
  };
  var ABOVE = { heart: 12, note: 12, tear: 6 };      // whatever rises from a head: the world says a tile above the feet, and people are two tiles tall
  function onFx(d) {
    if (!world || !tiny || !cv) return;
    var x = d.x * T, y = d.y * T - (ABOVE[d.type] || 0), many = d.type === 'new' ? 1 : speed() >= 30 ? 0.25 : speed() >= 10 ? 0.5 : 1;
    if (x < see.x0 - 40 || x > see.x1 + 40 || y < see.y0 - 40 || y > see.y1 + 60) return;
    if (many < 1 && dice() > many || (busy > 300 && d.type !== 'new')) return;
    (FX[d.type] || FX.puff)(x, y, d.extra);
  }

  function moveBits(dt) {
    var s = dt / 1000, i, b, k;
    busy = 0;
    if (!s) return;
    for (i = 0; i < bits.length; i++) {
      b = bits[i]; if (!b.on) continue;
      busy++;
      if (b.wait > 0) { b.wait -= dt; continue; }
      b.t += dt; if (b.t >= b.ms) { b.on = false; continue; }
      if (b.drag) { k = Math.exp(-b.drag * s); b.vx *= k; if (!b.g) b.vy *= k; }
      b.vy += b.g * s; b.x += b.vx * s; b.y += b.vy * s;
      if (b.y > b.floor) {
        b.y = b.floor; b.vx = b.vy = b.g = b.tail = 0;
        if (b.land) { b.pics = b.land; b.cols = b.land = null; b.t = 0; b.ms = 420; b.sway = 0; b.floor = 1e9; }          // a drop is a ring where it falls
      }
    }
  }
  function drawBits(over) {
    var i, b, k, x, y, n, l, img, z = 1 / 1000;
    for (i = 0; i < bits.length; i++) {
      b = bits[i]; if (!b.on || b.over !== over || b.wait > 0) continue;
      k = b.t / b.ms; x = b.sway ? b.x + Math.round(Math.sin(b.t / 300 + b.off) * b.sway) : b.x;
      if (b.pics) {
        l = b.pics; if (!l.length || ((l.turn || l.length < 3) && k > 0.86 && Math.floor(b.t / 60) % 2)) continue;                  // blink out, as in the old games; whatever has a last picture just ends
        img = l.turn ? l[Math.floor((b.t + b.off * 99) / l.turn) % l.length] : l[Math.floor(k * l.length)]; if (b.small && l.by) img = l.by[Math.max(0, img.width - 4)];
        put(img, x - (img.width >> 1), b.y - (img.height >> 1)); continue;
      }
      if (b.shaft) { shaft(b); continue; }
      n = b.cols[Math.floor(k * b.cols.length)]; cx.fillStyle = n;
      if (b.tail) { y = Math.max(Math.abs(b.vx), Math.abs(b.vy)) * b.tail * z; for (n = 0; n < y && n < 5; n++) dot(Math.round(b.x - b.vx * b.tail * z * n / y), Math.round(b.y - b.vy * b.tail * z * n / y), 1, 1); if (y < 1) dot(b.x, b.y, 1, 1); } else dot(x, b.y, b.w, b.h);
    }
  }
  /* An arrow lies in the direction it flies: feathers, the shaft, a point that catches the light. */
  var ARROW = hex('wwddde1');
  function shaft(b) { var v = Math.max(Math.abs(b.vx), Math.abs(b.vy)) || 1, i; for (i = 0; i < ARROW.length; i++) { cx.fillStyle = ARROW[i]; dot(Math.round(b.x + b.vx / v * (i - 6)), Math.round(b.y + b.vy / v * (i - 6)), 1, i ? 1 : 2); } }

  /* Smoke needs no memory: each puff's place follows from the time alone. It comes out small, grows, rises ever more slowly while the wind takes it along, and shrinks to nothing. The oldest lies behind the others. */
  function plume(l, x, y, n, high, far, size, off, ms) {
    var p = clock.life / (ms || 4300) * n + off * 97, c = Math.floor(p), i, a, d, id, img;
    for (i = n - 1; i >= 0; i--) {
      a = (p - c + i) / n; id = c - i; d = Math.round(size * (a < 0.45 ? 0.3 + 1.5 * a : 0.97 * Math.pow((1 - a) / 0.55, 0.75))); if (d < 1) continue; img = l.by[Math.min(9, d - 1)];
      put(img, x + a * (0.35 + 0.65 * a) * far + 1.4 * Math.sin(id * 2.4 + a * 5) * Math.min(1, a * 4) - d / 2, y - high * Math.pow(a, 0.72) + 1.2 * Math.sin(id * 4.1 + a * 7) * Math.min(1, a * 3) - d / 2);
    }
  }
  function drawSmoke(e) {
    var t = sky.t, k = e.k, set, n = 12, size = 8, late = t > 285 - e.turn * 30 || t < 40 + e.turn * 40, w = V.air ? V.air.state.wind : 0;
    if (e.out) return; if (k === 'campfire') { if (e.o.state) return; n = 8; size = e.state === 3 ? 3 : 5; set = tiny.smoke; }
    else if (DAY_SMOKE[k]) { if (t > 340 || t < 20 || (clock.life / 9000 + e.turn * 5) % 1 > 0.7) return; n = 13; size = 10; set = k === 'steam_engine' || k === 'steam_train' ? tiny.steam : tiny.soot; }
    else { if (e.home && !e.inside && !late) return; if (sky.season !== 3 && !late) return; set = tiny.smoke; }
    plume(set, e.px + e.smoke[0], e.py + e.smoke[1] - 1, n, (size + 20) * (1 - 0.45 * w), size * 3.4 + 34 * w, size, e.turn, 5200 - 2000 * w);
  }
  /* Little z shapes rising from where somebody sleeps, the farther the larger. They are pale in the dark: so they are only noted here, and drawn when the night has been laid over everything. */
  var asleep = [];
  function drawSleep(x, y, off) { asleep.push(x, y, off); }
  function sleepSigns() {
    var i, j, ph, img, x, y, r;
    for (j = 0; j < folk.length; j++) { r = folk[j]; if (r.out && !r.bed && r.p.pose === 'sleep' && r.x > see.x0 - 20 && r.x < see.x1 + 20 && r.y > see.y0 && r.y < see.y1 + 20) asleep.push(r.x - (r.stage === 'child' || r.stage === 'baby' ? 5 : 11), r.y - 10, G.hash(r.id, 5, 9)); }          // out of doors, their heads to the left
    for (j = 0; j < asleep.length; j += 3) for (x = asleep[j], y = asleep[j + 1], i = 0; i < 3; i++) { ph = mod(clock.life / 3400 + i / 3 + asleep[j + 2], 1); if (ph > 0.9) continue; img = tiny.zee[ph > 0.55 ? 2 : ph > 0.25 ? 1 : 0]; put(img, x + ph * 9 + Math.sin(ph * 8 + i) * 2 - (img.width >> 1), y - ph * 20 - (img.height >> 1)); }
    asleep.length = 0;
  }
  /* Glowing dots climbing from a fire at night, with a short tail, and now and then one that jumps. */
  function drawEmbers(e) {
    var i, a, k, x, y, l = e.lights[0], w = V.air ? V.air.state.wind : 0;
    for (i = 0; i < 7; i++) {
      a = mod(clock.life / (1500 + i * 130) + i * 0.37 + e.turn, 1); k = Math.floor(clock.life / (1500 + i * 130) + i * 0.37 + e.turn); if (G.hash(k, i, 31) < 0.3) continue;
      x = Math.round(e.px + l[0] + Math.sin(a * 6 + k * 2.4 + i) * 5 * a + (G.hash(k, i, 32) - 0.5) * 9 + a * a * 22 * w); y = Math.round(e.py + l[1] - 5 - a * (18 + 16 * G.hash(k, i, 33)));
      cx.fillStyle = FIRE[Math.min(5, 1 + Math.floor(a * 5))]; dot(x, y, 1, 1); if (a < 0.45) { cx.fillStyle = FIRE[4]; dot(x, y + 1, 1, 1); }
    }
  }

  /* ================================================ weather and air ================================================ */

  var R = new Float32Array(1024);                   // fixed random numbers for everything that falls or glows
  (function () { var r = G.seeded(77); for (var i = 0; i < R.length; i++) R[i] = r(); })();
  var clouds = null, birds = { at: 0, on: false, t: 0, x: 0, y: 0, dir: 1, n: 0, kind: 'goose' };

  /* How strongly it rains, snows or clouds over now, easing from one to the other. */
  function readSky(alpha) {
    var C = G.C, tick = G.S.tick - (1 - alpha) / G.steps(), d = Math.floor(tick / C.DAY), kind = G.S.sky ? G.S.sky.kind : 'clear', k = Math.min(1, clock.dt / 1400);
    sky.t = tick - d * C.DAY; sky.season = G.lookSeason && M ? G.lookSeason(Math.max(0, Math.floor(tick)), G.P.wrap(cam.x + originX()), cam.y + originY()) : G.date(Math.max(0, Math.floor(tick))).season; sky.dark = G.darkness(tick);
    if (V.air && M) kind = V.air.read(G.P.wrap(cam.x + originX()), cam.y + originY(), clock.dt);       // js/73-weather-view.js
    if (speed() >= 30) sky.dark = Math.min(sky.dark, 0.5);          // days fly by here: a soft dusk, not a flashing light
    sky.wet += ((kind === 'rain' || kind === 'storm' ? 1 : 0) - sky.wet) * k; sky.snow += ((kind === 'snow' || kind === 'blizzard' ? 1 : 0) - sky.snow) * k; sky.gray += ((kind === 'clear' || kind === 'heat' || kind === 'wind' ? 0 : 1) - sky.gray) * k;
    sky.blow = (sky.blow || 0) + clock.dt * clock.soft * 0.0052 * (1 + (V.air ? V.air.state.wind * 3 : 0));                // gusts come faster in the wind
  }
  /* Rain, snow, fog, wind and whatever they carry: js/73-weather-view.js. */
  function drawWeather() { if (V.air) V.air.over(V.kit.sheet(), calm ? 0.35 : 1); }
  /* Everything that shines by itself, after the night has been laid over the world: signs of sleep, the moon on the water, fireflies. */
  function drawFireflies() {
    sleepSigns(); if (V.woe) V.woe.shine(); if (moonlight > 0.12 && sky.wet < 0.4) moonOnWater();
    if (sky.season !== 1 || sky.dark < 0.7 || sky.wet > 0.3) return;
    var i, x, y, wx, wy, k, b, z = Math.max(1, Math.round(Z)), pw = W + 40 * Z, ph = H + 40 * Z, n = calm ? 14 : 44;
    for (i = 0; i < n; i++) {
      b = Math.sin(clock.life / (900 + R[i] * 700) + R[i + 90] * 20); if (b < 0) continue;
      wx = R[i + 200] * pw / Z + Math.sin(clock.life / 2600 + R[i + 300] * 9) * 13 + Math.sin(clock.life / 830 + R[i + 310] * 9) * 3; wy = R[i + 400] * ph / Z + Math.sin(clock.life / 1900 + R[i + 500] * 9) * 7 + Math.sin(clock.life / 710 + R[i + 510] * 9) * 2;
      x = Math.round(mod(wx * Z - left, pw) - 20 * Z); y = Math.round(mod(wy * Z - top, ph) - 20 * Z);
      k = M.t[Math.floor((y + top) / Z / T) * M.w + Math.floor((x + left) / Z / T)]; if (k === undefined || k > 9 || (k > 2 && k < 9)) continue;
      if (b > 0.66) { cx.fillStyle = 'rgba(198,227,108,0.17)'; cx.fillRect(x - z, y - z * 2, z * 3, z * 5); cx.fillRect(x - z * 2, y - z, z, z * 3); cx.fillRect(x + z * 2, y - z, z, z * 3); }
      if (b > 0.3) { cx.fillStyle = 'rgba(226,240,130,0.4)'; cx.fillRect(x - z, y, z * 3, z); cx.fillRect(x, y - z, z, z * 3); }
      cx.fillStyle = b > 0.66 ? G.PAL.X : b > 0.3 ? G.PAL.x : G.PAL.i; cx.fillRect(x, y, z, z);
    }
  }
  /* The moon lies on the water in short strokes that come and go: a few everywhere, and many along one way that leads towards whoever is looking. */
  var roofed = { of: null, at: -99, on: null };          // squares of water with something over them: a bridge, reeds, a boat at its mooring
  function openWater() {
    var r = roofed, n = M.w * M.h; if (r.of === M && clock.frame - r.at < 90 && clock.frame >= r.at) return r.on; r.at = clock.frame; if (r.of !== M) { r.of = M; r.on = new Uint8Array(n); } r.on.fill(0);
    [stand, lie].forEach(function (l) { l.forEach(function (e) { if (e.hid) return; for (var y = Math.max(0, Math.floor((e.py + 3) / T)), y1 = Math.min(M.h - 1, Math.floor((e.base - 1) / T)); y <= y1; y++) for (var x = Math.max(0, Math.floor((e.px + 4) / T)); x <= Math.min(M.w - 1, Math.floor((e.px + e.pw - 4) / T)); x++) r.on[y * M.w + x] = 1; }); }); return r.on;
  }
  function moonOnWater() {
    var over = openWater(), x0 = Math.max(0, Math.floor(see.x0 / T)), y0 = Math.max(0, Math.floor(see.y0 / T)), x1 = Math.min(M.w, Math.ceil(see.x1 / T)), y1 = Math.min(M.h, Math.ceil(see.y1 / T)), mid = (see.x0 * 0.42 + see.x1 * 0.58) / T, x, y, k, i, h, d, a, t = calm ? 0 : clock.life / 1000;
    cx.globalAlpha = 0.3 + 0.55 * moonlight;
    x = Math.round(mid * T); y = Math.round(see.y0 + (see.y1 - see.y0) * 0.36);
    function open(px, py) { var i = Math.floor(px / T), j = Math.floor(py / T), q; if (i < 0 || j < 0 || i >= M.w || j >= M.h) return false; q = M.t[j * M.w + i]; return (q === 5 || q === 6) && !over[j * M.w + i]; }
    if (moonlight > 0.5 && open(x, y) && open(x - 11, y - 8) && open(x + 11, y - 8) && open(x - 11, y + 9) && open(x + 11, y + 9)) for (i = -7; i <= 7; i++) {          // the moon itself, in slices that the water moves about
      if (((i + Math.floor(t * 1.7)) % 6 + 6) % 6 === 4) continue; k = Math.floor(Math.sqrt(Math.max(0, 60 - i * i * 1.15))) - (i % 3 === 0 ? 1 : 0); a = Math.round(1.4 * Math.sin(t * 1.8 + i * 0.85) * (0.6 + Math.abs(i) / 9)); if (k < 1) continue;
      cx.fillStyle = G.PAL.O; dot(x - k + a, y + i, k * 2, 1); cx.fillStyle = G.PAL.w; dot(x - k + a + 1, y + i, Math.max(1, Math.round(k * 1.3)), 1);
    }
    for (y = y0; y < y1; y++) for (x = x0; x < x1; x++) {
      k = M.t[y * M.w + x]; if ((k !== 5 && k !== 6) || over[y * M.w + x]) continue;
      d = 1 - Math.abs(x + 0.5 - mid) / (5 + (y - y0) * 0.18); if (d < 0) d = 0;
      for (i = 0; i < 3; i++) {
        h = G.hash(x, y, 40 + i); if (h > 0.11 + 0.74 * d) continue; a = Math.sin(t * (1.1 + h * 1.7) + h * 90 + x); if (a < 0.2) continue;
        cx.fillStyle = a > 0.7 && d > 0.3 ? G.PAL.O : G.PAL.o; k = 1 + Math.round(a * (1.5 + 4 * d)); dot(x * T + Math.floor(G.hash(x, y, 50 + i) * 15) - (k >> 1), y * T + 1 + i * 5 + Math.floor(G.hash(x, y, 60 + i) * 4), k, 1);
      }
    }
    cx.globalAlpha = 1;
  }

  /* The shadows of three clouds: heaps of round lobes with a thinner hem, as one would draw them by hand. */
  function makeClouds() {
    var r = G.seeded(31);
    return [0, 1, 2].map(function (n) {
      var w = 216 + n * 44, h = 104 + n * 16, c = paper(w, h), g = c.getContext('2d'), im = g.createImageData(w, h), out = new Uint32Array(im.data.buffer), l = [], i, x, y, d, k, u, v, m = 9 + n * 2;
      for (i = 0; i < m; i++) { u = (i + 0.5) / m * Math.PI * 2; l.push([w * (0.5 + 0.31 * Math.cos(u)) + (r() - 0.5) * 16, h * (0.5 + 0.2 * Math.sin(u)) + (r() - 0.5) * 9, 17 + r() * 13]); } for (i = 0; i < 4; i++) l.push([w * (0.32 + 0.12 * i), h * 0.5, 30 + r() * 8]); l.push([w * 0.12, h * 0.62, 11], [w * 0.88, h * 0.44, 12]);
      for (y = 0; y < h; y++) for (x = 0; x < w; x++) { d = 9; for (i = 0; i < l.length; i++) { u = x - l[i][0]; v = (y - l[i][1]) * 1.45; k = Math.sqrt(u * u + v * v) / l[i][2]; if (k < d) d = k; } if (d < 1.14) out[y * w + x] = d < 0.98 ? 0xff481a1c : 0x8c481a1c; }
      g.putImageData(im, 0, 0); return c;
    });
  }
  function drawCloudShadows() {
    if (sky.dark > 0.3 || calm) return;
    var n = 3 + Math.round(3 * sky.gray), i, c, x, y, span = Math.max(M.w * T, see.x1 - see.x0) + 600, tall = Math.max(M.h * T, see.y1 - see.y0) + 200;
    if (!clouds) clouds = makeClouds();
    cx.globalAlpha = 0.13 * (1 - sky.dark * 3);
    for (i = 0; i < n; i++) {
      c = clouds[i % 3]; x = see.x0 - 320 + mod(R[i + 7] * span + clock.life / 1000 * (5 + R[i + 17] * 3) - see.x0, span); y = see.y0 - 120 + mod(((i + 0.2 + R[i + 27] * 0.6) / n) * tall - see.y0, tall);
      if (x < see.x1 && x + c.width > see.x0 && y < see.y1 && y + c.height > see.y0) put(c, x, y);
    }
    cx.globalAlpha = 1;
  }
  /* Now and then birds cross, high up, with their shadows far below: geese or storks in a wedge, crows in a loose heap, gulls where there is water, swallows that dart about in summer. */
  function whoFlies() {
    var s = sky.season, k = M.t[Math.floor((see.y0 + see.y1) / 2 / T) * M.w + Math.floor((see.x0 + see.x1) / 2 / T)], d = dice();
    return (k === 5 || k === 6 || k === 3) && d < 0.6 ? 'gull' : s === 3 ? 'crow' : s === 1 ? d < 0.5 ? 'swallow' : 'stork' : d < 0.7 ? 'goose' : s === 0 ? 'stork' : 'crow';
  }
  function drawFlock(dt) {
    var b = birds, i, x, y, f, row, q, v, a, sail;
    if (!b.on) {
      if (clock.life < b.at || sky.dark > 0.2 || sky.wet > 0.4 || sky.snow > 0.4 || calm) return;
      if (!b.at) { b.at = clock.life + 9000; return; }
      b.on = true; b.t = 0; b.kind = whoFlies(); b.dir = dice() < 0.5 ? 1 : -1; b.n = b.kind === 'swallow' ? 4 + Math.floor(dice() * 4) : b.kind === 'stork' || b.kind === 'gull' ? 3 + Math.floor(dice() * 3) : 5 + Math.floor(dice() * 4); b.x = b.dir > 0 ? see.x0 - 30 : see.x1 + 30; b.y = see.y0 + (0.3 + 0.6 * dice()) * (see.y1 - see.y0);
    }
    q = BIRDS[b.kind]; v = b.kind === 'swallow' ? 0.12 : b.kind === 'stork' ? 0.042 : 0.055; b.t += dt; b.x += b.dir * dt * v; b.y -= dt * 0.012;
    if ((b.dir > 0 ? b.x > see.x1 + 130 : b.x < see.x0 - 130) || b.t > 60000) { b.on = false; b.at = clock.life + 30000 + dice() * 45000; return; }
    for (i = b.n - 1; i >= 0; i--) {
      row = Math.ceil(i / 2); if (b.kind === 'goose' || b.kind === 'stork') { x = b.x - b.dir * row * 21; y = b.y + (i % 2 ? -1 : 1) * row * 12 + Math.sin(b.t / 500 + i) * 1.5; }
      else { a = b.kind === 'swallow' ? 3 : 1; x = b.x - b.dir * (R[i + 60] * 70 + Math.sin(b.t / 900 * a + i * 2) * 9 * a); y = b.y + (R[i + 80] - 0.5) * 64 + Math.sin(b.t / 700 * a + i * 1.7) * 6 * a; }
      sail = q.sails && mod(b.t / 2600 + R[i + 100], 1) < q.sails; f = sail ? 8 : Math.floor(b.t / q.ms + R[i + 110] * 8) % 8; img0(flyer(b.kind, f, b.dir < 0), x, y);
    }
    function img0(img, x, y) {
      cx.globalAlpha = 0.24; cx.fillStyle = '#1c1a48'; dot(x - 5, y + 62, 10, 1); dot(x - 2 - (f % 4), y + 61 - (f > 3 ? 1 : 0), 4, 3 + (f > 3 ? 1 : 0)); cx.globalAlpha = 1; put(img, x - (img.width >> 1), y - (img.height >> 1));
    }
  }
  /* A leaf lets go of a tree in view, once in a while. */
  var nextLeaf = 0;
  function shedLeaf() {
    if (clock.life < nextLeaf || calm || !stand.length) return;
    nextLeaf = clock.life + (sky.season === 2 ? 500 : sky.season === 3 ? 4000 : 1700) * (0.6 + dice());
    var i = firstFoot(stand, see.y0) + Math.floor(dice() * 60), e, b;
    for (; i < stand.length; i++) {
      e = stand[i]; if (e.foot > see.y1 + 10) return;
      if (e.type !== 'node' || e.hid || e.sway < 0.55 || e.k === 'reeds' || e.o.cut || e.x > see.x1 || e.x + e.w < see.x0 || dice() < 0.7) continue;
      if (e.k === 'pine' && sky.season !== 3) return;
      b = bit(e.mid + (dice() - 0.5) * e.pw * 0.6, e.py + e.ph * (0.35 + dice() * 0.3), 5, 11, 0, 1500 + e.ph * 14); b.pics = leafSort(); b.sway = 4; b.over = false; b.floor = e.base + 1 + dice() * 4;
      return;
    }
  }

  /* ================================================ light ================================================
     Two small sheets, one cell for one art pixel, are laid over the world: the first multiplies (sinks reds and greens, spares blue), the
     second adds a little colour back, so that night is a deep violet and not a black hole. Both are painted cell by cell, in flat steps, and only when something about them has changed. */

  var lamp = { cv: null, cx: null, im: null, mul: null, add: null, mulIm: null, addIm: null, cv2: null, cx2: null, w: 0, h: 0, x: 0, y: 0, cell: 1, sign: 0 };
  /* Each colour: what red, green and blue are multiplied by, then what is added to them (of 255). From the brightest moment to the darkest: one passes softly into the next.
     Evenings are gold, then rose, then violet. Mornings are cool: lilac, pale blue, and a breath of lemon when the sun is there. */
  var GOLD = [1, 0.94, 0.8, 10, 4, 0], DEW = [0.98, 1, 0.97, 2, 5, 9], NOON = [1, 1, 1, 0, 0, 0], NIGHT = [0.29, 0.25, 0.44, 17, 8, 57], MOONLIT = [0.36, 0.35, 0.55, 15, 13, 62];
  var EVENING = [GOLD, [1, 0.87, 0.7, 16, 4, 2], [0.97, 0.76, 0.7, 20, 3, 8], [0.83, 0.65, 0.76, 20, 3, 18], [0.64, 0.55, 0.76, 18, 4, 31], [0.48, 0.44, 0.69, 17, 6, 43], [0.38, 0.34, 0.56, 17, 8, 52]];
  var MORNING = [DEW, [0.97, 0.95, 0.97, 6, 5, 13], [0.92, 0.87, 0.95, 12, 5, 18], [0.8, 0.75, 0.91, 15, 6, 27], [0.62, 0.58, 0.81, 16, 7, 38], [0.46, 0.42, 0.65, 17, 8, 49]];
  var DIMMED = [[0.93, 0.94, 0.95, 0, 0, 2], [0.8, 0.82, 0.88, 2, 2, 6], [0.64, 0.66, 0.76, 6, 4, 14], [0.5, 0.5, 0.64, 13, 7, 24], [0.38, 0.37, 0.54, 20, 10, 38], [0.3, 0.27, 0.45, 26, 12, 50]];       // while the sun goes out: gray and silver, not gold
  var RAIN = [0.8, 0.85, 0.98, 2, 4, 12], GRAY = [0.94, 0.95, 0.98, 0, 0, 2], SNOWY = [0.86, 0.9, 0.98, 3, 5, 10];
  /* The rings of a pool of light, outermost first: how far each reaches, and its colour at full night for flames and for electric light. */
  var RING = [1, 0.74, 0.48, 0.24];
  var WARM = [[0.46, 0.35, 0.44, 25, 9, 38], [0.7, 0.52, 0.45, 32, 11, 20], [0.94, 0.74, 0.52, 34, 12, 4], [1, 0.9, 0.68, 40, 17, 0]];
  var COOL = [[0.44, 0.39, 0.51, 21, 12, 42], [0.68, 0.61, 0.62, 24, 15, 26], [0.92, 0.85, 0.77, 24, 17, 10], [1, 0.97, 0.9, 24, 19, 6]];
  var ELECTRIC = /^(modern_house|cinema|hospital|solar_panel|wind_turbine|generator|car|airplane|any_machine)$/;
  var tint = NOON.slice(), ringMul = [0, 0, 0, 0, 0, 0, 0, 0], ringAdd = [0, 0, 0, 0, 0, 0, 0, 0], moonlight = 0;
  var glows = [], glowing = 0;

  function packMul(c) { return (255 << 24 | Math.round(c[2] * 255) << 16 | Math.round(c[1] * 255) << 8 | Math.round(c[0] * 255)) >>> 0; }
  function packAdd(c) { return (255 << 24 | Math.round(c[5]) << 16 | Math.round(c[4]) << 8 | Math.round(c[3])) >>> 0; }
  function mix(out, a, b, k) { for (var i = 0; i < 6; i++) out[i] = a[i] + (b[i] - a[i]) * k; return out; }

  /* The colour of the hour. Evening and morning each have their own; under a full moon the night is brighter and more silver. */
  function hour() {
    var C = G.C, d = sky.dark, list = sky.t < C.DUSK ? MORNING : EVENING, i;
    if (d > 0.01 && sky.t > 60 && sky.t < C.DUSK - 20) list = DIMMED;
    moonlight = d < 0.6 || !G.skyNow ? 0 : clock.frame % 40 === 0 || !moonlight ? (0.5 - 0.5 * Math.cos(G.skyNow().moon * Math.PI * 2)) * (1 - 0.8 * sky.gray) : moonlight;
    if (d > 0.01) { i = Math.min(list.length, d * list.length); mix(tint, list[Math.floor(i)] || NIGHT, list[Math.floor(i) + 1] || NIGHT, i % 1); if (d > 0.6 && list !== DIMMED) mix(tint, tint, MOONLIT, moonlight * 0.8 * (d - 0.6) / 0.4); }
    else { mix(tint, NOON, NOON, 0); if (speed() < 30) if (sky.t > C.DUSK - 60) mix(tint, NOON, GOLD, smooth((sky.t - C.DUSK + 60) / 60)); else if (sky.t < C.DAWN + 40) mix(tint, NOON, DEW, 1 - smooth((sky.t - C.DAWN) / 40)); }
    dull(GRAY, sky.gray); dull(RAIN, sky.wet); dull(SNOWY, sky.snow);
    if (V.air) { V.air.tints(dull); if (V.air.state.now > 0.02) mix(tint, tint, V.air.FLASH, Math.min(1, V.air.state.now)); }      // lightning: for a moment the night is not there
  }
  function dull(c, k) {
    if (k < 0.02) return;
    for (var i = 0; i < 3; i++) { tint[i] *= 1 + (c[i] - 1) * k; tint[i + 3] += c[i + 3] * k; }
  }

  /* A light at x, y, in art pixels. Flames flicker: how far they reach goes up and down, and the edge of their light is never still. */
  function glow(x, y, r, cool, flicker, id) {
    if (x + r < see.x0 || x - r > see.x1 || y + r < see.y0 || y - r > see.y1) return;
    var g = glows[glowing] || (glows[glowing] = { x: 0, y: 0, r: 0, cool: 0, beat: 0, id: 0 }), n = flicker && !calm ? Math.floor(clock.now / 110) + (id || 0) % 53 : 0;
    glowing++;
    if (n) r *= 1 + 0.035 * Math.sin(n * 0.7 + id) + (G.hash(n, id, 8) - 0.5) * 0.09;
    g.x = Math.round(x); g.y = Math.round(y); g.r = Math.round(r * 2) / 2; g.cool = cool ? 4 : 0; g.beat = n; g.id = (id || 0) % 97;
  }
  function lampsOut() { var t = G.hereTown && G.hereTown(); return !!t && t.dark !== undefined && t.dark === Math.floor(G.S.tick / G.C.DAY); }      // a night for the stars
  function gatherLights() {
    var i, j, e, l, b, t, cool;
    glowing = 0;
    if (sky.dark < 0.18) return;
    for (i = 0; i < works.length; i++) {
      e = works[i]; b = e.o; t = e.trip;
      if (!e.lights || e.hid || (b.k === 'lamp' && lampsOut())) continue;
      cool = ELECTRIC.test(e.kind) || (b.k === 'lamp' && b.state === 1);
      if (t && t.on) vehicleLight(e, t);
      else if (e.lit && !LAP[b.k]) for (j = 0; j < e.lights.length; j++) { l = e.lights[j]; glow(e.px + l[0], e.py + l[1], l[2] * T * (b.k !== 'campfire' ? 1 : e.state === 3 ? 0.7 : b.state ? 0.4 : 1), cool, !cool && !e.home, e.id * 7 + j); }
    }
    for (i = 0; i < fires.length; i++) glow(fires[i].x, fires[i].y, 46, false, true, fires[i].id);
    for (i = 0; i < folk.length; i++) if (folk[i].out && /^(torch|oil_lamp|candle|lantern)$/.test(folk[i].p.tool)) glow(folk[i].x + (folk[i].p.dir === 3 ? 7 : -7), folk[i].y - Math.max(8, headAt(folk[i]) - 8), 38, false, true, folk[i].id);
    if (V.more) V.more.lights();
  }
  function vehicleLight(e, t) {
    if (e.k === 'car') glow(e.mid + t.x + (t.right ? 26 : -26), e.base + t.y - 4, 26, true, false, e.id);
    else if (e.k === 'rocket') { if (t.up < 400) glow(e.mid, e.base - t.up, 90, false, true, e.id); }
    else for (var j = 0; j < e.lights.length; j++) glow(e.px + e.lights[j][0] + t.x, e.py + e.lights[j][1] + t.y - t.up, e.lights[j][2] * T, e.k !== 'balloon', e.k === 'balloon', e.id);
  }

  /* One ring of one pool: a flattened disc, row by row, with an edge drawn by hand and not with a compass. */
  function pool(level, g) {
    var c = lamp.cell, rx = g.r / c * RING[level], ry = rx * 0.78, x = g.x / c - lamp.x, y = g.y / c - lamp.y, m = ringMul[level + g.cool], d = ringAdd[level + g.cool], w = (g.beat ? 1.25 : 0.8) / c, p = g.beat * 1.9 + g.id * 2.4 + level * 2, j, row, half, a, b;
    for (j = Math.ceil(y - ry); j <= y + ry; j++) {
      if (j < 0 || j >= lamp.h) continue;
      half = Math.sqrt(Math.max(0, 1 - (j - y) * (j - y) / (ry * ry))) * rx; row = j * lamp.w;
      a = Math.max(0, Math.round(x - half + w * Math.sin((j - y) * 0.52 * c + p))); b = Math.min(lamp.w, Math.round(x + half + w * Math.sin((j - y) * 0.43 * c - p * 1.3)));
      if (b > a) { lamp.mul.fill(m, row + a, row + b); lamp.add.fill(d, row + a, row + b); }
    }
  }
  function lampSize(w, h) {
    if (!lamp.cv) { lamp.cv = paper(w, h); lamp.cx = lamp.cv.getContext('2d', { willReadFrequently: true }); lamp.cv2 = paper(w, h); lamp.cx2 = lamp.cv2.getContext('2d', { willReadFrequently: true }); }
    lamp.cv.width = lamp.cv2.width = lamp.w = w; lamp.cv.height = lamp.cv2.height = lamp.h = h;
    lamp.mulIm = lamp.cx.createImageData(w, h); lamp.addIm = lamp.cx2.createImageData(w, h);
    lamp.mul = new Uint32Array(lamp.mulIm.data.buffer); lamp.add = new Uint32Array(lamp.addIm.data.buffer); lamp.sign = -1;
  }
  function wash(op, r, g, b) {                       // the whole view in one flat colour
    if (op === 'multiply' ? r + g + b > 764 : r + g + b < 1) return;
    cx.globalCompositeOperation = op; cx.fillStyle = 'rgb(' + Math.round(r) + ',' + Math.round(g) + ',' + Math.round(b) + ')'; cx.fillRect(0, 0, W, H);
    cx.globalCompositeOperation = 'source-over';
  }
  function drawLight() {
    var i, j, k, w, h, c, s, x, y, ink = [0, 0, 0, 0, 0, 0];
    if (V.woe) V.woe.air();                                                   // what falls, blows and smokes
    hour(); if (V.air && V.air.beams && atHome()) V.air.beams(V.kit.sheet(), sky.t < G.C.DUSK - 90 ? smooth(1 - Math.abs(sky.t - G.C.DAWN - 12) / 34) : smooth(1 - Math.abs(sky.t - G.C.DUSK + 14) / 44), sky.t > G.C.DUSK - 90);
    gatherLights();
    if (!glowing) { wash('multiply', tint[0] * 255, tint[1] * 255, tint[2] * 255); wash('lighter', tint[3], tint[4], tint[5]); return; }
    c = lamp.cell = W * H / (Z * Z) < 620000 ? 1 : 2; w = Math.ceil((see.x1 - see.x0) / c) + 2; h = Math.ceil((see.y1 - see.y0) / c) + 2;
    if (lamp.w !== w || lamp.h !== h) lampSize(w, h);
    lamp.x = Math.floor(see.x0 / c); lamp.y = Math.floor(see.y0 / c);      // on the land's own grid, so light does not swim when the view moves
    k = G.clamp((sky.dark - 0.12) * 1.6, 0, 1) * (1 - 0.95 * (V.air ? V.air.state.now || 0 : 0));           // next to lightning a lamp is nothing
    for (i = 0; i < 4; i++) {
      mix(ink, tint, WARM[i], k * (0.76 + 0.08 * i)); ringMul[i] = packMul(ink); ringAdd[i] = packAdd(ink);
      mix(ink, tint, COOL[i], k * (0.76 + 0.08 * i)); ringMul[i + 4] = packMul(ink); ringAdd[i + 4] = packAdd(ink);
    }
    s = [packMul(tint), packAdd(tint), ringMul[3], ringMul[0], lamp.x, lamp.y, c].reduce(more, glowing); for (j = 0; j < glowing; j++) s = more(more(more(more(s, glows[j].x), glows[j].y), glows[j].r * 2), glows[j].beat);
    if (s !== lamp.sign) {                             // most pictures are lit like the one before
      lamp.sign = s; lamp.mul.fill(packMul(tint)); lamp.add.fill(packAdd(tint));
      for (i = 0; i < 4; i++) for (j = 0; j < glowing; j++) pool(i, glows[j]);     // ring by ring over all lights, so that pools melt together
      lamp.cx.putImageData(lamp.mulIm, 0, 0); lamp.cx2.putImageData(lamp.addIm, 0, 0);
    }
    x = Math.round(lamp.x * c * Z) - left; y = Math.round(lamp.y * c * Z) - top; w = Math.round(w * c * Z); h = Math.round(h * c * Z);
    cx.globalCompositeOperation = 'multiply'; cx.drawImage(lamp.cv, x, y, w, h);
    cx.globalCompositeOperation = 'lighter'; cx.drawImage(lamp.cv2, x, y, w, h);
    if (k > 0.3) { cx.globalAlpha = k; for (j = 0; j < glowing; j++) if (glows[j].r > 18) put(halo(glows[j].cool), glows[j].x - 9, glows[j].y - 8); cx.globalAlpha = 1; }
    cx.globalCompositeOperation = 'source-over';
  }
  /* The air right around a lamp shines a little, too. */
  var halos = [];
  function halo(cool) {
    var c = halos[cool], g; if (c) return c; c = halos[cool] = paper(19, 17); g = c.getContext('2d');
    [[9, 8, cool ? '#0c0d0e' : '#150b02'], [6, 5.4, cool ? '#1c1d1c' : '#2a1804'], [3, 2.8, cool ? '#34342e' : '#4a2f0c']].forEach(function (q) { g.fillStyle = q[2]; for (var y = -8; y <= 8; y++) { var w = Math.floor(Math.sqrt(Math.max(0, 1 - y * y / q[1] / q[1])) * q[0]); if (Math.abs(y) <= q[1]) g.fillRect(9 - w, 8 + y, w * 2 + 1, 1); } }); return c;
  }
  function more(s, v) { return Math.imul(s ^ v, 16777619) + 2654435 | 0; }

  /* ================================================ bubbles, markers, names ================================================ */

  var picked = null, over = null;                   // {type, id} selected, and under the pointer
  var LETTERS = '"Pixelify Sans", ui-monospace, monospace';

  /* ---- spoken words: bubbles of one size on the screen, whatever the zoom ---- */
  var balloons = new Map(), tails = {}, talkers = [], talking = 0, arrangedFor = '', arrangedAt = 0;
  /* Words show at normal speed and 3x from zoom 2 up; the selected person's always do. Otherwise the little picture does the talking. */
  function wordy(r) { return !!r.sayText && ((speed() <= 3 && Z / dpr >= 1.9) || !!(picked && picked.type === 'person' && picked.id === r.id)); }

  function fit(words, room) {
    var lines = [''], i, n;
    for (i = 0; i < words.length; i++) { n = lines.length - 1; if (lines[n] && lines[n].length + 1 + words[i].length > room) lines.push(words[i]); else lines[n] += (lines[n] ? ' ' : '') + words[i]; }
    return lines;
  }
  /* At most three lines of about 22 letters, then narrowed for as long as that adds no line, so the block comes out even. */
  function wrap(text) {
    var words = text.slice(0, 90).trim().split(/\s+/), room = 22, lines = fit(words, room), less;
    while (lines.length > 3) lines = fit(words, ++room);
    for (;;) { less = fit(words, room - 1); if (room < 6 || less.length > lines.length) return lines; lines = less; room--; }
  }
  /* bw, bh: how large the bubble itself is; the picture has room for the shadow it throws on the world behind it. */
  function balloon(text, kind) {
    var key = kind + dpr + '|' + text, got = balloons.get(key), u = Math.max(1, Math.round(2 * dpr)), cloud = kind === 'think', c, g, lines, w = 0, line = Math.round(17 * dpr), cw, ch, i, shape;
    if (got) return got;
    if (balloons.size > 150) balloons.clear();
    c = paper(1, 1); g = c.getContext('2d'); g.font = '400 ' + Math.round(15 * dpr) + 'px ' + LETTERS; lines = wrap(text);
    lines.forEach(function (l) { w = Math.max(w, Math.ceil(g.measureText(l).width)); });
    cw = Math.ceil((w + (cloud ? 34 : 22) * dpr) / u); ch = Math.ceil((lines.length * line + (cloud ? 26 : 16) * dpr) / u);
    c.bw = cw * u; c.bh = ch * u; c.width = c.bw + 2 * u; c.height = c.bh + 2 * u; g.imageSmoothingEnabled = false; shape = (cloud ? cloudShape(cw, ch) : boxShape(cw, ch));
    g.fillStyle = 'rgba(27, 19, 40, 0.3)'; for (i = 0; i < ch; i++) { var a = 0, z = cw - 1; while (a < cw && shape.get(a, i) === '.') a++; while (z > a && shape.get(z, i) === '.') z--; if (a < cw) g.fillRect((a + 1) * u, (i + 2) * u, (z - a + 2) * u, u); }
    g.drawImage(shape.canvas(), 0, 0, c.bw, c.bh);
    g.font = '400 ' + Math.round(15 * dpr) + 'px ' + LETTERS; g.fillStyle = G.PAL.k; g.textBaseline = 'alphabetic';
    for (i = 0; i < lines.length; i++) g.fillText(lines[i], Math.round((c.bw - g.measureText(lines[i]).width) / 2), Math.round(c.bh / 2 - lines.length * line / 2 + i * line + 12.5 * dpr));
    balloons.set(key, c);
    return c;
  }
  /* White as paper, cooler and cooler toward the lower right, with a line around it that is light where the light comes from. thin: for what is only a few cells wide, one shade is enough. */
  function underlit(p, thin) {
    var x, y, d = p.d.slice(), w = p.w, h = p.h; function on(x, y) { return x >= 0 && y >= 0 && x < w && y < h && d[y * w + x] !== '.'; }
    for (y = 0; y < h; y++) for (x = 0; x < w; x++) {
      if (on(x, y)) p.set(x, y, thin ? (!on(x + 1, y) && on(x - 1, y) && on(x - 2, y) ? '1' : 'w') : !on(x, y + 1) || !on(x + 1, y) ? '2' : !on(x, y + 2) || !on(x + 2, y) || !on(x + 1, y + 1) ? '1' : 'w');
      else if (on(x, y - 1) || on(x - 1, y)) p.set(x, y, 'I'); else if (on(x, y + 1) || on(x + 1, y)) p.set(x, y, '4');
    }
    return p;
  }
  function boxShape(w, h) { return underlit(new G.Px(w, h).rect(4, 1, w - 8, h - 2, 'w').rect(2, 2, w - 4, h - 4, 'w').rect(1, 4, w - 2, h - 8, 'w')); }
  /* Bumps along all four sides, a large one and a small one in turn. */
  function cloudShape(w, h) {
    var p = new G.Px(w, h).rect(5, 5, w - 10, h - 10, 'w'), nx = Math.max(2, Math.round((w - 14) / 9.5)), ny = Math.max(1, Math.round((h - 14) / 9)), i, r, a;
    for (i = 0; i <= nx; i++) { r = i % 2 ? 4.6 : 5.8; a = 6.5 + (w - 14) * i / nx; p.disc(a, r + (i % 2 ? 1.6 : 0.7), r, 'w'); a = w - 1 - a; p.disc(a, h - (i % 2 ? 2.6 : 1.7) - r, r, 'w'); }
    for (i = 1; i < ny; i++) { r = i % 2 ? 4.6 : 5.6; a = 6.5 + (h - 14) * i / ny; p.disc(r + 0.8, a, r, 'w'); p.disc(w - 1.8 - r, a, r, 'w'); }
    return underlit(p);
  }
  /* A tail as long as it needs to be, in cells of the bubble: it leaves the bubble three cells above its lower edge, bends toward the speaker and ends in a point, TAIL.tip cells from its left side (or from its right side, when it is turned around).
     For a thought it is three puffs, one smaller than the other. */
  var TAIL = { w: 14, tip: 1, top: 9 };
  function tail(kind, n, turned) {
    var key = kind + n + (turned ? '<' : '>'), p, q, t, y, x, on;
    if (tails[key]) return tails[key];
    p = new G.Px(TAIL.w, n + 5);
    if (kind === 'think') [[0.14, 3, 2.3], [0.5, 2.3, 1.7], [0.84, 1.6, 1.2]].forEach(function (o) { p.oval(TAIL.top - (TAIL.top - TAIL.tip) * Math.pow(o[0], 1.5), 4 + n * o[0], o[1], o[2], 'w'); });
    else for (y = 0; y <= n + 3; y++) { t = Math.max(0, (y - 3) / n); x = TAIL.top - (TAIL.top - TAIL.tip) * Math.pow(t, 1.5); q = 0.6 + 2.3 * (1 - t); p.rect(Math.round(x - q), y, Math.max(y > n + 1 ? 1 : 2, Math.round(q * 2)), 1, 'w'); }
    if (turned) p = p.flip(); on = p.clone(); underlit(p, true);
    if (kind !== 'think') for (y = 0; y < 3; y++) for (x = 0; x < p.w; x++) p.set(x, y, on.get(x, y));          // where it leaves the bubble there is no line
    return (tails[key] = p.canvas());
  }

  /* Who is talking in view, the first to speak first. Whoever only mutters (soft) comes after all of them and has to look for a place. */
  function gatherTalk() {
    var i, j, r, names = '';
    talking = 0;
    for (i = 0; i < moving; i++) { r = movers[i]; if (r.type === 'person' && wordy(r)) talkers[talking++] = r; }
    talkers.length = talking;
    for (i = 1; i < talking; i++) { r = talkers[i]; for (j = i - 1; j >= 0 && (!r.soft === !talkers[j].soft ? talkers[j].sayAt > r.sayAt : !r.soft); j--) talkers[j + 1] = talkers[j]; talkers[j + 1] = r; }
    for (i = 0; i < talking; i++) names += talkers[i].id + ':' + talkers[i].sayAt + ' ';
    if (talking && (names !== arrangedFor || clock.now - arrangedAt > 500)) { arrangedFor = names; arrangedAt = clock.now; arrange(); }
  }
  var spotAt = { x: 0, y: 0, w: 0, h: 0, hx: 0, hy: 0 };
  /* Where a bubble goes for a given lean (how far along its foot the speaker is) and rise (how much higher it is hung), in device pixels. */
  function wordSpot(r, lean, rise) {
    var b = balloon(r.sayText, r.sayKind), o = spotAt, lo = margin.left * dpr + 3, hi = W - margin.right * dpr - 3 - b.bw, edge = 14 * dpr;
    o.w = b.bw; o.h = b.bh; o.hx = Math.round(r.x * Z) - left; o.hy = Math.round((r.y - headAt(r)) * Z) - top - Math.round(2 * dpr);
    o.x = Math.round(o.hx - edge - (b.bw - edge * 2) * lean); o.y = Math.round(o.hy - b.bh - 9 * dpr - rise);
    o.out = Math.max(0, lo - o.x) + Math.max(0, o.x - hi) + Math.max(0, 3 - o.y);
    o.x = Math.round(G.clamp(o.x, lo, Math.max(lo, hi))); o.y = Math.max(Math.round(margin.top * dpr) + 3, o.y);
    return o;
  }
  function overlap(a, x, y, w, h) { return Math.max(0, Math.min(a.x + a.w, x + w) - Math.max(a.x, x)) * Math.max(0, Math.min(a.y + a.h, y + h) - Math.max(a.y, y)); }
  /* How much of it lies behind the plates and panels of the page: V.kit.walls, in CSS pixels, kept by js/78-chatter-view.js. */
  function behind(o) { var l = V.kit.walls, n = 0, i; if (l) for (i = 0; i < l.length; i++) n += overlap(o, l[i].x * dpr, l[i].y * dpr, l[i].w * dpr, l[i].h * dpr); return n; }
  var LEANS = [0.5, 0.2, 0.8, 0, 1], laid = [];
  /* Hang each bubble where it covers neither an earlier one nor a face, keeping what it had when that is still good. */
  function arrange() {
    var i, j, k, l, r, q, o, cost, best, lift, gap = 5 * dpr;
    for (i = 0; i < talking; i++) {
      r = talkers[i]; best = 1e12; lift = r.sayKind === 'think' ? 26 : 20;
      for (l = 0; l < 6; l++) for (k = 0; k < LEANS.length; k++) {
        o = wordSpot(r, LEANS[k], l * lift * dpr);
        cost = o.out * 60 * dpr + behind(o) * (r.soft ? 200 : 6) + Math.abs(LEANS[k] - (r.way === undefined ? 0.5 : r.way)) * 900 * dpr + l * 700 * dpr + (r.fresh || (LEANS[k] === r.leanTo && l * lift * dpr === r.riseTo) ? 0 : 800 * dpr);
        for (j = 0; j < i; j++) cost += overlap(o, laid[j].x - gap, laid[j].y - gap, laid[j].w + gap * 2, laid[j].h + gap * 2) * (r.soft ? 200 : 14) + (l ? overlap(laid[j], o.hx - 8 * dpr, o.y + o.h, 16 * dpr, o.hy - o.y - o.h) * 30 : 0);          // and its tail does not go through somebody else's words
        for (j = 0; j < moving; j++) { q = movers[j]; if (q.type === 'person') cost += overlap(o, (q.x - 7) * Z - left, (q.y - headAt(q)) * Z - top, 14 * Z, 11 * Z) * 5; }
        if (cost < best) { best = cost; r.leanTo = LEANS[k]; r.riseTo = l * lift * dpr; }
      }
      if (r.fresh) { r.lean = r.leanTo; r.rise = r.riseTo; r.fresh = false; }
      o = wordSpot(r, r.leanTo, r.riseTo); l = laid[i] || (laid[i] = { x: 0, y: 0, w: 0, h: 0 }); l.x = o.x; l.y = o.y; l.w = o.w; l.h = o.h;
      r.over = 0; if (r.soft) r.over = Math.max(0, behind(o) - Math.min(o.w * o.h * 0.04, 55 * dpr * dpr)); if (r.soft) for (j = 0; j < i; j++) r.over += overlap(o, laid[j].x, laid[j].y, laid[j].w, laid[j].h);
    }
  }
  /* Would there be room for a few words over somebody? How much of other bubbles, of faces and of the edge it would cover at best, in CSS pixels, or 1e9 where there is no view of them. */
  function room(r, text) {
    var was = [r.sayText, r.sayKind], best = 1e9, i, k, l, o, n, q, gap = 4 * dpr; r.sayText = text; r.sayKind = 'say';
    for (l = 0; l < 4 && best > 0; l++) for (k = 0; k < LEANS.length; k++) {
      o = wordSpot(r, LEANS[k], l * 20 * dpr); n = o.out * o.h + behind(o) * 4; for (i = 0; i < talking; i++) if (laid[i] && talkers[i] !== r) n += overlap(o, laid[i].x - gap, laid[i].y - gap, laid[i].w + gap * 2, laid[i].h + gap * 2) * 4 + (l ? overlap(laid[i], o.hx - 8 * dpr, o.y + o.h, 16 * dpr, o.hy - o.y - o.h) * 4 : 0);
      for (i = 0; i < moving; i++) { q = movers[i]; if (q.type === 'person' && q !== r) n += overlap(o, (q.x - 7) * Z - left, (q.y - headAt(q)) * Z - top, 14 * Z, 11 * Z); } if (n < best) best = n;
    }
    r.sayText = was[0]; r.sayKind = was[1]; return best / dpr / dpr;
  }
  /* On which side of the head the tail comes down: where the bubble hangs, and if it hangs in the middle, in front of the face. */
  function sideOf(r, lean) { var d = r.p.dir; return lean > 0.5 ? -1 : lean < 0.5 ? 1 : d === 2 ? -1 : 1; }
  function drawWords(r) {
    var k = 1 - Math.exp(-clock.dt / 90), u = Math.max(1, Math.round(2 * dpr)), o, t, n, x, y, age = clock.now - r.sayAt, side, think = r.sayKind === 'think';
    r.lean += (r.leanTo - r.lean) * k; r.rise += (r.riseTo - r.rise) * k; side = sideOf(r, r.leanTo);
    o = wordSpot(r, r.lean, r.rise);
    r.wordsTop = (o.y + top) / Z;
    if (age < 60 && !calm) { cx.fillStyle = G.PAL[4]; cx.fillRect(o.hx - 8 * dpr, o.hy - 20 * dpr, 16 * dpr, 12 * dpr); cx.fillStyle = G.PAL.w; cx.fillRect(o.hx - 6 * dpr, o.hy - 18 * dpr, 12 * dpr, 8 * dpr); return; }
    cx.drawImage(balloon(r.sayText, r.sayKind), o.x, o.y);
    y = Math.round((r.y - headAt(r) + 7) * Z) - top; n = Math.max(3, Math.floor((y - o.y - o.h) / u)); t = tail(think ? 'think' : 'say', n, side < 0);          // the mouth is seven pixels below the hair
    x = Math.round(r.x * Z) - left + side * Math.round(6 * Z) - (side > 0 ? TAIL.tip : TAIL.w - 1 - TAIL.tip) * u; k = (side > 0 ? TAIL.top : TAIL.w - 1 - TAIL.top) * u; x = G.clamp(x + k, o.x + 6 * u, o.x + o.w - 7 * u) - k;
    cx.drawImage(t, x, o.y + o.h - 3 * u, t.width * u, t.height * u);
  }

  var plates = new Map();
  /* A name on a strip of slate, held by a cap of brass at both ends. */
  function plate(text) {
    var key = text + dpr, c = plates.get(key), g, w, u = Math.max(1, Math.round(dpr)) * 2, pad = Math.round(9 * dpr), h = Math.round(24 * dpr / u) * u, P = G.PAL;
    if (c) return c;
    if (plates.size > 200) plates.clear();
    c = paper(1, 1); g = c.getContext('2d'); g.font = '600 ' + Math.round(16 * dpr) + 'px ' + LETTERS;
    w = Math.ceil((g.measureText(text).width + pad * 2) / u) * u; c.width = w + u; c.height = h + u;
    g.fillStyle = 'rgba(27, 19, 40, 0.35)'; g.fillRect(u * 2, u * 2, w - u * 2, h - u); g.fillStyle = P.k; g.fillRect(u, 0, w - u * 2, h); g.fillRect(0, u, w, h - u * 2);
    g.fillStyle = P.I; g.fillRect(u, u, w - u * 2, h - u * 2); g.fillStyle = P[5]; g.fillRect(u, u, w - u * 2, u); g.fillRect(u, h - u * 2, w - u * 2, u);
    [u, w - u * 3].forEach(function (x) { g.fillStyle = P.d; g.fillRect(x, u, u * 2, h - u * 2); g.fillStyle = P.x; g.fillRect(x, u, u * 2, u); g.fillRect(x, u, u, h - u * 4); g.fillStyle = P.b; g.fillRect(x, h - u * 2, u * 2, u); });
    g.font = '600 ' + Math.round(16 * dpr) + 'px ' + LETTERS; g.fillStyle = P.w; g.textBaseline = 'alphabetic'; g.fillText(text, pad, Math.round(h / 2 + 5.5 * dpr));
    plates.set(key, c);
    return c;
  }
  function putPlate(text, x, y) {                    // centred under art pixel x, y, kept inside the window
    var c = plate(text), px = G.clamp(Math.round(x * Z) - left - (c.width >> 1), 2, W - c.width - 2), py = G.clamp(Math.round(y * Z) - top + Math.round(3 * dpr), 2, H - c.height - 2);
    cx.drawImage(c, px, py);
  }
  function drawBubble(r) {
    var age = clock.now - r.sayAt, side = sideOf(r, 0.5), think = r.sayKind === 'think', y = r.y - headAt(r) + 7 - TIP[1], x = side > 0 ? r.x + 6 - TIP[0] : r.x - 6 - (BW - 1 - TIP[0]);
    if (age < 70 && !calm) { cx.fillStyle = G.PAL[4]; dot(r.x + side * 14 - 4, y + 9, 8, 8); cx.fillStyle = G.PAL.w; dot(r.x + side * 14 - 3, y + 10, 6, 6); return; }   // it pops up in two steps
    if (age < 140 && !calm) y += 2;
    put(tiny[(think ? 'think' : 'say') + (side > 0 ? '' : 'Left')], x, y); put(r.sayPic, x + (side > 0 ? 7 : 5), y + 2);
  }
  /* The place of whatever is selected or pointed at: {x, y, w, h} in art pixels, or null when it is gone. */
  var box = { x: 0, y: 0, w: 0, h: 0, name: '', person: null };
  function whereIs(what) {
    var r, e;
    if (!what) return null;
    box.person = null;
    if (what.type === 'beast') return V.herds ? V.herds.box(what.id, box) : null;
    if (what.type === 'person') {
      r = folkBy.get(what.id); if (!r) return null;
      box.person = r; box.name = r.p.name; e = r.out ? null : r.place;
      if (e) { box.x = e.px; box.y = e.py; box.w = e.pw; box.h = e.ph; } else { box.x = r.x - 8; box.y = r.y - headAt(r); box.w = 16; box.h = headAt(r); }
      return box;
    }
    if (what.type === 'animal') { r = beastBy.get(what.id); if (!r) return null; box.x = r.x - r.w / 2; box.y = r.y - r.h - r.up; box.w = r.w; box.h = r.h; box.name = G.cap(r.p.k); return box; }
    e = things.get(what.id); if (!e || e.type !== what.type) return null;
    box.x = e.px; box.y = e.py; box.w = e.pw; box.h = e.ph;
    if (e.trip && e.trip.on) { box.x += e.trip.x; box.y += e.trip.y - e.trip.up; }
    box.name = e.type === 'node' ? (G._.nodeName ? G._.nodeName(e.o) : G.NODE[e.k] ? G.NODE[e.k].name : e.k) : buildName(e.o) + fuelName(e.o);          // and how much is left of it, when it is not much: js/28-gone.js
    return box;
  }
  function fuelName(b) { var f = G._.fuelLeft ? G._.fuelLeft(b) : null; return f === null ? '' : f <= 0 ? ', no fuel' : ', fuel ' + Math.max(1, Math.round(f * 100)) + '%'; }
  function buildName(b) {
    if (b.k === 'site') return G.nameOf(b.what) + ', being built';
    if (b.k === 'idol' && V.more) return V.more.nameOf(b);
    return b.k === 'stock' ? 'Stores' : b.k === 'lamp' ? 'Lamp' : b.k === 'pole' ? 'Wire pole' : G.nameOf(b.k);
  }
  function corners(b) {
    var a = 1 + (Math.floor(clock.now / 420) % 2), x0 = b.x - a, y0 = b.y - a, x1 = b.x + b.w + a, y1 = b.y + b.h + a, i;
    for (i = 0; i < 2; i++) {                        // ink first, then gold a pixel inside it
      cx.fillStyle = i ? G.PAL.v : G.PAL.k; var p = i ? 0 : 1, q = 2 * p;
      dot(x0 - p, y0 - p, 5 + q, 1 + q); dot(x0 - p, y0 - p, 1 + q, 5 + q); dot(x1 - 5 - p, y0 - p, 5 + q, 1 + q); dot(x1 - 1 - p, y0 - p, 1 + q, 5 + q);
      dot(x0 - p, y1 - 1 - p, 5 + q, 1 + q); dot(x0 - p, y1 - 5 - p, 1 + q, 5 + q); dot(x1 - 5 - p, y1 - 1 - p, 5 + q, 1 + q); dot(x1 - 1 - p, y1 - 5 - p, 1 + q, 5 + q);
    }
  }
  function drawMarks() {
    var i, r, b;
    for (i = 0; i < moving; i++) { r = movers[i]; if (r.type === 'person' && r.sayId && !wordy(r)) drawBubble(r); }
    gatherTalk();
    for (i = 0; i < talking; i++) if (talkers[i].soft && !talkers[i].over) drawWords(talkers[i]); for (i = 0; i < talking; i++) if (!talkers[i].soft) drawWords(talkers[i]);          // a real conversation is never covered
    b = whereIs(picked);
    if (b) {
      if (b.person) {
        r = b.person; i = r.out && r.sayId && wordy(r) ? b.y - r.wordsTop + 8 : 9;            // over the words if there are any; a bubble with a picture hangs beside the head
        put(tiny.arrow, b.x + b.w / 2 - 5, b.y - i - (Math.floor(clock.now / 260) % 2) * 2);
        putPlate(b.name, b.x + b.w / 2, b.y + b.h + 1);
      } else { corners(b); putPlate(b.name, b.x + b.w / 2, b.y + b.h + 3); }
    }
    if (over && !hand.down && !(picked && picked.id === over.id)) { b = whereIs(over); if (b) putPlate(b.name, b.x + b.w / 2, b.y + b.h + 1); }
    pointHome(); if (V.mark) drawMark(V.mark);
  }
  /* A place somebody has asked for, such as where a person died: {x, y: on the planet, text}. A ring on the ground and a pin that can be seen from every side. */
  V.mark = null;
  function drawMark(m) {
    var x = G.P.dx(G.P.wrap(originX()), m.x) * T * Z - left, y = (m.y - originY()) * T * Z - top, k = 3 * dpr, i, a, r = 9 + (calm ? 0 : Math.sin(clock.now / 500) * 1.2), p; if (x < -300 || y < -300 || x > W + 300 || y > H + 300) return;
    if (!tiny.gravestone) tiny.gravestone = G.Px.rows(['..kkkkkkk..', '.kwwwwwwsk.', 'kwwwwwwwwsk', 'kwwkkkkkwsk', 'kwkoooookwk', 'kwkokkkokwk', 'kwkoooookwk', 'kwkokkkokwk', 'kwkoooookwk', 'kswkkkkkwsk', '.kswwwwssk.', '..kkswskk..', '....ksk....', '....ksk....', '.....k.....']).canvas();
    for (i = 0; i < 24; i++) { a = i / 24 * 6.2832; cx.fillStyle = i & 1 ? G.PAL.k : G.PAL.x; cx.fillRect(Math.round(x + Math.cos(a) * r * 1.5 * Z - k / 2), Math.round(y + Math.sin(a) * r * 0.7 * Z - k / 2), Math.round(k), Math.round(k)); }
    p = calm ? 0 : Math.abs(Math.sin(clock.now / 420)) * 4 * dpr; cx.drawImage(tiny.gravestone, Math.round(x - 5.5 * k), Math.round(y - 15 * k - p), Math.round(11 * k), Math.round(15 * k));
    p = plate(m.text); cx.drawImage(p, G.clamp(Math.round(x - p.width / 2), 2, W - p.width - 2), Math.round(y + 0.7 * r * Z + 5 * dpr));
  }
  /* When the village is out of sight, a pin at the edge of the view points to it and says how far it is on foot. A click brings the view back. */
  var guide = { on: false, x: 0, y: 0 };
  function pointHome() {
    if (guide.land !== M || clock.frame % 40 === 0) { guide.to = heart(); guide.land = M; }                  // to where a click on the pin leads: the camp, or wherever most of them live by now
    var c = guide.to, x = c.x * T * Z - left, y = c.y * T * Z - top, mx = middleX(), my = middleY(), hw = (W - (margin.left + margin.right) * dpr) / 2 - 46 * dpr, hh = (H - (margin.top + margin.bottom) * dpr) / 2 - 64 * dpr, dx = x - mx, dy = y - my, k, far, text, p;
    guide.on = false; if (G.S.people.length < 1 || G.dist(cam.x, cam.y, c.x, c.y) < 24 || (Math.abs(dx) < hw + 60 * dpr && Math.abs(dy) < hh + 90 * dpr)) return;
    k = Math.min(hw / Math.max(1, Math.abs(dx)), hh / Math.max(1, Math.abs(dy))); guide.on = true; guide.x = mx + dx * k; guide.y = my + dy * k + 14 * dpr;
    far = G.dist(cam.x, cam.y, c.x, c.y) / G.P.STEP; text = far < 0.95 ? Math.max(1, Math.round(far * 10)) + (far < 0.15 ? ' hour away' : ' hours away') : Math.round(far) + (far < 1.5 ? ' day away' : ' days away');
    if (!tiny.pin) tiny.pin = G.Px.rows(['..kkkkk..', '.krrrrsk.', 'krrkkkrsk', 'krkwwwkrk', 'krkwwwkrk', 'kqrkkkrrk', '.kqrrrrk.', '..kqrrk..', '...kqk...', '...kqk...', '....k....']).canvas();
    k = 2 * dpr; p = calm ? 0 : Math.abs(Math.sin(clock.now / 420)) * 3 * dpr;
    cx.drawImage(tiny.pin, Math.round(guide.x - 4.5 * k), Math.round(guide.y - 11 * k - p), Math.round(9 * k), Math.round(11 * k));
    p = plate(text); cx.drawImage(p, G.clamp(Math.round(guide.x - p.width / 2), 2, W - p.width - 2), Math.round(guide.y + 4 * dpr));
  }

  /* ================================================ one frame ================================================ */

  function firstFoot(list, y) {                      // index of the first entry whose feet are at y or below it
    var a = 0, b = list.length, m;
    while (a < b) { m = (a + b) >> 1; if (list[m].foot < y) a = m + 1; else b = m; }
    return a;
  }
  function gone(b) { return b.state === 1 && b.until > 1e11 && b.k !== 'rocket'; }          // on a journey: js/48-travel.js
  function away(e) { return (e.trip && e.trip.on) || gone(e.o); }
  /* One thing after the other. If one of them cannot be drawn it is missing from the picture, and all others are there: js/05-faults.js */
  function layer(f, a) { try { f(a); } catch (e) { mend(e, 'the picture'); } }
  function apart(f, no) { try { return f(); } catch (e) { mend(e, 'another view'); return no; } }          // the sky, the map: a view of its own, which says whether it has drawn everything
  function mend(e, what) { G.fault(e, what); cx.restore(); cx.globalAlpha = 1; cx.globalCompositeOperation = 'source-over'; cx.setTransform(1, 0, 0, 1, 0, 0); cx.imageSmoothingEnabled = false; }
  function oneThing(e) { try { drawThing(e); } catch (err) { mend(err, 'the picture of ' + (e.k || 'a thing')); } V.stats.drawn++; }
  function oneMover(r) { try { drawMover(r); } catch (err) { mend(err, 'the picture of ' + (r.type || 'somebody')); } }
  function drawFlat() {
    for (var i = firstFoot(lie, see.y0 - 4), e; i < lie.length; i++) {
      e = lie[i]; if (e.foot > see.y1 + 60) break;
      if (!e.hid && e.x < see.x1 && e.x + e.w > see.x0 && e.y < see.y1) oneThing(e);
    }
    for (i = 0; i < works.length; i++) if (away(works[i])) vehicleShade(works[i]);
    if (V.woe) V.woe.ground();                                                // cracks, ash, water in the street
  }
  function drawMover(r) { V.stats.drawn++; if (r.type === 'boat') V.boats.voyage(r); /* with everybody in it: js/77-boats-view.js */ else if (r.type === 'person') drawPerson(r); else if (r.type === 'animal') drawBeast(r); else if (r.type === 'prop') r.draw(r); else drawVehicle(r.e); }
  function drawStanding() {
    var i = firstFoot(stand, see.y0 - 4), j = 0, e;
    for (; i < stand.length; i++) {
      e = stand[i];
      if (e.foot > see.y1 + TALL) break;
      if (e.hid || e.x > see.x1 || e.x + e.w < see.x0 || e.y > see.y1 || (away(e) && e.k !== 'rocket')) continue;
      while (j < moving && movers[j].foot <= e.foot) oneMover(movers[j++]);
      if (away(e)) put(G._.buildArt('rocket', { frame: Math.floor(clock.life / 500) % 4, season: e.season, night: e.lit, state: 2, v: e.o.v || 0 }), e.px, e.py); else          // it is gone, but its tower and the pad are not
      oneThing(e);
    }
    while (j < moving) oneMover(movers[j++]);
  }
  /* Vehicles on the ground take their place among the people; those in the air are drawn over everything. */
  function moveVehicles(dt) {
    var i, e, t;
    for (i = 0; i < works.length; i++) {
      e = works[i]; travel(e, dt); t = e.trip;
      if (t && t.on && t.up < 2) { t.ride.foot = e.base + t.y - 2; movers[moving++] = t.ride; }
    }
    if (V.more) V.more.move(dt);                       // what living together adds: js/71-society-view.js
  }
  function drawAloft() {
    for (var i = 0; i < works.length; i++) if (away(works[i]) && works[i].trip && works[i].trip.up >= 2) drawVehicle(works[i]); if (V.aloft) V.aloft();          // whoever flies to another town: js/79-travel-view.js
  }
  function drawAir() {
    var i, e, late = sky.dark > 0.5;
    for (i = 0; i < works.length; i++) {
      e = works[i];
      if (e.hid || away(e) || e.x > see.x1 + 20 || e.x + e.w < see.x0 - 20 || e.y - 40 > see.y1 || e.y + e.h < see.y0) continue;
      if (e.smoke) drawSmoke(e);
      if (e.asleep && !OPEN_BEDS[e.k] && late) drawSleep(e.px + e.pw * 0.62, e.py + 6, e.turn);
    }
  }

  function atHome() { return see.x1 > 0 && see.y1 > 0 && see.x0 < M.w * T && see.y0 < M.h * T; }     // is any of the village's own land in view?
  V.stats = { ms: 0, worst: 0, drawn: 0, frames: 0 };
  V.draw = function (alpha, now) {
    var began = performance.now(), dt, i;
    if (!cv) return;
    if (now === undefined) now = began;
    if (alpha === undefined) alpha = 1;
    clock.dt = dt = G.clamp(now - clock.now, 0, 100); clock.now = now; clock.frame++;
    if (!ready()) { cx.fillStyle = VOID; cx.fillRect(0, 0, W, H); return; }
    clock.n = speed(); clock.soft = clock.n ? 1 + Math.log(clock.n) * 0.42 : 0;                      // how many times as fast time really runs, and what the wind in the trees makes of it
    clock.pace = clock.n > 3 ? 3 + Math.log(clock.n / 3) * 0.42 : clock.n; clock.life += dt * clock.pace; beatAll(dt);          // smoke, rain and voices keep up as long as an eye and an ear can
    if (G.sky && G.sky.on && (readSky(alpha), apart(function () { return G.sky.frame(W, H, dpr, dt, margin, sky, calm); }, false))) { V.stats.frames++; return; }      // looking up: js/73-sky-view.js
    if (G.far && G.far.on && (readSky(alpha), apart(function () { return G.far.frame(cx, W, H, dpr, dt, now, margin, sky.season, calm); }, true))) { V.stats.frames++; if (G.far.landing && G.far.landing()) landingWork(Math.max(performance.now() + 3, began + 10)); else if (performance.now() - began < 7) spare(began, true); return; }
    V.stats.drawn = moving = 0;
    readSky(alpha); layer(tendThings); layer(moveFolk, alpha); layer(whoWorks); moveCamera(dt); layer(moveBeasts, alpha); layer(moveVehicles, dt); sortMovers(); layer(moveBits, dt * Math.min(2.4, clock.pace)); layer(shedLeaf);
    if (V.woe && (i = V.woe.shake())) { left += i[0]; top += i[1]; look(); }
    cx.imageSmoothingEnabled = false;
    if (left < 0 || top < 0 || left + W > M.w * T * Z || top + H > M.h * T * Z) { cx.fillStyle = VOID; cx.fillRect(0, 0, W, H); listAround(); } else around.length = 0;
    if ((G.S.trips && G.S.trips.length) || (G.S.battles && G.S.battles.length)) { layer(moveTravelers, dt); sortMovers(); } else rovers.length = fires.length = 0;
    if (!atHome() && (coming >= 0 || sky.season !== shown)) { coming = -1; shown = sky.season; }          // far from any town it is the season of that place, at once: nothing here has to fade
    if (around.length) { layer(drawWildGround, dt); layer(drawWildThings, false); }
    if (atHome()) layer(drawLand, dt);
    layer(drawFlat); layer(drawStanding);
    if (around.length) layer(drawWildThings, true); layer(drawBits, false); layer(drawAir); layer(drawAloft); layer(drawCloudShadows); layer(drawFlock, dt); if (around.length) layer(drawWildMist, dt); if (atHome()) layer(drawMist, dt); layer(drawWeather); layer(drawLight); if (V.air) layer(V.air.light); layer(drawFireflies);
    if (sky.dark > 0.5) for (i = 0; i < works.length; i++) if (works[i].k === 'campfire' && !works[i].o.state && !works[i].hid) drawEmbers(works[i]);
    layer(drawBits, true); layer(drawMarks); layer(hover);
    now = performance.now() - began;
    V.stats.ms += (now - V.stats.ms) * 0.05; V.stats.worst = Math.max(V.stats.worst, now); V.stats.frames++;
    if (now - landed < 0) landed = -9999;
    spare(began, false);
  };
  /* What is left of this picture's sixtieth of a second goes into what will be needed soon. When there is nothing left, a little is still done every now and then. */
  function landingWork(end) { if (V.soon(originX() + M.camp.x + 0.5, originY() + M.camp.y + 0.5, end) && performance.now() < end) idleWork(end - performance.now()); }          // on the flight to a town, that town comes first
  function spare(began, away) {
    var from = clock.now > 0 && began - clock.now >= 0 && began - clock.now < 60 ? clock.now : began, spent = performance.now() - from;          // the ticks before it count as well
    if (spent < 9) idleWork(Math.min(4, 12 - spent), away); else if (clock.frame % 3 === 0) idleWork(1.5, away);
    if (!away && G.far && performance.now() - from < 9) G.far.idle(2);
  }

  /* Everything that was worked out for the world before is thrown away, and the view goes to where the people are. */
  function rebuild() {
    var i, c = calm, was0 = M && world === G.S ? { x: originX(), y: originY() } : null, dx = 0, dy = 0;
    var held = was0 ? picked : null, kept;
    if (was0) putAway(); else { homes.clear(); wilds.clear(); }
    world = G.S; M = (G.town && G.town(G.focus) && G.town(G.focus).map) || world.map; calm = c;
    if (was0) { dx = G.P.dx(G.P.wrap(originX()), G.P.wrap(was0.x)); dy = was0.y - originY(); }
    cols = Math.ceil(M.w / PW); rows = Math.ceil(M.h / PH);
    lands = [null, null, null, null];
    kept = homes.has(M) ? homes.get(M).pics : null; if (homes.has(M)) takeOut(homes.get(M)); else mist = newSheet();
    ghost = newSheet(); parted.on = false;
    wisps.length = 0; for (i = 0; i < 6; i++) wisps.push({ on: false, t: 0, x: 0, y: 0, w: 0, h: 0 });
    was.seen = Uint8Array.from(M.seen); was.t = Uint8Array.from(M.t); was.wear = Uint8Array.from(M.wear, wearKind);
    readSky(1); shown = sky.season; coming = -1; rehearsed = -1;
    wilds.forEach(function (w) { w.looked = false; });
    things.clear(); stand.length = lie.length = works.length = 0; folk.length = 0; folkBy.clear(); beasts.length = 0; beastBy.clear(); movers.length = moving = 0;
    for (i = 0; i < bits.length; i++) bits[i].on = false;
    birds.on = false; picked = over = null; chased = null; trip.on = glide.on = zooming.on = false;
    sky.wet = world.sky && world.sky.kind === 'rain' ? 1 : 0; sky.snow = world.sky && world.sky.kind === 'snow' ? 1 : 0; sky.gray = world.sky && world.sky.kind !== 'clear' ? 1 : 0;
    if (kept) kept.forEach(function (e, id) { if (e.type === 'build' && e.k && e.k !== e.o.k) return; e.trip = null; things.set(id, e); hideInMist(e); resort = true; });       // what was finished meanwhile gets a new picture, and no dust
    artUntil = performance.now() + 8; syncThings(); artUntil = 0;
    listSizes(); homeAt = -1; roving.clear();
    if (was0) { cam.x += dx; cam.y += dy; picked = held; aim(); return; }       // another town: the view stays where it is on the planet
    Z = chosen ? nearestSize(Z) : usualSize();
    c = heart(); cam.x = c.x; cam.y = c.y; aim();
  }
  G.on('focus', function () { if (world && world === G.S) rebuild(); });
  /* Whoever scrolls into another town's land has that town's life around them. */
  function changeTown() {
    var q = G.P.land(cam.x + originX(), cam.y + originY()), t = G.P.townAt(q.cx, q.cy);
    if (t && t.id !== G.focus) G.focusTown(t.id);
  }
  function ready() {
    if (!G.S || !G.S.map) return false;
    if (!tiny) drawTiny();
    if (G.S !== world) rebuild(); else if (clock.frame % 15 === 0 && !trip.on && G.S.towns.length > 1 && !(G.far && G.far.on)) changeTown();
    return true;
  }

  /* ================================================ the pointer ================================================ */

  var hand = { down: false, x: 0, y: 0, moved: false, at: 0, vx: 0, vy: 0, id: 0, touch: false };
  var pinch = { on: false, dist: 1, z: 1, wx: 0, wy: 0 }, fingers = new Map(), mouse = { x: -1, y: -1, fresh: false }, lastTap = { at: 0, x: 0, y: 0 }, wheel = { sum: 0, at: 0 };

  function place(ev) { var r = cv.getBoundingClientRect(); return { x: (ev.clientX - r.left) * (W / Math.max(1, r.width)), y: (ev.clientY - r.top) * (H / Math.max(1, r.height)) }; }
  function onDown(ev) {
    if (ev.button > 0 || !world) return;
    var p = place(ev);
    if (G.far && G.far.on) { fingers.set(ev.pointerId, p); if (fingers.size === 2) { farPinch = spread(); G.far.up(-1, -1, true); } else G.far.down(p.x / dpr, p.y / dpr); if (cv.setPointerCapture) try { cv.setPointerCapture(ev.pointerId); } catch (e) { /* gone already */ } return; }
    if (cv.setPointerCapture) try { cv.setPointerCapture(ev.pointerId); } catch (e) { /* a pointer that is already gone */ }
    fingers.set(ev.pointerId, p); trip.on = glide.on = false;
    if (fingers.size === 2) { startPinch(); return; }
    hand.down = true; hand.moved = false; hand.id = ev.pointerId; hand.x = p.x; hand.y = p.y; hand.sx = p.x; hand.sy = p.y; hand.at = ev.timeStamp; hand.vx = hand.vy = 0; hand.touch = ev.pointerType === 'touch';
  }
  function onMove(ev) {
    if (!world) return;
    var p = place(ev), f = fingers.get(ev.pointerId), dt;
    if (G.far && G.far.on) { if (f) { f.x = p.x; f.y = p.y; } if (fingers.size === 2) { if (G.far.pinch(farPinch, spread())) farPinch = spread(); return; } cv.style.cursor = G.far.drag(p.x / dpr, p.y / dpr) || 'grab'; return; }
    if (!f) { if (ev.pointerType !== 'touch') { mouse.x = p.x; mouse.y = p.y; mouse.fresh = true; } return; }
    f.x = p.x; f.y = p.y;
    if (pinch.on) { movePinch(); return; }
    if (!hand.down || ev.pointerId !== hand.id) return;
    if (!hand.moved && G.dist(p.x, p.y, hand.sx, hand.sy) > (hand.touch ? 9 : 5) * dpr) { hand.moved = true; chased = rover = null; cv.style.cursor = 'grabbing'; hand.x = p.x; hand.y = p.y; }
    if (!hand.moved) return;
    dt = Math.max(1, ev.timeStamp - hand.at); hand.at = ev.timeStamp;
    hand.vx += ((p.x - hand.x) / dt - hand.vx) * 0.4; hand.vy += ((p.y - hand.y) / dt - hand.vy) * 0.4;
    cam.x -= (p.x - hand.x) / (T * Z); cam.y -= (p.y - hand.y) / (T * Z); hand.x = p.x; hand.y = p.y; aim();
  }
  function onUp(ev) {
    var f = fingers.get(ev.pointerId);
    if (!f) return;
    if (G.far && G.far.on) { fingers.delete(ev.pointerId); if (!fingers.size && ev.type !== 'pointercancel') G.far.up(f.x / dpr, f.y / dpr); return; }
    fingers.delete(ev.pointerId);
    if (pinch.on) { if (fingers.size < 2) endPinch(); return; }
    if (!hand.down || ev.pointerId !== hand.id) return;
    hand.down = false; cv.style.cursor = 'grab';
    if (ev.type === 'pointercancel') return;
    if (!hand.moved) { tap(f.x, f.y, ev.timeStamp); return; }
    if (ev.timeStamp - hand.at < 60 && !calm) { glide.on = true; glide.x = cam.x - hand.vx * 190 / (T * Z); glide.y = cam.y - hand.vy * 190 / (T * Z); }   // let go while moving: it glides on a little
  }
  var farPinch = 1;
  function spread() { var f = twoFingers(); return Math.max(10, G.dist(f[0].x, f[0].y, f[1].x, f[1].y)); }
  function twoFingers() { var a = [], it = fingers.values(); a.push(it.next().value, it.next().value); return a; }
  function startPinch() {
    var f = twoFingers(), mx = (f[0].x + f[1].x) / 2, my = (f[0].y + f[1].y) / 2;
    pinch.on = true; hand.down = false; zooming.on = false; pinch.dist = Math.max(10, G.dist(f[0].x, f[0].y, f[1].x, f[1].y)); pinch.z = Z;
    pinch.wx = (mx + left) / (T * Z); pinch.wy = (my + top) / (T * Z); pinch.mx = mx; pinch.my = my;
  }
  function movePinch() {
    if (fingers.size < 2) return;
    var f = twoFingers(), mx = (f[0].x + f[1].x) / 2, my = (f[0].y + f[1].y) / 2;
    Z = G.clamp(pinch.z * G.dist(f[0].x, f[0].y, f[1].x, f[1].y) / pinch.dist, sizes[0], sizes[sizes.length - 1]); pinch.mx = mx; pinch.my = my;
    if (G.dist(mx, my, W / 2, H / 2) >= 0 && chased === null) { cam.x = pinch.wx - (mx - middleX()) / (T * Z); cam.y = pinch.wy - (my - middleY()) / (T * Z); }
    aim();
  }
  function endPinch() { pinch.on = false; chosen = true; startZoom(nearestSize(Z), 160, pinch.mx, pinch.my); fingers.clear(); }

  function onWheel(ev) {
    ev.preventDefault();
    if (!world) return;
    var p = place(ev), d = ev.deltaY * (ev.deltaMode === 1 ? 33 : ev.deltaMode === 2 ? 400 : 1) * (ev.ctrlKey ? 5 : 1), now = ev.timeStamp;
    if (G.far && G.far.on) { G.far.wheel(d, p.x / dpr, p.y / dpr, now); return; }
    if (d * wheel.sum < 0 || now - wheel.at > 400) wheel.sum = 0;
    wheel.sum += d;
    if (Math.abs(wheel.sum) < 50 || now - wheel.at < 110) return;       // a touchpad sends many small ones: gather them into steps
    zoomStep(wheel.sum < 0 ? 1 : -1, p.x, p.y); wheel.sum = 0; wheel.at = now;
  }

  function tap(sx, sy, at) {
    var hit = find(sx, sy, hand.touch), twice = at - lastTap.at < 380 && G.dist(sx, sy, lastTap.x, lastTap.y) < 26 * dpr;
    lastTap.at = twice ? 0 : at; lastTap.x = sx; lastTap.y = sy;
    if (twice && picked && picked.type === 'person') { V.follow(picked.id); return; }
    if (guide.on && Math.abs(sx - guide.x) < 40 * dpr && sy > guide.y - 30 * dpr && sy < guide.y + 30 * dpr) { V.home(); return; }
    V.select(hit); G.emit('pick', hit);
  }
  /* What is at this device pixel? People win over buildings, buildings over animals, animals over plants and rocks. */
  function find(sx, sy, touch) {
    var x = (sx + left) / Z, y = (sy + top) / Z, pad = Math.max(3, (touch ? 14 : 7) * dpr / Z), best = null, near = 1e9, i, r, d, e, soft = null;
    for (i = 0; i < moving; i++) {
      r = movers[i]; if (r.type !== 'person') continue;
      d = Math.max(0, Math.abs(x - r.x) - 6) + Math.max(0, r.y - headAt(r) - y, y - r.y);
      if (d <= pad && d + Math.abs(x - r.x) * 0.1 < near) { near = d + Math.abs(x - r.x) * 0.1; best = r; }
    }
    if (!best) for (i = 0; i < rovers.length; i++) { r = rovers[i]; if (r.type !== 'prop' && Math.abs(x - r.x) < (r.type === 'boat' ? 26 : 8) + pad && y < r.y + 6 && y > r.y - 34) return r.type === 'boat' ? { type: 'ship', id: r.id } : { type: 'person', id: r.id }; }
    if (best) return { type: 'person', id: best.id };
    if (V.herds && (e = V.herds.at(x, y, pad))) return e;                      // an animal in its pen lies in front of the pen
    for (i = 0; i < works.length; i++) {
      e = works[i]; if (e.hid) continue;
      r = e.trip && e.trip.on ? e.trip : null; d = outside(e, x - (r ? r.x : 0), y - (r ? r.y - r.up : 0));
      if (d === 0 && (!best || e.foot >= best.foot) && solidAt(e, x - (r ? r.x : 0), y - (r ? r.y - r.up : 0))) best = e; else if (d <= pad * 0.5 && !soft) soft = e;
    }
    if (best || soft) return { type: 'build', id: (best || soft).id };
    near = 1e9;
    for (i = 0; i < beasts.length; i++) {
      r = beasts[i]; d = Math.max(0, Math.abs(x - r.x) - r.w / 2) + Math.max(0, r.y - r.up - r.h - y, y - r.y + r.up);
      if (d <= pad && d < near) { near = d; best = r; }
    }
    if (best) return { type: 'animal', id: best.id };
    best = nodeAt(stand, x, y) || nodeAt(lie, x, y);
    return best ? { type: 'node', id: best.id } : null;
  }
  function outside(e, x, y) { return Math.max(0, e.px - x, x - e.px - e.pw) + Math.max(0, e.py - y, y - e.py - e.ph); }
  function nodeAt(list, x, y) {
    var i, e, best = null;
    for (i = firstFoot(list, y - 6); i < list.length && list[i].foot < y + TALL; i++) {
      e = list[i]; if (e.type === 'node' && !e.hid && outside(e, x, y) <= 1 && (e.ph < 20 || solidAt(e, x, y))) best = e;        // the last is the one in front
    }
    return best;
  }
  /* Is there really something drawn here, not just the empty corner of a picture? */
  function solidAt(e, x, y) {
    try { return e.img.getContext('2d').getImageData(Math.floor(x - e.x), Math.floor(y - e.y), 1, 1).data[3] > 200; } catch (err) { return true; }
  }

  function hover() {                                 // once per frame at most, and only after the pointer or the world moved
    if (mouse.x < 0 || hand.down || (!mouse.fresh && clock.frame % 8)) return;
    mouse.fresh = false;
    var hit = find(mouse.x, mouse.y, false);
    over = hit && (hit.type === 'person' || hit.type === 'build') ? hit : null;
    if (hit && hit.type === 'beast') over = hit;
    cv.style.cursor = hit ? 'pointer' : 'grab';
  }

  /* ================================================ what others may call ================================================ */

  V.init = function (canvas) {
    cv = canvas; cx = cv.getContext('2d', { alpha: false });
    cv.style.touchAction = 'none'; cv.style.cursor = 'grab';
    calm = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    cv.addEventListener('pointerdown', onDown); cv.addEventListener('pointermove', onMove); cv.addEventListener('pointerup', onUp); cv.addEventListener('pointercancel', onUp);
    cv.addEventListener('pointerleave', function () { mouse.x = -1; over = null; });
    cv.addEventListener('wheel', onWheel, { passive: false });
    cv.addEventListener('contextmenu', function (ev) { ev.preventDefault(); });
    window.addEventListener('resize', V.resize);
    if (window.ResizeObserver) new ResizeObserver(V.resize).observe(cv);
    if (document.fonts && document.fonts.addEventListener) document.fonts.addEventListener('loadingdone', function () { plates.clear(); balloons.clear(); });
    V.resize();
  };
  V.resize = function () {
    if (!cv) return;
    var r = window.devicePixelRatio || 1, w = Math.max(1, Math.round(cv.clientWidth * r)), h = Math.max(1, Math.round(cv.clientHeight * r));
    if (w === W && h === H && r === dpr) return;
    Z = Z / dpr * r; dpr = r; W = w; H = h; cv.width = W; cv.height = H;
    zooming.on = false; listSizes(); Z = chosen ? nearestSize(Z) : usualSize(); aim();
  };
  V.goTo = function (x, y, o) {
    if (!ready()) return;
    o = o || {};
    rover = null; if (G.far && G.far.on) { G.far.land(G.P.wrap(x + originX()), y + originY(), { home: true }); return; } chased = null; glide.on = false;
    var far = G.dist(x, y, cam.x, cam.y), ms = calm ? 1 : o.ms !== undefined ? Math.max(1, o.ms) : G.clamp(350 + far * 28, 350, 1100);
    trip.on = true; trip.t = 0; trip.ms = ms; trip.x0 = cam.x; trip.y0 = cam.y; trip.x1 = x; trip.y1 = y;
    if (o.zoom) startZoom(nearestSize(o.zoom * dpr), ms); zooming.fixed = false;
  };
  /* Follows a person, or whoever is on a journey together. */
  V.follow = function (id) {
    var q = id && G.S ? G.byId(G.S.people, id) : null, t = q && q.at ? G.trip(q.at) : !q && id && G.trip ? G.trip(id) : null;
    rover = null; chased = null; if (!q && !t) return;
    if (t && !(t.st === 'stay' && t.to) && t.st !== 'gather') { rover = t.id; V.flyTo(t.x, t.y, { keep: true }); return; }
    if (t) q = G.byId(G.S.people, t.crew[0]); if (!q) return;
    if (q.town !== undefined && q.town !== G.focus) G.focusTown(q.town);
    if (G.far && G.far.on) G.far.land(G.P.wrap(q.x + originX()), q.y + originY(), { home: true });
    chased = q.id; trip.on = glide.on = false;
  };
  var rover = null;                                 // the journey the view goes along with
  /* To any place on the planet. */
  V.flyTo = function (x, y, o) {
    if (!ready()) return;
    var d = G.P.dist(G.P.wrap(cam.x + originX()), cam.y + originY(), x, y), keep = o && o.keep ? rover : null;
    if (G.far && G.far.on) { G.far.land(x, y, { home: true }); return; }
    if (d > 260 && G.far) { leave(); G.far.land2(x, y); rover = keep; return; }
    V.goTo(G.P.dx(G.P.wrap(originX()), x), y - originY(), Object.assign({ ms: 900 }, o)); rover = keep;
  };
  V.where = function () { return { x: G.P.wrap(cam.x + originX()), y: cam.y + originY() }; };
  V.following = function () { return chased; };
  /* The heart of the village: the camp when enough of them are near it, or else wherever most of them are. */
  function heart() {
    var c = M.camp, P = locals(), near = 0, i, j, n, best = 0, at = null;
    for (i = 0; i < P.length; i++) if (G.dist(P[i].x, P[i].y, c.x + 0.5, c.y + 0.5) < 12) near++;
    if (!P.length || near * 3 >= P.length) return { x: c.x + 0.5, y: c.y + 0.5 };
    for (i = 0; i < P.length; i++) { for (n = j = 0; j < P.length; j++) if (G.dist(P[i].x, P[i].y, P[j].x, P[j].y) < 10) n++; if (n > best) { best = n; at = P[i]; } }
    return { x: at.x, y: at.y };
  }
  V.home = function () { if (!ready()) return; var h = heart(); chosen = false; V.goTo(h.x, h.y, { zoom: usualSize() / dpr }); };
  V.select = function (what) { picked = what && what.type ? { type: what.type, id: what.id } : null; };
  V.toScreen = function (x, y) { return { x: (x * T * Z - left) / dpr, y: (y * T * Z - top) / dpr }; };
  V.toWorld = function (x, y) { return { x: (x * dpr + left) / (T * Z), y: (y * dpr + top) / (T * Z) }; };
  /* dx, dy in CSS pixels; the view eases there. */
  V.pan = function (dx, dy) {
    if (!ready()) return;
    if (!glide.on) { glide.x = cam.x; glide.y = cam.y; }
    if (G.far && G.far.on) { G.far.pan(dx, dy); return; }
    chased = rover = null; trip.on = false; glide.on = true;
    glide.x += dx * dpr / (T * Z); glide.y += dy * dpr / (T * Z);
  };
  V.zoomBy = function (steps) { if (!ready()) return; if (G.far && G.far.on) G.far.zoomBy(steps); else zoomStep(steps); };
  /* Tell the display how much of each side panels cover, in CSS pixels, so that "the middle" is the middle of what can be seen. */
  V.setMargins = function (m) { ['left', 'top', 'right', 'bottom'].forEach(function (k) { margin[k] = (m && m[k]) || 0; }); if (M) aim(); };

  /* The brushes for js/71-society-view.js. It answers with V.more: move(dt) puts what it has among the people with kit.add, lights() lets it shine. */
  V.kit = { T: T, put: put, dot: dot, shade: shade, mirror: mirror, bit: bit, burst: burst, glow: glow, see: see, sky: sky, clock: clock, folk: folkBy, all: folk, things: things, works: works,
    pics: function () { return tiny; }, map: function () { return M; }, calm: function () { return calm; }, season: function () { return shown; }, add: function (r) { movers[moving++] = r; } };
  V.kit.ctx = function () { return cx; }; V.kit.at = function (o) { o.Z = Z; o.left = left; o.top = top; o.W = W; o.H = H; o.dpr = dpr; o.speed = speed(); return o; };

  G.on('loaded', function () { world = null; });
  G.on('ground', onGround);
  G.on('fx', onFx);
  /* For whoever paints over the whole picture: js/73-weather-view.js. */
  V.kit.sheet = function () { return { cx: cx, W: W, H: H, Z: Z, left: left, top: top, midX: middleX(), midY: middleY() }; };
  V.kit.dice = dice; V.kit.held = heldPic; V.kit.beat = beat; V.kit.probe = function () { return { beats: beats, beasts: beasts, cars: works.filter(function (e) { return e.trip; }).map(function (e) { return { id: e.id, on: e.trip.on, t: e.trip.t }; }) }; };          // for tests/speeds-page.js
  V.kit.flash = flash; V.kit.beast = function (id) { return beastBy.get(id); }; V.kit.room = room; V.kit.margin = margin; V.kit.wading = wading; V.kit.shore = shore; V.kit.sip = sip; V.kit.fading = function () { return coming >= 0; };
  V.kit.words = function () { return talkers.slice(0, talking).map(function (r, i) { var l = laid[i]; return { id: r.id, soft: !!r.soft, text: r.sayText, x: l.x, y: l.y, w: l.w, h: l.h, over: r.over || 0 }; }); };          // the bubbles in view, in device pixels, for tests
})();
