/* Opens the panels one after the other in the running game and lays the pictures side by side on one sheet.
     node tests/panel-shots.js out.png only=people,person,item [size=1600x900 | 1280x720 | 390x844] [world=w5: a file in tests/worlds, or title] [crop=side | left | top | all | dialog | x,y,w,h | any selector] [cols=3] [zoom=1]
       [scroll=0/600/1200: one picture for every place] [wait=700] [speed=1] [furnish=1: puts in what a world does not have yet, as tests/society-cards.js does] [calm=1: less motion] [dpr=2]
       [slow=10 shots=12 gap=500: the movement of it, ten times slower] [hover=selector] [do=code to run after opening] [pre=code to run before]
   Without only= it lists the names. */
'use strict';
const { chromium } = require('playwright'), path = require('path'), fs = require('fs');
const out = process.argv[2], o = { size: '1600x900', world: 'w5', crop: 'side', root: path.join(__dirname, '..'), wait: 700, dpr: 1, speed: 0, only: '' };
process.argv.slice(3).forEach(a => { const i = a.indexOf('='); o[a.slice(0, i)] = a.slice(i + 1); });
const K = 'G.ui.kit', somebody = `(G.S.people.filter(p => p.town === G.focus && !p.at && !p.guest && G.age(p) > 24 && G.age(p) < 60 && (p.kids || []).length && (p.made || []).length).sort((a, b) => b.made.length - a.made.length)[0] || G.S.people[0])`;
const tab = (id, mode) => `G.ui.open('${id}');` + (mode ? `[...document.querySelectorAll('.side .choice')].find(b => b.textContent === '${mode}').click();` : '');
const town = page => `(() => { const t = G.S.towns.slice().sort((a, b) => ${K}.folkOf(b).length - ${K}.folkOf(a).length)[0]; G.ui.town(t.id, '${page}'); })()`;
const S = {
  nothing: `G.ui.close()`, play: ``,
  inventions: tab('inventions', 'Newest'), ages: tab('inventions', 'By age'), people: tab('people'), town: tab('town'), factions: tab('factions'), stores: tab('stores'), story: tab('story', 'Story'), voices: tab('story', 'Voices'), thoughts: tab('story', 'Thoughts'), places: tab('story', 'Places'),
  person: `G.ui.person(${somebody}.id)`, late: `G.S.gone.length && G.ui.person(G.S.gone.slice().sort((a, b) => (b.made || []).length - (a.made || []).length)[0].id)`, child: `G.ui.person((G.S.people.find(p => p.town === G.focus && G.age(p) < 9) || G.S.people[0]).id)`,
  item: `G.ui.item(['steel', 'basket', 'iron_tools'].find(k => G.S.firsts ? G.S.firsts[k] : G.S.known[k]))`, unmade: `G.ui.item('computer')`, raw: `G.ui.item('reed')`,
  today: town('today'), groups: town('groups'), laws: town('laws'), things: town('things'), others: town('others'), past: town('past'), work: town('work'),
  side: `G.S.sides.length && G.ui.side(G.S.sides[0].id)`, feud: `G.ui.feud(((G.S.feuds || [])[0] || (G.S.feudsOver || [])[0] || {}).id)`, idol: `G.S.idols.length && G.ui.idol(G.S.idols[0].id)`, realm: `(G.S.realms || []).length && G.ui.realm(G.S.realms[0].id)`, bloc: `(G.S.blocs || []).length && G.ui.bloc(G.S.blocs[0].id)`, faith: `G.S.faiths.length && G.ui.faith(G.S.faiths[0].id)`,
  towns: `G.ui.showTowns()`, ruin: `(G.S.ruins || []).length && G.ui.ruin(G.S.ruins[0].id)`, beast: `(G.S.beasts || []).length && G.ui.beast(G.S.beasts.filter(b => b.town)[0].id)`, battle: `(G.S.battles || []).length && G.ui.battle(G.S.battles[0].id)`,
  place: `G.ui.place(G.S.builds.find(b => /house|hut/.test(b.k) && b.town === G.focus).id)`, site: `G.ui.place(G.S.builds.find(b => b.k === 'site').id)`, nature: `G.emit('pick', { type: 'node', id: G.S.nodes.find(n => n.k === 'oak').id })`, animal: `G.S.animals.length && G.emit('pick', { type: 'animal', id: G.S.animals[0].id })`, mine: `(() => { const m = (G.S.mines || [])[0], b = m && G.S.builds.find(b => b.id === m.build); b && G.ui.place(b.id); })()`,
  menu: `G.ui.menu()`, ask: `G.ui.menu(); [...document.querySelectorAll('.menu .plain')].find(b => /new world/.test(b.textContent)).click()`, elsewhere: `G.game.state = 'elsewhere'; G.emit('game')`,
  moment: `G.emit('new', { id: ['steel', 'basket'].find(k => G.S.firsts ? G.S.firsts[k] : G.S.known[k]) })`, momenttheirs: `G.emit('new', { id: Object.keys(G.S.custom).filter(k => (G.S.firsts || G.S.known)[k]).slice(-1)[0] })`, quick: `G.game.setSpeed(30); G.emit('new', { id: 'pot' })`,
  notes: `G.ui.note('Zola and Ben have fallen in love. Nobody is surprised but the two of them.', { who: G.S.people[2].id }); G.ui.note('The Age of Steam begins.', { pic: 'ui_star', gold: true }); G.ui.note('They are fighting at the ford.', { pic: 'ui_war', go: 'Go there', act: () => {} })`,
  journey: `document.querySelector('.year-field').value = String(G.date().year + 20); document.querySelector('.year-field').dispatchEvent(new Event('input'))`,
  paused: `G.game.setSpeed(0)`
};
if (!o.only) { console.log(Object.keys(S).join(' ')); process.exit(0); }
(async () => {
  const [w, h] = o.size.split('x').map(Number), phone = w < 600, b = await chromium.launch({ ignoreDefaultArgs: ['--hide-scrollbars'] }), ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: +o.dpr, hasTouch: phone, isMobile: phone, reducedMotion: o.calm ? 'reduce' : 'no-preference' }), p = await ctx.newPage(), er = new Set(), shots = [];
  p.on('pageerror', e => er.add((e.stack || e.message).split('\n').slice(0, 3).join(' '))); p.on('console', m => { if (/error|warn/.test(m.type()) && !/ERR_FILE|Failed to load/.test(m.text())) er.add(m.text().slice(0, 300)); });
  await p.goto('file://' + path.join(o.root, 'index.html')); await p.waitForFunction(() => window.G && G.game && G.view && G.ui && G.ui.ready); await p.waitForTimeout(500);
  if (o.world !== 'title') await p.evaluate(([s, o]) => {
    let q; try { q = JSON.parse(s); } catch (e) { q = s; } G.game.importText(typeof q === 'string' ? q : s); G.game.setSpeed(0); G.S.flow = 1; G.S.toldYear = 1; let n = 0; while (Math.abs(G.date().t - (+o.tick || 170)) > 2 && n++ < 9000) G.tick(); G.view.zoomBy(9); G.view.zoomBy(-2);
    if (o.clear !== '0') { G.S.towns.forEach(t => { if (t.sky) { t.sky.kind = 'clear'; t.sky.until = G.S.tick + 900; } }); G.S.sky.kind = 'clear'; G.S.sky.until = G.S.tick + 900; }
  }, [fs.readFileSync(path.join(o.root, 'tests/worlds', o.world + '.txt'), 'utf8'), o]);
  await p.waitForTimeout(o.world === 'title' ? 300 : 900); if (+o.speed) await p.evaluate(n => G.game.setSpeed(n), +o.speed);
  if (o.furnish) { const src = fs.readFileSync(path.join(o.root, 'tests/society-cards.js'), 'utf8'), a = src.indexOf('function furnish()'), z = src.indexOf('\n}\n', a) + 2; await p.addScriptTag({ content: src.slice(a, z) }); await p.evaluate(() => { furnish(); G.emit('loaded'); }); await p.waitForTimeout(400); }
  if (o.slow) { const cdp = await ctx.newCDPSession(p); await cdp.send('Animation.enable'); await cdp.send('Animation.setPlaybackRate', { playbackRate: 1 / +o.slow }); await p.evaluate(k => { const f = window.setTimeout; window.setTimeout = (g, ms, ...a) => f(g, (ms || 0) * k, ...a); }, +o.slow); }
  if (o.pre) { await p.evaluate(o.pre); await p.waitForTimeout(300); }
  for (const name of o.only.split(',')) {
    await p.evaluate(() => { document.querySelectorAll('dialog').forEach(d => d.close()); }); if (S[name] === undefined) { console.log('no ' + name); continue; }
    try { await p.evaluate(S[name]); } catch (e) { er.add(name + ': ' + e.message.split('\n')[0]); } await p.waitForTimeout(+o.wait);
    for (const s of String(o.scroll || '0').split('/')) {
      if (+s) { await p.evaluate(s => { const l = [...document.querySelectorAll('dialog .scroll, .side .scroll')].filter(e => e.scrollHeight > e.clientHeight + 20).sort((a, b) => b.clientHeight - a.clientHeight)[0]; if (l) l.scrollTop = s; }, +s); await p.waitForTimeout(250); }
      if (o.do) { await p.evaluate(o.do); await p.waitForTimeout(+o.after || 300); }
      if (o.hover) { await p.hover(o.hover).catch(e => er.add(e.message.split('\n')[0])); await p.waitForTimeout(+o.after || 300); }
      let clip = null; const box = async q => { const r = await p.evaluate(q => { const e = [...document.querySelectorAll(q)].find(e => e.offsetParent !== null || getComputedStyle(e).position === 'fixed' || e.tagName === 'DIALOG'); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.x, y: r.y, width: r.width, height: r.height }; }, q); return r && { x: Math.max(0, r.x - 14), y: Math.max(0, r.y - 14), width: Math.min(w - Math.max(0, r.x - 14), r.width + 28), height: Math.min(h - Math.max(0, r.y - 14), r.height + 28) }; };
      if (o.crop === 'side') clip = await box('.side'); else if (o.crop === 'left') clip = { x: 0, y: 0, width: Math.min(w, 460), height: h }; else if (o.crop === 'top') clip = { x: 0, y: 0, width: w, height: 260 }; else if (/^\d+,/.test(o.crop)) { const c = o.crop.split(',').map(Number); clip = { x: c[0], y: c[1], width: c[2], height: c[3] }; } else if (o.crop !== 'all') clip = await box(o.crop);
      for (let k = 0; k < +(o.shots || 1); k++) { if (k) await p.waitForTimeout(+(o.gap || 200)); shots.push([name, (await p.screenshot(clip ? { clip } : {})).toString('base64'), clip]); }
    }
  }
  if (o.eval) console.log(JSON.stringify(await p.evaluate(o.eval), null, 1));
  if (o.one) shots.forEach((s, i) => fs.writeFileSync(out.replace(/\.png$/, '-' + s[0] + (o.scroll ? i : '') + '.png'), Buffer.from(s[1], 'base64')));
  else {
    const z = +(o.zoom || 1), cols = +(o.cols || 3), cw = (shots[0][2] ? shots[0][2].width : w) * z, q = await (await b.newContext({ viewport: { width: Math.round(Math.min(cols, shots.length) * (cw + 8) + 8), height: 400 } })).newPage();
    await q.setContent('<body style="margin:8px;background:#777;display:grid;grid-template-columns:repeat(' + Math.min(cols, shots.length) + ',max-content);gap:8px;align-items:start">' + shots.map(s => `<img style="image-rendering:pixelated;width:${(s[2] ? s[2].width : w) * z}px" src="data:image/png;base64,${s[1]}">`).join('') + '</body>'); await q.waitForTimeout(250); await q.screenshot({ path: out, fullPage: true });
  }
  console.log(shots.length + ' pictures. ' + (await p.evaluate(() => 'faults ' + (G.faults ? G.faults.count() : '?') + ', a picture takes ' + G.view.stats.ms.toFixed(1) + ' ms')) + '. ' + ([...er].slice(0, 6).join('\n') || 'no errors')); await b.close();
})().catch(e => { console.error(e.message.split('\n').slice(0, 5).join(' ')); process.exit(1); });
