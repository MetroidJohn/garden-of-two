/* Countries and coalitions: a map in words over the years, who went to war and who stood by whom, and whether everything stays in order.
   node tests/realms-test.js seed=1 years=90 [limit=55] [save=a.txt] [story=1] [nowar=1]      a world from the beginning, or from=a.txt to go on (long runs in pieces of under a minute)
   node tests/realms-test.js from=a.txt war=1 [rng=2] [save=fight.txt]                        two sides with friends are made to fight, and the world is saved and opened on every step of it;
                                                                                              save keeps the first fight in which friends take part, for tests/war-save.js and tests/war-switch.js */
'use strict';
const path = require('path'), fs = require('fs'), o = { seed: 1, years: 90, limit: 55 }; process.argv.slice(2).forEach(a => { const i = a.indexOf('='), k = a.slice(0, i), v = a.slice(i + 1); o[k] = /^(from|save)$/.test(k) ? v : +v; });
for (const f of fs.readdirSync(path.join(__dirname, '../js')).sort()) if (/^([0-4]\d|50)-.*\.js$/.test(f)) require(path.join(__dirname, '../js', f));
const open = f => { const t = fs.readFileSync(f, 'utf8'), q = JSON.parse(t); G.unpack(typeof q === 'string' ? q : t); }, bad = new Set(), t0 = Date.now(), n = {}, up = k => { n[k] = (n[k] || 0) + 1; };
if (o.from) open(o.from); else G.newWorld({ seed: o.seed * 7919, her: 'Wren', him: 'Ash' }); if (o.rng) G.S.rng ^= o.rng * 7919; if (o.nowar) G.allowWars(false);
G.S.flow = o.flow || G.C.LEAP; const name = id => { const t = G.byId(G.S.towns, id); return t ? t.name : '?' + id; }, live = l => l.filter(q => q.ended === undefined), year = t => G.date(t).year;

