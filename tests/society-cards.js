/* Every card and list about living together, photographed: a town page by page, a small one and a crowded one, a person, a group, a quarrel, an idol, a country, a
   coalition, a faith, the lists, an invention, the chronicle and the notices. Whatever the world in the file does not have yet, or the part that makes it is
   missing, is put in by hand, so that every section has something to say.
   node tests/society-cards.js save.txt out-folder [size=1280x800] [only=town,side] [bare]      bare: nothing is put in by hand */
'use strict';
const { chromium } = require('playwright'), path = require('path'), fs = require('fs'), [save, out, ...rest] = process.argv.slice(2), o = { size: '1280x800', only: '' };
rest.forEach(a => { const [k, v] = a.split('='); o[k] = v === undefined ? true : v; });
if (!save || !out) { console.log('node tests/society-cards.js save.txt out-folder [size=1280x800] [only=town,side] [bare]'); process.exit(1); }
fs.mkdirSync(out, { recursive: true });

/* ---- runs in the page: puts in what this world does not have ---- */
function furnish() {
  const S = G.S, T = S.towns, DAY = G.C.DAY, now = S.tick, ago = y => Math.max(0, G.back(y)), id = () => G.id(), of = t => S.people.filter(p => p.town === t.id && !p.at && G.age(p) >= 16), by = n => S.people.find(p => p.name === n);
  const big = T.slice().sort((a, b) => of(b).length - of(a).length)[0], first = T[0] === big ? T[1] : T[0], others = T.filter(t => t !== big && t !== first), log = (y, kind, text, more) => S.log.push(Object.assign({ t: ago(y), kind, text, who: [], what: null, big: true }, more || {}));
  const she = p => (p.sex === 'f' ? 'she' : 'he'), r = G.seeded(11), pick = l => l[Math.floor(r() * l.length)];
  /* a crowded town, and a name that needs room */
  'Ada Bruno Cleo Dov Edda Finn Greta Hugo Ines Joss Kali Lars Mira Noor Otis Pia Quill Runa Sven Tilda Ugo Vera Wim Yusuf Zita Arlo Bodil Caspar'.split(' ').forEach((n, i) => { const p = G.newPerson({ name: n, sex: i % 2 ? 'm' : 'f', age: 17 + r() * 50, x: big.camp.x + r() * 6 - 3, y: big.camp.y + r() * 6 - 3, from: 'traveler' }); p.town = big.id; });
  S.people.forEach(p => G.idealsOf && G.idealsOf(p));
  const folk = of(big), lead = folk.find(p => p.side) || folk[0], second = folk.find(p => p !== lead && G.age(p) > 30), long = folk.find(p => p !== lead && p !== second && G.age(p) > 40); long.name = 'Maximiliana Featherstone'; long.sex = 'f';
  /* groups that see it the other way */
  const group = (key, dir, name, y, founder, t) => { const s = { id: id(), key, dir, name, symbol: 'sd_' + key + (dir > 0 ? 1 : 2), founder: founder.id, founderName: founder.name, born: ago(y), town: t.id, won: 0, lost: 0 }; S.sides.push(s); return s; };
  let mine = S.sides.find(s => s.id === lead.side); if (!mine) { mine = group('new', 1, 'Tomorrow', 30, lead, first); lead.side = mine.id; }
  const old = group(mine.key, -mine.dir, mine.key === 'new' && mine.dir > 0 ? 'the Old Way' : 'the Other Way', 12, long, big), door = group('peace', -1, 'the Strong Door', 9, second, big), gone = group('sky', 1, 'the Evening Bell', 40, long, first); gone.ended = ago(6); gone.won = 1; gone.lost = 5;
  old.won = 3; old.lost = 2; door.won = 1; mine.won = Math.max(mine.won, 7); mine.lost = Math.max(mine.lost, 6); long.side = old.id; second.side = door.id;
  folk.forEach((p, i) => { if (p.side || i % 3 === 0) return; const v = G.idealsOf(p); p.side = v[old.key] * old.dir > 5 ? old.id : v.peace < -20 ? door.id : v[mine.key] * mine.dir > 10 ? mine.id : null; });
  first.sideAt = now;
  /* an election, laws from everywhere, trust */
  big.rule = Object.assign(big.rule || {}, { kind: 'votes', since: ago(10), head: lead.id, seats: [lead.id, second.id, long.id], trust: 61, next: G.inYears(2.6), terms: 1, side: mine.id, laws: (big.rule || {}).laws || [], no: {} }); big.lawAt = now;
  big.rule.last = { tick: ago(1.4), votes: [[lead.id, lead.name, 21, mine.id], [long.id, long.name, 17, old.id], [second.id, second.name, 6, null]] };
  const w = G.sideWants ? G.sideWants(mine, big) : null; big.rule.promise = w ? w.key : 1;
  const law = (l, y, p, s) => big.rule.laws.push(Object.assign({ id: l, tick: ago(y), by: p.id, name: p.name }, s ? { side: s.id } : {}));
  if (big.rule.laws.length < 6) {
    law('share', 24, second); law('school', 18, lead, mine); law('watch', 14, second, door); law('market', 11, folk[4]); law('tenth', 7, long, old); big.reserve = { grain: 40, nut: 22 };
    big.rule.laws.push({ id: 'own1', own: 'evening', tick: ago(3), by: long.id, name: long.name, side: old.id, title: 'Every seventh evening', text: 'On every seventh evening everybody comes to the fire, and somebody tells how it was.', does: 'Every seventh evening the whole town is at the fire together.', way: 'spend every seventh evening at the fire', x: 'story', n: 7, w: 2, irks: 'rest' });
    big.rule.laws.push({ id: 'guests', tick: ago(1), by: null, name: 'the Land of the Two Rivers' });
  }
  if (first.rule) { first.rule.trust = 38; first.rule.low = G.cal() - 2.2 * G.C.YEAR * DAY; }
  /* people who cannot stand each other */
  const words = { ideal: q => 'Cannot hear ' + q.name + ' say “try it” one more time', love: q => 'Saw ' + q.name + ' dance with somebody at the harvest, and it was not an accident', work: q => 'Did the work of two while ' + q.name + ' looked at the clouds', words: q => 'Has not forgotten what ' + q.name + ' said about the bread' };
  const grudge = (a, b, heat, why) => S.grudges.push({ id: id(), a: a.id, b: b.id, heat, why, n: { k: { ideal: 'ideal', love: 'love', work: 'borrowed', words: 'said' }[why], how: 0, a: a.name, b: b.name, town: G.townOf(a).name, x: why === 'love' ? folk[3].name : 'cart', z: 'whether things may change', s: 'try it and see', r: 'keep what has always worked' }, since: ago(2), next: now + 9 * DAY, at: now + 9 * DAY, fights: heat > 70 ? 1 : 0, state: heat > 70 ? 'fists' : 'words', plan: null, by: a.id, saw: 0, tries: 0 });
  if (!S.grudges.length) { grudge(lead, long, 78, 'ideal'); grudge(second, folk[5], 52, 'work'); grudge(folk[6], folk[8], 34, 'love'); grudge(lead, folk[9], 26, 'words'); const f = of(first); if (f.length > 3) grudge(f[1], f[2], 47, 'words'); }
  if (!G.grudgesOf) G.grudgesOf = p => S.grudges.filter(g => g.a === p.id || g.b === p.id).map(g => { const q = G.person(g.a === p.id ? g.b : g.a); return { who: q.id, heat: g.heat, words: (words[g.why] || words.words)(q) }; });
  /* quarrels between groups, a family, a faith */
  const feud = (t, a, b, about, name, heat, state, y, fights, more) => { const f = Object.assign({ id: id(), town: t.id, a, b, about, name, heat, since: ago(y), state, fights, tired: { a: 0, b: 0 }, lost: null, n: {} }, more || {}); (more && more.until ? S.feudsOver : S.feuds).push(f); return f; }, side = s => ({ k: 'side', id: s.id, name: s.name }), creed = S.faiths[0], creed2 = S.faiths[1] || creed;
  if (!S.feudsOver) S.feudsOver = [];
  if (!S.feuds.length) {
    feud(big, side(mine), side(old), 'ideal', 'the quarrel between ' + mine.name + ' and ' + old.name, 71, 'fists', 3, [{ tick: ago(1.2), won: 'b', hurt: 2, dead: 0 }, { tick: ago(0.3), won: null, hurt: 3, dead: 0 }], { n: { k: 'new', z: 'whether things may change' } });
    const h = first.rule && G.byId(S.people, first.rule.head) || of(first)[0], h2 = of(first).filter(p => p !== h), low1 = h2[0] || h; feud(first, { k: 'rule', id: h.id, dir: 1, name: 'those who stand behind ' + h.name }, { k: 'rule', id: h.id, dir: -1, name: 'those who have had enough of ' + h.name }, 'rule', 'the quarrel about ' + h.name, 44, 'words', 1, [], { n: { h: h.name } });
    if (others[0]) feud(others[0], { k: 'faith', id: creed.id, name: creed.name }, { k: 'faith', id: creed2.id, name: creed2.name }, 'faith', 'the War of the Two Songs', 90, 'arms', 5, [{ tick: ago(4), won: 'a', hurt: 4, dead: 1 }]);
    feud(big, { k: 'house', id: lead.id, name: 'the family of ' + lead.name }, { k: 'house', id: second.id, name: 'the family of ' + second.name }, 'blood', 'the Wall War', 12, 'arms', 14, [{ tick: ago(13), won: 'a', hurt: 2, dead: 0 }], { until: ago(12.5), how: 'left', won: 'a', lost: { k: 'house', id: second.id, name: 'the family of ' + second.name }, n: { x: low1.name, y: second.name } });
  }
  /* idols: one that stands, one that was carried off, one that was pushed over */
  if (!S.idols.length) {
    const idol = (n, f, t, home, k) => { const m = pick(of(home)), i = Object.assign({ id: id(), faith: f.id, town: t.id, home: home.id, build: null, name: n, words: 'It shows a woman with both hands open, and nobody remembers whether ' + m.name + ' meant that as giving or as asking. One thumb is on the wrong side.', mat: 'stone', was: [{ t: ago(29), by: m.id, byName: m.name, stage: 0, who: null, name: 'the Small Bright One', mat: 'clay' }], made: ago(21), by: m.id, byName: m.name, stage: 2, who: 'f', look: { theme: f.symbol.replace('sy_', ''), stage: 2, who: 'f', gifts: 4 }, gifts: 4, state: 'stands', story: [{ t: ago(21), text: m.name + ' carved it out of a trunk that lightning had already opened.' }, { t: ago(12), text: 'It was given a roof, and then a wall behind it, and then flowers.' }] }, k || {}); S.idols.push(i); return i; };
    const w1 = idol('the Woman with Open Hands', creed, first, first), n1 = id(); w1.build = n1; S.builds.push({ id: n1, k: 'idol', idol: w1.id, look: w1.look, x: first.camp.x - 3, y: first.camp.y + 2, w: 1, h: 1, town: first.id, tick: w1.made, by: w1.by, v: 0.5, state: 0 }); idol('the Listener', creed2, big, others[0] || first, { state: 'taken', stage: 1, mat: 'bone', was: [], who: null, look: { theme: creed2.symbol.replace('sy_', ''), stage: 1, who: null, gifts: 0 }, gifts: 0, story: [{ t: ago(3), text: G.cap(big.name) + ' carried it home on a cart, wrapped in a blanket, as if it could catch a cold.' }] }); idol('the Tall One', creed, big, big, { state: 'toppled', stage: 3, mat: 'gold', pushed: long.id, was: [], up: { done: 2, of: 5, who: [] }, who: 'm', look: { theme: 'sun', stage: 3, who: 'm', gifts: 1 }, gifts: 1 });
  }
  /* a country, one that fell apart, a coalition */
  if (!S.realms) S.realms = []; if (!S.blocs) S.blocs = [];
  if (!S.realms.length) {
    const in1 = [big.id].concat(others.slice(0, 2).map(t => t.id)), tale = (y, text) => ({ t: ago(y), text });
    S.realms.push({ id: id(), name: 'the Land of the Two Rivers', seat: big.id, towns: in1, since: ago(8), how: 'treaty', color: 2, flag: { inks: ['h', 'w', 'x'], cut: 5, sign: 'sy_river' }, byName: lead.name, was: [], story: [tale(8, G.cap(big.name) + ' and ' + G.town(in1[1]).name + ' sat down at one table. ' + lead.name + ' brought the paper, and somebody else had to bring a pen. They call it the Land of the Two Rivers.'), tale(3, 'A law of ' + big.name + ' holds in all of the Land of the Two Rivers now: guests eat first. Nobody clapped in ' + G.town(in1[1]).name + '.')] },
      { id: id(), name: 'the Reed Country', seat: first.id, towns: [], was: [first.id, others[others.length - 1].id], since: ago(30), how: 'grown', color: 4, flag: { inks: ['v', 'p'], cut: 6, sign: 'sy_grain' }, ended: ago(17), why: 'apart', story: [tale(30, 'Somebody drew a line around both of them with a stick, in the dust, and asked what to write inside. It said the Reed Country.'), tale(17, 'The Reed Country has come apart. There was no fight about it. It was like a coat that everybody had pulled at for years.')] });
    in1.forEach((k, i) => { const t = G.town(k); t.realm = S.realms[0].id; t.belong = i ? { since: ago(8), how: 'treaty', mood: [0, 34, 66][i], forced: i === 1 ? [{ id: 'guests', name: 'guests eat first', n: 0.4, tick: ago(3) }] : [] } : null; if (i && t.rule && !t.rule.laws.some(l => l.id === 'guests')) t.rule.laws.push({ id: 'guests', tick: ago(3), by: null, name: S.realms[0].name, realm: S.realms[0].id }); });
  }
  if (!S.blocs.length) S.blocs.push({ id: id(), name: 'the Three Bells', towns: [first.id].concat(others.slice(2).map(t => t.id)), who: [first.id], since: ago(5), against: big.id, why: { k: 'fear', id: big.id, words: 'because ' + big.name + ' has become so strong' }, story: [{ t: ago(5), text: 'Nobody said against whom. Everybody looked toward ' + big.name + '.' }] });
  if (!G.belongs) G.belongs = t => { const q = S.realms.find(x => x.id === t.realm), b = t.belong; return !q ? null : { realm: q, seat: !b, mood: b ? b.mood : 70, word: '', why: b ? (b.mood < 40 ? ['Nobody in ' + big.name + ' asks them anything', 'A law nobody here wanted: guests eat first', G.cap(big.name) + ' is far away'] : ['They think alike there and here', 'They were asked']) : [] }; };
  if (!G.realmOf) G.realmOf = t => S.realms.find(q => q.id === t.realm && !q.ended) || null; if (!G.blocsOf) G.blocsOf = t => S.blocs.filter(b => !b.ended && b.towns.indexOf(t.id) >= 0); if (!G.allies) G.allies = t => S.blocs.filter(b => b.towns.indexOf(t.id) >= 0).reduce((l, b) => l.concat(b.towns.filter(k => k !== t.id).map(G.town)), []);
  if (!first.figure) first.figure = { id: id(), faith: creed2.id, by: of(first)[0].id, byName: of(first)[0].name, since: ago(0.2), stage: 0, mat: 'clay', need: {}, have: {}, done: 1, of: 2, who: null, idol: null, hands: [] };
  if (!G.placeRank) G.placeRank = t => { const n = S.people.filter(p => p.town === t.id).length; return n < 9 ? 'camp' : n < 24 ? 'village' : n < 50 ? 'town' : 'city'; };
  if (!G.flagOf) G.flagOf = t => { const q = G.realmOf(t), i = q ? q.color : T.indexOf(t); if (q && q.flag) return q.flag; return { inks: [['q', 'w', 'v'], ['n', 'x', 'w'], ['F', 'X', 'u'], ['z', 'v', 'w'], ['h', 'w', 'q']][i % 5], cut: i % 8, sign: q ? 'sy_river' : ['sy_tree', 'sy_star', 'sy_sun', 'sy_grain', 'sy_bird'][T.indexOf(t) % 5] }; };
  if (others[0] && !others[0].left) others[0].left = { from: first.id, k: 'side', id: old.id, name: old.name };
  if (!S.wars.length) S.wars.push({ id: id(), name: 'the Goat War', base: 'Goat War', a: Math.min(first.id, big.id), b: Math.max(first.id, big.id), by: big.id, since: ago(15), until: ago(14.4), fights: 3, lost: { [first.id]: 2, [big.id]: 1 }, won: big.id, row: 'goat' });
  /* what they know, town by town */
  if (!S.firsts) {
    S.firsts = {}; const ids = Object.keys(S.known), all = Object.assign({}, S.known);
    ids.forEach((k, i) => { const p = G.person(all[k].by), t = all[k].tick > big.founded && i % 3 === 0 ? big : first; S.firsts[k] = Object.assign({}, all[k], { town: (p && T.some(q => q.id === p.town) && all[k].tick > T[1].founded ? p.town : t.id) }); });
    T.forEach((t, n) => { t.known = {}; ids.forEach((k, i) => { const f = S.firsts[k], late = f.tick > ago(22); if (f.town !== t.id && late && (i + n) % 3) return; if (f.town !== t.id && !late && n > 1 && (i * 7 + n) % 9 === 0) return; const src = G.town(f.town); t.known[k] = f.town === t.id ? Object.assign({ how: 'made', from: null }, f) : (i + n) % 11 === 0 ? { tick: Math.min(now, f.tick + 4000), by: of(t)[0] ? of(t)[0].id : f.by, byName: (of(t)[0] || {}).name || f.byName, n: 2, how: 'made', from: null } : { tick: Math.max(f.tick, t.founded), by: f.by, byName: f.byName, n: 1, how: ['learned', 'brought', 'taken'][(i + n) % 7 === 0 ? 2 : i % 2], from: src.id }; }); });
    const spare = ids.filter(k => !big.known[k]).slice(0, 3); big.odd = {}; spare.slice(0, 2).forEach(k => { big.odd[k] = { from: first.id, tick: ago(4), how: 'traded' }; }); big.lost = {}; if (spare[2]) big.lost[spare[2]] = { tick: ago(6), by: null, byName: 'Haru' };
    const rare = Object.keys(big.known).filter(k => big.known[k].tick > ago(9)).slice(0, 4); rare.forEach((k, i) => { big.known[k].who = [lead.id, long.id].slice(0, 1 + i % 2); });
    G.enterTown(G.town(G.focus)); S.known = G.town(G.focus).known;
    if (!G.onlyHere) G.onlyHere = t => Object.keys(t.known).filter(k => !T.some(q => q !== t && q.known[k])); if (!G.skillsOf) G.skillsOf = p => { const t = G.townOf(p); return Object.keys(t.known || {}).filter(k => (t.known[k].who || []).indexOf(p.id) >= 0); };
    if (!G.eraOf) G.eraOf = t => { let e = G.ERAS[0]; G.ERAS.forEach(q => { if (q.by && t.known[q.by]) e = q; }); return e; };
  }
  /* right and wrong */
  if (!G.OUTLOOK) { G.OUTLOOK = { care: { word: 'Altruistic', text: 'Others first' }, whole: { word: 'Holistic', text: 'Everything belongs together' }, divine: { word: 'Devout', text: 'Something good watches over us' }, hidden: { word: 'Occult', text: 'There are powers nobody talks about' }, duty: { word: 'Dutiful', text: 'A word is a word' }, fair: { word: 'Fair', text: 'To each their share' }, own: { word: 'Self-reliant', text: 'Everybody looks after themselves' } }; Object.keys(G.OUTLOOK).forEach(k => { G.OUTLOOK[k].icon = 'mo_' + k; }); }
  if (!S.people.some(p => p.outlook)) {
    const O = Object.keys(G.OUTLOOK); S.people.forEach((p, i) => { if (G.age(p) >= 16) { p.outlook = p.town === big.id ? O[i % 4 ? i % 3 : i % 7] : O[(i * 5) % 7]; p.guilt = (i * 37) % 100; } }); lead.outlook = 'care'; lead.guilt = 52;
    lead.deeds = [{ t: ago(3), k: 'helped', to: folk[9].id, good: 0.7, known: true }, { t: ago(1), k: 'broke', to: long.id, good: -0.5, known: true, x: 'a new handle' }, { t: ago(0.4), k: 'helped', to: second.id, good: 0.6, known: true }];
  }
  if (!G.moralsOf) {
    G.moralsOf = p => (p.outlook ? { outlook: p.outlook, word: G.OUTLOOK[p.outlook].word, text: G.OUTLOOK[p.outlook].text, icon: G.OUTLOOK[p.outlook].icon, second: p.id % 2 ? null : 'whole', guilt: p.guilt, words: p.guilt > 50 ? 'Sleeps badly, and knows why' : 'Looks after the others first', deeds: ['Sat with ' + second.name, 'Broke a promise to ' + long.name, 'Brought ' + folk[9].name + ' some bread'] } : null);
    if (!G.omenOf) { big.omen = { k: 'winter', by: second.id }; G.omenOf = t => (t.omen ? 'a hard winter is coming' : null); }
  }
  if (!S.cases) S.cases = [];
  if (!S.cases.length) { const c = (p, q, k, state, verdict, y, text) => S.cases.push({ id: id(), town: big.id, who: p.id, to: q ? q.id : null, k, t: ago(y), state, verdict, by: state === 'whispered' ? null : folk[13].id, saw: [folk[13].id], words: text }); c(folk[7], null, 'took', 'judged', 'work', 2, 'Took bread from the stores at night'); c(folk[10], long, 'broke', 'known', null, 0.5, 'Broke a promise to ' + long.name); c(folk[11], folk[12], 'told', 'whispered', null, 0.1, 'Told a story about ' + folk[12].name + ' that hurt'); }
  S.faiths.forEach((f, i) => { if (!f.leans) f.leans = ['divine', 'hidden', 'whole', 'care'][i % 4]; });
  /* and what the chronicle says about all of it */
  const low = t => t.name.replace(/^The /, 'the '), glass = Object.keys(first.known || S.known).find(k => k === 'glass' || k === 'soap') || Object.keys(S.known)[0], half = others[0] || first;
  log(12, 'side', long.name + ' said it so often that people began to say it back. They are the Old Way now.', { who: [long.id] }); log(8, 'realm', G.cap(low(big)) + ', ' + low(others[0] || first) + ' and ' + low(others[1] || first) + ' put their names under one sheet of paper. It is called the Land of the Two Rivers.'); log(5, 'bloc', 'Whoever attacks one of them has to deal with all of them, they said, and called it the Three Bells.');
  log(3, 'idol', 'The Listener is not in ' + low(half) + ' anymore. It stands in ' + low(big) + ' now, and looks the other way.'); log(2.5, 'learn', 'Two people came back to ' + low(half) + ' from ' + low(first) + ' and could suddenly make ' + G.an(glass) + '.', { what: glass, big: false }); log(2, 'lost', 'With old Haru, the last one who knew how to make ' + G.an(glass) + ' is gone from ' + low(half) + '.', { what: glass });
  log(1.2, 'feud', 'It was about the new oven. ' + G.cap(mine.name) + ' and ' + old.name + ' came to blows outside the bakery. Two people were hurt, and so was the oven.'); log(0.8, 'grudge', lead.name + ' and ' + long.name + ' have stopped saying good morning.', { who: [lead.id, long.id], big: false }); log(0.4, 'moral', folk[7].name + ' has made it good again, one loaf a day for a month.', { who: [folk[7].id], big: false });
  S.log.sort((a, b) => a.t - b.t); if (G.focusTown) G.focusTown(big.id); G.emit('loaded'); G.game.setSpeed(0);
  return { big: big.id, first: first.id, small: T.slice().sort((a, b) => of(a).length - of(b).length)[0].id, lead: lead.id, long: long.id, mine: mine.id, old: old.id, gone: gone.id };
}

