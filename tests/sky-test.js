/* The sky over a world: star pictures and what happens up there, over many years; every text without holes; saving and loading changes nothing; old worlds get a sky of their own.
   node tests/sky-test.js seed=1 years=60 [flow=1] [from=save.txt] [story=1] [old=save.txt,save.txt] [limit=50] [part=run|save|old|words|clock] */
'use strict';
const path = require('path'), fs = require('fs'), assert = require('assert'), o = { seed: 1, years: 60, limit: 50, part: '', old: '' }; process.argv.slice(2).forEach(a => { const [k, v] = a.split('='); o[k] = /^(from|old|part|save)$/.test(k) ? v : +v; });
for (const f of fs.readdirSync(path.join(__dirname, '../js')).sort()) if (/^([0-4]\d|50)-.*\.js$/.test(f)) require(path.join(__dirname, '../js', f));
const bad = new Set(), check = (s, where) => { if (!s || /undefined|NaN|\{|\}|  |\u2014|\u2013|null|\[object|!|\ba [aeio][a-z]+ (?!.*\bone\b)/.test(String(s).replace(/a one/g, ''))) bad.add((where || '') + ': ' + String(s).slice(0, 220)); };
const load = file => { const t = fs.readFileSync(file, 'utf8'), q = JSON.parse(t); G.unpack(typeof q === 'string' ? q : t); }, want = p => !o.part || o.part === p, dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], len = a => Math.sqrt(dot(a, a));

/* ---- the clockwork: every direction has length one, the sun is up by day and down by night, the stars do not jump */
if (want('clock')) {
  G.newWorld({ seed: o.seed * 7919, her: 'Wren', him: 'Ash' }); const T = G.S.towns[0], F = G.starField(); assert.strictEqual(G.starField(), F);
  for (let i = 0; i < F.n; i++) assert(Math.abs(len([F.x[i], F.y[i], F.z[i]]) - 1) < 1e-5, 'star ' + i);
  const again = JSON.stringify([Array.from(F.x.slice(0, 40)), Array.from(F.hue)]); G.emit('loaded'); assert.strictEqual(JSON.stringify([Array.from(G.starField().x.slice(0, 40)), Array.from(G.starField().hue)]), again, 'the same stars every night');
  for (const flow of [1, G.C.LEAP]) for (const cy of [0, -30, 60, 95]) {
    G.S.cal = [[0, 0, flow]]; T.cy = cy; let was = null;
    for (let tick = 480 * 3 + 300; tick < 480 * 7 + 60; tick += 5) {
      const s = G.skyOver(T, tick), t = tick % 480; assert(Math.abs(len(s.sun) - 1) < 1e-6 && Math.abs(len(s.moon) - 1) < 1e-6 && s.phase >= 0 && s.phase < 1);
      if (t > 30 && t < 325) assert(s.sun[2] > 0, 'sun up at ' + t); if (t > 356 && t < 470) assert(s.sun[2] < 0, 'sun down at ' + t);
      if (t > 345 && was !== null && t !== 0) { const d = Math.abs(((s.turn - was + Math.PI * 3) % (Math.PI * 2)) - Math.PI); assert(d < 0.08, 'the stars jump by ' + d + ' at ' + t); } was = s.turn;
      if (t < 38 && t > 0) { const d = G.skyOver(T, tick - 40 > 0 ? tick - t - 1 : tick); assert(Math.abs(((d.phase - s.phase + 1.5) % 1) - 0.5) < 0.01, 'the moon jumps in the night'); }
    }
  }
  T.cy = 0; console.log('Clockwork: ' + F.n + ' stars, sun, moon and hours agree, north and south, day by day and when the years fly.');
}

