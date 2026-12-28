/* Pictures of the weather.   node tests/climate-shots.js out-folder shot[,shot]   shots: storm fog blizzard heat wet dry snow wind map globe card home fps
   A world with towns at the line, in the garden's band and far in the north is made once and kept in the folder. */
'use strict';
const { chromium } = require('playwright'), path = require('path'), fs = require('fs'), { execFileSync } = require('child_process'), [out, list, ...rest] = process.argv.slice(2), o = { zoom: 3 }; rest.forEach(a => { const [k, v] = a.split('='); o[k] = isNaN(+v) ? v : +v; });
const save = path.join(out, 'towns.txt'); if (!fs.existsSync(save)) execFileSync('node', [path.join(__dirname, 'climate-world.js'), save, 'lats=3,52', 'people=14', 'eras=6', 'days=3', 'houses=5', 'jungle=3', 'known=lantern', 'home=14'], { stdio: 'inherit' });
const SHOT = { storm: [0, 'storm', 368, 0.4], fog: [0, 'fog', 45, 0.6], blizzard: [2, 'blizzard', 190, 0.9], heat: [0, 'heat', 170, 0.4], wet: [1, 'rain', 230, 0.45], jstorm: [1, 'storm', 300, 0.45], dry: [1, 'heat', 200, 0.05], snow: [2, 'snow', 260, 0.9], wind: [0, 'wind', 200, 0.6], home: [0, 'clear', 200, 0.4], card: [1, 'clear', 200, 0.45] };
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: o.w || 1280, height: o.h || 800 } }), errors = new Set();
  p.on('pageerror', e => errors.add(e.message + ' ' + (e.stack || '').split('\n').slice(1, 3).join(' '))); p.on('console', m => { if (/error|warn/.test(m.type()) && !/ERR_FILE|Failed to load/.test(m.text())) errors.add(m.text()); });
  await p.goto('file://' + path.join(__dirname, '..', 'index.html')); await p.waitForTimeout(500); await p.evaluate(s => { const loud = G.emit; G.emit = function (k, d) { if (!/^(new|idea|love|birth|arrive|discover|voyage|law|rule)$/.test(k)) loud.call(G, k, d); }; G.game.importText(s); G.game.setSpeed(0); }, fs.readFileSync(save, 'utf8')); await p.waitForTimeout(600); await p.keyboard.press('i'); await p.waitForTimeout(400); if (o.bare) await p.addStyleTag({ content: '.ideas, .notes, .notices { display: none !important }' });
  const shots = [];
  for (const name of list.split(',')) {
    if (name === 'map' || name === 'globe') {
      await p.evaluate(() => { G.focusTown(G.S.towns[1].id); if (!G.far.on) G.view.home(); }); for (let i = 0; i < 9 && !(await p.evaluate(() => G.far.on)); i++) { await p.evaluate(() => G.view.zoomBy(-1)); await p.waitForTimeout(500); }
      for (let i = 0; i < (name === 'map' ? 3 : 6); i++) { await p.evaluate(() => G.far.zoomBy(-1)); await p.waitForTimeout(500); }
      if (name === 'map') await p.evaluate(() => { const T = G.S.towns[1], q = G.P.originOf(T.id); G.S.line = G.S.line || { name: 'the Line Nobody Drew', tick: 0, by: ['Juma'], x: 0, y: G.EQUATOR }; G.far.show(q.x + T.camp.x, G.EQUATOR - 60); });
      await p.waitForTimeout(o.wait || 5000); shots.push((await p.screenshot({ path: path.join(out, name + '.png') })).toString('base64')); continue;
    }
    const s = SHOT[name === 'fps' ? 'storm' : name]; await p.evaluate(([n, kind, t, part, zoom]) => {
      const S = G.S, T = S.towns[n], day = Math.floor(S.tick / 480), C = G.C; if (G.climateOf(T).south) part = (part + 0.5) % 1; S.cal = [[0, 40 * C.YEAR + Math.round(part * C.YEAR) - day, 1]]; S.tick = day * 480 + t; S.people.forEach(p => { p.born = -Math.abs(p.born || 1); });
      if (kind === 'blizzard' || kind === 'snow') T.air.snow = 0.9; G._.setSky(T, kind, 2000); G.focusTown(T.id); G.view.home(); G.view.goTo(T.camp.x + 0.5, T.camp.y + 0.5, { zoom, ms: 0 });
    }, s.concat(o.zoom)); await p.evaluate(() => G.game.setSpeed(1)); await p.waitForTimeout(o.wait || 3600);
    if (name === 'card') { await p.locator('.sign').click(); await p.waitForTimeout(700); }
    if (name === 'fps') {                                                       // draw the same moment again and again, one kind of sky at a time
      const r = await p.evaluate(async () => { const out = {}, A = G.view.air.state; G.game.speed = 1; for (const k of ['clear', 'rain', 'storm', 'fog', 'heat', 'wind', 'blizzard', 'clear']) { G._.setSky(G.town(G.focus), k, 9000); for (const q of ['rain', 'storm', 'fog', 'heat', 'wind', 'blizzard']) A[q] = 0; await new Promise(q => setTimeout(q, 300)); for (let i = 0; i < 40; i++) G.view.air.read(0, 40, 400); const ms = []; for (let i = 0; i < 36; i++) { for (const q in A) if (typeof A[q] === 'number' && /^(rain|storm|fog|heat|wind|blizzard)$/.test(q)) A[q] = (q === k || (k === 'storm' && /rain|wind/.test(q)) || (k === 'blizzard' && /wind|fog/.test(q))) ? (k === 'blizzard' && q === 'fog' ? 0.5 : 1) : 0; const t = performance.now(); G.view.draw(1, t); ms.push(performance.now() - t); } ms.sort((a, b) => a - b); out[k + (out[k] ? ' again' : '')] = +ms[18].toFixed(1); } return out; });
      console.log('milliseconds a picture takes, the middle one of 36: ' + JSON.stringify(r)); continue;
    }
    if (name === 'storm' || name === 'jstorm') { await p.evaluate(() => { G.view.air.state.pose = true; }); for (let i = 0; i < 90; i++) { if (await p.evaluate(() => G.view.air.state.hold > 0)) break; await p.waitForTimeout(100); } }
    await p.evaluate(() => { G.game.speed = 0; }); await p.waitForTimeout(120); shots.push((await p.screenshot({ path: path.join(out, name + '.png') })).toString('base64')); await p.evaluate(() => { Object.assign(G.view.air.state, { hold: 0, bolt: null, pose: false }); });
  }
  if (o.sheet) { await p.setViewportSize({ width: 1290, height: Math.ceil(shots.length / 2) * 405 }); await p.setContent('<body style="margin:0;background:#777;display:flex;flex-wrap:wrap;gap:5px">' + shots.map(s => '<img width="640" src="data:image/png;base64,' + s + '">').join('') + '</body>'); await p.waitForTimeout(300); await p.screenshot({ path: path.join(out, 'sheet.png') }); }
  console.log([...errors].slice(0, 8).join('\n') || 'no errors'); await b.close();
})();
