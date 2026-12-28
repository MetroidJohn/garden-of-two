/* Garden of Two — the paint box: one palette, a tiny pixel canvas, and the registries every picture goes into.
   Pictures are drawn as code or as rows of palette letters, never loaded from files. */

/* One letter per color, in ramps from dark (cool) to light (warm). '.' is see-through. What each is for: design/ART.md */
G.PAL = {
  k: '#1b1328', K: '#34264a',                                                                        // ink, soft ink
  I: '#28294a', 5: '#3d3d60', 4: '#5b6084', 3: '#858ca8', 2: '#b3b9cd', 1: '#dfe1ea', w: '#fffbef',  // iron, stone, white cloth
  a: '#3b2233', b: '#633a34', c: '#915a3a', d: '#bf874d', e: '#e3b673', E: '#f9e3ab',                // wood, leather, straw
  f: '#14353f', g: '#1f5f4a', h: '#3a8f4b', i: '#76bb4b', j: '#c6e36c',                              // leaves
  N: '#3b7a50', M: '#5a9b4b', G: '#73b150', L: '#88c257',                                            // the meadow: in the shade, dark, plain, light
  '@': '#5f3d48', T: '#85594e', R: '#b08052', P: '#cf9f66', Q: '#e3bd80',                            // earth: two in the shade, dark, plain, light
  Z: '#a9959f', Y: '#dfc9a8', U: '#f8ecd0',                                                          // plaster: in the shade, half lit, lit
  0: '#693a35', 9: '#9d5f43', 8: '#d18c60', 7: '#f4bc8e', 6: '#ffe2c0',                              // skin
  p: '#5b1836', q: '#a02b3f', r: '#d8473f', s: '#f4845d', S: '#ffc49c',                              // red to peach
  V: '#6d2e3c', W: '#9c473d', t: '#c26a43', J: '#e69c5e',                                            // roof tiles, brick, copper
  u: '#ee7d28', v: '#fdb53b', x: '#ffe27c', X: '#fff7cc',                                            // fire, gold
  l: '#212f66', m: '#2f5ba3', n: '#4b96d4', o: '#92d0ec', O: '#d9f3f6',                              // blue, glass, water
  D: '#155a64', F: '#2b978a', H: '#7bd5b5',                                                          // teal
  y: '#45285f', z: '#7a4b9d', A: '#b57fc7', B: '#eebade', C: '#f07ea2'                               // purple, pink
};