/* ---- every way of calling something, with every word filled in */
if (want('words')) {
  G.newWorld({ seed: 11, her: 'Wren', him: 'Ash' }); const [SAY, CALL, MIND, LATER] = G._.sky.words, f = s => s.replace(/\{(\w+)\}/g, (m, k) => ({ f: 'Mina', he: 'she', his: 'her', him: 'her', q: 'Tom', he2: 'he', o: 'Ivy', ohe: 'she', age: 61, then: 9, k: 'Tavi', khim: 'him', n: 'the Long Star', y: 'the Year of the Long Star', town: 'the Garden', other: 'Heronsmere', north: 'north', North: 'North', red: 'an ember', num: 'forty', thing: 'a spoon', was: 'was', cue: 'when the leaves turn', d: 'Orin', dhe: 'he', dhis: 'his', dhim: 'him', m: 'Finn', c: 'Lu', w: 'Ada', after: 'not long after', N: 'Basket', an: 'a basket', one: 'Wren', two: 'Ash', house: 'the school', count: 'five' }[k]));
  let n = 0; const all = l => l.forEach(s => { check(f(s.split('/')[0]), 'words'); n++; if (s.split('/')[1]) check(f(s.split('/')[1]), 'words'); assert(s.length < 330, 'too long: ' + s); });
  Object.keys(SAY).forEach(k => { all(SAY[k]); assert(SAY[k].length >= 2, k); }); ['comet', 'eclipse', 'redmoon', 'shower', 'lights'].forEach(k => { assert(SAY[k].length >= 3); assert(CALL[k].length >= 8); ['glad', 'afraid', 'child', 'sign'].forEach(m => assert(MIND[k][m].length >= 3, k + ' ' + m)); }); Object.keys(CALL).forEach(k => all(CALL[k])); Object.keys(MIND).forEach(k => Object.keys(MIND[k]).forEach(m => all(MIND[k][m]))); Object.keys(LATER).forEach(k => all(LATER[k]));
  const names = new Set(); Object.keys(G._.sky.ways).forEach(k => G._.sky.ways[k].forEach(v => { n++; check(f(v.name), k); check(f(v.story || ''), k); names.add(v.name); })); G._.sky.figures.forEach(F => { assert(F.pts.length >= 4 && F.pts.length <= 9, F.id + ' has ' + F.pts.length + ' stars'); F.lines.forEach(l => assert(F.pts[l[0]] && F.pts[l[1]] && l[0] !== l[1], F.id)); F.what.forEach(q => assert(G._.sky.ways[q.way], F.id + ' ' + q.way)); });
  for (const t of ['heaven_comet', 'heaven_eclipse', 'heaven_redmoon', 'heaven_shower', 'heaven_lights', 'sign']) { assert(G.TALK[t] && G.TALK[t].length === 6, t); G.TALK[t].forEach(l => l.forEach(c => c.forEach(s => check(f(s.replace('{sign}', 'the Long Star')), t)))); }
  console.log(`Words: ${n} sentences and names, ${G._.sky.figures.length} figures with ${names.size} ways of being called.`);
}

/* ---- the years */
if (want('run')) {
  G.newWorld({ seed: o.seed * 7919, her: 'Wren', him: 'Ash' }); if (o.from) load(o.from); G.S.flow = o.flow || G.C.LEAP;
  const t0 = Date.now(), y0 = G.date().year, end = G.inYears(o.years), n = { signs: 0 }, seen = {}, gone = {}, story = []; let logged = 0, thoughts = 0, dark = 0, stopped = 0, animals = 0, moving = 0, own = 0, worst = 0;
  G.on('sign', e => { n.signs++; own++; check(e.sign.name, 'name'); check(e.sign.story, 'story'); assert(e.sign.stars.length >= 4 && e.sign.stars.length <= 9 && new Set(e.sign.stars).size === e.sign.stars.length); }); G.on('heaven', e => { if (e.what === 'begins') { n[e.k] = (n[e.k] || 0) + 1; (seen[e.k] = seen[e.k] || []).push(G.date().year); if (e.event.name) check(e.event.name, 'name'); } else gone[e.k] = (gone[e.k] || 0) + 1; });
  G.on('thought', e => { if (/^(sky_|ui_star)/.test(e.icon)) thoughts++; check(e.text, 'thought'); }); G.on('log', e => { if (e.kind === 'heaven') { logged++; check(e.text, 'log'); story.push(G.stamp(e.t).padEnd(16) + e.text); } });
  while (G.cal() < end && Date.now() - t0 < o.limit * 1000) {
    const a = process.hrtime.bigint(); G.tick(); const ms = Number(process.hrtime.bigint() - a) / 1e6; if (ms > worst) worst = ms;
    if (G.skyNow().eclipse > 0.99 && G.S.tick % 10 === 0) { dark = Math.max(dark, G.darkness()); assert(G.isNight()); G.S.people.forEach(p => { if (p.in || p.at || p.pose === 'sleep' || G.age(p) < 3) return; animals++; if (p.act && /^(stars|afraid)$/.test(p.act.type)) stopped++; }); (G.S.animals || []).forEach(q => { if (q.st !== 'stand') moving++; }); }
  }
  const S = G.S, H = S.sky2, years = G.date().year - y0, F = G.starField(); H.signs.forEach(s => { check(s.name, 'sign'); check(s.story, 'sign'); s.lines.forEach(l => assert(s.stars[l[0]] !== undefined && s.stars[l[1]] !== undefined)); s.stars.forEach(i => assert(i >= 0 && i < F.bright)); });
  S.towns.forEach(t => { const names = G.signsOf(t).map(s => s.name); assert.strictEqual(new Set(names).size, names.length, 'two pictures with one name in ' + t.name); }); assert(H.events.length < 90); Object.keys(H.years).forEach(y => check(G.yearName(y), 'year'));
  if (o.story) { console.log(story.slice(-o.story * 40).join('\n')); S.towns.forEach(t => { console.log('\n' + t.name); G.signsOf(t).forEach(s => console.log('  ' + G.stamp(s.tick).padEnd(16) + s.byName.padEnd(9) + s.name + ' [' + s.stars.length + '] ' + s.story)); }); }
  console.log(`${years} years at ${o.flow || 'eight days a year'}: ${own} pictures found, ${H.signs.length} in ${S.towns.length} towns; comets ${(seen.comet || []).join(' ') || '-'}; eclipses ${(seen.eclipse || []).join(' ') || '-'}; red moons ${n.redmoon || 0}; showers ${n.shower || 0}; lights ${n.lights || 0}. ${logged} lines in the chronicle, ${thoughts} thoughts. ${Object.keys(H.years).map(y => y + ' ' + H.years[y]).join('; ')}`);
  if (animals) console.log(`While the sun was out: darkness ${dark.toFixed(2)}, ${Math.round(stopped / animals * 100)} of 100 people outside stood still or ran in, ${moving} animals on the move.`);
  console.log(`Wonder ${Math.round(S.people.reduce((a, p) => a + (p.wonder || 0), 0) / S.people.length)} on average, faiths ${S.faiths.length}, looked up ${S.people.reduce((a, p) => a + (p.gazed || 0), 0)} times. ${JSON.stringify(H).length} bytes. ${S.people.length} people, ${((Date.now() - t0) / 1000).toFixed(0)} s, slowest tick ${worst.toFixed(0)} ms.`);
  if (o.save) fs.writeFileSync(o.save, JSON.stringify(G.pack()));
}

