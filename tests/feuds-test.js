/* Who is not talking to whom, who hit whom, and how it ended: quarrels between two people and between groups inside a town (js/49-feuds.js).
   node tests/feuds-test.js seed=1 years=60 [from=save.txt rng=1] [flow=1 days=60: day by day] [story=1] [saves=1: saves and opens the world in the middle of every fight] [off=1: with the switch "Wars" off] [force=1: every
   second day something rare is made to happen, such as a duel, a revolt or a war in the streets, so that all of it and all its words are tried] [save=out.txt] [limit=55]
   It prints the story if asked, counts everything, and complains about anybody who fights in two places, a fight that does not end, words that were not filled in, and a world that is not the same after it was opened again. */
'use strict';
const path = require('path'), fs = require('fs'), J = path.join(__dirname, '../js'), o = { seed: 1, years: 60, limit: 55 }; process.argv.slice(2).forEach(a => { const [k, v] = a.split('='); o[k] = k === 'from' || k === 'save' ? v : +v; });
for (const f of fs.readdirSync(J).sort()) if (/^([0-4]\d|50)-.*\.js$/.test(f)) require(path.join(J, f));
/* Until js/46-talk-7.js is there, a few plain words stand in for it, so that people have something to say to each other. */
const stand = (topic, line) => { if (!G.TALK[topic]) G.TALK[topic] = [0, 1, 2, 3, 4, 5].map(() => [[line, 'Hm.'], [line, 'So they say.']]); };
['own', 'open', 'new', 'peace', 'free', 'earth', 'sky'].forEach(k => ['yes_', 'no_'].forEach(y => [1, 2].forEach(n => stand(y + k + n, 'I say: {ideal}.'))));
stand('side', 'Come and sit with {side}.'); stand('mood', '{name} does not listen.'); stand('grudge', 'It is about {name}.'); stand('insult', 'You heard me.'); stand('sorry', 'I am sorry.'); stand('feud', 'It is {side} again.'); stand('idol', 'Look at {idol}.'); stand('promise', '{name} had promised it.');

