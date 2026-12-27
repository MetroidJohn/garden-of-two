/* when which age arrived in a saved world: node tools/ages.js <world.txt> [list=1] */
const path = require('path'), fs = require('fs'), J = path.join(__dirname, '../js'); for (const f of fs.readdirSync(J).sort()) if (/^([0-4]\d|50)-.*\.js$/.test(f)) require(path.join(J, f));
const t = fs.readFileSync(process.argv[2], 'utf8'), q = JSON.parse(t); G.unpack(typeof q === 'string' ? q : t); const S = G.S, F = S.firsts || S.known, yr = k => G.dateAt ? G.dateAt(G.cal(k)).year : 0;
const l = Object.keys(F).map(id => ({ id, it: G.item(id), y: yr(F[id].tick), own: !G.INV[id] })).filter(x => x.it).sort((a, b) => a.y - b.y); const own = l.filter(x => x.own), base = l.filter(x => !x.own);
console.log(process.argv[2].split('/').pop(), 'year', G.date().year, '| from the catalog', base.length, 'of', Object.keys(G.INV).length, '| their own', own.length, '| eras', (G.ERAS || []).map((e, i) => i + ':' + (e.name || e)).join(' '));
const E = {}; Object.keys(G.INV).forEach(id => { const e = G.INV[id].era; (E[e] = E[e] || { n: 0, got: [] }).n++; }); base.forEach(x => E[x.it.era].got.push(x));
Object.keys(E).forEach(e => { const g = E[e].got; console.log(`era ${e}: ${g.length} of ${E[e].n}` + (g.length ? `, first ${g[0].y} (${g[0].id}), half of all by ${g[Math.ceil(E[e].n / 2) - 1] ? g[Math.ceil(E[e].n / 2) - 1].y : '-'}, last ${g[g.length - 1].y}` : '')); });
if (process.argv[3]) console.log(base.map(x => x.y + ' ' + x.id + ' e' + x.it.era).join(', '));
