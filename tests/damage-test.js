/* A world with something broken in it, hundreds of times: anywhere in the saved data a value is taken out or replaced by something that does not belong there. Whatever it is, time goes on, nobody but the one it happened to notices, and the
   world can be saved and opened again (js/05-faults.js).
   node tests/damage-test.js [seed=1] [times=60] [world=tests/worlds/y30.txt] [days=0.25] [show=1]      Exit code 1 if anything gets out of the net. */
'use strict';
const path = require('path'), fs = require('fs'), o = { seed: 1, times: 60, days: 0.25, world: path.join(__dirname, 'worlds/y30.txt') }; process.argv.slice(2).forEach(a => { const i = a.indexOf('='), v = a.slice(i + 1); o[a.slice(0, i)] = isNaN(v) ? v : +v; });
for (const f of fs.readdirSync(path.join(__dirname, '../js')).sort()) if (/^([0-4]\d|50)-.*\.js$/.test(f)) require(path.join(__dirname, '../js', f));
console.error = () => {}; const DAY = G.C.DAY, text = (() => { const s = fs.readFileSync(o.world, 'utf8'); let q; try { q = JSON.parse(s); } catch (e) { q = s; } return typeof q === 'string' ? q : s; })(), t0 = Date.now();
let r = o.seed * 7919 + 17; const rnd = () => { r = (r * 1103515245 + 12345) % 2147483648; return r / 2147483648; }, pick = l => l[Math.floor(rnd() * l.length)], WRONG = [null, undefined, -1, 0, 1e9, 'nonsense', [], {}, NaN, true];
/* What a world cannot do without: the list of people, of towns, the clock, the land itself. And who somebody is. */
const CORE = /^(\.(tick|cal|rng|v|seed|next|flow|cast|map|people|towns|builds|nodes|animals|stock|known|custom|firsts|log)|.*\.(id|map|camp|town|t|h|wear|seen|cx|cy|founded|x|y|px|py|w|name))$/;
function spot() { let q = G.S, where = '', k; for (let n = 0; n < 12; n++) { const l = Object.keys(q).filter(k => !ArrayBuffer.isView(q[k])); if (!l.length) return null; k = pick(l); const v = q[k]; if (v && typeof v === 'object' && !ArrayBuffer.isView(v) && Object.keys(v).length && rnd() < 0.86) { q = v; where += '.' + k; } else return CORE.test(where + '.' + k) ? null : [q, k, where + '.' + k]; } return null; }
const out = new Map(); let done = 0, faults = 0, kinds = new Set();
for (let i = 0; i < o.times; i++) {
  G.unpack(text); const S = G.S; S.flow = 1; G.C.STEPS = 1; G.strict = false; G.faults.clear(); let s = null; for (let n = 0; n < 60 && !s; n++) s = spot(); if (!s) continue; const v = pick(WRONG), was = s[0][s[1]]; if (rnd() < 0.2) { if (Array.isArray(s[0])) s[0].splice(+s[1], 1); else delete s[0][s[1]]; } else s[0][s[1]] = v; done++;
  const what = s[2] + ' was ' + String(JSON.stringify(was)).slice(0, 40) + ' and is ' + (s[1] in s[0] ? String(JSON.stringify(s[0][s[1]])) : 'gone'), end = S.tick + o.days * DAY, bad = (e, when) => { const k = when + ': ' + e.message + ' ' + String(e.stack).split('\n').slice(1, 3).map(l => (/(\d\d-[\w-]+\.js:\d+)/.exec(l) || [])[1]).join(' '); if (!out.has(k)) out.set(k, []); out.get(k).push(what); };
  try { while (G.S.tick < end) { const t = G.S.tick; G.tick(); if (!(G.S.tick > t)) throw new Error('time stands still'); } } catch (e) { bad(e, 'while living'); continue; }
  try { const a = G.pack(); G.unpack(a); G.S.flow = 1; for (let k = 0; k < 40; k++) G.tick(); } catch (e) { bad(e, 'saved and opened'); }
  faults += G.faults.count(); G.faults.list().forEach(q => kinds.add(q.text.replace(/\d+/g, '#') + ' ' + (q.where[0] || '').replace(/:\d+$/, ''))); if (o.show) console.log(String(G.faults.count()).padStart(5), what, G.faults.list().slice(0, 2).map(q => '| ' + q.text + ' ' + q.where[0]).join(' '));
}
out.forEach((l, k) => console.log(l.length + ' times ' + k + '\n      ' + l.slice(0, 3).join('\n      '))); console.log(`${done} worlds with something broken in them, ${faults} faults of ${kinds.size} kinds caught, ${[...out.values()].reduce((n, l) => n + l.length, 0)} got out of the net (${((Date.now() - t0) / 1000).toFixed(0)} s).`); process.exit(out.size ? 1 : 0);