G.newWorld({ seed: o.seed * 7919, her: 'Wren', him: 'Ash' }); if (o.from) { const t = fs.readFileSync(o.from, 'utf8'), q = JSON.parse(t); G.unpack(typeof q === 'string' ? q : t); if (o.rng) G.S.rng ^= o.rng * 7919; }
if (o.off) G.allowWars(false);
G.S.flow = o.flow || G.C.LEAP; const DAY = G.C.DAY, t0 = Date.now(), from = G.S.tick, start = G.stamp(), begun = G.cal(), end = o.days ? from + o.days * DAY : null, until = G.inYears(o.years);
const n = { begins: {}, over: {}, fists: 0, duel: {}, brawl: 0, street: 0, wars: 0, feuds: {}, ends: {}, revolts: {}, left: 0, moved: 0, dead: 0, saves: 0, insults: 0, sorry: 0, shouts: 0 }, bad = new Set(), add = (m, k) => { m[k] = (m[k] || 0) + 1; };
const words = s => { if (/undefined|NaN|\{|\}|  |\u2014|null|\[object| ,| \./.test(s)) bad.add('words: ' + s.slice(0, 220)); }, alive = [], open = [], long = [], seen = new Map(), people = [];
G.on('grudge', e => { if (e.what === 'begins') add(n.begins, e.grudge.n.k); else if (e.what === 'over') { add(n.over, e.how); long.push(G.since(e.grudge.since)); } else if (e.fray.kind === 'duel') add(n.duel, e.fray.fight.dead.length ? 'dead' : e.fray.fight.how); else n.fists++; });
G.on('feud', e => { if (e.what === 'begins') add(n.feuds, e.feud.about + (e.feud.revolt ? ' (revolt)' : '')); else if (e.what === 'arms') n.wars++; else if (e.what === 'blows') n[e.fray.kind]++; else { add(n.ends, e.how); if (e.feud.revolt) add(n.revolts, e.how); } });
G.on('thought', e => { words(e.text + ' ' + e.then); if (/^Had words with/.test(e.text)) n.insults++; if (/^Made up with \S+\.$/.test(e.text)) n.sorry++; });
G.on('voyage', e => { if (e.ship.left && e.what === 'leave') { if (e.ship.why === 'move') n.moved++; else n.left++; } });

/* Is everything in order? */
function check() {
  const S = G.S, by = id => G.byId(S.people, id), where = {}, inTown = {};
  S.grudges.forEach(g => { const a = by(g.a), b = by(g.b); if (!a || !b) return bad.add('a grudge without a person: ' + g.n.a + ', ' + g.n.b); if (G.age(a) < 16 || G.age(b) < 16) bad.add('a grudge of a child'); if (a === b || a.mate === b.id && g.state !== 'words') bad.add('a grudge that should not be: ' + a.name); if (!(g.heat >= 0 && g.heat <= 100)) bad.add('heat ' + g.heat); if (S.grudges.some(q => q !== g && [q.a, q.b].sort().join() === [g.a, g.b].sort().join())) bad.add('the same grudge twice'); });
  S.feuds.forEach(f => { if (!G.byId(S.towns, f.town)) bad.add('a feud without a town'); if (['words', 'fists', 'arms'].indexOf(f.state) < 0 || !(f.heat >= 0 && f.heat <= 100) || !f.a.name || !f.b.name || !f.name) bad.add('an odd feud: ' + JSON.stringify(f).slice(0, 200)); });
  S.frays.forEach(t => {
    const w = t.fight; if (!seen.has(t.id)) seen.set(t.id, S.tick); if (S.tick - w.since > 620) bad.add('a fight that does not end: ' + t.kind); if (w.over) { if (S.tick > t.until + 2) bad.add('a fight that is not cleared away'); return; }
    if (S.noWar && S.tick > w.since + 1 && S.tick > w.hold + 1) bad.add('a fight with the switch off'); if (inTown[t.to]) bad.add('two fights in one town'); inTown[t.to] = 1;
    w.a.concat(w.d).forEach(id => { const p = by(id); if (where[id]) bad.add('in two fights at once'); where[id] = 1; if (!p) { if (!w.dead.some(d => d.id === id)) bad.add('a fight without one of its people'); return; } if (p.town !== t.to || p.at) bad.add(p.name + ' fights somewhere else'); if (G.age(p) < 16) bad.add('a child in a fight'); if (!(w.hp[id] >= 0)) bad.add('hp ' + w.hp[id]); });
  });
  S.trips.forEach(t => { if (t.fight && !t.fight.over) t.fight.a.concat(t.fight.d).forEach(id => { if (where[id]) bad.add('in a war and in a fray at once'); }); });
  S.people.forEach(p => { const a = p.act; if (a && /^(fight|part|stare|hide)$/.test(a.type)) { const s = a.steps.filter(s => /^(fight|watch|hide)$/.test(s[0]))[0], t = s && G.trip(s[1]); if (!t && a.i < a.steps.length && S.tick % 7 === 0) { p._lost = (p._lost || 0) + 1; if (p._lost > 9) bad.add(p.name + ' is stuck in a fight that is over'); } else delete p._lost; } else delete p._lost; if (!Number.isFinite(p.x) || !Number.isFinite(p.y)) bad.add(p.name + ' is nowhere'); });
}
const reopen = () => { const a = G.pack(); G.unpack(a); const b = G.pack(); n.saves++; if (a !== b) { const x = JSON.parse(a), y = JSON.parse(b); for (const k in x) if (JSON.stringify(x[k]) !== JSON.stringify(y[k])) bad.add('not the same after opening: ' + k); } };
/* Things that happen once in a lifetime, one after the other. */
const deck = ['duel', 'brawl', 'street', 'revolt', 'house', 'strong', 'idol', 'beaten', 'faith', 'leave', 'dream', 'woe']; let card = 0;
function force() {
  const S = G.S, F = G._feuds, size = t => S.people.filter(p => p.town === t.id && !p.at && !p.guest).length, t = S.towns.slice().sort((a, b) => size(b) - size(a))[card % 2 % S.towns.length], what = deck[card++ % deck.length], h = G.politics.headOf(t); if (G.frayIn(t) || G.fightIn(t) || G.warOf(t) || !h) return;
  const l = G.shuffle(G.politics.adults(t).filter(p => G.age(p) > 17 && G.age(p) < 54 && !p.sick && !p.preg && !p.leaving)), x = l[0], y = l.find(q => q !== x && q.sex === x.sex && !G.related(q, x) && q.mate !== x.id), old = S.feuds.filter(f => f.town === t.id)[0], open = (a, b, more) => { t.truce = {}; return old || G.stir(t, a, b, 60, more); }; if (!x || !y) return;
  G.enterTown(t); S.known.sword = S.known.sword || { tick: S.tick, by: x.id, byName: x.name, n: 4 }; if (card > 14) S.known.musket = S.known.musket || { tick: S.tick, by: x.id, byName: x.name, n: 2 };
  if (what === 'duel') { const g = F.begin(x, y, 92, 'said', {}, t); g.fights = 1; if (F.duel(g, x, y, t), G.frayIn(t) && G.chance(0.5)) delete G.frayIn(t).fight.lower; }
  else if (what === 'revolt' || what === 'strong') { if (what === 'strong') G.politics.begin(t, 'strong', 'force', { by: h, old: h.name }); else if (!G.politics.ALONE[(t.rule || {}).kind]) G.politics.begin(t, 'leader', 'talk', {}); if (t.rule) { t.rule.refused = 3; G.revolt(t); } }
  else if (what === 'woe') G.emit('woe', { woe: { id: 1, k: 'quake', town: t.id, force: 3 }, what: 'strikes' });
  else if (what === 'dream') { S.grudges.slice(0, 3).forEach(g => { const p = G.byId(S.people, g.a); if (p) p.heart = { k: G.chance(0.7) ? 'peace' : 'war', until: S.tick + 6 * DAY }; }); }
  else if (what === 'idol') { const f = (S.faiths || []).filter(f => S.people.filter(p => p.town === t.id && p.faith && p.faith.id === f.id).length > 2)[0]; if (f) { t.truce = {}; G.emit('idol', { idol: { id: 1, name: 'the Old Listener', faith: f.id, town: t.id }, what: 'toppled', town: t, by: x.faith && x.faith.id === f.id ? null : x }); } }
  else {
    const fs = (S.faiths || []).map(f => [S.people.filter(p => p.town === t.id && p.faith && p.faith.id === f.id).length, f]).sort((a, b) => b[0] - a[0]), f = what === 'faith' && fs[1] && fs[1][0] > 2 ? open(fs[0][1], fs[1][1]) : what === 'house' ? open(x, y, { x: x.name, y: y.name }) : open(F.behind(h), F.against(h)); if (!f || f.revolt || S.feuds.indexOf(f) < 0) return; f.heat = 90;
    if (what === 'street') { f.fights.push({ tick: S.tick, won: null, hurt: 0, dead: 0 }); F.takeArms(f, t, F.folks(f, t)); } else if (what === 'brawl' || what === 'house') F.brawl(f, t, F.folks(f, t)); else if (what === 'beaten') F.beaten(f, t, G.chance(0.5) ? 'a' : 'b', F.folks(f, t)); else if (what === 'leave') { f.state = 'arms'; F.beaten(f, t, 'a', F.folks(f, t)); }
  }
}
let told = G.S.log.length, lines = [];
while ((end ? G.S.tick < end : G.cal() < until) && Date.now() - t0 < o.limit * 1000) {
  if (o.force && G.S.tick % (DAY * 2) === (deck[card % deck.length] === 'duel' ? 27 : 96)) force(); G.tick(); const S = G.S, fight = S.frays.length > 0;
  if (fight || S.tick % 40 === 0) check();
  if (o.saves && fight && S.tick % 23 === 0 && !S.frays[0].fight.over) reopen();
  if (S.log.length > told) S.log.slice(told).forEach(e => { words(e.text); if (/^(grudge|feud)$/.test(e.kind) || (e.kind === 'voyage' && /because of/.test(e.text)) || (e.kind === 'rule' && /over by the evening/.test(e.text)) || (e.kind === 'death' && /the fighting (in|at dawn)/.test(e.text))) lines.push(e); if (e.kind === 'death' && /the fighting (in|at dawn)/.test(e.text)) n.dead++; }); told = S.log.length;
  if (S.tick % DAY === 200) { S.towns.forEach(t => { const all = S.people.filter(p => p.town === t.id && !p.guest && G.age(p) >= 16); if (all.length > 5) alive.push(S.grudges.filter(g => all.some(p => p.id === g.a) && all.some(p => p.id === g.b)).length); open.push(S.feuds.filter(f => f.town === t.id).length); }); people.push(S.people.length); }
}
const S = G.S, years = (G.cal() - begun) / DAY / G.C.YEAR, mean = l => l.length ? (l.reduce((a, b) => a + b, 0) / l.length).toFixed(1) : '-', per = k => k ? 'one in ' + (years / k).toFixed(1) + ' years' : 'none', sum = m => Object.values(m).reduce((a, b) => a + b, 0), ended = sum(n.over), hands = ['shake', 'friend', 'war', 'old', 'woe'].reduce((a, k) => a + (n.over[k] || 0), 0);
if (o.story) lines.slice(-o.story * 60).forEach(e => console.log(G.stamp(e.t).padEnd(16), e.kind.padEnd(6), e.text));
if (o.now) { S.grudges.forEach(g => { const p = G.person(g.a); console.log('  now: ' + p.name + ' (heat ' + g.heat + ', ' + g.fights + ' fights): ' + G.grudgesOf(p).filter(q => q.grudge === g).map(q => q.words).join('')); }); S.feuds.forEach(f => console.log('  now: ' + f.name + ' in ' + G.town(f.town).name + ', heat ' + f.heat + ', ' + f.state)); }
console.log(`${o.from ? path.basename(o.from) : 'seed ' + o.seed}: ${start} to ${G.stamp()}, ${years.toFixed(1)} years, ${mean(people)} people on average, ${S.people.length} now, ${S.towns.length} towns, ${((Date.now() - t0) / 1000).toFixed(0)} s`);
console.log(`  two people: ${sum(n.begins)} grudges ${JSON.stringify(n.begins)}, ${mean(alive)} alive in a village (most ${Math.max(0, ...alive)}), they last ${mean(long)} years; ended ${JSON.stringify(n.over)}: ${ended ? Math.round(hands / ended * 100) : 0}% with a handshake; hard words ${n.insults}, said sorry ${n.sorry}`);
console.log(`  fist fights ${n.fists} (${per(n.fists)}), duels ${sum(n.duel)} ${JSON.stringify(n.duel)}`);
console.log(`  two groups: ${sum(n.feuds)} quarrels ${JSON.stringify(n.feuds)}, ${mean(open)} in a town; brawls ${n.brawl} (${per(n.brawl)}), wars in the streets ${n.wars} (${per(n.wars)}) with ${n.street} fights, ${n.dead} dead; ended ${JSON.stringify(n.ends)}; revolts ${JSON.stringify(n.revolts)}; left for a town of their own ${n.left}, for another town ${n.moved}`);
console.log(`  chronicle: ${lines.length} entries of ${S.log.length}. ${o.saves ? n.saves + ' times saved and opened in the middle of a fight. ' : ''}${[...bad].slice(0, 12).join('\n  ') || 'All in order.'}`);
if (o.save) fs.writeFileSync(o.save, JSON.stringify(G.pack())); process.exitCode = bad.size ? 1 : 0;
