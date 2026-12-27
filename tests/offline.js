/* The offline copy by itself: no network at all, begin, live, save, close, open again.   node tests/offline.js */
'use strict';
const { chromium } = require('playwright'), path = require('path'), assert = require('assert');
(async () => {
  const b = await chromium.launch(), ctx = await b.newContext({ viewport: { width: 1280, height: 800 }, offline: true }), errors = [], asked = [];
  async function open() { const p = await ctx.newPage(); p.on('pageerror', e => errors.push(e.message)); p.on('console', m => { if (m.type() === 'error') errors.push(m.text()); }); p.on('request', r => { if (!/^(file|data|blob):/.test(r.url())) asked.push(r.url()); }); await p.goto('file://' + path.join(__dirname, '..', 'offline', 'Garden of Two.html')); await p.waitForTimeout(900); return p; }
  let p = await open();
  await p.getByRole('button', { name: 'Begin' }).click(); await p.evaluate(() => { for (let i = 0; i < 6000; i++) G.tick(); }); 
  const a = await p.evaluate(() => { G.game.setSpeed(0); G.game.save(); return [G.stamp(), G.S.people.length, Object.keys(G.S.known).length]; }); await p.waitForTimeout(400); await p.close();
  p = await open(); await p.getByRole('button', { name: /Continue/ }).first().click(); await p.waitForTimeout(300);
  const c = await p.evaluate(() => [G.stamp(), G.S.people.length, Object.keys(G.S.known).length]); assert.deepStrictEqual(c, a);
  console.log('Begins, saves and continues without any connection:', c.join(', ') + '. Outside requests: ' + asked.length + '. Errors: ' + (errors.join('; ') || 'none')); await b.close(); process.exit(errors.length || asked.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
