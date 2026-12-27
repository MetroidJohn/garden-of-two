/* Does a changed program leave the world the same? Runs two js folders from the same beginning, the same number of ticks, and compares the whole of G.S to the letter:
   every number to its last bit, the order of whatever lies in a store, which things are one and the same thing, and besides everything that was told to the page (G.emit).

     node tools/same.js <js before> <js after> <save | seed:7> ... [ticks=2000] [every=100] [flow=as|leap|1] [years=0] [reload=0] [look=0]

   flow=leap     lets the years fly (S.flow = G.C.LEAP); as leaves it as it was saved
   years=20      runs until that year of the calendar instead of a number of ticks (for new worlds)
   reload=n      packs the world and loads it again after n ticks, in both of them: what is kept outside of G.S has to be right afterward
   look=1        changes the town in view now and then and asks things as the page does, between the ticks
   Where they part it looks again tick by tick and names what is different. What the first folder came to is kept in the system's temporary folder, so that the next look costs half. */
'use strict';
const path = require('path'), fs = require('fs'), os = require('os'), crypto = require('crypto'), cp = require('child_process');

/* ---------------------------------------------------------------- one run, in a process of its own */
if (process.argv[2] === '--run') {
  const o = JSON.parse(process.argv[3]), J = path.resolve(o.dir);
  for (const f of fs.readdirSync(J).filter(f => /^([0-4]\d|50)-.*\.js$/.test(f)).sort()) require(path.join(J, f));
  const f8 = new Float64Array(1), u4 = new Uint32Array(f8.buffer), words = new Map(); let a = 0, b = 0, told = 0, tolds = 0;
  const mix = n => { a = Math.imul(a ^ n, 0x9E3779B1); a ^= a >>> 15; b = Math.imul(b + n | 0, 0x85EBCA77) ^ (b >>> 13); };
  const word = s => { let h = words.get(s); if (h === undefined) { h = 7; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 0x01000193) + (h >>> 19) | 0; if (s.length < 40) words.set(s, h); } mix(h); mix(s.length); };
  const number = v => { if (v === (v | 0) && !(v === 0 && 1 / v < 0)) mix(v); else { f8[0] = v; mix(u4[0]); mix(u4[1] ^ 0x5bd1e995); } };
  let seen;
  const walk = v => {
    if (typeof v === 'number') { mix(1); number(v); } else if (typeof v === 'string') { mix(2); word(v); } else if (v === null) mix(3); else if (v === undefined) mix(4); else if (typeof v === 'boolean') mix(v ? 5 : 6); else if (typeof v === 'function') mix(8);
    else {
      const was = seen.get(v); if (was !== undefined) { mix(9); mix(was); return; } seen.set(v, seen.size);
      if (Array.isArray(v)) { mix(10); mix(v.length); for (let i = 0; i < v.length; i++) walk(v[i]); }
      else if (ArrayBuffer.isView(v)) { mix(11); mix(v.length); for (let i = 0; i < v.length; i++) number(v[i]); }
      else { mix(12); const l = Object.keys(v); if (v.id !== undefined || v === G.S) l.sort(); for (const k of l) { if (v[k] === undefined) continue; word(k); walk(v[k]); } mix(13); }          // a field that holds nothing is as good as none; and only in books like the stores does it matter what came first
    }
  };
  const world = () => { a = 1; b = 2; seen = new Map(); walk(G.S); return (a >>> 0).toString(36) + '.' + (b >>> 0).toString(36); };
  /* what is told to the page: the kind, and every simple value of it */
  const emit = G.emit; G.emit = function (type, data) { tolds++; const A = a, B = b; a = told; b = 5; word(type); if (data && typeof data === 'object') for (const k in data) { const v = data[k]; if (typeof v === 'number') number(v); else if (typeof v === 'string') word(v); else if (v && typeof v === 'object' && v.id !== undefined) word(String(v.id)); } told = a ^ b; a = A; b = B; return emit.apply(this, arguments); };
  if (/^seed:/.test(o.from)) G.newWorld({ seed: +o.from.slice(5) * 7919, her: 'Wren', him: 'Ash' });
  else { const s = fs.readFileSync(o.from, 'utf8'), q = JSON.parse(s); G.unpack(typeof q === 'string' ? q : s); }
  if (o.flow === 'leap') G.S.flow = G.C.LEAP; else if (+o.flow) G.S.flow = +o.flow;
  const c0 = process.cpuUsage(), out = []; let n = 0;
  const line = () => out.push([n, world(), told, tolds, G.S.people.length, G.S.towns.length]);
  const look = () => { const S = G.S, t = S.towns[(n / 37 | 0) % S.towns.length], p = S.people[n % S.people.length]; G.focus = t.id; G.enterTown(t); const r = S.rng; G.jobs && G.jobs(); if (p) { G.thought(p); G.bothers(p); if (G.thoughtsOf) G.thoughtsOf(p); G.enterTown(G.townOf(p)); G.feel(p); } G.S.projects.forEach(pr => G.progress(pr)); G.comfort(); G.enterTown(G.town(G.focus)); S.rng = r; };
  while (o.years ? G.date().year < o.years : n < o.ticks) {
    if (o.reload && n === o.reload) G.unpack(G.pack());
    if (o.look && n % 11 === 3) look();
    G.tick(); n++;
    if (o.from2 !== undefined ? n >= o.from2 : n % o.every === 0) line();
    if (n === o.dump) { const ids = new Map(); fs.writeFileSync(o.out, JSON.stringify(G.S, (k, v) => { if (v && typeof v === 'object') { if (ArrayBuffer.isView(v)) return Array.from(v); if (ids.has(v) && ids.get(v) !== k) return '=' + ids.get(v); ids.set(v, k); } return typeof v === 'number' && (!isFinite(v) || Object.is(v, -0)) ? 'number ' + (Object.is(v, -0) ? '-0' : v) : v; })); break; }
    if (o.until && n >= o.until) break;
  }
  if (!o.dump) line();
  const d = process.cpuUsage(c0); fs.writeFileSync(o.to, JSON.stringify({ lines: out, ms: (d.user + d.system) / 1000, n: n })); process.exit(0);
}

