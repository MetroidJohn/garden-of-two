/* A meeting on the road, in the real page (js/77-meeting-view.js, js/92-meeting-ui.js): the band that goes out and the place it goes to, two pins face to face, the fight, the sign that is left, a click on it, the notice
   with its button, the page of the town, and all of it from close by.
     node tests/meeting-test.js part=beaten steps=8 keep=/tmp/m          writes the worlds
     node tests/meeting-page.js /tmp/m-beaten /tmp/shot [w=1280] [h=800] [dpr=1] [only=out,words,blows,over,notice,close] */
'use strict';
const { chromium } = require('playwright'), path = require('path'), fs = require('fs'), assert = require('assert');
const [keep, prefix, ...rest] = process.argv.slice(2), o = { w: 1280, h: 800, dpr: 1, only: 'out,words,blows,over,notice,close' }; rest.forEach(a => { const [k, v] = a.split('='); o[k] = k === 'only' ? v : +v; });
(async () => {
  const b = await chromium.launch(), c = await b.newContext({ viewport: { width: o.w, height: o.h }, deviceScaleFactor: o.dpr }), p = await c.newPage(), errors = new Set(), only = o.only.split(',');
  p.on('pageerror', e => errors.add(e.message + ' ' + (e.stack || '').split('\n')[1])); p.on('console', m => { if (m.type() === 'error' && !/ERR_FILE|Failed to load/.test(m.text())) errors.add(m.text()); });
  await p.goto('file://' + path.join(__dirname, '..', 'index.html')); await p.waitForTimeout(500);
  const open = async (what, speed) => { await p.evaluate(([s, v]) => { G.newWorld({ seed: 1 }); G.unpack(JSON.parse(s)); const copy = G.game.exportText(); G.game.importText(copy); G.game.setSpeed(v); if (G.ui.close) G.ui.close(); }, [fs.readFileSync(`${keep}-${what}.txt`, 'utf8'), speed]); await p.waitForTimeout(700); };
  const map = async (x, y, s) => { await p.evaluate(([x, y, s]) => { if (!G.far.on) G.far.open(x, y, null); G.far.aim(x, y, s, 1); }, [x, y, s]); await p.waitForTimeout(1900); }, shot = async n => { await p.screenshot({ path: `${prefix}-${n}.png` }); console.log(`${prefix}-${n}.png`); };
  const pins = () => p.evaluate(() => { const l = []; G.far.signs(l); return l.map(q => q.name); }), where = () => p.evaluate(() => { const b = (G.S.battles || []).slice(-1)[0], m = G.S.trips.find(t => t.word && t.word.k === 'meet'), t = G.S.trips.find(q => q.why === 'war' && q.word.k === 'war'); return { b: b && { id: b.id, x: b.x, y: b.y, st: b.st, name: b.name }, m: m && { x: m.x, y: m.y, spot: m.spot }, t: t && { x: t.x, y: t.y } }; });
  if (only.includes('out')) { await open('left', 1); const w = await where(); await map((w.m.x + w.m.spot.x) / 2, (w.m.y + w.m.spot.y) / 2, 0.5); await shot('out'); console.log(await pins()); }
  if (only.includes('words')) { await open('words', 0); const w = await where(); await map(w.b.x, w.b.y, 0.5); await shot('words'); await map(w.b.x, w.b.y, 0.25); await shot('words-near'); console.log(await pins()); }
  if (only.includes('blows')) { await open('blows', 1); const w = await where(); await map(w.b.x, w.b.y, 0.25); await shot('blows'); await map(w.b.x, w.b.y, 1); await shot('blows-far'); console.log(await pins()); }
  if (only.includes('over')) {
    await open('over', 0); await p.evaluate(() => { for (let i = 0; i < 150 * G.steps(); i++) G.tick(); }); /* so that they are out of the way */ const w = await where(); await map(w.b.x, w.b.y, 0.5); await shot('over'); console.log(await pins()); const at = await p.evaluate(() => { const c = document.getElementById('world').getBoundingClientRect(); return { x: c.left + c.width / 2, y: c.top + c.height / 2 }; });
    await p.mouse.move(at.x, at.y - 12); await p.waitForTimeout(300); await p.mouse.down(); await p.mouse.up(); await p.waitForTimeout(900); const title = await p.evaluate(() => (document.querySelector('.field-card h2') || {}).textContent); await shot('card'); assert.strictEqual(String(title).toLowerCase(), String(w.b.name).toLowerCase(), 'a click on the sign should open its card');
    await p.evaluate(() => { const c = document.querySelector('.field-card'); c.scrollTop = 420; }); await p.waitForTimeout(300); await shot('card2');
    await p.evaluate(() => { G.ui.close(); const b = G.S.battles.slice(-1)[0]; G.ui.town(b.b, 'others'); }); await p.waitForTimeout(700); await p.evaluate(() => { const h = [...document.querySelectorAll('h3')].find(q => q.textContent === 'War and peace'); if (h) h.scrollIntoView({ block: 'start' }); }); await p.waitForTimeout(300); await shot('town');
  }
  if (only.includes('notice')) { await open('wait', 1); await p.evaluate(() => { G.ui.close(); const t = G.S.trips.find(q => q.why === 'war' && q.word.k === 'war'), m = G.S.trips.find(q => q.word && q.word.k === 'meet'); for (let i = 0; i < 4000 && G.P.dist(t.x, t.y, m.x, m.y) > 14; i++) G.tick(); G.game.setSpeed(3); }); const seen = await p.waitForFunction(() => document.querySelector('.note-go'), null, { timeout: 45000 }).then(() => true, () => false); await p.waitForTimeout(400); await shot('notice'); assert(seen, 'no notice with a button'); const was = await p.evaluate(() => G.view.where()); await p.evaluate(() => document.querySelector('.note-go').click()); await p.waitForTimeout(2600); const now = await p.evaluate(() => G.view.where()); console.log('went from', was, 'to', now); await shot('notice-went'); }
  if (only.includes('close')) for (const what of ['words', 'blows', 'over']) {
    await open(what, what === 'over' ? 0 : 1); const w = await where(); await p.evaluate(() => { const b = G.S.battles.slice(-1)[0], q = G.battleAt(b); if (G.focusTown) G.focusTown(b.b); G.view.flyTo(q.x, q.y); }); await p.waitForTimeout(what === 'blows' ? 5200 : 4200); await shot('close-' + what);
  }
  console.log([...errors].join('\n') || 'no errors'); await b.close(); if (errors.size) process.exitCode = 1;
})().catch(e => { console.error(e); process.exit(1); });
