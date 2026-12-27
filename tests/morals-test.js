/* Right and wrong: how it grows, what people do about it, what weighs on them, and what comes before the town.
   node tests/morals-test.js seed=1 years=40            from the very beginning, years flying by
   node tests/morals-test.js from=worlds/w1.txt days=60 flow=1       from a saved world, one day after the other (without flow the years fly by)
   more: limit=50 (seconds), stories=10, save=out.txt (to go on from there in another run), all=1 (every sentence that was written), cases=1 (what came before the town) */
'use strict';
const path = require('path'), fs = require('fs'), assert = require('assert'), o = { seed: 1, limit: 50, stories: 10 };
process.argv.slice(2).forEach(a => { const [k, v] = a.split('='); o[k] = k === 'from' || k === 'save' ? v : +v; }); if (!o.years && !o.days) o.years = 40;
for (const f of fs.readdirSync(path.join(__dirname, '../js')).sort()) if (/^([0-4]\d|50)-.*\.js$/.test(f)) require(path.join(__dirname, '../js', f));
if (o.from) { const text = fs.readFileSync(o.from, 'utf8'), w = JSON.parse(text); G.unpack(typeof w === 'string' ? w : text); } else G.newWorld({ seed: o.seed * 7919, her: 'Wren', him: 'Ash' });
G.S.flow = o.flow || G.C.LEAP; const DAY = G.C.DAY, KEYS = Object.keys(G.OUTLOOK), M = G._morals, t0 = Date.now(), first = G.stamp(), from = G.cal(), end = o.days ? null : G.inYears(o.years), stop = o.days ? G.S.tick + o.days * DAY : Infinity;

/* ---- what is written, and by whom ---- */
const bad = new Set(), story = new Map(), said = {}, chron = [], hole = s => /undefined|NaN|\{|\}|\[|\]| {2}|\u2014|\u2013|!|null|\bmany\b.*\bmany\b/.test(s) || !/[.?\u201d]$/.test(s.trim());
const tell = (id, s) => { if (!story.has(id)) story.set(id, []); story.get(id).push([G.stamp(), s]); };
G.on('thought', e => { if (!/^mo_/.test(e.icon)) return; if (hole(e.text)) bad.add(e.text); said[e.text.slice(0, 200)] = (said[e.text.slice(0, 200)] || 0) + 1; tell(e.who, e.text); if (o.all) console.log(G.stamp().padEnd(16), e.name.padEnd(9), e.icon.padEnd(9), e.text); });
G.on('log', e => { if (e.kind !== 'moral') return; if (hole(e.text)) bad.add(e.text); chron.push([G.stamp(), e.text]); e.who.forEach(id => tell(id, '(for all to hear) ' + e.text)); });

