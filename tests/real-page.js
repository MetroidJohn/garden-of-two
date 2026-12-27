/* The whole game against a small stand-in for claude.ai: begin, ideas from Claude, saving, closing, coming back, a stuck person, a dream.   node tests/real-page.js */
'use strict';
const { chromium } = require('playwright'), path = require('path'), assert = require('assert'), fs = require('fs'), http = require('http');
const root = path.join(__dirname, '..');
const art = ['................', '.....dddd.......', '....dccccd......', '...dcEEEEcd.....', '...dcEeeEcd.....', '...dcEeeEcd.....', '...dcEEEEcd.....', '....dccccd......', '.....dddd.......', '......cc........', '......cc........', '......cc........', '.....bccb.......', '....bbccbb......', '................', '................'];
const idea = (name, extra) => Object.assign({ name, kind: 'goods', want: 'joy', uses: { stick: 2, cord: 1 }, with: ['rock_knife'], at: null, needs: [], makes: 1, fx: { joy: 1 }, spark: 'The wind plays with everything but me.', does: 'Turns in the wind and makes people smile.', how: 'Light blades on a pin turn when moving air pushes them aside.', paint: 'vq', art }, extra);
(async () => {
  const server = http.createServer((q, r) => { const f = path.join(root, decodeURIComponent(q.url.split('?')[0]) === '/' ? 'index.html' : decodeURIComponent(q.url.split('?')[0])); if (!f.startsWith(root) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2' }[path.extname(f)] || 'text/plain' }); fs.createReadStream(f).pipe(r); }).listen(0);
  const url = 'http://127.0.0.1:' + server.address().port + '/', b = await chromium.launch(), store = new Map(), asked = [], errors = [];
  async function open(ctx) {
    const p = await ctx.newPage();
    p.on('pageerror', e => errors.push(e.message + (e.stack || '').split('\n')[1])); p.on('console', m => { if (m.type() === 'error' && !/404/.test(m.text())) errors.push(m.text()); });
    await p.exposeFunction('__db', (op, k, v) => { if (op === 'get') return store.has(k) ? { ok: 1, v: store.get(k) } : { ok: 0 }; if (op === 'del') { store.delete(k); return 1; } if (v.length > 256 * 1024) throw new Error('too big'); if (op === 'update') { const o = Object.assign(JSON.parse(store.get(k) || '{}'), JSON.parse(v)); store.set(k, JSON.stringify(o)); return 1; } store.set(k, v); return 1; });
    await p.exposeFunction('__ask', t => {
      asked.push(t);
      if (/THE DREAMER/.test(t)) return JSON.stringify({ saw: 'a log that carried everyone over the river with dry feet', want: 'travel', id: 'canoe', idea: null });
      if (/Somebody is stuck/.test(t)) return JSON.stringify(idea('Listening post', { want: 'learn', fx: { learn: 1 } }));
      return JSON.stringify(['Wind spinner', 'Echo jar', 'Rain rattle', 'Moon ladder', 'Seed clock', 'Story string'].map((n, i) => idea(n, { want: ['joy', 'learn', 'joy', 'learn', 'store', 'learn'][i], fx: { [['joy', 'learn', 'joy', 'learn', 'store', 'learn'][i]]: 1 } })));
    });
    await p.addInitScript(() => {
      const snap = r => ({ exists: !!r.ok, data: () => r.ok ? JSON.parse(r.v) : undefined, metadata: { fromCache: false, hasPendingWrites: false } });
      const doc = k => ({ id: k.split('/').pop(), path: k, get: async () => snap(await __db('get', k)), set: d => __db('set', k, JSON.stringify(d)).then(() => { }), update: d => __db('update', k, JSON.stringify(d)).then(() => { }), delete: () => __db('del', k).then(() => { }), acquire: async () => ({ acquired: true }), onSnapshot: (fn) => { let last, stop = false; (async function f() { while (!stop) { const r = await __db('get', k), j = JSON.stringify(r); if (j !== last) { last = j; fn(snap(r)); } await new Promise(y => setTimeout(y, 200)); } })(); return () => { stop = true; }; }, collection: q => col(k + '/' + q) });
      const col = k => ({ path: k, doc: id => doc(k + '/' + (id || Math.random().toString(36).slice(2))) });
      const sample = async t => ({ text: await __ask(String(t)), truncated: false }); sample.json = async t => JSON.parse(await __ask(typeof t === 'string' ? t : t.map(x => x.content).join('\n'))); sample.limits = async () => ({ maxPromptBytes: 262144 });
      window.claude = { use: async n => ({ sample, db: { doc, collection: col }, user: { id: async () => 'u_test', me: async () => ({ id: 'u_test' }) }, downloads: { save: async () => ({ status: 'saved' }) }, desktop: { install: { state: async () => 'available', request: async () => 'installed' } } })[n] || null };
    });
    await p.goto(url); return p;
  }
  const ctx = await b.newContext({ viewport: { width: 1280, height: 800 } }); let p = await open(ctx);
  await p.waitForFunction(() => G.game && G.game.hasSave === false, null, { timeout: 12000 }); await p.waitForTimeout(300);
  assert(await p.getByText('Install on this computer').first().isVisible(), 'the install button is there');
  await p.getByText('Install on this computer').first().click(); await p.waitForTimeout(400); assert(await p.getByText(/It is installed\. Look for .Garden of two./).first().isVisible(), 'the game says where it was installed');
  await p.locator('.name-box input').first().fill('Mara'); await p.getByRole('button', { name: 'Begin' }).click();
  await p.waitForFunction(() => G.S.pool.length === 6, null, { timeout: 8000 });
  console.log('Began. Claude was asked once (' + asked[0].length + ' characters) and six ideas wait:', await p.evaluate(() => G.S.pool.map(i => G.item(i).name).join(', ')));
  assert.strictEqual(asked.length, 1); assert.strictEqual(await p.evaluate(() => G.S.people[0].name), 'Mara');
  await p.evaluate(() => { for (let i = 0; i < 16000; i++) G.tick(); }); 
  const made = await p.evaluate(() => Object.keys(G.S.known).filter(i => i.startsWith('c_'))); console.log('After four years they had made', made.length, 'of Claude\'s ideas:', made.join(', '));
  const r = await p.evaluate(async () => { const q = G.S.people[1], n = asks => asks; G.S.asks = []; G.S.asks.push({ id: 777777, who: q.id, name: q.name, want: 'learn', text: q.name + ' has a question that nothing here can answer.', since: G.S.tick, answer: null }); const ok = await G.claude.help(G.S.asks[0]); for (let i = 0; i < 80; i++) G.tick(); return [ok, G.S.projects.some(x => /listening/.test(x.what)) || Object.keys(G.S.known).some(x => /listening/.test(x)) || JSON.stringify(G.S.asks)]; });
  console.log('Stuck person helped:', JSON.stringify(r)); assert(r[0]);
  const d = await p.evaluate(async () => { const q = G.S.people[0]; G.sendDream(q, 'build a boat'); await G.claude.interpret(q, 'build a boat'); return q.dream; }); console.log('Dream read by Claude:', d.saw, '->', d.id); assert(/dry feet/.test(d.saw));
  const before = await p.evaluate(() => { G.game.setSpeed(0); G.game.save(); return [G.S.tick, G.S.people.length, Object.keys(G.S.known).length]; }); await p.waitForTimeout(800);
  await p.close(); console.log('Closed. In the account:', [...store.keys()].length, 'documents,', Math.round([...store.values()].join('').length / 1024) + ' KB');
  const other = await b.newContext({ viewport: { width: 1280, height: 800 } }); p = await open(other);                    // another computer, same account
  await p.waitForFunction(() => G.game && G.game.hasSave, null, { timeout: 12000 }); await p.waitForTimeout(300);
  await p.getByRole('button', { name: /Continue/ }).first().click(); await p.waitForTimeout(500);
  const after = await p.evaluate(() => [G.S.tick, G.S.people.length, Object.keys(G.S.known).length, G.game.state]); console.log('Another computer continues:', before.join('/'), '->', after.join('/'));
  assert(after[0] >= before[0] && after[0] < before[0] + 200 && after[1] === before[1] && after[2] === before[2]);
  console.log(errors.length ? 'ERRORS:\n' + [...new Set(errors)].join('\n') : 'No errors anywhere.'); await b.close(); server.close(); process.exit(errors.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
