/* Garden of Two — the sounds of life. design/SOUNDS.md is the contract.
   Close your eyes and you still know what is going on in the village: the axe when it lands, the foot when it touches the ground, a voice of their own for everybody, horns when there is war.

   1. The synth: plain JavaScript that fills a Float32Array, in the page and in Node. No sound files.
   2. The bank: every sound is baked once, a little at a time, and played from its buffer. A recording in G._.RECORDED takes the place of a calculated one (js/76-recorded.js).
   3. Playing: left and right, near and far, never a wall of noise.
   4. What a person sounds like just now: G._.soundOf(p). It only looks. Nothing here ever changes the world or touches G.rnd.
   5. What is around them, and what happens.
   The sounds themselves are in js/76-life-sounds-2.js. */
(function () {
  'use strict';
  var SR = 22050, TAU = Math.PI * 2, BLOCK = 32, tmp = new Float32Array(BLOCK);
  var SOUNDS = G._.SOUNDS = G._.SOUNDS || {};
  /* How loud a group is: RMS of its loudest fifth of a second, in dB, before the slider. */
  var LEVEL = G._.SOUND_LEVELS = { big: -16, act: -26, say: -27, step: -34, air: -38 };
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  /* ================================================================ 1. the synth
     A sound is written like a score: make(s) calls the instruments of s, each with a pitch, a moment, a length and a loudness. What may change on the way is given as one number, as
     [from, to], or as [[where, how much], ...] with where going from 0 to 1. */
  function curve(v, u) {
    var i, a, b, k; if (typeof v === 'number') return v;
    if (typeof v[0] === 'number') { a = v[0]; b = v[1]; k = clamp(u, 0, 1); }
    else { for (i = 1; i < v.length - 1 && v[i][0] < u; i++); a = v[i - 1]; b = v[i]; k = clamp((u - a[0]) / (b[0] - a[0] || 1), 0, 1); a = a[1]; b = b[1]; }
    return a > 0 && b > 0 ? a * Math.pow(b / a, k) : a + (b - a) * k;
  }
  /* A filter that may move while it works. kind: low, band or high. */
  function filter(kind, freq, q) {
    var c1 = 0, c2 = 0, k = 1 / (q || (kind === 'band' ? 2 : 0.75));
    return function (x, n, u) {
      var g = Math.tan(Math.PI * clamp(curve(freq, u), 20, SR * 0.46) / SR), a1 = 1 / (1 + g * (g + k)), a2 = g * a1, a3 = g * a2, i, v1, v2, v3;
      for (i = 0; i < n; i++) { v3 = x[i] - c2; v1 = a1 * c1 + a2 * v3; v2 = c2 + a2 * c1 + a3 * v3; c1 = 2 * v1 - c1; c2 = 2 * v2 - c2; x[i] = kind === 'low' ? v2 : kind === 'band' ? k * v1 : x[i] - k * v1 - v2; }
    };
  }
  /* The corners of a saw or a square wave, rounded just enough that they do not whistle. */
  function corner(t, d) { if (t < d) { t /= d; return t + t - t * t - 1; } if (t > 1 - d) { t = (t - 1) / d; return t * t + t + t + 1; } return 0; }
  function wave(kind, ph, d, duty) {
    if (kind === 'sine') return Math.sin(TAU * ph);
    if (kind === 'tri') return 4 * Math.abs(ph - 0.5) - 1;
    if (kind === 'saw') return 2 * ph - 1 - corner(ph, d);
    return (ph < duty ? 1 : -1) + corner(ph, d) - corner((ph + 1 - duty) % 1, d) + 1 - 2 * duty;
  }
  function nameHash(id) { var h = 7, i; for (i = 0; i < id.length; i++) h = Math.imul(h ^ id.charCodeAt(i), 16777619); return h >>> 0; }

  /* Vowels: three places where the mouth lets the sound through, and how much of each. */
  var VOWEL = { a: [740, 1200, 2550, 1, 0.6, 0.3], e: [490, 1880, 2520, 1, 0.5, 0.32], i: [300, 2240, 2980, 1, 0.42, 0.36], o: [490, 860, 2450, 1, 0.5, 0.1], u: [330, 820, 2300, 1, 0.3, 0.06], x: [520, 1480, 2480, 1, 0.42, 0.2], m: [265, 1050, 2200, 1, 0.1, 0.05], w: [280, 660, 2200, 1, 0.3, 0.05], r: [430, 1250, 1650, 1, 0.5, 0.3], q: [800, 1650, 2700, 1, 0.8, 0.45] };

  function Score(id, take, how) { this.voices = []; this.end = 0; this.take = take || 0; this.how = how || {}; this.w = this.how.w === undefined ? this.take & 1 : this.how.w; this.rnd = G.seeded((nameHash(id) + Math.imul(this.take + 1, 7919) + Math.imul(this.how.seed | 0, 104729)) | 0); this.noiseSeed = (nameHash(id + this.take) | 1); }
  var P = Score.prototype;
  /* Chance of its own: the same every time this sound is baked. s.w: 1 for the voice of a woman or a child, 0 for that of a man. */
  P.r = function (a, b) { return a === undefined ? this.rnd() : a + this.rnd() * (b - a); };
  P.pick = function (l) { return l[Math.floor(this.rnd() * l.length)]; };
  P.add = function (at, len, run) { var a = Math.max(0, Math.round(at * SR)), n = Math.max(BLOCK, Math.round(len * SR)); this.voices.push({ a: a, n: n, pos: 0, run: run }); this.end = Math.max(this.end, a + n); };
  /* One voice. fill puts BLOCK samples at a time into x; o: a attack and r release in seconds, h how loud on the way (without it the voice dies away by itself), low, band, high filters with q, drive, trem [how fast, how deep]. */
  P.put = function (at, len, vol, o, fill) {
    var F = [], a = o.a === undefined ? 0.003 : o.a, r = Math.min(o.r === undefined ? 0.02 : o.r, len * 0.9), e = 0, die = 6.9 * (o.k || 1), tr = o.trem;
    if (o.high) F.push(filter('high', o.high, o.hq)); if (o.band) F.push(filter('band', o.band, o.q)); if (o.low) F.push(filter('low', o.low, o.lq));
    function env(t) { var v = t >= len ? 0 : o.h === undefined ? Math.exp(-die * Math.max(0, t - a) / len) : curve(o.h, t / len); if (t < a) v *= t / a; if (t > len - r) v *= Math.max(0, len - t) / r; return tr ? v * (1 - tr[1] * (0.5 + 0.5 * Math.sin(TAU * tr[0] * t))) : v; }
    this.add(at, len, function (buf, p, n, i0) {
      var k, m, i, j, t, e1, d; for (k = 0; k < n; k += BLOCK) {
        m = Math.min(BLOCK, n - k); t = (i0 + k) / SR; fill(tmp, m, t, t / len); for (j = 0; j < F.length; j++) F[j](tmp, m, t / len);
        if (o.drive) for (i = 0; i < m; i++) { d = tmp[i] * o.drive; tmp[i] = d / (1 + Math.abs(d)); }
        e1 = env((i0 + k + m) / SR) * vol; d = (e1 - e) / m; for (i = 0; i < m; i++) { e += d; buf[p + k + i] += tmp[i] * e; } e = e1;
      }
    });
    return this;
  };
  /* A plain tone: sine, tri, saw, square or pulse. o.vib [how fast, how many cents, after how many seconds], o.jit unsteady by so many cents, o.duty. */
  P.osc = function (kind, f, at, len, vol, o) {
    o = o || {}; var ph = kind === 'tri' ? 0.25 : kind === 'saw' ? 0.5 : 0, vib = o.vib, wob = 0, s = this, duty = o.duty || 0.5;
    return this.put(at, len, vol, o, function (x, n, t, u) {
      var q = curve(f, u), i, d; if (vib) q *= Math.pow(2, vib[1] / 1200 * Math.sin(TAU * vib[0] * t) * clamp((t - (vib[2] || 0)) * 5, 0, 1)); if (o.jit) { wob += (s.rnd() - 0.5) * 0.5 - wob * 0.08; q *= Math.pow(2, wob * o.jit / 1200); }
      d = q / SR; for (i = 0; i < n; i++) { x[i] = wave(kind, ph, d, duty); ph += d; if (ph >= 1) ph -= 1; }
    });
  };
  function hiss(seed) { var y = seed | 1; return function () { y ^= y << 13; y ^= y >>> 17; y ^= y << 5; return y / 2147483648; }; }
  /* Noise. o.hz: held so many times a second, which makes it grainy like an old game. */
  P.noise = function (at, len, vol, o) {
    o = o || {}; var w = hiss(this.noiseSeed += 2654435), v = 0, c = 0;
    return this.put(at, len, vol, o, function (x, n, t, u) { var i, st; if (!o.hz) { for (i = 0; i < n; i++) x[i] = w(); return; } st = curve(o.hz, u) / SR; for (i = 0; i < n; i++) { c += st; if (c >= 1) { c -= Math.floor(c); v = w(); } x[i] = v; } });
  };
  /* Many small knocks by chance: gravel, sparks, seeds, rain on leaves. n: how many in a second. */
  P.dust = function (at, len, vol, n, o) {
    var w = hiss(this.noiseSeed += 7654321), s = this; o = Object.assign({ h: 1, a: 0.002, band: 2000, q: 3 }, o);
    return this.put(at, len, vol, o, function (x, m, t, u) { var d = curve(n, u) / SR, i; for (i = 0; i < m; i++) x[i] = s.rnd() < d ? w() * 7 : 0; });
  };
  /* Something that is struck and rings: a list of [pitch, how much, how long until it has died away]. */
  P.ring = function (at, list, vol, o) {
    var len = 0, M = list.map(function (l) { var w = TAU * l[0] / SR, r = Math.pow(0.001, 1 / (l[2] * SR)); len = Math.max(len, l[2]); return { a: 0, b: l[1] * r * Math.sin(w), c: 2 * r * Math.cos(w), d: r * r, up: l[0] < SR * 0.47 }; }).filter(function (m) { return m.up; });
    o = Object.assign({ a: 0.0008, h: 1, r: 0.03 }, o); len = Math.min(o.len || 9, len);
    return this.put(at, len, vol, o, function (x, n) { var i, j, m, a, b, c, d, y; x.fill(0, 0, n); for (j = 0; j < M.length; j++) { m = M[j]; a = m.a; b = m.b; c = m.c; d = m.d; for (i = 0; i < n; i++) { x[i] += a; y = c * b - d * a; a = b; b = y; } m.a = a; m.b = b; } });
  };
  /* What things are made of. f: pitch of the lowest part, t: how long it rings. */
  P.wood = function (at, f, vol, t) { t = t || 0.09; this.ring(at, [[f, 1, t], [f * 2.31, 0.55, t * 0.7], [f * 3.9, 0.32, t * 0.45], [f * 5.4, 0.16, t * 0.3]], vol); return this.noise(at, 0.012, vol * 0.5, { low: Math.min(9000, f * 7), a: 0.0006, r: 0.006 }); };
  P.stone = function (at, f, vol, t) { t = t || 0.05; this.ring(at, [[f, 1, t], [f * 1.53, 0.7, t * 0.8], [f * 2.29, 0.5, t * 0.6], [f * 3.1, 0.35, t * 0.5]], vol); return this.noise(at, 0.01, vol * 0.7, { high: Math.min(5000, f * 0.9), a: 0.0004, r: 0.006 }); };
  P.metal = function (at, f, vol, t) { t = t || 0.6; this.ring(at, [[f, 0.8, t], [f * 1.004, 0.4, t * 0.9], [f * 1.61, 0.75, t * 0.75], [f * 2.27, 0.6, t * 0.6], [f * 2.93, 0.45, t * 0.42], [f * 4.13, 0.3, t * 0.26]], vol); return this.noise(at, 0.006, vol * 0.6, { high: 3000, a: 0.0004, r: 0.004 }); };
  P.bell = function (at, f, vol, t) { t = t || 2.4; return this.ring(at, [[f * 0.5, 0.42, t], [f, 0.6, t * 0.8], [f * 1.002, 0.28, t * 0.78], [f * 1.19, 0.5, t * 0.62], [f * 1.5, 0.26, t * 0.42], [f * 2, 0.72, t * 0.42], [f * 2.52, 0.24, t * 0.22], [f * 3.01, 0.3, t * 0.2], [f * 4.17, 0.2, t * 0.12]], vol, { a: 0.0015 }); };
  /* A dull blow: a fist, a drum, a foot, a stone on the ground. */
  P.thud = function (at, f, vol, t, o) { t = t || 0.12; this.osc('sine', [[0, f * 2.1], [0.16, f * 1.12], [1, f]], at, t, vol, { a: 0.0015, k: 0.9 }); return this.noise(at, t * 0.5, vol * 0.45, Object.assign({ low: f * 6, a: 0.001 }, o)); };
  P.drop = function (at, f, vol, t) { t = t || 0.06; return this.osc('sine', [[0, f], [0.25, f * 1.02], [1, f * 2.1]], at, t, vol, { a: 0.003, k: 0.8 }); };
  P.whoosh = function (at, len, vol, f, o) { return this.noise(at, len, vol, Object.assign({ band: [[0, f * 0.5], [0.45, f * 1.4], [1, f * 0.55]], q: 1.1, h: [[0, 0.02], [0.45, 1], [1, 0.02]], a: 0.005, r: 0.01 }, o)); };
  /* Things that stick and slip: a door, a leaning tree, a rope. */
  P.creak = function (at, len, vol, rate, f, o) {
    var ph = 0, s = this, j = 0; o = Object.assign({ h: [[0, 0.3], [0.5, 1], [1, 0.4]], a: 0.01, r: 0.03, band: f, q: 5 }, o);
    return this.put(at, len, vol * 5, o, function (x, n, t, u) { var d = curve(rate, u) / SR, i; for (i = 0; i < n; i++) { ph += d * (1 + j); x[i] = 0; if (ph >= 1) { ph -= 1; x[i] = 0.7 + 0.6 * s.rnd(); j = (s.rnd() - 0.5) * 0.5; } } });
  };
  /* A string that is plucked. */
  P.pluck = function (f, at, len, vol, o) {
    o = o || {}; var N = Math.max(2, Math.floor(SR / f - 0.5)), line = new Float32Array(N), w = hiss(this.noiseSeed += 991), i, p = 0, last = 0, fr = SR / f - 0.5 - N, keep = Math.pow(0.001, 1 / (f * len)), mild = o.mild === undefined ? 0.5 : o.mild, ap = 0, was = 0, g = (1 - fr) / (1 + fr);
    for (i = 0; i < N; i++) { last += (w() - last) * (o.soft || 0.6); line[i] = last; } last = 0;
    return this.put(at, len, vol * 1.6, Object.assign({ h: 1, a: 0.001, r: 0.03 }, o), function (x, n) { var i, y, z; for (i = 0; i < n; i++) { y = line[p]; z = keep * (y * (1 - mild) + last * mild); last = y; ap = g * (z - ap) + was; was = z; line[p] = ap; x[i] = y; if (++p >= N) p = 0; } });
  };
  /* A voice. o.v: vowels one after the other, o.size: 1 a man, 1.17 a woman, 1.4 a child, 1.7 a baby; o.breath, o.rough 0..1, o.tone the wave behind it. */
  P.voice = function (f, at, len, vol, o) {
    o = Object.assign({ v: 'a', size: 1, breath: 0.06, rough: 0, tone: 'saw', a: 0.02, r: 0.04, h: 1, tilt: 1500 }, o); var ph = 0, s = this, w = hiss(this.noiseSeed += 31337), z = [0, 0, 0, 0, 0, 0], wob = 0, soft = 0, V = o.v, vib = o.vib, A = new Float32Array(BLOCK), sub = 0, gr = 1;
    return this.put(at, len, vol * 2, o, function (x, n, t, u) {
      var pos = u * (V.length - 1), k = Math.min(V.length - 1, Math.floor(pos)), v0 = VOWEL[V[k]], v1 = VOWEL[V[Math.min(V.length - 1, k + 1)]], m = pos - k, i, j, g, q, a1, a2, a3, d, b = curve(o.breath, u), y, c1, c2, b1, b2, b3, gain, pole = 1 - Math.exp(-TAU * o.tilt * o.size / SR);
      q = curve(f, u); if (vib) q *= Math.pow(2, vib[1] / 1200 * Math.sin(TAU * vib[0] * t) * clamp((t - (vib[2] || 0)) * 4, 0, 1)); wob += (s.rnd() - 0.5) * 0.5 - wob * 0.06; q *= 1 + wob * (0.012 + 0.09 * o.rough); d = q / SR;
      for (i = 0; i < n; i++) { y = wave(o.tone, ph, d, 0.3); ph += d; if (ph >= 1) { ph -= 1; sub ^= 1; gr = 1 - o.rough * (sub ? 0.55 : 0) * (0.6 + 0.4 * s.rnd()); } soft += (y * gr - soft) * pole; A[i] = soft * (1 - b) + w() * b * 0.9; x[i] = 0; }
      m = m * m * (3 - 2 * m);
      for (j = 0; j < 3; j++) {
        g = Math.tan(Math.PI * Math.min(9500, (v0[j] + (v1[j] - v0[j]) * m) * o.size) / SR); q = 1 / (j ? 9 : 6); a1 = 1 / (1 + g * (g + q)); a2 = g * a1; a3 = g * a2; gain = (v0[j + 3] + (v1[j + 3] - v0[j + 3]) * m) * q * (j ? 1.5 + j : 1); c1 = z[j * 2]; c2 = z[j * 2 + 1];
        for (i = 0; i < n; i++) { b3 = A[i] - c2; b1 = a1 * c1 + a2 * b3; b2 = c2 + a2 * c1 + a3 * b3; c1 = 2 * b1 - c1; c2 = 2 * b2 - c2; x[i] += b1 * gain; } z[j * 2] = c1; z[j * 2 + 1] = c2;
      }
      if (V[k] !== 'm') for (i = 0; i < n; i++) x[i] += A[i] * 0.07;
    });
  };
  /* Lips on metal or on a cow's horn. It begins a little flat, swells, and the louder it gets the brighter it is. o.bright: how high it opens, o.h how loud on the way, o.rough, o.fall: it sinks at the end. */
  P.brass = function (f, at, len, vol, o) {
    o = o || {}; var h = o.h || [[0, 0.55], [Math.min(0.3, 0.12 / len), 0.8], [0.35, 0.72], [0.8, 1], [1, 0.75]], top = o.bright || 3200, base = o.base || 1.6, a = o.a || 0.045, seed = this.r(), s = this, i, k = o.two === 0 ? 1 : 2;
    var pitch = [[0, f * 0.945], [Math.min(0.25, 0.05 / len), f * 1.006], [Math.min(0.4, 0.12 / len), f], [0.86, f], [1, f * (o.fall || 1)]];
    function open(u) { var v = curve(h, u) * Math.min(1, 0.2 + u * len / (a * 2.4)); return f * base + top * v * v; }
    var cut = []; for (i = 0; i <= 24; i++) cut.push([i / 24, open(i / 24)]); cut.unshift([0, open(0)]);
    for (i = 0; i < k; i++) this.osc('saw', pitch.map(function (p) { return [p[0], p[1] * (i ? 1.0035 : 0.9985)]; }), at, len, vol * (i ? 0.45 : 0.75), { h: h, a: a, r: o.r || 0.09, low: cut, lq: 0.9, jit: o.rough ? 60 * o.rough : 9, vib: o.vib || [5.1 + seed, o.shake || 14, 0.35] });
    this.osc('saw', pitch, at, len, vol * 0.4, { h: h, a: a * 1.3, r: o.r || 0.09, band: o.mouth || 1250, q: 1.6, vib: o.vib || [5.1 + seed, o.shake || 14, 0.35] });
    return s.noise(at, Math.min(len, 0.09), vol * 0.16, { band: Math.min(6000, f * 4), q: 0.9, a: 0.008 });
  };
  /* ---- what is done to everything that has been played so far ---- */
  P.after = function (more, make) { var n = this.end + Math.round((more || 0) * SR); this.end = n; this.voices.push({ a: 0, n: n, pos: 0, run: make() }); return this; };
  /* A place around it: t seconds until it is quiet again. */
  P.room = function (t, wet, low) {
    return this.after(t * 0.8, function () {
      var L = [0.0297, 0.0371, 0.0411, 0.0437, 0.0531].map(function (d) { var N = Math.round(d * (0.7 + 0.5 * Math.min(2, t)) * SR); return { b: new Float32Array(N), p: 0, z: 0, g: Math.pow(0.001, N / SR / t) }; }), Q = [0.0123, 0.0051].map(function (d) { return { b: new Float32Array(Math.round(d * SR)), p: 0 }; }), k = 1 - Math.exp(-TAU * (low || 2600) / SR);
      return function (buf, p, n) { var i, j, c, x, y, v; for (i = p; i < p + n; i++) { x = buf[i]; y = 0; for (j = 0; j < 5; j++) { c = L[j]; v = c.b[c.p]; c.z += (v - c.z) * k; c.b[c.p] = x + c.z * c.g; if (++c.p >= c.b.length) c.p = 0; y += j & 1 ? -v : v; } for (j = 0; j < 2; j++) { c = Q[j]; v = c.b[c.p]; x = y + v * 0.5; c.b[c.p] = x; y = v - x * 0.5; if (++c.p >= c.b.length) c.p = 0; } buf[i] += y * wet * 0.4; } };
    });
  };
  /* It comes back from the hills: after d seconds, so much of it, and duller each time. */
  P.echo = function (d, back, low, times) { return this.after(d * (times || 2), function () { var N = Math.round(d * SR), z = 0, k = 1 - Math.exp(-TAU * (low || 1500) / SR); return function (buf, p, n) { for (var i = Math.max(p, N); i < p + n; i++) { z += (buf[i - N] - z) * k; buf[i] += z * back; } }; }); };
  P.all = function (kind, f, q) { var F = filter(kind, f, q), end = this.end; return this.after(0, function () { var x = new Float32Array(BLOCK); return function (buf, p, n) { var k, i, m; for (k = 0; k < n; k += BLOCK) { m = Math.min(BLOCK, n - k); for (i = 0; i < m; i++) x[i] = buf[p + k + i]; F(x, m, (p + k) / end); for (i = 0; i < m; i++) buf[p + k + i] = x[i]; } }; }); };
  /* Louder or softer on the way: for whoever comes closer or rides off. */
  P.fade = function (c) { var end = this.end; return this.after(0, function () { return function (buf, p, n) { var k, i, m, a, b; for (k = 0; k < n; k += BLOCK) { m = Math.min(BLOCK, n - k); a = curve(c, (p + k) / end); b = curve(c, (p + k + m) / end); for (i = 0; i < m; i++) buf[p + k + i] *= a + (b - a) * i / m; } }; }); };
  /* Four feet with weight on them. ground: 0 soft earth .. 1 stone. */
  P.hoof = function (at, vol, foot, ground) {
    var f = [1, 0.93, 1.09, 0.88][foot & 3] * this.r(0.97, 1.03), g = ground === undefined ? 0.35 : ground;
    this.osc('sine', [[0, 150 * f], [0.2, 84 * f], [1, 62 * f]], at, 0.12, vol * 0.75, { a: 0.002, k: 0.8 });
    this.ring(at + 0.002, [[238 * f, 0.6, 0.07], [430 * f, 1, 0.06 + 0.03 * g], [790 * f, 0.8, 0.045 + 0.03 * g], [1210 * f, 0.5 + 0.4 * g, 0.034 + 0.02 * g], [1950 * f, 0.15 + 0.5 * g, 0.022]], vol * (0.95 + 0.4 * g));
    this.noise(at, 0.016, vol * (0.35 + 0.4 * g), { band: 2300, q: 0.8, a: 0.0006 });
    return this.dust(at + 0.02, 0.11, vol * 0.42 * (1 - 0.6 * g), [900, 200], { band: 700 * f, q: 1.3, h: [1, 0.05], low: 1900 });
  };
  /* The four beats of a gallop, da-da-dum: a hind foot, the other one and a front foot almost together, the leading foot, and then the horse is in the air. */
  P.stride = function (at, vol, ground, len) { len = len || 0.45; this.hoof(at, vol * 0.72, 0, ground); this.hoof(at + len * 0.25, vol * 0.6, 1, ground); this.hoof(at + len * 0.31, vol * 0.62, 2, ground); return this.hoof(at + len * 0.58, vol, 3, ground); };
  /* A few notes one after the other: play(pitch, when, how long, which). */
  P.tune = function (list, step, play) { var s = this; list.forEach(function (n, i) { if (n) play.call(s, typeof n === 'number' ? n : n[0], (typeof n === 'number' ? i : n[1]) * step, (typeof n === 'number' ? 1 : n[2]) * step, i); }); return this; };
  function hz(n) { return 440 * Math.pow(2, (n - 69) / 12); }                    // 60 is the middle C
  P.hz = G._.noteHz = hz;

  /* ---- how loud it is: RMS of the loudest 200 ms, and the same as an ear hears it from small loudspeakers (a whistle counts for more, a deep hum for less) ---- */
  function shelf(rate) {                                 // the two filters of ITU-R BS.1770 for any rate, the lower one at 150 Hz
    var K = Math.tan(Math.PI * 1681.97 / rate), Vh = 1.5849, Vb = 1.2587, Q = 0.7072, a0 = 1 + K / Q + K * K, H = Math.tan(Math.PI * 150 / rate), R = 0.5003, d = 1 + H / R + H * H;
    return [[(Vh + Vb * K / Q + K * K) / a0, 2 * (K * K - Vh) / a0, (Vh - Vb * K / Q + K * K) / a0, 2 * (K * K - 1) / a0, (1 - K / Q + K * K) / a0], [1, -2, 1, 2 * (H * H - 1) / d, (1 - H / R + H * H) / d]];
  }
  function Meter(rate) { this.F = shelf(rate); this.hop = Math.round(rate / 100); this.plain = []; this.ear = []; this.z = [0, 0, 0, 0]; this.peak = 0; }
  Meter.prototype.feed = function (buf, a, b) {
    var F = this.F[0], H = this.F[1], z0 = this.z[0], z1 = this.z[1], z2 = this.z[2], z3 = this.z[3], peak = this.peak, hop = this.hop, i, x, y, k, end; i = a;
    while (i < b) { k = Math.floor(i / hop); end = Math.min(b, (k + 1) * hop); var s = this.plain[k] || 0, t = this.ear[k] || 0; for (; i < end; i++) { x = buf[i]; s += x * x; if (x > peak) peak = x; else if (-x > peak) peak = -x; y = F[0] * x + z0; z0 = F[1] * x - F[3] * y + z1; z1 = F[2] * x - F[4] * y; x = H[0] * y + z2; z2 = H[1] * y - H[3] * x + z3; z3 = H[2] * y - H[4] * x; t += x * x; } this.plain[k] = s; this.ear[k] = t; }
    this.z = [z0, z1, z2, z3]; this.peak = peak;
  };
  Meter.prototype.read = function () { var i, s = 0, t = 0, best = 0, bestK = 0, n = this.plain.length; for (i = 0; i < n; i++) { s += this.plain[i]; t += this.ear[i]; if (i >= 20) { s -= this.plain[i - 20]; t -= this.ear[i - 20]; } best = Math.max(best, s); bestK = Math.max(bestK, t); } return { rms: 10 * Math.log10(best / (this.hop * 20) + 1e-12), ear: 10 * Math.log10(bestK / (this.hop * 20) + 1e-12), peak: this.peak }; };
  G._.loudness = function (buf, rate) { var m = new Meter(rate || SR); m.feed(buf, 0, buf.length); return m.read(); };

  /* The last touch: no hum below hearing, no silence at the end, no click at either edge, and exactly as loud as its group may be. Something shrill is taken back a little, something deep comes up a little.
     A list of steps, each of which does one piece and says whether it is through. */
  function cut(b) {                                      // from where to where it goes, and the edges
    var buf = b.buf, def = b.def, n = buf.length, i, g, x, m, fade, top = b.top; if (!(top > 0) || !isFinite(top)) { b.buf = new Float32Array(BLOCK); return; }
    if (def.loop) {                                      // the end runs into the beginning, and a rhythm keeps its step
      m = b.own ? Math.floor(Math.min(n / (1 + def.loop / def.len), 9 * SR)) : Math.round(def.len * SR); m = Math.min(m, n); x = Math.min(Math.round(def.loop * SR), n - m, m >> 1); buf = b.buf = b.buf.slice(0, m + x);
      for (i = 0; i < x; i++) { g = i / x * Math.PI / 2; buf[i] = buf[i] * Math.sin(g) + buf[m + i] * Math.cos(g); } b.buf = buf.slice(0, m); return;
    }
    while (n > BLOCK && Math.abs(buf[n - 1]) < top * 0.0012) n--; x = Math.floor((b.own ? def.len * 1.5 + 0.3 : def.len) * SR); m = n > x; if (m) n = x; buf = b.buf = buf.slice(0, n);
    fade = Math.min(Math.round((m ? 0.09 : 0.012) * SR), n >> 2); for (i = 0; i < fade; i++) buf[n - 1 - i] *= i / fade; fade = Math.min(16, n >> 3); for (i = 0; i < fade; i++) buf[i] *= i / fade;
  }
  var LAST = [
    function (b) { var buf = b.buf, i = b.at, e = Math.min(buf.length, i + 8192), k = Math.exp(-TAU * 28 / SR), y = b.y || 0, x = b.x || 0, top = b.top || 0; for (; i < e; i++) { y = k * (y + buf[i] - x); x = buf[i]; buf[i] = y; if (y > top) top = y; else if (-y > top) top = -y; } b.y = y; b.x = x; b.top = top; b.at = e; return e >= buf.length; },
    function (b) { cut(b); b.meter = new Meter(SR); return true; },
    function (b) { var e = Math.min(b.buf.length, b.at + 4096); b.meter.feed(b.buf, b.at, e); b.at = e; return e >= b.buf.length; },
    function (b) { var l = b.meter.read(), d = b.def, g = Math.pow(10, ((LEVEL[d.group] || -26) + (d.db || 0) - clamp((l.ear - l.rms) * 0.5, -2.4, 2) - l.rms) / 20); b.gain = l.peak * g > 0.92 ? 0.92 / l.peak : l.rms < -110 ? 0 : g; return true; },
    function (b) { var buf = b.buf, i = b.at, e = Math.min(buf.length, i + 16384), g = b.gain; for (; i < e; i++) buf[i] *= g; b.at = e; return e >= buf.length; }
  ];

  /* ================================================================ 2. baking
     A bake is something one can stop at any moment and go on with later. */
  function begin(id, how) { var def = SOUNDS[id], s = new Score(id, how && how.take, how); def.make(s); return { id: id, def: def, V: s.voices, vi: 0, last: 0, at: 0, buf: new Float32Array(Math.max(s.end, def.loop ? Math.ceil((def.len + def.loop) * SR) : 0) + 64), done: null }; }
  function goOn(b, until) {
    var V = b.V, v, n; while (b.vi < V.length) { v = V[b.vi]; while (v.pos < v.n) { n = Math.min(1024, v.n - v.pos); v.run(b.buf, v.a + v.pos, n, v.pos); v.pos += n; if (until && performance.now() > until) return false; } b.vi++; }
    while (b.last < LAST.length) { if (LAST[b.last](b)) { b.last++; b.at = 0; } if (until && performance.now() > until) return false; } b.done = b.buf; b.buf = b.V = null; return true;
  }
  G._.bakeSound = function (id, how) { var b; if (!SOUNDS[id]) return null; b = begin(id, how); goOn(b); return b.done; };
  G._.SOUND_RATE = SR;

  /* ---- the bank: what has been baked or decoded, and nothing that has not been asked for. When it grows too large, what has not been heard for the longest time goes first. ---- */
  var ROOM = 15e6, bank = {}, jobs = [], work = null, resting = false, io = null, now = 0, S0 = null;
  var stats = G._.soundStats = { turns: 0, over: 0, baked: 0, decoded: 0, worst: 0, spent: 0, bytes: 0, played: {}, dropped: {}, ms: 0, slow: 0, pictures: 0, last: new Float32Array(600), lastTurns: new Float32Array(300) };
  function defOf(id) { return SOUNDS[id] || (G._.RECORDED && G._.RECORDED[id] ? (SOUNDS[id] = { group: 'act', len: 5, db: 3, foreign: true, say: 'a sound of another file', make: function (s) { s.add(0, 0.01, function () {}); } }) : null); }
  function entry(id, how) { var k = id + (how && how.seed ? ':' + how.seed : '') + (how && how.w ? '~' : ''); return bank[k] || (bank[k] = { k: k, id: id, how: how, takes: [], files: [], used: 0, bytes: 0, next: 0, asked: false, hunt: 0 }); }
  function ask(e, soon) {                                // one more take of it, or its recordings
    var d = defOf(e.id), r = recorded(e.id, e.how); if (r && e.hunt < r.length && !e.loading) { e.loading = true; jobs.unshift({ e: e, url: r[e.hunt++] }); rest(); }
    if (d.foreign) { rest(); return; } if (e.files.length || e.asked || e.takes.length >= (d.many || 1)) return; e.asked = true; jobs[soon ? 'unshift' : 'push']({ e: e, take: e.takes.length }); rest();
  }
  function keep(e, list, samples) { var b = io && io.hold ? io.hold(samples, SR) : { data: samples, length: samples.length, duration: samples.length / SR }; list.push(b); e.bytes += samples.length * 4; stats.bytes += samples.length * 4; if (stats.bytes > ROOM) tidy(); }
  function tidy() {
    var l = Object.keys(bank).map(function (k) { return bank[k]; }).filter(function (e) { return e.bytes && !loops[e.k]; }).sort(function (a, b) { return a.used - b.used; }), i;
    for (i = 0; i < l.length && stats.bytes > ROOM * 0.8; i++) { stats.bytes -= l[i].bytes; delete bank[l[i].k]; }
  }
  function pump(ms) {                                     // a little work, never more than so many milliseconds
    var t = performance.now(), end = t + ms, d; while (performance.now() < end) {
      if (!work) { work = jobs.shift(); if (!work) break; if (work.url) { fetchOne(work); work = null; continue; } work.b = work.raw ? refine(work) : begin(work.e.id, Object.assign({ take: work.take }, work.e.how)); }
      if (!goOn(work.b, end)) break; keep(work.e, work.raw ? work.e.files : work.e.takes, work.b.done); if (work.raw) { work.e.loading = false; stats.decoded++; drop(work.e); if (work.e.hunt < (recorded(work.e.id, work.e.how) || []).length) ask(work.e); } else { work.e.asked = false; stats.baked++; } work = null;
    }
    d = performance.now() - t; stats.spent += d; stats.lastTurns[stats.turns++ % 300] = d; if (d > 4) stats.over++; if (d > stats.worst) stats.worst = d;
  }
  function drop(e) { e.takes.forEach(function (b) { e.bytes -= b.length * 4; stats.bytes -= b.length * 4; }); e.takes = []; }          // the calculated one is not needed any longer
  function rest() {                                       // when the page has nothing else to do
    if (resting || !(jobs.length || work)) return; resting = true;
    function go(d) { resting = false; pump(d && d.timeRemaining ? clamp(d.didTimeout ? 2.4 : d.timeRemaining() - 0.8, 0.4, 2.4) : 2); rest(); }
    if (typeof requestIdleCallback === 'function') requestIdleCallback(go, { timeout: 40 }); else setTimeout(go, 8);
  }
  G._.soundPump = pump;

  /* ---- recordings. G._.RECORDED[id]: a data URI, or the path of a file next to the page, or a list of either. They are not in the repository: whoever opens the game from a folder, and every test, simply hears the calculated
     sound and no error. On a computer of its own (localhost) they are only looked for when the address ends in ?sounds ---- */
  var gaveUp = 0, found = 0, real = store('garden-of-two-real') !== 'off';
  /* {w: [...], m: [...]} for what sounds different from a woman (or a child) and a man */
  function recorded(id, how) { var r = G._.RECORDED && G._.RECORDED[id], l; if (!r || !real || !io || !io.decode) return null; if (!Array.isArray(r) && typeof r === 'object') r = (how && how.w ? r.w : r.m) || []; l = Array.isArray(r) ? r : [r]; return l[0] && (l[0].slice(0, 5) === 'data:' || reachable()) ? l : null; }
  function reachable() { var l = typeof location !== 'undefined' && location; return !!l && typeof fetch === 'function' && gaveUp < 3 && l.protocol !== 'file:' && (!/^(localhost|127\.|\[?::1)/.test(l.hostname) || /[?&]sounds/.test(l.search)); }
  /* 'sounds/pack_3.bin#chop_1' is one recording out of a pack with many: four bytes with the length of the list, the list {name: [from, bytes]}, and then all of them, one after the other. A pack is fetched once. */
  var packs = {};
  function bytes(url) { return fetch(url).then(function (r) { if (!r.ok) throw 0; return r.arrayBuffer(); }); }
  G._.recording = function (url) {
    var c = url.indexOf('#'), file, p; if (c < 0) return bytes(url); file = url.slice(0, c);
    p = packs[file] || (packs[file] = bytes(file).then(function (b) { var n = new DataView(b).getUint32(0, true); return { b: b, at: 4 + n, list: JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))) }; })); p.catch(function () { delete packs[file]; });
    return p.then(function (q) { var l = q.list[url.slice(c + 1)]; if (!l) throw 0; return q.b.slice(q.at + l[0], q.at + l[0] + l[1]); });
  };
  function fetchOne(j) {
    function no() { j.e.loading = false; if (j.url.slice(0, 5) !== 'data:' && !found) gaveUp++; if (j.e.hunt < (recorded(j.e.id, j.e.how) || []).length) { ask(j.e); rest(); } }
    function yes(data) { found++; io.decode(data, function (a) { jobs.unshift({ e: j.e, raw: a }); rest(); }, no); }
    try {
      if (j.url.slice(0, 5) === 'data:') { var c = j.url.indexOf(','), t = atob(j.url.slice(c + 1)), n = t.length, u = new Uint8Array(n), i; for (i = 0; i < n; i++) u[i] = t.charCodeAt(i); yes(u.buffer); }
      else G._.recording(j.url).then(yes).catch(no);
    } catch (e) { no(); }
  }
  /* From whatever it was to one ear at 22050 Hz, and, unless it says clean, held to eleven thousand steps a second and 128 of loudness, so that it belongs to this world. Then the same last touch as for all others. */
  function refine(j) {
    var a = j.raw, d = defOf(j.e.id), n = Math.min(a.length, Math.round(a.sampleRate * 14)), r = a.sampleRate / SR, m, ch = [], i, k, top = 0, from = 0, late = d.loop ? 0 : Math.round(a.sampleRate * 0.075); for (i = 0; i < a.numberOfChannels; i++) ch.push(a.getChannelData(i));
    for (i = 0; i < Math.min(late, n); i++) { for (k = 0, from = -1; k < ch.length; k++) if (Math.abs(ch[k][i]) > 0.006) from = i; if (from >= 0) break; }          // the breath that every mp3 takes before it begins
    from = Math.max(0, (from < 0 ? Math.min(late, n) : from) - 40); n -= from; m = Math.floor(n / r); for (i = 0; i < ch.length; i++) ch[i] = ch[i].subarray(from);
    function mix(buf, p, k) { var i, q, c, e, x, w; for (i = p; i < p + k; i++) { x = 0; w = 0; e = Math.max(Math.floor(i * r) + 1, Math.floor((i + 1) * r)); for (q = Math.floor(i * r); q < e && q < n; q++, w++) for (c = 0; c < ch.length; c++) x += ch[c][q]; x /= Math.max(1, w * ch.length); buf[i] = x; if (Math.abs(x) > top) top = Math.abs(x); } }
    function old(buf, p, k) { var i, x; for (i = p; i < p + k; i++) { x = i & 1 ? buf[i - 1] : Math.round((buf[i] + (i + 1 < m ? buf[i + 1] : buf[i])) / 2 / top * 64) / 64 * top; buf[i] = x; } }
    return { id: j.e.id, def: d, own: true, V: [{ a: 0, n: m, pos: 0, run: mix }].concat(d.clean ? [] : [{ a: 0, n: m, pos: 0, run: old }]), vi: 0, last: 0, at: 0, buf: new Float32Array(m), done: null };
  }

  /* ================================================================ 3. playing
     Buses: big for what happens, everyday (act, say, step, air) for people and what is around them, sky for wind and rain, old for the voices of js/75-sound.js. Everything goes through one slider and one limiter. */
  var on = true, loud = 0.7, daily = true, live = [], last = {}, heat = 0, heatAt = 0, pending = [], bigUntil = 0, bigFrom = -1e9, bigs = [], boldAt = -1e9, loops = {}, DAILY = { act: 1, say: 1, step: 1, air: 1 };
  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { } return null; }
  (function () { var v = parseFloat(store('garden-of-two-loud')); if (v >= 0 && v <= 1) loud = v; daily = store('garden-of-two-everyday') !== 'off'; on = !G.sound || G.sound.on !== false; })();
  function game() { return G.game || { speed: 1, flow: 1, state: 'playing' }; }
  function flying() { var g = game(); return !!g.trip || g.speed > 3 || g.flow > 1; }
  function above() { return !!((G.far && G.far.on) || (G.sky && G.sky.on)); }          // over the map, the globe, or looking up
  function may(d, news) {
    var g = game(); if (!on || !io || !g.speed || (g.state && g.state !== 'playing')) return false; if (flying()) return !!d.bold && now - boldAt >= 2000;
    return !DAILY[d.group] || !!news || (daily && !above() && (g.speed === 1 || d.group === 'air'));
  }
  /* Where in the picture is it? {g: how loud, pan: -1 left .. 1 right}, or null when it is too far away. x, y: tiles of the town in view. */
  var eye = {};
  function place(x, y) {
    var K = G.view && G.view.kit, q, u, v, out, r, g; if (!K || !K.sheet) return { g: 1, pan: 0, r: 0 }; if (eye.at !== now) { q = K.sheet(); eye = { at: now, W: q.W, H: q.H, k: K.T * q.Z, left: q.left, top: q.top, x: q.midX, y: q.midY, z: q.Z / (typeof devicePixelRatio === 'number' ? devicePixelRatio || 1 : 1) }; }
    u = x * eye.k - eye.left; v = y * eye.k - eye.top; out = Math.max(0, -u, u - eye.W, -v, v - eye.H) / eye.k; if (out >= 6) return null;
    r = Math.min(1.2, Math.sqrt(Math.pow((u - eye.x) / (eye.W / 2), 2) + Math.pow((v - eye.y) / (eye.H / 2), 2))); g = 1.1 / (1 + 1.9 * r * r) * (1 - out / 6) * clamp(Math.pow(eye.z / 2, 0.7), 0.25, 1.25);
    return { g: g, pan: clamp((u - eye.x) / (eye.W / 2) * 0.85, -0.9, 0.9), r: r + out };
  }
  /* A town with thirty people is not louder than one with eight: how much has been going on in the last second or so decides how loud the next everyday sound may be. */
  function crowd(d, g, len) { var e = Math.pow(10, ((LEVEL[d.group] || -26) + (d.db || 0)) / 10) * g * g * Math.min(len, 1), k; heat *= Math.exp((heatAt - now) / 1100); heatAt = now; k = Math.min(1, Math.sqrt(0.0014 / Math.max(1e-9, heat + e))); heat += e * k * k; return k; }
  /* Plays a sound. o: {g: how loud, pan: a side or [from, to], rate, at: in so many seconds, how: {seed}, who: one voice for each person, r: how far from the middle, wait: rather late than never} */
  function start(id, o) {
    var d = defOf(id), e, l, n = 0, i, v, b, len, far = null, k, rate; o = o || {}; if (!d || !may(d, o.news)) return null; e = entry(id, o.how); e.used = now; k = e.k + (o.who && !d.max ? '/' + o.who : '');
    if (!o.more && (now - (last[k] === undefined ? -1e9 : last[k]) < (d.gap || (o.who ? 0 : 60)) || now - (last['*' + id] === undefined ? -1e9 : last['*' + id]) < 28)) return null;
    l = e.files.length ? e.files : e.takes; if (l.length < (d.many || 1) || (!e.files.length && !e.loading && G._.RECORDED && G._.RECORDED[id] && !e.hunt)) ask(e, !l.length); if (!l.length) { if (o.wait) pending.push({ id: id, o: o, until: now + 2500 }); else count('dropped', id); return null; }
    if (DAILY[d.group] && !o.more) {                      // twelve at once, three of a kind, the closest first
      for (i = live.length - 1; i >= 0; i--) { v = live[i]; if (v.until <= now) { live.splice(i, 1); continue; } if (o.who && v.who === o.who && v.id !== id) { v.h.stop(0.05); live.splice(i, 1); } }
      for (i = 0; i < live.length; i++) if (live[i].id === id) { n++; if (!far || live[i].r > far.r) far = live[i]; }
      if (n < (d.max || 3)) { far = null; if (live.length >= 12) for (i = 0; i < live.length; i++) if (!far || live[i].r > far.r) far = live[i]; }
      if (far) { if (far.r <= (o.r || 0) + 0.15 || d.max === 1) { count('dropped', id); return null; } far.h.stop(0.05); live.splice(live.indexOf(far), 1); }
    }
    b = e.files.length > 1 ? l[Math.floor(Math.random() * l.length)] : l[(e.next++) % l.length]; rate = (o.rate || 1) * (d.group === 'big' ? 1 : 0.94 + 0.12 * Math.random()); len = b.duration / rate;
    k = o.g === undefined ? 1 : o.g; if (DAILY[d.group]) k *= crowd(d, k, len); last[e.k + (o.who && !d.max ? '/' + o.who : '')] = last['*' + id] = now; if (d.bold && flying()) boldAt = now;
    if (o.soft) len = Math.min(len, o.soft); v = io.play(b, { soft: o.soft, bus: d.group, g: k, pan: o.pan || 0, rate: rate, to: o.to, at: o.at || 0, id: id, who: o.who, len: len }); count('played', id); if (G.sound.heard) G.sound.heard(id, o, len, k, v); if (DAILY[d.group] && !o.more) live.push({ id: id, who: o.who, r: o.r || 0, until: now + (o.at || 0) * 1000 + len * 1000, h: v });
    if (d.group === 'big') { if (io.duck) io.duck(o.at || 0, len * 0.85, clamp(0.3 / Math.max(0.3, k), 0.3, 1)); } return { h: v, len: len };
  }
  function count(what, id) { stats[what][id] = (stats[what][id] || 0) + 1; }
  /* What happens is told one thing after the other: the next one begins when the one before has made its point. War, peace, hooves and anthems do not wait behind anything smaller, and nothing waits less than a war: whatever else is being told breaks off. */
  function tell(id, o) {
    var d = defOf(id), at, r, rank; if (!d) return null; rank = d.rank || (d.bold ? 2 : 1); o = Object.assign({ wait: true }, o); if (d.group !== 'big') return start(id, Object.assign({ more: true, news: true }, o)); if (!may(d)) return null;
    r = entry(id, o.how); if (!r.files.length && !r.takes.length) { ask(r, true); if (o.wait) pending.push({ id: id, o: Object.assign(o, { tell: true }), until: now + 3000 }); return null; }          // not baked yet: told again as soon as it is
    if (d.bold && !o.at) { bigs = bigs.filter(function (b) { if (b.until <= now) return false; if (b.rank >= rank) return true; b.h.stop(0.3); return false; }); bigUntil = bigs.reduce(function (m, b) { return Math.max(m, b.next); }, now + 120); }
    at = Math.max(o.at || 0, (bigUntil - now) / 1000); if (at > (d.bold ? 9 : 4.5) || (flying() && at > 0.15)) { count('dropped', id); return null; }
    r = start(id, Object.assign({}, o, { at: at, wait: false })); if (r) { if (o.then) o.then(at); bigFrom = now + at * 1000; bigUntil = bigFrom + Math.min(r.len * 620, d.bold ? 3600 : 2400); bigs.push({ h: r.h, until: bigFrom + r.len * 1000, next: bigUntil, rank: rank }); if (bigs.length > 12) bigs.shift(); } return r;
  }
  /* A sound that goes on for as long as somebody asks for it. g: how loud it should be, 0 for not at all. */
  function hold(id, g, pan, rate) {
    var e = entry(id), l = loops[id], b, d = defOf(id); if (!io || !d) return; if (!l) { if (g < 0.02) return; e.used = now; b = (e.files.length ? e.files : e.takes)[0]; if (!b) { ask(e); return; } if (e.files.length === 0) ask(e); l = loops[id] = { h: io.loop(b, d.sky ? 'sky' : d.group), g: -1, pan: 9, at: now, real: !!e.files.length }; count('played', id); }
    if (!l.real && e.files.length && g >= 0.02) { l.h.stop(0.9); delete loops[id]; return; }          // its recording has arrived: next time round it is that one
    e.used = now; if (Math.abs(l.g - g) > 0.015 || Math.abs(l.pan - pan) > 0.04 || rate) { l.h.set(g, pan || 0, rate || 1); l.g = g; l.pan = pan || 0; } if (g >= 0.02) l.at = now; else if (now - l.at > 2600) { l.h.stop(0.3); delete loops[id]; }
  }
  function hushLoops() { for (var id in loops) if (!defOf(id).sky) hold(id, 0, loops[id].pan); }

  /* ---- through the loudspeakers of this computer. ctx and out come from js/75-sound.js, which waits for the first click ---- */
  function speakers(ctx, out) {
    var master = ctx.createGain(), lim = ctx.createDynamicsCompressor(), trim = ctx.createGain(), gate = ctx.createGain(), sky = ctx.createGain(), bus = {}, low = {}, shut = null, quiet = null;
    lim.threshold.value = -7; lim.knee.value = 4; lim.ratio.value = 14; lim.attack.value = 0.003; lim.release.value = 0.22; trim.gain.value = 0.66;             // a limiter in a browser lifts everything a little: this takes it back
    ['big', 'act', 'say', 'step', 'air', 'old'].forEach(function (k) { bus[k] = ctx.createGain(); bus[k].connect(gate); }); ['act', 'say', 'step', 'air'].forEach(function (k) { low[k] = 1; });
    out.disconnect(); out.connect(bus.old); gate.connect(master); sky.connect(master); bus.sky = sky; master.connect(lim); lim.connect(trim); trim.connect(ctx.destination); master.gain.value = loud * loud * 2.65;
    function voice(b, bn, rate, at, looped) {
      var s = ctx.createBufferSource(), g = ctx.createGain(), p = ctx.createStereoPanner ? ctx.createStereoPanner() : null, t = ctx.currentTime + (at || 0); s.buffer = b; s.playbackRate.value = rate || 1; s.loop = !!looped; s.connect(g); if (p) { g.connect(p); p.connect(bus[bn] || bus.act); } else g.connect(bus[bn] || bus.act); s.start(t, looped ? Math.random() * b.duration * 0.9 : 0);
      return { s: s, g: g.gain, p: p && p.pan, t: t, stop: function (sec) { var c = ctx.currentTime; try { g.gain.cancelScheduledValues(c); g.gain.setTargetAtTime(0, c, sec / 3); s.stop(c + sec * 1.6); } catch (e) { } } };
    }
    return {
      ctx: ctx, hold: function (x, rate) { var b = ctx.createBuffer(1, x.length, rate); if (b.copyToChannel) b.copyToChannel(x, 0); else b.getChannelData(0).set(x); return b; },
      decode: function (data, yes, no) { var p = ctx.decodeAudioData(data, yes, no); if (p && p.catch) p.catch(function () { }); },
      play: function (b, o) { var v = voice(b, o.bus, o.rate, o.at); v.g.value = o.g; if (o.soft) { v.g.setValueAtTime(0, v.t); v.g.setTargetAtTime(o.g, v.t, 0.12); v.g.setTargetAtTime(0, v.t + o.len - 0.6, 0.18); v.s.stop(v.t + o.len + 0.2); } if (v.p) { if (o.pan.length) { v.p.setValueAtTime(o.pan[0], v.t); v.p.linearRampToValueAtTime(o.pan[1], v.t + o.len); } else v.p.value = o.pan; } if (o.to) { v.s.playbackRate.setValueAtTime(o.rate, v.t); v.s.playbackRate.linearRampToValueAtTime(o.rate * o.to, v.t + o.len); } return v; },
      loop: function (b, bn) { var v = voice(b, bn, 1, 0, true); v.g.value = 0; return { set: function (g, pan, rate) { var c = ctx.currentTime; v.g.setTargetAtTime(g, c, 0.5); if (v.p) v.p.setTargetAtTime(pan, c, 0.4); v.s.playbackRate.setTargetAtTime(rate, c, 0.2); }, stop: v.stop }; },
      duck: function (at, len, to) { var c = ctx.currentTime + at; ['act', 'say', 'step', 'air', 'old'].forEach(function (k) { var g = bus[k].gain; g.cancelScheduledValues(c); g.setTargetAtTime(to, c, 0.09); g.setTargetAtTime(1, c + len, 0.35); }); },
      open: function (all, sk) { if (all !== shut) { shut = all; gate.gain.setTargetAtTime(all, ctx.currentTime, 0.07); } if (sk !== quiet) { quiet = sk; sky.gain.setTargetAtTime(sk, ctx.currentTime, 0.2); } },
      volume: function (v) { master.gain.setTargetAtTime(v * v * 2.65, ctx.currentTime, 0.05); }
    };
  }

  /* ================================================================ 4. what a person sounds like just now
     It is worked out from what is there to be seen: the pose, the step of the act, what is in the hand, what it is for, and where it does not say enough, from the words on the card. */
  function townOf(p) { return (G.town && G.town(p.town === undefined ? G.focus : p.town)) || (G.S && G.S.towns && G.S.towns[0]) || null; }
  function knows(t, id) { return !!t && (G.knows ? G.knows(t, id) : G.S.known && G.S.known[id]); }
  function eraIn(t) { try { return G.eraOf ? G.eraOf(t).id : 4; } catch (e) { return 4; } }
  function item(id) { return id && G.item ? G.item(id) : null; }
  var planks = { at: -1e9 }, SOIL = ['grass', 'grass', 'grass', 'sand', 'paved', 'water', 'water', 'earth', 'grass', 'grass', 'ice', 'sand', 'grass', 'water'];
  function ground(p) {
    var t = townOf(p), M = t && t.map || (G.S && G.S.map), i, k, w, x = Math.floor(p.x), y = Math.floor(p.y); if (!M) return 'grass'; if (G.under && G.P && G.under(p.x, p.y, t)) return 'cave';
    if (now - planks.at > 2500 || planks.t !== t) { planks = { at: now, t: t, on: {} }; (G.S.builds || []).forEach(function (b) { if (b.k === 'bridge' && (b.town === undefined || !t || b.town === t.id)) for (var j = 0; j < b.w * b.h; j++) planks.on[(b.x + j % b.w) + ',' + (b.y + Math.floor(j / b.w))] = 1; }); }
    if (planks.on[x + ',' + y]) return 'wood'; if (x < 0 || y < 0 || x >= M.w || y >= M.h) return 'grass'; i = y * M.w + x; k = SOIL[M.t[i]] || 'grass'; w = M.wear ? M.wear[i] : 0; if (k === 'water' || k === 'ice') return k; if (w >= 254) return 'paved';
    if (G.view && G.view.kit && G.view.kit.season && G.view.kit.season() === 3) return 'snow'; return w >= 90 && k === 'grass' ? 'earth' : k;
  }
  /* What a raw material sounds like when it is taken, and with what. */
  var STUFF = { log: 'chop', bark: 'scrape', resin: 'carve', rubber: 'carve', wax: 'carve', stick: 'snap', leaf: 'rustle', berry: 'pluck', fruit: 'pluck', nut: 'pluck', cotton: 'pluck', coffee_bean: 'pluck', spice: 'pluck', flower: 'pluck', herb: 'pluck', mushroom: 'pluck', egg: 'pluck', feather: 'pluck', shell: 'gamepiece', reed: 'mow', fiber: 'mow', flax: 'mow', grain: 'mow', stone: 'knap', flint: 'knap', limestone: 'pick', copper_ore: 'pick', tin_ore: 'pick', iron_ore: 'pick', silver_ore: 'pick', cinnabar: 'pick', coal: 'pick', gold: 'pick', salt: 'pick', gem: 'pick', clay: 'dig', root: 'dig', oil: 'pump', sand: 'dig_sand', honey: 'smoker', fish: 'cast' };
  function taking(id, tool) {
    var it = item(tool), f = it && (it.form || tool) || ''; if (id === 'log') return /saw/.test(f) ? 'saw' : 'chop'; if (id === 'fish') return tool === 'net' ? 'net' : /spear/.test(f) ? 'splash' : 'cast';
    if ((STUFF[id] === 'mow' || STUFF[id] === 'rustle') && !tool) return 'rustle'; if ((id === 'stone' || id === 'flint') && tool && /pick|tools|bronze|iron/.test(tool)) return 'pick'; return STUFF[id] || (tool ? 'tinker' : 'rustle');
  }
  /* What it sounds like while something is being made: from the workshop, the tool and what it is made of. */
  var MAKING = { flour: 'grind', coffee: 'grind', charcoal: 'kiln', cord: 'twist', yarn: 'spin', paper: 'wash', ink: 'stir', brick: 'knead', glass: 'blowglass', leather: 'scrape', cloth: 'weave', plank: 'saw', nails: 'anvil', wheel: 'saw', concrete: 'stir', mortar: 'stir', writing: 'write', hide_map: 'write', book: 'write', calendar: 'write', encyclopedia: 'write', newspaper: 'print', candle: 'stir', soap: 'stir', herb_remedy: 'grind', incense: 'grind', cheese: 'stir', lens: 'polish', spectacles: 'polish', gem_ring: 'polish', coins: 'anvil', gold_ring: 'anvil', bell: 'anvil', net: 'knot', basket: 'twist', reed_cape: 'twist', roast: 'fry', flatbread: 'fry', salted_fish: 'fry', bread: 'knead', pie: 'knead', torch: 'twist', drum: 'scrape', gunpowder: 'grind', dyed_clothes: 'stir', computer: 'tinker', robot: 'tinker', wire: 'spin', pitch: 'stir' };
  var PLACE = { campfire: 'stir', oven: 'knead', kiln: 'kiln', forge: 'anvil', loom: 'weave', smelter: 'bellows', printing_press: 'print', potters_wheel: 'wheel', quern: 'grind' }, WITH = { quern: 'grind', potters_wheel: 'wheel', spindle: 'spin', sewing_machine: 'stitch', bone_needle: 'sew', crucible: 'bellows', bellows: 'bellows', saw: 'saw', computer: 'type', microscope: 'tinker', camera: 'camera', net: 'net' };
  var MATTER = { iron: 'tinker', steel: 'tinker', copper: 'tinker', bronze: 'tinker', gold: 'tinker', nails: 'hammer', wire: 'tinker', gears: 'tinker', battery: 'tinker', transistor: 'tinker', microchip: 'tinker', engine: 'tinker', plastic: 'tinker', stone: 'knap', flint: 'knap', limestone: 'chisel', brick: 'chisel', concrete: 'chisel', clay: 'knead', plank: 'saw', log: 'saw', glass: 'polish', lens: 'polish', bone: 'scrape', shell: 'scrape', gem: 'polish', leather: 'sew', hide: 'scrape', cloth: 'sew', yarn: 'sew', wool: 'spin', stick: 'carve', bark: 'carve', paper: 'write', wax: 'knead', reed: 'twist', fiber: 'twist', leaf: 'twist', feather: 'rustle', cord: 'knot', herb: 'grind', grain: 'grind', milk: 'stir', meat: 'fry', fish: 'fry' };
  function stuffOf(it) { var u = it.uses || {}, k, id, best = it.mat && MATTER[it.mat] ? it.mat : null, order = Object.keys(MATTER), l = []; if (best) return best; for (k in u) k.split('|').slice(0, 1).forEach(function (x) { l.push(x); }); for (id = 0; id < order.length; id++) if (l.indexOf(order[id]) >= 0) return order[id]; return null; }
  function making(it) {
    var w, i, m; if (!it) return 'tinker'; if (MAKING[it.id]) return MAKING[it.id]; w = it.with || []; for (i = 0; i < w.length; i++) if (WITH[w[i]]) return WITH[w[i]]; if (it.kind === 'food') return it.at === 'oven' ? 'knead' : 'stir';
    if (it.at && PLACE[it.at] && !(it.at === 'campfire' && it.uses && it.uses.clay)) return PLACE[it.at]; m = stuffOf(it); if (it.kind === 'wear' && MATTER[m] !== 'scrape') return 'sew'; return MATTER[m] || 'tinker';
  }
  /* A house of wood is hammered and sawn, one of stone is chiseled, a bed of leaves rustles. */
  function raising(it, p, beat) { var m = it ? stuffOf(it) : 'log', k = MATTER[m], t; if (it && it.id === 'campfire') return 'split'; if (/^(chisel|knap)$/.test(k)) return 'chisel'; if (/^(twist|rustle|knot)$/.test(k)) return 'twist'; if (/^(tinker)$/.test(k) && /^(iron|steel|copper|bronze)$/.test(m)) return 'anvil'; if (k === 'knead') return 'knead'; t = townOf(p); return G.hash(p.id, Math.floor(beat / 7), 3) < 0.3 && knows(t, 'saw') ? 'saw' : 'hammer'; }
  /* The words on the card, for whatever has no step or tool of its own. The first that fits. */
  var WORDS = [[/dough|bread|loaf|\bclay\b|knead/i, 'knead'], [/same pot|potter/i, 'wheel'], [/boil|stir|soup|cook|\bpot\b|brew|tasting|little more of everything|\bdye|\bink\b|soap|candle/i, 'stir'], [/roast|fry|grill/i, 'fry'], [/stitch|seam|\bsew|needle|thread|shoe/i, 'sew'], [/pattern|weav|loom/i, 'weave'], [/spin|yarn/i, 'spin'], [/carv|whittl|handle|piece of wood|figure/i, 'carve'],
    [/iron|forge|anvil|sword|until the color/i, 'anvil'], [/\bsaw|plank|board\b/i, 'saw'], [/hammer|nail|straight|shelf|roof of|wall of|back together|repair/i, 'hammer'], [/sweep|broom|crumbs|tidy/i, 'sweep'], [/wash|laundry|bath/i, 'wash'], [/water(ing)? the|watering/i, 'watering'], [/plant(ing)?\b|dig|hole|grave|earth between/i, 'dig'], [/seed|sow/i, 'sow'], [/rock|stone|statue|chisel/i, 'knap'],
    [/writ|draw|letter|\bmap\b|count|reading/i, 'write'], [/big one|fish|hook|the line\b/i, 'cast'], [/net\b/i, 'net'], [/bow\b|arrow|spear|aim/i, 'bowdraw'], [/machine|engine|wire|clock|gear|radio/i, 'tinker'], [/ice\b|skat/i, 'skate'], [/bees?\b|honey|swarm/i, 'smoker'], [/goat|animals|milk/i, 'milk'], [/firewood|woodpile/i, 'split'], [/pack|bundle|rope|cord|knot|bag\b/i, 'knot'], [/leaf|leaves|herb|flower|berr|mushroom|basket|nuts?\b|pick/i, 'rustle'], [/sing|song/i, 'sing'], [/hum(ming)?\b/i, 'humming'], [/push|pull|heavy|carry/i, 'grunt']];
  function byWords(l) { for (var i = 0; i < WORDS.length; i++) if (WORDS[i][0].test(l)) return WORDS[i][1]; return null; }
  function after(a, name) { for (var i = a.i; i < a.steps.length; i++) if (a.steps[i][0] === 'do' && name.indexOf(a.steps[i][1]) >= 0) return a.steps[i]; return null; }
  function buildOf(id) { return id && G.byId && G.S ? G.byId(G.S.builds, id) : null; }
  function working(p, a, s, beat) {
    var k = s && s[0], q, b, it, w, tool = p.tool; if (k === 'pick') { q = G.nodeById && G.nodeById(s[1]); return q && q.k === 'digging' ? 'pick' : taking(s[2], s[4]); }
    if (k === 'fire') return s[1] === 'spin' ? 'scrape' : s[1] === 'strike' ? 'knap' : s[1] === 'put' ? 'snap' : 'rustle';          // js/49-fire.js
    if (k === 'raise') { q = G.byId(G.S.projects || [], s[1]); return raising(item(q && q.what), p, beat); } if (k === 'wreck') return 'pry'; if (k === 'under') return 'pick'; if (k === 'fight') return null;          // blows are heard when they land: the event clash
    if (k === 'attend' || (k === 'pose' && a.type === 'meet')) return 'pebble'; if (a.type === 'war') return 'knot'; if (a.type === 'tug') return 'grunt'; if (a.type === 'hunt') return /spear/.test(tool || '') ? 'throw' : 'bowdraw'; if (a.type === 'drill') return 'steady'; if (a.type === 'pan') return 'pan'; if (a.type === 'dig') return 'pick';
    if (k === 'craft' || k === 'pose') {
      if ((q = after(a, ['made', 'finish']))) { if (q[1] === 'finish') { w = G.byId(G.S.projects || [], q[2]); it = item(w && w.what); } else it = item(q[2]); if (it) return making(it); }
      if (after(a, ['mark'])) return 'hammer'; if (after(a, ['sown'])) return 'sow'; if (after(a, ['reaped'])) return beat % 5 === 4 ? 'thresh' : 'mow'; if (after(a, ['watered'])) return 'watering'; if (after(a, ['planted', 'replant'])) return 'dig'; if (after(a, ['bees'])) return 'smoker';
      if ((q = after(a, ['tended']))) { b = buildOf(q[2]); return !b || b.k === 'pen' || b.k === 'stable' ? (G.hash(p.id, Math.floor(beat / 9), 5) < 0.3 ? 'shear' : 'milk') : 'net'; }
      if ((q = after(a, ['mended', 'repaired']))) { b = buildOf(q[2]); if (/sweep/i.test(a.label)) return 'sweep'; return raising(item(b && b.k), p, beat); }
    }
    if (tool === 'ui_water') return 'watering'; q = byWords(a.label || ''); if (q) return q; it = item(tool); if (a.type === 'gather' || (it && it.tool && (it.tool.dig || it.tool.farm))) return it && it.tool && it.tool.mine ? 'pick' : 'dig';
    if (it && WITH[tool]) return WITH[tool]; if (it && /hammer/.test(it.form || '')) return 'hammer'; if (it && it.tool && it.tool.cut) return 'carve'; return 'tinker';
  }
  G._.soundOfMaking = making; G._.soundOfTaking = taking; G._.soundOfWords = byWords;
  var HOLDING = { book: 'page', writing: 'page', encyclopedia: 'page', newspaper: 'page', smartphone: 'phone', telephone: 'telephone', camera: 'camera', lyre: 'lyre', bone_flute: 'flute', drum: 'drum', bell: 'ding', radio: 'radio', television: 'radio', computer: 'type', microscope: 'tinker', coins: 'coins', toy: 'gamepiece', board_game: 'gamepiece', net: 'knot', fish_hook: 'cast', shell_necklace: 'gamepiece', gold_ring: 'polish', gem_ring: 'polish', glass_window: 'polish', tally_stick: 'carve', stick: 'snap' };
  var MUSIC = { bone_flute: 'flute', drum: 'drum', lyre: 'lyre' };
  function voiceOf(p) { var a = G.age ? G.age(p) : 30, c = G.hash(p.id, 3, 61) < 0.5 ? 1 : 2; return (a < 13 ? 'say_c' : p.sex === 'f' ? 'say_f' : 'say_m') + c; }
  function pitchOf(p) { var a = G.age ? G.age(p) : 30, h = G.hash(p.id, 8, 62); return (0.86 + h * 0.28) * (a < 13 ? 1.18 - a * 0.022 : a < 18 && p.sex !== 'f' ? 1.22 - (a - 13) * 0.03 : a > 62 ? 0.95 : 1); }
  /* Hooves, and in between the wheels under it. A sleigh has bells instead. */
  function onWheels(c, beat) { return c.k === 'sleigh' ? 'sleighbells' : beat % 3 === 1 ? 'cart' : c.k === 'chariot' && (c.why === 'race' || c.st !== 'roll') ? 'gallop' : 'horse_trot'; }
  /* The sound of p at this moment, as a name in G._.SOUNDS, or null: then they are quiet, and G._.QUIET says why. beat: how many strokes since the beginning, so that a long work does not sound the same all the time. */
  G._.soundOf = function (p, beat) {
    var a = p.act, s = a && a.steps && a.steps[a.i], k = s && s[0], type = a ? a.type : '', pose = p.pose || 'stand', l = (a && a.label) || '', g = p.gear || {}, f, age, h, t; beat = beat || 0;
    if (type === 'fight' && pose !== 'walk' && pose !== 'carry') return null;
    if (pose === 'walk' || pose === 'carry') {
      if (G.carOf && (h = G.carOf(p))) return onWheels(h, beat);              // in front of a carriage or a sleigh: js/29-wheels.js
      if (G.rides && (h = G.rides(p))) return h.k === 'donkey' || (h.st === 'led') ? 'horse_walk' : type === 'war' || /run|gallop|hurry/i.test(l) ? 'gallop' : 'horse_trot'; if (g.feet === 'ice_skates' && type === 'skate') return 'skate'; f = g.hand && item(g.hand);
      if (f && (g.hand === 'cart' || /cart|barrow|wagon/.test(f.form || ''))) return 'cart'; if (g.back === 'sledge' && pose === 'carry') return 'sledge'; return 'step_' + ground(p);
    }
    if (pose === 'climb') return 'climb'; if (pose === 'push') return 'grunt'; if (pose === 'work') return working(p, a || { steps: [], i: 0, type: '' }, s, beat); age = G.age ? G.age(p) : 30;
    if (pose === 'sleep') return p.sick ? 'cough' : age >= 18 && G.hash(p.id, 5, 63) < 0.45 ? 'snore' : null;
    if (type === 'baby' || age < 2) { if (pose === 'talk' || pose === 'eat') return 'coo'; return p.need && (p.need.food < 38 || p.need.joy < 20 || p.need.warm < 25) ? 'babycry' : p.need && p.need.joy > 82 && beat % 3 === 0 ? 'babylaugh' : 'coo'; }
    if (pose === 'eat') { if (type === 'drink') return 'drink'; f = a && a.meal && a.meal[0]; return f && /stew|soup|coffee|milk|honey|porridge|tea/.test(f) ? 'sip' : 'eat'; }
    if (pose === 'dance') {
      if (k === 'music') return MUSIC[s[2]] || 'sing'; if (k === 'splash' || type === 'swim') return 'splash'; if (type === 'skate') return 'skate'; if (type === 'wrestle') return 'grunt'; if (type === 'rite') return p.faith ? 'chant' : 'dance'; if (type === 'together') return beat % 4 ? 'dance' : 'sing'; if (type === 'dress') return 'cloth'; if (type === 'play' || (age < 13 && type !== 'feast')) return beat % 2 ? 'stomp' : 'kids';
      if (/^hum/i.test(l)) return 'humming'; if (/sing|song|flute|lyre|drum/i.test(l)) return /flute/i.test(l) ? 'flute' : /lyre/i.test(l) ? 'lyre' : /drum/i.test(l) ? 'drum' : 'sing'; if (/stones/i.test(l)) return 'bite'; if (/wav|cheer/i.test(l)) return 'laugh'; return 'dance';
    }
    if (pose === 'talk') { if (type === 'stars' || k === 'stars') return 'gasp'; if (type === 'teach' || /showing/i.test(l)) return 'teach'; if (type === 'meet') return s && s[2] === 'shout' ? 'shout' : 'speech'; if (type === 'music') return 'sing'; if (type === 'sneak' || /whisper|secret/i.test(l)) return 'whisper'; return voiceOf(p); }
    if (k === 'hold') { if (type === 'watch') return null; return HOLDING[s[2]] || byWords(l); }
    if (pose === 'think') return type === 'swarm' ? 'gasp' : null;
    if (type === 'hide' || type === 'meet' || type === 'stars' || type === 'sneak' || type === 'think') return null; if (p.sick) return 'cough';
    if (type === 'rite') return p.faith ? 'chant' : 'pray'; if (type === 'worship') return 'pray'; if (type === 'grieve') return 'cry'; if (type === 'radio') return 'radio'; if (type === 'cinema') return 'projector'; if (type === 'game') return 'gamepiece'; if (type === 'warm') return 'rubhands'; if (type === 'flowers') return 'sniff'; if (type === 'watching') return 'laugh'; if (type === 'stare') return 'gasp'; if (type === 'drive') return 'car';
    if (type === 'woe') return pose === 'sit' ? 'cry' : 'gasp'; if (type === 'fireside') return age > 40 && knows(townOf(p), 'story_circle') ? 'story' : beat % 2 ? 'humming' : 'sigh'; if (type === 'together') return beat % 3 ? null : /story/i.test(l) ? 'story' : 'sigh'; if (type === 'talk' || type === 'learn' || type === 'teach' || type === 'war') return null;
    if (/^(goal|heed|craft|visit|whisper)$/.test(type)) { h = byWords(l); if (h && !/^(sew|hammer|saw|anvil|knead|wheel|chisel|knap|carve|dig|tinker|grunt|rustle|milk)$/.test(h)) return h; if (/crying|gone|remember|misses/i.test(l)) return 'cry'; }
    if (type === 'market') return 'coins'; if (type === 'shelter' || type === 'nap' || type === 'rest' || type === 'shade') return beat % 2 ? 'yawn' : 'sigh'; return pose === 'sit' ? 'sigh' : 'humming';
  };
  /* Silent, and why. Kinds of acts, poses, steps, things done at the end of a step (do:), and what happens (on:). */
  G._.QUIET = {
    'type:drive': 'the hooves and the wheels are heard, and whoever sits inside looks out of the window', 'on:wheels:bus': 'the hooves and the wheels are heard',
    'type:hide': 'they hold their breath', 'type:fight': 'blows are heard when they land: event clash', 'type:think': 'a thought makes no noise', 'type:stars': 'looking up is quiet, until one of them falls', 'type:look': 'they only look', 'pose:think': 'a thought makes no noise', 'pose:sleep': 'four in ten snore, the others do not', 'step:watch': 'they stand and look, and the others can be heard', 'step:hide': 'they hold their breath', 'step:stars': 'looking up is quiet', 'step:fight': 'blows are heard when they land: clash',
    'type:talk|stand': 'whoever listens is quiet, whoever speaks is not', 'type:talk|sit': 'whoever listens is quiet', 'type:learn|stand': 'they watch, and are quiet', 'type:learn|sit': 'they listen', 'type:teach|sit': 'they listen', 'type:war|stand': 'they catch their breath', 'type:war|sit': 'they catch their breath', 'type:together|sit': 'one tells, the others listen', 'type:rite|stand': 'they listen',
    'type:wild': 'they hold their breath, or they shout, and then it is the event that is heard', 'step:shoot': 'what flies is heard: event shot', 'step:stab': 'blows are heard when they land: event clash', 'step:wild': 'their feet can be heard, and the animal: event wild',          // js/29-wild.js
    'step:war': 'their feet and what they take from the rack can be heard', 'step:way': 'they stop, look around, and go on', 'step:herd': 'they sit still, or the animal itself can be heard', 'step:row': 'they get in, and then it is the oar one hears: js/77-boats-view.js', 'step:ferry': 'the water is louder', 'do:herd': 'the animal itself can be heard: event beast',
    'do:forMending': 'a hand on the pile, and then the hammer is heard', 'do:land': 'somebody kneels down and looks', 'on:pickedbare': 'an empty branch is silent', 'on:usedup': 'nothing is there anymore, and nothing makes no noise', 'on:tending': 'somebody has understood something',
    'step:fire': 'dry wood that snaps, a drill that turns in a board, a flint', 'step:sleep': 'four in ten snore, the others do not', 'step:nap': 'four in ten snore, the others do not', 'step:weather': 'the weather is louder', 'step:hold': 'only what makes a noise in the hand', 'step:attend': 'whoever listens is quiet, whoever speaks is not', 'step:meet': 'their feet can be heard', 'step:stalk': 'their feet can be heard', 'step:go': 'their feet can be heard', 'step:do': 'see do:', 'step:woe': 'the earth is louder'
  };

  /* Things that are done in a moment, at the end of a step: something is set down, a door, a lid, a coin. */
  var HARD = /^(stone|flint|limestone|copper_ore|tin_ore|iron_ore|silver_ore|cinnabar|coal|gold|salt|gem|clay|brick|copper|bronze|iron|steel)$/, WOODY = /^(log|stick|plank|bark|charcoal|wheel)$/;
  function load(a) { var i, s = a.gain && a.gain.id; for (i = 0; !s && i < a.steps.length; i++) if (a.steps[i][0] === 'pick') s = a.steps[i][2]; return HARD.test(s || '') ? 'setdown_stone' : WOODY.test(s || '') || a.type === 'wreck' ? 'setdown' : 'setdown_soft'; }
  function said(p) { return G.hash(p.id, Math.floor(now / 1000), 12) < 0.4 ? 'there' : null; }
  var THING = G._.THING_SOUNDS = {
    drop: function (p, a) { return load(a); }, fetch: 'lid', serve: 'lid', takeSeed: 'lid', takeRemedy: 'lid', enter: function (p, a, s) { var b = buildOf(s[2]); return b && b.k === 'leaf_bed' ? 'rustle' : 'door'; }, leave: 'door', marketed: function (p) { return knows(townOf(p), 'coins') ? 'coins' : 'barter'; },
    dress: 'cloth', healed: 'hug', cared: 'babylaugh', made: said, finish: said, repaired: 'nail', mended: function (p, a) { return /sweep/i.test(a.label) ? null : 'nail'; }, mark: 'hammer', shoot: function (p, a) { var i, t = ''; for (i = 0; i < a.steps.length; i++) if (a.steps[i][0] === 'craft') t = a.steps[i][2]; return t === 'bow' ? 'arrow' : 'throw'; }, planted: 'dig', replanted: 'dig', reaped: 'setdown_soft', graze: 'pluck', driveOff: 'door', fireside: null, fire: function (p, a, s) { return s[2] === 'take' || s[2] === 'load' ? 'lid' : null; }
  };
  /* The last blow at a tree, a fish on the hook, something black that comes up. */
  function taken(p, s) { var n = G.nodeById && G.nodeById(s[1]), z, k = s[2] === 'fish' ? 'bite' : s[2] === 'oil' ? 'oil' : s[2] === 'log' && n && n.cut && G.S.tick - n.cut < 40 ? 'treefall' : null; if (!k || !(z = n ? place(n.x + 0.5, n.y + 0.5) : place(p.x, p.y))) return; if (k === 'treefall') tell(k, { g: z.g, pan: z.pan }); else start(k, { g: z.g * (k === 'oil' ? 0.4 : 1), pan: z.pan, r: z.r, news: k === 'oil', wait: k === 'oil' }); }
  function passed(p, q, a) {                              // what has been finished since the last picture
    var l = [], o = q.a, i, e, s, t, id, z; if (o && o.steps && o !== a) for (i = q.i; i < Math.min(o.i, o.steps.length); i++) l.push([o, o.steps[i]]); if (a && a.steps) for (i = o === a ? q.i : 0; i < a.i; i++) l.push([a, a.steps[i]]);
    for (i = 0; i < l.length && i < 6; i++) { s = l[i][1]; if (s && s[0] === 'pick') { taken(p, s); continue; } if (!s || s[0] !== 'do') continue; t = THING[s[1]]; id = typeof t === 'function' ? t(p, l[i][0], s) : t; if (id && (z = place(p.x, p.y))) start(id, { g: z.g, pan: z.pan, r: z.r, who: p.id, how: ownOf(id, p) }); }
  }

  /* ---- the moment. js/70-view.js shows the pictures of a person by this clock: a foot comes down every 270 milliseconds, a tool lands 340 after it was lifted, a bite every 600, two feet after every jump ---- */
  /* In time with the picture (js/70-view.js: beat, r.leg) as long as an ear can follow. */
  function moment(p, pose, t, r) {
    var K = r && !(G.game && G.game.speed > 3) && G.view && G.view.kit, beat = K && K.beat;
    return pose === 'walk' || pose === 'carry' ? ((G.rides && G.rides(p)) || (G.carOf && G.carOf(p)) ? Math.floor(t / 450) : r && r.leg !== undefined && !(G.game && G.game.speed > 3) ? Math.floor(r.leg / 2) : Math.floor(t / 270)) : pose === 'work' ? Math.floor(beat ? beat(560, 54) + r.off / 560 - 0.607 : (t - 340) / 560) : pose === 'dance' ? Math.floor(t / 380) : pose === 'eat' ? Math.floor((t - 300) / 600) : Math.floor((t + p.id * 977) / 2600);
  }
  var AT_ONCE = { walk: 1, carry: 1, work: 1, dance: 1, eat: 1 };
  /* Talk without words: a syllable every time the mouth opens. A question goes up at the end, a quarrel gets louder, a secret is whispered. */
  function mouthOpen(id, w) { return G.hash(w, id, 4) >= 0.5; }
  function phrase(p, t, n, voice, mood) {
    var w = Math.floor(t / 260), pace = (G.view && G.view.kit && G.view.kit.clock.pace) || 1, i = 0, k, at, z = place(p.x, p.y), base = pitchOf(p), l = [], u, v; if (!z) return 0;
    function one(at) { u = n > 1 ? i / (n - 1) : 1; v = start(voice, { more: true, who: p.id, at: at / 1000 / pace, g: z.g * (mood === 'angry' ? 1 + 0.7 * u : 1) * (0.8 + 0.2 * G.hash(w + i, p.id, 14)), pan: z.pan, r: z.r, rate: base * (mood === 'angry' ? 1.08 + 0.2 * u : 1.07 - 0.15 * u) * (0.95 + 0.1 * G.hash(w + i, p.id, 13)), to: mood === 'ask' && i === n - 1 ? 1.3 : 0.95 }); if (v) l.push(v.h); i++; }
    for (k = 1; i < n && k < 18; k++) { if (!mouthOpen(p.id, w + k) || (pace > 2 && k & 1)) continue; at = (w + k) * 260 - t; one(at); if (i < n && G.hash(w + k, p.id, 11) < 0.55) one(at + 128); }
    if (l.length) live.push({ id: 'say', who: p.id, r: z.r, until: now + at + 300, h: { stop: function (x) { l.forEach(function (h) { h.stop(x); }); } } }); return at || 0;
  }
  function speak(p, q, t) {
    var a = p.act, s = p.say, text = s && s.text, id = G._.soundOf(p, Math.floor(t / 2600)), o, w, key, mood; if (!id) return; if (id.slice(0, 4) !== 'say_' && id !== 'whisper') { slow(p, q, t, id, 1900); return; }
    if (/words with|not letting go|at once|give it back|shout|never/i.test((a && a.label) || '') || (a && a.type === 'tug') || (s && s.icon === 'ui_fist')) mood = 'angry'; if (a && a.talk && /whisper|gossip|guilt/.test(a.talk.topic || '')) id = 'whisper';
    if (text) { key = text + s.until; if (q.said === key) return; q.said = key; phrase(p, t, clamp(Math.round(text.length / 8), 3, 9), id, /!\W*$/.test(text) ? 'angry' : /\?\W*$/.test(text) ? 'ask' : mood); return; }
    o = a && a.with && G.byId(G.S.people, a.with); if (o && o.say && o.say.text) return; w = Math.floor((t + p.id * 613) / 2900); if (q.win === w) return; q.win = w; if (o && ((w & 1) === (p.id > o.id ? 1 : 0))) return; if (G.hash(w, p.id, 9) < (o ? 0.85 : 0.6)) phrase(p, t, 3 + Math.floor(G.hash(w, p.id, 10) * 5), id, G.hash(w, p.id, 15) < 0.25 ? 'ask' : mood);
  }
  /* Whoever sits, stands or sleeps makes a sound only now and then. */
  var NOW = { snore: 1, story: 0.8, chant: 1, radio: 1, projector: 1, babycry: 0.75, coo: 0.4, babylaugh: 0.6, cry: 0.6, gamepiece: 0.7, page: 0.6, pray: 0.8, cough: 0.3, humming: 0.16, sigh: 0.12, yawn: 0.12, rubhands: 0.5, sniff: 0.6, laugh: 0.35, gasp: 0.4, phone: 0.7, teach: 1, speech: 0.9, shout: 0.6, sing: 1, coins: 0.4, flute: 1, drum: 1, lyre: 1 };
  function slow(p, q, t, id, every) { var b = Math.floor((t + p.id * 977) / every), z; if (q.n === b) return; q.n = b; if (G.hash(b, p.id, 7) > (NOW[id] === undefined ? 0.5 : NOW[id]) || !(z = place(p.x, p.y))) return; start(id, { g: z.g * (p.in ? 0.55 : 1), pan: z.pan, r: z.r, who: p.id, how: ownOf(id, p), rate: voiced(id) ? 0.5 + pitchOf(p) * 0.5 : 1 }); }
  function voiced(id) { return SOUNDS[id] && SOUNDS[id].group === 'say'; }
  /* What belongs to this one alone: the chant of their faith, the theme they play, and whether it is the voice of a man. */
  var SUNG = /^(laugh|cry|sigh|yawn|cough|humming|sing|teach|story|pray|grunt|shout|there|speech)$/;
  function ownOf(id, p) {
    var n = p.need || {}; if (id === 'chant') return { seed: (p.faith && p.faith.id) || 1 }; if (SUNG.test(id)) return { w: p.sex === 'f' || (G.age && G.age(p) < 14) ? 1 : 0 };
    return id === 'flute' || id === 'drum' || id === 'lyre' ? { seed: p.id * 9 + (n.joy > 62 ? 0 : n.joy < 34 || (p.grief && p.grief > G.S.tick) ? 2 : 1) * 3 + ((p.skill && p.skill.art) > 45 ? 2 : (p.skill && p.skill.art) > 12 ? 1 : 0) } : null;
  }
  var INSIDE = { snore: 1, cough: 1, babycry: 1, radio: 1, projector: 1, story: 1, sing: 1 }, rankedAt = -1e9;
  /* The eight closest to the middle of the picture are heard, three of a kind, and of whoever is farther off only every second blow and step. With what they set down, take and say it is never more than twelve at once. */
  function choose(all) {
    var l = [], n = {}, i, r, q, id, k; rankedAt = now; for (i = 0; i < all.length; i++) { r = all[i]; q = r.ear || (r.ear = { a: r.p.act, i: r.p.act ? r.p.act.i : 0, pose: '', n: 0, said: '', win: 0, heard: false }); q.z = place(r.p.x, r.p.y); q.was = q.heard; q.heard = false; if (q.z) l.push(r); }
    l.sort(function (a, b) { return (a.ear.z.r - (a.ear.was ? 0.08 : 0)) - (b.ear.z.r - (b.ear.was ? 0.08 : 0)); });
    for (i = 0, k = 0; i < l.length && k < 8; i++) { r = l[i]; id = G._.soundOf(r.p, 0) || 'quiet'; if (r.out === false && !INSIDE[id] && id !== 'step_cave') continue; id = id.replace(/_.*/, ''); if ((n[id] = (n[id] || 0) + 1) > (id === 'quiet' ? 9 : id === 'step' || id === 'say' ? 2 : 3)) continue; r.ear.heard = true; r.ear.half = id === 'step' ? n.step > 1 : k > 3; if (id !== 'quiet') k++; }
  }
  function people(K) {
    var all = K.all || [], life = K.clock.life, i, r, p, a, q, t, b, id, z; if (now - rankedAt > 230 || rankedAt > now) choose(all);
    for (i = 0; i < all.length; i++) {
      r = all[i]; q = r.ear; if (!q) continue; p = r.p; a = p.act; if (q.a !== a || (a && q.i !== a.i)) { if (q.heard && r.out !== false) passed(p, q, a); q.a = a; q.i = a ? a.i : 0; } if (!q.heard) continue;
      t = life + r.off; if (q.pose !== p.pose) { q.pose = p.pose; q.n = moment(p, p.pose, t, r); q.win = 0; continue; } if (p.pose === 'talk') { speak(p, q, t); continue; }
      if (!AT_ONCE[p.pose]) { b = Math.floor((t + p.id * 977) / 2600); if (b !== q.n && (id = G._.soundOf(p, b)) && (r.out !== false || INSIDE[id])) slow(p, q, t, id, 2600); q.n = b; continue; }
      b = moment(p, p.pose, t, r); if (b === q.n) continue; q.n = b; id = G._.soundOf(p, b); if (!id || !(z = place(p.x, p.y))) continue;
      if (q.half && b & 1 && (p.pose === 'walk' || p.pose === 'carry' || p.pose === 'work')) continue;
      start(id, { g: z.g * (a && a.type === 'sneak' ? 0.35 : a && (a.type === 'Running' || a.type === 'war') ? 1.35 : r.stage === 'baby' ? 0.4 : r.stage === 'child' ? 0.75 : 1) * (r.out === false ? 0.5 : 1) * (AT_ONCE[p.pose] && b & 1 && (p.pose === 'walk' || p.pose === 'carry') ? 0.8 : 1), pan: z.pan, r: z.r, who: p.id, how: ownOf(id, p), rate: voiced(id) ? 0.5 + pitchOf(p) * 0.5 : p.pose === 'walk' || p.pose === 'carry' ? (b & 1 ? 0.96 : 1.03) * (r.stage === 'child' ? 1.15 : 1) : 1 });
    }
    travelers();
  }
  /* Whoever is on a journey and passes through the picture: feet, hooves, oars. */
  var roads = new Map();
  function travelers() {
    var K = G.view && G.view.kit, M = K && K.map && K.map(), l = G.S.trips || [], i, t, x, y, z, p, k, b; if (!M || !G.P || !G.P.dx) return;
    for (i = 0; i < l.length; i++) {
      t = l[i]; if (t.st === 'gather' || t.st === 'pack' || t.st === 'stay' || t.camp || typeof t.x !== 'number') continue; x = G.P.dx(G.P.wrap((M.cx || 0) * G.P.CW), t.x); y = t.y - (M.cy || 0) * G.P.CH; z = place(x, y); if (!z) continue;
      p = t.crew && G.byId(G.S.people, t.crew[0]); k = t.sea ? (t.k === 'canoe' ? 'row' : null) : p && G.rides && G.rides(p) ? 'gallop' : 'step_grass'; if (!k || !p) continue; x = G.carsOn ? G.carsOn(t)[0] : null; b = Math.floor((K.clock.life + G.hash(p.id, 5, 12) * 4000) / (k === 'row' ? 1500 : k === 'gallop' || x ? 450 : 270)); if (roads.get(t.id) === b) continue; roads.set(t.id, b); if (x) k = onWheels(x, b); start(k, { g: z.g, pan: z.pan, r: z.r, who: p.id });
    }
    if (roads.size > 60) roads.clear();
  }

  /* ================================================================ 5. what is around them
     The three loudest things near the middle of the picture, as loops, and now and then a bird, an animal, a bell. */
  var VOICE_OF = G._.PLACE_SOUNDS = { campfire: 'fire', windmill: 'mill', wind_turbine: 'turbine', watermill: 'waterwheel', water_wheel: 'waterwheel', forge: 'forge', smelter: 'forge', kiln: 'forge', steam_engine: 'factory', generator: 'factory', oil_well: 'factory', printing_press: 'factory', steam_train: 'station', fountain: 'river', water_channel: 'river', weather_radar: 'turbine' }, RUNS = { forge: 1, smelter: 1, kiln: 1, printing_press: 1 };
  var aroundAt = -1e9, birdAt = 0, beastAt = 0, struck = {}, tripWas = new Map();
  function luck(a, b) { return a + Math.random() * (b - a); }
  function around(K) {
    if (now - aroundAt < 640 && now > aroundAt) return; aroundAt = now; place(0, 0); if (!eye.k) return;
    var M = K.map(), t = G.town && G.town(G.focus), cx = (eye.left + eye.x) / eye.k, cy = (eye.top + eye.y) / eye.k, near = clamp(Math.pow(eye.z / 2, 0.6), 0.2, 1.15), found = {}, x, y, k, n = 0, i, b, d, l, z, e, dark = G.darkness ? G.darkness() : 0, day = G.date ? G.date().t : 100, season = K.season ? K.season() : 0, wet = K.sky ? K.sky.wet : 0, wood = 0, woodX = 0, fresh = 0, freshX = 0, sea = 0, seaX = 0, builds = G.S.builds || [], busy = {}, m = 0;
    function put(id, g, pan) { g *= near; if (!found[id] || found[id].g < g) found[id] = { id: id, g: g, pan: clamp(pan, -0.8, 0.8) }; }
    for (y = -6; y <= 6; y += 2) for (x = -12; x <= 12; x += 2) { i = Math.floor(cx + x); k = Math.floor(cy + y); if (i < 0 || k < 0 || i >= M.w || k >= M.h) continue; n++; d = M.t[k * M.w + i]; if (d === 5 || d === 6) { fresh++; freshX += x; } else if (d === 13) { sea++; seaX += x; } else if (d === 2 || d === 12) { wood++; woodX += x; } }
    if (n) { if (fresh > 2 && season !== 3) put('river', Math.min(1, fresh / 16 + 0.16), freshX / fresh / 14); if (sea > 3) put('sea', Math.min(1.1, sea / 22 + 0.25), seaX / sea / 14); if (wood > 5 && air.wind > 0.12) put('trees', Math.min(1, wood / 40) * (0.25 + air.wind), woodX / wood / 14); }
    if (dark > 0.6 && season === 1 && wet < 0.2) put('crickets', 0.6 + (wood + n / 8) / n * 0.5, 0.2); if (dark > 0.35 && season < 2 && fresh > 4 && wet < 0.6) put('frogs', Math.min(0.9, fresh / 22 + 0.2), freshX / fresh / 12);
    l = K.all || []; for (i = 0; i < l.length; i++) { e = l[i].p; if (e.act && e.act.type === 'market' && e.pose !== 'walk') { m++; b = place(e.x, e.y); } if (e.pose === 'work' && e.act) { k = e.act.at || 0; busy[k] = 1; } } if (m > 2 && b) put('market', Math.min(1, m / 9 + 0.3) * b.g, b.pan);
    for (i = 0; i < builds.length; i++) {
      e = builds[i]; k = VOICE_OF[e.k]; if (!k || (t && e.town !== undefined && e.town !== t.id)) continue; if (e.dim || (e.k === 'campfire' && e.state !== 0)) continue; x = e.x + (e.w || 1) / 2; y = e.y + (e.h || 1) / 2; d = Math.sqrt(Math.pow(x - cx, 2) + Math.pow((y - cy) * 1.4, 2)); if (d > 15) continue;
      if (RUNS[e.k] && !working1(l, x, y)) continue; put(k, (1 - d / 16) * (k === 'fire' ? 0.8 + dark * 0.4 : 0.9), (x - cx) / 12);
    }
    l = K.works || []; m = 0; for (i = 0; i < l.length; i++) { e = l[i]; if (e.trip && e.trip.on) { k = { car: 'car', airplane: 'plane', rocket: 'rocket' }[e.k]; z = place((e.mid + e.trip.x) / K.T, (e.base + e.trip.y) / K.T); if (k && z && e.trip.up < 900) { hold(k, z.g * (k === 'car' ? 0.9 : 0.7), z.pan, k === 'car' ? luck(0.9, 1.15) : 1); struck['on' + k] = now; } if (e.k === 'balloon' && z && Math.random() < 0.12) start('burner', { g: z.g, pan: z.pan, r: z.r }); } if (e.k === 'car') m++; }
    ['car', 'plane', 'rocket'].forEach(function (k) { if (loops[k] && now - (struck['on' + k] || 0) > 700) hold(k, 0, loops[k].pan); }); if (m > 1 && t && eraIn(t) >= 8 && dark < 0.8) put('street', 0.35 + Math.min(0.5, m / 8), 0.1);
    l = Object.keys(found).map(function (k) { return found[k]; }).sort(function (a, b) { return b.g * (loops[b.id] ? 1.25 : 1) - a.g * (loops[a.id] ? 1.25 : 1); }).slice(0, 3); m = {}; l.forEach(function (q) { m[q.id] = 1; hold(q.id, q.g, q.pan); }); for (k in loops) if (!m[k] && !defOf(k).sky && defOf(k).group === 'air') hold(k, 0, loops[k].pan);
    if (t && struck.call !== t.id + call(t) && !jobs.length) { struck.call = t.id + call(t); ask(entry(call(t))); }          // so that the horns are ready when somebody declares a war
    birds(dark, day, season, wet, wood, n); beasts(t, cx, cy, dark, day); bells(t, day, cx, cy);
  }
  function working1(l, x, y) { for (var i = 0; i < l.length; i++) if (l[i].p.pose === 'work' && Math.abs(l[i].p.x - x) < 3 && Math.abs(l[i].p.y - y) < 3) return true; return false; }
  function birds(dark, day, season, wet, wood, n) {
    if (now < birdAt) return; var dawn = day < 70 || day > 455, often = season === 0 ? 1 : season === 1 ? 0.6 : season === 2 ? 0.3 : 0.2; birdAt = now + luck(1500, 6500) / (often * (dawn ? 2 : 1)) * (dark > 0.7 ? 1.6 : 1); if (wet > 0.35 || !n) return;
    if (dark > 0.75) { if (wood > 6 && Math.random() < 0.35) start('owl', { g: luck(0.4, 0.8), pan: luck(-0.8, 0.8) }); return; } if (dark > 0.5) return; start(season > 1 && Math.random() < (season === 3 ? 1 : 0.6) ? 'bird_winter' : 'bird_spring', { g: luck(0.35, 1), pan: luck(-0.85, 0.85) });
  }
  function beasts(t, cx, cy, dark, day) {
    if (now < beastAt) return; beastAt = now + luck(2600, 9000); var l = (t && t.animals) || G.S.animals || [], c = [], i, a, z, k; l = l.concat((G.S.beasts || []).filter(function (b) { return !b.town || !t || b.town === t.id; }));
    for (i = 0; i < l.length; i++) { a = l[i]; if (typeof a.x === 'number' && SOUNDS['beast_' + a.k] && Math.abs(a.x - cx) < 17 && Math.abs(a.y - cy) < 12) c.push(a); } if (!c.length) return; a = c[Math.floor(Math.random() * c.length)]; if (a.k === 'wolf' && dark < 0.5) return; if (dark > 0.7 && a.k !== 'wolf' && a.k !== 'dog' && Math.random() < 0.7) return;
    z = place(a.x, a.y); k = a.k === 'hen' && day > 14 && day < 46 && struck.rooster !== Math.floor(G.S.tick / G.C.DAY) ? 'beast_rooster' : a.k === 'horse' && Math.random() < 0.5 ? 'beast_snort' : 'beast_' + a.k; if (k === 'beast_rooster') struck.rooster = Math.floor(G.S.tick / G.C.DAY); if (z) start(k, { g: z.g * luck(0.6, 1), pan: z.pan, r: z.r, rate: luck(0.95, 1.05) });
  }
  /* Bells and whistles of the day, and now and then the voice of a building or a thing that somebody is using. */
  function bells(t, day, cx, cy) {
    var d = Math.floor(G.S.tick / G.C.DAY), l = G.S.builds || [], i, e, z, era = eraIn(t), k, w, folk = G.view.kit.all || [], c = []; function once(id, a, b, e, g) { if (day < a || day > b || struck[id + a] === d) return; struck[id + a] = d; z = atBuild(e) || { g: 0.25, pan: 0, r: 1 }; start(id, { g: Math.max(0.25, z.g) * g, pan: z.pan, r: z.r, wait: true }); }
    for (i = 0; i < l.length; i++) {
      e = l[i]; if (t && e.town !== undefined && e.town !== t.id) continue; if (e.k === 'school') once('school_bell', 62, 90, e, 0.9); else if (e.k === 'clock_tower') { once('clock_strike', 60, 84, e, 0.9); once('clock_strike', 190, 214, e, 0.9); once('clock_strike', 320, 344, e, 0.9); } else if ((e.k === 'steam_engine' || e.k === 'generator') && era >= 6) { once('steam_whistle', 66, 90, e, 0.7); once('steam_whistle', 306, 330, e, 0.7); } else if (e.k === 'steam_train') once('station_whistle', 120, 150, e, 1);
      if (Math.random() < 0.05 && !VOICE_OF[e.k] && (k = voiceOfThing(e.k)) && !LOOPS(k) && Math.abs(e.x - cx) < 12 && Math.abs(e.y - cy) < 8) c.push(e);
    }
    if (c.length && now - (struck.thing || -1e9) > 5000) { e = c[Math.floor(Math.random() * c.length)]; for (i = 0, w = false; i < folk.length && !w; i++) { k = folk[i].p; w = (k.in === e.id && k.pose !== 'sleep') || (Math.abs(k.x - e.x - e.w / 2) < 2.5 && Math.abs(k.y - e.y - e.h / 2) < 2.5 && k.pose !== 'walk' && k.pose !== 'carry' && k.pose !== 'sleep'); } if (w && (z = atBuild(e))) { struck.thing = now; start(voiceOfThing(e.k), { g: z.g * 0.55, pan: z.pan, r: z.r }); } }
    if (t && t.stock && t.stock.bicycle && now - (struck.bike || 0) > 21000 && Math.random() < 0.05) for (i = 0; i < folk.length; i++) { k = folk[i].p; if (k.pose === 'walk' && ground(k) === 'paved' && (z = place(k.x, k.y))) { struck.bike = now; start('bicycle', { g: z.g * 0.6, pan: z.pan, r: z.r }); break; } }
    if (t && now - (struck.phone || 0) > 24000 && Math.random() < 0.05) for (i = 0; i < folk.length; i++) { k = folk[i].p; if (k.in && k.pose !== 'sleep' && (z = place(k.x, k.y)) && t.stock && (t.stock.telephone || t.stock.radio)) { struck.phone = now; start(t.stock.telephone && Math.random() < 0.5 ? 'telephone' : t.stock.radio ? 'radio' : 'telephone', { g: z.g * 0.4, pan: z.pan, r: z.r }); break; } }
  }
  function LOOPS(id) { return !!(SOUNDS[id] && SOUNDS[id].loop); }
  function atBuild(e) { return place(e.x + (e.w || 1) / 2, e.y + (e.h || 1) / 2); }
  /* Wind and rain, as js/73-weather-view.js asks for them. They stay while the world stands still. */
  var air = { rain: 0, wind: 0 };

  /* ================================================================ what happens
     on:event or on:event:what. A handler looks whom it is about and tells it; what is not here stands in G._.QUIET with the reason. */
  function here(t) { return !!t && (t.id || t) === G.focus; }
  function townBy(id) { return id && G.S ? G.byId(G.S.towns, id.id || id) : null; }
  function ours(tie) { return !!tie && (here(tie.a) || here(tie.b)); }
  function spot(x, y, least) { var z = place(x, y); return z && z.g > (least || 0.3) ? { g: z.g, pan: z.pan } : { g: least || 0.3, pan: z ? z.pan : 0 }; }
  function one(id, p, o) { if (!p || (p.town !== undefined && !here(p.town)) || p.at || flying() || above()) return; tell(id, Object.assign(spot(p.x, p.y, 0.4), { how: ownOf(id, p) }, o)); }          // about one person, in the town in view, and not from up where the map is
  function all(id, t, o) { if (here(t)) tell(id, o); }                                                                              // about a whole town
  function side(t) { var h = townBy(G.focus), o = townBy(t); return h && o && h !== o && G.P ? clamp(G.P.dx((h.cx || 0) * G.P.CW + h.camp.x, (o.cx || 0) * G.P.CW + o.camp.x) / 90, -0.85, 0.85) : 0; }
  function call(t) { var e = eraIn(t); return e >= 7 ? 'siren' : e >= 4 ? 'trumpets' : 'cowhorn'; }
  function pay(t) { return knows(t, 'coins') ? 'coins' : 'barter'; }
  function between(e) { var a = e.a, b = e.b; if (typeof a === 'number') a = G.byId(G.S.people, a); if (typeof b === 'number') b = G.byId(G.S.people, b); return a && here(a.town) && !a.at ? a : b && here(b.town) && !b.at ? b : null; }
  function feuding(e, id, g) { var f = e.feud || {}, t = e.town || f.town; all(id, t, { g: g || 0.9 }); }
  function off(t) { var l = t.legs && t.legs[0], p = l && l.pts, d = p && p.length > 3 && G.P ? G.P.dx(p[0], p[p.length - 2]) : 0; return d < 0 ? -0.9 : 0.9; }
  /* A place on the planet that belongs to no town: loud where the view is, up on the map as far as one can see, and otherwise not at all. */
  function outside(x, y) {
    var far = G.far && G.far.on, w = far ? G.far.eye : G.view && G.view.where ? G.view.where() : null, r; if (!w || !G.P) return { g: 0, pan: 0 }; r = far ? Math.max(24, (typeof innerWidth === 'number' ? innerWidth : 1200) / 2 * w.s) : 26;
    return { g: clamp((far ? 0.85 : 1.15) - G.P.dist(w.x, w.y, x, y) / (r * 1.5), 0, 1), pan: clamp(G.P.dx(w.x, x) / r * 0.8, -0.85, 0.85) };
  }
  /* What is heard of a meeting on the road (js/49-meeting.js): where it is, and less of it in the towns whose people stand there. */
  function afield(id, e, least, o) { var b = e.battle, q = b && G.battleAt(b), z = b && outside(q.x, q.y), l = b ? [b.a, b.b].concat(b.towns) : [], i = l.indexOf(G.focus); if (!z || !id) return; if (z.g > 0.08) tell(id, Object.assign({ g: z.g, pan: z.pan }, o)); else if (least && i >= 0) tell(id, Object.assign({ g: least, pan: clamp(z.pan, -0.85, 0.85) }, o)); }
  var NEWS = G._.EVENT_SOUNDS = {
    'field:news': function (e) { all('alarmbell', e.town, { g: 0.7 }); }, 'field:wall': function (e) { all('door', e.town, { g: 0.8 }); }, 'field:out': function (e) { all(call(townBy(e.town)), e.town, { g: 0.8 }); }, 'field:left': function (e) { all('march', e.town, { g: 0.8 }); }, 'field:talk': function (e) { all('envoy', e.town); }, 'field:scout': function (e) { all('gallop', e.town); },
    'field:met': function (e) { afield(call(townBy(e.battle && e.battle.by)), e, 0.4); }, 'field:blows': function (e) { afield('shout', e); }, 'field:round': function (e) { afield(e.battle && e.battle.round & 1 ? 'shout' : 'clash', e); },
    'field:over': function (e) { var b = e.battle, w = b && (b.won === 'a' ? b.a : b.won === 'd' ? b.by : null); if (b && b.how !== 'peace') afield(!b.round ? 'settled' : w && here(w) ? 'cheer' : 'lowdrum', e, 0.6); }, 'field:home': function (e) { if (e.joins) all('cheer', e.town, { g: 0.7 }); },
    'war:begins': function (e) { var t = townBy(e.by) || townBy(e.tie && e.tie.a), o = e.tie && t && townBy(e.tie.a === t.id ? e.tie.b : e.tie.a), near = ours(e.tie) || (here(t)); tell(call(t), { g: near ? 1 : 0.5, pan: near && here(t) ? 0 : side(t) * 0.7, then: function (at) { if (!flying()) tell('answer', { at: at + 4.2, g: near ? 0.9 : 0.5, pan: here(o) ? side(t) : side(o) || 0.6 }); } }); },
    'war:march': function (e) { all('march', e.trip && e.trip.home); }, 'war:seen': function (e) { all('alarmbell', e.trip && e.trip.to); struck.bell = now; }, 'war:fight': function (e) { if (now - (struck.bell || -1e9) > 14000) all('alarmbell', e.trip && e.trip.to); else all('shout', e.trip && e.trip.to); },
    'war:friends': function (e) { tell('friends', { g: ours(e.tie) || here(e.by) ? 1 : 0.4, pan: side(e.by) }); }, 'war:fought': function (e) { var t = e.trip; if (!t || !(here(t.to) || here(t.home))) return; tell(e.won && here(e.won) ? 'cheer' : 'lowdrum', { g: 0.7 }); },
    'war:peace': function (e) { if (e.how === 'free') return; var w = e.how === 'beaten' && e.won && G.realmOf ? G.realmOf(townBy(e.won)) : null; tell(e.how === 'beaten' ? 'lowdrum' : 'peace', { g: ours(e.tie) ? 1 : 0.5 }); if (w && !flying()) tell('anthem', { how: { seed: w.id }, at: 2.4, g: ours(e.tie) ? 1 : 0.5 }); }, 'war:free': function (e) { tell('free', { g: ours(e.tie) || here(e.town) ? 1 : 0.5 }); },
    /* js/29-wild.js: what growls, and what is thrown at it. The voices are borrowed from others for now. */
    wild: function (e) { var z, k; if (!here(e.town) || flying() || e.x === undefined || !(z = place(e.x, e.y))) return; k = e.what === 'bees' ? 'swarm' : /^(growl|charge|bite)$/.test(e.what) ? { wolf: 'beast_wolf', boar: 'beast_boar', goat: 'beast_goat', sheep: 'beast_sheep', cow: 'beast_cow', horse: 'beast_horse', donkey: 'beast_donkey', bear: 'beast_boar', cougar: 'beast_wolf', deer: 'beast_snort' }[e.k] : null; if (k) start(k, { g: z.g, pan: z.pan, news: true, more: true }); },
    shot: function (e) { var z; if (!here(e.town) || flying() || !(z = place(e.x0, e.y0))) return; start(e.k === 'musket' ? 'shot' : e.k === 'bow' ? 'arrow' : 'throw', { g: z.g, pan: z.pan, news: true, more: true }); },
    clash: function (e) {
      if (!here(e.town) || flying()) return; var z = place(e.x, e.y), t = townBy(e.town), k; if (!z) { if (e.gun) z = { g: 0.3, pan: 0 }; else return; } k = e.gun ? 'boom' : e.shot ? 'shot' : e.fist ? 'thud' : e.far ? 'arrow' : eraIn(t) >= 4 ? 'clash' : 'whack'; start(k, { g: z.g, pan: z.pan, news: true, more: true }); if (k !== 'boom' && Math.random() < 0.14) start('shout', { g: z.g * 0.8, pan: z.pan, news: true });
    },
    'voyage:leave': function (e) { var t = e.ship, s = t && off(t); if (!t || !here(t.home)) return; if (t.k === 'airplane') return; if (t.sea) tell(t.k === 'ship' && eraIn(townBy(t.home)) >= 6 ? 'shiphorn' : 'shipbell', { pan: s * 0.4 }); else if (t.why === 'trade') tell('horses_off', { pan: [0, s] }); else if (t.why === 'envoy') tell('envoy', { pan: [0, s] }); else if (t.why === 'settle' || t.why === 'move') tell('cheer', { g: 0.5 }); },
    'voyage:home': function (e) { var t = e.ship, s = t && (t.face < 0 ? 0.9 : -0.9); if (!t || !here(t.home)) return; if (t.why === 'trade' && !t.sea) tell('horses_in', { pan: [s, 0] }); else if (t.why === 'explore') tell('whistle', { g: 0.9, pan: s * 0.5 }); else if (t.sea) tell('shipbell', { g: 0.7, pan: s * 0.4 }); },
    peace: function (e) { if (ours(e.tie)) tell('settled', { g: 0.9 }); }, row: function (e) { if (ours(e.tie)) tell('discord'); }, pact: function (e) { tell('treaty', { g: ours(e.tie) || (e.league && e.league.towns.indexOf(G.focus) >= 0) ? 1 : 0.4 }); },
    law: function (e) { all(e.gone ? 'law_gone' : 'law', e.town); }, rule: function (e) { all(e.how === 'vote' ? 'cheer' : 'fanfare', e.town); },
    'realm:born': function (e) { tell('anthem', { how: { seed: e.realm.id }, g: e.realm.towns && e.realm.towns.indexOf(G.focus) >= 0 ? 1 : 0.55 }); }, 'realm:joined': function (e) { if (e.realm.towns && e.realm.towns.indexOf(G.focus) >= 0) tell('anthem', { how: { seed: e.realm.id } }); }, 'realm:left': function (e) { if (here(e.town) || (e.realm.towns && e.realm.towns.indexOf(G.focus) >= 0)) tell('tear'); }, 'realm:ended': function (e) { tell('anthem_end', { how: { seed: e.realm.id }, g: here(e.town) ? 1 : 0.6 }); },
    'bloc:born': function (e) { tell('alliance', { g: e.bloc.towns && e.bloc.towns.indexOf(G.focus) >= 0 ? 1 : 0.5 }); }, 'bloc:ended': function (e) { if (e.bloc.towns && e.bloc.towns.indexOf(G.focus) >= 0) tell('tear'); }, 'side:new': function (e) { all('group', e.town, { how: { seed: e.side.id } }); }, 'side:spread': function (e) { all('group', e.town, { how: { seed: e.side.id }, g: 0.6 }); },
    faith: function (e) { var t = e.faith && (e.faith.town || e.faith.home); if (t === undefined || here(t)) tell('chant', { how: { seed: e.faith.id } }); }, 'idol:made': function (e) { all('gong', e.town); }, 'idol:greater': function (e) { all('gong', e.town); }, 'idol:raised': function (e) { all('gong', e.town); }, 'idol:back': function (e) { all('gong', e.town); }, 'idol:toppled': function (e) { all('topple', e.town); }, 'idol:taken': function (e) { all('theft', e.town); },
    'goal:reached': function (e) { one('goal', e.p); }, 'moral:case': function (e) { one(/steal|theft|took|thief|heist/.test((e.case && e.case.k) || '') ? 'caught' : 'murmur', e.p); }, 'moral:verdict': function (e) { one('verdict', e.p); },
    'grudge:begins': function (e) { one('quarrel', between(e)); }, 'grudge:blows': function (e) { one('shout', between(e)); }, 'grudge:over': function (e) { one('settled', between(e)); }, 'feud:begins': function (e) { feuding(e, 'quarrel'); }, 'feud:arms': function (e) { feuding(e, 'rack'); }, 'feud:blows': function (e) { feuding(e, 'shout'); }, 'feud:over': function (e) { feuding(e, 'settled'); },
    'cause:begins': function (e) { var c = e.cause || {}; one('speech', G.byId(G.S.people, c.by || c.p || 0)); }, 'cause:won': function (e) { all('cheer', (e.cause || {}).town, { g: 0.8 }); }, 'cause:lost': function (e) { all('sigh', (e.cause || {}).town, { g: 1 }); },
    'deal:agreed': function (e) { var d = e.deal || {}, p = G.byId(G.S.people, d.by) || G.byId(G.S.people, d.who); one('shake', p); one(pay(p && townBy(p.town)), p, { at: 0.2 }); }, 'deal:paid': function (e) { var d = e.deal || {}, p = G.byId(G.S.people, d.by) || G.byId(G.S.people, d.who); one(pay(p && townBy(p.town)), p); }, 'deal:no': dealGone, 'deal:off': dealGone, 'deal:broken': dealGone, 'deal:late': dealGone, 'deal:lost': dealGone, 'deal:first': function (e) { one('learn', e.p || G.byId(G.S.people, (e.deal || {}).by)); }, 'deal:master': function (e) { one('learn', e.p); }, 'deal:won': function (e) { one('learn', e.p); }, 'deal:job': function (e) { one('rack', e.p); },
    'gear:took': function (e) { tool(e); }, 'gear:put': function (e) { tool(e); }, 'gear:stole': function (e) { one('theft', e.p); },
    dream: function (e) { var p = e.p, d = p && p.dream, k, w; if (!d) return; k = d.st === 'now' || d.st === 'done' ? 'day' : d.st ? '' : d.state === 'dreaming' ? 'night' : ''; if (!k) return; w = p.id + '|' + d.sent + k; if (struck.dream === w) return; struck.dream = w; if (k === 'night') one('dream', p); else { one('dream_day', p); if (d.causeK === 'war' || (d.hint && /^(war|attack|raid)$/.test(d.hint.k))) one('horn_dream', p, { at: 1.4 }); } },
    idea: function (e) { one('idea', e.p); }, birth: function (e) { one('birth', e.p); }, love: function (e) { one('love', e.a); }, death: function (e) { var p = e.p; if (p && here(p.town) && !flying()) tell('farewell'); }, arrive: function (e) { one('arrive', e.p); }, learn: function (e) { all('learn', e.town, { g: 0.8 }); }, lost: function (e) { if (e.id) all('lost', e.town); else if (e.what === 'found') one('laugh', e.p); }, era: function () { tell('era'); },
    'new': function (e) { tell('new', { g: (here(e.town) || !e.town ? 1 : 0.45) * (e.again ? 0.6 : 1) }); thingHeard(e); }, made: function (e) { var it = item(e.id), p = e.by; if (it && it.w && p && here(p.town)) one('finished', p); }, work: function (e) { var w = e.work || {}; if (/^(done|stands|finished|built)$/.test(e.what || '')) all('cheer', w.town, { g: 0.9 }); },
    treefall: function (e) { if (here(e.town) && e.node) { var z = place(e.node.x + 0.5, e.node.y + 0.5); if (z && !flying()) tell('treefall', { g: z.g, pan: z.pan }); } }, swarm: function (e) { var w = e.swarm || {}, z = here(e.town) && place(w.x || 0, w.y || 0); if (z) tell('swarm', { g: z.g, pan: z.pan }); },
    fx: function (e) { var z, k = e.type === 'heart' ? (Math.random() < 0.6 ? 'kiss' : 'hug') : e.type === 'tear' ? 'cry' : e.type === 'shoot' ? 'find' : null; if (!k || !daily || game().speed !== 1 || above() || !(z = place(e.x, e.y))) return; start(k, { g: z.g * (k === 'find' ? 0.25 : 1), pan: z.pan, r: z.r, news: k === 'find' }); },
    town: function () { tell('town', { g: 0.9 }); }, discover: function () { tell('whistle', { g: 0.8 }); }, 'pass:first': function () { tell('whistle', { g: 0.7 }); }, 'pass:dug': function () { tell('breakthrough', { g: 0.8 }); }, 'pass:open': function () { tell('breakthrough', { g: 0.7 }); }, 'pass:free': function () { tell('breakthrough', { g: 0.7 }); }, 'pass:shut': function () { tell('stones_fall', { g: 0.8 }); }, 'under:up': function (e) { tell('breakthrough', { g: 0.7 }); },
    'mine:opened': function (e) { all('stones_fall', e.town); }, 'mine:seen': function (e) { all(e.item === 'oil' ? 'oil' : 'find', e.town, { g: 0.7 }); }, 'mine:find': function (e) { all('find', e.town); }, 'mine:water': function (e) { all('gush', e.town); }, 'mine:fall': function (e) { all('cavein', e.town); }, 'mine:stuck': function (e) { all('cavein', e.town); }, 'mine:dead': function (e) { all('lowdrum', e.town, { g: 0.6 }); }, 'mine:free': function (e) { all('cheer', e.town); }, 'mine:gear': function (e) { all('pump', e.town); }, 'mine:shut': function (e) { all('stones_fall', e.town); }, 'mine:air': function (e) { all('cough', e.town); },
    'scarce:gone': function (e) { all('empty', e.town); }, 'scarce:empty': function (e) { all('empty', e.town); }, 'scarce:sold': function (e) { all('coins', e.town); }, 'scarce:trades': function (e) { all(pay(townBy(e.town)), e.town); }, 'scarce:right': function (e) { all('treaty', e.town, { g: 0.8 }); }, 'scarce:renewed': function (e) { all('treaty', e.town, { g: 0.6 }); }, 'scarce:broken': function (e) { all('tear', e.town); }, 'scarce:over': function (e) { all('tear', e.town, { g: 0.6 }); }, 'scarce:refused': function (e) { all('discord', e.town, { g: 0.8 }); }, 'scarce:night': function (e) { all('theft', e.town); all('theft', e.from); }, 'scarce:melts': function (e) { all('bellows', e.town); },
    'treaty:signed': function (e) { var t = e.treaty; if (t.by === 'old') return; tell('treaty', { g: deals(t) ? 1 : 0.35 }); }, 'treaty:renewed': function (e) { if (deals(e.treaty)) tell('treaty', { g: 0.6 }); }, 'treaty:broken': function (e) { tell('tear', { g: deals(e.treaty) ? 1 : 0.35 }); },
    'post:there': function (e) { all('horses_in', (e.post || {}).at, { g: 0.7 }); }, 'post:home': function (e) { all('horses_in', (e.post || {}).from, { g: 0.6 }); }, 'post:caught': function (e) { all('caught', (e.post || {}).at); }, 'post:captive': function (e) { all('door', e.town && e.town.id); },
    press: function (e) { if (ours(e.tie)) tell('discord', { g: 0.7 }); }, 'press:over': function (e) { if (ours(e.tie)) tell('settled', { g: 0.7 }); }, 'press:word': function (e) { if (ours(e.tie)) tell('lowdrum', { g: 0.8 }); },
    'border:claimed': function (e) { if (ours(e.tie)) tell('discord', { g: 0.8 }); }, 'border:agreed': function (e) { if (ours(e.tie)) tell('settled', { g: 0.8 }); },
    'house:charter': function (e) { country(e, 'anthem'); }, 'house:chamber': function (e) { country(e, 'fanfare'); }, 'house:heads': function (e) { country(e, 'fanfare'); }, 'house:election': function (e) { country(e, 'cheer'); }, 'house:closed': function (e) { country(e, 'tear'); }, 'house:open': function (e) { country(e, 'cheer'); }, 'house:vote': function (e) { country(e, 'murmur', 0.6); },
    'paper:begins': function (e) { all('print', (e.paper || {}).town); }, 'paper:banned': function (e) { all('tear', (e.paper || {}).town); }, 'paper:free': function (e) { all('cheer', (e.paper || {}).town); }, 'gate:let': function (e) { all('door', e.town && e.town.id); }, 'gate:away': function (e) { all('sigh', e.town && e.town.id); },
    'parting:begins': function (e) { var q = e.parting || {}; one('speech', G.byId(G.S.people, q.by || 0)); }, townover: function (e) { tell('farewell', { g: 0.5 }); },
    'heaven:begins': function (e) { if (!e.quiet) tell('wonder'); }, sign: function (e) { if (here(e.town)) tell('wonder', { g: 0.6 }); },
    'race:call': function (e) { all('shout', e.town); }, 'race:starts': function (e) { all('cheer', e.town, { g: 0.6 }); all('horses_off', e.town, { g: 0.7 }); }, 'race:won': function (e) { all('cheer', e.town); }, 'wheels:coach': function (e) { all('horses_off', e.town, { g: 0.8 }); }, 'wheels:mail': function (e) { all('horses_in', e.town, { g: 0.9 }); }, wheels: function (e) { if (e.what === 'parade') all('cheer', e.town, { g: 0.7 }); },
    'beast:tamed': function (e) { herd(e, 1); }, 'beast:born': function (e) { herd(e, 0.8); }, 'beast:sold': function (e) { all('coins', e.town); }, 'beast:stolen': function (e) { all('theft', e.town); }, 'beast:shorn': function (e) { one('shear', e.p); }, 'beast:ridden': function (e) { one('gallop', e.p); }, 'beast:died': function (e) { herd(e, 0.4); }
  };
  /* Is the town in view one of those who signed, or does it belong to one of them? */
  function deals(t) { var h = townBy(G.focus), r = h && G.realmOf ? G.realmOf(h) : null; return !!t && [t.a, t.b].some(function (s) { return s && (s.k === 'realm' ? !!r && r.id === s.id : s.id === G.focus); }); }
  function country(e, id, g) { var r = e.realm; if (r && r.towns && r.towns.indexOf(G.focus) >= 0) tell(id, { g: g || 0.9, how: id === 'anthem' ? { seed: r.id } : null }); }
  function dealGone(e) { var d = e.deal || {}; one('coinfall', e.p || G.byId(G.S.people, d.by) || G.byId(G.S.people, d.who)); }
  function tool(e) { var p = e.p, z; if (!p || p.at || !here(p.town) || now - (struck.rack || -1e9) < 900) return; z = place(p.x, p.y); if (z && start('rack', { g: z.g, pan: z.pan, r: z.r, who: p.id })) struck.rack = now; }
  function herd(e, g) { var b = e.b, k = b && 'beast_' + b.k; if (k && SOUNDS[k] && here(e.town || b.town)) tell(k, Object.assign(spot(b.x, b.y, 0.4), { g: g })); }
  /* The voice of a thing: its own, that of its form, or that of what it is made of. */
  var KIND = { wood: /^(log|stick|plank|bark|wheel|charcoal)$/, stone: /^(stone|flint|limestone|gem|salt|coal|concrete|shell|bone)$/, clay: /^(clay|brick|sand)$/, metal: /^(copper|bronze|iron|steel|gold|nails|wire|gears|tin_ore|copper_ore|iron_ore|silver_ore|engine|battery|transistor|microchip)$/, glass: /^(glass|lens)$/, paper: /^(paper|ink|writing)$/, cloth: /^(cloth|yarn|wool|leather|hide|fiber|cotton|feather|cord|flax)$/, plant: /^(leaf|reed|herb|flower|resin|wax)$/ };
  function matterOf(it) { var l = it.mat ? [it.mat] : Object.keys(it.uses || {}).map(function (k) { return k.split('|')[0]; }), best = null, k, i, order = ['metal', 'glass', 'stone', 'clay', 'paper', 'wood', 'cloth', 'plant']; if (it.kind === 'food') return 'food'; for (k = 0; k < order.length && !best; k++) for (i = 0; i < l.length; i++) if (KIND[order[k]].test(l[i])) { best = order[k]; break; } return best || 'wood'; }
  function voiceOfThing(id) { var it = item(id); return (G._.SOUNDOF && G._.SOUNDOF[id]) || (it && it.form && G._.FORM_SOUNDS && G._.FORM_SOUNDS[it.form]) || (it && G._.MATTER_SOUNDS ? G._.MATTER_SOUNDS[matterOf(it)] : null); }
  G._.soundOfThing = voiceOfThing;
  /* After the little fanfare: this is what it sounds like. Something quiet is brought up, so that one can hear it. */
  function thingHeard(e) {
    var id = voiceOfThing(e.id), d = id && defOf(id), g; if (!d || flying()) return; g = Math.pow(10, clamp(-22 - (LEVEL[d.group] || -26) - (d.db || 0), -12, 18) / 20) * (here(e.town) || !e.town ? 1 : 0.45);
    start(id, { at: 1.75, g: g, news: true, more: true, wait: true, soft: d.loop ? 2.2 : 0, how: d.own ? { seed: 4 + 9 * ((e.by && e.by.id) || 1) } : null });
  }
  var ON = {}; Object.keys(NEWS).forEach(function (k) { var i = k.indexOf(':'), n = i < 0 ? k : k.slice(0, i); if (ON[n]) return; ON[n] = 1; G.on(n, function (e) { var f = NEWS[n + ':' + (e && e.what)] || NEWS[n]; if (!f || !io || !on) return; if (!G.S || (game().state && game().state !== 'playing')) return; try { f(e || {}); } catch (x) { stats.wrong = (stats.wrong || 0) + 1; stats.why = String(x && x.message) + ' ' + n; } }); });
  /* Why nothing is heard when these happen. */
  Object.assign(G._.QUIET, {
    'on:field:seen': 'whoever has seen them keeps quiet', 'on:field:wait': 'they stand still', 'on:field:words': 'their talk is too far away', 'on:field:night': 'two small fires', 'on:field:told': 'a dream',
    'on:war:home': 'their feet and their families can be heard', 'on:fault': 'nobody in the world hears it: js/05-faults.js', 'on:treaty:talks': 'their talk is heard', 'on:treaty:over': 'it simply runs out', 'on:post:sees': 'somebody looks through a window', 'on:post:stays': 'somebody simply stays', 'on:post:held': 'the horns say it', 'on:press:bluff': 'nothing happens, and that is the point', 'on:border:open': 'nobody says anything', 'on:border:moved': 'stones, by night', 'on:border:land': 'the treaty is heard', 'on:paper:writes': 'a page is turned somewhere', 'on:gate:flee': 'the horns were heard', 'on:parting:ends': 'they stay after all', 'on:parting:leaves': 'their cart is heard: event voyage', 'on:parting:joins': 'their cart is heard', 'on:patched': 'not of this world', 'on:war:no': 'it did not happen', 'on:war:switch': 'a switch in the menu', 'on:war:muster': 'one hears them take what hangs on the rack', 'on:scarce:war': 'the horns say it', 'on:scarce:counted': 'somebody counts', 'on:scarce:saves': 'the law is heard', 'on:scarce:digs': 'the pick is heard', 'on:scarce:seeks': 'they are on their way', 'on:scarce:asks': 'their talk is heard', 'on:scarce:bloc': 'the alliance is heard', 'on:scarce:dug': 'the pick was heard', 'on:scarce:paid': 'the cart is heard', 'on:scarce:peace': 'the bells say it',
    'on:goal:new': 'a wish makes no noise', 'on:goal:changed': 'a wish makes no noise', 'on:moral:outlook': 'a thought makes no noise', 'on:side:end': 'they simply stop meeting', 'on:cause:gone': 'nobody talks about it anymore', 'on:deal:made': 'the last blow was heard, and the thing being set down', 'on:deal:asked': 'their talk is heard', 'on:deal:learns': 'their talk is heard', 'on:deal:called': 'the envoy is heard', 'on:voyage:land': 'far away', 'on:mine:deeper': 'the pick is heard',
    'on:under': 'under the ground, and secret', 'on:heaven:ends': 'the sky is quiet again', 'on:woe': 'js/74-disaster-view.js brings its own', 'on:crash': 'js/74-disaster-view.js brings its own', 'on:scar': 'the ground lies still', 'on:flash': 'the thunder comes by itself', 'on:sky': 'wind and rain are heard by themselves', 'on:season': 'the birds say it', 'on:drained': 'an empty rock is silent', 'on:dug': 'the pick is heard', 'on:ground': 'the picture is painted again', 'on:trod': 'the feet are heard',
    'on:ask': 'a question for Claude', 'on:claude': 'not of this world', 'on:elsewhere': 'not of this world', 'on:found': 'not of this world', 'on:saved': 'not of this world', 'on:game': 'not of this world', 'on:loaded': 'not of this world', 'on:focus': 'the view goes somewhere else', 'on:far': 'the view goes somewhere else', 'on:pick': 'a click', 'on:trip': 'the end of a run to another year', 'on:day': 'the birds say it', 'on:log': 'a line in the chronicle', 'on:thought': 'a line in the chronicle', 'on:line': 'a line nobody can see', 'on:discover': '', 'on:beast:bred': 'nobody looks', 'on:beast:gone': 'it is simply not there',
    'do:enjoyed': 'what they enjoyed was heard', 'do:spare': 'what they did was heard', 'do:idol': 'the hammer and the gong are heard', 'do:gear': 'the rack is heard: event gear', 'do:talked': 'the talk was heard', 'do:work': 'the work was heard', 'do:greet': 'the talk is heard', 'do:invite': 'the talk is heard', 'do:whisper': 'what they did was heard', 'do:trade': 'the deal is heard: event deal', 'do:bees': 'the bees are heard', 'do:thing': 'what they did was heard', 'do:heed': 'what they did was heard', 'do:inspired': 'the idea is heard: event idea', 'do:goal': 'what they did was heard', 'do:watered': 'the water was heard', 'do:together': 'the song was heard', 'do:tended': 'the work was heard', 'do:stargazed': 'looking up is quiet', 'do:sown': 'the seeds were heard', 'do:feasted': 'the feast was heard', 'do:explored': 'their feet are heard', 'do:drank': 'the gulps were heard', 'do:depart': 'the journey is heard: event voyage', 'do:ate': 'the bites were heard', 'do:atRite': 'the chant is heard', 'do:atMeet': 'the speech is heard', 'do:fireside': 'the fire is heard'
  }); delete G._.QUIET['on:discover'];

  /* ================================================================ every picture, and the ways in */
  function flush() { var l = pending, i; if (!l.length) return; pump(2.6); pending = []; for (i = 0; i < l.length; i++) if (l[i].until > now) { if (l[i].o.tell) tell(l[i].id, l[i].o); else start(l[i].id, l[i].o); } }
  /* Traders who reach this town: nobody says so aloud, but one can hear them. */
  function arrivals() { var l = G.S.trips || [], i, t, w; for (i = 0; i < l.length; i++) { t = l[i]; w = tripWas.get(t.id); if (w !== t.st) { tripWas.set(t.id, t.st); if (w === 'out' && t.st === 'stay' && t.to === G.focus && t.why === 'trade') { if (t.sea || t.ship) tell('shipbell', { g: 0.8 }); else tell('horses_in', { pan: [t.face < 0 ? 0.9 : -0.9, 0] }); } else if (w === 'out' && t.st === 'stay' && t.to === G.focus && t.why === 'envoy') tell('envoy', { pan: [t.face < 0 ? 0.9 : -0.9, 0] }); } } if (tripWas.size > 200) tripWas.clear(); }
  function hear(time) {
    var g = game(), K = G.view && G.view.kit, t0 = performance.now(), run, d; now = time === undefined ? t0 : time; if (!io) return; run = on && g.speed > 0 && (!g.state || g.state === 'playing');
    if (io.open) io.open(run ? 1 : 0, on ? 1 : 0); if (!on || !G.S) return; if (G.S !== S0) { S0 = G.S; bigUntil = 0; bigs = []; heat = 0; tripWas.clear(); roads.clear(); live = []; pending = []; }
    if (above() || flying()) for (d in loops) if (defOf(d).sky) hold(d, 0, 0);
    if (!run) { hushLoops(); return; } flush(); if (G.S.trips && G.S.trips.length) arrivals(); if (!K || flying() || above() || !daily) { hushLoops(); } else { if (g.speed === 1 && G.S.towns) people(K); around(K); }
    d = performance.now() - t0; stats.last[stats.pictures++ % 600] = d; stats.ms += d; if (d > stats.slow) stats.slow = d; if (jobs.length || work) rest();
  }
  var old = G.sound || (G.sound = {}), oldPlay = old.play, oldNear = old.near, oldThunder = old.thunder;
  function theirs(id) { var d = defOf(id), e; if (!d) return true; if (!d.foreign) return false; e = entry(id); if (e.files.length) return false; if (io) ask(e); return true; }          // it belongs to another file, and there is no recording of it (yet)
  G.sound.play = function (id, o) { if (theirs(id)) { if (oldPlay) oldPlay.call(old, id); return; } tell(id, Object.assign({ wait: false }, o)); };
  G.sound.near = function (id, x, y, o) { var z; if (theirs(id)) { if (oldNear) oldNear.call(old, id, x, y); return; } if (game().speed > 3 || above() || !(z = place(x, y))) return; start(id, Object.assign({ g: z.g, pan: z.pan, r: z.r, news: id === 'thud' || !!defOf(id).foreign, more: true }, o)); };
  G.sound.air = function (rain, wind) { var q = on && !above() && !flying() && (!game().state || game().state === 'playing' || game().state === 'title') ? 1 : 0; air.rain = rain; air.wind = wind; if (!io) return; hold('rain', Math.min(1.3, rain * 1.6) * q, 0); hold('wind', Math.min(1.3, wind * 1.5) * q, 0); };
  G.sound.thunder = function (s, l) { if (!io || !on || above() || flying() || !game().speed) return; if (l > 0.8) tell('thunder_near', { at: s, g: Math.min(1, l) }); else start('thunder', { at: s, g: clamp(l * 1.6, 0.3, 1), news: true, pan: luck(-0.5, 0.5), wait: true }); };
  Object.defineProperty(G.sound, 'loud', { get: function () { return loud; }, configurable: true }); Object.defineProperty(G.sound, 'everyday', { get: function () { return daily; }, configurable: true });
  G.sound.setLoud = function (v) { loud = clamp(+v || 0, 0, 1); store('garden-of-two-loud', String(Math.round(loud * 100) / 100)); if (io && io.volume) io.volume(loud); };
  G.sound.setEveryday = function (v) { daily = !!v; store('garden-of-two-everyday', daily ? 'on' : 'off'); if (!daily) { live.forEach(function (l) { l.h.stop(0.2); }); live = []; hushLoops(); } };
  /* Real recordings where there are any, or everything calculated, as on an old machine: whoever plays decides. */
  G.sound.real = function () { return real; };
  G.sound.hasReal = function () { return !!G._.RECORDED && reachable(); };
  G.sound.setReal = function (v) { var k; real = !!v; store('garden-of-two-real', real ? 'on' : 'off'); for (k in loops) { loops[k].h.stop(0.4); delete loops[k]; } bank = {}; jobs = []; work = null; stats.bytes = 0; gaveUp = 0; };
  /* Whether a recording lies ready; if not, it is sent for. */
  G.sound.ready = function (id) { var e; if (!io || !recorded(id)) return false; e = entry(id); if (e.files.length) return true; if (!e.loading) ask(e, true); return false; };
  G.sound.wire = function (ctx, out) { on = true; loops = {}; live = []; io = speakers(ctx, out); ['step_grass', 'step_earth', 'say_m1', 'say_f1', 'new', 'idea', 'fire', 'horses_in', 'birth', 'farewell'].concat(recorded('chop') ? G.sound.early || [] : []).forEach(function (id) { ask(entry(id)); }); rest(); };          // the common ones first
  G.sound.unwire = function () { on = false; io = null; loops = {}; live = []; pending = []; bank = {}; jobs = []; work = null; stats.bytes = 0; };
  G.sound.use = function (other) { io = other; on = true; loops = {}; live = []; bigs = []; last = {}; bigUntil = 0; };          // a test listens here instead of loudspeakers
  G.sound.hear = hear; G.sound.start = start; G.sound.tell = tell; G.sound.place = place; G.sound.loops = function () { return loops; }; G.sound.live = function () { return live; };
  if (G.view && G.view.draw) { var draw = G.view.draw; G.view.draw = function (alpha, time) { draw.apply(this, arguments); hear(time); }; }
  if (typeof window !== 'undefined' && window.addEventListener) ['pointerup', 'touchend', 'click', 'keydown'].forEach(function (e) { window.addEventListener(e, function () { if (io && io.ctx && io.ctx.state === 'suspended' && !document.hidden) io.ctx.resume(); }, { capture: true, passive: true }); });          // a touch screen lets sound begin only when the finger lifts
  if (typeof document !== 'undefined' && document.addEventListener) document.addEventListener('visibilitychange', function () { if (!io || !io.ctx) return; try { if (document.hidden) io.ctx.suspend(); else io.ctx.resume(); } catch (e) { } });

})();
