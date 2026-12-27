/* Whose land is whose, in pictures: js/77-lands-view.js.   node tests/lands-shots.js save.txt out-dir [far=1.4] [season=110]
   A world with several towns and countries is opened, every town reaches `far` times as far, so that they meet, and two countries that touch are at war: the map, the globe, the war from close by, the border on the grass, the card. */
'use strict';
const { chromium } = require('playwright'), path = require('path'), fs = require('fs'), [save, dir, ...rest] = process.argv.slice(2), o = { far: 1.4, season: 110 }; rest.forEach(a => { const [k, v] = a.split('='); o[k] = +v; });
/* In the page: noon in summer, a wider reach, a war where two countries touch, and a coalition between the largest one and somebody else. */
function stage(o) {
  const S = G.S, L = G.lands; S.tick += 150; S.cal[S.cal.length - 1][1] += o.season; S.towns.forEach(t => { L.reach(t); t.claim[1] = Math.round(t.claim[1] * o.far); }); L.daily(); let q = L.now(), pair = null, edge = [];
  q.grids().forEach(g => g.own.forEach((v, i) => { const w = g.own[i + g.w]; if (!v || !w || g.sea[i]) return; const a = q.towns[v - 1], b = q.towns[w - 1]; if (a.land === b.land || (pair && pair[0] + '|' + pair[1] !== a.id + '|' + b.id)) return; pair = pair || [a.id, b.id]; edge.push([g.x0 + (i % g.w) * 8 + 4, g.y0 + (i / g.w | 0) * 8 + 8]); }));
  if (!pair) return null; const [a, b] = pair, tie = S.ties[Math.min(a, b) + '|' + Math.max(a, b)], zero = { [a]: 0, [b]: 0 }; tie.war = { id: 1, name: 'the Quarrel over the Valley', by: a, since: S.tick - 480 * 5, next: S.tick + 1e6, turn: a, fights: [], tired: { ...zero }, lost: { ...zero }, hurt: { ...zero } };
  const big = S.realms.find(r => r.ended === undefined && r.towns.length > 1), other = S.towns.find(t => !t.realm); if (big && other && !S.blocs.some(b => b.ended === undefined)) S.blocs.push({ id: S.next++, name: 'the Round Table of the Copper', towns: big.towns.concat(other.id), who: [big.seat, other.id], since: S.tick - 480, against: null, story: [], why: { k: 'fear', words: 'it is quieter that way' } });
  L.daily(); L.now(); return { at: edge[edge.length >> 1], realm: big && big.id };
}
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1280, height: 800 } }), errors = new Set(), shot = async n => { await p.screenshot({ path: path.join(dir, n + '.png') }); console.log(path.join(dir, n + '.png')); }, wait = ms => p.waitForTimeout(ms);
  p.on('pageerror', e => errors.add(e.message + ' ' + (e.stack || '').split('\n').slice(1, 3).join(' '))); p.on('console', m => { if (/error|warn/.test(m.type()) && !/ERR_FILE|Failed to load/.test(m.text())) errors.add(m.text()); });
  await p.goto('file://' + path.join(__dirname, '..', 'index.html')); await wait(500); fs.mkdirSync(dir, { recursive: true });
  await p.evaluate(s => { let o = JSON.parse(s); G.game.importText(typeof o === 'string' ? o : s); G.game.setSpeed(0); }, fs.readFileSync(save, 'utf8')); await wait(1000); const q = await p.evaluate(stage, o); if (!q) { console.log('No two countries touch: try a larger far='); await b.close(); return; }
  await p.locator('.side .close, .panel button[aria-label^=Close]').first().click({ timeout: 1500 }).catch(() => {}); await wait(400);
  await p.evaluate(at => G.view.flyTo(G.P.wrap(at[0]), at[1]), q.at); await wait(4200); await p.evaluate(() => { G.view.cam.y -= 2; }); await wait(1000); await shot('border');
  await p.evaluate(id => G.lands.visit(G.lands.map.lands.find(l => l.realm && l.realm.id === id)), q.realm); await p.mouse.move(20, 780); await wait(5200); await shot('map');
  await p.evaluate(at => { G.far.aim(G.P.wrap(at[0] + 90), at[1] + 60, 1, 600); }, q.at); await wait(4200); const box = await p.evaluate(at => [640 + G.P.dx(G.P.wrap(G.far.eye.x), at[0]) + 40, 400 + at[1] - G.far.eye.y + 60], q.at); await p.mouse.move(box[0], box[1]); await wait(300); await shot('war');
  await p.mouse.click(box[0], box[1]); await wait(1800); await shot('card'); await p.evaluate(() => { G.far.zoomBy(-1); }); await wait(1300); await p.evaluate(() => { G.far.zoomBy(-1); }); await wait(1300); await p.evaluate(() => { G.far.zoomBy(-1); }); await wait(3200); await p.mouse.move(20, 780); await shot('globe');
  console.log([...errors].join('\n') || 'no errors'); await b.close();
})();