/* ---- what must be true at any moment ---- */
function order() {
  const S = G.S, held = {};
  S.realms.forEach(r => {
    if (r.ended !== undefined) { if (r.towns.length) bad.add(r.name + ' has ended and still has towns'); return; }
    if (r.towns.length < 2) bad.add(r.name + ' has only ' + r.towns.length + ' town'); if (r.towns.indexOf(r.seat) < 0 || !G.byId(S.towns, r.seat)) bad.add(r.name + ' has no seat');
    r.towns.forEach(id => { const t = G.byId(S.towns, id); if (held[id]) bad.add(name(id) + ' is in two countries'); held[id] = r.id; if (!t || t.realm !== r.id) bad.add(name(id) + ' does not know that it belongs to ' + r.name); else if (id !== r.seat && !(t.belong && t.belong.mood >= 0 && t.belong.mood <= 100)) bad.add(name(id) + ' has no feelings about ' + r.name); });
    if (!(r.color >= 0 && G.REALM_INK[r.color])) bad.add(r.name + ' has no color');
  });
  S.towns.forEach(t => { const f = G.flagOf(t); if (t.realm && held[t.id] !== t.realm) bad.add(t.name + ' thinks that it belongs to something that does not know it'); if (f && !(f.inks.length > 1 && f.inks.length < 4 && f.inks.every(c => /^[a-zA-Z1-5]$/.test(c)) && f.cut >= 0 && f.cut < 8 && /^(sd|sy|rule)_\w+$/.test(f.sign))) bad.add('a strange flag: ' + JSON.stringify(f)); if (t.realm && !f) bad.add(t.name + ' has no flag'); if (!/^(camp|village|town|city)$/.test(G.placeRank(t))) bad.add(t.name + ' is nothing'); });
  S.blocs.forEach(b => { if (b.ended !== undefined ? b.towns.length : b.towns.length < 2 || b.who.length < 2) bad.add(b.name + ' has ' + b.towns.length + ' towns'); });
  G.warsNow().forEach(q => { if (G.oneCountry(G.town(q.a), G.town(q.b)) && !(q.row && q.row.id === 'free')) bad.add('a war inside of a country: ' + q.war.name); if (S.noWar) bad.add('a war although wars are switched off'); Object.keys(q.war.tired).forEach(k => { if (!(q.war.tired[k] >= 0 && q.war.lost[k] >= 0 && q.war.hurt[k] >= 0)) bad.add('nobody counts for ' + name(+k)); }); });
}
const words = s => { if (/undefined|NaN|\{|\}|  |\u2014|!|null|\[object|\b(the the|a an)\b| ,|\.\.|^[a-z]/.test(s)) bad.add('words: ' + s.slice(0, 220)); };
/* ---- the map in words ---- */
function map() {
  const S = G.S, w = G.warsNow()[0];
  return live(S.realms).map(r => `${r.name}: ${r.towns.slice().sort((a, b) => (b === r.seat) - (a === r.seat)).map(id => name(id) + (id === r.seat ? '*' : ' ' + Math.round(G.town(id).belong.mood))).join(', ')}`).concat(S.towns.filter(t => !t.realm).length ? ['alone: ' + S.towns.filter(t => !t.realm).map(t => t.name + (t.under ? ' (under ' + name(t.under.to) + ')' : '')).join(', ')] : [])
    .concat(live(S.blocs).map(b => `[${b.name}: ${b.who.map(name).join(', ')}${b.against ? ' against ' + name(b.against) : ''}]`)).concat(w ? [`war: ${name(w.war.by)} against ${name(w.a === w.war.by ? w.b : w.a)}`] : []).join('; ');
}
const by = w => [w.a, w.b].map(id => name(id) + (((w.with || {})[id]) || []).map(e => ', ' + name(e.town) + ' (' + (e.how === 'sorry' ? 'did not come: ' + e.words : e.how === 'home' ? 'people, until it was tired' : e.how === 'band' ? 'people' : 'bread') + ')').join('')).join('  against  ');

G.on('realm', e => up(e.what)); G.on('bloc', e => up('coalition ' + e.what)); G.on('war', e => { if (e.friend) up('band of friends ' + (e.what === 'march' ? 'left' : 'came home')); else if (e.what === 'fought') { up('fight'); if (/\bhad come along\b|had promised to\.|came over the hill were from|in front of the doors with them|had come from .* to help|Beside the people/.test(G.S.log.slice(-1)[0].text)) up('fight with friends'); } });
G.on('log', e => { if (/^(realm|bloc|war|peace|row|town|pact)$/.test(e.kind)) words(e.text); }); G.on('thought', e => { if (e.text) words(e.text); });

if (!o.war) {
  const S = G.S, from = S.tick, end = o.from ? G.inYears(o.years) : o.years * G.C.YEAR * G.C.DAY; let last = '', next = 0;
  while (G.cal() < end && Date.now() - t0 < o.limit * 1000) { G.tick(); if (S.tick % 480 === 40) { order(); const m = map(); if (G.cal() >= next && m !== last && S.towns.length > 1) { console.log(G.stamp().padEnd(15), m); last = m; next = G.inYears(o.step || 4); } } }
  if (o.story) S.log.filter(e => e.t >= from && /^(realm|bloc)$/.test(e.kind) || (e.kind === 'war' && e.big)).forEach(e => console.log(G.stamp(e.t).padEnd(16), e.kind.padEnd(6), e.text));
  const third = S.towns.slice().sort((a, b) => a.founded - b.founded)[2], first = S.realms.slice().sort((a, b) => a.since - b.since)[0];
  console.log('\nWars: ' + (S.wars.map(w => `${w.name}, ${year(w.since)} to ${year(w.until)}: ${by(w)}${w.won ? '. Won by ' + name(w.won) : ''}`).join('\n      ') || 'none'));
  console.log(`Seed ${S.seed / 7919}, ${G.stamp(from)} to ${G.stamp()}: ${S.towns.length} towns, ${S.people.length} people. Third town ${third ? year(third.founded) : '-'}, first country ${first ? year(first.since) : '-'}; ${S.realms.length} countries so far (${S.realms.map(r => r.how + ' ' + year(r.since) + (r.ended !== undefined ? '-' + year(r.ended) : '')).join(', ')}), ${S.blocs.length} coalitions (${S.blocs.map(b => b.why.k + ' ' + year(b.since) + (b.ended !== undefined ? '-' + year(b.ended) : '')).join(', ')}). ${JSON.stringify(n)}. ${((Date.now() - t0) / 1000).toFixed(0)} s`);
  if (o.save) fs.writeFileSync(o.save, JSON.stringify(G.pack()));
} else {
  /* Two towns fall out, each with friends: one in the same country, one in a coalition. */
  const K = G.politics, size = t => K.adults(t).length; let a, b, c, d, best = 0; for (let i = 0; i < 300 && !G.S.tick % 480; i++) G.tick();
  G.S.towns.forEach(x => G.S.towns.forEach(y => { if (x === y || size(x) < 7 || size(y) < 6 || !G.roadTo(x, y) || !G.roadTo(y, x)) return; const l = G.S.towns.filter(t => t !== x && t !== y && size(t) >= 6 && G.roadTo(t, y)).sort((p, q) => size(q) - size(p)); if (l.length < 2) return; const s = Math.min(size(l[0]), size(l[1])) + Math.min(size(x), size(y)) / 9; if (s > best) { best = s; [a, b, c, d] = [x, y, l[0], l[1]]; } }));
  if (!a) { console.log('There are not enough towns in this world for a war with friends.'); process.exit(0); }
  [a, b, c, d].forEach(t => { if (t.realm) G._realms.out(G.realmOf(t), t); t.under = null; }); live(G.S.blocs).forEach(q => { q.ended = G.S.tick; q.towns = []; q.who = []; }); G.warsNow().forEach(q => { q.war = null; q.row = null; }); G.S.trips = G.S.trips.filter(t => t.why !== 'war');
  G._realms.found(b, [c], 'treaty'); G._realms.pledge([a, d], { k: 'fear', id: b.id }, b); [[b, c], [a, d]].forEach(q => { G.tie(q[0], q[1]).warmth = 92; G.tie(q[0], q[1]).closed = false; G.tie(q[0], q[1]).row = null; }); [[a, c], [b, d]].forEach(q => { G.tie(q[0], q[1]).warmth = 30; });
  const tie = G.tie(a, b), look = () => JSON.stringify([G.S.realms, G.S.blocs, G.warsNow().map(q => q.war), G.S.trips.map(t => [t.id, t.why, t.st, t.crew, t.word, t.wait, t.arms, t.fight, t.until]), G.S.towns.map(t => [G.allies(t).map(x => x.id), G.placeRank(t), G.flagOf(t), (G.warFor(t) || { how: null }).how, G.belongs(t) && G.belongs(t).word]), G.S.people.filter(p => p.armed || p.guest).map(p => [p.id, p.armed, p.guest])]);
  K.quarrel(tie, 'wood', { a: a.name, b: b.name }, 1); tie.closed = true; tie.row.heat = 400; tie.asked = 0; delete G.S.warEnd; G.S.warEnd = undefined; for (let i = 0; i < 40 && !tie.war; i++) { tie.asked = 0; if (tie.row) tie.row.heat = 400; G.mayWar(tie); } if (!tie.war) { console.log('They would not fight: ' + G.S.log.slice(-1)[0].text); process.exit(0); }
  console.log(`${tie.war.name}: ${name(tie.war.by)} marches. ${a.name} has promised ${d.name}; ${b.name} and ${c.name} are ${live(G.S.realms).slice(-1)[0].name}.`); const w0 = tie.war.id, from = G.S.log.length; let saves = 0, over = 0, story = [];
  G.on('log', e => { if (/^(war|peace|realm|bloc)$/.test(e.kind)) story.push(G.stamp(e.t).padEnd(16) + e.kind.padEnd(6) + e.text); });
  const fresh = () => {                                                   // pack, open, pack: the same world, seen through the same questions
    const x = look(), p = G.pack(); G.unpack(p); const y = look(), q = G.pack(); saves++; if (p !== q) { const u = JSON.parse(p), v = JSON.parse(q); Object.keys(u).forEach(k => { if (JSON.stringify(u[k]) !== JSON.stringify(v[k])) bad.add('changes when opened: ' + k); }); }
    const r = s => s.replace(/-?\d+\.\d{3,}/g, m => String(Math.round(m * 100) / 100)); if (r(x) !== r(y)) bad.add('friends, flags or bands look different after opening');
  };
  while (Date.now() - t0 < o.limit * 1000 && over < 480 * 14) {
    G.tick(); const S = G.S, fight = S.trips.some(t => t.fight && !t.fight.over); if (!G.warsNow().some(q => q.war.id === w0)) over++;
    if (S.tick % (fight ? 23 : 331) === 0) fresh(); if (S.tick % 480 === 40) order();
    if (o.save && fight && S.people.some(p => p.guest && G.friendsHome(p) && S.trips.some(t => t.fight && !t.fight.over && S.tick - t.fight.since === 30 && t.fight.a.concat(t.fight.d).includes(p.id)))) { fs.writeFileSync(o.save, JSON.stringify(G.pack())); o.save = null; console.log('(kept: ' + G.stamp() + ')'); }
    if (S.tick % 97 === 0) S.people.forEach(p => {
      const t = p.at || p.guest || p.leaving; if (t && !G.trip(t)) bad.add(p.name + ' waits for a journey that is over');
      if (p.armed && !S.trips.some(q => q.why === 'war' && (q.crew.indexOf(p.id) >= 0 || (q.fight && q.fight.d.indexOf(p.id) >= 0)))) bad.add(p.name + ' is still armed'); if (!Number.isFinite(p.x) || !Number.isFinite(p.y)) bad.add(p.name + ' is nowhere');
    });
    if (over > 480 * 10 && S.trips.some(t => t.why === 'war')) bad.add('a band is still away ten days after the war');
  }
  /* The same world opened twice lives the same way, also when somebody looks at everything all the time. */
  const told = story.slice(), seen = JSON.stringify(n), p = G.pack(), run = nosy => { G.unpack(p); for (let i = 0; i < 1500; i++) { G.tick(); if (nosy && i % 7 === 0) look(); } return G.pack(); }; if (run(false) !== run(true)) bad.add('looking at it changes it');
  told.forEach(s => console.log(s)); const w = G.S.wars.filter(q => q.id === w0)[0]; console.log('\n' + (w ? by(w) + '. Lost: ' + JSON.stringify(w.lost) + (w.won ? '. Won by ' + name(w.won) : '') : 'The war is not over yet.') + `  ${saves} times saved and opened, ${seen}, ${((Date.now() - t0) / 1000).toFixed(0)} s`);
}
console.log([...bad].slice(0, 12).join('\n') || 'All in order.'); process.exitCode = bad.size ? 1 : 0;
