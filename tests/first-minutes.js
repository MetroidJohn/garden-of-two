/* The first three minutes at normal speed, as a new player sees them.   node tests/first-minutes.js out-prefix */
'use strict';
const { chromium } = require('playwright'), path = require('path'), prefix = process.argv[2];
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1280, height: 800 } }), errors = new Set();
  p.on('pageerror', e => errors.add(e.message + ' ' + (e.stack || '').split('\n')[1])); p.on('console', m => { if (/error|warn/.test(m.type()) && !/ERR_FILE|Failed to load/.test(m.text())) errors.add(m.text()); });
  await p.goto('file://' + path.join(__dirname, '..', 'index.html')); await p.waitForTimeout(1200); await p.screenshot({ path: prefix + '-0.png' });
  await p.getByRole('button', { name: 'Begin' }).click(); await p.waitForTimeout(6000); await p.screenshot({ path: prefix + '-1.png' });
  const log = () => p.evaluate(() => G.stamp() + ' | ' + G.S.log.slice(-4).map(e => e.text).join(' | '));
  console.log('6 s:', await log());
  await p.evaluate(() => G.game.setSpeed(3)); await p.waitForTimeout(9000); await p.screenshot({ path: prefix + '-2.png' }); console.log('about 35 s of normal time:', await log());
  await p.waitForTimeout(20000); await p.screenshot({ path: prefix + '-3.png' }); console.log('about 95 s:', await log());
  await p.waitForTimeout(9000); console.log('about 2 minutes:', await log(), '| known', await p.evaluate(() => Object.keys(G.S.known).join(', ')));
  console.log([...errors].join('\n') || 'no errors'); await b.close();
})();
