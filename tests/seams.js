/* Paints the garden's land and its neighbors and photographs the places where they meet.   node tests/seams.js out.png seed=3 */
'use strict';
const { chromium } = require('playwright'), path = require('path'), [out, ...rest] = process.argv.slice(2), o = { seed: 3, season: 1 }; rest.forEach(a => { const [k, v] = a.split('='); o[k] = +v; });
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1500, height: 1060 } }), errors = [];
  p.on('pageerror', e => errors.push(e.message + (e.stack || '').split('\n')[1])); p.on('console', m => { if (m.type() === 'error' && !/ERR_FILE/.test(m.text())) errors.push(m.text()); });
  await p.goto('file://' + path.join(__dirname, '..', 'index.html')); await p.waitForTimeout(500);
  const t = await p.evaluate(o => {
    G.newWorld({ seed: o.seed * 7919 }); G.P.home(G.S.map, G.S.seed); const P = G.P, times = [];
    document.body.innerHTML = ''; document.body.style.cssText = 'margin:0;background:#fff;overflow:auto;display:flex;flex-wrap:wrap;gap:10px;align-content:flex-start';
    const wild = G._.makeGround();
    /* a window of w x h tiles whose corner is at x, y on the planet, put together from up to four lands */
    function show(x, y, w, h) {
      const cv = document.createElement('canvas'), cx = cv.getContext('2d'); cv.width = w * 16; cv.height = h * 16; cv.style.cssText = 'width:' + w * 16 + 'px'; document.body.appendChild(cv);
      for (let cy = Math.floor(y / 80); cy * 80 < y + h; cy++) for (let cx0 = Math.floor(x / 144); cx0 * 144 < x + w; cx0++) {
        const land = cx0 === 0 && cy === 0 ? G.S.map : P.piece(cx0, cy), sheet = document.createElement('canvas'), a = Math.max(0, x - cx0 * 144), c = Math.max(0, y - cy * 80), d = Math.min(144, x + w - cx0 * 144), e = Math.min(80, y + h - cy * 80), t0 = performance.now();
        sheet.width = 2304; sheet.height = 1280; wild.paint(sheet.getContext('2d'), o.season, a, c, d, e, land); times.push(Math.round(performance.now() - t0));
        cx.drawImage(sheet, a * 16, c * 16, (d - a) * 16, (e - c) * 16, (cx0 * 144 + a - x) * 16, (cy * 80 + c - y) * 16, (d - a) * 16, (e - c) * 16);
      }
    }
    show(122, 20, 45, 32); show(-22, 8, 45, 32); show(20, 64, 45, 32); show(50, -16, 45, 32);
    return times;
  }, o);
  await p.screenshot({ path: out }); console.log('painted in', t.join(', '), 'ms.', errors.join('\n') || 'no errors'); await b.close();
})();
