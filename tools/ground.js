/* The land on its own, without a browser and without anything that stands on it: pieces of real lands side by side, for whoever paints it.
     node tools/ground.js out.png w5:60,28,24,14:1 seed3@44,16:44,30,24,14:3 [zoom=3] [cols=2] [painter=other/64-ground.js]
   A piece is world:x,y,wide,high:season[:mist]. Worlds: a file of tests/worlds (w5, or w5.1 for its second town), seed3 for a new world, seed3@44,16 for a wild land of its planet, wild7 for the sample of
   tests/ground-map.js, which has a bit of everything. Good places on seed3: 14,36 jungle, 66,50 dunes, 44,16 and 78,-26 mountains, 175,-37 ice, 61,-5 a tall meadow, 99,97 stones and sand.
     node tools/ground.js time [painter=...]       how long whole lands take, in the pieces the display asks for */
'use strict';
const fs = require('fs'), path = require('path'), zlib = require('zlib'), root = path.join(__dirname, '..'), [out, ...rest] = process.argv.slice(2), o = { zoom: 3, cols: 2, painter: path.join(root, 'js/64-ground.js') }, pieces = [];
rest.forEach(a => { const m = /^(zoom|cols|painter)=(.*)$/.exec(a); if (m) o[m[1]] = m[1] === 'painter' ? path.resolve(m[2]) : +m[2]; else pieces.push(a); });
for (const f of fs.readdirSync(root + '/js').sort()) if (/^([0-4]\d|50)-.*\.js$|^60-(art|brush)\.js$/.test(f)) require(path.join(root, 'js', f));
const G = globalThis.G, P = G.P, worlds = {}; require(path.join(root, 'tests/ground-map.js')); require(o.painter);
class Sheet {                                              // what the painter needs of a canvas
  constructor(w, h) { this.w = w; this.h = h; this.d = new Uint32Array(w * h); this.im = new Map(); }
  createImageData(w, h) { const k = w * 4096 + h; let q = this.im.get(k); if (q) q.data.fill(0); else this.im.set(k, q = { width: w, height: h, data: new Uint8ClampedArray(w * h * 4) }); return q; }
  putImageData(im, x, y) { if (im.blank) return; const s = new Uint32Array(im.data.buffer); for (let j = 0; j < im.height; j++) for (let i = 0; i < im.width; i++) { const c = s[j * im.width + i], a = c >>> 24, k = (y + j) * this.w + x + i, b = this.d[k]; if (a === 255 || !b) this.d[k] = c; else if (a) this.d[k] = (255 << 24 | [16, 8, 0].reduce((n, z) => n | Math.round((c >> z & 255) * a / 255 + (b >> z & 255) * (1 - a / 255)) << z, 0)) >>> 0; } }
}
function land(name) {
  const m = /^(wild|seed)(\d+)(?:@(-?\d+),(-?\d+))?$/.exec(name), [file, town] = name.split('.'); let w = worlds[name];
  if (m && m[1] === 'wild') { G.P = undefined; G.groundMap(+m[2]); return G.S.map; } G.P = P;
  if (!w) { if (m) { G.newWorld({ seed: m[2] * 7919 }); P.home(G.S.map, G.S.seed); } else { const t = fs.readFileSync(path.join(root, 'tests/worlds', file + '.txt'), 'utf8'); G.unpack(/^"/.test(t) ? JSON.parse(t) : t); } w = worlds[name] = G.S; }
  G.S = w; if (m) return m[3] === undefined ? w.map : P.piece(+m[3], +m[4]); const t = w.towns[+town || 0]; G.focus = t.id; G.enterTown(t); return t.map;
}
if (out === 'time') {
  let all = 0; for (const name of ['w5', 'seed3', 'seed3@1,0', 'seed3@5,-8', 'seed3@20,10', 'seed3@60,2']) {
    const m = land(name); let best = 1e9, worst = 0; for (let r = 0; r < 3; r++) { const g = G._.makeGround(), s = new Sheet(0, 0); s.putImageData = () => 0; g.ready(m, Infinity); let t = performance.now(), most = 0; for (let y = 0; y < m.h; y += 4) for (let x = 0; x < m.w; x += 8) { const a = performance.now(); g.paint(s, 1, x, y, x + 8, y + 4, m); most = Math.max(most, performance.now() - a); } t = performance.now() - t; if (t < best) { best = t; worst = most; } }
    all += best; console.log(name.padEnd(12), best.toFixed(0).padStart(5), 'ms, the longest piece', worst.toFixed(1));
  }
  console.log('together'.padEnd(12), all.toFixed(0).padStart(5), 'ms'); process.exit();
}
const pics = pieces.map(q => {
  const [name, box, season, mist] = q.split(':'), [x, y, w, h] = box.split(',').map(Number), m = land(name), g = G._.makeGround(), s = new Sheet(m.w * 16, m.h * 16); g.paint(s, +season || 0, x, y, x + w, y + h, m); if (mist) g.fog(s, x, y, x + w, y + h, m);
  return { w: w * 16, h: h * 16, at: (i, j) => s.d[(y * 16 + j) * s.w + x * 16 + i] };
});
const Z = o.zoom, rows = []; for (let i = 0; i < pics.length; i += o.cols) rows.push(pics.slice(i, i + o.cols)); const tall = r => Math.max(...r.map(p => p.h * Z)), W = Math.max(...rows.map(r => r.reduce((n, p) => n + p.w * Z + 6, -6))), H = rows.reduce((n, r) => n + tall(r) + 6, -6), raw = Buffer.alloc((W * 3 + 1) * H, 255);
for (let y = 0; y < H; y++) raw[y * (W * 3 + 1)] = 0; let top = 0; rows.forEach(r => { let left = 0; r.forEach(p => { for (let j = 0; j < p.h * Z; j++) for (let i = 0; i < p.w * Z; i++) { const c = p.at(i / Z | 0, j / Z | 0), k = (top + j) * (W * 3 + 1) + 1 + (left + i) * 3; raw[k] = c; raw[k + 1] = c >> 8; raw[k + 2] = c >> 16; } left += p.w * Z + 6; }); top += tall(r) + 6; });
const part = (t, d) => { const l = Buffer.alloc(4), e = Buffer.alloc(4), b = Buffer.concat([Buffer.from(t), d]); l.writeUInt32BE(d.length); e.writeUInt32BE(zlib.crc32(b) >>> 0); return Buffer.concat([l, b, e]); }, head = Buffer.alloc(13); head.writeUInt32BE(W, 0); head.writeUInt32BE(H, 4); head[8] = 8; head[9] = 2;
fs.writeFileSync(out, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), part('IHDR', head), part('IDAT', zlib.deflateSync(raw)), part('IEND', Buffer.alloc(0))])); console.log(out, W + ' x ' + H);
