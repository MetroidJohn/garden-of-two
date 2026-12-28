/* What one sees of jobs and deals: a street with signs over the doors, the card of somebody who is good at something, and who does what in a town.
   node tests/trades-shots.js save.txt outdir [zoom=3] */
'use strict';
const { chromium } = require('playwright'), path = require('path'), fs = require('fs'), [save, out] = process.argv.slice(2), zoom = +((process.argv[4] || '').split('=')[1] || 3);
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1280, height: 800 } }), errors = new Set();
  p.on('pageerror', e => errors.add(e.message + ' ' + (e.stack || '').split('\n').slice(1, 3).join(' '))); p.on('console', m => { if (/error|warn/.test(m.type()) && !/ERR_FILE|Failed to load/.test(m.text())) errors.add(m.text()); });
  await p.goto('file://' + path.join(__dirname, '..', 'index.html')); await p.waitForTimeout(500);
  await p.evaluate(s => { let o = JSON.parse(s); G.game.importText(typeof o === 'string' ? o : s); G.game.setSpeed(0); }, fs.readFileSync(save, 'utf8')); await p.waitForTimeout(1500);
  /* a morning, with everybody up */
  await p.evaluate(() => { const D = G.C.DAY; let n = 0; while ((G.S.tick % D < 120 || G.S.tick % D > 150) && n++ < D * 1.2) G.tick(); }); await p.waitForTimeout(700);
  const at = await p.evaluate(() => { const l = G.S.builds.filter(b => b.town === G.focus && G.item(b.k) && G.item(b.k).beds && G.S.people.some(q => q.home === b.id && q.job && q.job.level > 1)); const c = l.sort((a, b) => G.dist(a.x, a.y, G.S.map.camp.x, G.S.map.camp.y) - G.dist(b.x, b.y, G.S.map.camp.x, G.S.map.camp.y))[0]; return c ? { x: c.x + c.w / 2, y: c.y + c.h, n: l.length } : null; });
  console.log('houses with a sign:', at && at.n); if (at) { await p.evaluate(q => { G.view.goTo(q.x, q.y, { zoom: 3 }); }, at); await p.waitForTimeout(1500); }
  await p.screenshot({ path: path.join(out, 'street.png') });
  const who = await p.evaluate(() => { const l = G.S.people.filter(q => q.town === G.focus && q.job && q.job.level > 1).map(q => ({ id: q.id, n: G._.dealsOf(q).filter(d => /agreed|made/.test(d.state)).length * 3 + q.job.level })).sort((a, b) => b.n - a.n); return l[0].id; });
  /* two people who are trying to agree on something */
  const deal = await p.evaluate(() => { const D = G.C.DAY; for (let n = 0; n < D * 9; n++) { G.tick(); const t = G.S.tick % D; if (t < 60 || t > 300) continue; const a = G.S.people.find(q => q.town === G.focus && q.act && q.act.part === 'ask' && q.say && q.say.text && q.act.talk && q.act.n > 26 && q.act.n % 25 > 3 && q.act.n % 25 < 9); if (a) { G.game.setSpeed(0); return { x: a.x, y: a.y, who: a.name, lines: a.act.talk.lines, topic: a.act.talk.topic }; } } return null; });
  console.log(JSON.stringify(deal)); if (deal) { await p.evaluate(q => { G.ui.close && G.ui.close(); G.view.goTo(q.x, q.y, { zoom: 4 }); }, deal); await p.waitForTimeout(1600); await p.screenshot({ path: path.join(out, 'bargain.png') }); }
  /* and a while of ordinary life, to see whether anything breaks */
  await p.evaluate(() => { G.game.setSpeed(30); }); await p.waitForTimeout(9000); await p.evaluate(() => G.game.setSpeed(0));
  await p.setViewportSize({ width: 1280, height: 1500 }); await p.evaluate(id => G.ui.person(id), who); await p.waitForTimeout(1200); await p.screenshot({ path: path.join(out, 'card.png'), clip: { x: 860, y: 100, width: 420, height: 1400 } });
  await p.evaluate(() => G.ui.town(G.focus, 'work')); await p.waitForTimeout(900); await p.screenshot({ path: path.join(out, 'town.png'), clip: { x: 860, y: 100, width: 420, height: 1400 } });
  await p.evaluate(() => { const s = document.querySelector('.scroll.card.town'); s.scrollTop += s.clientHeight * 0.85; }); await p.waitForTimeout(500); await p.screenshot({ path: path.join(out, 'town2.png'), clip: { x: 860, y: 100, width: 420, height: 1400 } });
  console.log([...errors].join('\n') || 'no errors'); await b.close();
})();
