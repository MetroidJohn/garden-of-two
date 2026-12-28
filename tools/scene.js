/* A look at a real town in the running game, for whoever draws.
     node tools/scene.js out.png [world=tests/worlds/w5.txt] [at=forge | at=70,40] [tick=170: the time of day, 0 to 479] [season=0..3] [zoom=3] [size=1280x720] [shots=1: several, a third of a second apart, side by side] [panel=1: with the panels] [town=2: another town] [extra=file.js: a script that is loaded before the world opens]
   Says what went wrong on the page, and how long a picture takes. */
'use strict';
const { chromium } = require('playwright'), path = require('path'), fs = require('fs'), out = process.argv[2], o = { world: path.join(__dirname, '../tests/worlds/w5.txt'), tick: 170, zoom: 3, size: '1280x720', shots: 1 }; process.argv.slice(3).forEach(a => { const i = a.indexOf('='); o[a.slice(0, i)] = a.slice(i + 1); });
(async () => {
  const [w, h] = o.size.split('x').map(Number), b = await chromium.launch(), p = await b.newPage({ viewport: { width: w, height: h } }), er = new Set(); p.on('pageerror', e => er.add((e.stack || e.message).split('\n').slice(0, 3).join(' '))); p.on('console', m => { if (/error|warn/.test(m.type()) && !/ERR_FILE|Failed to load/.test(m.text())) er.add(m.text().slice(0, 300)); });
  await p.goto('file://' + path.join(__dirname, '..', 'index.html')); await p.waitForFunction(() => window.G && G.game && G.view); await p.waitForTimeout(500);
  if (o.extra) await p.addScriptTag({ path: o.extra }); const found = await p.evaluate(([s, o]) => {
    let q; try { q = JSON.parse(s); } catch (e) { q = s; } G.game.importText(typeof q === 'string' ? q : s); G.game.setSpeed(0); G.S.flow = 1; if (o.town) G.focusTown(G.S.towns[Math.min(G.S.towns.length - 1, +o.town)].id); let n = 0; while (Math.abs(G.date().t - o.tick) > 2 && n++ < 9000) G.tick(); const clear = () => { G.S.towns.forEach(t => { if (t.sky) { t.sky.kind = 'clear'; t.sky.until = G.S.tick + 900; } }); G.S.sky.kind = 'clear'; G.S.sky.until = G.S.tick + 900; }; clear();
    if (o.season !== undefined) { const real = G.date; G.date = t => { const d = real(t); if (t === undefined) d.season = +o.season; return d; }; if (G.seasonOf) { G.seasonOf = () => +o.season; } if (G.yearQuarter) G.yearQuarter = () => +o.season + 0.5; }
    if (o.panel !== '1') { G.ui.close(); document.querySelector('#ui').style.display = 'none'; } if (!o.at) return true; const xy = /^(\d+),(\d+)$/.exec(o.at), t = xy ? { x: +xy[1], y: +xy[2], w: 0, h: 0 } : G.S.builds.find(b => b.k === o.at && b.town === G.focus) || G.S.nodes.find(n => n.k === o.at && !n.cut); if (t) G.view.goTo(t.x + (t.w || 1) / 2, t.y + (t.h || 1) / 2, { ms: 0 }); return !!t;
  }, [fs.readFileSync(o.world, 'utf8'), o]);
  if (!found) console.log('There is no ' + o.at + ' in this town.'); await p.evaluate(z => { if (G.view.cam) G.view.cam.zoom = +z; G.game.setSpeed(1); }, o.zoom); await p.waitForTimeout(2600);
  const shots = []; for (let i = 0; i < +o.shots; i++) { shots.push(await p.screenshot()); await p.waitForTimeout(330); }
  if (shots.length === 1) fs.writeFileSync(out, shots[0]); else { const q = await b.newPage({ viewport: { width: w * shots.length, height: h } }); await q.setContent('<body style="margin:0;display:flex">' + shots.map(s => `<img src="data:image/png;base64,${s.toString('base64')}">`).join('')); await q.waitForTimeout(200); await q.screenshot({ path: out }); }
  console.log(out, 'a picture takes', await p.evaluate(() => G.view.stats.ms.toFixed(2) + ' ms, the longest ' + G.view.stats.worst.toFixed(0) + ', faults ' + G.faults.count()), [...er].slice(0, 4).join(' | ')); await b.close();
})();