/* ---- runs in the page: two ways that take more than one click, so that every picture can also be taken alone ---- */
function ways() {
  window.tale = (kind, town) => { G.ui.close(); G.ui.open('story'); [...document.querySelectorAll('.tale .choice')].find(b => b.textContent === 'Story').click(); document.querySelectorAll('.picks select').forEach((s, i) => { s.value = String([kind, town][i] || ''); s.dispatchEvent(new Event('change')); }); };
  window.bookOf = town => { G.ui.town(town, 'things'); const b = [...document.querySelectorAll('.town .quiet-key')].find(q => /everything they know/.test(q.textContent)); if (b) b.click(); };
}

/* ---- what is photographed: [name, what to do in the page, how many times to scroll on] ---- */
const SHOTS = [
  ['town-today', w => G.ui.town(w.big), 2], ['town-groups', w => G.ui.town(w.big, 'groups'), 3], ['town-laws', w => G.ui.town(w.big, 'laws'), 1], ['town-things', w => G.ui.town(w.big, 'things'), 2], ['town-others', w => G.ui.town(w.big, 'others'), 2], ['town-past', w => G.ui.town(w.big, 'past'), 2],
  ['first-today', w => G.ui.town(w.first), 1], ['first-groups', w => G.ui.town(w.first, 'groups'), 1], ['first-past', w => G.ui.town(w.first, 'past'), 2], ['small-today', w => G.ui.town(w.small), 1], ['small-groups', w => G.ui.town(w.small, 'groups'), 0], ['small-others', w => G.ui.town(w.small, 'others'), 0],
  ['person', w => { G.ui.person(w.lead); setTimeout(() => { const h = [...document.querySelectorAll('.card h3')].find(q => /^(Right and wrong|What .* thinks is right)$/.test(q.textContent) && q.offsetParent); if (h) document.querySelector('.card').scrollTop = h.offsetTop - document.querySelector('.card').offsetTop - 12; }, 250); }, 1], ['person-long', w => G.ui.person(w.long), 0],
  ['side', w => G.ui.side(w.mine), 2], ['side-old', w => G.ui.side(w.old), 0], ['side-gone', w => G.ui.side(w.gone), 0], ['feud', () => (G.S.feuds || [])[0] && G.ui.feud(G.S.feuds[0].id), 1], ['feud-house', () => G.S.feuds[1] && G.ui.feud(G.S.feuds[1].id), 0], ['feud-faith', () => G.S.feuds[2] && G.ui.feud(G.S.feuds[2].id), 0], ['feud-over', () => (G.S.feudsOver || [])[0] && G.ui.feud(G.S.feudsOver[0].id), 1],
  ['idol', () => (G.S.idols || [])[0] && G.ui.idol(G.S.idols[0].id), 1], ['idol-taken', () => (G.S.idols || [])[1] && G.ui.idol(G.S.idols[1].id), 0], ['idol-down', () => (G.S.idols || [])[2] && G.ui.idol(G.S.idols[2].id), 0], ['realm', () => (G.S.realms || [])[0] && G.ui.realm(G.S.realms[0].id), 2], ['realm-gone', () => (G.S.realms || [])[1] && G.ui.realm(G.S.realms[1].id), 0], ['bloc', () => (G.S.blocs || [])[0] && G.ui.bloc(G.S.blocs[0].id), 1], ['faith', () => G.S.faiths[0] && G.ui.faith(G.S.faiths[0].id), 1],
  ['list-people', () => { G.ui.close(); G.ui.open('people'); }, 0], ['list-faiths', () => { G.ui.open('people'); [...document.querySelectorAll('.folk .choice')].find(b => b.textContent === 'Faiths').click(); }, 0], ['list-groups', () => { G.ui.open('people'); [...document.querySelectorAll('.folk .choice')].find(b => b.textContent === 'Groups').click(); }, 1], ['list-countries', () => { G.ui.open('people'); [...document.querySelectorAll('.folk .choice')].find(b => b.textContent === 'Countries').click(); }, 0],
  ['book-world', () => G.ui.open('inventions'), 0], ['book-town', w => bookOf(w.small), 0], ['book-far', w => { bookOf(w.small); setTimeout(() => { const h = [...document.querySelectorAll('.book h3')].find(q => /Known elsewhere/.test(q.textContent)); if (h) h.scrollIntoView({ block: 'start' }); }, 250); }, 0],
  ['item', () => { const f = G.S.firsts || G.S.known, k = Object.keys(f).filter(q => G.INV[q] && G.S.towns.filter(t => t.known && t.known[q] && t.known[q].how === 'made').length > 1)[0] || 'pot'; G.ui.item(k); setTimeout(() => { const h = [...document.querySelectorAll('.card h3')].find(q => q.textContent === 'Who knows how'); if (h) h.scrollIntoView({ block: 'start' }); }, 250); }, 0],
  ['story', () => tale(), 0], ['story-quarrels', () => tale('feud'), 0], ['story-realms', () => tale('realm'), 0], ['story-town', w => tale('', w.big), 0], ['places', () => { tale(); [...document.querySelectorAll('.tale .choice')].find(b => b.textContent === 'Places').click(); }, 0]
];
const NOTICES = w => { const S = G.S, t = G.town(w.big), side = G.byId(S.sides, w.old); G.ui.close(); if (side) G.emit('side', { side, town: t, what: 'new' }); if (t.rule) G.emit('rule', { town: t, how: 'vote' }); if ((S.idols || [])[1]) G.emit('idol', { idol: S.idols[1], what: 'taken' }); };
const NOTICES2 = w => { const S = G.S, t = G.town(w.big), first = G.town(w.first); if ((S.realms || [])[0]) G.emit('realm', { realm: S.realms[0], what: 'born' }); if (S.feuds[0]) G.emit('feud', { feud: S.feuds[0], town: t, what: 'blows' }); G.emit('lost', { town: first, id: Object.keys(S.known)[5], who: null }); if ((S.blocs || [])[0]) G.emit('bloc', { bloc: S.blocs[0], what: 'born' }); if (first.rule) G.emit('rule', { town: first, how: 'grow' }); };

