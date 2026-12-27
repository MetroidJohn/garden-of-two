/* All sounds of js/76-life-sounds-2.js as small pictures, because nobody who builds them can hear them: on top how loud it is from left to right, below it what it is made of (deep at the bottom, shrill at
   the top, 60 Hz to 11 kHz), with a mark every tenth of a second, or every second for what is longer than two.
     node tools/sound-sheet.js out.png [only=act,step,big,say,air or ids] [takes=1] [seed=7] [zoom=1: larger pictures] [wav=folder: these sounds as files to listen to] [list=1: numbers instead of pictures] [table=1: the table for design/SOUNDS.md] */
'use strict';
const fs = require('fs'), path = require('path'), ears = require('./sound-ears.js'), G = ears.load();
const o = {}; process.argv.slice(2).forEach(a => { const i = a.indexOf('='); if (i > 0) o[a.slice(0, i)] = a.slice(i + 1); else o.out = a; });
const only = (o.only || '').split(',').filter(Boolean), takes = +(o.takes || 1), how = o.seed ? { seed: +o.seed } : {};
const ids = Object.keys(G.SOUNDS).filter(id => !only.length || only.includes(id) || only.includes(G.SOUNDS[id].group));
if (o.table) { const names = { big: 'what happens', act: 'what people do', say: 'voices', step: 'steps', air: 'around them' }; console.log('| id | group | longest, seconds | what it is |\n| --- | --- | --- | --- |'); ids.forEach(id => { const d = G.SOUNDS[id]; console.log('| `' + id + '` | ' + (names[d.group] || d.group) + (d.loop ? ', loop' : '') + (d.bold ? ', at every speed' : '') + ' | ' + d.len + ' | ' + d.say + ' |'); }); process.exit(0); }
const cells = []; ids.forEach(id => { for (let t = 0; t < Math.min(takes, G.SOUNDS[id].many || 1); t++) cells.push({ id, t, buf: G.bakeSound(id, Object.assign({ take: t }, how)) }); });
if (o.wav) { fs.mkdirSync(o.wav, { recursive: true }); cells.forEach(c => fs.writeFileSync(path.join(o.wav, c.id + (c.t ? '-' + (c.t + 1) : '') + '.wav'), ears.wav(c.buf))); console.log(cells.length + ' files in ' + o.wav); }
if (o.list) cells.forEach(c => { const l = ears.look(c.buf, G); console.log(c.id.padEnd(16), l.len.toFixed(2) + ' s', l.rms.toFixed(1) + ' dB', 'peak ' + l.peak.toFixed(2), 'mid ' + Math.round(l.mid), Math.round(l.low) + '-' + Math.round(l.high), 'tone ' + Math.round(l.tone), 'hiss ' + l.hiss.toFixed(2), 'rise ' + l.rise.toFixed(2), 'beats ' + l.beats); });
if (!o.out) process.exit(0);
const Z = +(o.zoom || 1), W = Math.round(168 * Z), WAVE = 30 * Z, SPEC = 72 * Z, HEAD = 14, H = HEAD + WAVE + SPEC + 6, COLS = Math.min(Math.max(1, Math.round(9 / Z)), cells.length);
cells.forEach(c => {
  const n = c.buf.length, top = c.buf.reduce((m, v) => Math.max(m, Math.abs(v)), 1e-9), w = []; for (let x = 0; x < W - 6; x++) { let a = 0, b = 0; for (let i = Math.floor(x * n / (W - 6)); i < Math.floor((x + 1) * n / (W - 6)); i++) { a = Math.min(a, c.buf[i]); b = Math.max(b, c.buf[i]); } w.push(Math.round(a / top * WAVE / 2), Math.round(b / top * WAVE / 2)); }
  const size = (n > 22050 ? 1024 : 512) * (Z > 1.5 ? 2 : 1), S = ears.spectra(c.buf, size, Math.max(24, Math.floor(n / (W - 6)))), px = Buffer.alloc((W - 6) * SPEC); let max = 0; S.forEach(e => e.forEach(v => { if (v > max) max = v; }));
  for (let x = 0; x < W - 6; x++) for (let y = 0; y < SPEC; y++) { const e = S[Math.min(S.length - 1, Math.floor(x * S.length / (W - 6)))], f0 = 60 * Math.pow(11000 / 60, 1 - (y + 1) / SPEC), f1 = 60 * Math.pow(11000 / 60, 1 - y / SPEC), a = Math.max(1, f0 * size / 22050), b = Math.max(a + 0.01, f1 * size / 22050); let v = 0; for (let i = Math.floor(a); i <= Math.min(size / 2 - 1, Math.floor(b)); i++) v = Math.max(v, e[i]); px[y * (W - 6) + x] = Math.max(0, Math.min(255, Math.round(255 * (1 + 10 * Math.log10(v / max + 1e-9) / 62)))); }
  c.wave = w; c.spec = px.toString('base64'); c.len = n / 22050; c.group = G.SOUNDS[c.id].group;
});
(async () => {
  const { chromium } = require('playwright'), b = await chromium.launch(), rows = Math.ceil(cells.length / COLS), p = await b.newPage({ viewport: { width: COLS * W, height: rows * H } });
  await p.setContent('<body style="margin:0;background:#12101c"><canvas id="c" width="' + COLS * W + '" height="' + rows * H + '"></canvas></body>');
  await p.evaluate(d => {
    const g = document.getElementById('c').getContext('2d'), ink = { big: '#ffd166', act: '#8ecae6', say: '#f4a6c0', step: '#a7c957', air: '#b8b8d1' }, map = v => { const s = [[0, 12, 10, 24], [60, 60, 18, 90], [120, 150, 45, 110], [180, 238, 110, 70], [225, 252, 200, 100], [255, 255, 255, 230]]; let i = 1; while (s[i][0] < v) i++; const a = s[i - 1], c = s[i], k = (v - a[0]) / (c[0] - a[0]); return [1, 2, 3].map(j => a[j] + (c[j] - a[j]) * k); };
    d.cells.forEach((c, i) => {
      const x = (i % d.COLS) * d.W + 3, y = Math.floor(i / d.COLS) * d.H, w = d.W - 6, im = g.createImageData(w, d.SPEC), q = atob(c.spec); g.font = '11px sans-serif'; g.fillStyle = ink[c.group] || '#fff'; g.fillText(c.id + (c.t ? ' ' + (c.t + 1) : ''), x, y + 11); g.fillStyle = '#8a87a0'; const t = c.len.toFixed(2) + ' s'; g.fillText(t, x + w - g.measureText(t).width, y + 11);
      g.fillStyle = '#1e1b2e'; g.fillRect(x, y + d.HEAD, w, d.WAVE); g.fillStyle = ink[c.group] || '#fff'; for (let k = 0; k < w; k++) g.fillRect(x + k, y + d.HEAD + d.WAVE / 2 - c.wave[k * 2 + 1], 1, Math.max(1, c.wave[k * 2 + 1] - c.wave[k * 2]));
      for (let k = 0; k < q.length; k++) { const m = map(q.charCodeAt(k)); im.data[k * 4] = m[0]; im.data[k * 4 + 1] = m[1]; im.data[k * 4 + 2] = m[2]; im.data[k * 4 + 3] = 255; } g.putImageData(im, x, y + d.HEAD + d.WAVE);
      g.fillStyle = 'rgba(255,255,255,.55)'; const step = c.len > 2 ? 1 : 0.1; for (let s = step; s < c.len; s += step) g.fillRect(x + Math.round(s / c.len * w), y + d.HEAD + d.WAVE + d.SPEC - 4, 1, 4); g.fillStyle = 'rgba(255,255,255,.18)'; [200, 1000, 5000].forEach(f => g.fillRect(x, Math.round(y + d.HEAD + d.WAVE + d.SPEC * (1 - Math.log(f / 60) / Math.log(11000 / 60))), w, 1));
    });
  }, { cells: cells.map(c => ({ id: c.id, t: c.t, wave: c.wave, spec: c.spec, len: c.len, group: c.group })), W, WAVE, SPEC, HEAD, H, COLS });
  fs.mkdirSync(path.dirname(path.resolve(o.out)), { recursive: true }); await p.locator('#c').screenshot({ path: o.out }); await b.close(); console.log(cells.length + ' sounds on ' + o.out);
})().catch(e => { console.error(e.message); process.exit(1); });
