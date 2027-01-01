/* Checks that the invention list hangs together: every part exists, nothing needs a thing from a later age,
   there are no loops, and two people with bare hands can reach every single invention.
   node tools/check-catalog.js                      the game as it stands
   node tools/check-catalog.js research/A.json ...  the game with these research files laid over it */
'use strict';
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
require(path.join(root, 'js/00-core.js'));
require(path.join(root, 'js/10-catalog.js'));
if (fs.existsSync(path.join(root, 'js/11-recipes.js'))) require(path.join(root, 'js/11-recipes.js'));
if (fs.existsSync(path.join(root, 'js/13-more-items.js'))) require(path.join(root, 'js/13-more-items.js'));
const files = process.argv.slice(2);
const problems = [], notes = [];
const FIELDS = ['uses', 'with', 'at', 'needs', 'makes', 'spark', 'does', 'how', 'when', 'look', 'name'];
for (const f of files) {
  const data = JSON.parse(fs.readFileSync(f, 'utf8'));
  for (const id in data) {
    if (!G.INV[id]) { problems.push(`${f}: "${id}" is not in the catalogue`); continue; }
    for (const k of FIELDS) if (data[id][k] !== undefined) G.INV[id][k] = data[id][k];
  }
}
const isBuild = i => i && (i.kind === 'place' || i.kind === 'home');
const has = id => G.RAW[id] || G.INV[id];
for (const it of Object.values(G.INV)) {
  const p = m => problems.push(`${it.id}: ${m}`);
  const kinds = Object.keys(it.uses);
  if (!kinds.length) p('uses nothing');
  if (kinds.length > 4) p('uses more than 4 different things');
  for (const key of kinds) {
    if (!(it.uses[key] >= 1 && it.uses[key] <= 9 && Number.isInteger(it.uses[key]))) p(`odd amount for ${key}`);
    for (const id of G.either(key)) {
      if (!has(id)) { p(`uses unknown "${id}"`); continue; }
      if (G.INV[id] && G.INV[id].era > it.era && !G.either(key).some(k => G.RAW[k] || (G.INV[k] && G.INV[k].era <= it.era))) p(`uses ${id}, which comes from a later age`);
      if (isBuild(G.INV[id])) p(`uses up a building: ${id}`);
    }
  }
  if (it.with.length > 2) p('needs more than 2 tools');
  for (const id of it.with) {
    if (!has(id)) p(`with unknown "${id}"`);
    else if (G.INV[id] && G.INV[id].era > it.era) p(`is shaped with ${id}, which comes from a later age`);
    else if (isBuild(G.INV[id]) && id !== 'potters_wheel') p(`"with" names a building (${id}); put it in "at"`);
  }
  if (it.at !== null && !isBuild(G.INV[it.at])) p(`"at" must be a building or null, not "${it.at}"`);
  if (it.at && G.INV[it.at] && G.INV[it.at].era > it.era) p(`is made at ${it.at}, which comes from a later age`);
  for (const id of it.needs) {
    if (!G.INV[id]) p(`needs unknown "${id}"`);
    else if (G.INV[id].era > it.era) p(`needs ${id}, which comes from a later age`);
  }
}
/* reachability from bare hands */
const known = new Set(), level = {};
const power = role => { let m = 0; for (const id of known) { const t = G.INV[id].tool; if (t && t[role]) m = Math.max(m, t[role]); } return m; };
function rawOpen(id) {
  if (id === 'hide' || id === 'bone' || id === 'meat') return power('hunt') > 0;
  if (id === 'wool' || id === 'milk') return known.has('pen');
  if (id === 'ash') return known.has('campfire');
  return Object.values(G.NODE).some(n => n.gives[id] && (!n.gives[id].role || power(n.gives[id].role) >= (n.gives[id].power || 0.1)));
}
const open = id => G.RAW[id] ? rawOpen(id) : known.has(id);
let step = 0, grew = true;
const order = [];
while (grew) {
  grew = false; step++;
  const now = [];
  for (const it of Object.values(G.INV)) {
    if (known.has(it.id)) continue;
    if (Object.keys(it.uses).every(k => G.either(k).some(open)) && it.with.every(open) && (!it.at || known.has(it.at)) && it.needs.every(n => known.has(n))) now.push(it.id);
  }
  for (const id of now) { known.add(id); level[id] = step; grew = true; }
  if (now.length) order.push(now);
}
for (const it of Object.values(G.INV)) if (!known.has(it.id)) {
  const miss = [...Object.keys(it.uses).filter(k => !G.either(k).some(open)), ...it.with.filter(x => !open(x)), ...(it.at && !known.has(it.at) ? [it.at] : []), ...it.needs.filter(n => !known.has(n))];
  problems.push(`${it.id}: can never be reached (stuck on ${miss.join(', ')})`);
}
for (const r of Object.keys(G.RAW)) {
  const used = Object.values(G.INV).some(i => Object.keys(i.uses).some(k => G.either(k).includes(r)) || i.with.includes(r));
  if (!used && !G.RAW[r].food) notes.push(`raw "${r}" is never used`);
}
for (const it of Object.values(G.INV)) if (it.kind === 'part' && !Object.values(G.INV).some(i => Object.keys(i.uses).some(k => G.either(k).includes(it.id)))) notes.push(`part "${it.id}" is never used`);
if (process.env.ORDER) order.forEach((o, i) => console.log(`step ${i + 1}: ${o.join(', ')}`));
console.log(`${known.size} of ${Object.keys(G.INV).length} inventions can be reached, in ${order.length} steps.`);
notes.forEach(n => console.log('note: ' + n));
if (problems.length) { console.log(problems.length + ' problem(s):'); problems.forEach(p => console.log('  ' + p)); process.exitCode = 1; } else console.log('No problems.');
