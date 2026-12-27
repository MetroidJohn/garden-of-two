/* Pictures of the planet without a browser.   node tools/planet-map.js out.png seed=3 [x= y= step=] w= h=     (no x, y: the whole planet) */
'use strict';
const fs = require('fs'), path = require('path'), zlib = require('zlib'), root = path.join(__dirname, '..');
const [out, ...rest] = process.argv.slice(2), o = { seed: 3, w: 1140, h: 570 }; rest.forEach(a => { const [k, v] = a.split('='); o[k] = +v; });
for (const f of fs.readdirSync(root + '/js').sort()) if (/^([0-4]\d|50)-.*\.js$/.test(f)) require(path.join(root, 'js', f));
const COL = [[126, 190, 80], [196, 214, 110], [40, 110, 70], [240, 220, 160], [150, 150, 160], [90, 170, 220], [40, 90, 170], [110, 100, 120], [30, 120, 60], [150, 210, 100], [235, 245, 255], [200, 170, 110], [24, 140, 70], [20, 50, 120]];
G.newWorld({ seed: o.seed * 7919 }); G.P.home(G.S.map, G.S.seed);
const P = G.P, step = o.step || P.W / o.w, x0 = o.x === undefined ? -P.W / 2 : o.x - o.w * step / 2, y0 = o.y === undefined ? P.TOP : o.y - o.h * step / 2, px = Buffer.alloc(o.w * o.h * 3), t0 = Date.now(), count = {};
for (let j = 0; j < o.h; j++) for (let i = 0; i < o.w; i++) { const x = x0 + (i + 0.5) * step, y = y0 + (j + 0.5) * step, k = step < 1.5 ? P.tile(x, y) : G.landAt(x, y, step), c = COL[k] || [255, 0, 255], q = (j * o.w + i) * 3; count[k] = (count[k] || 0) + 1; px[q] = c[0]; px[q + 1] = c[1]; px[q + 2] = c[2]; }
const ms = Date.now() - t0;
if (o.x === undefined) for (let a = -3; a <= 3; a++) for (const [i, j] of [[o.w / 2 + a, (40 - P.TOP) / step], [o.w / 2, (40 - P.TOP) / step + a]]) { const q = (Math.floor(j) * o.w + Math.floor(i)) * 3; px[q] = 255; px[q + 1] = 0; px[q + 2] = 0; }
function png(w, h, rgb) { const raw = Buffer.alloc((w * 3 + 1) * h); for (let y = 0; y < h; y++) rgb.copy(raw, y * (w * 3 + 1) + 1, y * w * 3, (y + 1) * w * 3); const T = []; for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; T[n] = c >>> 0; } const crc = b => { let c = 0xffffffff; for (const v of b) c = T[(c ^ v) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; }; const ch = (t, d) => { const l = Buffer.alloc(4); l.writeUInt32BE(d.length); const td = Buffer.concat([Buffer.from(t), d]), cc = Buffer.alloc(4); cc.writeUInt32BE(crc(td)); return Buffer.concat([l, td, cc]); }; const ih = Buffer.alloc(13); ih.writeUInt32BE(w, 0); ih.writeUInt32BE(h, 4); ih[8] = 8; ih[9] = 2; return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), ch('IHDR', ih), ch('IDAT', zlib.deflateSync(raw)), ch('IEND', Buffer.alloc(0))]); }
fs.writeFileSync(out, png(o.w, o.h, px));
console.log(`${out}: ${(ms / o.w / o.h * 1000).toFixed(2)} microseconds a dot; land ${Math.round(100 - ((count[6] || 0) + (count[5] || 0)) / o.w / o.h * 100)}%`);
