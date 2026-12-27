/* The card of a woman who is expecting a child says so at the top, and when.   node tests/child-page.js save.txt out.png */
'use strict';
const { chromium } = require('playwright'), path = require('path'), fs = require('fs'), assert = require('assert'), [save, out] = process.argv.slice(2);
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1180, height: 700 } }), errors = new Set(); p.on('pageerror', e => errors.add(e.message));
  await p.goto('file://' + path.join(__dirname, '..', 'index.html')); await p.waitForTimeout(400); await p.evaluate(s => { let o = JSON.parse(s); G.game.importText(typeof o === 'string' ? o : s); G.game.setSpeed(0); }, fs.readFileSync(save, 'utf8')); await p.waitForTimeout(500);
  const id = await p.evaluate(() => { const w = G.S.people.filter(q => q.sex === 'f' && G.age(q) > 16 && !q.at && q.town === G.focus).sort((a, b) => G.age(a) - G.age(b))[0]; w.mate = w.mate || G.S.people.find(q => q.sex === 'm' && G.age(q) > 18).id; w.preg = null; return w.id; });
  await p.locator('[role=tab]', { hasText: 'People' }).first().click(); await p.waitForTimeout(300); await p.locator('[data-row="' + id + '"]').first().click(); await p.waitForTimeout(700);
  const line = p.locator('.child-line').first(); assert(!(await line.isVisible()), 'nothing is said while there is nothing to say'); const said = [];
  for (const days of [230, 100, 40, 9, 1]) { await p.evaluate(([i, d]) => { const w = G.person(i); w.preg = { due: G.cal() + d * G.C.DAY, dad: w.mate }; }, [id, days]); await p.waitForTimeout(900); assert(await line.isVisible()); said.push(await line.innerText()); if (days === 100 && out) await p.screenshot({ path: out }); }
  console.log(said.join(' | ')); assert(/8 months/.test(said[0]) && /3 months/.test(said[1]) && /6 weeks/.test(said[2]) && /9 days/.test(said[3]) && /any moment/.test(said[4]), 'the time is right');
  await p.evaluate(i => { G.person(i).preg = null; }, id); await p.waitForTimeout(900); assert(!(await line.isVisible())); console.log([...errors].join('\n') || 'no errors'); await b.close(); if (errors.size) process.exit(1);
})().catch(e => { console.error(e.message); process.exit(1); });
