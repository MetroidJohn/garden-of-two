/* Several moments of the same scene, cropped, to judge motion: node tests/view-film.js <out folder> <name> "<page options>" <frames> <ms between> [x,y,w,h in CSS pixels] [width,height] [js to run first]
   Writes <folder>/film-<name>-0.png and so on. */
'use strict';
const path = require('path'), { chromium } = require('playwright');
(async () => {
  const [out, name, q, n, gap, crop, size, first] = process.argv.slice(2);
  const [w, h] = (size || '1280,800').split(',').map(Number), b = await chromium.launch(), p = await b.newPage({ viewport: { width: w, height: h } });
  p.on('pageerror', e => console.log(e.message, (e.stack || '').split('\n').slice(1, 3).join(' ')));
  p.on('console', m => { if (/warn/.test(m.type())) console.log(m.text()); });
  await p.goto('file://' + path.join(__dirname, 'view-page.html') + '?' + q); await p.waitForFunction('window.ready === true', null, { timeout: 15000 });
  if (first) console.log(JSON.stringify(await p.evaluate(first)));
  const c = crop ? crop.split(',').map(Number) : [0, 0, w, h];
  for (let i = 0; i < +n; i++) { await p.screenshot({ path: path.join(out, `film-${name}-${i}.png`), clip: { x: c[0], y: c[1], width: c[2], height: c[3] } }); await p.waitForTimeout(+gap); }
  console.log(JSON.stringify(await p.evaluate(() => G.view.stats))); await b.close();
})();
