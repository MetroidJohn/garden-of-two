/* Real pictures of every kind of disaster, by day and by night, at the usual zoom.   node tests/woes-shots.js save.txt out-dir [only=quake,twister] [town=1] [night=0|1|both] [zoom=3] */
'use strict';
const { chromium } = require('playwright'), path = require('path'), fs = require('fs'), [save, out, ...rest] = process.argv.slice(2), o = { night: '0', zoom: 3, town: 1, w: 1280, h: 800, ui: 0 }; rest.forEach(a => { const [k, v] = a.split('='); o[k] = v; });
/* season; go: ticks after it has struck; where to look: the camp, or something else */
const SCENES = {
  quake: { s: 1, go: 46, force: 4 }, cracks: { k: 'quake', s: 1, go: 330, force: 5 }, twister: { s: 1, near: 1, force: 4 }, passing: { k: 'twister', s: 0, miss: 1, near: 1, force: 3 }, flood: { s: 0, go: 260, force: 4 }, wave: { s: 1, go: 34, force: 4 }, ebb: { k: 'wave', s: 1, go: -18, force: 4 }, fire: { s: 1, most: 1, force: 5, at: 'fire' }, black: { k: 'fire', s: 1, go: 420, force: 4, at: 'fire' },
  storm: { s: 2, go: 90, force: 4 }, blizzard: { s: 3, go: 200, force: 4 }, drought: { s: 1, go: 600, force: 4 }, slide: { s: 0, go: 40, force: 4, at: 'slide' }, slid: { k: 'slide', s: 0, go: 170, force: 4, at: 'slide' }, ashfall: { k: 'eruption', s: 1, go: 130, force: 5 }, ash: { k: 'eruption', s: 1, go: 560, force: 5 }, gray: { k: 'eruption', s: 1, go: 1300, force: 5 }, volcano: { k: 'eruption', s: 1, go: 200, force: 4, at: 'peak' }, asleep: { k: '', s: 1, go: 5, at: 'peak' }, map: { k: 'eruption', s: 1, go: 200, force: 4, far: 1 }, globe: { k: 'eruption', s: 1, go: 200, force: 4, far: 2 }
};
(async () => {
  fs.mkdirSync(out, { recursive: true }); const b = await chromium.launch(), p = await b.newPage({ viewport: { width: +o.w, height: +o.h } }), errors = new Set(), text = fs.readFileSync(save, 'utf8');
  p.on('pageerror', e => errors.add(e.message + ' ' + (e.stack || '').split('\n').slice(1, 3).join(' '))); p.on('console', m => { if (/error|warn/.test(m.type()) && !/ERR_FILE|Failed to load/.test(m.text())) errors.add(m.text()); });
  await p.goto('file://' + path.join(__dirname, '..', 'index.html')); await p.waitForTimeout(500);
  for (const name of (o.only ? o.only.split(',') : Object.keys(SCENES))) for (const night of o.night === 'both' ? [0, 1] : [+o.night]) {
    const c = Object.assign({ k: name }, SCENES[name]);
    let at = null; for (let pass = c.most || c.near ? 0 : 1; pass < 2; pass++) at = await p.evaluate(([s, c, night, town]) => {          // where the moment has to be found first, everything is played twice, so that it falls into the right hour
      const q = JSON.parse(s); G.game.importText(typeof q === 'string' ? q : s); G.game.setSpeed(0); if (G.ui.close) G.ui.close(); const S = G.S, D = 480, t = S.towns[Math.min(town, S.towns.length - 1)]; G.focusTown(t.id);
      const d = Math.floor(S.tick / D), y = Math.floor(G.calDay(d) / 365); S.cal.push([d, (y + 1) * 365 + Math.round(c.s * 91.25) + 40, 1]); S.flow = 1; S.sky = { kind: c.s === 3 ? 'snow' : 'clear', until: S.tick + 9999 }; const want = night ? 405 : 170; S.tick = d * D + want - c.lead; while (S.tick < d * D + 20) S.tick += D; const from = S.tick;
      let w = null; if (c.k) { G._.volcanoes(); w = c.k === 'eruption' ? G._.callWoe(c.k, null, { force: c.force, peak: 1, soon: 3 }) : G._.callWoe(c.k, t, { force: c.force, hit: !c.miss, soon: c.go < 0 ? 60 : 3 }); if (c.k === 'eruption') { w.wind = 0; } }
      G.S.tick = G.S.tick; const go = n => { for (let i = 0; i < n; i++) G.tick(); }; let g = 0;
      if (c.near) { go(5); let best = 1e9, at = 0; for (let i = 0; i < w.dur; i++) { const a = G.woeSpot(w, w.at + i), m = a ? G.dist(a.x, a.y - (c.miss ? 0 : 2), t.camp.x, t.camp.y) : 1e9; if (m < best) { best = m; at = i; } } go(Math.max(0, w.at + at - S.tick)); } else if (c.most) { go(5); let best = 0, at = 0; for (let i = 0; i < w.dur; i += 3) { const m = w.burns.filter(b => b[0] <= w.at + i && b[0] + b[2] > w.at + i).length; if (m > best) { best = m; at = i; } } go(Math.max(0, w.at + at - S.tick)); } else go(c.go < 0 ? 60 + c.go : 3 + c.go);
      S.tick = Math.floor(S.tick / D) * D + S.tick % D; let x = t.camp.x + 0.5, z = t.camp.y + 0.5; if (c.near) { const a = G.woeSpot(w, S.tick); x = (x + a.x) / 2; z = Math.min(z, a.y) - 1; if (c.miss) { x = a.x; z = a.y - 3; } } if (c.at === 'fire') { x = w.fx; z = w.fy; const l = G.S.nodes.filter(n => w.burns && w.burns.some(b => b[1] === n.id && b[0] <= S.tick && (!c.most || b[0] + b[2] > S.tick))); if (l.length) { x = l.reduce((m, n) => m + n.x, 0) / l.length; z = l.reduce((m, n) => m + n.y, 0) / l.length; } } if (c.at === 'slide') { x = (w.way[0] + w.way[2]) / 2; z = (w.way[1] + w.way[3]) / 2; }
      window.WOE = w; if (c.at === 'peak') { const q = S.peaks[0]; return { px: q.x, py: q.y - 6 }; } return { x, z, lead: S.tick - from, what: w ? [w.k, w.force, w.n, w.high, G.date().t].join() : '' };
    }, [text, Object.assign({}, c, { lead: at ? at.lead : c.go < 0 ? 60 + c.go : (c.go || 60) + 3 }), night, +o.town]);
    if (c.at === 'peak') { await p.evaluate(a => { const t = G.town(G.focus); G.view.goTo(G.P.dx(G.P.wrap((t.cx || 0) * 144), a.px), a.py - (t.cy || 0) * 80, { ms: 1, zoom: 3 }); }, at); } else await p.evaluate(([a, z]) => G.view.goTo(a.x, a.z, { ms: 1, zoom: z }), [at, +o.zoom]);
    await p.evaluate(() => { G.game.setSpeed(1); }); await p.waitForTimeout(c.far ? 900 : 1300);
    if (c.far) { for (let i = 0; i < (c.far === 1 ? 5 : 9); i++) { await p.evaluate(() => G.view.zoomBy(-1)); await p.waitForTimeout(430); } await p.waitForTimeout(c.far === 1 ? 900 : 2600); }
    await p.evaluate(() => G.game.setSpeed(0)); await p.waitForTimeout(120); if (!+o.ui) await p.addStyleTag({ content: '#ui{visibility:hidden}' }); await p.screenshot({ path: path.join(out, name + (night ? '-night' : '') + '.png') }); console.log(name, night ? 'night' : 'day', at.what || '');
  }
  console.log([...errors].slice(0, 6).join('\n') || 'no errors'); await b.close();
})();
