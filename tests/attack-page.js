/* An attack in the real page. First at its own speed, with the view resting on the fire of the town that is attacked and nobody touching anything: how many people appear, vanish, jump or change their weapon
   between one picture and the next, and does the view ever load another town or move by itself? Then eight pictures of the same attack, side by side on one sheet.
   node tests/attack-page.js out-dir [world=..] [from=..] [to=..] [game=folder of the game] [speed=10] [only=watch|shots] [rng=0] [home=1: watch the town they come from, from the call to the last one over the edge] */
'use strict';
const { chromium } = require('playwright'), path = require('path'), fs = require('fs'), [out, ...rest] = process.argv.slice(2);
const o = { world: path.join(__dirname, 'worlds/y91a.txt'), from: 'The Garden', to: 'Windhollow', game: path.join(__dirname, '..'), speed: 1, only: '', rng: 0, home: 0, w: 1100, h: 700 }; rest.forEach(a => { const i = a.indexOf('='); o[a.slice(0, i)] = /^(speed|rng|home|w|h)$/.test(a.slice(0, i)) ? +a.slice(i + 1) : a.slice(i + 1); });
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: o.w, height: o.h } }), errors = new Set(); fs.mkdirSync(out, { recursive: true });
  p.on('pageerror', e => errors.add(e.message + ' ' + (e.stack || '').split('\n')[1])); p.on('console', m => { if (m.type() === 'error' && !/ERR_FILE|Failed to load/.test(m.text())) errors.add(m.text()); });
  await p.goto('file://' + path.join(path.resolve(o.game), 'index.html')); await p.waitForTimeout(500);
  await p.evaluate(({ s, o }) => {
    G.newWorld({ seed: 1 }); const q = JSON.parse(s); G.unpack(typeof q === 'string' ? q : s); G.game.importText(G.game.exportText()); G.game.setSpeed(0); G.S.flow = 1; if (o.rng) G.S.rng ^= o.rng * 7919;
    const S = G.S, a = S.towns.find(t => t.name === o.from), b = S.towns.find(t => t.name === o.to), l = S.people.filter(p => p.town === a.id && !p.at && !p.guest && G.age(p) >= 18); S.league = null; G.noMarch = () => false;
    G.callWar(a, b, G.tie(a, b), { id: -5, by: l[0].id, byName: l[0].name, with: l.map(p => p.id), since: S.tick - 4800 }, true);
    window.A = a.id; window.B = b.id; window.band = () => G.S.trips.find(t => t.why === 'war' && t.word && t.word.k === 'war' && !t.word.side); window.run = (fn, most) => { let i = 0; while (!fn() && i++ < (most || 6000)) G.tick(); return i; };
    window.look = (x, y, z) => { G.game.setSpeed(0); G.view.goTo(x, y, { zoom: z || 2, ms: 1 }); };
  }, { s: fs.readFileSync(o.world, 'utf8'), o });
  if (o.only !== 'shots') {
    await p.evaluate(([sp, home]) => {
      window.atHome = home; run(() => { const t = band(); return t && (home || t.fight || t.wait && G.date().t > 8 && G.date().t < 100 || !t.wait && t.st === 'out' && G.date().t < 185 && t.leg === t.legs.length - 1 && t.legs[t.leg].pts.length / 2 - t.i < 2.2); }); window.there = home ? A : B; }, [o.speed, o.home]);
    for (let i = 0; i < 6; i++) { if (await p.evaluate(() => { const q = G.focus === there, c = G.town(there).camp; if (!q) G.focusTown(there); look(c.x + 0.5, c.y + 0.5, 1.5); return q; }) && i > 1) break; await p.waitForTimeout(350); }          // the view goes there, and then the town around it is loaded: not part of what is measured
    await p.evaluate(([sp, home]) => {
      const K = G.view.kit, m = window.meas = { frames: 0, focus: 0, most: 0, at: '', moved: 0, slow: 0, big: 0, folk: [], list: [] }; let was = null, cam = null, t0 = 0; G.on('focus', () => m.focus++); const draw = G.view.draw;
      G.view.draw = function (al, now) {
        const t1 = performance.now(); draw.call(G.view, al, now); const ms = performance.now() - t1; if (G.game.speed === 0) return; m.frames++; m.slow = Math.max(m.slow, ms); if (t0 && t1 - t0 > 70) m.big++; t0 = t1;
        const c = K.at({}), here = new Map(); K.all.forEach(r => here.set(r.id, { out: r.out, x: r.x, y: r.y, w: r.p.armed ? r.p.armed.w : '', n: r.p.name, z: r.p.pose === 'sleep' || (r.p.act || {}).type === 'sleep' })); if (cam && (Math.abs(cam.left - c.left) > 2 || Math.abs(cam.top - c.top) > 2)) m.moved++; cam = c;
        if (was && m.frames > 4) { let n = 0; const l = []; here.forEach((q, id) => { const e = was.get(id); if (e && e.z && G.date().t < 60) return; /* getting up in the morning */ if (!e ? q.out : e.out !== q.out || e.w !== q.w || (q.out && Math.hypot(q.x - e.x, q.y - e.y) > 90)) { n++; l.push(q.n); } }); was.forEach((q, id) => { if (!here.has(id) && q.out) { n++; l.push(q.n); } }); if (n > m.most) { m.most = n; m.at = G.date().t + ' ' + ((band() || {}).st) + ': ' + l.slice(0, 12).join(', '); } if (n > 3) m.list.push(n); } was = here;
      }; G.game.setSpeed(sp);
    }, [o.speed, o.home]);
    for (let i = 0; i < 45; i++) { await p.waitForTimeout(1000); if (await p.evaluate(() => { const t = band(); return !t || atHome && t.st === 'out' || t.st === 'back' || t.fight && t.fight.over && G.S.tick - t.fight.over > 70; })) break; }
    console.log('watching from the fire, speed ' + o.speed + ':', JSON.stringify(await p.evaluate(() => { G.game.setSpeed(0); const m = window.meas; return { pictures: m.frames, otherTownLoaded: m.focus, viewMovedByItself: m.moved, mostChangesInOnePicture: m.most, when: m.at, picturesWithMoreThan3: m.list.length, slowestPicture: Math.round(m.slow) + ' ms', gapsOver70ms: m.big, state: (band() || {}).st }; })));
  }
  if (o.only !== 'watch') {
    if (o.only !== 'shots') await p.evaluate(() => location.reload());
    const mid = list => `(() => { const l = ${list}.map(id => G.byId(G.S.people, id)).filter(q => q && !q.at), n = Math.max(1, l.length); return [l.reduce((s, q) => s + q.x, 0) / n, l.reduce((s, q) => s + q.y, 0) / n]; })()`;
    const shots = [
      ['1 at the stores', `run(() => { const t = band(); return t && t.crew.filter(id => (G.byId(G.S.people, id) || {}).armed).length >= Math.max(2, t.crew.length - 1); }); G.focusTown(A)`, `[...(() => { const s = G.S.builds.find(b => b.town === A && b.k === 'stock'); return [s.x + 2, s.y + 1]; })()]`, 3],
      ['2 walking out', `run(() => { const t = band(); return t && t.off && G.S.tick - t.off > 24; }); G.focusTown(A)`, mid('band().crew'), 2],
      ['3 over the edge', `run(() => { const t = band(); return t && t.fight && !t.tail && t.crew.every(id => !(G.byId(G.S.people, id) || {}).at) && G.S.tick - t.fight.since > 30; }); G.focusTown(B)`, mid('band().crew').replace(/return \[/, 'return [6 + '), 2],
      ['4 somebody has seen them', `run(() => { const t = band(); return t && t.fight && t.fight.seen; }); for (let i = 0; i < 12; i++) G.tick(); G.focusTown(B)`, `(() => { const q = G.byId(G.S.people, band().fight.by) || G.town(B).camp; return [q.x, q.y]; })()`, 3],
      ['5 running to the stores', `run(() => { const t = band(), s = G.S.builds.find(b => b.town === B && b.k === 'stock'), l = t.fight.d.map(id => G.byId(G.S.people, id)).filter(q => q && !q.in && Math.abs(q.x - s.x - 1) < 6 && Math.abs(q.y - s.y) < 5); return l.length > 2 && l.some(q => q.armed) || t.fight.d.filter(id => (G.byId(G.S.people, id) || {}).armed).length > 3; }); G.focusTown(B)`, `(() => { const s = G.S.builds.find(b => b.town === B && b.k === 'stock'); return [s.x + 1, s.y + 1]; })()`, 3],
      ['6 in front of the houses', `run(() => { const f = band().fight; return !f.step && Object.values(f.hp).filter(h => h === 0).length > 0 || f.over; }); G.focusTown(B)`, mid('band().fight.a.concat(band().fight.d).filter(id => band().fight.hp[id] > 0)'), 2.5],
      ['7 carrying it home', `run(() => { const t = band(); return t.fight.over && (t.crew.filter(id => (G.byId(G.S.people, id) || {}).carry).length > 2 || G.S.tick - t.fight.over > 110 || t.st === 'pack'); }); G.focusTown(B)`, `(() => { const l = band().crew.map(id => G.byId(G.S.people, id)).filter(q => q && !q.at), q = l.find(x => x.carry) || l[0] || G.town(B).camp; return [q.x, q.y - 2]; })()`, 3],
      ['8 back on the rack', `run(() => { const t = band(); return !t || t.inn && t.racked.length >= Math.max(1, t.crew.length - 2); }); G.focusTown(A)`, `(() => { const s = G.S.builds.find(b => b.town === A && b.k === 'stock'); return [s.x + 2, s.y + 1]; })()`, 3]
    ];
    if (o.only !== 'shots') { await p.waitForTimeout(1200); }
    for (const [name, go, at, zoom] of shots) {
      const info = await p.evaluate(({ go, at, zoom }) => { G.game.setSpeed(0); (0, eval)(go); const c = (0, eval)(at); const f = G.focus; window.again = () => { G.game.setSpeed(0); G.focusTown(f); G.view.goTo(c[0], c[1], { zoom, ms: 1 }); }; again(); const t = band(); return G.stamp() + ' ' + G.date().t + ' ' + (t ? t.st + ' ' + (t.fight ? 'won ' + t.fight.won : '') + ' ' + G.tripDoing(t) : 'home'); }, { go, at, zoom });
      await p.evaluate(() => { if (window.bare) return; window.bare = 1; const c = [...document.querySelectorAll('canvas')].sort((x, y) => y.width * y.height - x.width * x.height)[0]; document.querySelectorAll('body *').forEach(q => { if (q !== c && !q.contains(c)) q.style.setProperty('opacity', '0', 'important'); }); G.view.setMargins({}); G.view.setMargins = () => {}; }); await p.evaluate(() => again());
      await p.waitForTimeout(450); await p.evaluate(() => G.game.setSpeed(1)); await p.waitForTimeout(350); await p.evaluate(() => G.game.setSpeed(0)); await p.waitForTimeout(150); await p.screenshot({ path: path.join(out, name.slice(0, 1) + '.png') }); console.log(name + ': ' + info);
    }
    const s = await b.newPage({ viewport: { width: 1500, height: 2000 } }), pics = shots.map(q => [q[0], 'data:image/png;base64,' + fs.readFileSync(path.join(out, q[0].slice(0, 1) + '.png')).toString('base64')]);
    await s.setContent('<body style="margin:0;background:#22182a;color:#f0e0c0;font:15px sans-serif;display:grid;grid-template-columns:1fr 1fr;gap:6px">' + pics.map(q => `<figure style="margin:0"><img src="${q[1]}" style="width:747px;display:block"><figcaption style="padding:2px 6px 6px">${q[0]}</figcaption></figure>`).join('')); await s.waitForTimeout(400); await s.screenshot({ path: path.join(out, 'sheet.png'), fullPage: true });
  }
  console.log([...errors].slice(0, 6).join('\n') || 'no errors'); await b.close();
})();