(async () => {
  const [W, H] = o.size.split('x').map(Number), b = await chromium.launch(), p = await b.newPage({ viewport: { width: W, height: H } }), errors = new Set(), shots = [], bad = new Set();
  p.on('pageerror', e => errors.add(e.message + ' ' + (e.stack || '').split('\n').slice(1, 3).join(' '))); p.on('console', m => { if (/error|warn/.test(m.type()) && !/ERR_FILE|Failed to load/.test(m.text())) errors.add(m.text()); });
  await p.goto('file://' + path.join(__dirname, '..', 'index.html')); await p.waitForTimeout(500);
  await p.evaluate(s => { let q = JSON.parse(s); G.game.importText(typeof q === 'string' ? q : s); G.game.setSpeed(0); }, fs.readFileSync(save, 'utf8')); await p.waitForTimeout(400);
  const w = o.bare ? await p.evaluate(() => { const T = G.S.towns.slice().sort((a, b) => G.S.people.filter(p => p.town === b.id).length - G.S.people.filter(p => p.town === a.id).length), s = G.S.sides || [], q = G.S.people.find(p => p.town === T[0].id && G.age(p) > 25); return { big: T[0].id, first: G.S.towns[0].id, small: T[T.length - 1].id, lead: q.id, long: q.id, mine: (s[0] || {}).id, old: (s[1] || s[0] || {}).id, gone: (s[2] || s[0] || {}).id }; }) : await p.evaluate(furnish);
  await p.evaluate(ways); await p.waitForTimeout(700);
  /* No loose ends in any words, nothing wider than its place, nothing smaller than the smallest text there was. */
  const look = name => p.evaluate(n => { const c = document.querySelector('.side'), out = [], text = c.innerText; if (/undefined|NaN|\{\w+\}|null|\[object|\u2014| \./.test(text)) out.push(n + ': ' + (/.{0,40}(undefined|NaN|\{\w+\}|null|\[object|\u2014| \.).{0,40}/.exec(text) || [''])[0]);
    c.querySelectorAll('.body *').forEach(e => { if (!e.offsetParent || e.tagName === 'CANVAS') return; const r = e.getBoundingClientRect(), box = c.querySelector('.body').getBoundingClientRect(); if (r.width && r.right > box.right + 1 && !e.closest('.stage')) out.push(n + ': too wide, ' + (e.className || e.tagName) + ' ' + e.textContent.slice(0, 40)); if (e.children.length === 0 && e.textContent && parseFloat(getComputedStyle(e).fontSize) < 13) out.push(n + ': too small, ' + e.className); }); return out.slice(0, 4); }, name).then(l => l.forEach(q => bad.add(q)));
  const only = o.only ? String(o.only).split(',') : null, panel = async () => { const r = await p.evaluate(() => { const q = document.querySelector('.side').getBoundingClientRect(); return { x: q.x - 4, y: q.y - 4, width: q.width + 8, height: q.height + 8 }; }); return p.screenshot({ clip: r }); };
  for (const [name, act, more] of SHOTS) {
    if (only && !only.some(q => name.indexOf(q) === 0)) continue;
    await p.evaluate(([f, a]) => (0, eval)('(' + f + ')')(a), [act.toString(), w]).catch(e => errors.add(name + ': ' + e.message.split('\n')[0])); await p.waitForTimeout(520);
    for (let i = 0; i <= more; i++) {
      if (i) { const on = await p.evaluate(() => { const s = [...document.querySelectorAll('.body > .scroll')].pop(), t = s.scrollTop; s.scrollTop += s.clientHeight * 0.86; return s.scrollTop > t + 8; }); if (!on) break; await p.waitForTimeout(160); }
      const f = path.join(out, name + (i ? '-' + (i + 1) : '') + '-' + o.size + '.png'), png = await panel(); fs.writeFileSync(f, png); shots.push([name + (i ? ' ' + (i + 1) : ''), png.toString('base64')]); await look(name);
    }
  }
  if (!only || only.indexOf('notices') >= 0) for (const [n, f] of [['notices', NOTICES], ['notices-2', NOTICES2]]) { await p.evaluate(([g, a]) => (0, eval)('(' + g + ')')(a), [f.toString(), w]).catch(e => errors.add(n + ': ' + e.message.split('\n')[0])); await p.waitForTimeout(600); await p.screenshot({ path: path.join(out, n + '-' + o.size + '.png') }); await p.waitForTimeout(9500); }
  /* all of them on one sheet, five in a row */
  if (shots.length) { const q = await b.newPage({ viewport: { width: 2120, height: 900 } }); await q.setContent('<body style="margin:0;background:#777;display:flex;flex-wrap:wrap;gap:8px;align-items:flex-start;font:14px monospace">' + shots.map(s => '<figure style="margin:0"><figcaption>' + s[0] + '</figcaption><img src="data:image/png;base64,' + s[1] + '"></figure>').join('') + '</body>'); await q.waitForTimeout(300); await q.screenshot({ path: path.join(out, 'sheet-' + o.size + '.png'), fullPage: true }); }
  console.log(shots.length + ' pictures in ' + out + '\n' + ([...errors].join('\n') || 'no errors') + (bad.size ? '\n' + [...bad].join('\n') : '\nno loose ends')); await b.close();
})();
