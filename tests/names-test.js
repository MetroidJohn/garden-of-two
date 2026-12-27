/* What places are called: js/28-names.js. Sixty worlds with forty names for every kind of place: none comes up twice in a world, hardly any in two worlds, none is too long, rude or on a real map, and every
   sentence still reads well with any of them in it. Then three old worlds go on living: what had a name keeps it, new places get new ones, and a world that was saved gives the same names as before.
     node tests/names-test.js [part=many,words,texts,worlds,samples] [worlds=60] [names=40] [secs=6] [show=1] */
'use strict';
const path = require('path'), fs = require('fs'), assert = require('assert'), o = { part: 'many,words,texts,worlds,samples', worlds: 60, names: 40, secs: 6 }; process.argv.slice(2).forEach(a => { const i = a.indexOf('='); o[a.slice(0, i)] = a.slice(i + 1); });
const JS = path.join(__dirname, '../js'); for (const f of fs.readdirSync(JS).sort()) if (/^([0-4]\d|50)-.*\.js$/.test(f)) require(path.join(JS, f));
const N = G.naming, L = N.lists, parts = o.part.split(','), say = (...a) => console.log(...a), bare = s => s.toLowerCase().replace(/^the /, ''), LANDS = ['sea', 'desert', 'mountains', 'ice', 'steppe', 'jungle', 'forest', 'plain', 'shore'];

/* ---- a stand-in for a world: nobody lives in it, but it has a seed, forty people with names, and a list for everything ---- */
const RULES = ['elders', 'circle', 'leader', 'house', 'keepers', 'crafts', 'council', 'votes', 'strong', null], IDEAL = ['own', 'open', 'new', 'peace', 'free', 'earth', 'sky'], SIGN = ['tree', 'star', 'moon', 'sun', 'river', 'flame', 'hand', 'dream', 'grain', 'bird'], ORE = ['copper_ore', 'tin_ore', 'iron_ore', 'coal', 'salt', 'oil', 'gold', 'stone'], WHY = Object.keys(G.WHYTOWN);
function world(seed) {
  const r = G.seeded(seed ^ 77), any = l => l[Math.floor(r() * l.length)], all = G.names.f.concat(G.names.m), folk = Array.from({ length: 40 }, () => any(all)), crew = () => [any(folk), any(folk)];
  const S = G.S = { seed, next: 1, towns: [{ name: 'The Garden' }], ruins: [], lands: [], peaks: [], passes: [], mines: [], realms: [], blocs: [] }, put = (l, name, more) => { S[l].push(Object.assign({ name }, more)); return name; };
  const give = {
    town: k => put('towns', N.town(k, { why: any(WHY), item: r() < 0.06 ? any(ORE) : null, who: crew(), home: any(S.towns).name }, r()).name), land: k => put('lands', N.land(k, crew(), r(), 1 + Math.floor(r() * 24)).name, { kind: k }), peak: () => put('peaks', N.peak(r())), way: k => put('passes', N.way(k, crew(), r(), any(S.towns).name)), dig: k => put('mines', N.dig(k, crew(), r(), any(S.towns).name)),
    realm: () => { const rule = any(RULES); return put('realms', N.realm({ a: any(S.towns).name, b: any(S.towns).name, n: 2 + Math.floor(r() * 4), how: any(['grown', 'treaty', 'won']), rule, alone: /leader|house|strong/.test(rule), who: crew(), h: any(folk), near: r() < 0.5 && S.lands.length ? any(S.lands.filter(l => l.kind !== 'line' && l.kind !== 'ice' && l.kind !== 'shore')) : null, faith: 'sy_' + any(SIGN), creed: 'the Quiet Ones', same: r() < 0.3, ideal: [any(IDEAL), r() < 0.5 ? 1 : 2] }, r()).name); }
  }; return { S, r, any, give };
}
const KINDS = Object.keys(L.town).map(k => ['town', k]).concat(LANDS.concat('line').map(k => ['land', k]), [['peak', 'peak'], ['way', 'pass'], ['way', 'tunnel'], ['dig', 'quarry'], ['dig', 'mine'], ['dig', 'well'], ['realm', 'realm']]), label = q => (q[0] === 'town' ? 'town by ' : '') + q[1];

