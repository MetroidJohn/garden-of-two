/* Puts the panels in every state and photographs them.
   node tests/ui-shots.js <folder> [name=part of a name] [size=wide|mid|phone|big]     (folder: the scratchpad, never the project) */
'use strict';
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const out = process.argv[2], opt = Object.fromEntries(process.argv.slice(3).map(a => a.split('=')));
if (!out) { console.log('Say where the pictures should go.'); process.exit(1); }
fs.mkdirSync(out, { recursive: true });
const SIZE = { wide: [1280, 800], mid: [720, 900], phone: [390, 800], big: [1920, 1080] };
const words = {}, dir = path.join(__dirname, '../research');
for (const f of fs.readdirSync(dir)) if (/\.json$/.test(f)) try { Object.assign(words, JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'))); } catch (e) { console.log('skipped ' + f + ': ' + e.message); }

const who = n => `G.S.people.find(p => p.name === '${n}').id`;
/* name, address, what to do once it stands, which sizes */
const SHOTS = [
  ['title-new', 'state=title&save=no', '', 'wide mid phone big'],
  ['title-saved', 'state=title&save=yes&install=available', '', 'wide mid phone'],
  ['title-looking', 'state=title&save=looking', '', 'wide phone'],
  ['tab-inventions', '', `G.ui.open('inventions')`, 'wide mid phone big'],
  ['tab-inventions-age', '', `G.ui.open('inventions'); [...document.querySelectorAll('.choice')].find(b => b.textContent === 'By age').click()`, 'wide phone'],
  ['tab-people', '', `G.ui.open('people')`, 'wide mid phone'],
  ['tab-people-end', '', `G.ui.open('people'); setTimeout(() => { document.querySelector('.folk').scrollTop = 9999; }, 100)`, 'wide'],
  ['tab-stores', '', `G.ui.open('stores')`, 'wide phone'],
  ['tab-story', '', `G.ui.open('story'); [...document.querySelectorAll('.choice')].find(b => b.textContent === 'Story').click()`, 'wide phone'],
  ['tab-voices', '', `G.ui.open('story'); [...document.querySelectorAll('.choice')].find(b => b.textContent === 'Voices').click()`, 'wide phone'],
  ['tab-thoughts', '', `G.ui.open('story'); [...document.querySelectorAll('.choice')].find(b => b.textContent === 'Thoughts').click()`, 'wide phone'],
  ['item', '', `G.ui.item('basket')`, 'wide mid phone big'],
  ['item-end', '', `G.ui.item('basket'); setTimeout(() => { document.querySelector('.card').scrollTop = 9999; }, 100)`, 'wide phone'],
  ['item-stew', '', `G.ui.item('stew')`, 'wide'],
  ['item-claude', '', `G.ui.item('c_wind_chime')`, 'wide'],
  ['item-theirs', '', `G.ui.item('o_reed_hat')`, 'wide'],
  ['item-raw', '', `G.ui.item('reed')`, 'wide phone'],
  ['item-long', 'world=late', `G.ui.item('steam_engine')`, 'wide phone'],
  ['person', '', `G.ui.person(${who('Mina')})`, 'wide mid phone big'],
  ['person-2', '', `G.ui.person(${who('Mina')}); setTimeout(() => { document.querySelector('.card').scrollTop = 620; }, 100)`, 'wide phone'],
  ['person-3', '', `G.ui.person(${who('Mina')}); setTimeout(() => { document.querySelector('.card').scrollTop = 1240; }, 100)`, 'wide phone'],
  ['person-end', '', `G.ui.person(${who('Mina')}); setTimeout(() => { document.querySelector('.card').scrollTop = 9999; }, 100)`, 'wide phone'],
  ['person-stuck', '', `G.emit('pick', { type: 'person', id: ${who('Ivo')} })`, 'wide'],
  ['person-dream', '', `G.ui.person(${who('Orin')})`, 'wide'],
  ['person-gone', '', `G.ui.person(G.S.gone[0].id)`, 'wide'],
  ['faith', '', `G.ui.faith(G.S.faiths[0].id)`, 'wide'],
  ['place', '', `G.ui.place(G.S.builds.find(b => b.k === 'hut').id)`, 'wide phone'],
  ['place-site', '', `G.ui.place(G.S.builds.find(b => b.k === 'site').id)`, 'wide'],
  ['nature', '', `G.emit('pick', { type: 'node', id: G.S.nodes.find(n => n.k === 'oak').id })`, 'wide'],
  ['animal', '', `G.emit('pick', { type: 'animal', id: G.S.animals[0].id })`, 'wide'],
  ['moment', '', `G.S.known.granary = { tick: G.S.tick, by: ${who('Mina')}, byName: 'Mina', n: 1 }; G.emit('new', { id: 'granary', by: ${who('Mina')}, tick: G.S.tick })`, 'wide mid phone big'],
  ['moment-theirs', '', `G.emit('new', { id: 'o_reed_hat' })`, 'wide'],
  ['moment-quick', '', `G.game.setSpeed(30); G.emit('new', { id: 'pot' })`, 'wide phone'],
  ['notices', '', `G.log('birth', 'Noor was born to Mina and Tomas on the first warm day.', { who: [${who('Bea')}] }); G.log('arrive', 'A stranger named Zola came over the hills, and somebody made room at supper.', { who: [${who('Zola')}] }); G.log('era', 'The Age of Clay begins.', {})`, 'wide phone'],
  ['menu', '', `G.ui.menu()`, 'wide mid phone'],
  ['ask', '', `G.ui.menu(); [...document.querySelectorAll('.menu .plain')].find(b => /new world/.test(b.textContent)).click()`, 'wide phone'],
  ['elsewhere', '', `G.game.state = 'elsewhere'; G.emit('game')`, 'wide phone'],
  ['closed', '', `G.ui.close()`, 'wide phone'],
  ['paused', '', `G.ui.close(); G.game.setSpeed(0)`, 'wide'],
  ['start', 'world=start', '', 'wide phone'],
  ['late-inventions', 'world=late', `G.ui.open('inventions')`, 'wide phone big'],
  ['late-people', 'world=late', `G.ui.open('people')`, 'wide'],
  ['late-stores', 'world=late', `G.ui.open('stores')`, 'wide big']
];

(async () => {
  const browser = await chromium.launch({ ignoreDefaultArgs: ['--hide-scrollbars'] }), said = new Set();
  let n = 0;
  for (const [name, query, act, sizes] of SHOTS) {
    if (opt.name && name.indexOf(opt.name) < 0) continue;
    for (const s of sizes.split(' ')) {
      if (opt.size && opt.size !== s) continue;
      const page = await browser.newPage({ viewport: { width: SIZE[s][0], height: SIZE[s][1] }, deviceScaleFactor: Number(opt.dpr || 1), hasTouch: s === 'phone', isMobile: s === 'phone' });
      const tell = t => { if (!/ERR_FILE_NOT_FOUND|Failed to load resource/.test(t)) said.add(name + ': ' + t); };
      page.on('pageerror', e => tell(e.stack || e.message)); page.on('console', m => { if (m.type() === 'error') tell(m.text()); });
      await page.addInitScript(w => { window.researchWords = w; }, words);
      await page.goto('file://' + path.join(__dirname, 'ui-page.html') + '?' + query);
      await page.evaluate(() => window.staged);
      await page.waitForTimeout(250);
      if (act) await page.evaluate(act).catch(e => tell('could not act: ' + e.message.split('\n')[0]));
      await page.waitForTimeout(Number(opt.wait || 900));
      await page.screenshot({ path: path.join(out, name + '-' + s + '.png') });
      n++;
      await page.close();
    }
  }
  await browser.close();
  console.log(n + ' pictures in ' + out);
  said.forEach(t => console.log(t));
})();