/* ---- what they do ---- */
const n = { deeds: 0, days: 0, good: {}, wrong: {}, fine: 0, weigh: 0, minded: 0, minds: 0, out: 0, turned: 0, whispered: 0, known: 0, judged: {}, heed: 0, acts: 0 }, ids = new Set(), deed = G.deed;
G.deed = (p, k, to, more) => { const g = deed(p, k, to, more); if (more && more.quiet) return g; n.deeds++; const w = M.deeds[k].bad && k !== 'hid'; (w ? n.wrong : n.good)[k] = ((w ? n.wrong : n.good)[k] || 0) + 1; if (w && g >= -0.07) n.fine++; return g; };
G.on('moral', e => { if (e.what === 'outlook') n.out++; else if (e.what === 'case') n.known++; else if (e.what === 'verdict') n.judged[e.case.verdict] = (n.judged[e.case.verdict] || 0) + 1; });
const still = new Map(), was = new Map();
function look() {                                                              // once a day: is everything in order?
  const S = G.S; if (S.moralSince === undefined) return;                      // the first morning is still to come
  S.people.forEach(p => {
    const a = G.age(p); if (a >= 5) n.days++; if (a >= 12 && p.moral) { n.minds++; if (p.guilt > 15) n.minded++; }
    if (p.moral) KEYS.forEach(k => assert(p.moral[k] >= 0 && p.moral[k] <= 100, `${p.name} ${k} ${p.moral[k]}`)); assert(a < 5.2 || p.moral || p.at || p.guest || p.leaving || S.tick - (p.arrived || 0) < DAY, p.name + ' is ' + a.toFixed(1) + ' and has no idea of right and wrong');
    assert(p.guilt === undefined || (p.guilt >= 0 && p.guilt <= 100), p.name + ' guilt ' + p.guilt); assert(!p.deeds || (p.deeds.length <= 6 && p.deeds.every(d => M.deeds[d.k] && d.good >= -1 && d.good <= 1 && d.t <= S.tick)), 'deeds of ' + p.name);
    assert(!p.outlook || (G.OUTLOOK[p.outlook] && a > 15), p.name + ' ' + p.outlook + ' at ' + a.toFixed(1)); assert(!p.heed || S.tick - p.heed.end < DAY * 1.1, p.name + ' still means to ' + JSON.stringify(p.heed)); assert(!(p.shunned > S.tick + DAY * 6), 'shunned for too long');
    const c = G.moralsOf(p); if (c) { assert(Array.isArray(c.deeds) && c.words); [c.words].concat(c.deeds).forEach(s => { if (/undefined|NaN|\{|\}| {2}/.test(s)) bad.add('card: ' + s); }); }
    if (p.outlook && was.get(p.id) && was.get(p.id) !== p.outlook) n.turned++; if (p.outlook) was.set(p.id, p.outlook);
  });
  S.cases.forEach(x => { assert(/^(whispered|known|judged)$/.test(x.state), x.state); assert(x.state !== 'judged' || x.verdict, 'judged without a verdict'); if (!ids.has(x.id)) { ids.add(x.id); n.whispered++; } }); assert(S.cases.length < 60);
}
function moving() {                                                            // every half hour or so: does anybody stand around in the same act forever?
  G.S.people.forEach(p => { if (!p.act) return; n.acts++; if (p.act.type === 'heed') n.heed++; const q = still.get(p.id); if (!q || q[0] !== p.act || q[2] !== p.act.i || p.at || p.pose === 'sleep' || Math.abs(p.x - q[3]) + Math.abs(p.y - q[4]) > 4) still.set(p.id, [p.act, G.S.tick, p.act.i, p.x, p.y]); /* a long way is no standstill */ else assert(G.S.tick - q[1] < 520 || /^(fight|hide|meet|sleep)$/.test(p.act.type), `${p.name}: ${p.act.label} for ${G.S.tick - q[1]} ticks`); });
}
const cpu = process.cpuUsage(), tick0 = G.S.tick;
while (G.S.tick < stop && (end === null || G.cal() < end) && Date.now() - t0 < o.limit * 1000) { G.tick(); if (G.S.tick % 30 === 0) moving(); if (G.S.tick % DAY === 100) look(); }

const u = process.cpuUsage(cpu), spent = (u.user + u.system) / 1000 / Math.max(1, G.S.tick - tick0);

/* ---- saving and loading ---- */
const S0 = G.S, keep = () => JSON.stringify([G.S.people.map(p => [p.id, p.moral, p.outlook, p.guilt, p.rue, p.shy, p.deeds, p.heed, p.word, p.tell, p.toil, p.shunned, p.hoard, p.charm, p.seer, p.foster]), G.S.cases, G.S.towns.map(t => [t.omen, t.chill]), G.S.faiths.map(f => f.leans), G.S.moralSince, G.S.moralAt]);
const text = G.pack(), a = JSON.stringify(JSON.parse(keep(), (k, v) => typeof v === 'number' && v % 1 ? Math.round(v * 1000) / 1000 : v)); if (o.save) fs.writeFileSync(o.save, JSON.stringify(text));
G.unpack(text); assert.strictEqual(keep(), a, 'saving and loading changed something'); { const again = G.pack(); G.unpack(again); assert.strictEqual(G.pack(), again, 'the second save is not the first one'); } for (let i = 0; i < DAY * 2; i++) G.tick(); look();

