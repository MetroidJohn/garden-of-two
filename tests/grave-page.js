/* Click on somebody who has died, and the view goes to where it happened.   node tests/grave-page.js save.txt out.png */
'use strict';
const { chromium } = require('playwright'), path = require('path'), fs = require('fs'), assert = require('assert'), [save, out] = process.argv.slice(2);
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1180, height: 700 } }), errors = new Set(), shots = [];
  p.on('pageerror', e => errors.add(e.message + ' ' + (e.stack || '').split('\n').slice(1, 3).join(' '))); p.on('console', m => { if (/error|warn/.test(m.type()) && !/ERR_FILE|Failed to load/.test(m.text())) errors.add(m.text()); });
  await p.goto('file://' + path.join(__dirname, '..', 'index.html')); await p.waitForTimeout(400);
  await p.evaluate(s => { let o = JSON.parse(s); G.game.importText(typeof o === 'string' ? o : s); G.game.setSpeed(0); }, fs.readFileSync(save, 'utf8')); await p.waitForTimeout(700);
  /* one from before this was written down, one who dies in another town, one who dies on the road */
  const l = await p.evaluate(() => { const S = G.S, old = S.gone[0].id, far = S.people.find(q => q.town !== G.focus && !q.at && !q.guest && G.age(q) > 40 && !q.preg), r = [['before', old]]; if (far) { const at = G._.placeOf(far); G.die(far, 'old age'); if (G.person(far.id).died !== undefined) r.push(['other town', far.id, at]); } const t = (S.trips || []).find(q => q.st === 'out' && q.crew.length > 1), w = t && G.byId(S.people, t.crew[1]); if (w) { const at = G._.placeOf(w); G.die(w, 'a fever'); if (G.person(w.id).died !== undefined) r.push(['road', w.id, at]); } return r; });
  for (const [what, id, at] of l) {
    await p.locator('[role=tab]', { hasText: 'People' }).first().click(); await p.waitForTimeout(150);
    const late = p.locator('.late[data-row="' + id + '"], [data-row="' + id + '"] .late').first(); if (await late.count()) await late.click(); else await p.evaluate(i => G.ui && G.ui.openPerson ? G.ui.openPerson(i) : null, id);
    const t0 = Date.now(); await p.waitForFunction(() => { const w = G.view.where(), m = G.view.mark; return m && !G.far.on && Math.hypot(w.x - m.x, w.y - m.y) < 3; }, null, { timeout: 8000 }).catch(() => {}); const took = Date.now() - t0; await p.waitForTimeout(700); const now = await p.evaluate(() => ({ w: G.view.where(), m: G.view.mark, far: G.far.on, focus: G.town(G.focus).name })), d = now.m ? Math.hypot(now.w.x - now.m.x, now.w.y - now.m.y) : -1;
    console.log(what + ' (' + (took / 1000).toFixed(1) + ' s): the view is ' + d.toFixed(1) + ' tiles from the pin, "' + (now.m && now.m.text) + '", town in view ' + now.focus + (at ? ', it was at ' + at : '')); assert(now.m && d < 3 && !now.far, 'the view did not go there'); if (at) assert(Math.hypot(now.m.x - at[0], now.m.y - at[1]) < 1.5);
    shots.push((await p.screenshot()).toString('base64'));
  }
  await p.keyboard.press('Escape'); await p.waitForTimeout(200); console.log('after closing: ' + JSON.stringify(await p.evaluate(() => G.view.mark)));
  await p.setViewportSize({ width: 1190, height: 356 * shots.length }); await p.setContent('<body style="margin:0;background:#777">' + shots.map(s => '<img width="590" src="data:image/png;base64,' + s + '">').join(' ') + '</body>'); await p.waitForTimeout(200); await p.screenshot({ path: out });
  console.log([...errors].join('\n') || 'no errors'); await b.close(); if (errors.size) process.exit(1);
})().catch(e => { console.error(e.message); process.exit(1); });
