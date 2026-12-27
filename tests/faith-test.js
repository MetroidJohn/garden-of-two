/* How people come to believe.   node tests/faith-test.js seed=1 years=60 [flow=1] [from=save.txt] [story=1] */
'use strict';
const path = require('path'), fs = require('fs'), o = { seed: 1, years: 60 }; process.argv.slice(2).forEach(a => { const [k, v] = a.split('='); o[k] = k === 'from' ? v : +v; });
for (const f of fs.readdirSync(path.join(__dirname, '../js')).sort()) if (/^([0-4]\d|50)-.*\.js$/.test(f)) require(path.join(__dirname, '../js', f));
G.newWorld({ seed: o.seed * 7919, her: 'Wren', him: 'Ash' }); if (o.from) G.unpack(JSON.parse(fs.readFileSync(o.from, 'utf8')));
G.S.flow = o.flow || G.C.LEAP; const end = G.inYears(o.years), marks = [], t0 = Date.now(), topics = {}, bad = new Set(); let rites = 0, went = 0, seenRites = new Set(), y0 = G.date().year;
while (G.cal() < end) {
  G.tick(); const S = G.S, t = S.tick % 480;
  if (t === 470) { (S.rites || []).forEach(r => { if (!seenRites.has(r.id)) { seenRites.add(r.id); rites++; went += r.who.length; } }); }
  if (t === 30 && G.today().newYear && (G.date().year - y0) % 10 === 0) { const n = S.people.filter(p => G.age(p) >= 14); marks.push(G.date().year + ': ' + S.faiths.filter(f => S.people.some(p => p.faith && p.faith.id === f.id)).length + ' faiths, ' + n.filter(p => p.faith).length + ' of ' + n.length + ' believe'); }
}
const S = G.S; S.faiths.forEach(f => { [f.name, f.from, f.about, f.rite.name, f.rite.what].concat(f.tenets).forEach(s => { if (!s || /undefined|\{|\}|  /.test(s)) bad.add(f.key + ': ' + s); }); });
S.faiths.forEach(f => { const m = S.people.filter(p => p.faith && p.faith.id === f.id); console.log(`${G.stamp(f.born)}  ${f.name} [${f.key}] by ${f.founderName}, now ${m.length} people, depth ${Math.round(m.reduce((n, p) => n + p.faith.depth, 0) / (m.length || 1))}${f.place ? ', has a place' : ''}${f.splitFrom ? ', a branch' : ''}`); if (o.story) console.log('     ' + f.from + ' ' + f.about + '\n     ' + f.tenets.join(' / ') + '\n     ' + f.rite.name + ': ' + f.rite.what); });
if (o.story) S.log.filter(e => e.kind === 'faith').slice(-18).forEach(e => console.log(G.stamp(e.t).padEnd(16), e.text));
console.log(marks.join(' | ')); console.log(`${rites} gatherings with ${(went / (rites || 1)).toFixed(1)} people on average; thoughts about it: ${S.thoughts.filter(t => /^sy_/.test(t.icon)).length}; words for the panel: ${[...new Set(S.people.map(p => (G.faithOf(p) || {}).words).filter(Boolean).map(w => w.replace(/(the|The) [A-Z].*/, '...')))].join(' | ')}`);
console.log(`${G.stamp()}, ${S.people.length} people, ${((Date.now() - t0) / 1000).toFixed(0)} s, ${(G.pack().length / 1024).toFixed(0)} KB. ${[...bad].join('\n') || 'All words filled in.'}`);
