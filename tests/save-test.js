/* A saved world must come back exactly, and go on exactly as it would have.   node tests/save-test.js [years] */
'use strict';
const path = require('path'), fs = require('fs'), assert = require('assert');
for (const f of fs.readdirSync(path.join(__dirname, '../js')).sort()) if (/^([0-4]\d|50)-.*\.js$/.test(f)) require(path.join(__dirname, '../js', f));
require('./land-shim.js');
const kept = v => Math.round(v * 1000) / 1000;                       // a save keeps three decimals
const years = +(process.argv[2] || 6), look = () => JSON.stringify([G.S.tick, G.S.people.map(p => [p.id, p.name, kept(p.x), kept(p.y), Math.round(p.need.food)]), G.S.stock, Object.keys(G.S.known), G.S.nodes.length, G.S.builds.length]);
G.newWorld({ seed: 4242, her: 'Żaneta "Z"', him: "O'Neil" });
console.log('day 1:', (G.pack().length / 1024).toFixed(0), 'KB');
const parts = {}; let t = G.pack(); { const o = JSON.parse(t); for (const k in o) parts[k] = JSON.stringify(o[k]).length; } console.log('  largest parts:', Object.entries(parts).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([k, v]) => k + ' ' + (v / 1024).toFixed(1) + ' KB').join(', '));
G.S.flow = G.C.LEAP;
for (let y = 1; y <= years; y++) { while (G.cal() < y * G.C.YEAR * G.C.DAY) G.tick(); if (y === years || y % 5 === 0) console.log('year ' + y + ':', (G.pack().length / 1024).toFixed(0), 'KB,', G.S.people.length, 'people'); }
t = G.pack(); const a = look(), nodes = JSON.stringify(G.S.nodes.map(n => [n.id, n.k, n.x, n.y, n.cut])), map = [G.S.map.t, G.S.map.seen, G.S.map.wear].map(x => Buffer.from(x).toString('base64')).join();
G.unpack(t); assert.strictEqual(look(), a); assert.strictEqual(JSON.stringify(G.S.nodes.map(n => [n.id, n.k, n.x, n.y, n.cut])), nodes); assert.strictEqual([G.S.map.t, G.S.map.seen, G.S.map.wear].map(x => Buffer.from(x).toString('base64')).join(), map);
assert.strictEqual(G.pack().length, t.length); for (let i = 0; i < 4000; i++) G.tick();
for (const bad of ['', '{}', 'hello', '{"v":1}', t.slice(0, 5000)]) assert.throws(() => G.unpack(bad));
assert(G.S && G.S.people.length, 'a bad file must not hurt the world that is there');
console.log('Comes back the same, goes on living, and refuses broken files.');