/* Words that have no business on a map, turned by thirteen letters, so that they do not stand here either. The game has its own check: it goes by sounds. This one goes by letters. */
const turn = s => s.replace(/[a-z]/g, c => String.fromCharCode((c.charCodeAt(0) - 84) % 26 + 97)), RUDE = turn('shpx fuvg phag pbpx qvpx cvff gvgf gjng fyhg juber jnax nefr ovgpu onfgneq avttre avttn snttbg snt qlxr xvxr fcvp puvax tbbx jbc pbba cnxv ergneq encr cbea nahf nany cravf intvan qvyqb obbo gheq penc obyybpxf ohttre funt cevpx chffl cbbc sneg frzra fcrez anmv uvgyre fngna qnza uryy fynir fnintr fghcvq vqvbg ahqr anxrq').split(' ');
const FAIR = /peacock|woodcock|farthe|grape|sparse|spice|shell|hello|basement|saturday|sturdy|canal|scrape/g;      // there are birds and grapes in some of them
const rude = s => bare(s).split(/[^a-z]+/).filter(w => w && RUDE.some(q => w === q || w === q + 's' || (q.length > 3 && w.replace(FAIR, '').includes(q))));
const odd = (s, most) => s.length > most ? 'too long' : !/^(the )?[A-Z][A-Za-z\u2019]*([ -][A-Za-z][A-Za-z\u2019]*)*$/.test(s) ? 'letters' : / {2}|--|\bthe the\b|undefined|\bnull\b|\bnobody nobody\b/i.test(s) ? 'a hole' : /\b(\w+) \1\b/i.test(s) ? 'twice the same' : rude(s).length ? 'rude' : /(grey|colour|harbour|plough|mould|centre|theatre|woollen|sulphur|towards)\b/i.test(s) ? 'not American' : null;

if (parts.includes('many')) {
  const seen = {}, where = {}, tally = (q, name, w) => { const k = label(q); ((seen[k] = seen[k] || {})[name] = seen[k][name] || new Set()).add(w); (where[name] = where[name] || new Set()).add(w); }, t0 = Date.now(); let worst = 0, n = 0, most = '';
  for (let w = 0; w < +o.worlds; w++) {
    const W = world((w * 7919 + 4711) % 99991), had = new Set(['garden']), said = {};
    for (const q of KINDS) for (let i = 0; i < +o.names; i++) {
      const name = W.give[q[0]](q[1]), why = odd(name, q[0] === 'town' ? 18 : 24); n++; assert(!why, why + ': ' + name + ' (' + label(q) + ')'); assert(!had.has(bare(name)), 'twice in one world: ' + name); had.add(bare(name)); tally(q, name, w);
      if (q[0] === 'land' && q[1] !== 'line') bare(name).replace(/\u2019s?(?= |$)/g, '').split(/[ -]/).filter(x => !/^(the|of|and|a|where|no|in|by|on|at|with|that)$/.test(x)).forEach(x => { x = x.length > 3 ? x.replace(/(ss|us|is)$|s$/, '$1') : x; said[x] = (said[x] || 0) + 1; if (said[x] > worst) { worst = said[x]; most = x + ' in ' + name; } });
    }
  }
  const share = l => { const all = Object.values(l), total = all.reduce((s, q) => s + q.size, 0); return all.filter(q => q.size > 1).reduce((s, q) => s + q.size, 0) / total * 100; }, by = Object.keys(seen).map(k => [k, share(seen[k])]), lands = by.filter(q => LANDS.includes(q[0])).reduce((s, q) => s + q[1], 0) / LANDS.length;
  say('many: ' + n + ' names in ' + o.worlds + ' worlds, ' + ((Date.now() - t0) / n).toFixed(2) + ' ms each. No name twice in a world, and no word more than ' + worst + ' times among the lands of one'); assert(worst <= 3, 'a word comes up all the time: ' + most);
  say('  how many come up in more than one world, in percent: ' + by.map(q => q[0] + ' ' + q[1].toFixed(1)).join(', ')); say('  that is ' + lands.toFixed(1) + ' for the lands, ' + (by.reduce((s, q) => s + q[1], 0) / by.length).toFixed(1) + ' for all kinds of places' + (o.show ? '. Most often: ' + Object.keys(where).sort((a, b) => where[b].size - where[a].size).slice(0, 40).map(k => k + ' ' + where[k].size).join(', ') : ''));
  /* As many names as a world really has after ninety years, and one other world beside it: that is what somebody sees who begins again. */
  const real = {}; let total = 0; for (let w = 0; w < +o.worlds; w++) { const W = world((w * 104729 + 17) % 99991); [['town', 12], ['land', 4], ['peak', 3], ['way', 3], ['dig', 8], ['realm', 5]].forEach(([k, m]) => KINDS.filter(q => q[0] === k && q[1] !== 'line').forEach(q => { for (let i = 0; i < (k === 'town' ? 2 : m); i++) { const name = W.give[k](q[1]); total++; (real[name] = real[name] || new Set()).add(w); } })); }
  const twice = share(real); say('  with as many names as a world of ninety years has (' + Math.round(total / o.worlds) + '): ' + twice.toFixed(2) + ' percent, over ' + o.worlds + ' worlds, all kinds together'); if (+o.worlds >= 60) { assert(lands < 3, 'the lands of different worlds are called the same too often'); assert(twice < 2, 'too many names come back'); }
}

