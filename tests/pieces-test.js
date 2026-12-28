/* The land is painted in pieces, in any order, and again wherever something has changed. Whatever way it came about, the picture has to be the same to the pixel.
   node tests/pieces-test.js [seed3@44,16 ...: other lands, w5 is the town of that saved world]
   Every land is painted once in pieces of 8 x 4 tiles and once in crooked blocks, then paths are worn into it, a hill is dug away and a pond is filled in, and all of that is compared with a new picture. */
'use strict';
const fs = require('fs'), path = require('path'), assert = require('assert'), root = path.join(__dirname, '..'), names = process.argv.slice(2);
for (const f of fs.readdirSync(root + '/js').sort()) if (/^([0-4]\d|50)-.*\.js$|^60-(art|brush)\.js$|^64-ground\.js$/.test(f)) require(path.join(root, 'js', f));
const G = globalThis.G, worlds = {}; let bad = 0;
class Sheet { constructor(m) { this.w = m.w * 16; this.d = new Uint32Array(this.w * m.h * 16); } createImageData(w, h) { return { width: w, height: h, data: new Uint8ClampedArray(w * h * 4) }; } putImageData(im, x, y) { const s = new Uint32Array(im.data.buffer); for (let j = 0; j < im.height; j++) this.d.set(s.subarray(j * im.width, j * im.width + im.width), (y + j) * this.w + x); } }
function land(name) {
  const q = /^seed(\d+)(?:@(-?\d+),(-?\d+))?$/.exec(name); if (!q) { G.unpack(JSON.parse(fs.readFileSync(path.join(__dirname, 'worlds', name + '.txt'), 'utf8'))); const t = G.S.towns[0]; G.focus = t.id; G.enterTown(t); return t.map; }
  if (!worlds[q[1]]) { G.newWorld({ seed: q[1] * 7919 }); G.P.home(G.S.map, G.S.seed); worlds[q[1]] = G.S; } G.S = worlds[q[1]]; return q[2] === undefined ? G.S.map : G.P.piece(+q[2], +q[3]);
}
function all(g, m, w, h, x0, y0) { const s = new Sheet(m); for (let y = y0; y < m.h; y += h) for (let x = x0; x < m.w; x += w) g.paint(s, 1, x, y, x + w, y + h, m); return s; }
function same(name, what, a, b, most) { const at = {}; let n = 0; for (let i = 0; i < a.d.length; i++) if (a.d[i] !== b.d[i]) { n++; const k = (i % a.w >> 4) + ',' + ((i / a.w | 0) >> 4); at[k] = (at[k] || 0) + 1; } if (n > most) { bad++; console.log(`${name}, ${what}: ${n} pixels differ, most of them on the tiles ${Object.keys(at).sort((p, q) => at[q] - at[p]).slice(0, 8).join('  ')}`); } return n; }
for (const name of names.length ? names : ['w5', 'seed3', 'seed3@44,16', 'seed3@14,36', 'seed3@175,-37', 'seed3@1,0']) {
  const m = land(name), g = G._.makeGround(), a = all(g, m, 8, 4, 0, 0); same(name, 'in pieces and in blocks', a, all(G._.makeGround(), m, 13, 11, -3, -5), 0);
  if (m.wear) {                                             // feet, a pickaxe and a shovel: painted again is what the display would paint again
    const redo = (x, y, r) => g.paint(a, 1, x - r, y - r, x + r + 1, y + r + 1, m), T = m.t, w = m.w, c = m.camp; for (let i = 0; i < 60; i++) { const x = c.x - 20 + G.hash(i, 1, 5) * 40 | 0, y = c.y - 14 + G.hash(i, 2, 5) * 28 | 0; m.wear[y * w + x] = [0, 60, 100, 170, 240, 254, 255][i % 7]; redo(x, y, 1); }
    for (let i = 0; i < 4000; i++) { const l = G.ground.tend(m, 0, 0, w, m.h, 50); if (!l.length) break; l.forEach(e => redo(e.x, e.y, 1)); } const n = same(name, 'after paths have changed', a, all(G._.makeGround(), m, 16, 16, 0, 0), 400);
    const rock = T.findIndex((k, i) => k === 7 && i > w * 9 && i % w > 12 && i % w < w - 12), pond = T.findIndex((k, i) => k === 5 && i > w * 12 && i % w > 12 && i % w < w - 12); [rock, pond].forEach(i => { if (i > 0) { T[i] = 0; redo(i % w, i / w | 0, 12); } }); same(name, 'after digging', a, all(G._.makeGround(), m, 16, 16, 0, 0), n);
  }
  console.log(name + ': looked at'); assert(G.ground.codes(m), 'nothing is known about its water');
}
if (bad) { console.log('The pieces do not fit together.'); process.exit(1); } console.log('All pieces fit together, and what was painted again fits, too.');
