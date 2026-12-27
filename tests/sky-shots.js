/* Pictures of the sky over a town, to look at.   node tests/sky-shots.js <folder> save.txt [scene,scene,...] [town=Heronsmere] [ui=1] [w=1280] [h=800] [page=path/to/index.html]
   Scenes: night, pictures, dusk, dusk2, dawn, day, cloud, rain, snow, comet, eclipse, eclipse2, redmoon, shower, lights, north, first (the first night of a new world), and in the town view town-night, town-eclipse, town-shower, globe. */
'use strict';
const { chromium } = require('playwright'), path = require('path'), fs = require('fs');
const [out, save, ...rest] = process.argv.slice(2), o = { town: '', ui: 0, w: 1280, h: 800, page: path.join(__dirname, '..', 'index.html'), dpr: 1 }; let want = null;
rest.forEach(a => { const i = a.indexOf('='); if (i < 0) want = a.split(','); else { const v = a.slice(i + 1); o[a.slice(0, i)] = /^\d+$/.test(v) ? +v : v; } });
/* t: the tick of the day; sky: the weather; put: an event that is on just then; names: how clearly the star pictures are drawn; phase: wait for this moon */
const SCENES = {
  night: { t: 404, phase: 0.62 }, pictures: { t: 404, phase: 0.2, names: 2 }, dusk: { t: 334 }, dusk2: { t: 348 }, dawn: { t: 16 }, day: { t: 180 }, cloud: { t: 230, sky: 'cloud' }, rain: { t: 210, sky: 'rain' }, nightrain: { t: 400, sky: 'rain' }, snow: { t: 200, sky: 'snow', season: 3 }, winter: { t: 408, season: 3, phase: 0.5, names: 1 },
  comet: { t: 402, put: 'comet', phase: 0.96, names: 1 }, eclipse: { t: 214, put: 'eclipse' }, eclipse2: { t: 194, put: 'eclipse' }, eclipse3: { t: 176, put: 'eclipse' }, redmoon: { t: 420, put: 'redmoon', names: 0 }, shower: { t: 404, put: 'shower', phase: 0.05 }, lights: { t: 400, put: 'lights', phase: 0.95 }, north: { t: 404, turn: 0, phase: 0.05, names: 1 },
  'town-night': { t: 404, down: 1 }, 'town-shower': { t: 404, put: 'shower', down: 1 }, 'town-eclipse': { t: 214, put: 'eclipse', down: 1 }, 'town-eclipse2': { t: 192, put: 'eclipse', down: 1 }, globe: { t: 404, put: 'comet', far: 1 }, 'globe-eclipse': { t: 214, put: 'eclipse', far: 1 }, first: { fresh: 1, t: 402, names: 1 }
};
(async () => {
  const b = await chromium.launch(), errors = new Set(); fs.mkdirSync(out, { recursive: true });
  for (const name of want || Object.keys(SCENES)) {
    const c = SCENES[name]; if (!c) { console.log('no scene called ' + name); continue; }
    const p = await b.newPage({ viewport: { width: o.w, height: o.h }, deviceScaleFactor: o.dpr }); p.on('pageerror', e => errors.add(name + ': ' + e.message + ' ' + (e.stack || '').split('\n').slice(1, 3).join(' '))); p.on('console', m => { if (/error|warn/.test(m.type()) && !/ERR_FILE|Failed to load/.test(m.text())) errors.add(name + ': ' + m.text()); });
    await p.addInitScript(n => { try { localStorage.setItem('garden-sky-names', n); } catch (e) { /* fine */ } }, c.names === undefined ? 1 : c.names); await p.goto('file://' + path.resolve(o.page)); await p.waitForTimeout(400);
    const told = await p.evaluate(({ s, c, o }) => {
      if (c.fresh) { G.newWorld({ seed: 7919 * 3, her: 'Wren', him: 'Ash' }); G.game.start({ her: 'Wren', him: 'Ash' }); } else { const q = JSON.parse(s); G.game.importText(typeof q === 'string' ? q : s); if (o.town) { const t = G.S.towns.find(t => t.name === o.town); if (t) G.focusTown(t.id); } }
      G.game.setSpeed(0); const S = G.S; S.flow = 1; let n = 0;
      if (c.season !== undefined) { S.flow = G.C.LEAP; while (G.date().season !== c.season && n++ < 480 * 9) G.tick(); S.flow = 1; } n = 0;
      if (c.phase !== undefined) { while (Math.abs(((G.skyNow().moon - c.phase + 1.5) % 1) - 0.5) > 0.02 && n++ < 480 * 32) G.tick(); }
      if (o.days) for (let i = 0; i < o.days * 480; i++) G.tick();
      if (c.put === 'eclipse' || c.put === 'redmoon') { S.sky2.next[c.put] = 0; S.flow = 8; do G.tick(); while (!S.sky2.events.some(e => e.k === c.put && !e.done)); S.flow = 1; }          // the real thing: people stop and look up
      while (S.tick % 480 !== c.t) G.tick();
      S.sky = { kind: c.sky || 'clear', until: S.tick + 900 }; const p0 = S.people.filter(p => p.town === G.focus)[0], e = { id: 99991, k: c.put, by: p0.id, byName: p0.name, on: 1, from: S.tick, until: S.tick + 200, name: '' };
      if (c.put === 'comet') Object.assign(e, { name: 'the Long Star', from: S.tick - 4800, until: S.tick + 9600, u: 0.5, days: 40, way: 0, fan: 1, hue: 0 });
      if (c.put === 'shower') Object.assign(e, { i: 0, rate: 1, storm: 1, name: 'the Night the Sky Came Down' }); if (c.put === 'lights') Object.assign(e, { town: G.focus, name: 'the Green Night' });
      if (/comet|shower|lights/.test(c.put)) S.sky2.events.push(e); if (!o.ui) document.getElementById('ui').style.visibility = 'hidden';
      return G.stamp() + ' t ' + S.tick % 480 + ', moon ' + G.skyNow().moon.toFixed(2) + ', dark ' + G.darkness().toFixed(2) + ', ' + G.signsOf(G.town(G.focus)).length + ' pictures';
    }, { s: c.fresh ? '' : fs.readFileSync(save, 'utf8'), c, o });
    await p.waitForTimeout(c.down ? 1800 : 900); if (c.down) await p.evaluate(() => { const h = G.S.map.camp; G.view.goTo(h.x, h.y, { ms: 1 }); }); if (c.far) for (let i = 0; i < 14; i++) { await p.evaluate(() => G.view.zoomBy(-1)); await p.waitForTimeout(330); }
    if (!c.down && !c.far) { await p.evaluate(() => G.view.skyView(true)); await p.waitForTimeout(900); if (c.turn !== undefined) await p.evaluate(a => G.sky.face(a), c.turn); }
    await p.waitForTimeout(o.wait || 2600); await p.screenshot({ path: path.join(out, 'sky-' + name + '.png') }); console.log(name.padEnd(14), told); await p.close();
  }
  await b.close(); console.log([...errors].join('\n') || 'no errors'); process.exit(errors.size ? 1 : 0);
})();
