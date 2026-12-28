/* Draws a contact sheet of any pictures in the game, so an artist can look at them.
   node tools/sheet.js icons  out.png rock_knife,cord     (or: all, raw, A..G groups by listing ids)
   node tools/sheet.js builds out.png hut,kiln [season=3 frame=1 state=2 night=1]
   node tools/sheet.js nodes  out.png oak,pine            (every season side by side)
   node tools/sheet.js animals out.png deer,rabbit        (every frame side by side)
   node tools/sheet.js people out.png                     (needs G._.personPx from js/62-people-art.js)
   node tools/sheet.js heads  out.png                     (the heads of the figures, js/62-heads.js)
   node tools/sheet.js faces  out.png scale=3 [seed=2]     (forty portraits, large and small)
   Option scale=6 sets the zoom. Each picture is shown on grass, and icons on a dark panel as well. */
'use strict';
const fs = require('fs'), path = require('path'), zlib = require('zlib');
const root = path.join(__dirname, '..');
for (const f of fs.readdirSync(path.join(root, 'js')).sort()) if (/^(00|10|11|6\d)-.*\.js$/.test(f)) require(path.join(root, 'js', f));
if (process.env.EXTRA) require(process.env.EXTRA);          // more pictures from another file, used by tools/forms-sheet.js
const FONT = { a: '010101111101101', b: '110101110101110', c: '011100100100011', d: '110101101101110', e: '111100110100111', f: '111100110100100', g: '011100101101011', h: '101101111101101', i: '111010010010111', j: '001001001101010', k: '101101110101101', l: '100100100100111', m: '101111111101101', n: '110101101101101', o: '010101101101010', p: '110101110100100', q: '010101101110011', r: '110101110101101', s: '011100010001110', t: '111010010010010', u: '101101101101111', v: '101101101101010', w: '101101111111101', x: '101101010101101', y: '101101010010010', z: '111001010100111', 0: '111101101101111', 1: '010110010010111', 2: '110001010100111', 3: '110001010001110', 4: '101101111001001', 5: '111100110001110', 6: '011100111101111', 7: '111001010010010', 8: '111101111101111', 9: '111101111001110', _: '000000000000111', '-': '000000111000000', '=': '000111000111000', ' ': '000000000000000' };
class Sheet {
  constructor(w, h, bg) { this.w = w; this.h = h; this.b = Buffer.alloc(w * h * 3); for (let i = 0; i < w * h; i++) this.b.set(bg, i * 3); }
  dot(x, y, c) { if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.b.set(c, (y * this.w + x) * 3); }
  box(x, y, w, h, c) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.dot(x + i, y + j, c); }
  px(p, x, y, s) { for (let j = 0; j < p.h; j++) for (let i = 0; i < p.w; i++) { const c = p.d[j * p.w + i]; if (c !== '.') this.box(x + i * s, y + j * s, s, s, G.rgb(c)); } }
  text(t, x, y, s, c) { for (const ch of String(t).toLowerCase()) { const g = FONT[ch] || FONT[' ']; for (let i = 0; i < 15; i++) if (g[i] === '1') this.box(x + (i % 3) * s, y + Math.floor(i / 3) * s, s, s, c); x += 4 * s; } }
  save(file) {
    const raw = Buffer.alloc((this.w * 3 + 1) * this.h);
    for (let y = 0; y < this.h; y++) this.b.copy(raw, y * (this.w * 3 + 1) + 1, y * this.w * 3, (y + 1) * this.w * 3);
    const chunk = (t, d) => { const l = Buffer.alloc(4); l.writeUInt32BE(d.length); const td = Buffer.concat([Buffer.from(t), d]); const c = Buffer.alloc(4); c.writeUInt32BE(zlib.crc32(td) >>> 0); return Buffer.concat([l, td, c]); };
    const ih = Buffer.alloc(13); ih.writeUInt32BE(this.w, 0); ih.writeUInt32BE(this.h, 4); ih[8] = 8; ih[9] = 2;
    fs.writeFileSync(file, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ih), chunk('IDAT', zlib.deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]));
  }
}
const [what, out, list = '', ...rest] = process.argv.slice(2);
const opt = { scale: 0 };
for (const a of [list, ...rest]) { const m = /^(\w+)=(.+)$/.exec(a); if (m) opt[m[1]] = +m[2]; }
const ids = /=/.test(list) || !list ? [] : list.split(',');
const GRASS = [124, 184, 84], DARK = [44, 27, 51], INK = [28, 19, 38], SNOW = [222, 232, 240];
let cells = [];                                  // {label, px:[...], bg}
if (what === 'icons') {
  const all = ids[0] === 'all' ? [...Object.keys(G.RAW), ...Object.keys(G.INV)] : ids[0] === 'raw' ? Object.keys(G.RAW) : ids[0] === 'drawn' ? Object.keys(G.art.icons) : ids;
  for (const id of all) {
    const def = G.art.icons[id];
    if (def && Array.isArray(def.rows) || def && typeof def.rows === 'string') {
      const rows = typeof def.rows === 'string' ? def.rows.trim().split('\n').map(r => r.trim()) : def.rows;
      if (rows.length !== 16 || rows.some(r => r.length !== 16)) console.log(`${id}: should be 16 rows of 16, is ${rows.length} rows of ${[...new Set(rows.map(r => r.length))].join('/')}`);
      if (def.line && (/[^.]/.test(rows[0]) || /[^.]/.test(rows[15] || '') || rows.some(r => r[0] !== '.' || (r[15] || '.') !== '.'))) console.log(`${id}: art touches the edge, so its outline is cut off`);
      const bad = [...new Set(rows.join('').split(''))].filter(c => c !== '.' && !G.PAL[c]); if (bad.length) console.log(`${id}: unknown colours ${bad.join(' ')}`);
    } else if (!def) console.log(`${id}: not drawn yet`);
    const p = G._.iconPx(id); cells.push({ label: id, px: [p, p], bg: [GRASS, DARK] });
  }
  opt.scale = opt.scale || 5;
} else if (what === 'builds') {
  for (const id of ids[0] === 'all' ? Object.keys(G.art.builds) : ids) { if (!G.art.builds[id]) console.log(`${id}: not drawn yet`); cells.push({ label: id, px: [G._.buildPx(id, { season: opt.season === undefined ? 1 : opt.season, frame: opt.frame || 0, state: opt.state || 0, night: !!opt.night, v: opt.v === undefined ? 0.5 : opt.v })], bg: [opt.season === 3 ? SNOW : GRASS] }); }
  opt.scale = opt.scale || 4;
} else if (what === 'nodes') {
  for (const id of ids[0] === 'all' ? Object.keys(G.NODE) : ids) {
    if (!G.art.nodes[id]) console.log(`${id}: not drawn yet`);
    const px = [0, 1, 2, 3].map(season => G._.nodePx(id, { season, v: opt.v === undefined ? 0.4 : opt.v }));
    px.push(G._.nodePx(id, { season: 1, full: 0 })); if (G.NODE[id] && G.NODE[id].fells) px.push(G._.nodePx(id, { season: 1, cut: true }));
    cells.push({ label: id, px, bg: [GRASS, GRASS, GRASS, SNOW, GRASS, GRASS] });
  }
  opt.scale = opt.scale || 3;
} else if (what === 'animals') {
  for (const id of ids[0] === 'all' || !ids.length ? Object.keys(G.art.animals) : ids) { const d = G.art.animals[id] || { frames: 1 }; const px = []; for (let f = 0; f < d.frames; f++) px.push(G._.animalPx(id, { frame: f, state: opt.state || 0 })); cells.push({ label: id, px, bg: px.map(() => GRASS) }); }
  opt.scale = opt.scale || 5;
} else if (what === 'people') {
  if (!G._.peopleSheet) { console.log('js/62-people-art.js has no G._.peopleSheet() yet'); process.exit(1); }
  cells = G._.peopleSheet().map(c => ({ label: c.label, px: c.px, bg: c.px.map(() => GRASS) })); opt.scale = opt.scale || 4;
} else if (what === 'heads' || what === 'faces') {
  cells = (what === 'heads' ? G._.headSheet() : G._.faceSheet(opt.seed)).map(c => ({ label: c.label, px: c.px, bg: c.px.map(() => what === 'heads' ? GRASS : DARK) })); opt.scale = opt.scale || 4;
} else { console.log('Say what to draw: icons, builds, nodes, animals, people, heads or faces.'); process.exit(1); }
const s = opt.scale, pad = 8, width = opt.width || 1200;
let x = pad, y = pad, rowH = 0; const place = [];
for (const c of cells) {
  const w = Math.max(c.px.reduce((a, p) => a + p.w * s + 4, 0), c.label.length * 8 + 4), h = Math.max(...c.px.map(p => p.h * s)) + 20;
  if (x + w > width - pad) { x = pad; y += rowH + pad; rowH = 0; }
  place.push([c, x, y]); x += w + pad; rowH = Math.max(rowH, h);
}
const sheet = new Sheet(width, y + rowH + pad, [250, 246, 235]);
for (const [c, cx, cy] of place) { let px = cx; const mh = Math.max(...c.px.map(p => p.h)); c.px.forEach((p, i) => { sheet.box(px, cy, p.w * s, mh * s, c.bg[i] || GRASS); sheet.px(p, px, cy + (mh - p.h) * s, s); px += p.w * s + 4; }); sheet.text(c.label, cx, cy + mh * s + 5, 2, INK); }
sheet.save(out);
console.log(`${cells.length} picture(s) on ${out} (${sheet.w} x ${sheet.h})`);
