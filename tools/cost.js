/* What a step of time costs, and who pays for it. It counts processor time, not the clock, so that it can be trusted while the computer has other things to do.

     node tools/cost.js <js folder> <save | seed:7> ... [ticks=1440] [flow=as|leap]       each world once
     node tools/cost.js <js before> <js after> <save> ... [rounds=3]                       both by turns, the best round of each
     node tools/cost.js <js folder> <save> top=30 [of=live]                                the functions that take the most, alone and with all they call; of=: only what is inside of that one
   Garbage: how much memory is asked for in a tick, seen from how the heap grows between two cleanings. */
'use strict';
const path = require('path'), fs = require('fs'), cp = require('child_process'), o = { ticks: 1440, flow: 'as', rounds: 3, top: 0, of: '', warm: 1000 }, args = [];
if (process.argv[2] === '--run') {
  const q = Object.assign(o, JSON.parse(process.argv[3])), J = path.resolve(q.dir), v8 = require('v8'); for (const f of fs.readdirSync(J).filter(f => /^([0-4]\d|50)-.*\.js$/.test(f)).sort()) require(path.join(J, f));
  if (/^seed:/.test(q.from)) G.newWorld({ seed: +q.from.slice(5) * 7919, her: 'Wren', him: 'Ash' }); else { const s = fs.readFileSync(q.from, 'utf8'), w = JSON.parse(s); G.unpack(typeof w === 'string' ? w : s); }
  if (q.flow === 'leap') G.S.flow = G.C.LEAP; else if (+q.flow) G.S.flow = +q.flow;
  for (let i = 0; i < q.warm; i++) G.tick();
  const say = r => { fs.writeFileSync(q.to, JSON.stringify(r)); process.exit(0); };
  if (!q.top) {
    const c = process.cpuUsage(); let most = 0, l = process.hrtime.bigint(); for (let i = 0; i < q.ticks; i++) { G.tick(); }
    const d = process.cpuUsage(c), ms = (d.user + d.system) / 1000 / q.ticks; let grown = 0, h = v8.getHeapStatistics().used_heap_size; const n = Math.min(480, q.ticks);
    for (let i = 0; i < n; i++) { G.tick(); const u = v8.getHeapStatistics().used_heap_size; if (u > h) grown += u - h; h = u; }
    say({ ms, garbage: grown / n / 1024, people: G.S.people.length, towns: G.S.towns.length });
  }
  const s = new (require('inspector').Session)(); s.connect(); s.post('Profiler.enable'); s.post('Profiler.setSamplingInterval', { interval: 250 }); s.post('Profiler.start');
  for (let i = 0; i < q.ticks; i++) G.tick();
  s.post('Profiler.stop', (e, r) => {
    const p = r.profile, by = new Map(p.nodes.map(n => [n.id, n])), up = new Map(), self = new Map(), alone = {}, whole = {}; let all = 0; p.nodes.forEach(n => (n.children || []).forEach(c => up.set(c, n.id))); p.samples.forEach((x, i) => self.set(x, (self.get(x) || 0) + (p.timeDeltas[i] || 0)));
    const name = n => (n.callFrame.functionName || '(without a name)') + ' ' + n.callFrame.url.split('/').pop() + ':' + (n.callFrame.lineNumber + 1);
    self.forEach((t, id) => { const chain = []; let k = id, inside = false; while (k !== undefined) { const w = name(by.get(k)); if (!inside) chain.push(w); if (new RegExp(q.of ? '^(G\\.)?' + q.of + ' ' : '^G\\.tick ').test(w)) inside = true; k = up.get(k); } if (!inside) return; all += t; alone[chain[0]] = (alone[chain[0]] || 0) + t; new Set(chain).forEach(w => { whole[w] = (whole[w] || 0) + t; }); });
    const best = x => Object.entries(x).sort((a, b) => b[1] - a[1]).slice(0, q.top).map(e => [e[0], e[1] / all]); say({ alone: best(alone), whole: best(whole), ms: all / 1000 / q.ticks });
  });
  return;
}
const dirs = []; process.argv.slice(2).forEach(x => { const m = /^(\w+)=(.*)$/.exec(x); if (m && m[1] !== 'seed') o[m[1]] = isNaN(+m[2]) ? m[2] : +m[2]; else if (!args.length && fs.existsSync(x) && fs.statSync(x).isDirectory()) dirs.push(x); else args.push(x); });
if (!dirs.length || !args.length) { console.log(fs.readFileSync(__filename, 'utf8').split('*/')[0]); process.exit(2); }
const tmp = path.join(require('os').tmpdir(), 'garden-cost-' + process.pid + '.json'), run = (dir, from) => { cp.execFileSync(process.execPath, [__filename, '--run', JSON.stringify(Object.assign({ dir, from, to: tmp }, o))], { stdio: 'inherit' }); const r = JSON.parse(fs.readFileSync(tmp)); fs.unlinkSync(tmp); return r; };
for (const w of args) {
  if (o.top) { const r = run(dirs[0], w), show = (l, t) => { console.log('--- ' + t); l.forEach(e => console.log((e[1] * 100).toFixed(1).padStart(5) + '%  ' + e[0])); }; console.log(path.basename(w) + ': ' + r.ms.toFixed(2) + ' ms a tick' + (o.of ? ' in ' + o.of : '')); show(r.alone, 'alone'); show(r.whole, 'with everything they call'); continue; }
  const best = dirs.map(() => null); for (let i = 0; i < (dirs.length > 1 ? o.rounds : 1); i++) dirs.forEach((d, k) => { const r = run(d, w); if (!best[k] || r.ms < best[k].ms) best[k] = r; });
  const r = best[0], s = best[1]; console.log(path.basename(w).padEnd(9) + ' ' + r.people + ' people, ' + r.towns + ' towns: ' + best.map(x => x.ms.toFixed(2)).join(' -> ') + ' ms a tick' + (s ? ' (' + Math.round(s.ms / r.ms * 100) + ' %)' : ', ' + (r.ms * 1000 / r.people).toFixed(1) + ' µs for each of them') + ', ' + best.map(x => Math.round(x.garbage)).join(' -> ') + ' KB of garbage a tick');
}