/* ---- what it comes to ---- */
const S = G.S, years = (G.cal() - from) / DAY / 365, lived = n.days, sum = x => Object.values(x).reduce((p, q) => p + q, 0), show = x => Object.entries(x).sort((p, q) => q[1] - p[1]).map(([k, v]) => k + ' ' + v).join(', ');
const count = list => { const c = {}; KEYS.forEach(k => c[k] = 0); let no = 0; list.forEach(p => { if (p.outlook) c[p.outlook]++; else no++; }); return KEYS.map(k => k + ' ' + String(c[k]).padStart(2)).join('  ') + '   not sure ' + no; };
console.log(`${first} to ${G.stamp()}, ${S.people.length} people, ${S.towns.length} towns, ${spent.toFixed(2)} ms of work per tick, ${(text.length / 1024).toFixed(0)} KB`);
S.towns.forEach(t => { const l = S.people.filter(p => p.town === t.id && G.age(p) >= 16), m = KEYS.map(k => [k, l.reduce((q, p) => q + (p.moral ? p.moral[k] : 0), 0) / Math.max(1, l.length)]).sort((p, q) => q[1] - p[1]); console.log(`  ${t.name.padEnd(14)} ${count(l)}   on the whole: ${m.slice(0, 2).map(q => q[0] + ' ' + q[1].toFixed(0)).join(', ')}, least ${m[6][0]} ${m[6][1].toFixed(0)}  (${t.rule ? t.rule.kind : 'nobody decides'}${G.omenOf(t) ? '; ' + G.omenOf(t) : ''})`); });
console.log(`  ${'all'.padEnd(14)} ${count(S.people.filter(p => G.age(p) >= 16))}`);
console.log(`a noticeable deed per person every ${(lived / n.deeds).toFixed(1)} days. ${sum(n.good)} they were glad about, ${sum(n.wrong)} of the other kind (${n.fine} of them did not feel wrong). A bad conscience: one in ${(n.minds / Math.max(1, n.minded)).toFixed(1)}. Errands take ${(100 * n.heed / n.acts).toFixed(1)}% of the time.`);
console.log(`  ${show(n.good)}\n  ${show(n.wrong)}`);
console.log(`minds made up ${n.out}, changed ${n.turned}. Seen by somebody ${n.whispered}, before the town ${n.known}${n.known ? ` (one every ${(years / n.known).toFixed(1)} years)` : ` in ${years.toFixed(1)} years`}: ${show(n.judged) || 'none'}. In the chronicle ${chron.length}.`);
if (o.cases) chron.forEach(q => console.log('  ' + q[0].padEnd(17) + q[1]));
/* ten short lives of a conscience: whoever has the most different things to tell */
const lives = [...story].map(([id, l]) => [id, l, new Set(l.map(q => q[1].slice(0, 18))).size + (l.some(q => /for all/.test(q[1])) ? 6 : 0)]).filter(q => G.person(q[0])).sort((p, q) => q[2] - p[2]).slice(0, o.stories);
lives.forEach(([id, l]) => { const p = G.person(id), c = p.died === undefined ? G.moralsOf(p) : null, step = Math.max(1, l.length / 7), pick = []; for (let i = 0; i < l.length && pick.length < 7; i += step) pick.push(l[Math.floor(i)]); console.log(`\n${p.name}, ${p.died === undefined ? Math.floor(G.age(p)) + '. ' + (c && c.text ? c.text + '. ' : '') + (c ? c.words + '.' : '') : 'who is gone.'}`); pick.forEach(q => console.log('  ' + q[0].padEnd(17) + q[1])); });
const often = Object.entries(said).sort((p, q) => q[1] - p[1]).slice(0, 3); console.log(`\n${Object.keys(said).length} different sentences; the most frequent one came ${often[0] ? often[0][1] : 0} times.`);
if (bad.size) { console.log(bad.size + ' text(s) with holes:\n  ' + [...bad].slice(0, 12).join('\n  ')); process.exitCode = 1; } else console.log('All words filled in. Values in range, nobody stuck, and a saved world comes back the same.');
