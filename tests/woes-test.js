/* When the earth moves, checked without a window.
     node tests/woes-test.js [from=save.txt] [town=1] [only=quake,fire]   what can happen where, every kind once, saved in the middle, switched off in the middle
     node tests/woes-test.js years=90 seed=3 out=a.txt             a long time, in the mode for years; stops after 50 seconds and says how to go on (from=a.txt until=91 out=a.txt)
     node tests/woes-test.js days=60 [from=save.txt]               two months, day by day, with everything that happens
   js=folder takes the js files of another copy, off=1 turns the switch off: that is how the same seed is compared with a world without all this. */
'use strict';
const path = require('path'), fs = require('fs'), assert = require('assert'), o = { seed: 3, force: 4, limit: 50, town: -1 };
process.argv.slice(2).forEach(a => { const i = a.indexOf('='), v = a.slice(i + 1); o[a.slice(0, i)] = /^-?[\d.]+$/.test(v) ? +v : v; });
const J = o.js ? path.resolve(o.js) : path.join(__dirname, '../js'), DAY = 480, YEAR = 365, t0 = Date.now(), left = () => Date.now() - t0 < o.limit * 1000;
for (const f of fs.readdirSync(J).sort()) if (/^([0-4]\d|50)-.*\.js$/.test(f)) require(path.join(J, f));
const BAD = /undefined|NaN|\{|\}|null|\[object|\u2014|!|  /, bad = new Set(), open = text => { const q = JSON.parse(text); G.newWorld({ seed: 1, her: 'Wren', him: 'Ash' }); G.unpack(typeof q === 'string' ? q : text); };
const folk = t => G.S.people.filter(p => p.town === t.id && !p.at), biggest = () => G.S.towns.slice().sort((a, b) => folk(b).length - folk(a).length)[0];
let seen = 0; const news = show => { const l = G.S.log; if (l.length < seen) seen = l.length; for (; seen < l.length; seen++) { const e = l[seen]; if (e.kind !== 'woe') continue; if (BAD.test(e.text)) bad.add(e.text); if (show) console.log('  ' + G.stamp(e.t).padEnd(16) + e.text); } };
const summary = () => { const S = G.S, c = {}, w = S.woes || []; w.forEach(q => { c[q.k] = (c[q.k] || 0) + 1; }); return `${G.stamp()}: ${S.people.length} people, ${S.towns.length} towns, ${Object.keys(S.firsts || S.known).length} inventions, ${S.builds.length} buildings. The last ${w.length}: ${JSON.stringify(c)}, hurt ${w.reduce((n, q) => n + q.hurt, 0)}, died ${w.reduce((n, q) => n + q.dead.length, 0)}, houses ${w.reduce((n, q) => n + q.lost, 0)}`; };

if (o.years || o.until || o.days) {
  if (o.from) open(fs.readFileSync(o.from, 'utf8')); else G.newWorld({ seed: o.seed * 7919, her: 'Wren', him: 'Ash' }); if (o.off && G.allowWoes) G.allowWoes(false);
  G.S.flow = o.days ? 1 : G.C.LEAP; seen = G.S.log.length; const end = o.until ? (o.until - 1) * YEAR * DAY : G.cal() + (o.days || o.years * YEAR) * DAY; while (G.cal() < end && left()) { G.tick(); news(!o.quiet); }
  if (G.cal() < end) console.log(`Not there yet. Go on with: node tests/woes-test.js from=${o.out || 'a.txt'} until=${Math.round(end / DAY / YEAR) + 1} out=${o.out || 'a.txt'}`); if (o.out) fs.writeFileSync(o.out, G.pack());
  console.log(summary() + `; ${((Date.now() - t0) / 1000).toFixed(0)} s`);
} else {
  if (o.from) open(fs.readFileSync(o.from, 'utf8')); else { G.newWorld({ seed: o.seed * 7919, her: 'Wren', him: 'Ash' }); G.allowWoes(false); G.S.flow = G.C.LEAP; while (G.cal() < 23 * YEAR * DAY && left()) G.tick(); G.allowWoes(true); } const text = G.pack(); G.S.flow = 1;
  console.log('What can happen where:'); G.S.towns.forEach(t => { const r = G.riskOf(t); console.log('  ' + t.name.padEnd(14) + (r.map(q => q.k + ' ' + q.n.toFixed(2)).join(', ') || 'nothing') + '. ' + (G.riskWords(t) || 'A quiet place.')); assert(r.every(q => q.n >= 0 && q.n <= 1 && q.words && !BAD.test(q.words))); });
  const begin = (k, soon) => { open(text); G.S.flow = k === 'drought' ? G.C.LEAP : 1;          // a drought takes a whole summer
    seen = G.S.log.length; const t = o.town >= 0 ? G.S.towns[Math.min(o.town, G.S.towns.length - 1)] : biggest(); let w; if (k === 'eruption') { G._.volcanoes(); w = G._.callWoe(k, null, { force: o.force, peak: 1, soon }); } else w = G._.callWoe(k, t, { force: o.force, hit: true, soon }); return [w, t]; };
  console.log('Every kind once, force ' + o.force + ':');
  for (const k of o.only ? o.only.split(',') : ['tremor', 'quake', 'twister', 'flood', 'wave', 'storm', 'fire', 'slide', 'blizzard', 'eruption', 'drought']) {
    if (!left()) { console.log('  (out of time)'); break; }
    let [w, t] = begin(k, 60), id = w.id, struck = 0, over = 0, mended = 0, most = 0, last, same = true, S = G.S; const pop = folk(t).length, all = S.people.length;
    while (S.tick < w.from + DAY * 9) { G.tick(); news(); if (!struck && w.st !== 'signs') struck = S.tick; const n = S.builds.filter(b => b.hurt).length; most = Math.max(most, n); if (!over && !(S.woe || []).some(q => q.id === id)) { over = S.tick; last = S.woes.find(q => q.id === id); } if (over && !n && !mended) mended = S.tick; if (mended && S.tick > over + 100) break; }
    assert(over, k + ' does not end'); assert(last.dead.length <= Math.max(1, Math.floor(pop / 12)), k + ' is too cruel'); assert(!S.people.some(p => p.act && p.act.type === 'woe'), k + ': somebody is still busy with it'); assert(!S.nodes.some(n => n.fire), k);
    /* saved in the middle: it comes back the same, and it ends the same way */
    [w, t] = begin(k, 20); id = w.id; while (w.st === 'signs') G.tick(); for (let i = 0; i < Math.min(w.dur, 300) * 0.45; i++) G.tick(); const half = G.pack(), rec = () => { for (let i = 0; i < 2600 && G.S.woe.some(q => q.id === id); i++) G.tick(); const q = G.S.woes.find(q => q.id === id); return q ? JSON.stringify([q.k, q.force, q.name, q.hurt, q.dead, q.lost]) : 'not over'; };
    const mine = () => JSON.stringify([G.S.woe, G.S.woes, G.S.peaks, G.S.towns.map(t => t.earth), G.S.builds.map(b => [b.id, b.hurt, b.hurtBy, b.up])]), was = (G.unpack(half), mine()), twice = G.pack(); G.unpack(twice); assert.strictEqual(mine(), was, k + ' does not come back the same'); assert.strictEqual(G.pack(), twice, k + ': the save changes by being loaded'); G.unpack(half); const a = rec(); G.unpack(half); same = a === rec() && a !== 'not over'; assert(same, k + ' ends differently after loading');
    G.unpack(half); G.allowWoes(false); const s0 = G.S.tick; for (let i = 0; i < 700 && G.S.woe.length; i++) G.tick(); assert(!G.S.woe.length, k + ' goes on although it was switched off'); const off = G.S.tick - s0;
    console.log('  ' + k.padEnd(9) + `took ${((over - struck) / 20).toFixed(0)} hours, ${most} of ${S.builds.filter(b => b.town === last.town || !last.town).length} buildings damaged, ${last.fell || 0} fell, hurt ${last.hurt}, died ${last.dead.length} of ${all}, mended ${mended ? 'after ' + ((mended - struck) / DAY).toFixed(1) + ' days' : 'not yet'}; same after loading, over ${off} ticks after the switch${last.name ? '; ' + last.name : ''}`);
  }
  console.log(`${((Date.now() - t0) / 1000).toFixed(0)} s`);
}
assert(!bad.size, 'words: ' + [...bad].slice(0, 4).join(' | ')); console.log('Words are fine.');
