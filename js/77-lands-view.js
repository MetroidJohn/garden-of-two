/* Garden of Two — how one sees whose land it is. js/49-lands.js knows; this paints it on the map and on the planet (js/72-far.js), sets stones on the border close up (js/70-view.js),
   writes the names of the countries across their land as in an atlas, and says whose a place is when somebody points at it. A click opens the card of the country, or of the town if it is on its own.
   The key B, or the button with the flag, switches it off and on.

   The map is made of square pieces that are kept, so the color goes right into them: every dot of a piece is looked at once for every new state of the borders and gets a number (what it is: land of
   this one, border, a place two of them claim), and as long as nothing moves, nothing of this costs anything. A border that has moved is painted again a few pieces at a time. */
(function () {
  'use strict';
  var L = G.lands, F = G.far, V = G.view, P = G.P, K = V && V.kit, TAU = Math.PI * 2; if (!L || !F || !K) return;
  var on = true, map = null, seen = null, stamp = 0, spent = 0, inks = null, calm = false; try { on = localStorage.getItem('garden-lands') !== 'off'; } catch (e) { /* no storage: fine */ }
  function town(id) { return G.byId(G.S.towns, id); }
  function low(name) { return String(name).replace(/^The /, 'the '); }
  function mod(a, n) { return ((a % n) + n) % n; }
  function several() { return !!(G.S && G.S.towns && G.S.towns.length > 1); }

  /* ================================================================ colors
     A number for every kind of dot: 1 + land * 8 + what it is. From 801 on are the lines that belong to nobody. */
  var WASH = 0, NEAR = 1, CLOSE = 2, WATER = 3, RIM = 4, LINE = 5, INNER = 6, HATCH = 7, WAR = 801, WAR2 = 802, FAINT = 803, BLOC = 804, DYES = 808, INK = '#1c1326';
  function blend(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function css(c) { return 'rgb(' + Math.round(c[0]) + ',' + Math.round(c[1]) + ',' + Math.round(c[2]) + ')'; }
  /* Two colors laid over each other make a dull one. So the one on top is a little louder than it is on the flag. */
  function loud(c, k) { var m = (c[0] + c[1] + c[2]) / 3; return c.map(function (v) { return G.clamp(m + (v - m) * k, 0, 255); }); }
  /* The three tones of a land: light, middle, dark. A town on its own has the same color with much of it washed out. */
  function tones(l) {
    var c = G.REALM_INK[l.color] || G.REALM_INK[0], t = c.map(function (k) { return G.rgb(k); });
    if (l.color === 2) t = [blend(G.rgb('h'), G.rgb('g'), 0.6), G.rgb('g'), G.rgb('f')];               // green on green has to be darker
    if (l.color === 18) t = [G.rgb('g'), blend(G.rgb('g'), G.rgb('f'), 0.7), G.rgb('a')]; if (l.color === 11) t = [G.rgb('j'), blend(G.rgb('i'), G.rgb('x'), 0.35), G.rgb('g')];
    return l.quiet ? [blend(t[0], [214, 206, 196], 0.42), blend(t[1], [150, 143, 140], 0.5), blend(t[2], [74, 66, 78], 0.42)] : t;
  }
  function mixInks(q) {
    var c = [], k = new Float32Array(DYES), i; for (i = 0; i < DYES; i++) c.push([0, 0, 0]);
    function set(i, color, much) { c[i] = color; k[i] = much; }
    q.lands.forEach(function (l, n) {
      var t = tones(l), a = 1 + n * 8, q = l.quiet ? 0.85 : 1; if (a > 790) return;
      set(a + WASH, loud(blend(t[0], t[1], 0.3), 1.4), 0.35 * q); set(a + NEAR, loud(blend(t[0], t[1], 0.4), 1.4), 0.47 * q); set(a + CLOSE, loud(blend(t[0], t[1], 0.55), 1.4), 0.68 * q); set(a + WATER, t[1], 0.14); set(a + RIM, t[2], 0.94); set(a + LINE, blend(t[1], t[0], 0.45), 0.96); set(a + INNER, t[2], 0.72); set(a + HATCH, t[1], 0.6);
    });
    set(WAR, G.rgb('r'), 1); set(WAR2, G.rgb('p'), 0.95); set(FAINT, G.rgb('w'), 0.34); ['w', 'v', 'H', 'B'].forEach(function (p, i) { set(BLOC + i, G.rgb(p), 0.92); });
    return { c: c, k: k, r: Float32Array.from(c, function (q) { return q[0]; }), g: Float32Array.from(c, function (q) { return q[1]; }), b: Float32Array.from(c, function (q) { return q[2]; }) };
  }

  /* ================================================================ one piece of the map */
  var M = 5, E = 0, own, two, sure, sea, grp, ring, way;
  function room(n) { if (E === n) return; E = n; n *= n; own = new Uint8Array(n); two = new Uint8Array(n); sea = new Uint8Array(n); grp = new Uint8Array(n); ring = new Uint8Array(n); way = new Uint8Array(n); sure = new Float32Array(n); }
  function touches(q, x, y, size, more) { return q.towns.some(function (a) { return Math.abs(P.dx(P.wrap(x + size / 2), a.x)) < size / 2 + a.far + more && Math.abs(y + size / 2 - a.y) < size / 2 + a.far + more; }); }
  function kindOf(ink) { return ink % 117 % 39 / 3 | 0; }
  function classify(p) {
    var q = map, N = p.cv.width, r = p.r, i, j, d, e, g, h, k, a, b, t, m, x, y, c, nb = [], src, mark, many = q.towns.length, single = !several(), u, some = false, AWAY;
    p.land = stamp; p.inks = inks; p.mark = null; if (!touches(q, p.x, p.y, N * r, 6 * r)) return;
    room(N + 2 * M); q.fill(p.x - M * r, p.y - M * r, r, E, E, own, two, sure, sea); AWAY = [1, -1, E, -E];
    for (b = -1; b <= 1; b++) for (a = -1; a <= 1; a++) { src = a || b ? F.pieces.get(p.r + ':' + (p.ix + a) + ':' + (p.iy + b)) : p; nb.push(src && src.fine ? src.ink : null); }
    for (j = 0, d = 0; j < E; j++) for (i = 0; i < E; i++, d++) {              // the sea belongs to nobody, a river to whoever lives on its banks
      way[d] = ring[d] = 0; if (!own[d]) { grp[d] = 0; continue; }
      if (sea[d]) {
        x = i - M; y = j - M; a = x < 0 ? -1 : x >= N ? 1 : 0; b = y < 0 ? -1 : y >= N ? 1 : 0; src = nb[(b + 1) * 3 + a + 1]; if (src) src = src[(y - b * N) * N + x - a * N]; else src = p.ink[G.clamp(y, 0, N - 1) * N + G.clamp(x, 0, N - 1)];
        k = kindOf(src); if (k === 5 || k === 6) { grp[d] = 0; continue; }
      }
      grp[d] = q.towns[own[d] - 1].land + 1; some = true;
    }
    if (!some) return; mark = p.mark = new Uint16Array(N * N);
    /* Two rings of dots inside of every border: the first one touches somebody else's land, or nobody's. */
    for (j = 1; j < E - 1; j++) for (i = 1; i < E - 1; i++) { d = j * E + i; g = grp[d]; if (!g) continue; for (k = 0; k < 4; k++) if ((h = grp[d + AWAY[k]]) !== g) { ring[d] = h && q.war(g - 1, h - 1) ? 3 : 1; if (ring[d] === 3) break; } }
    for (j = 2; j < E - 2; j++) for (i = 2; i < E - 2; i++) { d = j * E + i; if (!(g = grp[d]) || ring[d]) continue; for (k = 0; k < 4; k++) if (grp[d + AWAY[k]] === g && (h = ring[d + AWAY[k]]) & 1) { ring[d] = h === 3 ? 4 : 2; if (h === 3) break; } }
    for (y = 0; y < N; y++) for (x = 0; x < N; x++) {
      d = (y + M) * E + x + M; if (!(g = grp[d])) continue; m = y * N + x; a = 1 + (g - 1) * 8; e = ring[d]; i = p.ix * N + x; j = p.iy * N + y;
      if (single) { if (e === 1 && (i + j & 3) < 2) mark[m] = FAINT; continue; }
      if (e === 3) c = WAR; else if (e === 4) c = WAR2; else if (e) c = a + (e === 1 ? RIM : LINE);
      else {
        t = own[d]; u = grp[d + 1] === g && own[d + 1] !== t ? own[d + 1] : 0; h = grp[d + E] === g && own[d + E] !== t ? own[d + E] : 0; k = kindOf(p.ink[m]);
        if ((u && q.foes[(t - 1) * many + u - 1]) || (h && q.foes[(t - 1) * many + h - 1])) c = WAR;
        else if ((u && (j & 3) < 2) || (h && (i & 3) < 2)) c = a + INNER;
        else if (two[d] && k !== 5 && k !== 6 && (b = q.towns[two[d] - 1].land) !== g - 1) c = (i + j & 7) < 4 ? 1 + b * 8 + HATCH : a + HATCH;
        else if (k === 5 || k === 6) c = a + WATER;
        else { h = sure[d] / r; c = a + (h < 5 || (h < 7 && (i + j & 1)) ? CLOSE : h < 13 || (h < 16 && (i + j & 1)) ? NEAR : WASH); }
      }
      mark[m] = c;
    }
    q.blocs.forEach(function (o, n) { together(o.has, BLOC + (n & 3), mark, p, N, AWAY); });
  }
  /* Whoever has promised to stand together is held together by a dashed line, a little inside of the border. */
  function together(has, ink, mark, p, N, AWAY) {
    var i, j, d, k, s, any = false, x, y; ring.fill(0);
    for (j = 1; j < E - 1; j++) for (i = 1; i < E - 1; i++) { d = j * E + i; if (!grp[d] || !has[grp[d] - 1]) continue; for (k = 0; k < 4; k++) { s = grp[d + AWAY[k]]; if (!s || !has[s - 1]) { ring[d] = 1; way[d] = k < 2 ? 1 : 0; any = true; break; } } }
    if (!any) return;
    for (s = 2; s < 5; s++) for (j = s; j < E - s; j++) for (i = s; i < E - s; i++) { d = j * E + i; if (ring[d] || !grp[d] || !has[grp[d] - 1]) continue; for (k = 0; k < 4; k++) if (ring[d + AWAY[k]] === s - 1) { ring[d] = s; way[d] = way[d + AWAY[k]]; break; } }
    for (y = 0; y < N; y++) for (x = 0; x < N; x++) { d = (y + M) * E + x + M; if (ring[d] === 4 && ((way[d] ? p.iy * N + y : p.ix * N + x) & 7) < 5) mark[y * N + x] = ink; }
  }
  F.dye = function (p, out) {
    var m, t, i, c, k, r, g, b, was; if (!on || !map || map.S !== G.S) { p.land = stamp; return; }
    if (p.land !== stamp && (spent < 3 || !p.inks)) { was = performance.now(); classify(p); spent += performance.now() - was; }
    if (!(m = p.mark)) return; t = p.inks;
    for (i = 0; i < m.length; i++) if ((c = m[i])) { k = t.k[c]; b = out[i]; r = b & 255; g = b >> 8 & 255; b = b >> 16 & 255; out[i] = (255 << 24 | (b + (t.b[c] - b) * k) << 16 | (g + (t.g[c] - g) * k) << 8 | (r + (t.r[c] - r) * k)) >>> 0; }
  };
  /* A border that has moved: the pieces in view that still show the old one are laid again, a few with every picture. */
  var newest = 0;
  function mend() { var most = newest, n = 0; F.pieces.forEach(function (p) { if (p.used <= newest) return; if (p.used > most) most = p.used; if (p.land !== stamp && p.painted && n < 7) { p.painted = false; n++; } }); newest = most; }

  /* ================================================================ from space: the same on the picture that is wrapped around the ball, 30 tiles to a dot */
  var patches = [], patchesOf = 0;
  function sew(TW) {
    var TEX = P.W / TW; patchesOf = stamp; patches = []; if (!on || !map || !several()) return;
    map.grids().forEach(function (g) {
      var i0 = Math.floor(g.x0 / TEX), j0 = Math.floor((g.y0 - P.TOP) / TEX), w = Math.ceil(g.w * L.CELL / TEX) + 1, h = Math.ceil(g.h * L.CELL / TEX) + 1, n = w * h, o = new Uint8Array(n), t = new Uint8Array(n), s = new Float32Array(n), z = new Uint8Array(n), a = new Uint16Array(n), i, d, l, k, e;
      map.fill(i0 * TEX, P.TOP + j0 * TEX, TEX, w, h, o, t, s, z); for (i = 0; i < n; i++) o[i] = o[i] && !z[i] ? map.towns[o[i] - 1].land + 1 : 0;
      for (i = 0; i < n; i++) if ((l = o[i])) { k = CLOSE; [i % w ? i - 1 : -1, i % w < w - 1 ? i + 1 : -1, i - w, i + w].forEach(function (d) { e = d >= 0 && d < n ? o[d] : 0; if (e !== l) k = e && map.war(l - 1, e - 1) ? -1 : k < 0 ? k : LINE; }); a[i] = k < 0 ? WAR : 1 + (l - 1) * 8 + k; }
      patches.push({ i0: i0, j0: j0, w: w, h: h, a: a, x: P.wrap((i0 + w / 2) * TEX), y: P.TOP + (j0 + h / 2) * TEX, wide: Math.sqrt(w * w + h * h) / 2 / TW * TAU });
    });
  }
  F.tint = function (ball, out, shift, TW) {
    var n; if (patchesOf !== stamp) sew(TW); if (!patches.length || !inks) return;
    for (n = 0; n < patches.length; n++) lights(patches[n], ball, out, shift, TW);
  };
  function lights(q, ball, out, shift, TW) {
    var lat = P.lat(q.y), lon = P.lon(q.x) - P.lon(F.eye.x), a = ball.lat, c = Math.cos(lat), r = ball.r, m = r + 4, x = r * c * Math.sin(lon), y = r * (Math.cos(a) * Math.sin(lat) - Math.sin(a) * c * Math.cos(lon)), z = Math.sin(a) * Math.sin(lat) + Math.cos(a) * c * Math.cos(lon), s = q.wide >= 1.5 ? r : r * Math.sin(q.wide) + 2;
    var i, j, o, b, u, v, k, C, R, B, lum, i0, i1, j0, j1, w = ball.w; if (z < -Math.sin(Math.min(1.5, q.wide))) return;
    i0 = Math.max(0, Math.floor(m + x - s)); i1 = Math.min(w - 1, Math.ceil(m + x + s)); j0 = Math.max(0, Math.floor(m - y - s)); j1 = Math.min(w - 1, Math.ceil(m - y + s));
    for (j = j0; j <= j1; j++) for (i = i0; i <= i1; i++) {
      o = j * w + i; b = ball.rows[o]; if (b < 0) continue; v = b / TW - q.j0; if (v < 0 || v >= q.h) continue; u = mod(ball.tex[o] + shift - q.i0, TW); if (u >= q.w || !(k = q.a[v * q.w + u])) continue;
      C = out[o]; if (C === 0xfffffbf4 || C === 0xffd8b8cc || C === 0xff7a5a62 || C === 0xff40282c) continue;          // a cloud lies over it
      R = C & 255; b = C >> 8 & 255; B = C >> 16 & 255; lum = Math.min(1, 0.55 + Math.max(R, b, B) / 340); u = inks.k[k] < 0.9 ? 0.72 : 0.95;                  // at night it is like ink that shines a little
      out[o] = (255 << 24 | (B + (inks.b[k] * lum - B) * u) << 16 | (b + (inks.g[k] * lum - b) * u) << 8 | (R + (inks.r[k] * lum - R) * u)) >>> 0;
    }
  }

  /* ================================================================ names, as in an atlas: wide letters along the back of the land */
  function paper(w, h) { var c = document.createElement('canvas'); c.width = Math.max(1, w); c.height = Math.max(1, h); return c; }
  var glyphs = {}, FONT = '"Pixelify Sans", ui-monospace, monospace';
  /* The letters of the font are made of 5 x 7 dots. Here they are again as dots, so that they can be laid out on the dots of the map. */
  function glyph(ch) {
    var c, g, d, x, y, o = glyphs[ch]; if (o) return o; c = paper(80, 96); g = c.getContext('2d', { willReadFrequently: true }); g.font = '400 87.4px ' + FONT; g.textBaseline = 'alphabetic'; g.fillStyle = '#fff'; g.fillText(ch, 0, 72); d = g.getImageData(0, 0, 80, 96).data;
    o = { w: Math.max(1, Math.round((g.measureText(ch).width - 10.7) / 8)), dots: [] }; for (y = -1; y < 9; y++) for (x = 0; x < 8; x++) if (d[((y * 8 + 20) * 80 + x * 8 + 9) * 4 + 3] > 120) o.dots.push([x, y]);
    if (!document.fonts || document.fonts.check('400 20px "Pixelify Sans"')) glyphs[ch] = o; return o;
  }
  /* The pieces of a land on the squares of the map, the largest first, each with a slightly bent line that runs along the middle of it. */
  function bodiesOf(q, l) {
    var all = []; if (l.bodies) return l.bodies;
    q.grids().forEach(function (g) {
      var n = g.own.length, seen = new Uint8Array(n), i, j, x, stack, cells, mine = function (d) { return g.own[d] && !g.sea[d] && q.towns[g.own[d] - 1].land === l.i; };
      function add(k) { if (k >= 0 && k < n && !seen[k] && mine(k)) { seen[k] = 1; stack.push(k); } }
      for (i = 0; i < n; i++) if (!seen[i] && mine(i)) { stack = []; add(i); cells = []; while (stack.length) { j = stack.pop(); cells.push(j); x = j % g.w; if (x) add(j - 1); if (x < g.w - 1) add(j + 1); add(j - g.w); add(j + g.w); } if (cells.length > 20) all.push({ g: g, cells: cells, size: cells.length }); }
    });
    all.sort(function (a, b) { return b.size - a.size; }); all = all.filter(function (o, i) { return i < 3 && o.size > all[0].size * 0.3; }); all.forEach(function (o) {
      var g = o.g, n = o.size, mx = 0, my = 0, a = 0, b = 0, c = 0, d = 0, e = 0, is = o.is = new Uint8Array(g.own.length); o.cells.forEach(function (i) { is[i] = 1; mx += i % g.w; my += i / g.w | 0; }); mx /= n; my /= n;
      o.cells.forEach(function (i) { var u = i % g.w - mx, v = (i / g.w | 0) - my, w = u * u; a += w; b += w * u; c += w * w; d += u * v; e += w * v; });
      o.bow = G.clamp((e - b * d / (a || 1)) / ((c - a * a / n - b * b / (a || 1)) || 1), -0.003, 0.003); o.tilt = G.clamp((d - b * o.bow) / (a || 1), -0.1, 0.1); o.mx = mx; o.my = my; o.low = -a * o.bow / n; o.x0 = g.w; o.x1 = o.y1 = 0; o.y0 = g.h; o.cells.forEach(function (i) { var x = i % g.w, y = i / g.w | 0; if (x < o.x0) o.x0 = x; if (x > o.x1) o.x1 = x; if (y < o.y0) o.y0 = y; if (y > o.y1) o.y1 = y; }); o.wide = o.x1 - o.x0 + 1; o.cells = null;
    });
    return (l.bodies = all);
  }
  /* Where the name finds the most room at this scale: the longest stretch of such a line with enough land above and below it, and away from the pins. */
  function stretch(q, o, s, tall) {
    var g = o.g, best = null, need, dy, k, x, y, from, len, j, ok, sc, pins, most = Math.min(24, Math.ceil((o.y1 - o.y0) / 2)), by = o.y1 - o.y0 > 50 ? 2 : 1; need = Math.max(1, Math.ceil(tall * s / 2 / L.CELL));
    pins = q.towns.map(function (a) { return { x: P.dx(P.wrap(g.x0), a.x) / L.CELL, y: (a.y - g.y0) / L.CELL, w: (a.t.name.length * 4.4 + 48) * s / L.CELL, up: (60 + tall / 2) * s / L.CELL, down: (31 + tall / 2) * s / L.CELL }; }).filter(function (p) { return p.x + p.w > o.x0 && p.x - p.w < o.x1 && p.y + p.down > o.y0 && p.y - p.up < o.y1; });          // a pin, and its plate above or below it
    for (k = 0; k < 2; k++) for (dy = -most; dy <= most; dy += by) {
      from = -1; for (x = o.x0; x <= o.x1 + 1; x++) {
        y = line(o, k, dy, x); j = Math.round(y); ok = x <= o.x1 && j - need >= 0 && j + need < g.h && o.is[j * g.w + x] && o.is[(j - need) * g.w + x] && o.is[(j + need) * g.w + x] && !pins.some(function (p) { return Math.abs(x - p.x) < p.w && y > p.y - p.up && y < p.y + p.down; });
        if (ok) { if (from < 0) from = x; continue; } if (from < 0) continue; len = x - from; sc = len * (1 - Math.abs(dy) * 0.008) * (k ? 0.94 : 1); if (!best || sc > best.sc) best = { sc: sc, x0: from, len: len, k: k, dy: dy }; from = -1;
      }
    }
    if (best) best.y = function (x) { return line(o, best.k, best.dy, x); }; return best;
  }
  function line(o, flat, dy, x) { var u = x - o.mx; return o.my + dy + (flat ? 0 : o.low + o.tilt * u + o.bow * u * u); }
  /* The words on so many rows, as even as they come. */
  function parts(text, n) {
    var w = text.split(' '), best = [text], i, a, b; if (n < 2) return best; if (w.length < n) return best; best = null;
    for (i = 1; i <= w.length - n + 1; i++) { a = [w.slice(0, i).join(' ')]; b = parts(w.slice(i).join(' '), n - 1); if (b.length < n - 1) continue; a = a.concat(b); a.most = Math.max.apply(null, a.map(function (q) { return q.length; })); if (!best || a.most < best.most) best = a; } return best || [text];
  }
  function wide(text) { var n = 0, i; for (i = 0; i < text.length; i++) n += text[i] === ' ' ? 3 : glyph(text[i]).w + 1; return n; }
  /* One name, laid out for one scale: a picture and the place on the planet it belongs to. Null if there is no room, undefined if it is not done yet. */
  function letter(q, l, s, dpr, most, job, until) {
    var text = l.name.replace(/^the /i, '').toUpperCase(), way = [[4, 1], [3, 1], [3, 2], [2, 1], [2, 2], [2, 3]], i, k, u, rows, run, room, n, r = null, c, g, t = tones(l), total, x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, put = [], flag, d = 2, at = [], all = bodiesOf(q, l);
    for (; job.i < way.length * all.length && !r; job.i++) {                // a few milliseconds at a time: it goes on with the next picture
      if (performance.now() > until) return undefined; i = job.i / all.length | 0; k = job.i % all.length; u = way[i][0]; rows = parts(text, way[i][1]); if (rows.length < way[i][1]) continue; n = Math.max.apply(null, rows.map(wide)) * u + 11 * u;
      if (all[k].wide * L.CELL / s < n * 0.94) continue; run = stretch(q, all[k], s, (rows.length * 11 - 4) * u); if (!run) continue; room = Math.min(run.len * L.CELL / s, most); if (n * (u > 2 ? 1.3 : 0.94) <= room) r = { u: u, rows: rows, run: run, room: room * 0.94 - 11 * u, g: all[k].g };
    }
    if (!r) return null; u = r.u; run = r.run;
    r.rows.forEach(function (row, k) {
      var own1 = wide(row) * u, gap = row.length > 1 ? Math.max(0, Math.min(r.room - own1, own1 * (r.rows.length > 1 ? 0.35 : 0.75)) / (row.length - 1)) : 0, x, j, m, y, w; gap = Math.floor(gap / u) * u; x = -(own1 + gap * (row.length - 1)) / 2 + 5 * u;
      for (j = 0; j < row.length; j++) { if (row[j] === ' ') { x += 3 * u + gap; continue; } m = glyph(row[j]); w = m.w * u; y = run.y(run.x0 + run.len / 2 + (x + w / 2) * s / L.CELL) * L.CELL / s; put.push([Math.round(x / d) * d, Math.round((y + (k - (r.rows.length - 1) / 2) * 11 * u - 3.5 * u) / d) * d, m]); x += w + u + gap; }
    });
    flag = G._.flagPicOf ? G._.flagPicOf(l.town, -1) : null; if (flag) put.unshift([put[0][0] - 12 * u, put[0][1] - 2 * u, null]);
    put.forEach(function (p) { x0 = Math.min(x0, p[0]); y0 = Math.min(y0, p[1]); x1 = Math.max(x1, p[0] + 10 * u); y1 = Math.max(y1, p[1] + 12 * u); }); x0 -= u; y0 -= u;
    c = paper(Math.ceil((x1 - x0 + u) * dpr), Math.ceil((y1 - y0 + u) * dpr)); g = c.getContext('2d'); g.imageSmoothingEnabled = false; total = Math.max(1, Math.round(u * dpr));
    [1, 0].forEach(function (out) {                                          // first what is dark around the letters, then the letters
      g.fillStyle = out ? css(blend(t[2], [20, 12, 30], 0.55)) : css(blend(l.color === 2 ? G.rgb('j') : t[0], [255, 250, 235], 0.45));
      put.forEach(function (p) { var x = Math.round((p[0] - x0) * dpr), y = Math.round((p[1] - y0) * dpr); if (!p[2]) { if (!out) g.drawImage(flag, x, y, Math.round(8 * u * dpr), Math.round(11 * u * dpr)); return; } p[2].dots.forEach(function (o) { if (out) g.fillRect(x + (o[0] - 1) * total, y + (o[1] - 1) * total, 3 * total, 3 * total); else g.fillRect(x + o[0] * total, y + o[1] * total, total, total); }); });
    });
    d = r.g; put.forEach(function (p) { if (p[2]) at.push([P.wrap(d.x0 + (run.x0 + run.len / 2) * L.CELL + (p[0] + 2.5 * u) * s), d.y0 + (p[1] + 3.5 * u) * s]); }); return { at: at, cv: c, x: P.wrap(d.x0 + (run.x0 + run.len / 2) * L.CELL), y: d.y0, dx: x0, dy: y0, s: s };
  }
  var names = { s: 0, since: 0, got: {}, job: null };
  /* A name stays where it is as long as its letters still stand on their own land, even if a border has moved: names that jump about cannot be read. */
  function writeNames(g, q, now, idle) {
    var a, o, p, s = q.eye.s, job = names.job; if (F.names === false || q.curl > 0.3 || !map || !several()) return;
    if (s !== names.s) { names.s = s; names.since = now; names.got = {}; names.job = null; return; } a = now - names.since; if (a < 90) return;                        // while somebody zooms there is nothing to read
    if (job && idle) { o = letter(map, map.lands[job.l], s, q.dpr, q.W * 0.62, job, now + 2.5); if (o !== undefined || job.stamp !== stamp) { if (o !== undefined && job.stamp === stamp) names.got[job.key] = { o: o, stamp: stamp, at: now, look: job.look }; names.job = null; } }
    g.globalAlpha = (q.calm ? 1 : Math.min(1, (a - 90) / 260)) * 0.92;
    map.lands.forEach(function (l) {
      if (l.quiet) return; var n = names.got[l.key], f = l.realm.flag, look = [l.name, l.color, q.dpr, q.W, f ? f.inks.join('') + f.cut : ''].join();
      if (n && n.stamp !== stamp && n.o && n.look === look && n.o.at.filter(function (p) { var r = map.at(p[0], p[1]); return !r || r.land.key !== l.key; }).length < n.o.at.length * 0.12 + 1) n.stamp = stamp;
      if (!names.job && (!n || n.look !== look || (n.stamp !== stamp && (n.o || now - n.at > 4000)))) names.job = { l: l.i, key: l.key, look: look, stamp: stamp, i: 0 };
      if (!n || !n.o) return; p = q.toScreen(n.o.x, n.o.y); g.drawImage(n.o.cv, Math.round((p.x + n.o.dx) * q.dpr), Math.round((p.y + n.o.dy) * q.dpr));
    }); g.globalAlpha = 1;
  }
  /* Where two lands at war meet: the middle of their border, or of the way between them. */
  function fronts(q) {
    if (q.fronts) return q.fronts; q.fronts = []; if (!q.foes.some(Boolean)) return q.fronts; var n = q.towns.length, i, j, a, b, sum = {}, w = q.lands.length;
    q.grids().forEach(function (g) { var d, u, v, k, e, o; for (d = 0; d < g.own.length; d++) { if (!g.own[d]) continue; for (e = 0; e < 2; e++) { k = e ? d + g.w : d + 1; if (!e && d % g.w === g.w - 1 || k >= g.own.length || !g.own[k] || g.own[k] === g.own[d]) continue; u = g.own[d] - 1; v = g.own[k] - 1; if (q.towns[u].land === q.towns[v].land ? !q.foes[u * n + v] : !q.war(q.towns[u].land, q.towns[v].land)) continue; u = q.towns[u].land; v = q.towns[v].land; o = Math.min(u, v) + '|' + Math.max(u, v); (sum[o] = sum[o] || []).push([g.x0 + (d % g.w + 0.5 + (e ? 0 : 0.5)) * L.CELL, g.y0 + ((d / g.w | 0) + 0.5 + (e ? 0.5 : 0)) * L.CELL]); } } });
    for (i in sum) { a = 0; b = 0; sum[i].forEach(function (p) { a += p[0]; b += p[1]; }); a /= sum[i].length; b /= sum[i].length; j = sum[i].sort(function (p, r) { return Math.pow(p[0] - a, 2) + Math.pow(p[1] - b, 2) - Math.pow(r[0] - a, 2) - Math.pow(r[1] - b, 2); })[0]; q.fronts.push({ x: j[0], y: j[1] }); }
    for (i = 0; i < n; i++) for (j = i + 1; j < n; j++) if (q.foes[i * n + j]) { a = q.towns[i]; b = q.towns[j]; if (!sum[Math.min(a.land, b.land) + '|' + Math.max(a.land, b.land)]) q.fronts.push({ x: P.wrap(a.x + P.dx(a.x, b.x) / 2), y: (a.y + b.y) / 2 }); }
    return q.fronts;
  }
  function swords(g, q) {
    if (!map || !several()) return; fronts(map).forEach(function (f, i) { var p = q.toScreen(f.x, f.y), c = G.icon('ui_war'), u = q.curl > 0.5 ? 16 : 32, b = q.calm ? 0 : Math.round(Math.abs(Math.sin(q.clock / 500 + i)) * 2); if (!p.seen || p.x < -30 || p.y < -30 || p.x > q.W + 30 || p.y > q.H + 30) return; g.imageSmoothingEnabled = false; g.drawImage(c, Math.round((p.x - u / 2) * q.dpr), Math.round((p.y - u / 2 - b) * q.dpr), Math.round(u * q.dpr), Math.round(u * q.dpr)); });
  }

  /* ================================================================ once a picture, on the map and in space */
  function fresh(q) { if (q === map) return; map = q; stamp++; inks = q ? mixInks(q) : null; }
  function turn(yes) { on = yes; stamp++; try { localStorage.setItem('garden-lands', yes ? 'on' : 'off'); } catch (e) { /* no storage: fine */ } }
  var woe = F.woe, checked = 0;
  F.woe = function (g, q) {
    var now = performance.now(), left = Math.max(0.6, 3.6 - spent); calm = q.calm; spent = 0;          // what the pieces have not used this time
    if (on && (!map || map.S !== G.S || now - checked > 900 || checked > now)) { fresh(L.work(left, map ? Math.max(0.2, q.eye.s * 0.8) : 0)); if (!L.busy()) checked = now; }
    mend(); if (on) { writeNames(g, q, now, performance.now() - now < 1.5); swords(g, q); } if (woe) woe(g, q);
  };

  /* ================================================================ whose is it? A small sign at the pointer */
  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = text; return n; }
  function put(n, text) { if (n._t !== text) { n._t = text; n.textContent = text; n.hidden = !text; } }
  function copy(c, k) { var o = paper(c.width, c.height); o.className = 'px'; o.getContext('2d').drawImage(c, 0, 0); o.style.width = c.width * k + 'px'; o.style.height = c.height * k + 'px'; return o; }
  function count(n, one, many) { return n + ' ' + (n === 1 ? one : many); }
  function heads(l) { var n = 0, k = G.ui && G.ui.kit; if (k && k.folkOf) return l.towns.reduce(function (n, i) { return n + k.folkOf(map.towns[i].t).length; }, 0); G.S.people.forEach(function (p) { if (!p.guest && l.towns.some(function (i) { return map.towns[i].id === p.town; })) n++; }); return n; }
  function flagOf(l) { var t = l.town || (l.towns && l.towns.length && map.towns[l.towns[0]] || {}).t; return t && G._.flagPicOf ? G._.flagPicOf(t, -1) : null; }          // a country whose seat has just moved or gone still has a flag
  function year(tick) { return G.date(Math.max(0, tick || 0)).year; }
  function yearsOf(l) { return l.realm ? 'A country since year ' + year(l.since) : (l.town === G.S.towns[0] ? 'Lived in since the first day' : 'Here since year ' + year(l.since)); }
  /* What there is to say about a place: whose it is, how many live there, since when, who else says so, and who stands with them. */
  function words(r) {
    var l = r.land, S = G.S, out = [], n = heads(l), foes = map.lands.filter(function (o) { return o !== l && map.war(l.i, o.i); }), t = r.town;
    out.push((l.realm ? count(l.towns.length, 'town', 'towns') + ', ' : '') + count(n, 'person', 'people') + (l.realm ? '' : ', on its own')); out.push(yearsOf(l));
    if (l.realm && l.towns.length > 1) out.push(l.town === t ? 'It is decided in ' + low(t.name) : 'The land around ' + low(t.name));
    if (foes.length) out.push('At war with ' + G.list(foes.map(function (o) { return low(o.name); }))); if (r.also) out.push(G.cap(low(r.also.name)) + (t.under && t.under.to === r.also.id ? ' decides here for now' : ' says that this is theirs, too'));
    map.blocs.forEach(function (o) { if (!o.has[l.i]) return; var w = map.lands.filter(function (q) { return q !== l && o.has[q.i]; }).map(function (q) { return low(q.name); }); out.push(G.cap(low(o.b.name)) + (w.length ? ', with ' + G.list(w) : '')); });
    return out;
  }
  var box = null, sign = null, legend = null, flagKey = null, told = { key: '', at: 0, x: -1, y: -1 }, STYLE =
    '.land-sign{position:absolute;left:0;top:0;pointer-events:none!important;display:grid;grid-template-columns:auto 1fr;gap:0 8px;align-items:center;max-width:290px;padding:1px 4px 3px 2px;font-size:14px;line-height:1.2;z-index:3}.land-sign[hidden]{display:none}.land-sign b{font-size:16px;line-height:1.1;font-weight:600}.land-sign p{grid-column:1/3;margin:0;color:var(--dim)}.land-sign p.hot{color:var(--pink)}.land-sign .swatch{grid-row:1}' +
    '.swatch{display:inline-block;width:14px;height:14px;box-shadow:inset 0 0 0 2px var(--rim),inset 0 0 0 4px var(--line);background:var(--wash);flex:none}' +
    '.lands-legend{position:absolute;left:calc(var(--gap) + 12px);top:190px;display:none;gap:1px;max-width:250px;pointer-events:none;background:rgba(28,19,38,.62);padding:5px 4px 6px}.lands-legend.on{display:grid}.lands-legend button{display:flex;gap:7px;align-items:center;text-align:left;font:inherit;font-size:14px;line-height:1.15;color:var(--dim);background:none;border:0;padding:3px 5px;cursor:pointer;pointer-events:auto}.lands-legend button:hover,.lands-legend button:focus-visible{color:var(--text)}.lands-legend button span:last-child{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}' +
    '.zoom .lands-key{display:none}.zoom.with-lands .lands-key{display:inline-grid;place-items:center}.lands-key.down{filter:brightness(1.25)}.lands-key:not(.down) canvas{opacity:.45}' +
    '.land-banner{position:absolute;left:0;right:0;top:calc(var(--gap) + 8px);display:grid;justify-items:center;pointer-events:none;opacity:0;transform:translateY(-10px);transition:opacity .35s,transform .35s;z-index:1}.land-banner.on{opacity:1;transform:none}.land-banner>div{display:grid;grid-template-columns:auto auto;gap:0 10px;align-items:center;background:rgba(28,19,38,.78);padding:6px 16px 8px 12px;box-shadow:0 3px 0 var(--rim),0 5px 0 var(--line)}.land-banner b{font-size:20px;line-height:1.1;font-weight:600}.land-banner span{grid-column:2;color:var(--dim);font-size:14px;line-height:1.15}.land-banner canvas,.land-banner .swatch{grid-row:1/3}' +
    '.land-map{display:grid;justify-items:center;gap:7px;margin-top:12px}.land-map[hidden]{display:none}.land-map button{padding:0;border:0;background:none;cursor:pointer;display:block}.land-map canvas{image-rendering:pixelated;box-shadow:0 0 0 3px var(--ink);display:block}.land-map button:hover canvas,.land-map button:focus-visible canvas{box-shadow:0 0 0 3px var(--gold)}' +
    '@media (max-width:819px){.zoom.with-lands .key.lands-key{display:inline-grid}.hud .zoom.with-lands{display:grid;bottom:auto;right:var(--gap);top:calc(var(--gap)*2 + var(--top) + 48px)}.zoom.with-lands .key:not(.lands-key):not(.star-key),.with-panel .hud .zoom.with-lands{display:none}.with-panel .lands-legend{display:none}}@media (prefers-reduced-motion:reduce){.land-banner{transition:none}}';
  function shades(n, l) { var t = tones(l); n.style.setProperty('--rim', css(t[2])); n.style.setProperty('--line', css(blend(t[1], t[0], 0.45))); n.style.setProperty('--wash', css(blend(t[0], t[1], 0.35))); return n; }
  function build() {
    if (box) return box.isConnected || !!document.getElementById('ui') && !!document.getElementById('ui').append(sign, box, legend); var ui = document.getElementById('ui'), zoom = ui && ui.querySelector('.zoom'); if (!ui || !zoom) return false;
    ui.ownerDocument.head.append(el('style', '', STYLE)); sign = el('div', 'land-sign plate'); sign.hidden = true; legend = el('div', 'lands-legend'); legend.setAttribute('role', 'group'); legend.setAttribute('aria-label', 'Whose land is whose'); box = el('div', 'land-banner'); box.setAttribute('aria-live', 'polite'); ui.append(sign, box, legend);
    flagKey = el('button', 'key lands-key'); flagKey.type = 'button'; flagKey.title = 'Whose land is whose (B)'; flagKey.setAttribute('aria-label', 'Show whose land is whose'); flagKey.append(copy(banner(), 2)); flagKey.addEventListener('click', function () { toggle(); }); zoom.prepend(flagKey); mark(); return true;
  }
  function banner() { return new G.Px(16, 16).rect(2, 1, 2, 14, 'c').rect(2, 1, 1, 14, 'e').outline().flag(4, 4, 10, 8, 1, 8, { r: 'qqrss', v: 'uuvxx' }, ['rrrrrrrrrr', 'rrrrrrrrrr', 'rrrrrrrrr.', 'rrrrrrrr..', 'vvvvvvvv..', 'vvvvvvvvv.', 'vvvvvvvvvv', 'vvvvvvvvvv']).canvas(); }
  function mark() { if (flagKey) { flagKey.classList.toggle('down', on); flagKey.setAttribute('aria-pressed', on); } }
  function toggle(yes) {
    var k = G.ui && G.ui.kit; turn(yes === undefined ? !on : yes); mark(); if (!on) hush(); told.legend = '';
    if (yes === undefined && k && k.note) k.note(on ? 'The borders are back.' : 'The borders are off now. The key B, or the flag at the edge of the map, brings them back.', { pic: 'ui_realm', ms: on ? 2500 : 7000 });          // whoever hits the key by accident should know what has happened
    return on;
  }
  L.show = toggle; L.shown = function () { return on; };
  function hush() { if (sign && !sign.hidden) sign.hidden = true; told.key = ''; }
  /* The place under the pointer, if it is somebody's land: the same as the colors say, so the sea is nobody's. */
  function landAt(x, y) { if (!on || !map || map.S !== G.S || !several()) return null; var q = F.placeAt(x, y); return q ? map.at(q.x, q.y) : null; }
  function point(x, y) {
    var r, key, l, ui, w, h; if (!build()) return; told.x = x; told.y = y; r = landAt(x, y); if (!r) return hush(); l = r.land; key = [stamp, l.key, r.town.id, r.also ? r.also.id : ''].join();
    if (key !== told.key) { told.key = key; sign.textContent = ''; w = flagOf(l); sign.append(w ? copy(w, 2) : shades(el('span', 'swatch'), l), el('b', '', G.cap(l.name))); words(r).forEach(function (t, i) { sign.append(el('p', /^At war|theirs, too$|for now$/.test(t) ? 'hot' : '', t)); }); }
    sign.hidden = false; ui = document.documentElement; w = sign.offsetWidth; h = sign.offsetHeight; sign.style.transform = 'translate(' + Math.round(x + 18 + w > ui.clientWidth - 8 ? x - w - 14 : x + 18) + 'px,' + Math.round(G.clamp(y + 20 + h > ui.clientHeight - 8 ? y - h - 14 : y + 20, 6, ui.clientHeight - h - 6)) + 'px)';
  }
  var drag = F.drag, wheel = F.wheel, last = { at: 0, x: 0, y: 0 };
  F.drag = function (x, y) { var c = drag(x, y); if (c === 'grab') point(x, y); else hush(); return c; };
  F.wheel = function () { hush(); return wheel.apply(F, arguments); };
  /* A click on a land opens its card, and a second one goes closer, as everywhere else on the map. */
  F.pick = function (x, y) {
    var r, now = performance.now(), again = now - last.at < 420 && Math.abs(x - last.x) + Math.abs(y - last.y) < 14; if (again) { last.at = 0; return false; }
    r = landAt(x, y); r = !!r && open(r.land); last = { at: performance.now(), x: x, y: y }; return r;
  };
  function open(l) { var f = G.ui && (l.realm ? G.ui.realm : G.ui.town); if (!f) return false; hush(); f(l.realm ? l.realm.id : l.town.id); return true; }
  window.addEventListener('pointerout', function (e) { if (e.target && e.target.id === 'world') hush(); });
  window.addEventListener('keydown', function (e) {
    if ((e.key !== 'b' && e.key !== 'B') || e.ctrlKey || e.metaKey || e.altKey || e.repeat || !several() || !G.game || G.game.state !== 'playing' || document.querySelector('dialog[open]') || (e.target && e.target.closest && e.target.closest('input, textarea, select, [contenteditable]'))) return; e.preventDefault(); toggle();
  });
  /* A quiet list of the lands, once there are more than two of them. */
  function tellLegend() {
    var many = F.on && several(), l, key, s, more; if (!build()) return; flagKey.parentNode.classList.toggle('with-lands', many); if (!F.on) hush();
    l = many && on && map && map.S === G.S && map.lands.length > 2 ? map.list().sort(function (a, b) { return b.size - a.size; }) : []; more = l.length - rowsFor(l.length); l = l.slice(0, l.length - more); key = l.map(function (o) { return o.land.key + o.land.name + o.land.color; }).join() + more; legend.classList.toggle('on', l.length > 0);
    s = document.querySelector('#ui .sign'); if (l.length && s) legend.style.top = Math.round(s.getBoundingClientRect().bottom + 10) + 'px'; if (key === told.legend) return; told.legend = key;
    legend.textContent = ''; l.forEach(function (o) { var b = el('button'); b.type = 'button'; b.append(shades(el('span', 'swatch'), o.land), el('span', '', G.cap(o.land.name))); b.addEventListener('click', function () { open(o.land); }); legend.append(b); });
    if (more) { s = el('button', 'more', 'and ' + more + ' more'); s.type = 'button'; s.title = 'All towns and countries'; s.addEventListener('click', function () { if (G.ui && G.ui.showTowns) G.ui.showTowns(); else if (G.ui && G.ui.open) G.ui.open('towns'); }); legend.append(s); }
  }
  /* The largest ones have a name in the corner, as many as the window has room for, and the others are counted. */
  function rowsFor(n) { var top = legend.getBoundingClientRect().top || 190, most = G.clamp(Math.floor((innerHeight - top - 90) / 23), 4, 12); return n <= most ? n : most - 1; }
  setInterval(function () { if (G.S && G.game && G.game.state === 'playing') tellLegend(); else if (box) { hush(); legend.classList.remove('on'); } }, 500); G.on('far', function (f) { if (f) leave(); else hush(); tellLegend(); });

  /* ================================================================ close up: stones along the border, and the name of the land one comes to */
  var T = 16, posts = new Map(), postsOf = 0, pics = {}, spot = { x: 0, y: 0 }, here = { key: null, next: null, since: 0, until: 0, look: 0, S: null }, SIDE = 16, row = 0;
  /* A piece of 16 x 16 tiles: every third tile along a border gets a stone, unless there is water or rock. */
  function stones(cx, cy) {
    var q = map, x0 = cx * SIDE, y0 = P.TOP + cy * SIDE, n = SIDE + 1, out = [], i, j, d, a, b, c, k, e; room(Math.max(E, n)); q.fill(x0, y0, 1, n, n, own, two, sure, sea);
    function land(d) { return own[d] ? q.towns[own[d] - 1].land : -1; }
    for (j = 0; j < SIDE; j++) for (i = 0; i < SIDE; i++) {
      d = j * n + i; a = land(d); b = land(d + 1); c = land(d + n); if (a === b && a === c) continue; e = Math.abs((b === a ? 1 : -1) * sure[d + 1] - sure[d]) >= Math.abs((c === a ? 1 : -1) * sure[d + n] - sure[d]);
      if (e ? a === b || mod(y0 + j, 3) : a === c || mod(x0 + i, 3)) continue; k = P.tile(x0 + i, y0 + j); if (k === 5 || k === 6 || k === 7 || k === 10) continue; b = e ? b : c;
      out.push({ x: P.wrap(x0 + i), y: y0 + j, a: a < 0 ? b : a, b: a < 0 || b < 0 ? -1 : b, war: a >= 0 && b >= 0 && q.war(a, b) });
    }
    return out;
  }
  /* A hewn stone with moss at its foot and a band around it: this side in the color of the one land, that side in the color of the other. At war a torn red rag flies from a stick behind it. */
  var STONE = ['..1111112..', '.111222223.', '11222222233', '12222222334', '12222223334', 'aaaaaabbbbb', 'aaaaaabbbbb', 'aaaaaabbbbb', '12222223344', '12232223344', '12222233444', '12222333445', '12233334455'], MOSS = ['..............', 'j.............', 'hi........i...', 'ghih....j.hi..', 'gghhg..hihghg.'], TORN = ['aaaaaaaaaa', 'aaaaaaaaaaa', 'aaaaaaaaa.', 'aaaaaaaaaaa', 'aaaaaaa.a..', 'aaaaa.....'];
  function stonePic(o, f) {
    var A = map.lands[o.a], B = o.b < 0 ? null : map.lands[o.b], cold = K.season() === 3, key = A.key + A.color + '|' + (B ? B.key + B.color : '') + (o.war ? f : '-') + cold, c = pics[key], g, t, u, up, p; if (c) return c; t = tones(A); u = B ? tones(B) : [G.rgb('w'), G.rgb('w'), G.rgb('1')]; up = o.war ? 12 : 0;
    p = new G.Px(19, 17 + up).stamp(2, 1 + up, STONE); p.outline(); p.stamp(1, 11 + up, cold ? MOSS.map(function (r) { return r.replace(/[ghij]/g, function (q) { return q === 'g' ? '1' : 'w'; }); }) : MOSS); if (cold) p.rect(4, up, 7, 1, 'w').rect(3, 1 + up, 9, 1, 'w').set(2, 2 + up, 'w').set(12, 2 + up, '1');
    if (up) { g = new G.Px(19, 17 + up); g.rect(5, 2, 2, 14, 'c').rect(5, 2, 1, 14, 'd').outline().flag(7, 3, 11, 6, f, 6, { a: 'pqrrs' }, TORN); g.blit(p, 0, 0); p = g; }
    c = pics[key] = paper(p.w, p.h + 1); g = c.getContext('2d'); g.fillStyle = 'rgba(22,18,56,.3)'; g.fillRect(3, 14 + up, 14, 2); g.fillRect(5, 16 + up, 11, 1); g.drawImage(p.canvas(), 0, 0);
    [[t, 2, 6], [u, 8, 5]].forEach(function (q) { [[blend(q[0][1], q[0][0], 0.7), 6], [q[0][1], 7], [blend(q[0][1], q[0][2], 0.6), 8]].forEach(function (r) { g.fillStyle = css(r[0]); g.fillRect(q[1], r[1] + up, q[2], 1); }); }); return c;
  }
  function drawStone(r) { K.put(r.pic, r.x, r.y); }
  function border(now) {
    var m = K.map(), s = K.see, ox, oy, x0, x1, y0, y1, i, j, key, l, n = 0, k, o, e, made = 0; if (postsOf !== stamp || posts.size > 500) { posts.clear(); postsOf = stamp; }
    ox = (m && m.cx || 0) * P.CW; oy = (m && m.cy || 0) * P.CH; x0 = Math.floor((ox + s.x0 / T - 1) / SIDE); x1 = Math.floor((ox + s.x1 / T + 1) / SIDE); y0 = Math.floor((oy + s.y0 / T - 1 - P.TOP) / SIDE); y1 = Math.floor((oy + s.y1 / T + 2 - P.TOP) / SIDE); used = 0; far.length = 0; if (!touches(map, x0 * SIDE, P.TOP + y0 * SIDE, Math.max(x1 - x0 + 1, y1 - y0 + 1) * SIDE, 20)) return;
    for (j = y0; j <= y1; j++) for (i = x0; i <= x1; i++) {
      key = mod(i, P.W / SIDE) * 4096 + j; l = posts.get(key); if (!l) { if (made > 5) continue; made++; l = stones(i, j); posts.set(key, l); }
      for (k = 0; k < l.length; k++) { o = l[k]; e = rows[used] || (rows[used] = { type: 'prop', draw: drawStone }); used++; e.pic = stonePic(o, K.calm() ? 0 : Math.floor(K.clock.life / 170 + k * 2.3) % 6); e.x = P.dx(P.wrap(ox), o.x) * T + 1; e.y = (o.y - oy) * T + 14 - e.pic.height; e.foot = (o.y - oy) * T + 13; if (e.x < s.x1 && e.x > s.x0 - 12 && e.y < s.y1 && e.foot > s.y0 - 4) { if (e.x >= 0 && e.foot >= 0 && e.x < m.w * T && e.foot < m.h * T) K.add(e); else far.push(e); } }
    }
  }
  var rows = [], used = 0, far = V.stones = [];                               // those on other land than the town’s own stand among the trees there: js/70-view.js draws them
  function arrive(l, now) {
    var d = el('div'), f = flagOf(l || {}), b = el('b', '', l ? G.cap(l.name) : 'Nobody\u2019s land'), r; if (!build()) return; box.textContent = ''; if (l) { shades(d, l); d.append(f ? copy(f, 3) : shades(el('span', 'swatch'), l)); } else d.append(el('i')); d.append(b, el('span', '', l ? (l.realm ? count(l.towns.length, 'town', 'towns') + ', ' : '') + count(heads(l), 'person', 'people') : 'So far')); stand(); box.append(d); box.classList.add('on'); here.until = now + 2600;
  }
  /* Between the clock and the speeds if there is room for it, and below them if not. */
  function stand() {
    var a = document.querySelector('#ui .clock'), b = document.querySelector('#ui .speed'), c = document.querySelector('#ui .sign'), w = innerWidth, l, r; a = a && a.getBoundingClientRect(); b = b && b.getBoundingClientRect(); c = c && c.getBoundingClientRect(); l = a ? a.right + 10 : 0; r = b ? w - b.left + 10 : 0;
    if (w - l - r > 330) { box.style.left = Math.round(l) + 'px'; box.style.right = Math.round(r) + 'px'; box.style.top = ''; } else { a = document.querySelector('#ui .side .sheet, #ui .side .panel'); a = w > 819 && a && a.offsetParent !== null ? w - a.getBoundingClientRect().left : 0; box.style.left = '0'; box.style.right = Math.round(a) + 'px'; box.style.top = Math.round((c && c.height ? c.bottom : 180) + 12) + 'px'; }
  }
  function leave() { here.until = 0; if (box) box.classList.remove('on'); }
  /* Whose land is in the middle of the view? The first answer after opening a world is nothing new. */
  function crossing(now) {
    var w = V.where(), r, key; if (here.until && now > here.until) leave(); if (now - here.look < 160 && now > here.look) return; here.look = now;
    r = map.at(w.x, w.y); key = r ? r.land.key : ''; if (here.S !== G.S) { here.S = G.S; here.key = here.next = key; return; } if (key !== here.next) { here.next = key; here.since = now; return; } if (key === here.key || now - here.since < 340) return; here.key = key; arrive(r ? r.land : null, now);
  }
  var before = V.more && V.more.move; V.more = V.more || {};
  V.more.move = function (dt) {
    var now = performance.now(); if (before) before(dt); far.length = 0; if (!on || !several()) { if (here.until) leave(); return; }
    if (!map || map.S !== G.S || now - checked > 1400 || checked > now) { fresh(L.work(2, 0.5)); if (!L.busy()) checked = now; } if (!map || map.S !== G.S) return; border(now); crossing(now);
  };

  /* ================================================================ a small map for the card of a country: one dot for a square of 8 x 8 tiles, made a few rows at a time */
  var SOIL = 'GLNQZnm3hLwPh';
  L.card = function (id) {
    var fig = el('div', 'land-map'), say = el('p', 'dim'), go = el('button'), cv = paper(8, 8), drawn = -1, timer, land = null; go.type = 'button'; go.title = 'Show it on the map'; go.setAttribute('aria-label', 'A small map of its land. Show it on the large one'); go.append(cv); go.addEventListener('click', function () { if (land) visit(land); }); fig.append(go, say); fig.hidden = true;
    function look() {
      if (drawn >= 0 && !fig.isConnected) { clearInterval(timer); return; } var q = L.work(4, 2), l; if (L.busy()) setTimeout(look, 16); if (!q || q.v === drawn || !several()) return;
      l = q.lands.filter(function (o) { return o.realm && o.realm.id === id; })[0]; if (!l) { fig.hidden = true; return; } drawn = q.v; land = l; paintCard(cv, say, q, l, fig);
    }
    timer = setInterval(look, 700); setTimeout(look, 0); return fig;
  };
  /* Up to the large map, as far as it takes to see all of this land. */
  function visit(l) {
    var q = map && map.S === G.S ? map : L.map, a = q.towns[l.towns[0]], x0 = 0, x1 = 0, y0 = 1e9, y1 = -1e9, s, w = V.where(); if (!on) toggle(true);
    l.towns.forEach(function (i) { var b = q.towns[i], x = P.dx(a.x, b.x); x0 = Math.min(x0, x - b.far); x1 = Math.max(x1, x + b.far); y0 = Math.min(y0, b.y - b.far); y1 = Math.max(y1, b.y + b.far); }); s = Math.max((x1 - x0) / Math.max(200, innerWidth * 0.5), (y1 - y0) / (innerHeight * 0.8));
    s = G.clamp(Math.pow(2, Math.ceil(Math.log(s) / Math.LN2 - 0.35)), 0.25, 4); if (!F.on) { V.follow(null); F.open(w.x, w.y, null); } F.aim(P.wrap(a.x + (x0 + x1) / 2), (y0 + y1) / 2, s, 1300);
  }
  L.visit = visit;
  function paintCard(cv, say, q, l, fig) {
    var g = null, best = 0, i, n, x0 = 1e9, x1 = 0, y0 = 1e9, y1 = 0, u, w, h, k, c, d, im, out, j = 0, t = q.lands.map(tones);
    q.grids().forEach(function (o) { n = 0; for (i = 0; i < o.own.length; i++) if (o.own[i] && !o.sea[i] && q.towns[o.own[i] - 1].land === l.i) n++; if (n > best) { best = n; g = o; } }); if (!g) { fig.hidden = true; return; }
    for (i = 0; i < g.own.length; i++) if (g.own[i] && q.towns[g.own[i] - 1].land === l.i) { x0 = Math.min(x0, i % g.w); x1 = Math.max(x1, i % g.w); y0 = Math.min(y0, i / g.w | 0); y1 = Math.max(y1, i / g.w | 0); }
    x0 -= 7; x1 += 7; y0 -= 5; y1 += 5; w = x1 - x0 + 1; h = y1 - y0 + 1; for (u = 1, k = 0; k < 2; u++) k = Math.min(5, Math.floor(Math.min(324 * u / w, 230 * u / h))); u--; w = Math.floor(w / u); h = Math.floor(h / u);          // so many squares to a dot that a dot is at least two pixels
    c = paper(w, h); d = c.getContext('2d'); im = d.createImageData(w, h); out = im.data;
    function at(x, y) { x = x0 + x * u; y = y0 + y * u; return x < 0 || y < 0 || x >= g.w || y >= g.h ? 0 : g.sea[y * g.w + x] ? 0 : g.own[y * g.w + x]; }
    function land(o) { return o ? q.towns[o - 1].land + 1 : 0; }
    (function step() {
      var until = performance.now() + 4, x, a, b, e, m, o, rim; for (; j < h && performance.now() < until; j++) for (x = 0; x < w; x++) {
        a = L.ground(Math.round(g.x0 / L.CELL) + x0 + x * u, Math.round((g.y0 - P.TOP) / L.CELL) + y0 + j * u); b = G.rgb(SOIL[a & 15] || 'i'); o = at(x, j); m = land(o);
        if (m) { e = t[m - 1]; rim = land(at(x - 1, j)) !== m || land(at(x + 1, j)) !== m || land(at(x, j - 1)) !== m || land(at(x, j + 1)) !== m; b = rim ? blend(e[2], e[1], 0.35) : (at(x + 1, j) !== o || at(x, j + 1) !== o) && (x + j & 1) ? e[2] : blend(b, loud(blend(e[0], e[1], 0.3), 1.4), m - 1 === l.i ? 0.52 : 0.4); } else b = blend(b, [60, 52, 74], a & 64 ? 0.12 : 0.26);
        e = (j * w + x) * 4; out[e] = b[0]; out[e + 1] = b[1]; out[e + 2] = b[2]; out[e + 3] = 255;
      }
      if (j < h) return void requestAnimationFrame(step);
      d.putImageData(im, 0, 0); q.towns.forEach(function (o) { var x = Math.floor((P.dx(P.wrap(g.x0), o.x) / L.CELL - x0) / u), y = Math.floor(((o.y - g.y0) / L.CELL - y0) / u); if (x < 1 || y < 1 || x > w - 2 || y > h - 2) return; d.fillStyle = INK; d.fillRect(x - 1, y - 1, 3, 3); d.fillStyle = o.t === l.town ? G.PAL.v : G.PAL.w; d.fillRect(x, y, 1, 1); });
      cv.width = w; cv.height = h; cv.getContext('2d').drawImage(c, 0, 0); cv.style.width = w * k + 'px'; cv.style.height = h * k + 'px'; fig.hidden = false;
      i = (Math.max(x1 - x0, y1 - y0) - 10) * L.CELL / P.STEP; put(say, i < 1.5 ? 'From one end to the other it is a day on foot.' : 'From one end to the other it is about ' + Math.round(i) + ' days on foot.');
    })();
  }
  G.on('loaded', function () { map = null; stamp++; pics = {}; leave(); });
})();
