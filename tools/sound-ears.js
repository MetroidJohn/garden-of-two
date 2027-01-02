/* What an ear would notice about a sound, in numbers, for tools/sound-sheet.js and tests/sounds-test.js: nobody who builds these sounds can hear them.
     ears.load()        G with the synth and all sounds, without a page
     ears.look(buf)     {len, rms, ear, peak, mid: where the weight of the sound lies in Hz, low, high: where a tenth and nine tenths of it lie, tone: strongest pitch, hiss: 0 a clean tone .. 1 noise,
                         rise: seconds until it is at its loudest, beats: how many blows, env: its loudness in 24 steps, bands: how much of it lies in each of 12 bands}
     ears.apart(a, b)   how different two of them are; below 0.35 one would mix them up
     ears.wav(buf | [left, right], rate)   a WAV file, as a Buffer */
'use strict';
const path = require('path'), RATE = 22050;
function fft(re, im) {
  const n = re.length; for (let i = 1, j = 0; i < n; i++) { let b = n >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; } }
  for (let l = 2; l <= n; l <<= 1) { const a = -2 * Math.PI / l; for (let i = 0; i < n; i += l) for (let k = 0; k < l / 2; k++) { const c = Math.cos(a * k), s = Math.sin(a * k), x = i + k, y = x + l / 2, r = re[y] * c - im[y] * s, q = re[y] * s + im[y] * c; re[y] = re[x] - r; im[y] = im[x] - q; re[x] += r; im[x] += q; } }
}
/* Energy by pitch, every hop samples: a list of Float64Array(size / 2). */
function spectra(buf, size, hop) {
  const out = [], win = Float64Array.from({ length: size }, (_, i) => 0.5 - 0.5 * Math.cos(2 * Math.PI * i / size));
  for (let p = -(size >> 1); p < Math.max(1, buf.length - (size >> 1)); p += hop) { const re = new Float64Array(size), im = new Float64Array(size), e = new Float64Array(size / 2); for (let i = 0; i < size; i++) re[i] = (buf[p + i] || 0) * win[i]; fft(re, im); for (let i = 0; i < size / 2; i++) e[i] = re[i] * re[i] + im[i] * im[i]; out.push(e); }
  return out;
}
const EDGES = [40, 90, 160, 260, 400, 600, 900, 1350, 2000, 3000, 4500, 6800, 11025];
function look(buf, G, rate) {
  rate = rate || RATE; const l = G._.loudness(buf, rate), S = spectra(buf, 1024, 256), sum = new Float64Array(512), hz = i => i * rate / 1024; S.forEach(e => e.forEach((v, i) => { sum[i] += v; }));
  let all = 0, w = 0, top = 1, logs = 0, n = 0; for (let i = 2; i < 512; i++) { all += sum[i]; w += Math.log2(hz(i)) * sum[i]; if (sum[i] > sum[top]) top = i; } for (let i = 2; i < 500; i++) { logs += Math.log(sum[i] + 1e-12); n++; }
  const bands = EDGES.slice(1).map((e, b) => { let v = 0; for (let i = 2; i < 512; i++) if (hz(i) >= EDGES[b] && hz(i) < e) v += sum[i]; return v / all; });
  let run = 0, low = 0, high = 0; for (let i = 2; i < 512; i++) { run += sum[i]; if (!low && run > all * 0.1) low = hz(i); if (!high && run > all * 0.9) high = hz(i); }
  /* the shape of it */
  const hop = Math.round(rate * 0.005), k = Math.ceil(buf.length / hop), e = new Float64Array(k); for (let i = 0; i < buf.length; i++) e[Math.floor(i / hop)] += buf[i] * buf[i]; for (let i = 0; i < k; i++) e[i] = Math.sqrt(e[i] / hop);
  const max = Math.max(...e), slow = e.map((v, i) => { let q = 0, c = 0; for (let j = Math.max(0, i - 3); j <= Math.min(k - 1, i + 3); j++) { q += e[j]; c++; } return q / c; });
  let beats = 0, floor = 0, up = false; for (let i = 0; i < k; i++) { const v = slow[i] / max; if (!up && v > 0.12 && v > floor * 1.6 + 0.03) { beats++; up = true; floor = v; } if (up) { floor = Math.max(floor, v); if (v < floor * 0.62) { up = false; floor = v; } } else floor = Math.min(floor, v); }
  const env = Array.from({ length: 24 }, (_, i) => { let q = 0; const a = Math.floor(i * k / 24), b = Math.max(a + 1, Math.floor((i + 1) * k / 24)); for (let j = a; j < b; j++) q = Math.max(q, e[j] || 0); return q / max; });
  return { len: buf.length / rate, rms: l.rms, ear: l.ear, peak: l.peak, mid: Math.pow(2, w / all), low, high, tone: hz(top), hiss: Math.min(1, Math.exp(logs / n) / (all / 510) * 1.6), rise: e.indexOf(max) * 0.005, beats, env, bands };
}
/* Pitch and brightness, noise or tone, how long, how many blows, and the shape: each counts as much as an ear would let it. */
function apart(a, b) {
  const o = v => Math.log2(v), d = [o(a.mid / b.mid) * 0.9, o(a.tone / b.tone) * 0.35, (a.hiss - b.hiss) * 1.6, o(a.len / b.len) * 0.55, o((a.beats + 0.5) / (b.beats + 0.5)) * 0.5, o((a.rise + 0.03) / (b.rise + 0.03)) * 0.35, a.bands.reduce((s, v, i) => s + Math.abs(v - b.bands[i]), 0) * 0.55, Math.sqrt(a.env.reduce((s, v, i) => s + (v - b.env[i]) ** 2, 0) / 24) * 1.1];
  return Math.sqrt(d.reduce((s, v) => s + v * v, 0));
}
function wav(ch, rate) {
  if (!Array.isArray(ch)) ch = [ch]; const n = ch[0].length, c = ch.length, b = Buffer.alloc(44 + n * c * 2); rate = rate || RATE;
  b.write('RIFF', 0); b.writeUInt32LE(36 + n * c * 2, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(c, 22); b.writeUInt32LE(rate, 24); b.writeUInt32LE(rate * c * 2, 28); b.writeUInt16LE(c * 2, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(n * c * 2, 40);
  for (let i = 0; i < n; i++) for (let j = 0; j < c; j++) b.writeInt16LE(Math.max(-32768, Math.min(32767, Math.round(ch[j][i] * 32767))), 44 + (i * c + j) * 2); return b;
}
function load() { const js = path.join(__dirname, '../js'); require(path.join(js, '00-core.js')); require(path.join(js, '76-life-sounds.js')); require(path.join(js, '76-life-sounds-2.js')); require(path.join(js, '76-wild-sounds.js')); return globalThis.G; }
module.exports = { load, look, apart, wav, spectra, RATE };
