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
    /* A single pixel of meadow between an arm and the body is no gap but a fault: it becomes shade. Two of them, one above the other, as well. */
    plug() { var w = this.w, d = this.d, x, y, i; for (y = this.y0 + 1; y < this.y1; y++) for (x = this.x0 + 1; x < this.x1; x++) { i = y * w + x; if (d[i] !== '.' || d[i - 1] === '.' || d[i + 1] === '.' || d[i - w] === '.') continue; if (d[i + w] === '.' && (d[i + w - 1] === '.' || d[i + w + 1] === '.' || d[i + w * 2] === '.')) continue; d[i] = (LINE[d[i - 1]] || 'kk')[1]; if (d[i] === '.') d[i] = 'a'; } return this; }
    over(q) { for (var y = Math.max(0, q.y0); y <= q.y1; y++) for (var x = Math.max(0, q.x0); x <= q.x1; x++) { var c = q.d[y * q.w + x]; if (c !== '.') this.d[y * this.w + x] = c; } if (q.x1 >= 0) { this.x0 = Math.min(this.x0, Math.max(0, q.x0)); this.y0 = Math.min(this.y0, Math.max(0, q.y0)); this.x1 = Math.max(this.x1, q.x1); this.y1 = Math.max(this.y1, q.y1); } return this; }
    /* The other way around: what q shows only where nothing is yet. */
    under(q) { var x, y, i; for (y = q.y0; y <= q.y1; y++) for (x = q.x0; x <= q.x1; x++) if (q.d[i = y * q.w + x] !== '.' && this.d[i] === '.') this.set(x, y, q.d[i]); return this; }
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
    if (pts.length < 2) pts = [pts[0], pts[0]];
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

  /* How big somebody is: hip, sho (shoulders) and neck above the ground, wide from the middle to a shoulder, arm and fore, leg and shin the bones, sleeve, wrist and calf how thick, ankle how high above the sole,
     foot their boots, trunk whose template, waist half as wide as the belt, k how movements are made smaller for them, step the same for their steps, low for whatever hangs from the belt, l and w for legs folded on the ground, forward and to the side. */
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
    if (v.stage === 'child') z.step = G._.STRIDE.child / G._.STRIDE.adult; z.l = z.trunk === 'k' ? 0.5 + (z.hip - 5) * 0.04 : (z.leg + z.shin) / 10.4; z.w = z.trunk === 'k' ? 0.62 : z.l; return (sized[key] = z);
  };
  /* A template with a row less, or a column more or less on each side of the middle, for other sizes. */
  function fitted(q, z, side, less) {
    var key = (z.rows || '') + '/' + (z.cols || 0) + (less ? '-' + less : ''), alt, r, ox, oy, cut; if (key === '/0') return q; alt = q.alt || (q.alt = {}); if (alt[key]) return alt[key]; r = q.r.slice(); ox = q.ox; oy = q.oy;
    if (z.rows) z.rows.forEach(function (n) { r.splice(n, 1); oy--; });
    for (cut = 0; cut < (less || 0) && r.length > 4; cut++) { r.splice(Math.max(3, Math.min(r.length - 2, 6 - (cut & 1))), 1); oy--; }
    if (z.cols) { cut = side ? [4] : [3, 7]; r = r.map(function (l) { return l.split('').map(function (c, i) { return cut.indexOf(i) < 0 ? c : z.cols > 0 ? c + c : ''; }).join(''); }); if (!side) ox += z.cols; }
    return (alt[key] = { ox: ox, oy: oy, r: r, mid: q.mid && Math.min(q.mid, oy - 1) });
  }
  /* What makes somebody different from everybody else who wears the same: how they are built, and small choices of their own. */
  B.about = function (v, p) {
    var id = p.id || 0, h = id ? G.hash(id, 41, 3) : 0.5, a; v.build = h < 0.26 ? -1 : h > 0.8 ? 1 : 0; if (v.sex === 'f' && v.build < 0) v.build = 0; h = id ? G.hash(id, 42, 5) : 0.5; v.tall = v.stage === 'child' || v.stage === 'baby' ? 0 : h < 0.25 ? -1 : h > 0.78 ? 1 : 0; v.own = id ? Math.floor(G.hash(id, 43, 7) * 4) : 0;
    if (v.stage === 'child') { a = p.born !== undefined && G.S && G.age ? G.age(p) : 9; v.small = a < 5 ? 2 : a < 8 ? 1 : 0; } return v;
  };

  /* ---- one picture ----
     v what is seen of them (G._.seen, with what B.about adds), view 0 toward us, 1 away, 2 left, 3 right, J the joints of this picture, o.p the person.
     J: hip [forward, side, up] as they stand, or seat: how high the hip is above the ground; lean: how far the neck is ahead of the hip, turn: how far the back bends, in degrees, if it is more than that; tilt to the side,
     twist and slant of the shoulders, rise 1 breathing in. N, F the near and the other arm: {h: hand, e: where the elbow points, on: what h is counted from: shoulder, knee, hip, mouth, head, ground, tool}. n, f the legs:
     {a: ankle, knee: if it is not to be worked out, b: boot, k: how bent}. head [x, y], look -1 or 1, nod, eyes, mouth, swing. tool {id, deg, to: how far along the handle the other hand is, slide: how much nearer to its end it is held}, load.
     Functions (P, fig) for whatever else is there, from back to front: under the body, before the legs, over the clothes, after the body with a line of its own, last on top of everything; and beyond, seen from behind,
     for what they hold away from us and what reaches out past them. */
  B.draw = function (v, view, J, o) {
    var z = B.sizeOf(v), wear = B.dress(v, z), tones = wear.tones, side = view > 1, back = view === 1, m = view === 2 ? -1 : 1, P = sheets[0].wipe(), N = sheets[1].wipe(), lean = J.lean || 0, tilt = J.tilt || 0, sits = J.seat !== undefined, rise = J.rise ? 1 : 0, long = z.neck - z.hip, top = z.sho - z.hip, bow = (J.turn || 0) * Math.PI / 180, hip, neck, q, p = o && o.p, fig, sn = Math.sin(bow), cs = Math.cos(bow), dp = bow ? 0.34 : DEEP;
    /* where a spot of theirs is on the sheet */
    function at(p) { var f = Math.round(p[0]), s = Math.round(p[1]), u = p[2]; return side ? [X0 + m * f, Y0 - Math.round(u)] : view === 0 ? [X0 - s, Y0 - Math.round(u - p[0] * dp)] : [X0 + s, Y0 - Math.round(u + p[0] * dp)]; }
    fig = { v: v, z: z, view: view, side: side, back: back, m: m, at: at, J: J, o: o || {}, wear: wear, tones: tones, X: X0, Y: Y0, sits: sits }; B.last = fig;
    q = J.hip || NIL; hip = fig.hip = [q[0] * (sits ? z.l : 1), q[1], sits ? Math.max(1.6, J.seat * z.l) : z.hip + Math.round(q[2] * (z.trunk === 'k' ? 0.8 : 1))];
    neck = fig.neck = [hip[0] + lean + sn * long, hip[1] + tilt, hip[2] + long * cs + rise - (side ? 0 : Math.abs(lean) * 0.25)];
    function leg(a, s) {
      var h = [hip[0], hip[1] + z.hips * s, hip[2] - 0.6], q = [a.a[0] * (sits ? z.l : z.step), a.a[1] === undefined ? z.hips * s : a.a[1] * (sits ? z.w : 1) * s, z.ankle + (a.a[2] || 0) * (sits ? z.l : z.k)], d, long, r; if (sits) q[2] = Math.max(1, a.a[2] * z.l);
      if (a.knee) r = [[a.knee[0] * z.l, a.knee[1] === undefined ? z.hips * s : a.knee[1] * z.w * s, a.knee[2] * z.l]];
      else { d = Math.sqrt((q[0] - h[0]) * (q[0] - h[0]) + (q[1] - h[1]) * (q[1] - h[1]) + (q[2] - h[2]) * (q[2] - h[2])); long = Math.max(z.leg + z.shin, d + 0.06) * (side ? a.k || 1 : 1) / (z.leg + z.shin); r = bend(h, q, z.leg * long, z.shin * long, a.e || [1, 0.15 * s, 0.1]); }
      return { hip: h, knee: r[0], ankle: q, boot: a.b || 'flat', up: sits ? q[2] - 1 : (a.a[2] || 0) * z.k, f: q[0], s: q[1], sign: s };
    }
    var lN = fig.lN = leg(J.n, 1), lF = fig.lF = leg(J.f, -1), twist = J.twist || 0, slant = J.slant || 0, part = top / long, shoN, shoF, aN, aF;
    shoN = fig.shoN = [hip[0] + lean * part + sn * top + twist - (side ? 0.6 : 0), hip[1] + tilt * part + z.wide, hip[2] + top * cs + rise - slant]; shoF = fig.shoF = [hip[0] + lean * part + sn * top - twist + (side ? 1.6 : 0), hip[1] + tilt * part - z.wide, hip[2] + top * cs + rise + slant];
    function arm(sho, a, s, l) {
      var h = a.h, k = z.k, c = sho, on = a.on; if (side && a.palm && !on && h[2] > 2 && Math.abs(h[0]) < 5) h = [s > 0 ? -3.6 : 6, h[1], h[2] - 0.6];          /* raised hands never cover the face */
      if (on) { c = on === 'knee' ? l.knee : on === 'hip' ? [hip[0], hip[1] + z.hips * s, hip[2]] : on === 'mouth' ? [neck[0] + (J.head ? J.head[0] : 0) + (side ? 3.4 : 2) * (z.trunk === 'k' ? 0.8 : 1), neck[1], neck[2] + (side ? 1 : 0.6) - (J.head ? J.head[1] : 0)] : on === 'head' ? [neck[0] + (J.head ? J.head[0] : 0), neck[1] + 3.4 * s, neck[2] + 6 - (J.head ? J.head[1] : 0)] : on === 'ground' ? [0, 0, 0] : on === 'foot' ? l.ankle : on === 'near' || on === 'tool' ? aN[1] : sho; k = on === 'ground' ? z.l : 1; if (on === 'tool') { q = J.tool.deg * Math.PI / 180; c = [c[0] + (side ? Math.sin(q) * J.tool.to : 0), c[1] + (side ? 0 : Math.sin(q) * J.tool.to), c[2] + Math.cos(q) * J.tool.to]; return bend(sho, c, z.arm, z.fore, a.e ? [a.e[0], a.e[1] * s, a.e[2]] : [-1, 0.5 * s, -0.4]); } }
      h = [c[0] + h[0] * k, c[1] + h[1] * k * s, c[2] + h[2] * k]; h = bend(sho, h, z.arm, z.fore, a.e ? [a.e[0], a.e[1] * s, a.e[2]] : [-1, 0.5 * s, -0.4]); h.palm = a.palm; return h;
    }
    aN = fig.aN = arm(shoN, J.N, 1, lN); aF = fig.aF = arm(shoF, J.F, -1, lF);
    var load = J.load && p && p.carry && p.carry.id, tool = !load && J.tool && (J.tool.id || (p && p.tool && B.slim(p.tool))), deg = J.tool && J.tool.deg !== undefined ? J.tool.deg : 45, toolX = side ? m : back ? 1 : -1;
    /* where the grip of the tool goes; slide: how much nearer to its end the hand holds it */
    function gripped() { var a = at(aN[1]), d = deg * Math.PI / 180, k = J.tool.slide || 0; return [a[0] + Math.round(Math.sin(d) * toolX * k), a[1] - Math.round(Math.cos(d) * k)]; }
    /* is a hand before the body, as we see it */
    function front(a, J1) { return side || (J1.over !== undefined ? J1.over : (a[1][0] - neck[0]) * (back ? -1 : 1) > -1.5); }
    /* ---- what is farthest away first ---- */
    if (J.under) J.under(P, fig);
    if (back) { if (load && J.load === 'arms') { q = spotOf('arms', load, fig); heap(P, q, p, J, fig); } if (tool) { q = gripped(); if (!B.held(P, tool, q[0], q[1], deg, toolX, J.f2 || 0)) P.contour(); } }
    q = G._.headBack ? G._.headBack(v, view, headOf(J, fig)) : null; if (q && !back) hangHead(P, q, fig);
    if (wear.before && !sits && !J.lies) wear.before(P, fig);
    if (!front(aF, J.F)) B.arm(P, fig, aF, shoF, true); else if (side) B.arm(P, fig, aF, shoF, true); if (!front(aN, J.N)) B.arm(P, fig, aN, shoN, true);
    q = lN.f * (back ? -1 : 1) < lF.f * (back ? -1 : 1);
    function legs() { if (side) { B.leg(P, fig, lF, true); B.leg(P, fig, lN, false); } else { B.leg(P, fig, q ? lN : lF, true); B.leg(P, fig, q ? lF : lN, false); } }
    function trunk() { var t = wear.trunk[side ? 'side' : back ? 'back' : 'front'], h = at(hip); t = fitted(t, z, side, side || !bow ? 0 : Math.round((1 - cs) * long)); B.hang(P, t, h[0], h[1], tones, { flip: view === 2, lean: side ? lean : -tilt * (back ? -1 : 1), rise: rise, turn: side ? J.turn : 0, dots: wear.dots, mid: side ? m * 2.6 : 0 }); if (v.preg && !bow && !J.lies && !back) shadeOn(P, h[0] + (side ? m * 2 : 0), h[1] - (sits ? 2 : 1), side ? 2.9 : z.waist + 0.8, 3.1, tones.K || tones.M, 0.5); }
    if (J.before) J.before(P, fig);
    if (!sits) { legs(); if (wear.below) wear.below(P, fig); trunk(); }
    else {          /* a long skirt lies over everything, a short one only over the thighs */
      var far = wear.below && wear.below.lap.long && !J.bare; if (side) B.leg(P, fig, lF, true); if (!back) trunk();
      if (J.astride) { q = view === 0 ? [lF, lN] : [lF, lN]; if (!side) q.forEach(function (l) { B.leg(P, fig, l, false); }); else B.leg(P, fig, lN, false); J.bare = 1; B.lap(P, fig); if (!side && back) q.forEach(function (l) { B.leg(P, fig, l, false, 'shin'); }); }
      else if (far) { if (side) B.leg(P, fig, lN, false); else { B.leg(P, fig, lF, false); B.leg(P, fig, lN, false); } B.lap(P, fig); }
      else if (side) { B.leg(P, fig, lN, false, 'thigh'); B.lap(P, fig); B.leg(P, fig, lN, false, 'shin'); }
      else { q = lN.ankle[0] > lF.ankle[0]; B.leg(P, fig, lF, false, 'thigh'); B.leg(P, fig, lN, false, 'thigh'); B.lap(P, fig); B.leg(P, fig, q ? lF : lN, true, 'shin'); B.leg(P, fig, q ? lN : lF, false, 'shin'); }
      if (back) trunk();
    }
    if (wear.front && !J.lies) wear.front(P, fig);
    if (wear.above) { P.rec = []; wear.above(P, fig); fig.cape = P.rec; P.rec = null; } if (J.over) J.over(P, fig);
    hangHead(P, headFor(v, faces(view, J.look), J, fig), fig);
    if (J.lies) return laid(P, N, fig, function () { B.arm(N, fig, aN, shoN, false); if (!side) B.arm(N, fig, aF, shoF, false); }, o.dir === 1 || o.dir === 3);
    P.contour();
    /* ---- what is before the body has a line of its own: loads, tools, arms. What a cape covers of an arm is not seen ---- */
    if (J.after) { q = sheets[2].wipe(); J.after(q, fig); q.contour(); P.over(q); }
    if (load && J.load === 'arms' && view === 0) { arms('up'); N.contour(); P.over(N); N.wipe(); }
    if (load && !(J.load === 'arms' && back)) { q = spotOf(J.load, load, fig); heap(P, q, p, J, fig); }
    if (tool && !back) { q = gripped(); B.lined(P, function (T) { return B.held(T, tool, q[0], q[1], deg, toolX, J.f2 || 0); }); }
    function arms(only) { if (!side && front(aF, J.F)) B.arm(N, fig, aF, shoF, false, only); if (front(aN, J.N)) B.arm(N, fig, aN, shoN, false, only); }
    if (load && J.load === 'arms' && view === 0) arms('low'); else if (fig.cape && fig.cape.length) { arms('up'); N.contour(); fig.cape.forEach(function (i) { N.d[i] = '.'; }); P.over(N); N.wipe(); arms('low'); } else arms();
    N.contour(); P.over(N); if (J.wet) water(P, fig); if (J.food) { N.wipe(); B.food(N, fig); N.contour(); P.over(N); } if (J.last) J.last(P, fig);
    P.plug(); if (J.beyond) { N.wipe(); J.beyond(N, fig); P.under(N); }          /* what they hold away from us, seen past them */
    if (o.wade && !J.wet && !sits) return waded(P, fig, z.trunk === 'k' ? Math.ceil(o.wade * 0.7) : o.wade);
    return P.cut(X0, J.sits ? Y0 - Math.round(J.seat * z.l) : Y0);
  };
  /* Something with a line of its own on top of a finished picture. */
  B.lined = function (P, fn) { var N = sheets[3].wipe(); if (fn(N) !== true) N.contour(); P.over(N); };
  var NIL = [0, 0, 0];
  /* Whoever stands in the water ends at the waterline, with a ring of light around them. */
  function water(P, g) { var y0 = Y0 - 3, x, y, f = g.o.frame & 3, a = X0 - 7 - (f >> 1), b = X0 + 7 + (f >> 1); for (y = y0; y <= P.y1; y++) for (x = P.x0; x <= P.x1; x++) P.d[y * W + x] = '.'; for (x = a; x <= b; x++) { P.set(x, y0 + (x < a + 3 || x > b - 3 ? 0 : 1), (x + f) % 5 ? 'O' : 'w'); if (x > a + 3 && x < b - 3 && (x + f) % 3) P.set(x, y0, 'o'); } }
  /* Whoever wades has sunk in by n: nothing is seen of them below the water, and a ring of light goes around what comes out of it. */
  function waded(P, g, n) {
    var y0 = Y0 - n, f = (g.o.frame >> 1) & 1, x, y, a = W, b = 0; for (x = P.x0; x <= P.x1; x++) if (P.d[(y0 - 1) * W + x] !== '.' && Math.abs(x - X0) < 16) { a = Math.min(a, x); b = Math.max(b, x); } for (y = y0; y <= P.y1; y++) for (x = P.x0; x <= P.x1; x++) P.d[y * W + x] = '.'; P.y1 = y0; if (b < a) { a = X0 - 3; b = X0 + 3; }
    a -= 2 + f; b += 2 + f; for (x = a; x <= b; x++) { P.set(x, y0 + (x < a + 2 || x > b - 2 ? 0 : 1), (x + f) % 4 ? 'O' : 'w'); if (x > a + 1 && x < b - 1) P.set(x, y0, 'o'); } return P.cut(X0, y0);
  }
  /* Somebody who lies on the ground is the same figure, laid on its back: up becomes left, the side the light falls on becomes the upper one. right: with the head to the right. */
  function laid(P, N, g, arm, right) {
    var A = sheets[2].wipe(), C = sheets[3].wipe(), x, y, c, low = -99, tall = g.z.neck + 8; if (g.J.puff) for (y = Y0 - g.z.sho + 1; y < Y0 - g.z.hip + 1; y++) { for (x = P.x0; x < X0 && (c = P.d[y * W + x]) === '.'; x++); if (x < X0) P.set(x - 1, y, c); }
    arm(); for (y = P.y0; y <= P.y1; y++) for (x = P.x0; x <= P.x1; x++) if (P.d[y * W + x] !== '.' && x > low) low = x;
    function lay(Q, R) { for (var y = Q.y0; y <= Q.y1; y++) for (var x = Q.x0; x <= Q.x1; x++) if ((c = Q.d[y * W + x]) !== '.') R.set(X0 + (right ? -1 : 1) * (y - Y0 + (tall >> 1)), Y0 - 1 + x - low, c); }
    lay(P, A); A.contour(); lay(N, C); C.contour(); A.over(C); return A.cut(X0, Y0);
  }
  /* In an open bed one sees them from the foot end: the head, and under the cover the rest of them. */
  B.inBed = function (v, view, J, o) {
    var z = B.sizeOf(v), wear = B.dress(v, z), P = sheets[0].wipe(), h = z.trunk === 'k' ? 6 : 9, w = z.trunk === 'k' ? 3.4 : z.wide * 0.6 + 2.6, t = wear.tones.K || (wear.id === 'reed_cape' ? wear.tones.R : wear.tones.M), trim = wear.tones.T, y, x, a, u, c, r = J.rise ? 1 : 0, y0 = Y0 - 1 - h, side = J.look || 0, q; if (v.wear === 'modern_clothes') trim = ['w', 'w', '1', '2', '3'];
    for (y = 0; y <= h; y++) {          /* shoulders, the two legs with a valley between them, and the feet that stand up at the end */
      a = y === 0 ? w - 1 : y === h ? w - 1.4 : y > h - 3 ? w - 0.4 : y > 3 ? w - 0.7 : w; for (x = -Math.floor(a); x <= Math.floor(a); x++) {
        u = (x + a) / (2 * a); c = u < 0.1 ? 2 : u < 0.36 ? 1 : u > 0.84 ? 3 : 2; if (y > 3 && y < h) { if (Math.abs(x - side) < 0.6) c = 3; else if (x === side + 1 || x === side - 3) c = Math.max(1, c - 1); } if (y === h - 2 && Math.abs(Math.abs(x) - 2.4) < 1.1) c = 1; if (y === h - 1 && Math.abs(x) < 0.6) c = 4; if (y === h) c = 3; if (y > 1 && y < 5 && Math.abs(x + 3 - y) < 0.6) c++; if (r && y > 0 && y < 4 && c > 1 && u < 0.8) c--;
        if (/^(leaf|reed_cape)$/.test(wear.id)) { c = ((x * 2 + y + 40) % 5 < 2 ? 1 : (x + (y >> 1) + 40) % 3 === 0 ? 3 : 2) + (u > 0.8 ? 1 : 0); P.set(X0 + x, y0 + y, t[Math.min(4, c)]); continue; } P.set(X0 + x, y0 + y, y === 1 || y === 0 ? trim[Math.min(3, c)] : t[Math.min(4, c)]);
      }
    }
    q = headFor(v, side < 0 ? 2 : side > 0 ? 3 : 0, { eyes: 'shut', swing: 0 }); for (y = 0; y < q.r.length - 1; y++) for (x = 0; x < q.r[y].length; x++) if (q.r[y][x] !== '.') P.set(X0 - q.ox + x, y0 - q.oy + y + 1, q.r[y][x]);
    if (J.arm) { c = wear.arm.low ? wear.tones[wear.arm.low] : wear.tones.S; B.limb(P, [[X0 - w + 1, y0 + 3], [X0 - 1, y0 + 4]], 2, c); B.hand(P, null, [X0, y0 + 4], null, wear.tones.S); }
    return P.contour().cut(X0, Y0);
  };
  /* What they carry; for a building site that is several things at once, the others peep out from behind the first. */
  function heap(P, q, p, J, g) { var l = B.loads(p), i, m = g.m; for (i = Math.min(2, l.length - 1); i > 0; i--) B.lined(P, function (N) { B.little(N, l[i], q[0] + (g.side ? (i === 1 ? 5 : 0) * m : i === 1 ? 9 : -8), q[1] - (g.side ? (i === 1 ? 7 : 9) : 2)); });          /* beside it, where no face is */ B.thing(P, l[0], q[0], q[1], J.f2 || 0); }
  B.loads = function (p) { var c = p.carry, l; if (!c || !c.id) return []; if (!c.parts) return [c.id]; l = Object.keys(c.parts).filter(function (k) { return c.parts[k] > 0 && k !== c.id; }); return [c.id].concat(l); };
  /* Where a load is: before the belly, or standing on the head. */
  function spotOf(how, id, g) { var z = g.z, a = g.at(g.hip), n = g.at(g.neck); if (how === 'head') return [n[0] + (g.side ? g.m : 0), n[1] - 8 - B.floorOf(id) + 11]; return g.side ? [a[0] + g.m * (z.waist + 5.6), a[1] - 2 - (z.trunk === 'k' ? 1 : 2)] : [a[0], a[1] - (g.back ? 4 : 2)]; }
  /* They look to one side while the body stays as it is. */
  function faces(view, look) { return !look ? view : view > 1 ? (look > 0 ? 0 : view) : look < 0 ? 2 : 3; }
  function headOf(J, g) { return { swing: (J.swing || 0) * (g && g.side ? g.m : 1), eyes: J.eyes || 'open', mouth: J.mouth || 0, nod: J.nod || 0, ribbon: J.ribbon }; }
  function headFor(v, view, J, g) { return G._.head ? G._.head(v, view, headOf(J, g)) : plainHead(v, view, J); }
  function hangHead(P, q, g) { var a = g.at(g.neck), J = g.J; a = [a[0] + (J.head ? J.head[0] * (g.side ? g.m : 1) : 0), a[1] + (J.head ? J.head[1] : 0)]; q.r.forEach(function (l, j) { for (var i = 0; i < l.length; i++) if (l[i] !== '.') P.set(a[0] - q.ox + i, a[1] - q.oy + j, l[i]); }); }

  /* An arm in its sleeve, with a hand. */
  B.arm = function (P, g, a, sho, far, only) {
    var w = g.wear.arm, z = g.z, t = g.tones, S = g.at(sho), E = g.at(a[0]), F = g.at(a[1]), dim = far && g.side ? 1 : 0, sk = deeper(t.S, dim), up = deeper(t[w.up || 'N'], dim), low = w.low ? deeper(t[w.low], dim) : sk, mid, d, q;
    if (only !== 'up') {          /* the sleeve ends before the hand, and the hand is slimmer than the arm */
      d = [F[0] - E[0], F[1] - E[1]]; q = Math.sqrt(d[0] * d[0] + d[1] * d[1]) || 1; mid = [F[0] - d[0] / q * Math.min(q, 1.7), F[1] - d[1] / q * Math.min(q, 1.7)]; B.limb(P, [E, mid], w.low ? z.wrist + 0.4 : z.wrist, low); B.limb(P, [mid, F], 2, sk);
      if (w.cuff && w.low && z.trunk !== 'k') B.limb(P, [mid], z.wrist + 0.6, deeper(t[w.cuff], dim));
    }
    if (only === 'low') { B.hand(P, g, F, E, sk, a.palm); return; } mid = w.short ? [Math.round((S[0] + E[0]) / 2), Math.round((S[1] + E[1]) / 2)] : E;
    if (w.up === 'S') B.limb(P, [S, E], z.wrist + 0.4, sk); else { if (w.short) B.limb(P, [S, E], z.wrist, sk); B.limb(P, [S, mid], z.sleeve + (w.wide || 0), up); }
    if (g.J.band && !w.short || g.J.band && only !== 'low') { t = g.J.band; d = [E[0] - S[0], E[1] - S[1]]; q = Math.sqrt(d[0] * d[0] + d[1] * d[1]) || 1; mid = [S[0] + d[0] * 0.62, S[1] + d[1] * 0.62]; B.limb(P, [[mid[0] - d[0] / q * 0.6, mid[1] - d[1] / q * 0.6], [mid[0] + d[0] / q * 0.6, mid[1] + d[1] / q * 0.6]], z.sleeve + 0.4, [t[0], t[0], t[1], t[2], t[2]]); }
    if (!only) B.hand(P, g, F, E, sk, a.palm);
  };
  /* A hand is a mitten of four pixels; open and raised it shows its fingers. */
  B.hand = function (P, g, F, E, sk, palm) {
    if (g && g.J && g.J.mitt) sk = g.J.mitt;
    if (palm && E && F[1] <= E[1] + 1) { var up = E[1] - F[1] > Math.abs(F[0] - E[0]) * 0.6, d = F[0] < E[0] ? -1 : 1; if (up) P.set(F[0] - 2 + (d > 0 ? 1 : 0), F[1] - 2, sk[1]).set(F[0] + (d > 0 ? 1 : 0), F[1] - 2, sk[2]).set(F[0] - 1 + (d > 0 ? 1 : 0), F[1] - 1, sk[2]).set(F[0] + (d > 0 ? 1 : -2), F[1] - 1, sk[d > 0 ? 2 : 1]); else P.set(F[0] + (d > 0 ? 1 : -2), F[1] - 1, sk[1]).set(F[0] + (d > 0 ? 0 : -1), F[1] - 2, sk[2]).set(F[0] + (d > 0 ? 1 : -2), F[1], sk[2]); } P.set(F[0], F[1], sk[2]).set(F[0] - 1, F[1], sk[1]).set(F[0], F[1] - 1, sk[2]).set(F[0] - 1, F[1] - 1, sk[1]); };
  function deeper(r, n) { return n ? [r[1], r[2], r[3], r[3], r[4]] : r; }
  B.deeper = deeper;

  /* A leg, bare or in trousers, with the boot for this moment of the step. */
  B.leg = function (P, g, l, far, only) {
    var w = g.wear.leg, z = g.z, t = g.tones, dim = far ? 1 : 0, A = g.at(l.hip), K = g.at(l.knee), F = g.at(l.ankle), up = deeper(t[w.up || 'S'], dim), low = deeper(t[w.low || w.up || 'S'], dim), th = w.up === 'S' || !w.up ? z.calf : z.calf + 0.2;
var one = !only && w.up && w.up !== 'S' && (!w.low || w.low === w.up);          /* trousers are one piece of cloth */ var d, G0 = F;
    d = Math.sqrt((K[0] - F[0]) * (K[0] - F[0]) + (K[1] - F[1]) * (K[1] - F[1])) || 1; if (l.up > 0.5 && d > 2) F = [F[0] + (K[0] - F[0]) / d * 1.3, F[1] + (K[1] - F[1]) / d * 1.3];
    if (one) B.limb(P, [A, K, F], z.calf + 0.1, up); else { if (only !== 'thigh') B.limb(P, [K, F], w.low === 'S' || !w.low && (w.up === 'S' || !w.up) ? z.calf - 0.8 : z.calf, low); if (only !== 'shin') B.limb(P, [A, K], th, up); } if (only !== 'thigh') B.boot(P, g, l, G0, dim);
  };
  /* Boots, one for each moment of a step. Joint: the ankle. From the side they point to the right. */
  var BOOTS = {
    tiny: { flat: [1, 1, '.2.', '321'], strike: [1, 1, '.21', '32.'], off: [1, 1, '32.', '.32'], swing: [1, 1, '32.', '.3.'], reach: [1, 1, '.21', '3..'], kick: [1, 1, '33.', '.2.'] },
    small: { flat: [1, 2, '.32.', '.322', '3221'], strike: [1, 2, '.3.1', '.322', '322.'], off: [1, 2, '32..', '332.', '.321'], swing: [1, 2, '33..', '.321', '.3..'], reach: [1, 2, '.321', '322.', '....'], kick: [1, 1, '.33.', '332.', '.32.', '..1.'] },
    big: { flat: [2, 2, '.322.', '.3221', '32221'], strike: [2, 2, '.32.1', '.3222', '3222.'], off: [2, 2, '322..', '3322.', '.3221'], swing: [2, 2, '332..', '.3221', '.32..'], reach: [2, 2, '.3221', '3222.', '.....'], kick: [2, 1, '.332.', '3332.', '.322.', '..21.'] }
  }, FRONT = { flat: ['122', '123', '223'], strike: ['122', '112', '223'], off: ['...', '223', '333'], swing: ['223', '233', '...'], reach: ['112', '122', '...'], kick: ['...', '334', '...'] }, REAR = { flat: ['123', '123', '334'], strike: ['123', '233', '...'], off: ['123', '334', '444'], swing: ['334', '344', '...'], reach: ['123', '233', '...'], kick: ['334', '344', '344'] };
  /* The feet of somebody who sits: toes up when the legs are stretched out, the sole when they point at us, a side when they are crossed. */
  var TOES = { big: [1, 3, '.12', '122', '323', '.33'], small: [1, 3, '.12', '122', '323', '.33'], tiny: [0, 2, '.1', '12', '23'] }, SOLE = { big: ['122', '233', '233', '.33'], small: ['122', '233', '233', '.3.'], tiny: ['12', '23'] }, CROSS = { big: ['.122', '1223'], small: ['.122', '1223'], tiny: ['12', '23'] };
  B.boot = function (P, g, l, F, dim) {
    var t = deeper(g.tones.B, dim), rows, x, y, q, i, j, c; if (l.boot === 'hidden') return;
    if (l.boot === 'toes' && g.side) { q = TOES[g.z.foot]; rows = q.slice(2); for (j = 0; j < rows.length; j++) for (i = 0; i < rows[j].length; i++) if ((c = rows[j][i]) !== '.') P.set(F[0] + g.m * (i - q[0] + 1), F[1] + j - q[1] + 1, t[+c]); return; }
    if (l.boot === 'toes' || l.boot === 'sole') { if (g.back) return; rows = SOLE[g.z.foot]; for (j = 0; j < rows.length; j++) for (i = 0; i < rows[j].length; i++) if ((c = rows[j][i]) !== '.') P.set(F[0] - 1 + i, F[1] - rows.length + 2 + j, t[+c]); return; }
    if (l.boot === 'cross') { rows = CROSS[g.z.foot]; x = g.side ? g.m : (g.back ? -1 : 1) * l.sign; q = rows[0].length; for (j = 0; j < 2; j++) for (i = 0; i < q; i++) if ((c = rows[j][i]) !== '.') P.set(F[0] + x * (g.side ? i : 1 - i), F[1] + j - 1, t[x < 0 ? 4 - +c > 0 ? +c : 3 : +c]); return; }
    if (g.side) { q = BOOTS[g.z.foot][l.boot] || BOOTS[g.z.foot].flat; rows = q.slice(2); x = F[0]; y = Y0 - 1 - Math.round(l.up) + (l.boot === 'kick' ? 1 : 0) - (rows.length > 2 ? 2 : 1); for (j = 0; j < rows.length; j++) for (i = 0; i < rows[j].length; i++) if ((c = rows[j][i]) !== '.') P.set(g.m > 0 ? x - q[0] + i : x + q[0] - i, y + j, t[+c]); return; }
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
  function shadeOn(P, cx, cy, rx, ry, t, flat) { for (var y = Math.floor(cy - ry); y <= cy + ry; y++) for (var x = Math.floor(cx - rx); x <= cx + rx; x++) { var a = (x - cx) / rx, b = (y - cy) / ry, l; if (a * a + b * b > 1.02) continue; l = -a * 0.7 - b * 0.7; P.set(x, y, t[l > 0.35 + (flat || 0) * 0.5 ? 1 : l < -0.4 - (flat || 0) * 0.6 ? 3 : 2]); } }

  /* ---- heads as simple as can be, only for as long as js/62-heads.js is not there ---- */
  var PLAIN = {
    b: [BR.part(3, 6, '..iHi..\n.isssi.\nissssst\nskssskt\nskssskt\nSsssssS\n.tssst.'), BR.part(3, 6, '..iHi..\n.ihhhi.\nihhhhii\nihhhhii\nthhhiit\nttssstt\n.tttst.'), BR.part(3, 6, '..iHi..\n.ihhss.\nihhssss\nihsksks\nttsksks\n.tSssss\n..tsst.')],
    f: [BR.part(4, 8, '..ihhhi..\n.ihHHhhi.\nihHHhhhhi\nihhihhihi\nihsssssii\niskssskti\nisksssktt\n.oSsssSo.\n...tst...'), BR.part(4, 8, '..ihhhi..\n.ihHHhhi.\nihHHhhhhi\nihHhhhhii\nihhhhhhii\nihhhhhhii\n.ihhhhii.\n..iihii..\n...tst...'), BR.part(4, 8, '..ihhhi..\n.ihHHhhi.\nihHHhhhhi\nihhhihsss\nihiosksks\noiitskskt\n.oitSsss.\n..ootss..\n....tt...')],
    m: [BR.part(4, 8, '..ihhhi..\n.ihHHhhi.\nihHhhhhhi\nihhhhihhi\nisssssst.\niskssskt.\n.skssskt.\n.SsssssS.\n...tst...'), BR.part(4, 8, '..ihhhi..\n.ihHHhhi.\nihHHhhhhi\nihHhhhhii\nihhhhhhii\n.ihhhhii.\n.tihhiit.\n..tttst..\n...tst...'), BR.part(4, 8, '..ihhhi..\n.ihHHhhi.\nihHHhhhhi\nihhhhhhih\n.iihsssss\n.oistksks\n..tstksks\n..ttSsss.\n....tt...')]
  };
  function plainHead(v, view, J) {
    var q = (v.stage === 'baby' ? PLAIN.b : PLAIN[v.sex])[view > 1 ? 2 : view], h = G._.HAIRS[v.hair], s = G._.SKINS[v.skin], map = { H: h[0], h: h[1], i: h[2], o: 'k', S: 's', s: s[1], t: s[2], k: 'k' };
    var eyes = 0; return { ox: view === 2 ? q.r[0].length - 1 - q.ox : q.ox, oy: q.oy, r: q.r.map(function (l) { if (l.indexOf('k') >= 0 && J && J.eyes && J.eyes !== 'open') { eyes++; if (eyes === (J.eyes === 'shut' ? 1 : 2)) l = l.replace(/k/g, 's'); } l = l.split('').map(function (c) { return map[c] || c; }); if (view === 2) l.reverse(); return l.join(''); }) };
  }

  /* ---- what others call ---- */
  G._.personPx = function (p, o) {
    o = o || {}; var v = G._.seen(p, o.stage), M = G._.MOVES, name = M[o.move] ? o.move : M[o.pose] ? o.pose : 'stand', view = o.dir === undefined ? (p.dir || 0) & 3 : o.dir & 3, f = (o.frame || 0) % (M[name].n || 1); B.about(v, p); o = Object.assign({}, o, { p: p, frame: f }); var J = B.joints(name, f, v, view, o); if (J.view !== undefined) view = J.view; if (B.equip) B.equip(J, name, f, v, view, p, o); return v.stage === 'baby' ? B.baby(v, view, J, o) : J.bed ? B.inBed(v, view, J, o) : B.draw(v, J.lies === undefined ? view : J.lies, J, o);
  };
  /* The same as a canvas, from the shelf of js/62-figure.js if anybody has looked like this before. */
  G._.personArt = function (p, o) {
    o = o || {}; var stage = o.stage || (G.stage ? G.stage(p) : 'adult'), M = G._.MOVES, name = M[o.move] ? o.move : M[o.pose] ? o.pose : 'stand', dir = (o.dir === undefined ? p.dir || 0 : o.dir) & 3, f = (o.frame || 0) % (M[name].n || 1), v = B.about({ stage: stage, sex: p.sex === 'f' ? 'f' : 'm' }, p), g = p.gear, c = p.carry, a = p.armed;
    var key = [G._.lookNumber(p, stage), v.build, v.tall, v.small || 0, v.own, name, dir, f, p.preg ? 1 : 0, p.tool || '', c && c.id ? B.loads(p).slice(0, 3).join('+') + (c.parts ? '+' : '') + (B.bears(v, p) || '') : '', g ? [g.hand, g.back, g.belt, g.feet, g.wrap] : '', a ? a.w + (a.s ? 1 : 0) : '', o.ribbon || '', o.band ? o.band.join('') : '', o.looks ? 1 : 0, p.umbrella && !c ? 1 : 0, o.wade || 0].join();
    return G._.remembered(key, function () { var q = G._.personPx(p, o), c = q.canvas(); c.fx = q.fx; c.fy = q.fy; return c; });
  };
  /* How high the head of somebody is who stands, how much lower it is in a movement (sitting, kneeling), and whether they carry something on it. */
  G._.tallOf = function (p, stage) { return stage === 'child' ? [22, 21, 19][B.about({ stage: stage, sex: p.sex }, p).small] : G._.TALL[stage] || 30; };
  var lows = {}; G._.lowOf = function (name, stage) { var l = lows[name], J; if (l === undefined) { J = B.joints(name, 0, { stage: 'adult', sex: 'f', own: 0, dye: 0 }, 0, {}); l = lows[name] = J.seat === undefined ? 0 : 13 - J.seat; } return stage === 'baby' ? 0 : stage === 'child' ? Math.round(l * 0.45) : stage === 'teen' ? Math.round(l * 0.85) : l; };
  G._.onHead = function (p, stage) { return B.bears({ stage: stage, sex: p.sex }, p) === 'head'; };
  /* Where the hand with the tool (or the rope) is: fx, fy counted from the feet, or from the seat for those who sit on one. left: it is on the left of the picture; front false: they stand between it and us. x, y: the same in a picture of 24 x 24 with the feet at 12, 22. */
  var spots = new Map(); G._.handSpot = function (p, o) {
    o = o || {}; var stage = o.stage || (G.stage ? G.stage(p) : 'adult'), M = G._.MOVES, name = M[o.move] ? o.move : M[o.pose] ? o.pose : 'stand', dir = (o.dir === undefined ? p.dir || 0 : o.dir) & 3, f = (o.frame || 0) % (M[name].n || 1), v, key, s, g, a; if (stage === 'baby' || M[name].lies || name === 'bed') return null;
    v = B.about({ stage: stage, sex: p.sex === 'f' ? 'f' : 'm' }, p); key = [v.sex, stage, v.build, v.tall, v.small || 0, name, dir, f, p.tool || '', p.gear ? p.gear.hand + p.gear.back : ''].join(); s = spots.get(key); if (s) return s; if (spots.size > 600) spots.clear();
    G._.personPx(p, o); g = B.last; a = g.at((name === 'lead' ? g.aF : g.aN)[1]); s = { fx: a[0] - X0, fy: a[1] - Y0 + (g.J.sits ? Math.round(g.J.seat * g.z.l) : 0), left: a[0] < X0, down: !!(g.J.tool && g.J.tool.deg > 90), front: dir !== 1 }; s.x = 12 + s.fx; s.y = 22 + s.fy; spots.set(key, s); return s;
  };
  /* The colors one sees of somebody, from light to dark, for whoever draws them tiny: skin, hair, cloth (what is largest), trim, legs. */
  G._.figureTones = function (p, stage) { var v = B.about(G._.seen(p, stage), p), w = B.dress(v, B.sizeOf(v)), t = w.tones; return { skin: G._.SKINS[v.skin].split(''), hair: G._.HAIRS[v.hair].split(''), hat: v.hat ? v.hatPaint.split('') : null, cloth: (t.K || (w.id === 'reed_cape' ? t.R : t.M) || t.M).slice(1, 4), trim: t.T.slice(1, 4), legs: (t[w.leg.up || 'S'] || t.S).slice(1, 4) }; };

  /* ---- the contact sheet: node tools/sheet.js people out.png scale=4 ---- */
  G._.peopleSheet = function () {
    var cells = [], M = G._.MOVES, CLOTHES = ['leaf', 'reed_cape', 'hide_coat', 'woven_clothes', 'dyed_clothes', 'wool_cloak', 'modern_clothes', 'tunic one', 'tunic two', 'tunic three', 'tunic four'], AROUND = [0, 3, 1, 2], AGES = ['baby', 'child', 'teen', 'adult', 'elder'];
    function who(n, sex, wear, more) { return Object.assign({ id: 0, sex: sex, look: { skin: (n * 5 + 1) % 6, hair: (n * 3 + 2) % 6, style: n % 6, eyes: 0, beard: sex === 'm' && n % 3 === 0 ? 1 : 0, dye: n % 8 }, wear: { id: wear }, feet: [null, 'sandals', 'shoes'][n % 3] }, more); }
    function cell(label, p, list) { cells.push({ label: label, px: list.map(function (o) { return G._.personPx(p, Object.assign({ stage: 'adult' }, o)); }) }); }
    function frames(name) { var l = [], i; for (i = 0; i < Math.min(8, M[name].n || 1); i++) l.push(i); return l; }
    CLOTHES.forEach(function (c, i) { ['f', 'm'].forEach(function (s, j) { cell(c, who(i * 2 + j, s, c), AROUND.map(function (d) { return { dir: d, move: 'stand' }; })); }); });
    ['f', 'm'].forEach(function (s, j) { AGES.forEach(function (a, i) { cell(a, who(i + j * 3, s, 'dyed_clothes'), AROUND.map(function (d) { return { dir: d, move: 'stand', stage: a }; })); }); });
    Object.keys(M).forEach(function (name, i) { [3, 0].forEach(function (d, j) { cell(name, who(i + j * 5, (i + j) % 2 ? 'm' : 'f', CLOTHES[(i * 3 + j * 4) % CLOTHES.length], { tool: { chop: 'iron_tools', mine: 'iron_tools', dig: 'iron_tools', throw: 'stone_spear', slash: 'sword', thrust: 'stone_spear', guard: 'sword', drill: 'sword', eat: 'bread' }[name] || null, carry: name === 'carry' ? { id: 'log', n: 2 } : null }), frames(name).map(function (f) { return { dir: d, move: name, frame: f }; })); }); });
    return cells;
  };
})();
