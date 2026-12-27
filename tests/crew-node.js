/* Helpers in Node, for tests: the same js/helper.js as in the page, in worker threads instead of Web Workers.
     const crew = require('./crew-node.js'); const c = await crew.start(3, { long: 480, check: true }); await crew.spans(c, 10); crew.stop(c);
   The logic files have to be loaded already (crew.logic does it in the order of the page). */
'use strict';
const path = require('path'), fs = require('fs'), vm = require('vm'), { Worker, isMainThread, parentPort, workerData } = require('worker_threads');
const ROOT = path.join(__dirname, '..');
const files = () => [...fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8').matchAll(/<script src="js\/([^"]+)"/g)].map(m => m[1]).filter(f => /^([0-4]\d|50)-.*\.js$/.test(f));
const load = f => new vm.Script(fs.readFileSync(path.join(ROOT, 'js', f), 'utf8'), { filename: f }).runInThisContext();

if (!isMainThread && workerData && workerData.helper) {
  globalThis.self = globalThis; globalThis.importScripts = (...l) => l.forEach(load); globalThis.postMessage = m => parentPort.postMessage(m); load('helper.js');
  parentPort.on('message', m => { if (m.do === 'die') process.exit(3); if (m.do === 'hang') { for (;;); } globalThis.onmessage({ data: m }); });
}
exports.files = files;
exports.logic = () => { if (!globalThis.G) files().forEach(load); return globalThis.G; };
exports.world = name => { const f = [name, path.join(__dirname, 'worlds', name + '.txt')].find(q => fs.existsSync(q)), s = fs.readFileSync(f, 'utf8'); try { const q = JSON.parse(s); return typeof q === 'string' ? q : s; } catch (e) { return s; } };
exports.start = (n, o) => {
  o = o || {}; const G = globalThis.G, w = [], c = { workers: w, wake: null, ms: { page: 0, exchange: 0 }, spans: 0, seen: 0, to: 0, each: null };
  c.crew = G.crew(Array.from({ length: n }, (_, i) => { const t = new Worker(__filename, { workerData: { helper: 1 } }); w.push(t); t.on('message', m => { c.crew.hear(i + 1, m); if (c.wake) c.wake(); }); t.on('error', e => { c.crew.broken = 'error: ' + e.message; if (c.wake) c.wake(); }); t.on('exit', code => { if (!c.over) { c.crew.broken = 'it has ended'; if (c.wake) c.wake(); } }); t.postMessage({ do: 'logic', files: files() }); return m => t.postMessage(m); }),
    Object.assign({ long: () => o.span || 480, check: o.check ? () => G.sameness() : null }, o.shares ? { shares: o.shares } : {}, o.told ? { told: o.told } : {}, o.odd ? { odd: o.odd } : {},
    { before: () => { const k = c.crew; if (k.round > c.seen) { c.seen = k.round; c.spans++; if (c.each) c.each(c); } k.rest = c.spans >= c.to; if (o.before) o.before(c); } }));
  return c;
};
/* Lives so many spans; the first may be a short one. each(c) after every one of them, while the world is whole. If a helper breaks, the page goes on alone, and this comes back with c.crew.broken. */
exports.spans = async (c, n, each) => {
  const G = globalThis.G, k = c.crew, now = () => performance.now(), t0 = now(); let waited = 0, silent = now(); c.to = c.spans + n; c.each = each || null; G.partTime(now);
  for (;;) {
    const st = k.step(now() + 20, now);
    if (st === 'live') { const t = now(); G.tick(); const ms = now() - t; k.lived(ms); c.ms.page += ms; silent = now(); }
    else if (st === 'end' || (st === 'alone' && c.spans >= c.to)) break;
    else if (st === 'wait' || st === 'alone') { const t = now(); if (!k.broken) await new Promise(r => { c.wake = r; setTimeout(r, 50); }); waited += now() - t; if (st === 'wait' && now() - silent > (c.patience || 60000)) k.broken = 'silence'; }
  }
  c.ms.all = (c.ms.all || 0) + now() - t0; c.ms.waited = (c.ms.waited || 0) + waited; return c;
};
exports.stop = async c => { c.over = true; await Promise.all(c.workers.map(w => w.terminate())); globalThis.G.forgetWorld(); globalThis.G.mine = null; };
