/* Where the page stutters: one table, scene by scene, in milliseconds of processor time (not of the clock, so it does not matter what else the computer is doing).

     node tests/smooth.js save.txt [scenes=still,fast,…] [top=8] [look=80] [out=file.json] [page=folder of another copy] [cores=4] [view=1920x1080]

   cores=n gives the page a server and a computer with 16 cores, n of them for the game, so that the helpers work as they do in the app. Without it the page comes from the disk and is alone.
   A frame is everything the page's own thread did in JavaScript from one picture to the next: the ticks, the drawing, the panels, timers, the sweeping up of memory.
   Without a graphics card the browser paints canvases on the same thread, so the numbers are higher than on a real computer. Compare them with each other only.
   Columns: frames seen; ms of a usual frame (middle one), of a slow one (95 of 100 are faster), of the slowest; frames above 30, 50 and 100 ms; ticks lived and ms per tick;
   ms of JavaScript in a second of the clock. Below each line: what was going on in the frames above 30 ms, and with top=n the functions that took the most, with everything they call and alone. */
'use strict';
const { chromium } = require('playwright'), path = require('path'), fs = require('fs');

/* Each scene: say what it is; ready() runs in the page and is not measured, then `settle` ms go by; go() runs in the page and starts what is measured for `ms`. */
const SCENES = {
  load: { say: 'the first look at a town after loading', first: true, ms: 5000, go: () => { G.game.importText(window.saved); G.game.setSpeed(1); } },
  still: { say: 'standing still, speed 1', settle: 4000, ms: 9000, ready: () => { G.game.setSpeed(1); }, go: () => {} },
  midnight: { say: 'speed 1 over midnight', settle: 400, ms: 6000, ready: () => { G.game.setSpeed(0); while (G.S.tick % 480 !== 468) G.tick(); G.game.setSpeed(1); }, go: () => {} },
  dawn: { say: 'speed 10 from midnight on', settle: 400, ms: 7000, ready: () => { G.game.setSpeed(0); while (G.S.tick % 480 !== 478) G.tick(); G.game.setSpeed(10); }, go: () => {} },
  season: { say: 'speed 1, a new season overnight', settle: 400, ms: 9000, ready: () => { G.game.setSpeed(0); const s = G.date().season; let n = 0; G.S.flow = 23; while (n++ < 12) { while (G.S.tick % 480 !== 475) G.tick(); const d = G.dateAt ? G.dateAt((G.S.cal || G.calDay(Math.floor(G.S.tick / 480))) * 480 + 24 * 480) : null; if (!d || d.season !== s) break; G.tick(); while (G.S.tick % 480 !== 475) G.tick(); } G.game.setSpeed(1); G.S.flow = 23; }, go: () => {} },
  fast: { say: 'speed 30', settle: 1500, ms: 10000, ready: () => { G.game.setSpeed(30); }, go: () => {} },
  three: { say: 'speed 3', settle: 1500, ms: 8000, ready: () => { G.game.setSpeed(3); }, go: () => {} },
  ten: { say: 'speed 10', settle: 1500, ms: 8000, ready: () => { G.game.setSpeed(10); }, go: () => {} },
  weeks: { say: 'Weeks', settle: 1500, ms: 10000, ready: () => { G.game.setSpeed(30, 7); }, go: () => {} },
  travel: { say: 'a journey to another year', settle: 500, ms: 12000, ready: () => { G.game.setSpeed(1); }, go: () => { G.game.travel(G.date().year + 60); }, after: () => { G.game.stay(); } },
  scroll: { say: 'scrolling across the land and over its edge', settle: 1500, ms: 10000, ready: () => { G.game.setSpeed(1); G.view.home(); }, go: () => { let t0 = 0; const step = now => { if (!t0) t0 = now; if (now - t0 > 9800) return; const leg = Math.floor((now - t0) / 2450); G.view.pan(leg === 0 || leg === 1 ? 14 : -14, leg === 1 ? 6 : leg === 2 ? -6 : 0); requestAnimationFrame(step); }; requestAnimationFrame(step); }, after: () => { G.view.home(); } },
  towns: { say: 'from town to town, ten times, as the panels do it', settle: 1500, ms: 43000, ready: () => { G.game.setSpeed(1); }, go: () => { const l = G.S.towns.filter(t => G.S.people.some(p => p.town === t.id)); let i = Math.max(0, l.findIndex(t => t.id === G.focus)), n = 0; const f = () => { if (n++ >= 10) return; i = (i + 1) % l.length; const t = l[i], o = G.P.originOf(t.id); G.focusTown(t.id); G.view.flyTo(o.x + t.camp.x + 0.5, o.y + t.camp.y + 0.5); setTimeout(f, 4200); }; f(); } },
  follow: { say: 'following ten people in different towns', settle: 1500, ms: 13000, ready: () => { G.game.setSpeed(1); }, go: () => { const l = G.S.towns.map(t => G.S.people.find(p => p.town === t.id && !p.at)).filter(Boolean); let n = 0; const f = () => { if (n >= 10) return; G.ui.person(l[n++ % l.length].id); setTimeout(f, 1250); }; f(); }, after: () => { G.ui.close(); G.view.home(); } },
  globe: { say: 'out to the globe and back in', settle: 1500, ms: 13000, ready: () => { G.game.setSpeed(1); G.view.home(); }, go: () => { let n = 0; const f = () => { n++; if (n <= 9) G.view.zoomBy(-1); else if (n > 11 && n <= 21) G.view.zoomBy(1); else if (n > 21) return; setTimeout(f, 520); }; f(); }, after: () => { if (G.far && G.far.on) G.view.home(); G.view.home(); } },
  war: { say: 'a war, looked at', settle: 1500, ms: 10000, ready: () => { G.game.setSpeed(1); const t = G.S.trips.find(q => q.why === 'war' && q.fight) || G.S.trips.find(q => q.why === 'war'); if (!t) { window.sceneSays = 'no war is on in this world'; return; } if (t.fight) { G.focusTown(t.to); const m = t.fight.a.concat(t.fight.d).map(id => G.byId(G.S.people, id)).filter(q => q && t.fight.hp[q.id] > 0); const x = m.reduce((n, q) => n + q.x, 0) / m.length, y = m.reduce((n, q) => n + q.y, 0) / m.length; G.view.goTo(x, y, { zoom: 3 }); window.sceneSays = 'a fight with ' + m.length; } else { G.view.follow(t.crew[0]); window.sceneSays = 'on the march, ' + t.crew.length; } }, go: () => {}, after: () => { G.view.home(); } },
  save: { say: 'keeping the world, three times', settle: 1500, ms: 6000, ready: () => { G.game.setSpeed(1); }, go: () => { let n = 0; const f = () => { if (n++ >= 3) return; (G.game.keep || G.game.save)(); setTimeout(f, 1800); }; setTimeout(f, 300); } },
  people: { say: 'the panel open on People', settle: 1500, ms: 7000, ready: () => { G.game.setSpeed(1); G.ui.open('people'); }, go: () => {}, after: () => { G.ui.close(); } },
  peoplefast: { say: 'the panel open on People, speed 10', settle: 1500, ms: 7000, ready: () => { G.game.setSpeed(10); G.ui.open('people'); }, go: () => {}, after: () => { G.ui.close(); } },
  town: { say: 'the panel open on a town', settle: 1500, ms: 7000, ready: () => { G.game.setSpeed(1); G.ui.town(G.focus); }, go: () => {}, after: () => { G.ui.close(); } },
  inventions: { say: 'the panel open on Inventions', settle: 1500, ms: 7000, ready: () => { G.game.setSpeed(1); G.ui.open('inventions'); }, go: () => {}, after: () => { G.ui.close(); } },
  panels: { say: 'opening one panel after the other', settle: 1000, ms: 8000, ready: () => { G.game.setSpeed(1); }, go: () => { const l = ['people', 'inventions', 'stores', 'story']; let n = 0; const f = () => { if (n >= 10) return; const k = l[n % 5]; n++; if (k) G.ui.open(k); else G.ui.town(G.focus); setTimeout(f, 750); }; f(); }, after: () => { G.ui.close(); } }
};
const args = process.argv.slice(2), save = args.find(a => !/=/.test(a)), o = { top: 0, scenes: '', page: path.join(__dirname, '..') }; args.forEach(a => { const m = /^(\w+)=(.*)$/.exec(a); if (m) o[m[1]] = m[2]; });
if (!save) { console.log('node tests/smooth.js save.txt [scenes=' + Object.keys(SCENES).join(',') + '] [top=8] [out=file.json] [page=folder]'); process.exit(1); }

