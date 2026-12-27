/* What becomes of people when they grow in number: who decides, which groups there are, what they want and get.   node tests/politics-test.js seed=1 years=70 [flow=1] [from=save.txt] [story=1] */
'use strict';
const path = require('path'), fs = require('fs'), o = { seed: 1, years: 70, limit: 55 }; process.argv.slice(2).forEach(a => { const [k, v] = a.split('='); o[k] = k === 'from' || k === 'save' ? v : +v; });
for (const f of fs.readdirSync(path.join(__dirname, '../js')).sort()) if (/^([0-4]\d|50)-.*\.js$/.test(f)) require(path.join(__dirname, '../js', f));
G.newWorld({ seed: o.seed * 7919, her: 'Wren', him: 'Ash' }); const none = G.S.towns.every(t => !t.rule) && !(G.S.sides || []).length; if (o.from) G.unpack(JSON.parse(fs.readFileSync(o.from, 'utf8')));
G.S.flow = o.flow || G.C.LEAP; const n = { rule: 0, how: {}, law: 0, own: 0, gone: 0, side: 0 }, kinds = {}, talk = {}, acts = {}, bad = new Set(), t0 = Date.now(), end = G.inYears(o.years), start = G.date().year;
const check = s => { if (/undefined|NaN|\{|\}|  |\u2014|null|\[object/.test(s)) bad.add(s.slice(0, 200)); };
G.on('rule', e => { n.rule++; n.how[e.how || '-'] = (n.how[e.how || '-'] || 0) + 1; }); G.on('law', e => { if (e.gone) n.gone++; else { n.law++; if (e.own) n.own++; } }); G.on('side', () => n.side++);
G.on('thought', e => check(e.text + ' ' + e.then)); let seen = 0;
while (G.cal() < end && Date.now() - t0 < o.limit * 1000) {
  G.tick(); const S = G.S;
  if (S.tick % 24 === 0) S.people.forEach(p => { if (p.act && /^(meet|drill|fight|hide|worship)$/.test(p.act.type)) acts[p.act.type] = (acts[p.act.type] || 0) + 1; if (p.act && p.act.talk && p.act.n === 1) talk[p.act.talk.topic] = (talk[p.act.talk.topic] || 0) + 1; });
  if (S.tick % 480 === 0) S.towns.forEach(t => { const k = t.rule ? t.rule.kind : 'nobody'; kinds[k] = (kinds[k] || 0) + 1; });
  if (S.log.length > seen) { S.log.slice(seen).forEach(e => check(e.text)); seen = S.log.length; } else if (S.log.length < seen) seen = S.log.length;
}
const S = G.S, first = S.log.filter(e => e.kind === 'rule')[0];
if (o.story) S.log.filter(e => ['rule', 'side', 'feud', 'grudge', 'idol'].indexOf(e.kind) >= 0 || (e.kind === 'law' && e.big) || (e.kind === 'town')).slice(-o.story * 40).forEach(e => console.log(G.stamp(e.t).padEnd(16), e.kind.padEnd(6), e.text.slice(0, 330)));
S.towns.forEach(t => { const r = t.rule; console.log(`\n${t.name}: ${S.people.filter(p => p.town === t.id).length} people, ${r ? G.RULE[r.kind].name + ' since ' + G.date(r.since).year + ', content ' + Math.round(r.trust) : 'nobody decides'}; ${r ? r.laws.length : 0} laws. What matters: ${G.spiritRanked(t, 8).slice(0, 3).map(q => q.word + ' ' + Math.round(q.n)).join(', ')}. Groups: ${G.sidesIn(t).map(s => s.name + ' ' + G.membersOf(s, t).length + (G.sideWants(s, t) ? ' (' + G.sideWants(s, t).words + ')' : '')).join('; ') || 'none'}`); });
console.log(`\nyear one without anybody who decides, without law or group: ${none}. First: ${first ? G.stamp(first.t) + ' ' + first.text.slice(0, 120) : '-'}`);
console.log(`Ways of deciding, in town-days: ${JSON.stringify(kinds)}. Changes: ${JSON.stringify(n.how)}. Laws ${n.law} (${n.own} own), struck ${n.gone}. Groups ${(S.sides || []).length}. Acts ${JSON.stringify(acts)}. Talk about it: ${JSON.stringify(Object.keys(talk).filter(k => /^(yes|no)_|side|mood|grudge|insult|sorry|feud|idol|promise/.test(k)).reduce((m, k) => { const q = k.replace(/_.*/, ''); m[q] = (m[q] || 0) + talk[k]; return m; }, {}))}`);
console.log(`${start} to ${G.stamp()}, ${S.people.length} people, ${S.towns.length} towns, wars ${S.wars.length}, ${((Date.now() - t0) / 1000).toFixed(0)} s, ${(G.pack().length / 1024).toFixed(0)} KB. ${[...bad].slice(0, 6).join('\n') || 'All words filled in.'}`);
if (o.save) fs.writeFileSync(o.save, JSON.stringify(G.pack()));