/* A small picture made of palette letters. All drawing is whole pixels; nothing is ever blurred. */
G.Px = class {
  constructor(w, h) { this.w = w; this.h = h; this.d = new Array(w * h).fill('.'); }
  static rows(rows) {                                   // from an array of strings, or one string with line breaks
    if (typeof rows === 'string') rows = rows.replace(/^\n/, '').replace(/\n\s*$/, '').split('\n').map(function (r) { return r.trim(); });
    var w = Math.max.apply(null, rows.map(function (r) { return r.length; })), p = new G.Px(w, rows.length);
    p.stamp(0, 0, rows);
    return p;
  }
  get(x, y) { return x < 0 || y < 0 || x >= this.w || y >= this.h ? '.' : this.d[y * this.w + x]; }
  set(x, y, c) { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.d[y * this.w + x] = c; return this; }
  rect(x, y, w, h, c) { for (var j = 0; j < h; j++) for (var i = 0; i < w; i++) this.set(x + i, y + j, c); return this; }
  frame(x, y, w, h, c) { return this.rect(x, y, w, 1, c).rect(x, y + h - 1, w, 1, c).rect(x, y, 1, h, c).rect(x + w - 1, y, 1, h, c); }
  line(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    var dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1, e = dx + dy, e2;
    for (;;) {
      this.set(x0, y0, c);
      if (x0 === x1 && y0 === y1) return this;
      e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  oval(cx, cy, rx, ry, c) {
    for (var y = Math.floor(cy - ry); y <= cy + ry; y++) for (var x = Math.floor(cx - rx); x <= cx + rx; x++) {
      var a = (x - cx) / (rx + 0.01), b = (y - cy) / (ry + 0.01);
      if (a * a + b * b <= 1) this.set(x, y, c);
    }
    return this;
  }
  disc(cx, cy, r, c) { return this.oval(cx, cy, r, r, c); }
  poly(pts, c) {                                        // [[x,y],...] filled
    var ys = pts.map(function (p) { return p[1]; }), y0 = Math.floor(Math.min.apply(null, ys)), y1 = Math.ceil(Math.max.apply(null, ys));
    for (var y = y0; y <= y1; y++) {
      var xs = [];
      for (var i = 0; i < pts.length; i++) {
        var a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= y && b[1] > y) || (b[1] <= y && a[1] > y)) xs.push(a[0] + (y - a[1]) / (b[1] - a[1]) * (b[0] - a[0]));
      }
      xs.sort(function (p, q) { return p - q; });
      for (var j = 0; j + 1 < xs.length; j += 2) for (var x = Math.round(xs[j]); x <= Math.round(xs[j + 1]); x++) this.set(x, y, c);
    }
    return this;
  }
  stamp(x, y, rows) {                                   // draw rows of letters; '.' leaves what is there
    if (typeof rows === 'string') rows = rows.replace(/^\n/, '').replace(/\n\s*$/, '').split('\n').map(function (r) { return r.trim(); });
    for (var j = 0; j < rows.length; j++) for (var i = 0; i < rows[j].length; i++) if (rows[j][i] !== '.') this.set(x + i, y + j, rows[j][i]);
    return this;
  }
  blit(px, x, y) { for (var j = 0; j < px.h; j++) for (var i = 0; i < px.w; i++) { var c = px.d[j * px.w + i]; if (c !== '.') this.set(x + i, y + j, c); } return this; }
  clone() { var p = new G.Px(this.w, this.h); p.d = this.d.slice(); return p; }
  clear() { this.d.fill('.'); return this; }
  /* Everything one to the side or down, what leaves the picture is gone: px.shift(1, 0). */
  shift(x, y) { var o = this.d.slice(), i, j, u, v; this.d.fill('.'); for (j = 0; j < this.h; j++) for (i = 0; i < this.w; i++) { u = i - x; v = j - y; if (u >= 0 && v >= 0 && u < this.w && v < this.h) this.d[j * this.w + i] = o[v * this.w + u]; } return this; }
  flip() { var p = new G.Px(this.w, this.h); for (var y = 0; y < this.h; y++) for (var x = 0; x < this.w; x++) p.d[y * this.w + x] = this.d[y * this.w + this.w - 1 - x]; return p; }
  swap(map) { this.d = this.d.map(function (c) { return map[c] || c; }); return this; }   // {h:'u', i:'v'} recolours
  /* Sprinkle a colour over another: px.speckle('h', 'i', 0.2, 5) turns a fifth of the h pixels into i, always the same ones for seed 5. */
  speckle(on, c, amount, seed) { for (var i = 0; i < this.d.length; i++) if (this.d[i] === on && G.hash(i % this.w, (i / this.w) | 0, seed) < amount) this.d[i] = c; return this; }
  /* A one-pixel line around the whole shape, drawn on the outside. Leave a free pixel at every edge for it. */
  outline(c) {
    if (!c && this.contour) return this.contour();       // the colored line of js/60-brush.js; with a letter, a plain line of that color
    c = c || 'k';
    var add = [], x, y;
    for (y = 0; y < this.h; y++) for (x = 0; x < this.w; x++) if (this.get(x, y) === '.') {
      if (this.get(x - 1, y) !== '.' || this.get(x + 1, y) !== '.' || this.get(x, y - 1) !== '.' || this.get(x, y + 1) !== '.') add.push(y * this.w + x);
    }
    for (x = 0; x < add.length; x++) this.d[add[x]] = c;
    return this;
  }
  /* Snow on everything that faces the sky: the top pixels of each column turn white. Skips ink. */
  snow(depth) {
    depth = depth || 2;
    for (var x = 0; x < this.w; x++) {
      for (var y = 0; y < this.h; y++) {
        var c = this.d[y * this.w + x];
        if (c === '.' ) continue;
        if (c === 'k') { if (this.get(x, y + 1) === '.' ) continue; }
        else { for (var i = 0; i < depth; i++) { var u = this.get(x, y + i); if (u !== '.' && u !== 'k') this.set(x, y + i, i === depth - 1 && depth > 1 ? 'O' : 'w'); } break; }
      }
    }
    return this;
  }
  /* What is left of a building that people are taking apart: gone from the top down along a ragged line. part 0 is whole, 1 is gone. */
  crumble(part, seed) {
    var first = this.d.findIndex(function (c) { return c !== '.'; }), x, y, end;
    if (first < 0 || !(part > 0)) return this;
    first = Math.floor(first / this.w);
    for (x = 0; x < this.w; x++) {
      end = first + (this.h - 3 - first) * Math.min(1, part) * 0.86 + (G.hash(x >> 2, seed || 0, 71) - 0.45) * 8;
      for (y = 0; y < end && y < this.h; y++) this.d[y * this.w + x] = '.';
    }
    return this;
  }
  /* What a building looks like after a fight: holes knocked into its upper half, charred around the edges. n from 1, nearly mended, to 3. */
  batter(n, seed) {
    if (!(n > 0)) return this;
    var first = this.d.findIndex(function (c) { return c !== '.'; }), h, x, y, cx, cy, r, d, i, e;
    if (G._.woeBatter && G._.woeBatter(this, n, seed)) return this;               // cracks, a missing roof, soot: js/65-builds-10.js
    if (first < 0) return this;
    first = Math.floor(first / this.w); this.crumble(0.05 * n, seed);
    for (h = 0; h < 1 + n * 2; h++) {
      cx = this.w * (0.14 + 0.72 * G.hash(h, seed || 0, 31)); cy = first + (this.h - first) * (0.1 + 0.46 * G.hash(h, seed || 0, 32)); r = 2.6 + 3.4 * G.hash(h, seed || 0, 33);
      for (y = Math.floor(cy - r); y <= cy + r; y++) for (x = Math.floor(cx - r * 1.2); x <= cx + r * 1.2; x++) {
        if (x < 0 || y < 0 || x >= this.w || y >= this.h) continue; i = y * this.w + x; e = this.d[i]; if (e === '.' || e === 'k') continue;
        d = Math.sqrt((x - cx) * (x - cx) / 1.44 + (y - cy) * (y - cy)) / r + (G.hash(x, y, 34) - 0.5) * 0.5;
        if (d < 0.62) this.d[i] = d < 0.4 ? 'k' : 'K'; else if (d < 1) this.d[i] = (x + y) % 2 ? 'a' : 'b';
      }
    }
    return this;
  }
  /* Browser only: a canvas at 1 screen pixel per art pixel. */
  canvas() {
    var cv = document.createElement('canvas'); cv.width = this.w; cv.height = this.h;
    var cx = cv.getContext('2d'), im = cx.createImageData(this.w, this.h), i, c;
    for (i = 0; i < this.d.length; i++) if (this.d[i] !== '.') {
      c = G.rgb(this.d[i]);
      im.data[i * 4] = c[0]; im.data[i * 4 + 1] = c[1]; im.data[i * 4 + 2] = c[2]; im.data[i * 4 + 3] = 255;
    }
    cx.putImageData(im, 0, 0);
    return cv;
  }
};
G._.rgb = {};
G.rgb = function (letter) {
  var c = G._.rgb[letter], h;
  if (!c) { h = G.PAL[letter] || '#ff00ff'; c = G._.rgb[letter] = [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]; }
  return c;
};