if (parts.includes('words')) {                                              // the invented words, against every country, language and big city this machine knows by name
  const real = {}, plain = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(), add = s => plain(s).split(/[^a-z]+/).forEach(w => { if (w.length > 3) real[w] = 1; }), AZ = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'], land = new Intl.DisplayNames('en', { type: 'region', fallback: 'none' }), tongue = new Intl.DisplayNames('en', { type: 'language', fallback: 'none' });
  AZ.forEach(a => AZ.forEach(b => { const q = land.of(a + b), t = tongue.of((a + b).toLowerCase()); if (q) add(q); if (t) add(t); })); Intl.supportedValuesOf('timeZone').forEach(z => add(z.split('/').pop())); let n = 0; const sound = [];
  for (let w = 0; w < 300; w++) { G.S = { seed: w * 331 + 7, next: 1 }; const r = G.seeded(w), l = []; for (let i = 0; i < 40; i++) { const s = N.word(r, i % 3 ? LANDS[i % 9] : null); assert(/^[A-Z][a-z]{4,9}$/.test(s), 'not a word: ' + s); assert(!rude(s).length, 'rude: ' + s); assert(!real[s.toLowerCase()], 'a real place or language: ' + s); l.push(s); n++; } sound.push(new Set(l.map(s => s.slice(-3)))); }
  let same = 0, own = 0; for (let i = 0; i < 299; i++) { own += sound[i].size; sound[i].forEach(e => { if (sound[i + 1].has(e)) same++; }); } say('words: ' + n + ' of them, none is a country, a language or a big city; the words of one world end in ' + (own / 299).toFixed(0) + ' ways, and share ' + (same / 299).toFixed(1) + ' of those with the next world'); assert(same / own < 0.25, 'all worlds sound the same');
}

