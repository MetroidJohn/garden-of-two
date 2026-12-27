/* Draws forms in all their materials and checks them against design/FORMS.md.
   node tools/forms-sheet.js out.png            every form
   node tools/forms-sheet.js out.png hat,cap    some of them */
'use strict';
const fs = require('fs'), path = require('path'), cp = require('child_process');
const root = path.join(__dirname, '..');
for (const f of fs.readdirSync(path.join(root, 'js')).sort()) if (/^(00|10|11|12|60)-.*\.js$/.test(f)) require(path.join(root, 'js', f));
const [out, list] = process.argv.slice(2), ids = list ? list.split(',') : Object.keys(G.FORMS), bad = [];
const WANTS = 'carry food warmth rest gather craft joy health learn store travel'.split(' ');
const seen = {}, cells = [];
for (const id of ids) {
  const f = G.FORMS[id], p = m => bad.push(`${id}: ${m}`);
  if (!f) { p('not defined'); continue; }
  for (const k of ['name', 'want', 'kind', 'mats', 'uses', 'fx', 'sparks', 'does', 'how', 'art']) if (!f[k]) p(`${k} is missing`);
  if (!f.art || !f.mats) continue;
  if (!WANTS.includes(f.want)) p(`unknown want ${f.want}`);
  if (!['tool', 'goods', 'wear', 'place'].includes(f.kind)) p(`unknown kind ${f.kind}`);
  if (f.mats.length < 2 || f.mats.length > 6) p('needs 2 to 6 materials');
  if (f.art.length !== 16 || f.art.some(r => r.length !== 16)) p(`art is not 16 x 16 (${f.art.length} rows of ${[...new Set(f.art.map(r => r.length))]})`);
  if (/[^.]/.test(f.art[0]) || /[^.]/.test(f.art[15] || '') || f.art.some(r => r[0] !== '.' || (r[15] || '.') !== '.')) p('art touches the edge');
  if (!/[789]/.test(f.art.join(''))) p('no material colour (9 8 7) in the picture');
  const alien = [...new Set(f.art.join(''))].filter(c => !'.987'.includes(c) && !G.PAL[c]); if (alien.length) p('unknown colours ' + alien.join(' '));
  for (const s of f.sparks || []) if (s.length > 110) p(`spark too long (${s.length}): ${s}`);
  if ((f.does || '').length > 55) p(`does is ${f.does.length} long`); if ((f.how || '').length > 165) p(`how is ${f.how.length} long`);
  if (/!|\u2014|\u2013/.test([...(f.sparks || []), f.does, f.how].join(' '))) p('exclamation mark or dash in the words');
  for (const m of f.mats) {
    if (!G.MATS[m]) { p(`unknown material ${m}`); continue; }
    const it = G.formItem(id, m), parts = [...Object.keys(it.uses), ...it.with, ...(it.at ? [it.at] : []), ...it.needs];
    if (seen[it.name]) p(`the name "${it.name}" is already used by ${seen[it.name]}`); seen[it.name] = id;
    if (Object.values(G.INV).some(i => i.name.toLowerCase() === it.name.toLowerCase())) p(`"${it.name}" is already in the catalogue`);
    for (const x of parts) if (!G.RAW[x] && !G.INV[x]) p(`${m}: unknown id ${x}`);
    if (!parts.some(x => G.INV[x])) p(`${m}: needs no earlier invention`);
    const own = G.INV[m] ? G.INV[m].era : 1; if (it.era > Math.max(own, 1) + 2) p(`${m}: comes very late (age ${it.era})`);
    if (['clay'].includes(m) && !it.at) p('clay must be fired: set atFor.clay'); if (['copper', 'bronze', 'iron', 'steel', 'glass'].includes(m) && !it.at) p(`${m} must be worked at a fire: set atFor.${m}`);
    cells.push({ label: it.id.slice(2), rows: it.art });
  }
}
if (out) {
  const tmp = path.join(require('os').tmpdir(), 'forms-' + process.pid + '.js');
  fs.writeFileSync(tmp, cells.map(c => `G.defIcon(${JSON.stringify('zz_' + c.label)}, ${JSON.stringify(c.rows)});`).join('\n'));
  cp.execFileSync('node', [path.join(root, 'tools/sheet.js'), 'icons', out, cells.map(c => 'zz_' + c.label).join(','), 'scale=4', 'width=1500'], { stdio: 'inherit', env: Object.assign({}, process.env, { EXTRA: tmp }) });
  fs.unlinkSync(tmp);
}
console.log(`${ids.length} forms, ${cells.length} different things.`);
if (bad.length) { console.log(bad.length + ' problem(s):'); bad.forEach(b => console.log('  ' + b)); process.exitCode = 1; } else console.log('No problems.');
