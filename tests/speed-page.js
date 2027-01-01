/* Do the speeds keep what they promise? Days of the calendar per second, promised and real, and whether a journey takes as long as it says.   node tests/speed-page.js [save.txt] [years=4] */
'use strict';
const { chromium } = require('playwright'), path = require('path'), fs = require('fs'), a = process.argv.slice(2), save = a.filter(x => /txt$/.test(x))[0], years = +((a.filter(x => /^years=/.test(x))[0] || '=4').split('=')[1]);
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1000, height: 640 } }), errors = new Set(); p.on('pageerror', e => errors.add(e.message));
  await p.goto('file://' + path.join(__dirname, '..', 'index.html')); await p.waitForTimeout(400);
  if (save) await p.evaluate(s => { let o = JSON.parse(s); G.game.importText(typeof o === 'string' ? o : s); }, fs.readFileSync(save, 'utf8')); else await p.evaluate(() => G.game.start({ her: 'Wren', him: 'Ash' })); await p.waitForTimeout(600);
  const at = () => p.evaluate(() => [performance.now(), G.calShown(), G.S.tick]);
  for (const [n, flow, name, promise] of [[1, 1, '1x', 10 / 480], [10, 1, '10x', 100 / 480], [30, 1, '30x', 300 / 480], [30, 7, 'Weeks', 7 * 300 / 480 / 8]]) {
    await p.evaluate(([n, f]) => G.game.setSpeed(n, f), [n, flow]); await p.waitForTimeout(1200); const x = await at(); let jumps = 0, last = null; const words = []; for (let i = 0; i < 24; i++) { await p.waitForTimeout(250); words.push(await p.evaluate(() => document.querySelector('.clock') ? document.querySelector('.clock').innerText.split('\n')[0] : '')); } const y = await at(), real = (y[1] - x[1]) / ((y[0] - x[0]) / 1000);
    console.log(`${name.padEnd(6)} promised ${promise.toFixed(3)} days a second, real ${real.toFixed(3)} (${Math.round(real / promise * 100)}%), ${((y[2] - x[2]) / ((y[0] - x[0]) / 1000)).toFixed(0)} ticks a second. A year takes ${(365 / real / 60).toFixed(1)} min. Says: ${await p.evaluate(() => (document.querySelector('.pace-say') || {}).innerText || '-')}. Dates seen: ${[...new Set(words)].slice(-5).map(s => s.replace('Year ', 'y').replace(', Day ', 'd')).join(' ')}`);
  }
  const to = await p.evaluate(y => G.date().year + y, years), guess = await p.evaluate(y => G.game.guess(y, false), to), t0 = Date.now(); await p.evaluate(y => G.game.travel(y, false), to); const seen = []; let mid = null;
  while (await p.evaluate(() => !!G.game.trip) && Date.now() - t0 < 50000) { await p.waitForTimeout(300); seen.push(await p.evaluate(() => document.querySelector('.clock').innerText.split('\n')[0])); if (!mid && Date.now() - t0 > 3000) mid = [Date.now(), await p.evaluate(() => G.game.trip ? G.game.guess(G.game.trip.to, false) : 0)]; }
  const took = (Date.now() - t0) / 1000; console.log(`journey of ${years} years: said ${guess.toFixed(0)} s, took ${took.toFixed(0)} s${mid ? `, after 3 s it said ${mid[1].toFixed(0)} s more, and it was ${((Date.now() - mid[0]) / 1000).toFixed(0)}` : ''}. Dates on the way: ${seen.slice(8, 16).map(s => s.replace('Year ', 'y').replace(', Day ', 'd')).join(' ')}`);
  console.log([...errors].join('\n') || 'no errors'); await b.close();
})().catch(e => { console.error(e.message); process.exit(1); });