const JS = /^(FunctionCall|v8\.callFunction|v8\.run|EvaluateScript|FireAnimationFrame|TimerFire|EventDispatch|FireIdleCallback|RunMicrotasks|MinorGC|MajorGC|V8\.GC.*|BlinkGC.*)$/;
const pad = (s, n, left) => { s = String(s); return left ? s.padEnd(n) : s.padStart(n); }, r1 = v => (Math.round(v * 10) / 10).toFixed(1);

(async () => {
  const names = (o.scenes ? o.scenes.split(',') : Object.keys(SCENES)).filter(k => SCENES[k]).sort((a, b) => (SCENES[b].first ? 1 : 0) - (SCENES[a].first ? 1 : 0));
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: +o.w || +(o.view || '').split('x')[0] || 1280, height: +o.h || +(o.view || '').split('x')[1] || 800 } }), errors = new Set(), rows = [];
  p.on('pageerror', e => errors.add(e.message + ' ' + (e.stack || '').split('\n')[1])); p.on('console', m => { if (m.type() === 'error' && !/ERR_FILE|Failed to load/.test(m.text())) errors.add(m.text()); });
  const cdp = await p.context().newCDPSession(p); let got = []; cdp.on('Tracing.dataCollected', d => { for (const e of d.value) got.push(e); });
  const start = () => cdp.send('Tracing.start', { transferMode: 'ReportEvents', bufferUsageReportingInterval: 0, traceConfig: { recordMode: 'recordUntilFull', traceBufferSizeInKb: 400000, includedCategories: ['devtools.timeline', 'v8', 'disabled-by-default-v8.cpu_profiler'], excludedCategories: ['*'] } });
  const stop = async () => { const done = new Promise(r => cdp.once('Tracing.tracingComplete', r)); await cdp.send('Tracing.end'); await done; const l = got; got = []; return l; };
  let server = null, at = 'file://' + path.join(path.resolve(o.page), 'index.html');
  if (+o.cores) {
    const root = path.resolve(o.page), TYPE = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2' };
    server = require('http').createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]), f = path.join(root, u === '/' ? 'index.html' : u); if (!f.startsWith(root) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': TYPE[path.extname(f)] || 'application/octet-stream' }); r.end(fs.readFileSync(f)); });
    await new Promise(r => server.listen(0, '127.0.0.1', r)); at = 'http://127.0.0.1:' + server.address().port + '/';
    await p.addInitScript(n => { Object.defineProperty(navigator, 'hardwareConcurrency', { get: () => 16 }); localStorage.setItem('garden-cores', n); }, +o.cores);
  }
  await p.goto(at); await p.waitForTimeout(700);
  await p.evaluate(s => { const q = JSON.parse(s); window.saved = typeof q === 'string' ? q : s; }, fs.readFileSync(save, 'utf8'));
  if (!names.some(k => SCENES[k].first)) await p.evaluate(() => { G.game.importText(window.saved); G.game.setSpeed(1); });
  console.log(pad('', 11, 1) + pad('frames', 7) + pad('usual', 7) + pad('slow', 7) + pad('worst', 8) + pad('>30', 5) + pad('>50', 5) + pad('>100', 5) + pad('ticks', 7) + pad('ms each', 9) + pad('ms/s', 7));
  for (const k of names) {
    const s = SCENES[k];
    await p.evaluate(() => { window.sceneSays = ''; });
    if (s.ready) await p.evaluate(s.ready); if (s.settle) await p.waitForTimeout(s.settle);
    const says = await p.evaluate(() => window.sceneSays); if (/^no /.test(says)) { console.log(pad(k, 11, 1) + '  ' + says); continue; }
    let t0 = await p.evaluate(() => G.S.tick); await start(); await p.evaluate(s.go); if (s.first) t0 = await p.evaluate(() => G.S.tick); await p.waitForTimeout(s.ms); const ev = await stop(), t1 = await p.evaluate(() => G.S.tick);
    if (s.after) await p.evaluate(s.after);
    const r = read(ev); r.ticks = Math.max(0, t1 - t0); rows.push(Object.assign({ scene: k }, r)); show(k, s, r, says);
  }
  if (errors.size) console.log([...errors].slice(0, 6).join('\n')); else console.log('no errors');
  if (o.out) fs.writeFileSync(o.out, JSON.stringify(rows.map(r => Object.assign({}, r, { inclusive: undefined, alone: undefined }))));
  await b.close(); if (server) server.close();
})();

