/* A picture of the view into the ground without a browser.   node tests/mine-picture.js out.png [k=mine depth=18 scale=2 dark=0 season=1 w=448 h=400 y=0 x=0 t=9000 folk=4 water=.. gear=all|none seed=901] */
'use strict';
const fs = require('fs'), path = require('path'), zlib = require('zlib'), root = path.join(__dirname, '..');
for (const f of fs.readdirSync(path.join(root, 'js')).sort()) if (/^(00|10|11|6\d|76)-.*\.js$/.test(f) && !/76-(life|rec)/.test(f)) require(path.join(root, 'js', f));
require('./mine-stand-in.js');
function png(file, w, h, px, s) {                               // px: Uint32Array, ABGR
  const W = w * s, H = h * s, raw = Buffer.alloc((W * 3 + 1) * H); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const c = px[Math.floor(y / s) * w + Math.floor(x / s)], i = y * (W * 3 + 1) + 1 + x * 3; raw[i] = c & 255; raw[i + 1] = c >> 8 & 255; raw[i + 2] = c >> 16 & 255; }
  const chunk = (t, d) => { const l = Buffer.alloc(4); l.writeUInt32BE(d.length); const td = Buffer.concat([Buffer.from(t), d]), c = Buffer.alloc(4); c.writeUInt32BE(zlib.crc32(td) >>> 0); return Buffer.concat([l, td, c]); }, ih = Buffer.alloc(13); ih.writeUInt32BE(W, 0); ih.writeUInt32BE(H, 4); ih[8] = 8; ih[9] = 2;
  fs.writeFileSync(file, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ih), chunk('IDAT', zlib.deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]));
}
const o = { k: 'mine', depth: 18, scale: 2, dark: 0, season: 1, w: 448, h: 400, x: 0, y: 0, t: 9000, folk: 4, seed: 901 };
process.argv.slice(3).forEach(a => { const m = /^(\w+)=(.+)$/.exec(a); if (m) o[m[1]] = isNaN(+m[2]) ? m[2] : +m[2]; });
const DYE = ['dyed_clothes', 'woven_clothes', 'hide_coat', 'dyed_clothes', 'wool_cloak', 'dyed_clothes', 'reed_cape'], folk = []; for (let i = 0; i < o.folk; i++) folk.push({ id: 11 + i, name: 'P' + i, sex: i % 2 ? 'f' : 'm', stage: 'adult', look: { skin: (i * 2 + 1) % 6, hair: (i * 3 + 1) % 6, style: i % 6, eyes: 0, dye: (i * 3) % 8, beard: i % 4 === 0 }, wear: { id: DYE[i % 7] }, head: i === 2 ? 'straw hat' : null });
const gear = o.gear === 'none' ? {} : o.gear === 'some' ? { props: true, ladder: true } : { props: true, ladder: true, windlass: true, lamp: true, cart: true, pump: o.water !== undefined, bird: true };
if (o.drill) gear.drill = true;
const m = G.standInMine({ id: o.seed, seed: o.seed, k: o.k, depth: o.depth, people: folk, gear, water: o.water === undefined ? null : o.water, kindOf: o.land || 'hill', fell: o.fell ? [{ cx: 9, cy: 9, t: 0 }] : [] });
if (o.shut) { m.shut = 5; m.inside = []; }
const b = { id: 5, k: o.b || (o.k === 'quarry' ? 'quarry' : o.k === 'well' ? 'oil_well' : 'mine'), x: 0, y: 0, w: 3, h: 2, v: 0.4 };
const T0 = Date.now(), sc = G._.mineScene(m, b), out = new Uint32Array(o.w * o.h), v = { x: o.x, y: o.y, w: o.w, h: o.h }, opt = { cool: !!o.drill, season: o.season, dark: o.dark, sun: o.dark > 0.5 ? -1.2 : 1.9, kind: o.sky || 'clear', find: id => folk.find(p => p.id === id) };
sc.frame(out, v, 1000, opt); const T1 = Date.now(); let n = 0; for (let t = 1000; t < 1000 + o.t; t += 50) { sc.frame(out, v, t, opt); n++; } const T2 = Date.now();
if (o.lit) { sc.day.fill(255); sc.frame(out, v, 1000 + o.t, opt); }
if (o.point) { const q = String(o.point).split('.'); opt.point = { cx: +q[0], cy: +q[1] }; sc.frame(out, v, 1000 + o.t, opt); }
png(process.argv[2], o.w, o.h, out, o.scale); console.log('first ' + (T1 - T0) + ' ms, then ' + ((T2 - T1) / n).toFixed(2) + ' ms a frame', sc.miners.map(e => e.st + '@' + e.at).join(' '));
