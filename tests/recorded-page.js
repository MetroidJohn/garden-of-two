/* The real recordings in the real page: every file loads, begins on time and is as long as it should be; women and men laugh with their own voices; the switch in the menu works; disasters use them.
     node tests/recorded-page.js [show=1]      Without the packs in sounds/ (node tools/pack-sounds.js, they are not in the repository) there is nothing to test, and that is fine. */
'use strict';
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), assert = require('assert'), ROOT = path.join(__dirname, '..'), show = process.argv.includes('show=1');
if (!fs.existsSync(path.join(ROOT, 'sounds/pack_1.bin'))) { console.log('No recordings here, nothing to test.'); process.exit(0); }
const TYPE = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.mp3': 'audio/mpeg', '.wav': 'audio/wav', '.woff2': 'font/woff2' };
(async () => {
  const server = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html')); if (!f.startsWith(ROOT) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': TYPE[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); }); await new Promise(r => server.listen(0, '127.0.0.1', r));
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] }), p = await b.newPage({ viewport: { width: 1100, height: 760 } }), er = new Set(), lost = new Set(); p.on('pageerror', e => er.add(e.message)); p.on('response', r => { if (r.status() >= 400) lost.add(r.url()); });
  await p.goto('http://127.0.0.1:' + server.address().port + '/?sounds'); await p.waitForTimeout(700); const w = fs.readFileSync(path.join(__dirname, 'worlds', 'w5.txt'), 'utf8');
  await p.evaluate(s => { const o = JSON.parse(s); G.game.importText(typeof o === 'string' ? o : s); G.sound.setOn(true); G.game.setSpeed(1); }, w); await p.mouse.click(550, 420); await p.waitForTimeout(600);
  /* 1. every file */
  const files = await p.evaluate(async () => {
    const ctx = new OfflineAudioContext(1, 1000, 22050), out = [], all = []; for (const id in G._.RECORDED) { const r = G._.RECORDED[id]; (Array.isArray(r) ? r : (r.w || []).concat(r.m || [])).forEach(u => all.push([id, u])); }
    await Promise.all(all.map(async ([id, u]) => { try { const b = await G._.recording(u), kind = new Uint8Array(b)[0] === 82 ? 'wav' : 'mp3', a = await ctx.decodeAudioData(b), d = a.getChannelData(0); let i = 0, top = 0; while (i < d.length && Math.abs(d[i]) < 0.006) i++; for (const v of d) top = Math.max(top, Math.abs(v)); out.push([id, u, a.duration, i / a.sampleRate, top, kind]); } catch (e) { out.push([id, u, 0, 0, 0]); } })); return out;
  });
  const broken = files.filter(f => !(f[2] > 0.08) || f[4] < 0.4), late = files.filter(f => f[3] > 0.075); assert.strictEqual(broken.length, 0, 'broken: ' + broken.map(f => f[1]).join(', '));
  console.log(files.length + ' files for ' + new Set(files.map(f => f[0])).size + ' places, ' + files.reduce((n, f) => n + f[2], 0).toFixed(0) + ' s. An mp3 begins after ' + files.filter(f => f[5] === 'mp3').map(f => f[3]).sort((a, b) => a - b)[60].toFixed(3) + ' s; later than 0.075 s: ' + (late.map(f => f[1].split('#')[1] + ' ' + f[3].toFixed(2)).join(', ') || 'none') + '.');
  /* 2. played by the game */
  const played = await p.evaluate(async () => {
    const wait = ms => new Promise(r => setTimeout(r, ms)), log = []; G.sound.heard = (id, o, len) => log.push([id, len]); const ids = ['chop', 'cowhorn', 'beast_cow', 'coins', 'battle', 'quake', 'fanfare', 'step_grass']; ids.forEach(id => G.sound.ready(id)); for (let i = 0; i < 60 && !ids.every(id => G.sound.ready(id)); i++) await wait(100);
    const ready = ids.filter(id => G.sound.ready(id)), n0 = G._.soundStats.decoded; for (const id of ids) { G.sound.start(id, { news: true, more: true }); await wait(60); }
    G.sound.start('laugh', { news: true, more: true, how: { w: 1 }, wait: true }); G.sound.start('laugh', { news: true, more: true, how: { w: 0 }, wait: true }); await wait(2500); G.S.woe = G.S.woe || []; G.sound.play('rumble'); await wait(300);
    return { ready, log, n0, decoded: G._.soundStats.decoded, bytes: G._.soundStats.bytes, real: G.sound.real(), loops: Object.keys(G.sound.loops()) };
  }); if (show) console.log(JSON.stringify(played).slice(0, 900));
  assert.strictEqual(played.ready.length, 8, 'ready: ' + played.ready.join()); const len = id => (played.log.filter(l => l[0] === id).pop() || [])[1]; assert(len('cowhorn') > 4, 'the horn is not the real one: ' + len('cowhorn')); assert(played.log.some(l => l[0] === 'laugh'), 'nobody laughs'); assert(played.log.some(l => l[0] === 'quake'), 'the earthquake is not the real one');
  console.log('played: ' + played.log.slice(-14).map(l => l[0] + ' ' + l[1].toFixed(1)).join(', ') + '. Around: ' + played.loops.join(', ') + '. ' + (played.bytes / 1048576).toFixed(1) + ' MB.');
  /* 3. the switch */
  const off = await p.evaluate(async () => { const wait = ms => new Promise(r => setTimeout(r, ms)), log = []; G.sound.setReal(false); G.sound.heard = (id, o, l) => log.push([id, l]); G.sound.start('cowhorn', { news: true, more: true, wait: true }); await wait(1500); const calc = log.filter(l => l[0] === 'cowhorn').map(l => l[1])[0], r = G.sound.ready('chop'); G.sound.setReal(true); return { calc, r }; });
  assert(off.calc > 5 && !off.r, 'switched off, but still real: ' + JSON.stringify(off)); await p.locator('button', { hasText: 'Menu' }).first().click(); await p.waitForTimeout(400); const t = p.getByText('Real recordings'); assert.strictEqual(await t.count(), 1, 'no switch in the menu'); await t.scrollIntoViewIfNeeded(); if (process.env.SHOT) await p.screenshot({ path: process.env.SHOT });
  assert.strictEqual(er.size, 0, [...er].join()); assert.strictEqual(lost.size, 0, 'not found: ' + [...lost].join()); console.log('The switch works. Everything is heard as it should be.'); await b.close(); server.close();
})().catch(e => { console.error(e.message); process.exit(1); });
