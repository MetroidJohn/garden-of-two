/* Idols: made, visited, pushed over, raised, carried off, brought back, forgotten. Prints every one with its story and checks that nothing comes apart.
     node tests/idols-test.js                                    worlds/w1.txt, worlds/w5.txt and a new world, a few years each, and everything that can happen to an idol
     node tests/idols-test.js part=1                             only one of the four: 1, 2, 3, or 4, a war about it
     node tests/idols-test.js from=save.txt years=30             one world for longer. Or seed=2 years=65, [flow=1] [save=out.txt] [story=0] [idols=0: without them]
     node tests/idols-test.js words=1                            every sentence there is, filled in, for reading
   Ends with an error if a check fails. */
'use strict';
const path = require('path'), fs = require('fs'), o = { limit: 50, story: 1, idols: 1 };
process.argv.slice(2).forEach(a => { const [k, v] = a.split('='); o[k] = k === 'from' || k === 'save' ? v : +v; });
for (const f of fs.readdirSync(path.join(__dirname, '../js')).sort()) if (/^([0-4]\d|50)-.*\.js$/.test(f)) require(path.join(__dirname, '../js', f));
if (!G.TALK.idol) G.TALK.idol = [0, 1, 2, 3, 4, 5].map(() => [['Who is that?', 'That is {idol}.', 'Why?']]);          // the real words are in js/46-talk-7.js
const I = G._.idols, DAY = G.C.DAY, bad = new Map(), fail = (what, more) => { if (!bad.has(what)) bad.set(what, more === undefined ? '' : ' ' + String(more).slice(0, 220)); };
const wrong = s => typeof s !== 'string' || !s.trim() || /undefined|NaN|\{|\}|  |\u2014|null|\[object| ,| \.(?!\w)/.test(s);
const low = s => String(s).replace(/^The /, 'the ');

/* ---- what has to be true at any moment ---- */
function sound(when) {
  const S = G.S, themes = Object.keys(I.SHAPE), mine = new Map();
  S.idols.forEach(i => {
    const b = S.builds.filter(q => q.idol === i.id), l = i.look, say = (w, more) => fail(when + ': ' + w, i.name + ' ' + (more || ''));
    if (mine.has(i.id)) say('two idols with one number'); mine.set(i.id, i);
    if (i.state === 'stands' && b.length !== 1) say('an idol that stands has ' + b.length + ' buildings');
    if (i.state === 'taken' && b.length !== (i.trip === undefined ? 1 : 0)) say('a trophy has ' + b.length + ' buildings');
    if (i.state === 'toppled' && b.length > 1) say('a fallen idol has ' + b.length + ' buildings');
    if (!['stands', 'toppled', 'taken'].includes(i.state)) say('an unknown state', i.state);
    b.forEach(q => { if (i.build !== q.id || q.k !== 'idol' || q.town !== i.town || q.w !== 1 || q.h !== 1) say('building and idol do not belong together'); if ((q.state === 2) !== (i.state === 'toppled')) say('one lies and the other stands'); if (JSON.stringify(q.look) !== JSON.stringify(l)) say('two different looks', JSON.stringify(q.look) + JSON.stringify(l)); });
    if (i.build && !b.length) say('remembers a building that is gone');
    if (!l || !themes.includes(l.theme) || !(l.stage >= 0 && l.stage <= 3) || l.stage !== i.stage || ![null, 'f', 'm'].includes(l.who) || !(l.gifts >= 0 && l.gifts <= 6 && l.gifts % 1 === 0)) say('a look that nobody can draw', JSON.stringify(l));
    if (!G.byId(S.towns, i.town) || !G.byId(S.towns, i.home)) say('stands in a town that does not exist');
    if (wrong(i.name) || wrong(i.words) || !i.story.length || i.story.some(q => wrong(q.text) || !(q.t >= 0))) say('words are missing', i.story.map(q => q.text).join(' | ') + i.words);
    if (!i.byName || !(i.made >= 0)) say('nobody knows who made it, or when');
  });
  S.builds.forEach(b => { if (b.k === 'idol' && (!mine.has(b.idol) || mine.get(b.idol).build !== b.id)) fail(when + ': a building without an idol', JSON.stringify(b)); });
  S.towns.forEach(t => { const g = t.figure; if (g && (!g.need || !G.byId(S.faiths, g.faith) || Object.keys(g.have).some(k => g.have[k] > g.need[k]))) fail(when + ': a strange plan', JSON.stringify(g)); });
}

/* ---- watching a world live ---- */
const made = {}, took = {}, back = {}, starts = [], went = new Map(), acts = new Map(), plan = new Map(); let inIdol = 0, visits = 0, gifts = 0, empty = 0, lost = 0, believerDays = 0, marks = [], asked = 0, askedByKids = 0; const whys = {};
{ const keep = G.keepTalk; G.keepTalk = function (p, q, talk) { if (talk.topic === 'idol') { asked++; if (G.age(p) < 13) askedByKids++; } return keep.apply(this, arguments); }; }
{ const add = G.addStock, act = G.idolDo, note = G.note;
  G.addStock = function (id, n) { if (inIdol && n < 0) took[id] = (took[id] || 0) - n; return add.apply(this, arguments); };
  G.idolDo = function (p, a, s) {
    const n = p.need, t = G.date().t, had = p.carry && Object.assign({}, p.carry), i = G.idol(s[3]), g0 = i ? i.gifts : 0; inIdol++; const r = act.apply(this, arguments); inIdol--;
    if (s[2] === 'begin' && a.type === 'worship') { if (n.food < 30 || n.water < 30 || n.rest < 24) fail('goes there hungry or tired', p.name + ' ' + JSON.stringify(n)); if (t > G.C.NIGHT) fail('goes there at night', p.name + ' ' + t); }
    if (s[2] === 'stood' && r === 1) { visits++; whys[s[4]] = (whys[s[4]] || 0) + 1; if (i && i.gifts > g0) gifts++; const l = went.get(p.id) || []; l.push(G.S.tick); went.set(p.id, l); }
    if (s[2] === 'fetch' && r === 1 && !(p.carry && p.carry.parts)) fail('fetched nothing', p.name); if (s[2] === 'put' && r === 1 && had) made[had.id] = (made[had.id] || 0) + had.n;
    return r;
  };
  G.on('thought', e => { if (wrong(e.text)) fail('a thought with a hole in it', e.text); if (/felt nothing at all|Somebody coughed|Did not tell anybody\.$|all there was to say|heard only the wind/.test(e.text)) empty++; }); G.on('log', e => { if (wrong(e.text)) fail('a sentence with a hole in it', e.text); });
}
const events = {}; G.on('idol', e => { events[e.what] = (events[e.what] || 0) + 1; if (!e.idol || !['made', 'greater', 'toppled', 'taken', 'back', 'raised'].includes(e.what)) fail('a strange event', e.what); });
const cpu = () => process.cpuUsage().user / 1e6;                         // seconds of work, so that a busy computer does not make the worlds younger
function live(until, limit) {
  const t0 = cpu();
  while (G.cal() < until && cpu() - t0 < limit) {
    G.tick(); const S = G.S;
    if (S.tick % 40 === 0) S.people.forEach(p => { const a = p.act, w = acts.get(p.id); if (!a || !/^(figure|worship|push)$/.test(a.type)) { acts.delete(p.id); return; } if (!w || w[0] !== a) { acts.set(p.id, [a, S.tick]); return; } if (S.tick - w[1] > 700) fail('somebody is stuck', p.name + ' ' + a.label + ' ' + JSON.stringify(a.steps[a.i])); });
    if (S.tick % DAY === 60) { if (G.today().newYear && (G.date().year - 1) % 10 === 0) marks.push((G.date().year - 1) + ': ' + Object.keys(S.known).length); sound('day by day'); S.people.forEach(p => { if (p.faith && G.age(p) >= 14 && !p.at && G._.idolOf(p.faith.id, p.town)) believerDays++; }); }
  }
  return cpu() - t0;
}
function most() { let top = 0; went.forEach(l => l.forEach((t, i) => { let n = 0; for (let j = i; j < l.length && l[j] - t < DAY * 7; j++) n++; top = Math.max(top, n); })); return top; }
function open(file) { const x = JSON.parse(fs.readFileSync(file, 'utf8')); G.unpack(typeof x === 'string' ? x : JSON.stringify(x)); went.clear(); acts.clear(); }
function told() {
  const S = G.S; S.towns.forEach(t => {
    const l = S.idols.filter(i => i.town === t.id); if (!l.length) return; console.log('  ' + t.name + ', ' + S.people.filter(p => p.town === t.id).length + ' people');
    l.forEach(i => { const f = G.byId(S.faiths, i.faith), n = f ? S.people.filter(p => p.town === t.id && p.faith && p.faith.id === f.id).length : 0; console.log(`    ${G.cap(i.name)} (${i.state}${i.forgot ? ', forgotten' : ''}, stage ${i.stage}, ${I.MAT[i.mat].of}${i.who ? ', shows who began it' : ''}), made ${G.stamp(i.made)} by ${i.byName}, for ${f ? f.name : 'nobody'}, ${n} here; ${i.visits || 0} visits, ${i.gifts} gifts\n      ${i.words}`); if (o.story) i.story.forEach(q => console.log('      ' + G.stamp(q.t).padEnd(18) + q.text)); });
  });
}
function numbers(name, secs) {
  const S = G.S, big = S.towns.reduce((n, t) => n + S.faiths.filter(f => S.people.filter(p => p.town === t.id && p.faith && p.faith.id === f.id && G.age(p) >= 14).length >= 3).length, 0);
  console.log(`${name}: ${G.stamp()}, ${S.people.length} people, ${S.towns.length} towns, ${Object.keys(S.known).length} inventions. ${S.idols.length} idols, ${S.idols.filter(i => !i.forgot).length} of them known, for ${big} faiths with three or more in a town. ` +
    `Visits per believer in seven days: ${(visits / Math.max(1, believerDays) * 7).toFixed(2)}, at most ${most()}. Gifts ${gifts}, nothing felt ${empty}. Why they come: ${JSON.stringify(whys)}. Talks about one ${asked}, begun by children ${askedByKids}. ${JSON.stringify(events)}. Inventions by year ${marks.splice(0).join(', ') || '-'}. ${secs.toFixed(0)} s, ${(G.pack().length / 1024).toFixed(0)} KB`);
}
/* Whatever went into the figures has left the stores. */
function paid() { Object.keys(made).forEach(k => { if ((took[k] || 0) < made[k]) fail('something was made out of nothing', k + ' ' + made[k] + ' of ' + (took[k] || 0)); }); }

/* ---- a saved world comes back the same, also in the middle of the work ---- */
function saved(when) { const a = JSON.stringify(JSON.parse(G.pack()).idols), t = G.pack(); G.unpack(t); if (JSON.stringify(JSON.parse(G.pack()).idols) !== a) fail(when + ': saved and loaded is not the same'); sound(when + ', loaded'); acts.clear(); }

/* ---- everything that can happen to one, on purpose ---- */
function trouble() {
  const S = () => G.S, days = n => live(G.cal() + n * DAY * (S().flow || 1), 40), done = [], cared = x => I.believers(G.byId(S().faiths, x.faith), G.town(x.town)).length > 2;
  const own = x => x.state === 'stands' && !x.forgot && x.build && cared(x), one = (n) => S().idols.filter(own)[n || 0] || S().idols.find(own);
  const until = (test, most) => { let n = 0; while (n < most && !test()) { days(1); n++; } return n; }, stands = id => !!G.idol(id) && G.idol(id).state === 'stands';

  function tornDown() {
    const i = one(); if (!i) return; const id = i.id; G.takeDown(i.build); sound('torn down'); saved('torn down'); days(1.2); if (!G.idol(id) || !G.idol(id).build) fail('torn down: nobody has put it anywhere');
    const n = until(() => stands(id), 14); if (!stands(id)) fail('torn down: it was never raised'); done.push('torn down, up again after ' + (n + 1) + ' days');
  }
  /* by somebody of another faith, by somebody disappointed, by the wind */
  function pushedOver(how) {
    const i = one(how === 'sore' ? 1 : 0); if (!i) return; const id = i.id, p = S().people.find(x => x.town === i.town && !x.at && G.age(x) > 16 && x.faith && (x.faith.id === i.faith) === (how === 'sore')); if (how !== 'wind' && !p) return;
    if (!G._.toppleIdol(id, how === 'wind' ? null : how === 'rival' ? p.id : p)) fail(how + ': it did not fall'); if (G._.toppleIdol(id, p)) fail(how + ': it fell twice'); sound(how); saved(how);
    const n = until(() => stands(id), 16); if (!stands(id)) fail(how + ': it was never raised', i.name); if (n < 2) fail(how + ': raised in no time', n); done.push(how + ', up after ' + n + ' days');
  }
  /* somebody has made up their mind, and goes out at night by themselves */
  function atNight() {
    const i = one(); if (!i) return; const id = i.id, p = S().people.find(x => x.town === i.town && !x.at && !x.sick && G.age(x) > 16 && G.age(x) < 60 && x.id !== i.by && !x.leaving), at = []; if (!p) { done.push('nobody there who could go out at night'); return; } S().noWar = false;
    G.on('idol', e => { if (e.what === 'toppled' && e.idol.id === id) at.push(G.date().t); }); p.shove = { id, until: S().tick + DAY * 2 }; days(2); if (!at.length) { done.push('nobody made it out at night this time'); return; }
    if (at[0] < G.C.NIGHT - 10 && at[0] > 60) fail('pushed over in broad daylight', at[0]); done.push('pushed over at night, tick ' + at[0] + ' of the day'); until(() => stands(id), 16);
  }
  /* carried off without a war, wanted back, brought back when the two towns have settled it */
  function wantedBack() {
    const i = one(); if (!i || S().towns.length < 2) return; const a = G.town(i.town), b = S().towns.find(x => x !== a), tie = () => G.tie(a, b), quiet = () => Object.assign(tie(), { row: null, war: null, closed: false }); quiet();
    const name = G.takeIdol(a, b), m = S().idols.find(x => x.state === 'taken'); if (!m || m.name !== name) { fail('carried off: nobody has it'); return; } const id = m.id; sound('carried off'); saved('carried off');
    const n = until(() => { if (tie().row && tie().row.id === 'idol') return true; if (tie().row) quiet(); return G.idol(id).state !== 'taken'; }, 40); if (!tie().row) { fail('carried off: they never asked for it back'); return; }
    const text = tie().row.text; if (wrong(text)) fail('the quarrel has a hole in it', text); done.push('wanted back after ' + n + ' days: ' + text);
    until(() => { if (tie().row) Object.assign(tie().row, { heat: 5 }); tie().closed = false; return G.idol(id).state !== 'taken'; }, 40); const o = G.idol(id); if (o.state !== 'stands' || o.town !== o.home) fail('carried off: it never came home', o.state); else done.push(o.name + ' came home'); sound('brought back');
  }
  function fetchedHome() {
    const i = one(); if (!i || S().towns.length < 2) return; const a = G.town(i.town), b = S().towns.find(x => x !== a), name = G.takeIdol(a, b), m = S().idols.find(x => x.state === 'taken'); if (!m || m.name !== name || m.town !== b.id) { fail('fetched home: it is not where it should be'); return; }
    if (G.takeIdol(b, a) !== name) fail('fetched home: they took something else'); sound('fetched home'); if (!stands(m.id) || G.idol(m.id).town !== a.id) fail('fetched home: it does not stand there', G.idol(m.id).state); else done.push('carried off and fetched home by ' + low(a.name));
  }
  /* those who do not tell everybody put theirs where nobody walks by */
  function hidden() {
    S().towns.some(x => S().faiths.some(y => {
      const l = I.believers(y, x), was = y.leans, old = x.figure; if (l.length < 3) return false; G.enterTown(x); y.leans = 'hidden'; x.figure = null; const g = I.begin(x, y, l, null); x.figure = old; y.leans = was; if (!g) return false;
      const d = G.dist(g.x, g.y, x.camp.x, x.camp.y); if (d < 7) fail('hidden: it would stand in the middle of the town', d); done.push('a hidden one would stand ' + Math.round(d) + ' steps from the fire'); return true;
    })); G.enterTown(G.town(G.focus));
  }
  /* nobody follows that faith anymore. The years until everybody has forgotten are skipped */
  function forgotten() {
    const i = S().idols.find(x => own(x) && x.stage > 0) || one(); if (!i) return; const id = i.id, was = i.name, f = i.faith, leave = () => S().people.forEach(x => { if (x.faith && x.faith.id === f) { x.faith = null; x.left = f; } });
    leave(); days(1); if (!G.idol(id) || G.idol(id).alone === undefined) { fail('forgotten: nobody has noticed that they are gone'); return; } G.idol(id).alone = G.back(2.5); until(() => { leave(); return !G.idol(id) || G.idol(id).forgot; }, 12);
    if (!G.idol(id) || !G.idol(id).forgot) { fail('forgotten: somebody still knows it'); return; } done.push(was + ' is called ' + G.idol(id).name + ' now'); saved('forgotten');
    const town = G.town(G.idol(id).town), n = S().idols.length; if (!G.clearIdol(town) || S().idols.length !== n - 1) fail('cleared away: nobody did'); sound('cleared away');
  }
  /* a whole town is gone, and its people have moved */
  function noTown() {
    if (S().towns.length < 2) return; const t = S().towns[S().towns.length - 1], to = S().towns[0], w = S().idols.filter(x => x.town === t.id).length; S().trips.length = 0;
    S().people.forEach(x => { x.at = x.leaving = x.guest = null; if (x.town === t.id) Object.assign(x, { town: to.id, home: null, act: null, in: null, x: to.camp.x + 0.5, px: to.camp.x + 0.5, y: to.camp.y + 0.5, py: to.camp.y + 0.5 }); });
    S().builds = S().builds.filter(b => b.town !== t.id); S().towns.pop(); Object.keys(S().ties).forEach(k => { if (k.split('|').includes(String(t.id))) delete S().ties[k]; }); if (G.focus === t.id) G.focus = to.id;
    G.folkChanged(); G.buildsChanged(); G.enterTown(to); G.idolsDaily(); sound('a town is gone'); days(2); sound('a town is gone, later'); done.push(t.name + ' is gone with ' + w + ' idols');
  }
  tornDown(); ['rival', 'sore', 'wind'].forEach(pushedOver); atNight(); wantedBack(); fetchedHome(); hidden(); forgotten(); noTown();
  console.log('  What can happen: ' + done.join('; ') + '.');
}

/* ---- a war about it: it is taken, carried on somebody's back, stands there, and comes home when the war is over ---- */
function war() {
  const S = G.S, size = x => S.people.filter(p => p.town === x.id && !p.guest).length, has = x => S.idols.some(i => i.town === x.id && i.state === 'stands' && !i.forgot), pairs = []; let tie = null, n;
  S.towns.forEach((a, i) => S.towns.slice(i + 1).forEach(b => { if ((has(a) || has(b)) && size(a) >= 6 && size(b) >= 6 && G.roadTo(a, b) && G.roadTo(b, a)) pairs.push([size(a) + size(b), a, b]); })); pairs.sort((x, y) => y[0] - x[0]);
  Object.values(S.ties).forEach(x => Object.assign(x, { row: null, war: null, closed: false })); delete S.warEnd; S.noWar = false;
  pairs.some(([, a, b]) => {
    const w = G.tie(a, b), rules = [a.rule, b.rule]; Object.assign(w, { closed: true, row: { id: 'faith', text: 'x', heat: 100, deep: 0.6, since: S.tick, n: { a: low(a.name), b: low(b.name), x: 'x', y: 'y' } } }); a.rule = b.rule = null;
    for (n = 0; n < 250 && !tie; n++) { w.asked = 0; w.row.heat = 100; if (G.mayWar(w)) tie = w; } a.rule = rules[0]; b.rule = rules[1]; if (!tie) Object.assign(w, { row: null, closed: false }); return !!tie;
  });
  if (!tie) { console.log('  No two towns here would fight, whatever one did.'); return; }
  const seen = [], got = [], day = () => live(G.cal() + DAY * G.S.flow, 5), now = () => G.tie(G.town(tie.a), G.town(tie.b)), tired = v => { const w = now().war; if (w) w.tired = { [tie.a]: v, [tie.b]: v }; };
  G.on('war', e => { if (!e.trip) return; seen.push(e.what); if (e.what === 'fight') e.trip.fight.d.forEach(id => { e.trip.fight.hp[id] = 0; }); }); G.on('idol', e => { if (e.what === 'taken') got.push(e.idol.id); });
  for (n = 0; n < 70 && !got.length && now().war; n++) { tired(0); day(); } if (!got.length) { console.log('  The war went by without anybody taking anything: ' + seen.join(', ')); return; }
  const id = got[0], o = () => G.idol(id); if (o().state !== 'taken' || o().build !== null || o().trip === undefined) fail('war: it is not on the road', JSON.stringify([o().state, o().build, o().trip])); sound('on the road'); saved('on the road');
  for (n = 0; n < 30 && o().trip !== undefined; n++) day(); if (o().state !== 'taken' || !o().build) fail('war: it never arrived', JSON.stringify(o().story.slice(-2))); sound('a trophy');
  for (n = 0; n < 40 && o().state === 'taken'; n++) { tired(120); day(); } if (o().state !== 'stands' || o().town !== o().home) fail('war: it never came back', o().state); sound('the war is over');
  console.log('  A war about it: ' + seen.join(', ') + '. ' + o().story.slice(-3).map(x => x.text).join(' ')); G.S.log.filter(e => (e.kind === 'idol' || e.kind === 'war') && G.S.tick - e.t < DAY * 100 && e.text.toLowerCase().includes(o().name.toLowerCase())).slice(-4).forEach(e => console.log('    ' + G.stamp(e.t).padEnd(18) + e.text));
}

/* ---- every sentence, once ---- */
function words() {
  const w = { p: 'Fern', he: 'he', him: 'him', his: 'his', q: 'Ada', f: 'Wren', fhe: 'she', fhim: 'her', fhis: 'her', how: I.HOW.f, sign: 'a handful of leaves', faith: 'the Crooked Pot', g: 'the Sparks', x: 'the Slow Lady', y: 'the Horse', t: 'the Garden', a: 'the Garden', b: 'Oakhollow', mat: 'two logs', old: 'the wooden one', was: 'Ash', words: 'It has one ear that is larger.', n: 'seven', names: 'Ada, Ben and three others', rite: 'the Telling', gift: 'a handful of berries' }, all = [];
  ['LOG', 'TALE', 'THINK', 'WHO', 'OLD'].forEach(k => Object.keys(I[k]).forEach(q => I[k][q].forEach(s => all.push([k + '.' + q, I.fill(s, w), s])))); Object.keys(I.SHAPE).forEach(k => { const s = I.SHAPE[k]; ['names', 'small', 'words', 'who'].forEach(q => s[q].forEach(x => all.push([k + '.' + q, (q === 'words' || q === 'small' ? I.fill : I.slots)(x, Object.assign({}, w, { sign: s.sign })), x]))); if (s.names.length < 6 || s.words.length < 3 || s.small.length < 3 || s.who.length < 3 || !s.sign) fail('too few words for ' + k); if (s.from.some(m => !I.MAT[m]) || s.likes.some(m => !I.GIFT[m])) fail('unknown things for ' + k); });
  const names = new Set(); Object.keys(I.SHAPE).forEach(k => I.SHAPE[k].names.forEach(n => { if (names.has(n)) fail('one name twice', n); names.add(n); })); ['made', 'hidden', 'copy', 'greater', 'rival', 'sore', 'wind', 'raised', 'taken', 'back', 'forgotten', 'dropped', 'cleared'].forEach(k => { if (I.LOG[k].length < 3) fail('fewer than three ways of saying ' + k); });
  all.forEach(([k, s, raw]) => { if (wrong(s) || /!|\u2013| - |'/.test(s)) fail('a sentence that is not right, ' + k, s); (raw.match(/\{(\w+)\}/g) || []).forEach(m => { if (w[m.slice(1, -1)] === undefined) fail('nobody fills in ' + m, raw); }); });
  Object.keys(I.GIFT).forEach(k => { if (!G.item(k)) fail('no such thing', k); }); Object.values(I.MAT).forEach(m => Object.keys(m.need).forEach(k => { if (!G.item(k)) fail('no such material', k); }));
  if (o.words) all.forEach(([k, s]) => console.log(k.padEnd(16) + s)); return all.length;
}

const n = words();
if (o.words) { /* only for reading */ } else if (o.from || o.seed) {
  if (o.from) open(o.from); else G.newWorld({ seed: o.seed * 7919, her: 'Wren', him: 'Ash' }); G.S.flow = o.flow || G.C.LEAP; if (!o.idols) { G.idolsDaily = null; G.idolAct = null; }
  const secs = live(G.inYears(o.years || 30), o.limit); sound('at the end'); saved('at the end'); if (o.story) told(); numbers(o.from || 'seed ' + o.seed, secs); if (o.trouble) trouble(); paid(); if (o.story > 1) G.S.log.filter(e => e.kind === 'idol' || e.kind === 'row' && /belongs to/.test(e.text)).forEach(e => console.log(G.stamp(e.t).padEnd(18) + e.text)); if (o.save) fs.writeFileSync(o.save, JSON.stringify(G.pack()));
} else {
  const dirs = [process.env.WORLDS, path.join(__dirname, 'worlds')].filter(Boolean), at = f => dirs.map(d => path.join(d, f)).find(q => fs.existsSync(q));
  ['w1.txt', 'w5.txt'].forEach((f, i) => {
    if (o.part && o.part !== i + 1) return;
    const file = at(f); if (!file) { console.log(f + ' is not here, left out.'); return; } open(file); if (G.S.idols.length) fail(f + ' has idols already'); G.S.flow = G.C.LEAP; visits = gifts = empty = believerDays = 0; Object.keys(events).forEach(k => delete events[k]);
    let secs = live(G.inYears(1), 10); if (!G.S.idols.length && !G.S.towns.some(t => t.figure)) fail(f + ': nobody has begun within a year'); console.log(f + ', after one year: ' + G.S.idols.length + ' idols, ' + G.S.towns.filter(t => t.figure).length + ' being made.');
    const mid = G.S.tick; for (let i = 0; i < 500 && !G.S.people.some(p => p.act && p.act.type === 'figure' && p.act.i > 1); i++) G.tick(); saved(f + ', in the middle of the work'); secs += live(G.inYears(o.years || 4), 9); sound(f); numbers(f, secs); told(); if (i === 0 || o.part) trouble();
  });
  if (!o.part || o.part === 4) { const file = at('w1.txt'); if (file) { open(file); G.S.flow = G.C.LEAP; live(G.inYears(1), 8); war(); } }
  if (!o.part || o.part === 3) {
  G.newWorld({ seed: 7919, her: 'Wren', him: 'Ash' }); if (G.S.idols.length) fail('a new world has idols'); G.S.flow = G.C.LEAP; visits = gifts = empty = believerDays = 0; went.clear(); acts.clear(); Object.keys(events).forEach(k => delete events[k]);
  const secs = live(G.inYears(o.years || 30), 18); sound('a new world'); saved('a new world'); numbers('A new world', secs); told(); paid();
  }
}
console.log(`${n} sentences read. ` + ([...bad].map(([k, v]) => 'WRONG  ' + k + v).join('\n') || 'Nothing comes apart.')); if (bad.size) process.exitCode = 1;
