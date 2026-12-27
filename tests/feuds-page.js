/* Opens a kept world in the real page, lets two people or two groups in its largest town come to blows there and then, and photographs it.
   node tests/feuds-page.js save.txt out-prefix [fists | brawl | street | duel | shout] [w= h=] */
'use strict';
const { chromium } = require('playwright'), path = require('path'), fs = require('fs');
const [save, prefix, ...rest] = process.argv.slice(2), o = { w: 1000, h: 640 }, kind = rest.find(a => !/=/.test(a)) || 'fists'; rest.forEach(a => { const [k, v] = a.split('='); if (v) o[k] = +v; });
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: o.w, height: o.h } }), errors = new Set();
  p.on('pageerror', e => errors.add(e.message + ' ' + (e.stack || '').split('\n').slice(1, 3).join(' '))); p.on('console', m => { if (m.type() === 'error' && !/ERR_FILE|Failed to load/.test(m.text())) errors.add(m.text()); });
  await p.goto('file://' + path.join(__dirname, '..', 'index.html')); await p.waitForTimeout(500);
  await p.evaluate(s => { const o = JSON.parse(s); G.game.importText(typeof o === 'string' ? o : s); G.game.setSpeed(0); }, fs.readFileSync(save, 'utf8')); await p.waitForTimeout(700);
  const info = await p.evaluate(kind => {
    const S = G.S, F = G._feuds, size = t => S.people.filter(p => p.town === t.id && !p.at).length, t = S.towns.slice().sort((a, b) => size(b) - size(a))[0]; G.focusTown(t.id); while (S.tick % 480 !== (kind === 'duel' ? 27 : 120)) G.tick();
    const l = S.people.filter(p => p.town === t.id && !p.at && !p.guest && !p.sick && !p.preg && !p.leaving && G.age(p) > 18 && G.age(p) < 52); let f = null;
    if (kind === 'fists' || kind === 'duel') {
      const x = l[0], y = l.filter(q => q !== x && q.sex === x.sex && !G.related(q, x)).sort((a, b) => G.dist(a.x, a.y, x.x, x.y) - G.dist(b.x, b.y, x.x, x.y))[0], g = F.begin(x, y, 88, 'said', {}, t); g.fights = 1;
      if (kind === 'duel') { S.known.sword = S.known.sword || { tick: 0, by: 0, byName: 'Ash', n: 4 }; G.enterTown(t); F.duel(g, x, y, t); const d = G.frayIn(t); if (d) delete d.fight.lower; } else F.fray(t, 'fists', [x], [y], { grudge: g.id, title: x.name + ' and ' + y.name, long: 260 });
    } else {
      const all = G.politics.adults(t), h = G.politics.headOf(t), a = Object.assign(F.behind(h), {}), c = F.against(h), w = { a: l.slice(0, 5), b: l.slice(5, 10) }; f = { id: G.id(), town: t.id, a: a, b: c, about: 'rule', name: 'the quarrel about ' + h.name, heat: 90, since: S.tick, state: 'words', fights: [], tired: { a: 0, b: 0 }, next: 0, at: 0, lost: null, n: { h: h.name } }; S.feuds.push(f);
      if (kind === 'shout') { while (S.tick % 480 !== 2) G.tick(); S.meets = []; S.rites = []; F.shout(f, t, w); while (S.tick % 480 !== 262) G.tick(); }
      else { if (kind === 'street') { f.state = 'arms'; f.arms = { since: S.tick, left: 1, a: 0, b: 0 }; } F.fray(t, kind, w.a, w.b, { feud: f.id, title: f.name, long: 300, at: { x: t.camp.x + 0.5, y: t.camp.y + 0.5 }, hold: 60, gap: kind === 'street' ? 5 : 3, arms: kind === 'street' ? G._war.equip(t, w.a.concat(w.b)) : {} }); }
    }
    const q = G.frayIn(t); return { stamp: G.stamp(), town: t.name, people: size(t), fray: q && { kind: q.kind, title: q.title, a: q.fight.a.length, d: q.fight.d.length, watch: q.fight.watch.length } };
  }, kind);
  console.log(JSON.stringify(info)); await p.evaluate(() => G.game.setSpeed(1));
  const near = () => { const t = G.town(G.focus), q = G.frayIn(t), m = (G.S.meets || []).find(x => x.town === t.id), l = q ? q.fight.a.concat(q.fight.d).map(id => G.byId(G.S.people, id)).filter(Boolean) : []; const x = l.length ? l.reduce((n, a) => n + a.x, 0) / l.length : m ? m.x : t.camp.x, y = l.length ? l.reduce((n, a) => n + a.y, 0) / l.length : m ? m.y : t.camp.y; G.view.goTo(x, y, { zoom: 3 }); return q ? JSON.stringify(q.fight.hp) + (q.fight.over ? ' over' : '') : 'no fight now'; };
  for (let i = 0; i < 5; i++) { await p.waitForTimeout(i ? 2300 : 1200); const s = await p.evaluate(near); await p.waitForTimeout(200); await p.screenshot({ path: `${prefix}-${kind}${i}.png` }); console.log('  ' + i + ': ' + s); }
  await p.evaluate(() => G.game.setSpeed(10)); await p.waitForTimeout(5000);
  console.log(await p.evaluate(() => G.S.log.slice(-6).map(e => e.kind + ': ' + e.text).join('\n'))); console.log('frays left: ' + await p.evaluate(() => G.S.frays.length)); console.log([...errors].join('\n') || 'no errors'); await b.close();
})();
