/* Pictures of the display, to look at: node tests/view-shots.js <folder> [name,name,...]
   Each entry is a name, a window size and the options of tests/view-page.html. */
'use strict';
const path = require('path'), { chromium } = require('playwright');
const page0 = 'file://' + path.join(__dirname, 'view-page.html');
const SHOTS = {
  day3: [1280, 800, 'day=3&t=120'], day2: [1280, 800, 'day=3&t=120&zoom=2'], day4: [1280, 800, 'day=3&t=140&zoom=4'], day5: [1280, 800, 'day=3&t=140&zoom=5&x=48&y=37'], map: [1600, 1000, 'day=3&t=120&zoom=1&seen=1&late=1'],
  spring: [1280, 800, 'day=0&t=150'], autumn: [1280, 800, 'day=5&t=150'], winter: [1280, 800, 'day=7&t=150&sky=snow'], rain: [1280, 800, 'day=2&t=200&sky=rain'],
  dusk1: [1280, 800, 'day=3&t=312'], dusk2: [1280, 800, 'day=3&t=330'], dusk3: [1280, 800, 'day=3&t=345'], night: [1280, 800, 'day=3&t=410'], night2: [1280, 800, 'day=3&t=410&zoom=2&late=1'], dawn1: [1280, 800, 'day=4&t=6'], dawn2: [1280, 800, 'day=4&t=15'], dawn3: [1280, 800, 'day=4&t=28'],
  woods: [1280, 800, 'day=3&t=120&x=27&y=36'], hills: [1280, 800, 'day=3&t=120&x=48&y=14&seen=1'], lake: [1280, 800, 'day=3&t=120&x=52&y=62&late=1'], late: [1600, 1000, 'day=3&t=160&late=1&zoom=2&seen=1'], phone: [390, 760, 'day=3&t=120'],
  fly: [1280, 800, 'day=3&t=120&fly=1&zoom=2'], crowd: [1600, 1000, 'day=3&t=120&crowd=1&zoom=2&seen=1'], picked: [1280, 800, 'day=3&t=120&pick=person:0']
};
(async () => {
  const out = process.argv[2], want = process.argv[3] ? process.argv[3].split(',') : Object.keys(SHOTS), wait = +process.argv[4] || 1500;
  const b = await chromium.launch(); let bad = 0;
  for (const name of want) {
    const [w, h, q] = SHOTS[name] || [1280, 800, name.replace(/;/g, '&')], p = await b.newPage({ viewport: { width: w, height: h } });
    p.on('pageerror', e => { bad++; console.log(name + ': ' + e.message.split('\n')[0] + ' ' + (e.stack || '').split('\n').slice(1, 3).join(' ')); });
    p.on('console', m => { if (m.type() === 'error' && !/ERR_FILE_NOT_FOUND/.test(m.text())) console.log(name + ': ' + m.text()); });
    await p.goto(page0 + '?' + q); await p.waitForFunction('window.ready === true', null, { timeout: 15000 }).catch(() => console.log(name + ': never became ready'));
    await p.waitForTimeout(wait);
    await p.screenshot({ path: path.join(out, 'view-' + name.replace(/[^\w]+/g, '_') + '.png') });
    console.log(name, JSON.stringify(await p.evaluate(() => { const s = G.view.stats; return { ms: +s.ms.toFixed(2), worst: +s.worst.toFixed(1), drawn: s.drawn, frames: s.frames }; })));
    await p.close();
  }
  await b.close(); process.exit(bad ? 1 : 0);
})();
