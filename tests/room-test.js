/* The big object G is looked at millions of times in a second. The engine keeps it as something with fixed places as long as not too many names hang on it (a little over a thousand). Above that it becomes a list to search in,
   and every moment of the game costs an eighth more. What only one file and the tests need belongs on G._ instead.
   node tests/room-test.js */
const { chromium } = require('playwright'), path = require('path'); const MOST = 1000;
(async () => {
  const b = await chromium.launch({ args: ['--js-flags=--allow-natives-syntax'] }), p = await b.newPage(); await p.goto('file://' + path.resolve(__dirname, '..', 'index.html')); await p.waitForFunction(() => window.G && G.S && G.game, null, { timeout: 20000 }); await p.waitForTimeout(400);
  const r = await p.evaluate(() => [Object.keys(G).length, new Function('o', 'return %HasFastProperties(o)')(G), Object.keys(G._).length]); await b.close();
  console.log(r[0] + ' names on G' + (r[1] ? ', with fixed places' : ', and it has become a list to search in') + '; ' + r[2] + ' on G._. There is room for ' + (MOST - r[0]) + ' more.');
  if (!r[1] || r[0] > MOST) { console.log('Too many. python3 tools/room.py moves those that only one file uses.'); process.exit(1); }
})();