/* ---- item pictures: 16 x 16, art inside the middle 14 x 14, the ink outline is added for you ---- */
G.art = { icons: {}, builds: {}, nodes: {}, animals: {}, _c: {} };
/* An item may move: opt.film(px, f) paints over the still picture, f from 1 to n - 1 (frame 0 is the still picture itself), n frames in a loop, ms for each. A film may also draw the whole thing anew: px.clear() first.
     G.defIcon('bell', [...], {n: 8, ms: 150, film: function (px, f) { ... }})
   Whoever shows a picture that G.icon gave them shows the film as well: js/70-view.js in the world, js/90-ui.js in the panels. */
G.defIcon = function (id, rows, opt) { G.art.icons[id] = { rows: rows, line: !(opt && opt.line === false), n: (opt && opt.film && opt.n) || 1, ms: (opt && opt.ms) || 150, film: (opt && opt.film) || null }; };
G._.iconPx = function (id, f) {
  var def = G.art.icons[id], it, p, form;
  if (!def) {
    it = G.item && G.item(id);
    if (it && it.art) def = { rows: it.art, line: true };            // a picture that came with the idea
    else if (G.formArt && (form = /^o_([a-z]+)_(\w+)$/.exec(id)) && G.FORMS[form[2]]) def = { rows: G.formArt(G.FORMS[form[2]], form[1]), line: true };      // something somebody is only thinking of so far
  }
  if (!def) {                                                         // not drawn yet: a plain parcel
    p = new G.Px(16, 16).rect(2, 4, 12, 10, 'd').rect(2, 4, 12, 3, 'e').rect(7, 4, 2, 10, 'q');
    return p.outline();
  }
  p = new G.Px(16, 16).stamp(0, 0, typeof def.rows === 'function' ? def.rows().d.join('').match(/.{16}/g) : def.rows);
  if (f && def.film) def.film(p, f % def.n);
  return def.line ? p.outline() : p;
};
G.icon = function (id) {
  var c = G.art._c['i:' + id], def; if (c) return c; c = G.art._c['i:' + id] = G._.iconPx(id).canvas(); def = G.art.icons[id]; if (def && def.film && def.n > 1) c.film = { id: id, n: def.n, ms: def.ms, at: G.hash(id.length, id.charCodeAt(0) + id.charCodeAt(id.length - 1), 9), all: [c] }; return c;
};
/* The picture a film shows at a time t (ms). Each is drawn when it is first needed. */
G._.nowOf = function (c, t) { var m = c.film, f = Math.floor(t / m.ms + m.at * m.n) % m.n; return m.all[f] || (m.all[f] = m.draw ? m.draw(f) : G._.iconPx(m.id, f).canvas()); };
/* Call after a custom item's picture changes. */
G._.forgetArt = function (id) { delete G.art._c['i:' + id]; };