if (parts.includes('texts')) {                                              // every sentence with a place in it, with names of every sort: {c}, {line} and so on are places, the rest is a person
  const W = world(5), pool = {}; LANDS.concat('line').forEach(k => { pool[k] = Array.from({ length: 14 }, () => W.give.land(k)); }); pool.peak = Array.from({ length: 14 }, () => W.give.peak()); pool.way = Array.from({ length: 14 }, (x, i) => W.give.way(i & 1 ? 'pass' : 'tunnel')); pool.dig = Array.from({ length: 21 }, (x, i) => W.give.dig(['quarry', 'mine', 'well'][i % 3])); pool.town = Object.keys(L.town).flatMap(k => [1, 2, 3].map(() => W.give.town(k))); pool.realm = Array.from({ length: 14 }, () => W.give.realm());
  pool.bloc = Array.from({ length: 10 }, (x, i) => N.bloc(i & 1 ? 'few' : 'sign', 2 + i % 3, i / 10 + 0.03)); pool.league = Array.from({ length: 10 }, (x, i) => N.league(3 + i % 4, W.S.towns.map(t => t.name), i / 10 + 0.07)); let n = 0; const bad = [], low = s => s.replace(/^The /, 'the ');
  const check = (s, where) => { n++; const h = /\{\w+\}|undefined|null| {2}| ,|\.\.|\b[Tt]he [Tt]he\b|\b(a|an) the\b|\bthe The\b|\b(\w+) \2\b(?<!had had)/.exec(s); if (h) bad.push(where + ': [' + h[0] + '] ' + s); }, fill = (s, slots) => s.replace(/\{(\w+)\}/g, (a, k) => slots[k] === undefined ? ['Ada', 'Ben', 'Cai', 'Dot', 'Eli'][(k.charCodeAt(0) + k.length) % 5] : slots[k]).replace(/(^|[.?] )([a-z])/g, (a, b, c) => b + c.toUpperCase());
  const V = G._voyage; for (const k of LANDS) pool[k].forEach(c => { check(fill(V.said[k], { n: 'Ada and Ben', c }), k); Object.values(V.why).flat().forEach(w => check(w.replace(/\{p\}/g, 'Ada'), 'why')); }); G._climate.crossed.flat().forEach(s => pool.line.forEach(line => check(fill(s, { line }), 'line')));
  Object.values(G.DIPLO.league).flat().forEach((s, i) => pool.league.forEach((l, j) => check(fill(s, { l, g: low(pool.town[(i + j) % 18]), t: low(pool.town[(i + j * 5) % 18]), a: low(pool.town[(i + j * 2) % 18]), b: low(pool.town[(i + j * 3 + 1) % 18]) }), 'league')));
  /* The others as they stand in the files: which slots hold a place, and of what kind. */
  [['25-passes.js', { name: 'way', Name: 'way' }], ['41-digging.js', { m: 'dig', M: 'dig', t: 'town' }], ['42-under.js', { a: 'dig', b: 'dig', m: 'dig' }], ['23-disaster-words.js', { peak: 'peak', town: 'town' }], ['49-realms.js', { r: 'realm', b: 'bloc', q: 'realm', s: 'town', t: 'town' }], ['49-yonder.js', { x: 'town', h: 'town', t: 'town' }], ['50-diplomacy-words.js', { a: 'town', b: 'town', at: 'town' }]].forEach(([file, slots]) => {
    const text = fs.readFileSync(path.join(JS, file), 'utf8'), K = Object.keys(slots), l = [...text.matchAll(/'((?:[^'\\\n]|\\.)*)'/g)].map(m => JSON.parse('"' + m[1].replace(/\\'/g, '\'').replace(/"/g, '\\"') + '"')).filter(s => / /.test(s) && s.length > 24 && /[.?]$/.test(s) && K.some(k => s.includes('{' + k + '}'))); assert(l.length > 3, 'no sentences in ' + file);
    l.forEach((s, i) => { for (let j = 0; j < 4; j++) { const f = {}; K.forEach((k, m) => { f[k] = low(pool[slots[k]][(i + j * 5 + m * 3) % pool[slots[k]].length]); }); check(fill(s, f), file); } });
  });
  say('texts: ' + n + ' sentences with a place in them, ' + bad.length + ' of them do not read well' + (bad.length ? '\n  ' + bad.slice(0, 20).join('\n  ') : '')); assert(!bad.length, 'sentences that do not fit the names');
}

