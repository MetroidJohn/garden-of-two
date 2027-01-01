/* Do the helpers (js/97-crew.js) also start where the page is shut off from its own address, in a frame with sandbox="allow-scripts"? There a helper may not come from a file.   node tests/sandbox-page.js */
'use strict';
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), root = path.join(__dirname, '..'), TYPE = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' };
(async () => {
  const server = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]), f = path.join(root, u); if (u === '/outer') { r.writeHead(200, { 'Content-Type': 'text/html' }); return r.end('<iframe sandbox="allow-scripts" src="/index.html" style="width:900px;height:600px"></iframe>'); } if (!f.startsWith(root) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': TYPE[path.extname(f)] || 'application/octet-stream' }); r.end(fs.readFileSync(f)); });
  await new Promise(r => server.listen(0, '127.0.0.1', r)); const b = await chromium.launch(), p = await b.newPage(); await p.addInitScript(() => Object.defineProperty(navigator, 'hardwareConcurrency', { get: () => 16 }));
  await p.goto('http://127.0.0.1:' + server.address().port + '/outer'); await p.waitForTimeout(2000); const f = p.frames()[1];
  await f.evaluate(s => { const q = JSON.parse(s); G.game.importText(typeof q === 'string' ? q : s); G.cores.choose(3); G.game.setSpeed(30); }, fs.readFileSync(path.join(root, 'tests', 'worlds', 'y91b.txt'), 'utf8'));
  let s; for (let i = 0; i < 40; i++) { await p.waitForTimeout(1000); s = await f.evaluate(() => { const s = G.cores.state(); return { origin: self.origin, helpers: s.helpers, refused: s.refused, trouble: s.trouble, spans: s.crew ? s.crew.round : 0 }; }); if (s.spans > 2 || s.refused || s.trouble) break; }
  const ok = s.origin === 'null' && s.helpers === 2 && !s.refused && !s.trouble && s.spans > 2; console.log((ok ? 'ok   ' : 'BAD  ') + JSON.stringify(s)); await b.close(); server.close(); process.exit(ok ? 0 : 1);
})().catch(e => { console.error(e.message); process.exit(1); });