/* ---- buildings: G.defBuild('hut', {sw, sh, frames, lights, smoke, draw(px, o)})
   sw, sh  size of the picture in pixels; its bottom edge sits on the bottom edge of the footprint, centred
   draw    paints into px. o = {frame, season, night, state, v}: v is 0..1, fixed per building, for small variety
   lights  [[x, y, radius in tiles], ...] glowing at night, in picture pixels
   smoke   [x, y] where smoke rises, or null
   ms      how long each of the frames lasts
   parts   what moves by itself in front of the still picture, each at its own pace, so that nobody has to draw the whole house again for a flag:
           [{x, y, w, h, n: frames, ms, when, line: true for an ink line around it, draw(px, f, o)}, ...]   x, y in picture pixels, also outside of it; o as above
           when    nothing: always. 'use': as long as somebody works here. 'home': somebody is in. 'night', 'day', 'wind' (more frames shown the harder it blows), 'warm' (not in winter), or a function (q) -> true,
                   q = {use, inside, asleep, night, season, speed}. 'door': it opens and closes whenever somebody goes in or comes out, frame 0 is closed and the last one wide open ---- */
G.defBuild = function (id, def) { G.art.builds[id] = Object.assign({ sw: 32, sh: 32, frames: 1, ms: 0, lights: [], smoke: null, line: true, snow: true, parts: null }, def); };
G._.partPx = function (id, i, f, o) { var q = G.art.builds[id].parts[i], p = new G.Px(q.w, q.h); q.draw(p, f, Object.assign({ season: 1, night: false, state: 0, v: 0.5 }, o)); return q.line ? p.outline() : p; };
G._.partArt = function (id, i, f, o) { var key = 'p:' + id + ':' + [i, f, o.season, o.night ? 1 : 0, o.state, Math.floor((o.v || 0) * 4)].join(); return G.art._c[key] || (G.art._c[key] = G._.partPx(id, i, f, o).canvas()); };
G._.buildPx = function (id, o) {
  var def = G.art.builds[id], it, w, h, p;
  o = Object.assign({ frame: 0, season: 1, night: false, state: 0, v: 0.5 }, o);
  if (!def) {                                                         // not drawn yet: a plain block the size of its footprint
    it = G.item && G.item(id); w = ((it && it.w) || 1) * 16; h = ((it && it.h) || 1) * 16;
    return new G.Px(w, h).rect(1, 1, w - 2, h - 2, 'd').rect(1, 1, w - 2, 5, 'q').outline();
  }
  p = new G.Px(def.sw, def.sh);
  def.draw(p, o);
  if (def.snow && o.season === 3) p.snow(2);
  return def.line ? p.outline() : p;
};
/* Which design stands for a kind of building: its own, one of the ten all-purpose ones in the colors of a place that was thought up later,
   or, for small things people dreamed up themselves, the picture of the thing. */