/* ---------------------------------------------------------------- both of them, side by side */
const o = { ticks: 2000, every: 100, flow: 'as', years: 0, reload: 0, look: 0 }, args = []; process.argv.slice(2).forEach(x => { const m = /^(\w+)=(.*)$/.exec(x); if (m && m[1] !== 'seed') o[m[1]] = m[1] === 'flow' ? m[2] : +m[2]; else args.push(x); });
const [A, B, ...worlds] = args; if (!worlds.length) { console.log('node tools/same.js <js before> <js after> <save | seed:7> ... [ticks=2000] [every=100] [flow=as|leap|1] [years=0] [reload=0] [look=0]'); process.exit(2); }
const keep = path.join(os.tmpdir(), 'garden-same'); fs.mkdirSync(keep, { recursive: true }); let made = 0;
const print = dir => { const h = crypto.createHash('md5'); for (const f of fs.readdirSync(dir).filter(f => /^([0-4]\d|50)-.*\.js$/.test(f)).sort()) h.update(f).update(fs.readFileSync(path.join(dir, f))); return h.update(fs.readFileSync(__filename)).digest('hex'); }, printA = print(A);
const run = (dir, from, more) => new Promise((yes, no) => { const to = path.join(keep, process.pid + '-' + made++ + '.json'), c = cp.spawn(process.execPath, [__filename, '--run', JSON.stringify(Object.assign({ dir, from, to }, o, more))], { stdio: ['ignore', 'inherit', 'inherit'] }); c.on('exit', code => { if (code) return no(new Error(dir + ' stopped with ' + code)); const r = JSON.parse(fs.readFileSync(to)); fs.unlinkSync(to); yes(r); }); });
const first = async from => { const k = path.join(keep, crypto.createHash('md5').update(printA + from + JSON.stringify(o) + (fs.existsSync(from) ? fs.statSync(from).size : '')).digest('hex')); if (fs.existsSync(k)) return JSON.parse(fs.readFileSync(k)); const r = await run(A, from); fs.writeFileSync(k, JSON.stringify(r)); return r; };
const same = (x, y) => x && y && x[1] === y[1] && x[2] === y[2] && x[3] === y[3];
/* the first few places where two worlds are different */
function apart(x, y, at, out) {
  if (out.length > 11 || x === y) return;
  if (!x || !y || typeof x !== 'object' || typeof y !== 'object') { out.push(at + ': ' + String(JSON.stringify(x)).slice(0, 90) + ' | ' + String(JSON.stringify(y)).slice(0, 90)); return; }
  const a = Object.keys(x), b = Object.keys(y); if (a.join() !== b.join() && !(x.id !== undefined && a.slice().sort().join() === b.slice().sort().join())) { const m = a.filter(k => !(k in y)), n = b.filter(k => !(k in x)); out.push(at + ': ' + (m.length + n.length ? 'only before: ' + m.slice(0, 5) + ', only after: ' + n.slice(0, 5) : 'the order of the keys: ' + a.slice(0, 8) + ' | ' + b.slice(0, 8))); }
  for (const k of a) if (k in y) apart(x[k], y[k], at + (Array.isArray(x) ? '[' + k + (x[k] && x[k].name ? ' ' + x[k].name : '') + ']' : '.' + k), out);
}
(async () => {
  let bad = 0;
  for (const w of worlds) {
    const [p, q] = await Promise.all([first(w), run(B, w)]), n = Math.max(p.lines.length, q.lines.length), i = Array.from({ length: n }, (_, k) => k).find(k => !same(p.lines[k], q.lines[k])), l = p.lines[p.lines.length - 1];
    const name = path.basename(w) + (o.flow === 'as' ? '' : ' flow=' + o.flow) + (o.reload ? ' reload' : '') + (o.look ? ' look' : '');
    if (i === undefined) { console.log(`the same    ${name}: ${l[0]} ticks, ${l[4]} people, ${l[5]} towns, ${(p.ms / p.n).toFixed(2)} -> ${(q.ms / q.n).toFixed(2)} ms a tick with the comparing`); continue; }
    bad++; const lo = i ? p.lines[i - 1][0] : 0, hi = (p.lines[i] || q.lines[i])[0], [r, s] = await Promise.all([run(A, w, { from2: lo + 1, until: hi }), run(B, w, { from2: lo + 1, until: hi })]), k = r.lines.findIndex((x, j) => !same(x, s.lines[j])), at = (r.lines[k] || [hi])[0];
    console.log(`DIFFERENT   ${name}: from tick ${at} on` + (r.lines[k] && s.lines[k] && r.lines[k][1] === s.lines[k][1] ? ', only in what is told to the page' : ''));
    const x = path.join(keep, process.pid + '-x.json'), y = path.join(keep, process.pid + '-y.json'); await Promise.all([run(A, w, { dump: at, out: x }), run(B, w, { dump: at, out: y })]); const out = []; apart(JSON.parse(fs.readFileSync(x)), JSON.parse(fs.readFileSync(y)), 'S', out); console.log('            ' + out.join('\n            ')); fs.unlinkSync(x); fs.unlinkSync(y);
  }
  process.exit(bad ? 1 : 0);
})().catch(e => { console.error(e.message); process.exit(3); });
