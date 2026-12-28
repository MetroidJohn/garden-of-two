/* Jobs and deals (js/49-trades.js): every word there is, every kind of deal and of payment, everything that can come in between, saving in the middle, old worlds, and a village from its
   first deal to its first master.   node tests/trades-test.js [part=words,kinds,stops,save,old,village] [seed=1] [years=60] [cpu=40] [world=../worlds/w5.txt] */
'use strict';
const path = require('path'), fs = require('fs'), assert = require('assert'), o = { part: 'words,kinds,stops,save,old,village', seed: 1, years: 60, cpu: 40, world: path.join(__dirname, '../../worlds/w5.txt') };
process.argv.slice(2).forEach(a => { const [k, v] = a.split('='); o[k] = /^(part|world)$/.test(k) ? v : +v; });
for (const f of fs.readdirSync(path.join(__dirname, '../js')).sort()) if (/^([0-4]\d|50)-.*\.js$/.test(f)) require(path.join(__dirname, '../js', f));
const C = G.C, DAY = C.DAY, T = G._trades, W = G.DEALWORDS, bad = new Set(), OPEN = { asked: 1, agreed: 1, made: 1 }, does = k => o.part.split(',').indexOf(k) >= 0, u0 = process.cpuUsage(), used = () => { const u = process.cpuUsage(u0); return (u.user + u.system) / 1e6; };
const check = (s, where) => { if (/undefined|NaN|\{|\}|  |\u2014|null|\[object|!|\.\.|^[a-z]|[.?] [a-z]| ,| \.|\bsome (?:a|an|some)\b|\b([a-z]{3,}) \1\b/.test(s)) bad.add((where || '') + ': ' + s.slice(0, 200)); return s; };
const read = f => { const t = fs.readFileSync(f, 'utf8'), q = JSON.parse(t); return typeof q === 'string' ? q : t; }, load = f => { G.newWorld({ seed: 1 }); G.unpack(read(f)); G.S.flow = C.LEAP; };
const plain = (s, where) => { if (/undefined|NaN|\{|\}|  |null|\[object|\.\.|^[a-z]/.test(s)) bad.add(where + ': ' + s.slice(0, 200)); };          // the words of others are for others to look after
G.on('thought', e => (/^(job_|ui_deal)/.test(e.icon) ? check : plain)(e.text, 'thought')); G.on('log', e => (e.kind === 'deal' ? check : plain)(e.text, 'chronicle ' + e.kind));
const live = days => { for (let i = 0; i < days * DAY; i++) G.tick(); }, fit = p => { p.need = { food: 90, water: 90, rest: 90, warm: 80, company: 60, joy: 60 }; p.sick = 0; p.health = 90; };

/* ---- every sentence, with something in every slot ---- */
if (does('words')) {
  G.newWorld({ seed: 7 }); let n = 0, talks = 0; const p = G.S.people[0], fill = (s, x) => s.replace(/\{(\w+)\}/g, (m, k) => x[k] === undefined ? '{' + k + '}' : x[k]).replace(/(^|[.!?\u201d] )([a-z])/g, (m, a, c) => a + c.toUpperCase());
  const slots = { a: 'Una', b: 'Kofi', b2: 'Mira', w: 'a pair of leather shoes', w0: 'a clay rattle', pay: 'four days of weeding', x: 'Ivo', t: 'the Garden', o: 'Larkfield', todo: 'to weed the beans', job: 'potter', ajob: 'a potter', aold: 'an engineer', can: 'read the water', he: 'she', his: 'her', him: 'her', p: 'Una', n: 'a week' };
  const walk = (v, where) => { if (typeof v === 'string') { n++; const s = fill(v, slots); if (!/^(at|offer|wish|does|can)\b/.test(where) || /does/.test(where)) check(s, where); else if (/\{(?!b\}|a\})/.test(v)) bad.add(where + ': ' + v); if (/ - |\u2013/.test(v)) bad.add('dash ' + where); } else if (Array.isArray(v)) { if (/^(asked|promised|no\.|got\.|paid\.|unpaid|left\.|even|days|late|master$|begin|watch|able|good)/.test(where) && v.length < 4) bad.add('fewer than four: ' + where); v.forEach(s => walk(s, where)); } else if (v && typeof v === 'object') for (const k in v) walk(v[k], where ? where + '.' + k : k); };
  walk(W, ''); const seen = new Set();
  for (const topic in G.TALK) if (/^(deal_|learn_ask)/.test(topic)) { assert.strictEqual(G.TALK[topic].length, 6, topic); G.TALK[topic].forEach((l, lv) => { if (lv > 1 && l.length < 4 && !(topic === 'deal_coins' && lv < 3)) bad.add(`only ${l.length} of ${topic} at level ${lv}`); l.forEach(c => { talks++; const key = c.join('/'); if (seen.has(key)) bad.add('twice: ' + key); seen.add(key); if (c.length < 2 || c.length > 5) bad.add('lines ' + topic + lv + ': ' + key); c.forEach(s => { check(s.replace(/\{\w+\}/g, 'Xx'), topic + lv); if (s.replace(/\{\w+\}/g, '1234567890').length > (lv < 2 ? 42 : 62)) bad.add(`long (${topic}${lv}): ${s}`); (s.match(/\{(\w+)\}/g) || []).forEach(m => { if (['{wish}', '{pay}', '{offer}', '{job}', '{name}'].indexOf(m) < 0) bad.add('slot ' + m); }); }); }); }); }
  for (const k in G.JOBS) { const j = G.JOBS[k]; assert(j.name && j.does && W.can[k] && j.sign && typeof j.makes('pot') === 'boolean', k); }
  assert.strictEqual(Object.keys(G.JOBS).length, 24); assert(G.JOBS.potter.makes('pot') && G.JOBS.baker.makes('bread') && G.JOBS.builder.makes('hut') && !G.JOBS.potter.makes('hut'));
  Object.keys(G.INV).forEach(id => assert(G.JOBS[T.jobFor(id)], 'nobody makes ' + id)); console.log(`words: ${n} sentences and ${talks} talks read.`);
}

/* ---- every kind of deal and of payment, really acted out ---- */
function coins() { if (!G.INV.coins) { G.INV.coins = Object.assign({}, G.INV.bell, { id: 'coins', name: 'Coins', uses: { copper: 2 }, makes: 4 }); } G.S.towns.forEach(t => { if (!t.known.coins) t.known.coins = { tick: 0, by: null, byName: 'Somebody', n: 1 }; }); }
/* Two people who have nothing to do with each other, and as little as possible to do. */
function pair(t, taken) { const l = T.folkOf(t).filter(p => G.age(p) > 18 && G.age(p) < 64 && !p.preg).sort((a, b) => (taken[a.id] || 0) - (taken[b.id] || 0)); l.forEach(fit); const a = l[0], b = l.find(q => q !== a && q.mate !== a.id && !(G.sour && G.sour(a, q) < 0)); [a, b].forEach(p => taken[p.id] = (taken[p.id] || 0) + 1); return [a, b]; }
function force(t, k, pay, taken) {
  const S = G.S, [p, q] = pair(t, taken), kid = S.people.find(c => c.town === t.id && !c.at && G.age(c) > 5 && G.age(c) < 15), home = S.builds.find(b => b.town === t.id && b.k !== 'site' && (G.item(b.k) || {}).beds); let w, words, pr;
  const item = Object.keys(S.known).find(id => { const it = G.item(id); return it && it.kind === 'goods' && !it.war && T.ready(id) === true && G.canMake(q, id); }) || 'bone_flute';
  if (k === 'thing') { w = { k, item, n: 1 }; words = T.thing(item); } else if (k === 'mend') { w = { k, b: home.id, n: 1 }; p.home = home.id; words = W.wish.mend[0]; } else if (k === 'teach') { w = { k, x: kid.id, n: 2, item: 'writing' }; words = 'lessons for ' + kid.name; } else if (k === 'heal') { w = { k, n: 1 }; words = W.wish.old[0]; p.health = 50; } else if (k === 'song') { w = { k, n: 1 }; words = W.wish.dirge[0]; S.stock.drum = Math.max(1, S.stock.drum || 0); } else if (k === 'work') { w = { k, n: 2, at: 'wood' }; words = W.wish.work[0]; }
  else { pr = { id: G.id(), what: 'hut', by: q.id, first: false, since: S.tick, moved: S.tick, have: {}, stage: 'gather', site: null, spark: '', why: 'A test.', toward: null, dealt: 0 }; S.known.hut = S.known.hut || { tick: 0, by: null, byName: 'Somebody', n: 1 }; if (S.known.hut.who && S.known.hut.who.length < 4) delete S.known.hut.who; /* everybody there knows how */ for (const u in G.item('hut').uses) pr.have[u] = G.item('hut').uses[u]; S.projects.push(pr); w = { k, item: 'hut', n: 1, pr: pr.id }; words = 'a round hut'; }
  const f = pay === 'days' ? { k: pay, n: 5, at: 'wood' } : pay === 'thing' ? { k: pay, item: 'berry', n: 1 } : pay === 'coins' ? { k: pay, n: 6 } : { k: pay, n: pay === 'favor' ? 1 : 0 }; p.purse = 40; q.purse = 0; const d = T.make(p, q, w, words, f, t); if (pr) pr.dealt = d.id; return d;
}
if (does('kinds')) {
  const out = {}; let made = 0, paid = 0, all = 0, noes = 0, says = new Set(); G.on('deal', e => { if (e.what === 'asked') return; });
  G.voyagesDaily = () => {};                           // nobody leaves on a journey while this is going on
  for (const pay of ['days', 'thing', 'coins', 'favor', 'gift']) {
    load(o.world); coins(); live(0.3); const t = G.S.towns[0]; G.enterTown(t); G.S.trades.first = G.S.tick; t.deal0 = G.S.tick; const taken = {}, l = [], again = {}; G.S.deals.length = 0; T.touch();
    for (const k of ['thing', 'house', 'mend', 'teach', 'heal', 'song', 'work']) l.push(force(t, k, pay, taken));
    for (let i = 0; i < 14 * DAY && l.some(d => OPEN[d.state] && !(d.for.k === 'favor' && d.state === 'made')); i++) { G.tick(); if (i % 40 === 0) l.forEach(d => { [null, G.person(d.who), G.person(d.by)].forEach(p => check(G.dealWords(d, p), 'card ' + d.state)); if (d.tries === undefined && d.state === 'asked') { const p = G.byId(G.S.people, d.who); if (p) fit(p); } }); l.forEach((d, j) => { const p = G.byId(G.S.people, d.who), q = G.byId(G.S.people, d.by); if (d.state !== 'no' || !p || !q || (again[j] = (again[j] || 0) + 1) > 7) return; noes++; fit(p); fit(q); q.trait.kind = 0.8; l[j] = T.make(p, q, d.what, d.words, d.for, t); });          // somebody may say no, and is asked again
      G.S.people.forEach(p => { if (p.act && p.act.deal !== undefined) { check(p.act.label, 'label'); says.add(p.act.part); } if (p.act && p.act.talk) p.act.talk.lines.forEach(s => check(s.replace(/^\u201c/, ''), 'talk ' + p.act.talk.topic)); }); }
    l.forEach(d => { all++; const s = d.state + (d.end ? ':' + d.end : ''); (out[pay] = out[pay] || {})[d.what.k] = s; if (d.done >= 1) made++; if (d.state === 'paid' || (pay === 'favor' && d.state === 'made')) paid++; });
    if (o.show) l.filter(d => OPEN[d.state] && d.for.k !== 'favor').forEach(d => { const p = G.byId(G.S.people, d.who), q = G.byId(G.S.people, d.by); console.log(JSON.stringify(d), 'now', G.cal(), G.byId(G.S.projects, d.what.pr) ? 'project there' : 'no project', [p, q].map(x => x ? [x.name, Math.floor(G.age(x)), 'at', x.at, x.guest, x.leaving, x.sick, x.act && x.act.label].join(' ') : 'gone').join(' | ')); });
    const c = l.filter(d => d.for.k === 'coins' && d.state === 'paid')[0]; if (pay === 'coins') { assert(c, 'nobody paid with coins'); const spent = G.S.deals.concat(l).filter((d, i, m) => m.indexOf(d) === i && d.who === c.by && d.for.k === 'coins' && d.paid > 0).reduce((n, d) => n + d.for.n, 0); assert((G.person(c.by).purse || 0) + spent >= c.for.n, 'the coins did not arrive: ' + JSON.stringify([c, G.person(c.by).purse, spent])); }
    if (pay === 'favor') { l.forEach(d => { if (d.state === 'made') d.due = 1; }); live(4); assert(l.some(d => d.state === 'paid' && d.end !== 'forgot'), 'no favor was ever returned'); }
    G.S.people.forEach(p => { const w = G.workWords(p); if (w) [w.title, w.does, w.how, w.known, w.taught, w.best].concat(w.now.map(d => d.text), w.past.map(d => d.text)).forEach(s => s && check(s, 'card')); }); if (used() > 50) { console.log('stopped by the clock'); break; }
  }
  for (const k in out) console.log('paid with ' + k.padEnd(6), JSON.stringify(out[k])); console.log(`kinds: of ${all} deals ${made} were done and ${paid} paid for, after ${noes} times no. Parts seen: ${[...says].join(', ')}.`); assert(made >= all - 3 && paid >= all - 3, 'too many came to nothing'); for (const k of ['thing', 'house', 'mend', 'teach', 'heal', 'song', 'work']) assert(Object.keys(out).filter(pay => /^(paid|made)/.test(out[pay][k])).length >= 4, k + ' was not carried through'); for (const s of ['ask', 'make', 'hand', 'day', 'got', 'pay']) assert(says.has(s), 'never seen: ' + s);
}

/* ---- everything that can come in between, at every stage ---- */
if (does('stops')) {
  const ways = { 'the maker dies': d => G.die(G.person(d.by), 'a fever'), 'whoever wanted it dies': d => G.die(G.person(d.who), 'a fever'), 'the maker moves away': d => { const p = G.person(d.by); p.town = G.S.towns[1].id; p.home = null; G.folkChanged(); }, 'whoever wanted it moves away': d => { const p = G.person(d.who); p.town = G.S.towns[1].id; p.home = null; G.folkChanged(); }, 'the maker falls ill': d => { const p = G.person(d.by); p.sick = G.S.tick + 2 * DAY; }, 'the maker is on a journey': d => { const p = G.person(d.by); G.release(p); G.sendOut(G.S.towns[0], [p], { to: G.S.towns[1].id }); }, 'a war begins': d => { G.S.people.forEach(p => { if (p.town === d.town && p.act && p.act.deal !== undefined) G.release(p); }); } };
  let n = 0; const ends = {}, big = path.join(path.dirname(o.world), 'w1.txt');
  for (const way in ways) {
    load(fs.existsSync(big) ? big : o.world); live(0.25); const size = t => T.folkOf(t).length, l0 = G.S.towns.slice().sort((a, b) => size(b) - size(a)), t = l0[0]; G.S.towns.splice(G.S.towns.indexOf(t), 1); G.S.towns.unshift(t); G.enterTown(t); G.S.trades.first = t.deal0 = G.S.tick; G.S.people.filter(p => p.from === 'garden').forEach(p => p.from = 'traveler');
    const taken = {}, l = [], stage = new Map(); ['asked', 'agreed', 'made'].forEach(st => ['thing', 'heal'].forEach(k => { const d = force(t, k, k === 'heal' ? 'thing' : 'days', taken); if (st !== 'asked') T.agree(d); if (st === 'made') T.delivered(d); l.push(d); stage.set(d, st); })); l.forEach(d => { if (OPEN[d.state] && G.person(d.by).died === undefined) ways[way](d); }); n += l.length;
    const away = d => [d.who, d.by].some(i => { const p = G.person(i); return p && p.died === undefined && (p.at || p.guest); });          // while somebody is on a journey their deal waits for them, and those days do not count
    for (let i = 0, home = 0; home < 26 * DAY && i < 80 * DAY && l.some(d => OPEN[d.state]); i++) { G.tick(); if (!l.some(d => OPEN[d.state] && away(d))) home++; if (i % 160 === 0) l.forEach(d => { [null, G.person(d.who), G.person(d.by)].forEach(p => check(G.dealWords(d, p), 'card')); }); }
    l.forEach(d => { const e = d.state + (d.end ? ':' + d.end : ''); (ends[way] = ends[way] || {})[stage.get(d) + ' > ' + e] = 1; if (OPEN[d.state]) bad.add(`still open: ${way}, ${stage.get(d)}, ${d.what.k}: ${JSON.stringify(d)} now ${G.cal()}`); }); if (used() > 54) { console.log('stopped by the clock'); break; }
  }
  for (const k in ends) console.log(k.padEnd(30), Object.keys(ends[k]).join(', ')); console.log(`stops: ${n} deals, and none of them open for ever.`);
}

/* ---- saving in the middle ---- */
if (does('save')) {
  load(o.world); live(3); let best = null, i; for (i = 0; i < 2 * DAY && !best; i++) { G.tick(); if (G.S.people.filter(p => p.act && p.act.deal !== undefined).length >= 2 && new Set(G.S.deals.map(d => d.state)).size > 3) best = 1; }
  const look = () => JSON.stringify([G.S.deals, G.S.trades, G.S.people.map(p => [p.id, p.job, p.trained, p.own, p.purse, p.fine, G.calling(p), p.act && [p.act.type, p.act.label, p.act.deal, p.act.part, p.act.i]]), G.S.towns.map(t => [t.toil, t.wish, t.deal0]), G.S.builds.map(b => b.fine)]);
  const a = look(), t = G.pack(); G.unpack(t); assert.strictEqual(look(), a, 'it does not come back the same'); assert.strictEqual(G.pack().length, t.length); const ids = G.S.deals.filter(d => OPEN[d.state]).map(d => d.id); live(5); const left = G.S.deals.filter(d => ids.indexOf(d.id) >= 0 && OPEN[d.state] && d.for.k !== 'favor' && d.what.k !== 'house').length;
  console.log(`save: ${ids.length} deals were open, all of them came back, and after five days ${left} of them are still going on. ${(JSON.stringify(G.S.deals).length / 1024).toFixed(0)} KB of ${(t.length / 1024).toFixed(0)}.`);
}

/* ---- worlds from before ---- */
if (does('old')) {
  const dir = path.dirname(o.world), more = path.join(__dirname, 'worlds'); for (const f of [path.join(dir, 'w1.txt'), path.join(dir, 'w5.txt'), path.join(more, 's1.txt'), path.join(more, 's4.txt')]) {
    if (!fs.existsSync(f)) continue; load(f); const S = G.S, grown = S.people.filter(p => G.age(p) >= 18 && !p.at), n = {}, key = () => JSON.stringify(G.S.people.map(p => p.job)); const a = key(); grown.forEach(p => { if (p.job) n[p.job.k] = (n[p.job.k] || 0) + 1; }); G.newWorld({ seed: 3 }); G.unpack(read(f)); assert.strictEqual(key(), a, 'not the same jobs the second time');
    const have = grown.filter(p => p.job && p.job.level > 0).length / grown.length, top = grown.filter(p => p.job && p.job.level > 2).length / grown.length, sum = p => G.JOBS[p.job.k].skill, fits = grown.filter(p => p.job && Object.keys(p.skill).filter(k => k !== 'explore' && p.skill[k] > p.skill[sum(p)] + 12).length < 5).length / grown.length;
    console.log(`old: ${path.basename(f)} ${G.stamp()}, ${S.people.length} people: ${(have * 100).toFixed(0)} % of the grown have a job, ${(top * 100).toFixed(0)} % are masters, ${Object.keys(n).length} kinds of work, ${(fits * 100).toFixed(0)} % in something they are good at. ${G.masters(S.towns[0]).slice(0, 3).map(p => p.name + ', ' + G.calling(p).toLowerCase()).join('; ')}`);
    if (grown.length > 15) { assert(have > 0.7, 'too few have a job'); assert(top >= 0.03 && top < 0.2, 'masters'); assert(Object.keys(n).length > 9, 'all the same'); assert(fits > 0.6, 'the wrong jobs'); } live(1);
  }
}

/* ---- a village, from the first deal to the first master ---- */
if (does('village')) {
  G.newWorld({ seed: o.seed * 7919, her: 'Wren', him: 'Ash' }); G.S.flow = C.LEAP; const at = {}, n = {}; let small = 0, py = 0, alone = false; const c0 = used();
  G.on('deal', e => { const k = e.deal ? e.what : 'p:' + e.what; n[k] = (n[k] || 0) + 1; if (at[k] === undefined) at[k] = G.date().year; if (e.what === 'first') { small = G.S.people.filter(p => p.town === e.deal.town).length; alone = true; } });
  while (G.date().year <= o.years && used() - c0 < o.cpu) { G.tick(); if (G.S.tick % DAY === 300) G.S.towns.forEach(t => { const l = G.S.people.filter(p => p.town === t.id).length; if (l > 7) py += l * G.today().passed / C.YEAR; }); if (G.S.tick % 480 === 200 && G.S.people.length < 8) assert(!G.S.deals.length, 'somebody trades although there are only ' + G.S.people.length); if (at['p:master'] && G.date().year > at['p:master'] + 3) break; }
  const grown = G.S.people.filter(p => G.age(p) >= 18), first = G.S.log.find(e => e.kind === 'deal'); console.log(first ? 'The first deal: ' + first.text : 'no deal'); const m = G.S.log.find(e => e.kind === 'deal' && /master|say/.test(e.text) && e !== first); if (m) console.log('The first master: ' + G.stamp(m.t) + ' ' + m.text);
  console.log(`village: the first deal in year ${at.first}, when there were ${small} of them, the first job in year ${at['p:job']}, the first master in year ${at['p:master']}. ${(n.agreed / py * 25 / 12).toFixed(2)} deals a month in a village of 25. ${grown.filter(p => p.job && p.job.level > 0).length} of ${grown.length} grown people have a job. ${JSON.stringify(n)}`); assert(alone && small >= 8, 'the first deal came too early'); assert(at['p:job'], 'nobody learned anything');
}
console.log(`${used().toFixed(0)} s of work. ${bad.size ? 'NOT RIGHT:\n' + [...bad].slice(0, 14).join('\n') : 'All words filled in.'}`); process.exit(bad.size ? 1 : 0);