/* From the browser's own record of what it did: which thread is the page's, when each picture began, what JavaScript cost in between, and what the profiler saw meanwhile. */
function read(ev) {
  const byThread = new Map(); ev.forEach(e => { if (e.name === 'FireAnimationFrame') { const t = e.pid + ':' + e.tid; byThread.set(t, (byThread.get(t) || 0) + 1); } });
  const main = [...byThread].sort((a, b) => b[1] - a[1])[0]; if (!main) return { frames: [], causes: [] };
  const own = ev.filter(e => e.pid + ':' + e.tid === main[0]), raf = own.filter(e => e.name === 'FireAnimationFrame').sort((a, b) => a.ts - b.ts), starts = [];
  raf.forEach(e => { const l = starts[starts.length - 1]; if (l === undefined || e.args.data && e.args.data.id && e.ts - l.end > 1500) starts.push({ ts: e.ts, end: e.ts + e.dur }); else l.end = Math.max(l.end, e.ts + e.dur); });
  const js = own.filter(e => e.ph === 'X' && JS.test(e.name)).sort((a, b) => a.ts - b.ts || b.dur - a.dur), outer = []; let end = -1;
  js.forEach(e => { if (e.ts >= end) { outer.push(e); end = e.ts + e.dur; } });
  const frames = starts.map((s, i) => ({ from: i ? s.ts : outer.length ? Math.min(outer[0].ts, s.ts) : s.ts, to: i + 1 < starts.length ? starts[i + 1].ts : Infinity, ms: 0, seen: new Map() })); let f = 0;
  outer.forEach(e => { while (f + 1 < frames.length && e.ts >= frames[f].to) f++; if (frames[f] && e.ts >= frames[f].from) frames[f].ms += (e.tdur === undefined ? e.dur : e.tdur) / 1000; });
  own.filter(e => e.name === 'CpuProfiler::StartProfiling').forEach(e => { const q = frames.find(q => e.ts >= q.from && e.ts < q.to); if (q) q.ms = Math.max(0, q.ms - (e.tdur === undefined ? e.dur : e.tdur) / 1000); });       // that was this test itself
  const nodes = new Map(), samples = []; let at = 0, id = null;                      // the profile comes in pieces: new nodes, then which node was seen when
  ev.filter(e => (e.name === 'Profile' || e.name === 'ProfileChunk') && e.pid === +main[0].split(':')[0]).sort((a, b) => a.ts - b.ts).forEach(e => {
    const d = e.args.data; if (e.name === 'Profile') { if (id === null && e.pid + ':' + e.tid === main[0]) { id = e.id; at = d.startTime; } return; } if (id !== null && e.id !== id) return;
    ((d.cpuProfile && d.cpuProfile.nodes) || []).forEach(n => nodes.set(n.id, { name: nameOf(n.callFrame), up: n.parent, own: /\/js\//.test(n.callFrame.url || '') }));
    ((d.cpuProfile && d.cpuProfile.samples) || []).forEach((n, i) => { at += (d.timeDeltas || [])[i] || 0; samples.push([at, n, (d.timeDeltas || [])[i] || 0]); });
  });
  const inclusive = new Map(), alone = new Map(), chains = new Map(), chain = n => { let c = chains.get(n); if (!c) { c = []; for (let q = nodes.get(n), g = 0; q && g < 200; q = nodes.get(q.up), g++) if (q.name !== '(root)') c.unshift(q.name); chains.set(n, c); } return c; };
  let g = 0, seenMs = 0; const span = samples.length ? samples[samples.length - 1][0] - samples[0][0] : 1;
  samples.sort((a, b) => a[0] - b[0]).forEach(([t, n, d]) => {
    const c = chain(n), l = c[c.length - 1]; if (!c.length || l === '(idle)' || l === '(program)') return; d /= 1000; seenMs += d;
    alone.set(l, (alone.get(l) || 0) + d); new Set(c).forEach(q => inclusive.set(q, (inclusive.get(q) || 0) + d));
    while (g + 1 < frames.length && t >= frames[g].to) g++; if (frames[g] && t >= frames[g].from) { const m = frames[g].seen; c.forEach((q, i) => { const key = c.slice(0, i + 1).join(' > '); m.set(key, (m.get(key) || 0) + d); }); }
  });
  /* The long ones: down from the top as long as one thing takes the larger part. */
  const causes = new Map(); frames.filter(q => q.ms > 30).forEach(q => {
    let here = '', all = 0; q.seen.forEach((v, key) => { if (key.indexOf(' > ') < 0) all += v; }); let have = all;
    for (;;) { let best = null, much = 0; q.seen.forEach((v, key) => { if ((here ? key.indexOf(here + ' > ') === 0 : true) && key.split(' > ').length === (here ? here.split(' > ').length + 1 : 1) && v > much) { best = key; much = v; } }); if (!best || much < have * 0.45 || much < all * 0.3) break; here = best; have = much; }
    if (+o.look && q.ms > +o.look) { const l = new Map(); q.seen.forEach((v, key) => { const n = key.split(' > ').pop(); l.set(n, (l.get(n) || 0) + v); }); console.log('             a frame of ' + r1(q.ms) + ' ms: ' + [...l].sort((x, y) => y[1] - x[1]).slice(0, 24).map(x => x[0] + ' ' + r1(x[1])).join(', ')); }          // look=80: everything in the frames above 80 ms
    const w = here.split(' > ').filter((n, i, l) => !/^\(anon/.test(n) && (l.length === 1 || !/^frame@/.test(n))).slice(-4).join(' > ') || 'many things'; const c = causes.get(w) || { n: 0, ms: 0, worst: 0, part: 0 }; c.n++; c.ms += q.ms; c.worst = Math.max(c.worst, q.ms); c.part += all ? have / all : 0; causes.set(w, c);
  });
  const ms = frames.map(q => q.ms), sorted = ms.slice().sort((a, b) => a - b), total = ms.reduce((a, b) => a + b, 0), clock = frames.length > 1 ? (frames[frames.length - 1].from - frames[0].from) / 1e6 : 1, at2 = q => sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * q))] || 0;
  return { n: ms.length, usual: at2(0.5), slow: at2(0.95), worst: sorted[sorted.length - 1] || 0, over30: ms.filter(v => v > 30).length, over50: ms.filter(v => v > 50).length, over100: ms.filter(v => v > 100).length, perSecond: total / clock, total, tickMs: inclusive.get('G.tick') || 0,
    causes: [...causes].sort((a, c) => c[1].ms - a[1].ms).map(([w, c]) => ({ what: w, n: c.n, ms: c.ms / c.n, worst: c.worst, part: c.part / c.n })), inclusive, alone, span: span / 1000, seenMs };
}
function nameOf(c) { const file = (c.url || '').split('/').pop().replace(/\.js$/, ''), n = c.functionName; return !n ? file ? '(' + file + ':' + (c.lineNumber + 1) + ')' : '(anonymous)' : file && n.length < 7 && !/^G\./.test(n) ? n + '@' + file.split('-')[0] : n; }
function show(k, s, r, says) {
  if (!r.n) { console.log(pad(k, 11, 1) + '  nothing was drawn'); return; }
  console.log(pad(k, 11, 1) + pad(r.n, 7) + pad(r1(r.usual), 7) + pad(r1(r.slow), 7) + pad(r1(r.worst), 8) + pad(r.over30, 5) + pad(r.over50, 5) + pad(r.over100, 5) + pad(r.ticks, 7) + pad(r.ticks ? (r.tickMs / r.ticks).toFixed(2) : '-', 9) + pad(Math.round(r.perSecond), 7) + '   ' + s.say + (says ? ' (' + says + ')' : ''));
  r.causes.slice(0, +o.causes || 5).forEach(c => console.log('             ' + c.n + ' x ' + r1(c.ms) + ' ms (worst ' + r1(c.worst) + ', ' + Math.round(c.part * 100) + '%): ' + c.what));
  if (+o.top) { const list = m => [...m].filter(q => !/^\(root|^\(program|^\(anon/.test(q[0])).sort((a, c) => c[1] - a[1]).slice(0, +o.top).map(q => q[0] + ' ' + r1(q[1] / r.n)).join(', '); console.log('             ms a frame, with all they call: ' + list(r.inclusive) + '\n             alone: ' + list(r.alone)); }
}
