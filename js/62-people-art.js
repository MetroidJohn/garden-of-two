/* Garden of Two — the people: one jointed figure that does everything people do.
   A movement (js/62-people-moves.js) says for every picture where the hip, the hands and the feet are. The bones in between are worked out here, clothes (js/62-people-clothes.js) are laid over them, what
   somebody holds, wears and carries comes from js/62-people-gear.js, the head from js/62-heads.js.
   Space: f forward, s to the side of the hand that holds the tools (their right one), u up from the ground, all in art pixels of a grown person and made smaller for the young. Seen from the side that hand is
   the near one, always. Nothing is ever flipped as a finished picture: joints and templates are mirrored, and then lit from the top left again. */
(function () {
  'use strict';
  var BR = G._.brush, LINE = BR.LINE, SHADE = BR.SHADE, LIT = BR.LIT, B = G._.body = {}, W = 88, H = 84, X0 = 44, Y0 = 66, DEEP = 0.2;          // the sheet everything is drawn on, and the ground between the feet on it; DEEP: how much lower on the screen something lies that is nearer to us

  /* ---- a sheet that knows where something has been drawn, so that clearing it and the line around everything cost little ---- */
  class Sheet extends G.Px {
    constructor(w, h) { super(w, h); this.rec = null; this.x0 = w; this.y0 = h; this.x1 = this.y1 = -1; }
    set(x, y, c) { x = Math.round(x); y = Math.round(y); if (x < 1 || y < 1 || x > this.w - 2 || y > this.h - 2) return this; this.d[y * this.w + x] = c; if (x < this.x0) this.x0 = x; if (x > this.x1) this.x1 = x; if (y < this.y0) this.y0 = y; if (y > this.y1) this.y1 = y; if (this.rec) this.rec.push(y * this.w + x); return this; }
    wipe() { for (var y = this.y0 - 1; y <= this.y1 + 1; y++) if (y >= 0) this.d.fill('.', y * this.w + Math.max(0, this.x0 - 1), y * this.w + Math.min(this.w, this.x1 + 2)); this.x0 = this.w; this.y0 = this.h; this.x1 = this.y1 = -1; return this; }
    /* The colored line of js/60-brush.js, looked for only where something is. */
    contour() {
      var w = this.w, d = this.d, x0 = this.x0 - 1, x1 = this.x1 + 1, y0 = this.y0 - 1, y1 = this.y1 + 1, x, y, i, t, l, b, r, c, at = [], ink = [], n, k; if (x1 < x0) return this;
      for (y = y0; y <= y1; y++) for (x = x0; x <= x1; x++) {
        i = y * w + x; if (d[i] !== '.') continue; t = y ? d[i - w] : '.'; l = d[i - 1]; b = d[i + w]; r = d[i + 1]; if (t === '.' && l === '.' && b === '.' && r === '.') continue;
        c = t !== '.' ? (LINE[t] || 'kk')[1] : l !== '.' ? (LINE[l] || 'kk')[1] : b !== '.' ? (LINE[b] || 'kk')[0] : (LINE[r] || 'kk')[0]; if (c !== '.') { at.push(i); ink.push(c); }
      }
      for (n = 0; n < at.length; n++) mark[at[n]] = 1;
      for (n = 0; n < at.length; n++) { i = at[n]; k = mark[i - 1] || mark[i + 1] || mark[i - w] || mark[i + w] || mark[i - w - 1] || mark[i - w + 1] || mark[i + w - 1] || mark[i + w + 1]; if (k) d[i] = ink[n]; }
      for (n = 0; n < at.length; n++) mark[at[n]] = 0;
      if (at.length) { this.x0 = Math.max(0, x0); this.y0 = Math.max(0, y0); this.x1 = Math.min(w - 1, x1); this.y1 = Math.min(this.h - 1, y1); } return this;
    }
    over(q) { for (var y = Math.max(0, q.y0); y <= q.y1; y++) for (var x = Math.max(0, q.x0); x <= q.x1; x++) { var c = q.d[y * q.w + x]; if (c !== '.') this.d[y * this.w + x] = c; } if (q.x1 >= 0) { this.x0 = Math.min(this.x0, Math.max(0, q.x0)); this.y0 = Math.min(this.y0, Math.max(0, q.y0)); this.x1 = Math.max(this.x1, q.x1); this.y1 = Math.max(this.y1, q.y1); } return this; }
    /* What is there, as a picture of its own without empty edges; fx, fy: the spot on the ground. */
    cut(fx, fy) { var w = Math.max(1, this.x1 - this.x0 + 1), h = Math.max(1, this.y1 - this.y0 + 1), p = new G.Px(w, h), x, y; for (y = 0; y < h; y++) for (x = 0; x < w; x++) p.d[y * w + x] = this.d[(y + this.y0) * this.w + x + this.x0] || '.'; p.fx = fx - this.x0; p.fy = fy - this.y0; return p; }
  }
  var mark = new Uint8Array(W * H + W * 2), sheets = [0, 1, 2, 3].map(function () { return new Sheet(W, H); });

  /* ---- light ----
     Templates and cloth are written in signs, one letter for what it is and how deep it lies: 1 2 3 4 the first cloth (raised, plain, in a fold, deep), a b c d the second, x y z what trims them, l m n leather or cord,
     S s t skin. Light is added when the part hangs where it belongs, so it always comes from the top left. */
  var SIGN = { 0: ['M', -2], 1: ['M', -1], 2: ['M', 0], 3: ['M', 1], 4: ['M', 2], a: ['N', -1], b: ['N', 0], c: ['N', 1], d: ['N', 2], x: ['T', -1], y: ['T', 0], z: ['T', 1], l: ['L', -1], m: ['L', 0], n: ['L', 1], o: ['L', 2], S: ['S', -1], s: ['S', 0], t: ['S', 1], u: ['S', 2], F: ['F', -1], f: ['F', 0], g: ['F', 1], h: ['F', 2] };
  /* Five tones from light to deep around one letter of the paint box. */
  var CLOTH = {}; 'XxvtV wXxvt xvutV XEedc Eedcb edcba dcbak Ssrqp srqpk XSsrq wOonm Oonml onmlk nmlIk jihgf Xjihg ihgfk wBAzy BAzyk wwBAz AzyIk wBCrq wOHFD OHFDf HFDfk eJtWV EeJtW JtWVa tWVak ww123 w1234 12345 2345I 345Ik 45Ikk'.split(' ').forEach(function (r) { if (!CLOTH[r[2]]) CLOTH[r[2]] = r.split(''); });
  function ramp(c) { if (CLOTH[c]) return CLOTH[c]; var a = LIT[c] || c, b = SHADE[c] || c; return (CLOTH[c] = [LIT[a] || a, a, c, b, SHADE[b] || b]); }
  B.ramp = ramp;
  /* How a round thing takes the light, from its lit side to the other one: -1 lighter, 1 darker. */
  function round(i, n) { if (n < 2) return 0; if (n < 5) return i === 0 ? -1 : i === n - 1 ? 1 : 0; if (i === 0) return 0; var u = (i + 0.5) / n; return u < 0.35 ? -1 : u > 0.76 ? 1 : 0; }
  /* A template (ox, oy its joint, r rows of signs) the way it hangs: mirrored, leaning (every row a little farther than the one below), a row longer when they breathe in, or turned by degrees. Worked out once: [x, y, sign, light]. */
  function shaped(q, flip, lean, rise, turn) {
    var key = (flip ? 'm' : '') + lean + ',' + rise + ',' + turn, kept = q.kept || (q.kept = {}), out = kept[key], rows, i, j, l, by, n, g, w, h, a, m, L, R, T, U, cx, cy, px, k; if (out) return out;
    rows = q.r.slice(); if (rise) rows.splice(q.mid || 5, 0, rows[q.mid || 5]); n = rows.length; k = q.oy + (rise ? 1 : 0); w = 45; g = new Array(w * w).fill('.');
    if (turn) {
      px = new G.Px(33, 33); for (j = 0; j < n; j++) for (i = 0; i < rows[j].length; i++) if (rows[j][i] !== '.') px.set(flip ? 16 - (i - q.ox) : 16 + i - q.ox, 16 + j - k, rows[j][i]);
      px = px.turned((flip ? -turn : turn) / 360, 16, 16); for (j = 0; j < 33; j++) for (i = 0; i < 33; i++) if (px.d[j * 33 + i] !== '.') g[(j + 6) * w + i + 6] = px.d[j * 33 + i];
    } else for (j = 0; j < n; j++) { by = lean ? Math.round(lean * (k - j) / Math.max(1, k)) : 0; if (flip) by = -by; for (i = 0; i < rows[j].length; i++) if (rows[j][i] !== '.') g[(22 + j - k) * w + (flip ? 22 - (i - q.ox) : 22 + i - q.ox) + by] = rows[j][i]; }
    out = []; a = Math.abs(turn) * Math.PI / 180; cx = Math.cos(a); cy = Math.sin(a);
    for (j = 1; j < w - 1; j++) for (i = 1; i < w - 1; i++) {
      m = g[j * w + i]; if (m === '.') continue; for (L = 0; g[j * w + i - L - 1] !== '.'; L++); for (R = 0; g[j * w + i + R + 1] !== '.'; R++);
      if (turn) { for (T = 0; g[(j - T - 1) * w + i] !== '.'; T++); for (U = 0; g[(j + U + 1) * w + i] !== '.'; U++); l = round(Math.floor(L * cx + T * cy + 0.5), Math.max(1, Math.round((L + R) * cx + (T + U) * cy + 1))); } else l = round(L, L + R + 1);
      out.push([i - 22, j - 22, m, l]);
    }
    return (kept[key] = out);
  }
  function marked(n, x, y, wide) { return n === 1 ? Math.abs(x) < wide : n === 2 ? ((y % 4) + 4) % 4 < 1 : (((x + (y >> 1 & 1) * 2) % 4) + 4) % 4 === 0 && !(y & 1); }
  function toneOf(c, light, tones) { var s = SIGN[c], r; if (!s) return c; r = tones[s[0]]; return r[Math.max(0, Math.min(4, 2 + s[1] + light))]; }
  /* Hangs a template at x, y. tones: a ramp for each of M N T L S F. */
  B.hang = function (P, q, x, y, tones, o) {
    /* o.dots: the pattern of a tunic in its second color, 1 a band down the front, 2 across, 3 dots */
    o = o || {}; if (!q) return; var k, l = shaped(q, !!o.flip, Math.round(o.lean || 0), o.rise ? 1 : 0, Math.round((o.turn || 0) / 15) * 15), i, c; for (i = 0; i < l.length; i++) { c = l[i]; k = o.dots && c[2] >= '1' && c[2] <= '4' && c[1] < 0 && marked(o.dots, c[0] - (o.mid || 0), c[1], 1.4); P.set(x + c[0], y + c[1], k ? tones.T[Math.max(1, Math.min(3, 2 + SIGN[c[2]][1] + c[3]))] : toneOf(c[2], o.flat ? 0 : c[3], tones)); }
  };
  B.part = function (ox, oy, rows, mid) { var q = BR.part(ox, oy, rows); q.mid = mid; return q; };

  /* An arm or a leg: a bone from joint to joint with flesh around it, w thick, lit from the top left. t: five tones. */
  var bone = new Uint8Array(W * H), cells = [];
  B.limb = function (P, pts, w, t) {
    var R = w / 2, i, k, n, ax, ay, bx, by, x, y, u, v, c, q, dark, light; cells.length = 0;
    for (i = 0; i + 1 < pts.length; i++) {
      ax = pts[i][0]; ay = pts[i][1]; bx = pts[i + 1][0]; by = pts[i + 1][1]; n = Math.max(Math.abs(bx - ax), Math.abs(by - ay), 1) * 2;
      for (k = 0; k <= n; k++) {
        x = ax + (bx - ax) * k / n; y = ay + (by - ay) * k / n;
        for (v = Math.ceil(y - R - 0.01); v < y + R - 0.01; v++) for (u = Math.ceil(x - R - 0.01); u < x + R - 0.01; u++) if (u > 0 && v > 0 && u < W - 1 && v < H - 1 && (w < 3 || (u - x) * (u - x) + (v - y) * (v - y) <= R * R + 0.3)) { q = v * W + u; if (!bone[q]) { bone[q] = 1; cells.push(q); } }
      }
    }
    for (i = 0; i < cells.length; i++) { q = cells[i]; dark = !bone[q + 1] || !bone[q + W]; light = !bone[q - 1] || !bone[q - W]; c = dark ? (light ? t[2] : t[3]) : light ? t[1] : t[2]; P.set(q % W, (q / W) | 0, c); }
    for (i = 0; i < cells.length; i++) bone[cells[i]] = 0;
  };

  /* ---- cloth that hangs in a bell: skirts, robes, coats, cloaks ----
     x, y the middle of its upper edge; o: w half as wide as it is up there, l and r how far the hem reaches to the left and to the right, h rows, sag how deep the oval of the hem is (one looks at it from slightly above),
     folds [[where from 0 to 1, how deep 1 to 3], ...]: they begin as a line and open toward the hem, ridges [where, ...]: a fold that catches the light, hem rows of the trim, first the row where folds begin, curve how soon it widens. */
  B.bell = function (P, x, y, tones, o) {
    var h = o.h, sag = o.sag === undefined ? 3 : o.sag, body = Math.max(1, h - 1 - sag), hem = o.hem || 0, trim = tones[o.trim || 'T'], cloth = tones[o.sign || 'M'], from = o.first === undefined ? 2 : o.first, curve = o.curve || 0.85, folds = o.folds || [], ridges = o.ridges || [], w0 = o.w, w1 = o.w2 === undefined ? o.w : o.w2, i, j, k, t, a, b, u, w, c, d, f, m, ra, rb, up = [], s;
    for (i = -40; i <= 40; i++) up[i + 40] = -1;
    for (j = 0; j < h; j++) {
      t = Math.min(1, j / body); k = Math.pow(body > 3 ? Math.min(1, j / (body - 1)) : t, curve); a = -w0 + (o.l + w0) * k; b = w1 + (o.r - w1) * k; f = 1; if (j > body && sag) { u = (j - body) / (sag + 0.7); f = Math.sqrt(1 - u * u); }
      m = (a + b) / 2; ra = Math.round(a); rb = Math.round(b); w = rb - ra + 1;
      for (i = Math.round(m + (a - m) * f); i <= Math.round(m + (b - m) * f); i++) {
        u = (i - ra + 0.5) / w; c = 2 + (i === ra ? (w > 6 ? 0 : -1) : i === rb ? 1 : u < 0.3 ? -1 : u > 0.9 && w > 11 ? 1 : 0);
        if (j >= from) {
          for (k = 0; k < ridges.length; k++) if (Math.abs(u - ridges[k]) * w < 0.55 && c === 2) c = 1;
          for (k = 0; k < folds.length; k++) { d = Math.abs(u - folds[k][0]) * w; s = folds[k][1]; if (s > 1 && t > 0.3 && d < (s - 1) * 0.62 * t + 0.12) c = 4; else if (d < (s > 1 ? 0.5 + s * 0.5 * t : 0.4 + 0.45 * t)) c = Math.max(c, 3); }
        }
        k = o.dots && marked(o.dots, o.dots === 3 ? i - ra - 1 : (u - 0.5) * w - (o.mid || 0) * (0.6 + t * 0.4), j + 1, 1.4 + t * 0.8); P.set(x + i, y + j, (k ? trim : cloth)[Math.max(k ? 1 : 0, Math.min(k ? 3 : 4, c))]); up[i + 40] = j;
      }
    }
    if (hem) for (i = Math.floor(o.l) - 1; i <= Math.ceil(o.r) + 1; i++) { j = up[i + 40]; u = (i - o.l) / (o.r - o.l + 0.01); for (k = 0; k < hem; k++) if (j - k > 1) P.set(x + i, y + j - k, trim[u < 0.45 ? 1 : u < 0.86 ? 2 : 3]); }
  };

  /* ---- bones ---- */
  /* From a to h with two bones of the lengths p and q, bent toward the pole. If h is out of reach, the hand stops short. Gives [elbow, hand]. */
  function bend(a, h, p, q, pole) {
    var d = [h[0] - a[0], h[1] - a[1], h[2] - a[2]], n = Math.sqrt(d[0] * d[0] + d[1] * d[1] + d[2] * d[2]) || 0.01, far = p + q - 0.05, k, r, e, o; if (n > far) { k = far / n; d = [d[0] * k, d[1] * k, d[2] * k]; n = far; }
    k = (n * n + p * p - q * q) / (2 * n); r = Math.sqrt(Math.max(0, p * p - k * k)); e = [d[0] / n, d[1] / n, d[2] / n]; o = pole[0] * e[0] + pole[1] * e[1] + pole[2] * e[2]; pole = [pole[0] - e[0] * o, pole[1] - e[1] * o, pole[2] - e[2] * o]; o = Math.sqrt(pole[0] * pole[0] + pole[1] * pole[1] + pole[2] * pole[2]) || 1;
    return [[a[0] + e[0] * k + pole[0] / o * r, a[1] + e[1] * k + pole[1] / o * r, a[2] + e[2] * k + pole[2] / o * r], [a[0] + d[0], a[1] + d[1], a[2] + d[2]]];
  }
  B.bend = bend;

  /* How big somebody is: hip, sho (shoulders) and neck above the ground, wide from the middle to a shoulder, arm and fore, leg and shin the bones, sleeve, wrist and calf how thick, ankle how high above the sole,
     foot their boots, trunk whose template, waist half as wide as the belt, k how movements are made smaller for them, step the same for their steps, low for whatever hangs from the belt. */
  var SIZE = {
    f: { hip: 13, sho: 19, neck: 21, wide: 4, hips: 1.6, arm: 4.7, fore: 4.6, leg: 5.1, shin: 4.9, sleeve: 3, wrist: 2, calf: 3, ankle: 2.4, foot: 'small', trunk: 'f', waist: 2.6, k: 1, step: 1, low: 1 },
    m: { hip: 14, sho: 20, neck: 22, wide: 5, hips: 2, arm: 5, fore: 5, leg: 5.7, shin: 5.3, sleeve: 3.4, wrist: 2.6, calf: 3.4, ankle: 2.4, foot: 'big', trunk: 'm', waist: 3.4, k: 1.04, step: 1, low: 1 },
    k: { hip: 7, sho: 11, neck: 12, wide: 3, hips: 1.5, arm: 2.9, fore: 2.9, leg: 2.4, shin: 2.4, sleeve: 2, wrist: 2, calf: 2, ankle: 1.6, foot: 'tiny', trunk: 'k', waist: 2.8, k: 0.6, step: 0.62, low: 0.5 }
  }, sized = {};
  function change(z, o) { var q = {}, k; for (k in z) q[k] = z[k]; for (k in o) q[k] = typeof o[k] === 'number' && o[k] < 0 || k === 'by' ? q[k] : o[k]; return q; }
  /* Everybody has a size of their own: by age, and a little by who they are (v.build -1 slim, 1 broad, v.tall -1, 0, 1). */
  B.sizeOf = function (v) {
    var key = v.sex + v.stage + (v.build || 0) + (v.tall || 0) + (v.small || 0), z = sized[key], n; if (z) return z;
    if (v.stage === 'child') { n = v.small || 0; z = change(SIZE.k, n === 2 ? { hip: 5, sho: 8, neck: 9, leg: 1.6, shin: 1.5, arm: 2.5, fore: 2.4, wide: 2.6, k: 0.5, low: 0.36, rows: [3] } : n ? { hip: 6, sho: 10, neck: 11, leg: 2, shin: 1.9, k: 0.56, low: 0.44 } : {}); }
    else {
      z = change(SIZE[v.sex], v.stage === 'teen' ? (v.sex === 'f' ? { hip: 11, sho: 16, neck: 18, arm: 4.2, fore: 4.1, leg: 4.2, shin: 4, k: 0.9, low: 0.84, wide: 3.7, rows: [5], calf: 2.6 } : { hip: 12, sho: 17, neck: 19, arm: 4.4, fore: 4.4, leg: 4.7, shin: 4.5, wide: 4, waist: 2.5, k: 0.92, low: 0.9, rows: [5], cols: -1, sleeve: 3, wrist: 2, calf: 3, foot: 'small' }) : v.stage === 'elder' ? { hip: SIZE[v.sex].hip - 1, sho: SIZE[v.sex].sho - 1, neck: SIZE[v.sex].neck - 1, leg: SIZE[v.sex].leg - 0.5, shin: SIZE[v.sex].shin - 0.5, low: 0.94 } : {});
      z.step = G._.STRIDE[v.stage] / G._.STRIDE.adult; if (v.stage !== 'teen') { if (v.build > 0) { z.cols = 1; z.wide += 1; z.waist += 1; z.hips += 0.4; z.calf += 0.4; } else if (v.build < 0 && v.sex === 'm') { z.cols = -1; z.wide -= 0.8; z.waist -= 0.9; z.sleeve = 3; z.wrist = 2; z.calf = 3; } }
      n = v.tall || 0; z.hip += n; z.sho += n; z.neck += n; z.leg += n * 0.5; z.shin += n * 0.5;
    }
    if (v.stage === 'child') z.step = G._.STRIDE.child / G._.STRIDE.adult * (v.small === 2 ? 0.85 : 1); return (sized[key] = z);
  };
  /* A template with a row less, or a column more or less on each side of the middle, for other sizes. */
  function fitted(q, z, side) {
    var key = (z.rows || '') + '/' + (z.cols || 0), alt, r, ox, oy, cut; if (key === '/0') return q; alt = q.alt || (q.alt = {}); if (alt[key]) return alt[key]; r = q.r.slice(); ox = q.ox; oy = q.oy;
    if (z.rows) z.rows.forEach(function (n) { r.splice(n, 1); oy--; });
    if (z.cols) { cut = side ? [4] : [3, 7]; r = r.map(function (l) { return l.split('').map(function (c, i) { return cut.indexOf(i) < 0 ? c : z.cols > 0 ? c + c : ''; }).join(''); }); if (!side) ox += z.cols; }
    return (alt[key] = { ox: ox, oy: oy, r: r, mid: q.mid && Math.min(q.mid, oy - 1) });
  }
  /* What makes somebody different from everybody else who wears the same: how they are built, and small choices of their own. */
  B.about = function (v, p) {
    var id = p.id || 0, h = id ? G.hash(id, 41, 3) : 0.5, a; v.build = h < 0.26 ? -1 : h > 0.8 ? 1 : 0; if (v.sex === 'f' && v.build < 0) v.build = 0; h = id ? G.hash(id, 42, 5) : 0.5; v.tall = v.stage === 'child' || v.stage === 'baby' ? 0 : h < 0.25 ? -1 : h > 0.78 ? 1 : 0; v.own = id ? Math.floor(G.hash(id, 43, 7) * 4) : 0;
    if (v.stage === 'child') { a = p.born !== undefined && G.S && G.age ? G.age(p) : 9; v.small = a < 5 ? 2 : a < 8 ? 1 : 0; } return v;
  };

  /* ---- one picture ----
     v what is seen of them (G._.seen, with what B.about adds), view 0 toward us, 1 away, 2 left, 3 right, J the joints of this picture. */
  B.draw = function (v, view, J, o) {
    var z = B.sizeOf(v), wear = B.dress(v, z), tones = wear.tones, side = view > 1, m = view === 2 ? -1 : 1, P = sheets[0].wipe(), N = sheets[1].wipe(), lean = J.lean || 0, tilt = J.tilt || 0, hip, neck, shoN, shoF, aN, aF, lN, lF, q;
    /* where a spot of theirs is on the sheet */
    function at(p) { var f = Math.round(p[0]), s = Math.round(p[1]), u = p[2]; return side ? [X0 + m * f, Y0 - Math.round(u)] : view === 0 ? [X0 - s, Y0 - Math.round(u - p[0] * DEEP)] : [X0 + s, Y0 - Math.round(u + p[0] * DEEP)]; }
    hip = [J.hip ? J.hip[0] : 0, J.hip ? J.hip[1] : 0, z.hip + (J.hip ? Math.round(J.hip[2] * (z.trunk === 'k' ? 0.8 : 1)) : 0)];
    neck = [hip[0] + lean, hip[1] + tilt, hip[2] + z.neck - z.hip + (J.rise ? 1 : 0) - (side ? 0 : Math.abs(lean) * 0.25)];
    var top = z.sho - z.hip, part = top / (z.neck - z.hip), twist = J.twist || 0, slant = J.slant || 0;
    shoN = [hip[0] + lean * part + twist - (side ? 0.6 : 0), hip[1] + tilt * part + z.wide, hip[2] + top + (J.rise ? 1 : 0) - slant]; shoF = [hip[0] + lean * part - twist + (side ? 1.6 : 0), hip[1] + tilt * part - z.wide, hip[2] + top + (J.rise ? 1 : 0) + slant];
    function arm(sho, a, s) { var h = a.h; h = [sho[0] + h[0] * z.k, sho[1] + h[1] * z.k * s, sho[2] + h[2] * z.k]; return bend(sho, h, z.arm, z.fore, a.e || [-1, 0.5 * s, -0.4]); }
    aN = arm(shoN, J.N, 1); aF = arm(shoF, J.F, -1);
    function leg(a, s) {
      var h = [hip[0], hip[1] + z.hips * s, hip[2] - 0.6], q = [a.a[0] * z.step, a.a[1] === undefined ? z.hips * s : a.a[1] * s, z.ankle + (a.a[2] || 0) * z.k], d = Math.sqrt((q[0] - h[0]) * (q[0] - h[0]) + (q[1] - h[1]) * (q[1] - h[1]) + (q[2] - h[2]) * (q[2] - h[2])), long = Math.max(z.leg + z.shin, d + 0.06) * (a.k || 1) / (z.leg + z.shin), r;
      r = bend(h, q, z.leg * long, z.shin * long, a.e || [1, 0.15 * s, 0.1]); return { hip: h, knee: r[0], ankle: q, boot: a.b || 'flat', up: (a.a[2] || 0) * z.k, f: a.a[0] * z.step, s: q[1] };
    }
    lN = leg(J.n, 1); lF = leg(J.f, -1);
    var fig = { v: v, z: z, view: view, side: side, m: m, at: at, J: J, o: o || {}, wear: wear, tones: tones, hip: hip, neck: neck, shoN: shoN, shoF: shoF, aN: aN, aF: aF, lN: lN, lF: lF, X: X0, Y: Y0 }, back = view === 1;
    B.last = fig;
    /* what is farthest away first */
    if (back && J.load === 'arms' && o && o.p && o.p.carry && o.p.carry.id) { q = spotOf('arms', o.p.carry.id, fig); B.thing(P, o.p.carry.id, q[0], q[1], 0); }
    if (back && J.tool && !J.load && o && o.p && (J.tool.id || o.p.tool)) { q = at(aN[1]); B.held(P, J.tool.id || o.p.tool, q[0], q[1], J.tool.deg === undefined ? 45 : J.tool.deg, 1, J.f || 0); }
    q = G._.headBack ? G._.headBack(v, view, headOf(J)) : null; if (q && view !== 1) hangHead(P, q, fig);
    if (wear.before) wear.before(P, fig);
    if (side) { B.arm(P, fig, aF, shoF, true); B.leg(P, fig, lF, true); B.leg(P, fig, lN, false); }
    else { if (J.F.h[0] * (back ? -1 : 1) < -1.5) B.arm(P, fig, aF, shoF, true); if (J.N.h[0] * (back ? -1 : 1) < -1.5) B.arm(P, fig, aN, shoN, true); q = lN.f * (back ? -1 : 1) < lF.f * (back ? -1 : 1); B.leg(P, fig, q ? lN : lF, true); B.leg(P, fig, q ? lF : lN, false); }
    if (wear.below) wear.below(P, fig);
    q = wear.trunk[side ? 'side' : back ? 'back' : 'front']; q = [fitted(q, z, side), at(hip)]; B.hang(P, q[0], q[1][0], q[1][1], tones, { flip: view === 2, lean: side ? lean : -tilt * (back ? -1 : 1), rise: J.rise, dots: wear.dots, mid: side ? m * 2.6 : 0 });
    if (wear.above) { P.rec = []; wear.above(P, fig); fig.cape = P.rec; P.rec = null; }
    hangHead(P, headFor(v, faces(view, J.look), J), fig);
    P.contour();
    /* what they carry before them or on their head */
    var load = J.load && o && o.p && o.p.carry && o.p.carry.id, tool = !load && J.tool && o && o.p ? J.tool.id || o.p.tool : null; if (load && !(J.load === 'arms' && view === 1)) { q = spotOf(J.load, load, fig); B.thing(P, load, q[0], q[1], J.f || 0); }
    if (tool && !back) { q = at(aN[1]); B.held(N, tool, q[0], q[1], J.tool.deg === undefined ? 45 : J.tool.deg, side ? m : -1, J.f || 0); }
    /* the arms before the body have a line of their own; what a cape covers of them is not seen */
    function inFront(J1) { return side || !(J1.h[0] * (back ? -1 : 1) < -1.5); }
    function arms(only) { if (!side && inFront(J.F)) B.arm(N, fig, aF, shoF, false, only); if (inFront(J.N)) B.arm(N, fig, aN, shoN, false, only); }
    if (fig.cape) { arms('up'); N.contour(); fig.cape.forEach(function (i) { N.d[i] = '.'; }); P.over(N); N.wipe(); arms('low'); } else arms();
    N.contour(); P.over(N);
    return P.cut(X0, Y0);
  };
  /* Where a load is: before the belly, or standing on the head. */
  function spotOf(how, id, g) { var z = g.z, a = g.at(g.hip), n = g.at(g.neck); if (how === 'head') return [n[0] + (g.side ? g.m : 0), n[1] - (z.trunk === 'k' ? 8 : 8) - B.floorOf(id) + 11]; return g.side ? [a[0] + g.m * (z.waist + 5.6), a[1] - 2 - (z.trunk === 'k' ? 1 : 2)] : [a[0], a[1] - (g.view === 1 ? 4 : 2)]; }
  /* They look to one side while the body stays as it is. */
  function faces(view, look) { return !look ? view : view > 1 ? (look > 0 ? 0 : view) : look < 0 ? 2 : 3; }
  function headOf(J) { return { swing: J.swing || 0, eyes: J.eyes || 'open', mouth: J.mouth || 0, nod: J.nod || 0, ribbon: J.ribbon }; }
  function headFor(v, view, J) { return G._.head ? G._.head(v, view, headOf(J)) : plainHead(v, view); }
  function hangHead(P, q, g) { var a = g.at(g.neck), J = g.J; a = [a[0] + (J.head ? J.head[0] * (g.side ? g.m : 1) : 0), a[1] + (J.head ? J.head[1] : 0)]; q.r.forEach(function (l, j) { for (var i = 0; i < l.length; i++) if (l[i] !== '.') P.set(a[0] - q.ox + i, a[1] - q.oy + j, l[i]); }); }

  /* An arm in its sleeve, with a hand. */
  B.arm = function (P, g, a, sho, far, only) {
    var w = g.wear.arm, z = g.z, t = g.tones, S = g.at(sho), E = g.at(a[0]), F = g.at(a[1]), dim = far && g.side ? 1 : 0, sk = deeper(t.S, dim), up = deeper(t[w.up || 'N'], dim), low = w.low ? deeper(t[w.low], dim) : sk, mid;
    if (only !== 'up') B.limb(P, [E, F], w.low ? z.wrist + 0.4 : z.wrist, low); if (only === 'low') { B.hand(P, g, F, E, sk); return; } mid = w.short ? [Math.round((S[0] + E[0]) / 2), Math.round((S[1] + E[1]) / 2)] : E;
    if (w.up === 'S') B.limb(P, [S, E], z.wrist + 0.4, sk); else { if (w.short) B.limb(P, [S, E], z.wrist, sk); B.limb(P, [S, mid], z.sleeve + (w.wide || 0), up); }
    if (!only) B.hand(P, g, F, E, sk);
  };
  B.hand = function (P, g, F, E, sk) { P.set(F[0], F[1], sk[2]).set(F[0] - 1, F[1], sk[1]).set(F[0], F[1] - 1, sk[2]).set(F[0] - 1, F[1] - 1, sk[1]); };
  function deeper(r, n) { return n ? [r[1], r[2], r[3], r[3], r[4]] : r; }
  B.deeper = deeper;

  /* A leg, bare or in trousers, with the boot for this moment of the step. */
  B.leg = function (P, g, l, far) {
    var w = g.wear.leg, z = g.z, t = g.tones, dim = far ? 1 : 0, A = g.at(l.hip), K = g.at(l.knee), F = g.at(l.ankle), up = deeper(t[w.up || 'S'], dim), low = deeper(t[w.low || w.up || 'S'], dim), th = w.up === 'S' || !w.up ? z.calf : z.calf + 0.2;
    B.limb(P, [K, F], w.low === 'S' || !w.low && (w.up === 'S' || !w.up) ? z.calf - 0.8 : z.calf, low); B.limb(P, [A, K], th, up); B.boot(P, g, l, F, dim);
  };
  /* Boots, one for each moment of a step. Joint: the ankle. From the side they point to the right. */
  var BOOTS = {
    tiny: { flat: [1, 1, '.2.', '321'], strike: [1, 1, '.21', '32.'], off: [1, 1, '32.', '.32'], swing: [1, 1, '32.', '.3.'], reach: [1, 1, '.21', '3..'], kick: [1, 1, '33.', '.2.'] },
    small: { flat: [1, 2, '.32.', '.322', '3221'], strike: [1, 2, '.3.1', '.322', '322.'], off: [1, 2, '32..', '332.', '.321'], swing: [1, 2, '33..', '.321', '.3..'], reach: [1, 2, '.321', '322.', '....'], kick: [1, 1, '.33.', '332.', '.32.', '..1.'] },
    big: { flat: [2, 2, '.322.', '.3221', '32221'], strike: [2, 2, '.32.1', '.3222', '3222.'], off: [2, 2, '322..', '3322.', '.3221'], swing: [2, 2, '332..', '.3221', '.32..'], reach: [2, 2, '.3221', '3222.', '.....'], kick: [2, 1, '.332.', '3332.', '.322.', '..21.'] }
  }, FRONT = { flat: ['122', '123', '223'], strike: ['122', '112', '223'], off: ['...', '223', '333'], swing: ['223', '233', '...'], reach: ['112', '122', '...'], kick: ['...', '334', '...'] }, REAR = { flat: ['123', '123', '334'], strike: ['123', '233', '...'], off: ['123', '334', '444'], swing: ['334', '344', '...'], reach: ['123', '233', '...'], kick: ['334', '344', '344'] };
  B.boot = function (P, g, l, F, dim) {
    var t = deeper(g.tones.B, dim), rows, x, y, q, i, j, c; if (g.side) { q = BOOTS[g.z.foot][l.boot] || BOOTS[g.z.foot].flat; rows = q.slice(2); x = F[0]; y = Y0 - 1 - Math.round(l.up) + (l.boot === 'kick' ? 1 : 0) - (rows.length > 2 ? 2 : 1); for (j = 0; j < rows.length; j++) for (i = 0; i < rows[j].length; i++) if ((c = rows[j][i]) !== '.') P.set(g.m > 0 ? x - q[0] + i : x + q[0] - i, y + j, t[+c]); return; }
    rows = (g.view === 1 ? REAR : FRONT)[l.boot] || FRONT.flat; y = Y0 - 1 - Math.round(l.up - l.f * (g.view === 1 ? -DEEP : DEEP)); x = F[0]; q = g.z.foot === 'tiny'; for (j = q ? 1 : 0; j < 3; j++) for (i = 0; i < (q ? 2 : 3); i++) if ((c = rows[j][i]) !== '.') P.set(x - 1 + i, y - 2 + j, t[+c]);
  };

  /* ---- the smallest ones ----
     They sit in a little gown, wave and put everything into their mouth, crawl on hands and knees, and sleep wrapped up. J.mode: sit, crawl, lie; J.N and J.F: where the hands are, from the shoulder. */
  var GOWN = { front: B.part(4, 4, '..22222..\n.2222222.\n.2222222.\n222232222\n.xyyyyyz.'), side: B.part(3, 4, '.2222...\n.22222..\n222222..\n2222222.\n.xyyyyy.') }, WRAP = B.part(9, 6, '.....222222....\n...2222222222..\n..222232222322.\n.2222322223222.\n.2223222232222.\n..33222322222..\n....33333333...');
  B.baby = function (v, view, J, o) {
    var P = sheets[0].wipe(), N = sheets[1].wipe(), side = view > 1, m = view === 2 ? -1 : 1, c = B.dress(Object.assign({}, v, { stage: 'child' }), SIZE.k).tones, t = { M: c.K || (v.wear === 'reed_cape' ? c.R : c.M), T: c.T, S: c.S, L: c.L }, X = X0, Y = Y0 - 1, h, a, b, r = J.rise ? 1 : 0, up = J.up || 0;
    function limb(pts, tones) { B.limb(P, pts.map(function (p) { return [X + m * p[0], Y - p[1]]; }), 2, tones); }
    function head(x, y, turn) { var q = headFor(v, turn === undefined ? faces(view, J.look) : turn, J), i, j; for (j = 0; j < q.r.length; j++) for (i = 0; i < q.r[j].length; i++) if (q.r[j][i] !== '.') P.set(X + m * x - q.ox + i, Y - y - q.oy + j, q.r[j][i]); }
    if (J.mode === 'lie') { B.hang(P, WRAP, X + 3, Y - r, t, {}); if (r) for (a = -4; a < 8; a++) P.set(X + a, Y, t.M[3]); head(-5, 2, 0); return P.contour().cut(X0, Y0); }
    if (J.mode === 'crawl') {
      a = J.step; b = [2, 1, 0, -1, -2, -1, 0, 1][a & 7]; h = [0, 1, 0, 0, 0, 1, 0, 0][a & 7];
      if (side) { limb([[2, 4], [2 - b * 0.8, 0]], deeper(t.S, 1)); limb([[-4, 3], [-4 + b * 0.8, 0], [-6 + b * 0.8, 0]], deeper(t.S, 1)); B.limb(P, [[X - m * 4, Y - 4 - h], [X + m * 1.5, Y - 5 - h]], 5, t.M); limb([[2, 4], [2 + b, 0]], t.S); limb([[-4, 3], [-4 - b * 0.8, 0], [-6 - b * 0.8, 0]], t.S); head(4, 6 + h); }
      else if (view === 1) { head(0, 6 + h); limb([[-4, 4], [-4, 1 + (b > 0 ? 1 : 0)]], t.S); limb([[4, 4], [4, 1 + (b < 0 ? 1 : 0)]], t.S); P.oval(X, Y - 3.5 - h, 4, 3.4, t.M[2]); shadeOn(P, X, Y - 3.5 - h, 4, 3.4, t.M); limb([[-2.5, 0]], t.S); limb([[2.5, 0]], t.S); }
      else { P.oval(X, Y - 6 - h, 4, 3, t.M[2]); shadeOn(P, X, Y - 6 - h, 4, 3, t.M); limb([[-4, 4], [-4, b > 0 ? 1 : 0]], t.S); limb([[4, 4], [4, b < 0 ? 1 : 0]], t.S); head(0, 3 + h); }
      return P.contour().cut(X0, Y0);
    }
    if (side) { B.hang(P, GOWN.side, X, Y - up, t, { flip: m < 0, rise: r }); limb([[2, 1 + up], [5 + (J.kick || 0) * 0.5, 1 + up + (J.kick || 0)]], t.S); limb([[5, 2 + up + (J.kick || 0)]], t.S); head(1, 5 + r + up); }
    else { B.hang(P, GOWN.front, X, Y - up, t, { rise: r }); if (!view) { limb([[-2.5, 0 + up + (J.kick || 0)]], t.S); limb([[3.5, 0 + up]], t.S); } head(0, 5 + r + up); }
    P.contour(); [[J.N, 1], [J.F, -1]].forEach(function (q) { var s = q[1], g = side ? [s > 0 ? 0 : 2, 4 + r + up] : [(view ? 1 : -1) * s * 3, 4 + r + up], e = side ? [g[0] + q[0].h[0], g[1] + q[0].h[2]] : [g[0] + (view ? 1 : -1) * s * q[0].h[1], g[1] + q[0].h[2]]; B.limb(N, [[X + m * g[0], Y - g[1]], [X + m * e[0], Y - e[1]]], 2, t.M); B.hand(N, null, [Math.round(X + m * e[0]), Math.round(Y - e[1])], null, t.S); });
    N.contour(); return P.over(N).cut(X0, Y0);
  };
  function shadeOn(P, cx, cy, rx, ry, t) { for (var y = Math.floor(cy - ry); y <= cy + ry; y++) for (var x = Math.floor(cx - rx); x <= cx + rx; x++) { var a = (x - cx) / rx, b = (y - cy) / ry, l; if (a * a + b * b > 1.02) continue; l = -a * 0.7 - b * 0.7; P.set(x, y, t[l > 0.35 ? 1 : l < -0.4 ? 3 : 2]); } }

  /* ---- heads as simple as can be, only for as long as js/62-heads.js is not there ---- */
  var PLAIN = {
    b: [BR.part(3, 6, '..iHi..\n.isssi.\nissssst\nskssskt\nskssskt\nSsssssS\n.tssst.'), BR.part(3, 6, '..iHi..\n.ihhhi.\nihhhhii\nihhhhii\nthhhiit\nttssstt\n.tttst.'), BR.part(3, 6, '..iHi..\n.ihhss.\nihhssss\nihsksks\nttsksks\n.tSssss\n..tsst.')],
    f: [BR.part(4, 8, '..ihhhi..\n.ihHHhhi.\nihHHhhhhi\nihhihhihi\nihsssssii\niskssskti\nisksssktt\n.oSsssSo.\n...tst...'), BR.part(4, 8, '..ihhhi..\n.ihHHhhi.\nihHHhhhhi\nihHhhhhii\nihhhhhhii\nihhhhhhii\n.ihhhhii.\n..iihii..\n...tst...'), BR.part(4, 8, '..ihhhi..\n.ihHHhhi.\nihHHhhhhi\nihhhihsss\nihiosksks\noiitskskt\n.oitSsss.\n..ootss..\n....tt...')],
    m: [BR.part(4, 8, '..ihhhi..\n.ihHHhhi.\nihHhhhhhi\nihhhhihhi\nisssssst.\niskssskt.\n.skssskt.\n.SsssssS.\n...tst...'), BR.part(4, 8, '..ihhhi..\n.ihHHhhi.\nihHHhhhhi\nihHhhhhii\nihhhhhhii\n.ihhhhii.\n.tihhiit.\n..tttst..\n...tst...'), BR.part(4, 8, '..ihhhi..\n.ihHHhhi.\nihHHhhhhi\nihhhhhhih\n.iihsssss\n.oistksks\n..tstksks\n..ttSsss.\n....tt...')]
  };
  function plainHead(v, view) {
    var q = (v.stage === 'baby' ? PLAIN.b : PLAIN[v.sex])[view > 1 ? 2 : view], h = G._.HAIRS[v.hair], s = G._.SKINS[v.skin], map = { H: h[0], h: h[1], i: h[2], o: 'k', S: 's', s: s[1], t: s[2], k: 'k' };
    return { ox: view === 2 ? q.r[0].length - 1 - q.ox : q.ox, oy: q.oy, r: q.r.map(function (l) { l = l.split('').map(function (c) { return map[c] || c; }); if (view === 2) l.reverse(); return l.join(''); }) };
  }

  /* ---- what others call ---- */
  G._.personPx = function (p, o) {
    o = o || {}; var v = G._.seen(p, o.stage), M = G._.MOVES, name = M[o.move] ? o.move : M[o.pose] ? o.pose : 'stand', view = o.dir === undefined ? (p.dir || 0) & 3 : o.dir & 3, f = (o.frame || 0) % (M[name].n || 1); B.about(v, p); o = Object.assign({}, o, { p: p, frame: f }); return v.stage === 'baby' ? B.baby(v, view, B.joints(name, f, v, view, o), o) : B.draw(v, view, B.joints(name, f, v, view, o), o);
  };
  G._.personArt = function (p, o) { var q = G._.personPx(p, o), c = q.canvas(); c.fx = q.fx; c.fy = q.fy; return c; };
})();
