/* What somebody lives for, on the card of a person, and what somebody wanted, on the card of one who has died.   node tests/goals-card.js save.txt out.png */
'use strict';
const { chromium } = require('playwright'), path = require('path'), fs = require('fs'), [save, out] = process.argv.slice(2);
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1280, height: 800 } }), errors = new Set(), shots = [];
  p.on('pageerror', e => errors.add(e.message + ' ' + (e.stack || '').split('\n').slice(1, 3).join(' '))); p.on('console', m => { if (/error|warn/.test(m.type()) && !/ERR_FILE|Failed to load/.test(m.text())) errors.add(m.text()); });
  await p.goto('file://' + path.join(__dirname, '..', 'index.html')); await p.waitForTimeout(700);
  await p.evaluate(s => { let o = JSON.parse(s); G.game.importText(typeof o === 'string' ? o : s); G.game.setSpeed(0); }, fs.readFileSync(save, 'utf8')); await p.waitForTimeout(1500);
  const clip = { x: 870, y: 60, width: 410, height: 740 }, take = async () => { await p.waitForTimeout(500); shots.push((await p.screenshot({ clip })).toString('base64')); };
  /* through the list of people, as a player would: somebody with a long story, somebody who has just got there, and one who is remembered */
  const who = await p.evaluate(() => { if (!G.S.goals) G.goalsDaily(); const l = G.S.people.filter(q => q.goal && !q.at), long = l.slice().sort((a, b) => (b.goals || []).length - (a.goals || []).length)[0], done = l.filter(q => q.goal.done !== undefined && q !== long)[0], open = l.filter(q => q.goal.done === undefined && q.goal.why && q !== long && q !== done).sort((a, b) => b.goal.n - a.goal.n)[0], late = G.S.gone.filter(q => (q.goals || []).length).slice(-1)[0]; return [long, open, done, late].filter(Boolean).map(q => q.name); });
  for (const name of who) {
    const back = p.getByRole('button', { name: /Back to people/ }); if (await back.count()) await back.first().click(); else await p.keyboard.press('p'); await p.waitForTimeout(500);
    const hit = p.locator('.scroll.folk button', { hasText: name }).last(); if (!(await hit.count())) { errors.add('nobody called ' + name + ' in the list'); continue; }
    await hit.scrollIntoViewIfNeeded(); await hit.click(); await p.waitForTimeout(500);
    await p.evaluate(() => { const h = [...document.querySelectorAll('.person-card h3')].find(q => /^Lives for|wanted$/.test(q.textContent)); if (h) h.scrollIntoView({ block: 'start' }); }); await take();
    console.log(name + ': ' + await p.evaluate(() => { const h = [...document.querySelectorAll('.person-card h3')].find(q => /^Lives for|wanted$/.test(q.textContent)); return h && !h.parentNode.hidden ? [...h.parentNode.children].filter(q => !q.hidden && q.textContent).map(q => q.textContent).join(' | ') : 'nothing on the card'; }));
  }
  /* a note from the player, dreamed and lived with, in the page itself */
  console.log(await p.evaluate(() => { const q = G.S.people.filter(o => !o.at && !o.guest && G.age(o) > 20 && G.age(o) < 40)[0], was = q.goal.words; for (let i = 0; i < 6 && !(q.dream && q.dream.aim); i++) { G.sendDream(q, ['you should see the stars', 'learn to play the flute', 'plant a hundred trees'][i % 3]); for (let t = 0; t < 1500 && q.dream.state !== 'dreamt'; t++) G.tick(); } for (let t = 0; t < 2500; t++) G.tick(); return `${q.name} wanted ${was}, dreamed "${q.dream.text}" of ${q.dream.saw}, and wants ${(q.goal || {}).words} now. ${(q.goal || {}).why}`; }));
  await p.setViewportSize({ width: 1660, height: 750 }); await p.setContent('<body style="margin:0;background:#777;display:flex;gap:8px">' + shots.map(s => '<img src="data:image/png;base64,' + s + '">').join('') + '</body>'); await p.waitForTimeout(200); await p.screenshot({ path: out });
  console.log([...errors].join('\n') || 'no errors'); await b.close(); process.exitCode = errors.size ? 1 : 0;
})();
