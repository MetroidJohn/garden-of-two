/* Turns the research files into js/11-recipes.js, the final recipes and the words on every card, and design/sources.md, where it all comes from.
   node tools/merge-recipes.js */
'use strict';
const fs = require('fs'), path = require('path'), root = path.join(__dirname, '..');
require(path.join(root, 'js/00-core.js')); require(path.join(root, 'js/10-catalog.js'));
const files = fs.readdirSync(path.join(root, 'research')).filter(f => f.endsWith('.json')).sort(), all = {}, src = {};
for (const f of files) { const d = JSON.parse(fs.readFileSync(path.join(root, 'research', f), 'utf8')); for (const id in d) { if (!G.INV[id]) { console.log(`skipped unknown ${id} in ${f}`); continue; } all[id] = d[id]; src[id] = d[id].src || []; } }
const q = s => JSON.stringify(s), obj = o => '{ ' + Object.keys(o).map(k => (/^\w+$/.test(k) ? k : q(k)) + ': ' + o[k]).join(', ') + ' }', arr = a => '[' + (a || []).map(q).join(', ') + ']';
let out = `/* Garden of Two \u2014 what every invention is really made of, and the words on its card.
   Written from research into archaeology and craft history (sources: design/sources.md). uses: used up. with: the tool that
   shapes it. at: where it is made. needs: know-how it grew from. spark: the thought, in their own words. how, when: our own history. */
(function () {
  function r(id, uses, tools, at, needs, makes, spark, does, how, when) {
    var i = G.INV[id];
    i.uses = uses; i.with = tools; i.at = at; i.needs = needs; i.makes = makes; i.spark = spark; i.does = does; i.how = how; i.when = when;
  }
`;
for (const id of Object.keys(G.INV)) {
  const d = all[id]; if (!d) continue;
  out += `  r(${q(id)}, ${obj(d.uses)}, ${arr(d.with)}, ${d.at ? q(d.at) : 'null'}, ${arr(d.needs)}, ${d.makes || 1},\n    ${q(d.spark)},\n    ${q(d.does)}, ${q(d.how)}, ${q(d.when)});\n`;
}
out += '})();\n';
fs.writeFileSync(path.join(root, 'js/11-recipes.js'), out);
fs.writeFileSync(path.join(root, 'design/sources.md'), '# Where the recipes come from\n\n' + Object.keys(G.INV).filter(id => src[id] && src[id].length).map(id => `- **${G.INV[id].name}**: ${src[id].join(' , ')}`).join('\n') + '\n');
console.log(`${Object.keys(all).length} of ${Object.keys(G.INV).length} inventions have their research. Still missing: ${Object.keys(G.INV).filter(id => !all[id]).length}`);