G._.buildKind = function (id) {
  var it;
  if (G.art.builds[id]) return id;
  it = G.item && G.item(id);
  if (it && it.form) return 'own';
  return it && it.look && G.art.builds['any_' + it.look] ? 'any_' + it.look : id;
};
var CAR_PAINT = ['rs', 'mn', 'vx', 'Fo', 'zA', 'gi'];
G._.carPaint = function (b) { return CAR_PAINT[Math.floor(G.hash(b.id, 5, 17) * CAR_PAINT.length)]; };
/* A fence that runs toward us instead of across looks different. */
G._.buildLook = function (b) { return b.k === 'palisade' && b.h > b.w ? 'palisade_side' : G._.buildKind(b.k); };
/* One building of the world, drawn new each time (sites come in any size, dreamed-up places in any color, old ones half taken down). */
G._.placePx = function (b, o) {
  var id = G._.buildLook(b), def = G.art.builds[id], it = G.item && G.item(b.k), px;
  o = Object.assign({ frame: 0, season: 1, night: false, state: b.state || 0, v: b.v === undefined ? 0.5 : b.v }, o);
  if (id === 'own') { px = G._.iconPx(b.k).clone(); if (o.season === 3) px.snow(1); return px.crumble(b.wreck, b.id).batter(b.hurt, b.id); }
  if (!def) return G._.buildPx(b.k, o).crumble(b.wreck, b.id).batter(b.hurt, b.id);
  o.w = b.w; o.h = b.h; o.b = b; o.done = b.done || 0; o.what = b.what; o.paint = o.paint || (it && it.paint); o.look = o.look || b.look || null;
  px = b.k === 'site' ? new G.Px(b.w * 16, b.h * 16 + 8) : new G.Px(def.sw, def.sh);
  def.draw(px, o);
  if (def.snow && o.season === 3) px.snow(2);
  px.crumble(b.wreck, b.id).batter(b.hurt, b.id);
  return def.line ? px.outline() : px;
};
G._.buildArt = function (id, o) {
  o = Object.assign({ frame: 0, season: 1, night: false, state: 0, v: 0.5 }, o);
  var key = 'b:' + id + ':' + [o.frame, o.season, o.night ? 1 : 0, o.state, Math.floor(o.v * 4)].join();
  return G.art._c[key] || (G.art._c[key] = G._.buildPx(id, o).canvas());
};

/* ---- nature: G.defNode('oak', {sw, sh, draw(px, o)})  o = {season, v (0..1 variety), full (0..1 how much is left to take), cut (true: a stump), wind}
   gusts   how many pictures there are of it in the wind: o.wind goes from 0 (still) to gusts - 1 and back to 0 while a gust goes through. Without it js/70-view.js shifts the upper half by a pixel ---- */
G.defNode = function (id, def) { G.art.nodes[id] = Object.assign({ sw: 16, sh: 16, line: true, snow: true, flat: false, gusts: 1 }, def); };
G._.nodePx = function (id, o) {
  var def = G.art.nodes[id], p;
  o = Object.assign({ season: 1, v: 0.5, full: 1, cut: false, wind: 0 }, o);
  if (!def) { p = new G.Px(16, 16); p.disc(8, 9, 5, 'h').disc(6, 7, 2, 'i'); return p.outline(); }
  p = new G.Px(def.sw, def.sh);
  def.draw(p, o);
  if (def.snow && o.season === 3) p.snow(def.sh > 20 ? 2 : 1);
  return def.line ? p.outline() : p;
};
G._.nodeArt = function (id, o) {
  o = Object.assign({ season: 1, v: 0.5, full: 1, cut: false, wind: 0 }, o);
  var key = 'n:' + id + ':' + [o.season, Math.floor(o.v * 4), Math.round(o.full * 3), o.cut ? 1 : 0, o.wind].join();
  return G.art._c[key] || (G.art._c[key] = G._.nodePx(id, Object.assign({}, o, { v: Math.floor(o.v * 4) / 4 + 0.125, full: Math.round(o.full * 3) / 3 })).canvas());
};

/* ---- animals: G.defAnimal('deer', {sw, sh, frames, draw(px, o)})  o = {frame, season, state}; drawn facing left ---- */
G.defAnimal = function (id, def) { G.art.animals[id] = Object.assign({ sw: 16, sh: 16, frames: 2, line: true }, def); };
G._.animalPx = function (id, o) {
  var def = G.art.animals[id], p;
  o = Object.assign({ frame: 0, season: 1, state: 0 }, o);
  if (!def) { p = new G.Px(12, 10); p.rect(2, 3, 8, 4, 'c').rect(2, 7, 2, 2, 'b').rect(7, 7, 2, 2, 'b'); return p.outline(); }
  p = new G.Px(def.sw, def.sh);
  def.draw(p, o);
  return def.line ? p.outline() : p;
};
G._.animalArt = function (id, o, flip) {
  o = Object.assign({ frame: 0, season: 1, state: 0 }, o);
  var key = 'a:' + id + ':' + [o.frame, o.season, o.state, flip ? 1 : 0].join(), p;
  if (!G.art._c[key]) { p = G._.animalPx(id, o); G.art._c[key] = (flip ? p.flip() : p).canvas(); }
  return G.art._c[key];
};
