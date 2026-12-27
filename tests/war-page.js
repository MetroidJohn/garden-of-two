/* Opens a world kept in the middle of a fight in the real page and photographs it: the fight, the notices, the town card, the map.   node tests/war-page.js save.txt out-prefix [w= h=] */
'use strict';
const { chromium } = require('playwright'), path = require('path'), fs = require('fs');
const [save, prefix, ...rest] = process.argv.slice(2), o = { w: 1280, h: 800 }; rest.forEach(a => { const [k, v] = a.split('='); o[k] = +v; });
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: o.w, height: o.h } }), errors = new Set();
  p.on('pageerror', e => errors.add(e.message + ' ' + (e.stack || '').split('\n')[1])); p.on('console', m => { if (m.type() === 'error' && !/ERR_FILE|Failed to load/.test(m.text())) errors.add(m.text()); });
  await p.goto('file://' + path.join(__dirname, '..', 'index.html')); await p.waitForTimeout(500);
  await p.evaluate(s => { G.newWorld({ seed: 1 }); G.unpack(JSON.parse(s)); const copy = G.game.exportText(); G.game.importText(copy); G.game.setSpeed(1); }, fs.readFileSync(save, 'utf8'));
  const info = await p.evaluate(() => { const t = G.S.trips.find(q => q.why === 'war' && q.fight); if (!t) return 'no fight'; const o = G.P.originOf(t.to); G.focusTown(t.to); const all = t.fight.a.concat(t.fight.d).map(id => G.byId(G.S.people, id)).filter(q => q && t.fight.hp[q.id] > 0); const x = all.reduce((n, q) => n + q.x, 0) / all.length, y = all.reduce((n, q) => n + q.y, 0) / all.length; G.view.goTo(x, y, { zoom: 3 }); return { stamp: G.stamp(), over: t.fight.over, a: t.fight.a.length, d: t.fight.d.length, hp: Object.values(t.fight.hp), arms: Object.values(t.fight.arms).map(w => w.w + (w.s ? '+s' : '') + (w.h ? '+h' : '')), dist: all.map(q => q.act && q.act.type) }; });
  console.log(JSON.stringify(info));
  for (let i = 0; i < 4; i++) { await p.waitForTimeout(i ? 2200 : 900); await p.evaluate(() => { const t = G.S.trips.find(q => q.why === 'war' && q.fight); if (!t) return; const all = t.fight.a.concat(t.fight.d).map(id => G.byId(G.S.people, id)).filter(q => q && t.fight.hp[q.id] > 0 && !q.at); if (!all.length) return; const m = all.sort((a, c) => a.x - c.x)[all.length >> 1]; G.view.goTo(m.x, m.y, { zoom: 3 }); }); await p.waitForTimeout(250); await p.screenshot({ path: `${prefix}-fight${i}.png` }); }
  await p.evaluate(() => { const t = G.S.trips.find(q => q.why === 'war'), tie = G.warsNow()[0]; G.ui.town ? G.ui.town(t ? t.to : tie.a, 'others') : 0; }); await p.waitForTimeout(400); await p.evaluate(() => { const h = [...document.querySelectorAll('h3')].find(q => q.textContent === 'War and peace'); if (h) h.scrollIntoView({ block: 'start' }); }); await p.waitForTimeout(200); await p.screenshot({ path: prefix + '-card.png' });
  await p.evaluate(() => { G.ui.close(); for (let i = 0; i < 9; i++) G.view.zoomBy(-1); }); await p.waitForTimeout(1500); await p.evaluate(() => { for (let i = 0; i < 3; i++) G.view.zoomBy(-1); }); await p.waitForTimeout(1600); await p.screenshot({ path: prefix + '-map.png' }); await p.evaluate(() => { const t = G.town(G.focus), o = G.P.originOf(t.id); G.view.flyTo(o.x + t.camp.x, o.y + t.camp.y); }); await p.waitForTimeout(3500);
  await p.evaluate(() => { G.ui.close && G.ui.close(); G.game.setSpeed(10); }); await p.waitForTimeout(9000); await p.screenshot({ path: prefix + '-after.png' });
  console.log(await p.evaluate(() => G.S.log.slice(-8).map(e => e.kind + ': ' + e.text).join('\n')));
  console.log([...errors].join('\n') || 'no errors'); await b.close();
})();
