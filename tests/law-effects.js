/* Does every law do what it says? The same world twice, with all laws and with none, side by side.   node tests/law-effects.js save.txt [days=40] [flow=45.6] */
'use strict';
const path = require('path'), fs = require('fs'), save = fs.readFileSync(process.argv[2], 'utf8'), o = { days: 40, flow: 0 }; process.argv.slice(3).forEach(a => { const [k, v] = a.split('='); o[k] = k === 'only' ? v.split(',') : +v; });       // only=quiet,wake: just these
for (const f of fs.readdirSync(path.join(__dirname, '../js')).sort()) if (/^([0-4]\d|50)-.*\.js$/.test(f)) require(path.join(__dirname, '../js', f));
const BOOK = ['share', 'trees', 'quiet', 'water', 'old', 'day', 'guests', 'measure', 'school', 'word', 'books', 'healers', 'smoke', 'lights', 'trades', 'own', 'tenth', 'open', 'watch', 'market', 'many', 'holy', 'arms'], births = [];
G.on('birth', e => births.push(e));
function run(on) {
  let text = JSON.parse(save); G.unpack(typeof text === 'string' ? text : save); G.S.flow = o.flow || G.C.LEAP; const S = G.S, m = {}, add = (k, v, n) => { m[k] = m[k] || [0, 0]; m[k][0] += v; m[k][1] += n === undefined ? 1 : n; };
  births.length = 0; const laws = new Map(); let nodes0 = 0;
  S.towns.forEach(t => {
    G.enterTown(t); if (!t.rule) G.politics.begin(t, 'council', 'first'); if (!t.rule) return; t.reserve = {}; t.rule.laws = []; const p = G.politics.adults(t)[0], l = [];
    if (on && p) { (o.only ? o.only.filter(id => G.LAW[id]) : BOOK).forEach(id => l.push({ id, tick: S.tick, by: p.id, name: p.name })); Object.keys(G.WAYS).filter(k => !o.only || o.only.includes(k)).forEach(k => { const w = G.WAYS[k].make(t, p); if (w) { w.own = k; w.id = 'own' + G.id(); w.tick = S.tick; w.by = p.id; w.name = p.name; if (k === 'spare') { w.x = 'berry'; w.n = G.date().season < 3 ? G.date().season : 0; } if (k === 'tame') w.x = 'rabbit'; if (k === 'care') w.x = ['iron_tools', 'bronze_tools', 'copper_axe', 'stone_axe'].find(q => S.stock[q]) || w.x; l.push(w); } }); }
    laws.set(t.id, l);
  }); G.enterTown(G.town(G.focus));
  const kids = S.people.filter(p => G.age(p) >= 3 && G.age(p) < 13), sum = p => Object.values(p.skill).reduce((a, b) => a + b, 0), k0 = new Map(kids.map(p => [p.id, sum(p)])), trade0 = new Map(S.people.filter(p => G.age(p) >= 18 && p.trade).map(p => [p.id, [p.trade, p.skill[p.trade] || 0, sum(p)]])), worn0 = Object.values(S.worn || {}).reduce((a, b) => a + b, 0), kept0 = S.log.length;
  const acts = new WeakMap(), worn = Object.assign({}, S.worn);
  const WORK = /^(gather|make|build|farm|mend|plant|water|hunt|carry|explore|deliver|repair)$/;
  for (let i = 0; i < o.days * 480; i++) {
    G.tick(); const t = S.tick % 480, d = G.date();
    if (t === 300) S.towns.forEach(q => { const l = laws.get(q.id); if (q.rule && l) { q.rule.laws = l.slice(); q.rule.low = undefined; } if (!l) laws.set(q.id, []); q.lawAt = S.tick; q.reviewAt = S.tick; });
    if (t === 16) S.people.forEach(p => { if (G.age(p) >= 14 && !p.at) { add('rest at dawn', p.need.rest); add('joy in the morning', p.need.joy); } });
    if (t % 20 === 10 && t > 60 && t < 330) S.people.forEach(p => { if (p.at || G.age(p) < 14 || !p.act) return; const w = WORK.test(p.act.type) ? 1 : 0; add(G.age(p) > 70 ? 'work past seventy' : d.days % 7 === 6 ? 'work on the seventh day' : 'work on other days', w); if (d.days % 8 === 3 && t < 190) add('at the market on market day', p.act.type === 'market' ? 1 : 0); if (d.days % 9 === 4 && t < 160) add('with spears on the ninth morning', p.act.type === 'drill' ? 1 : 0); });
    if (t % 20 === 0 && t > 330) S.people.forEach(p => { if (p.at || !p.act || G.age(p) < 5) return; add('evenings together at the fire', p.act.type === 'together' ? 1 : 0); if (t > 430 || t < 14) add('awake with a light at night', p.act.type === 'watch' ? 1 : 0); add('at the gathering', p.act.type === 'rite' ? 1 : 0); });
    if (t % 3 === 0) S.people.forEach(p => { if (!p.act || acts.get(p) === p.act) return; acts.set(p, p.act); if (p.act.type === 'hunt') add('of all hunts, those for rabbits', /rabbit/.test(p.act.label) ? 1 : 0); const l = (laws.get(p.town) || []).find(q => q.own === 'spare'); if (p.act.type === 'gather' && G.date().season === (l ? l.n : 1)) add('berries picked in their season', /berr/.test(p.act.label) ? 1 : 0); });
    if (t % 5 === 0) for (const k in S.worn) { if (S.worn[k] > (worn[k] || 0)) add(/axe|tools/.test(k) ? 'axes and tools used up' : 'other tools used up', S.worn[k] - (worn[k] || 0), 0); worn[k] = S.worn[k]; }
    if (t === 240) S.people.forEach(p => { if (G.age(p) >= 14 && !p.at) { add('rested at noon', p.need.rest); add('food at noon', p.need.food); } });
    if (t === 440) S.towns.forEach(q => { add('towns with dark lamps for the stars', q.dark === d.days ? 1 : 0); add('portions put aside', Object.values(q.reserve || {}).reduce((a, b) => a + b, 0)); G.enterTown(q); add('food gone bad a day', q.spoiled && S.tick - q.spoiled.tick < 480 ? q.spoiled.n : 0); G.enterTown(G.town(G.focus)); });
    if (t === 200) S.people.forEach(p => { if (G.age(p) >= 14) { add('sick', p.sick ? 1 : 0); add('company', p.need.company); add('bond', Object.values(p.bond).reduce((a, b) => a + b, 0) / Math.max(1, Object.keys(p.bond).length)); } });
  }
  kids.forEach(p => { if (G.byId(S.people, p.id)) add('what children learned', sum(p) - k0.get(p.id)); }); trade0.forEach((v, id) => { const p = G.byId(S.people, id); if (p) add('better at their own trade', (p.skill[v[0]] || 0) - v[1]); });
  ['axes and tools used up', 'other tools used up'].forEach(k => { if (m[k]) m[k][1] = 1; }); add('births', births.length); add('children with an old name', births.filter(e => S.gone.some(q => q.name === e.p.name && q.born < e.p.born)).length, Math.max(1, births.length)); add('days for somebody who is gone', S.log.filter(e => /\u2019s day/.test(e.text)).length);
  return m;
}
const t0 = Date.now(), a = run(false), b = run(true), f = v => v === undefined ? '-' : (v[0] / Math.max(1, v[1])).toFixed(3);
Object.keys(Object.assign({}, a, b)).sort().forEach(k => console.log(k.padEnd(42), 'without', f(a[k]).padStart(9), '  with', f(b[k]).padStart(9), a[k] && b[k] && a[k][0] ? '  x' + ((b[k][0] / b[k][1]) / (a[k][0] / a[k][1])).toFixed(2) : ''));
console.log(((Date.now() - t0) / 1000).toFixed(0) + ' s');