if (parts.includes('worlds')) {
  const open = t => { const q = JSON.parse(t); G.unpack(typeof q === 'string' ? q : t); }, lists = () => { const S = G.S; return [].concat(S.towns, S.ruins || [], S.lands || [], (S.peaks || []).filter(p => p.name), S.passes || [], S.mines || [], S.realms || [], S.blocs || []); }, tries = () => LANDS.map((k, i) => N.land(k, ['Ada'], 0.1 + i / 11, 5).name).concat(N.peak(0.3), N.way('pass', ['Ada'], 0.4), N.dig('mine', ['Ada'], 0.6), N.town('open', { why: 'far', who: ['Ada'], home: 'The Garden' }, 0.8).name);
  for (const w of ['y91b', 'w5', 's1']) {
    open(fs.readFileSync(path.join(__dirname, 'worlds', w + '.txt'), 'utf8')); G.S.flow = G.C.LEAP; const was = lists().map(q => [q, q.name]), old = new Set(was.map(q => bare(q[1]))), y0 = G.date().year, t0 = Date.now(), log = G.S.log[G.S.log.length - 1], found = () => lists().filter(q => !old.has(bare(q.name)));
    while (Date.now() - t0 < o.secs * 1000 || (found().length < 2 && Date.now() - t0 < 20000)) for (let i = 0; i < 60; i++) G.tick();
    const fresh = found(), S = G.S, names = fresh.map(q => q.name), l = lists().map(q => bare(q.name)); was.forEach(([q, name]) => { if (lists().includes(q)) assert.strictEqual(q.name, name, 'a place was given another name'); });
    assert(fresh.length, 'no new names in ' + w); names.forEach(s => { const why = odd(s.replace(/^The /, 'the ').replace(/\u017baneta|O\u2019Neil/g, 'Ada'), 30); assert(!why, why + ': ' + s); }); assert.strictEqual(new Set(l).size, l.length, 'two places with one name: ' + l.filter((s, i) => l.indexOf(s) !== i));
    S.log.slice(S.log.indexOf(log) + 1).filter(e => names.some(s => e.text.includes(s) || e.text.includes(s.replace(/^The /, 'the ')))).forEach(e => assert(!/undefined|\{\w+\}| {2}|\b[Tt]he [Tt]he\b|\bthe The\b/.test(e.text), 'a sentence with a hole: ' + e.text));
    const look = () => JSON.stringify([S.tick, G.S.rng, lists().map(q => [q.id, q.name]), G.S.named || null, G.S.line || null, G.S.people.length]), a = look(), b = tries(), text = G.pack(); G.unpack(text); assert.strictEqual(JSON.stringify([G.S.tick, G.S.rng, lists().map(q => [q.id, q.name]), G.S.named || null, G.S.line || null, G.S.people.length]), a, 'not the same after opening'); assert.deepStrictEqual(tries(), b, 'the next names would be others'); assert.strictEqual(G.pack().length, text.length);
    say('worlds: ' + w + ', year ' + y0 + ' to ' + G.date().year + ', ' + was.length + ' old names kept, ' + fresh.length + ' new ones: ' + names.join(', '));
  }
}

if (parts.includes('samples')) for (const seed of [31337, 777, 2024]) {
  const W = world(seed), l = []; ['sea', 'mountains', 'forest', 'plain', 'shore', 'desert', 'steppe', 'jungle', 'ice', 'sea', 'forest', 'plain', 'mountains', 'shore', 'line'].forEach(k => l.push(W.give.land(k))); l.push(W.give.peak(), W.give.peak()); Object.keys(L.town).concat('sea', 'open', 'woods').forEach(k => l.push(W.give.town(k))); ['pass', 'tunnel', 'pass'].forEach(k => l.push(W.give.way(k))); ['quarry', 'mine', 'mine', 'mine', 'well', 'quarry', 'mine'].forEach(k => l.push(W.give.dig(k))); for (let i = 0; i < 4; i++) l.push(W.give.realm());
  say('seed ' + seed + ': ' + l.join(' | '));
}
say('Everything has a name of its own.');
