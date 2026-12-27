/* Lets worlds live without a screen and reports how they fare.
   node tests/run-sim.js seeds=5 years=30 [first=1] [story=1] [days=1] [flow=1: every day of the year is lived; 7: weeks fly by; without it years fly by]   story prints the log, days prints one line per day at the start */
'use strict';
const path = require('path'), fs = require('fs');
const opt = {}; process.argv.slice(2).forEach(a => { const [k, v] = a.split('='); opt[k] = +v; });
const seeds = opt.seeds || 3, years = opt.years || 20, first = opt.first || 1;
for (const f of fs.readdirSync(path.join(__dirname, '../js')).sort()) if (/^([0-4]\d|50)-.*\.js$/.test(f)) require(path.join(__dirname, '../js', f));
require('./land-shim.js');
const C = G.C, rows = [];
for (let s = first; s < first + seeds; s++) {
  const t0 = Date.now();
  G.newWorld({ seed: s * 7919, her: 'Wren', him: 'Ash' });
  const S = G.S, marks = {}, doing = {}, n0 = {}; let maxPop = 0; S.flow = opt.flow || C.LEAP;
  const end = years * C.YEAR * C.DAY;
  let worst = 0;
  while (G.cal() < end && G.S.people.length) {
    const a = opt.time ? process.hrtime.bigint() : 0n;
    G.tick();
    if (opt.time) worst = Math.max(worst, Number(process.hrtime.bigint() - a) / 1e6);
    if (S.tick % 24 === 0) S.people.forEach(p => { if (p.act) { const k = p.act.type; doing[k] = (doing[k] || 0) + 1; } });
    if (S.tick % C.DAY === 0) {
      maxPop = Math.max(maxPop, S.people.length);
      const d = G.date();
      if (opt.days && d.days <= opt.days) { const c = G.comfort(); console.log(G.stamp(), 'people', S.people.length, 'known', Object.keys(S.known).length, 'comfort', JSON.stringify(c), 'stock', Object.entries(S.stock).map(([k, v]) => k + ':' + v).join(' ')); }
      if (G.today().newYear && [2, 3, 6, 11, 21, 31, 51, 76, 101, 126, 151, 201, 301].includes(d.year)) { const h = {}; S.builds.forEach(b => { const it = G.item(b.k); if (it && it.beds) h[b.k] = (h[b.k] || 0) + 1; }); marks[d.year - 1] = [Object.keys(S.known).length, S.people.length, G.era().id + ' ' + Object.keys(h).map(k => h[k] + k.split('_')[0]).join('+')]; }
    }
  }
  if (opt.laws) { S.log.filter(e => /^(rule|law|row|peace|pact|town|discover)$/.test(e.kind)).forEach(e => console.log((G.stamp(e.t) + '              ').slice(0, 16), e.kind.padEnd(8), e.text)); console.log('   ties: ' + Object.values(S.ties).map(t => G.town(t.a).name + '/' + G.town(t.b).name + ' ' + t.warmth + ' ' + t.pacts.map(p => p.id).join('+')).join('; ')); }
  if (opt.story) S.log.forEach(e => console.log((G.stamp(e.t) + '            ').slice(0, 17), e.big ? '*' : ' ', e.text));
  if (S.towns.length > 1 || opt.places) console.log('   towns: ' + S.towns.map(t => t.name + ' ' + S.people.filter(p => p.town === t.id).length + ' people since ' + G.stamp(t.founded).split(',')[0] + ', ' + S.builds.filter(b => b.town === t.id).length + ' buildings').join('; ') + '.  trips now: ' + (S.trips || []).map(t => t.why + ' ' + t.k + ' ' + t.st).join(', ') + '.  lands: ' + S.lands.map(l => l.name + ' (' + l.kind + ', ' + G.stamp(l.tick).split(',')[0] + ')').join(', ') + '.  sites ' + (S.sites || []).length);
  const own = Object.keys(S.known).filter(k => k.startsWith('o_')).length;
  const total = Object.values(doing).reduce((a, b) => a + b, 0) || 1;
  console.log(`seed ${s}: ${G.stamp()}  people ${S.people.length} (most ${maxPop})  died ${S.gone.length}  known ${Object.keys(S.known).length} (${own} their own)  ${G.era().name}  ${((Date.now() - t0) / 1000).toFixed(1)} s  save ${(G.pack().length / 1024).toFixed(0)} KB  asks ${S.asks.length}` + (opt.time ? `  slowest tick ${worst.toFixed(1)} ms` : ''));
  console.log('   by year [known, people, age]: ' + Object.entries(marks).map(([y, m]) => y + ':' + m.join('/')).join('  '));
  console.log('   time spent: ' + Object.entries(doing).sort((a, b) => b[1] - a[1]).map(([k, v]) => k + ' ' + (v / total * 100).toFixed(0) + '%').join(', '));
  if (opt.missing) console.log('   not yet known: ' + Object.keys(G.INV).filter(k => !S.known[k]).join(' '));
}
if (opt.voices) { console.log('--- thoughts'); G.S.thoughts.slice(-opt.voices).forEach(e => console.log(G.stamp(e.t), e.name + ':', e.text, e.then ? ' >> ' + e.then : '')); console.log('--- talks'); G.S.talks.slice(-opt.voices).forEach(t => console.log(G.stamp(t.t), t.topic, t.lines.map(l => (l[0] === t.a ? t.names[0] : t.names[1]) + ': ' + l[1]).join(' / '))); }