/* ---- saved in the middle of an eclipse, under a comet: it comes back the same and goes on the same */
if (want('save')) {
  G.newWorld({ seed: 4242 + o.seed, her: 'Wren', him: 'Ash' }); G.S.flow = 1; while (G.S.tick < 480 * 12) G.tick(); G.S.flow = G.C.LEAP; const now = G.today().at; G.S.sky2.next = { comet: now + 40, eclipse: now + 60, redmoon: now + 200 }; let tries = 0;
  while (!(G.skyNow().eclipse > 0.8) && tries++ < 480 * 60) G.tick(); assert(G.skyNow().eclipse > 0.8, 'no eclipse came'); G.unpack(G.pack());          // once, so that every list is there
  const text = G.pack(), one = JSON.stringify(G.S.sky2); G.unpack(text); assert.strictEqual(JSON.stringify(G.S.sky2), one, 'the sky comes back as it was'); assert.strictEqual(G.pack().length, text.length); assert(G.darkness() > 0.4, 'still dark after loading');
  const go = () => { G.unpack(text); for (let i = 0; i < 480 * 24; i++) G.tick(); return JSON.stringify([G.S.sky2, G.S.log.filter(e => e.kind === 'heaven').map(e => e.text), G.S.rng]); }, a = go(), b = go(); assert.strictEqual(a, b, 'and it goes on the same way twice'); console.log('Saving: the same sky, the same dark noon, the same three years after it.');
}

/* ---- worlds from before */
if (want('old')) {
  const list = o.old ? o.old.split(',') : [path.join(__dirname, 'worlds/w1.txt'), path.join(__dirname, 'worlds/s4.txt')].filter(f => fs.existsSync(f));
  list.forEach(file => { load(file); assert(G.S.sky2 && G.S.sky2.next.comet > 0); const tick = G.S.tick; for (let i = 0; i < 480 * 3; i++) G.tick(); assert(G.S.tick === tick + 1440 && !G.S.sky2.old); G.S.sky2.signs.forEach(s => { check(s.name, 'old'); check(s.story, 'old'); assert(G.person(s.by), 'somebody who lived'); assert(s.tick <= G.S.tick); }); const big = G.S.towns[0]; assert(G.signsOf(big).length >= 2, 'an old town has looked up before'); console.log('Old world ' + path.basename(file) + ': ' + G.S.towns.map(t => t.name + ' ' + G.signsOf(t).length).join(', ') + ' pictures.'); });
  if (!list.length) console.log('No old worlds here to try.');
}
console.log([...bad].slice(0, 12).join('\n') || 'All words filled in.'); process.exit(bad.size ? 1 : 0);
