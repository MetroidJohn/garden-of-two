/* Notes from outside, dreamed at night.   node tests/dream-test.js */
'use strict';
const path = require('path'), fs = require('fs'), assert = require('assert');
for (const f of fs.readdirSync(path.join(__dirname, '../js')).sort()) if (/^([0-4]\d|50)-.*\.js$/.test(f)) require(path.join(__dirname, '../js', f));
require('./land-shim.js');
const cases = [['Build a boat', 'canoe'], ['You look cold. Try a fire?', 'fire'], ['go to the MOON!', 'moon'], ['be kind to each other', null], ['xyzzy', null], ['a basket would help you carry', 'basket'], ['<b>smartphone</b>', 'phone']];
let ok = 0;
for (const [text, about] of cases) {
  G.newWorld({ seed: 77, her: 'Wren', him: 'Ash' });
  const p = G.S.people[1];
  while (G.S.tick < 300) G.tick();
  const d = G.sendDream(p, text);
  assert.strictEqual(d.state, 'waiting');
  const seen = new Set();
  while (G.S.tick < 2.2 * G.C.DAY && p.dream.state !== 'dreamt') { G.tick(); seen.add(p.dream.state); }
  assert.strictEqual(p.dream.state, 'dreamt', 'dreamed within two nights: ' + text);
  for (let i = 0; i < 2400 && p.dreamIdea; i++) G.tick(); for (let i = 0; i < 60; i++) G.tick();
  const idea = G.S.projects.find(q => q.by === p.id && q.first);
  console.log(`"${text}" -> ${p.name} dreamed of ${p.dream.saw}. Woke with: ${p.dream.became || 'nothing in particular'}${idea ? '. Working on ' + idea.what + (idea.toward ? ' toward ' + idea.toward : '') + '. ' + idea.why : ''}`);
  ok++;
}
/* Claude's own reading arrives before the night */
G.newWorld({ seed: 78 }); const p = G.S.people[0]; while (G.S.tick < 200) G.tick();
G.sendDream(p, 'make something to keep rain off'); assert(G.dreamMeans(p, { saw: 'a roof that walked wherever she walked', want: 'warmth', id: 'reed_cape' }));
while (p.dream.state !== 'dreamt') G.tick(); for (let i = 0; i < 12000 && p.dreamIdea; i++) G.tick();          /* she may have an idea of her own first */ for (let i = 0; i < 60; i++) G.tick();
console.log('with Claude:', p.dream.saw, '->', p.dream.became); assert(p.dream.became);
/* saving and loading in the middle of it all changes nothing */
const text = G.pack(), before = G.S.people.map(q => q.name + q.x.toFixed(1)).join(); G.unpack(text); assert.strictEqual(G.S.people.map(q => q.name + q.x.toFixed(1)).join(), before); for (let i = 0; i < 2000; i++) G.tick();
console.log(ok + ' notes dreamed. Saved size on day 3: ' + (text.length / 1024).toFixed(0) + ' KB. All good.');
