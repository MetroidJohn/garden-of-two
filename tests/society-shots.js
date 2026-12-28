/* Living together, as it looks in the world: a speech, a vote, a circle, a day without work, fists, a brawl, ribbons, flags, idols, the map and the planet.
   Opens a kept world in the real page, forces each of these by hand and photographs it.

     node tests/society-shots.js save.txt out-dir [only=speech,count,...] [zoom=3,5] [w=1280 h=800]
     node tests/society-shots.js save.txt out-dir fps=1        how many frames a second, with all of it and without, in turns

   Whatever another part of the program does not bring along yet is stood in for in here, and only in here. */
'use strict';
const { chromium } = require('playwright'), path = require('path'), fs = require('fs');
const [save, out, ...rest] = process.argv.slice(2), o = { w: 1280, h: 800, zoom: '3', only: '', fps: 0 }; rest.forEach(a => { const [k, v] = a.split('='); o[k] = v; });
if (!save || !out) { console.log('node tests/society-shots.js save.txt out-dir [only=speech,fists] [zoom=3,5]'); process.exit(1); }

/* ---- what runs inside the page ---- */
function standIns() {
  const INKS = [['m', 'x', 'w'], ['q', 'E', 'x'], ['F', 'E', 'w'], ['v', 'q', 'a'], ['g', 'v', 'w'], ['z', 'e', 'x'], ['n', 'w', 'l'], ['e', 'q', 'a']], SIGNS = ['tree', 'sun', 'river', 'grain', 'bird', 'moon', 'star', 'flame'];
  if (!G.flagOf) G.flagOf = t => { const i = G.S.towns.indexOf(t); return { inks: INKS[i % 8], cut: [0, 4, 5, 3, 2, 1, 6, 7][i % 8], sign: 'sy_' + SIGNS[i % 8] }; };
  if (!G.fraysTick) { const trip = G.trip; G.trip = id => trip(id) || (G.S.frays || []).find(f => f.id === id) || null; }
}
/* A town with its people at hand: who is grown, at home and well, the ones in a group first. */
const inPage = `(() => {
  const C = G.C, W = window.W = {};
  W.town = id => { const t = id ? G.town(id) : G.S.towns.slice().sort((a, b) => W.folk(b).length - W.folk(a).length)[0]; if (t.id !== G.focus) G.focusTown(t.id); return t; };
  W.folk = t => G.S.people.filter(p => p.town === t.id && !p.at && !p.guest && G.age(p) >= 16);
  W.at = t => { const S = G.S; S.tick = Math.floor(S.tick / C.DAY) * C.DAY + t; };
  W.season = n => { const S = G.S, d = Math.floor(S.tick / C.DAY), y = Math.floor(G.calDay(d) / C.YEAR); S.cal.push([d, (y + 1) * C.YEAR + Math.round(n * C.YEAR / 4) + 30, 1]); S.flow = 1; };
  W.sky = k => { G.S.sky = { kind: k || 'clear', until: 1e12 }; };
  W.put = (p, x, y, act) => { G.release(p); p.in = null; p.carry = null; p.sick = 0; p.x = p.px = x; p.y = p.py = y; p.say = null; if (act) p.act = Object.assign({ label: '', i: 0, n: 0, busy: true }, act); };
  /* Everybody else goes somewhere else for a while, or stays and watches from a few steps away. */
  W.fire = t => { const b = G.S.builds.find(q => q.k === 'campfire' && q.town === t.id); return b ? { x: b.x + 0.5, y: b.y + 0.5 } : { x: t.camp.x + 0.5, y: t.camp.y + 1.5 }; };
  W.meet = (t, m, n) => {
    const S = G.S, now = S.tick % C.DAY; S.meets = S.meets.filter(q => q.town !== t.id); S.rites = (S.rites || []).filter(r => r.town !== t.id);
    const q = G.callMeeting(t, Object.assign({ at: now - 1, to: Math.min(478, now + 160) }, m)); if (!q) return null;
    W.folk(t).slice(0, n || 99).forEach(p => { q.ask[p.id] = 1; const s = G.meetingFor(p); if (s) W.put(p, s.x + 0.5, s.y + 0.5, { type: 'meet', label: s.label, steps: [['attend', q.id, s.how, 400], ['do', 'atMeet', q.id]] }); });
    return q;
  };
  /* A fight inside the town: pairs of people a step apart, as js/49-war.js lets them fight. */
  W.fray = (t, kind, pairs, cx, cy) => {
    const S = G.S, l = W.folk(t), f = { since: S.tick, until: S.tick + 9999, hold: 0, a: [], d: [], hp: {}, full: {}, arms: {}, dead: [], walls: 0, tower: false, guns: 0, over: 0, won: null, watch: [], by: null, part: 0, marks: null, fists: kind !== 'street' }, r = { id: G.id(), why: 'fray', kind, home: t.id, to: t.id, st: 'stay', exit: { x: cx, y: cy, w: 1, h: 1 }, crew: [], fight: f };
    pairs.forEach((at, i) => [0, 1].forEach(j => { const p = l[i * 2 + j]; if (!p) return; (j ? f.d : f.a).push(p.id); f.hp[p.id] = f.full[p.id] = 1e6; f.arms[p.id] = { w: 'stick', s: 0, h: 0, p: 0.1 }; if (kind === 'fists') f.arms[p.id].w = null; }));
    r.crew = f.a.slice(); S.frays = [r];
    pairs.forEach((at, i) => [0, 1].forEach(j => { const p = l[i * 2 + j]; if (p) W.put(p, cx + at[0] + (j ? at[2] : 0), cy + at[1] + (j ? at[3] : 0), { type: 'fight', steps: [['fight', r.id]] }); }));
    return r;
  };
  W.spot = t => { const c = W.fire(t); for (let r = 4; r < 14; r++) for (let a = 0; a < 40; a++) { const x = Math.floor(c.x + Math.cos(a / 40 * 6.283) * r * 1.4), y = Math.floor(c.y + Math.sin(a / 40 * 6.283) * r); let ok = !G.S.builds.some(b => b.town === t.id && b.k !== 'field' && b.y > y - 1 && b.y < y + 7 && b.x < x + 4 && b.x + b.w > x - 3); for (let j = -1; j <= 1; j++) for (let i = -2; i <= 2; i++) if (!G.canStand(x + i, y + j)) ok = false; if (ok) return { x: x + 0.5, y: y + 0.5 }; } return c; };
  W.idol = (t, look, state) => { const S = G.S, s = W.spot(t), b = { id: G.id(), k: 'idol', x: Math.floor(s.x), y: Math.floor(s.y), w: 1, h: 1, town: t.id, state: state || 0, v: 0.4, tick: S.tick, look, idol: undefined }; S.builds.push(b); G.refreshGrid(); return b; };
})()`;

/* ---- the scenes: each sets something up in the page and says where to look ---- */
const SCENES = {
  ribbons: { t: 150, wait: 900, run: () => { const t = W.town(), c = W.fire(t); W.folk(t).filter(p => G.sideOf(p)).concat(W.folk(t).filter(p => !G.sideOf(p))).slice(0, 12).forEach((p, i) => { W.put(p, c.x - 5 + (i % 6) * 2, c.y + 2 + Math.floor(i / 6) * 1.6, { type: 'x', steps: [['pose', ['stand', 'talk', 'stand', 'think', 'dance', 'sit'][i % 6], 999]] }); p.dir = i % 4; }); return { x: c.x, y: c.y + 1.5 }; } },
  speech: { t: 170, wait: 2600, run: () => { const t = W.town(), s = G.sidesIn(t)[0], h = s && G.headOfSide(s, t), c = W.fire(t); if (s) W.meet(t, { kind: 'speech', how: 'sit', by: h.id, side: s.id, label: 'Saying what has to be said' }, 18); return { x: c.x, y: c.y + 1.5 }; } },
  count: { t: 160, wait: 1500, run: () => { const t = W.town(), c = W.fire(t), m = W.meet(t, { kind: 'count', how: 'count', label: 'Dropping a pebble in a jar' }, 5); W.folk(t).slice(5, 16).forEach(p => m.who.push(p.id)); return { x: c.x, y: c.y + 1 }; } },
  circle: { t: 344, wait: 1500, run: () => { const t = W.town(), c = W.fire(t); G.S.builds = G.S.builds.filter(b => !(b.k === 'campfire' && b.town === t.id)); G.refreshGrid(); W.meet(t, { kind: 'circle', how: 'sit', label: 'Sitting in the circle' }, 14); return c; } },
  sit: { t: 150, wait: 1500, run: () => { const t = W.town(), c = W.fire(t); W.meet(t, { kind: 'sit', how: 'sit', label: 'Sitting down, and not working' }, 14); return c; } },
  fists: { t: 150, wait: 1500, run: () => { const t = W.town(), c = W.spot(t); W.fray(t, 'fists', [[-0.55, 0, 1.1, 0]], c.x, c.y); return c; } },
  brawl: { t: 150, wait: 1700, run: () => { const t = W.town(), c = W.spot(t); W.fray(t, 'brawl', [[-2.6, -0.4, 1.1, 0], [0.9, -0.9, 1.1, 0.1], [-0.8, 1.2, 1.1, 0], [2.4, 1.1, 0, 1.1]], c.x, c.y); return c; } },
  flag: { t: 150, wait: 1200, run: () => { const t = W.town(); return W.fire(t); } },
  idol: { t: 150, wait: 1200, run: () => { const t = W.town(), b = W.idol(t, { theme: 'flame', stage: 1, who: null, gifts: 2 }); window.IDOL = b; return { x: b.x + 0.5, y: b.y }; } }
};

(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: +o.w, height: +o.h } }), errors = new Set(), text = fs.readFileSync(save, 'utf8'); fs.mkdirSync(out, { recursive: true });
  p.on('pageerror', e => errors.add(e.message + ' ' + (e.stack || '').split('\n').slice(1, 3).join(' '))); p.on('console', m => { if (/error|warn/.test(m.type()) && !/ERR_FILE|Failed to load/.test(m.text())) errors.add(m.text()); });
  await p.goto('file://' + path.join(__dirname, '..', 'index.html')); await p.waitForTimeout(500);
  await p.evaluate(standIns); await p.evaluate(inPage);
  const load = () => p.evaluate(s => { const q = JSON.parse(s); G.game.importText(typeof q === 'string' ? q : s); G.game.setSpeed(1); G.ui && G.ui.close && G.ui.close(); }, text);
  const shot = name => p.screenshot({ path: path.join(out, name + '.png') });
  const list = o.only ? o.only.split(',') : Object.keys(SCENES).concat('map');

  if (+o.fps) { await load(); await p.waitForTimeout(1500); console.log(JSON.stringify(await fps(p), null, 1)); console.log([...errors].join('\n') || 'no errors'); await b.close(); return; }
  for (const name of list) {
    const s = SCENES[name]; if (!s) continue;
    for (const [season, night] of o.all ? [[1, 0], [1, 1], [3, 0], [3, 1]] : [[+(o.season || 1), +(o.night || 0)]]) for (const zoom of o.zoom.split(',')) {
      await load(); await p.evaluate(([n, t]) => { W.season(n); W.sky(); W.at(t); }, [season, night ? 420 : s.t]);
      const at = await p.evaluate(s.run); await p.evaluate(([a, z]) => G.view.goTo(a.x, a.y, { zoom: z, ms: 1 }), [at, +zoom]);
      await p.waitForTimeout(s.wait + (season !== 1 ? 900 : 0)); await shot(name + '-' + ['spring', 'summer', 'autumn', 'winter'][season] + (night ? '-night' : '') + '-z' + zoom);
      if (name === 'idol') for (const [k, look, state] of [['greater', { theme: 'flame', stage: 3, who: null, gifts: 6 }, 0], ['toppled', { theme: 'flame', stage: 3, who: null, gifts: 6 }, 2]]) { await p.evaluate(([l, st]) => { Object.assign(window.IDOL.look, l); window.IDOL.state = st; }, [look, state]); await p.waitForTimeout(700); await shot('idol-' + k + '-z' + zoom); }
    }
  }
  if (list.includes('map')) {
    const down = async n => { for (let i = 0; i < n; i++) { await p.evaluate(() => G.view.zoomBy(-1)); await p.waitForTimeout(520); } };
    await load(); await p.waitForTimeout(900); for (let i = 0; i < 6 && !(await p.evaluate(() => G.far.on)); i++) await down(1);
    await p.waitForTimeout(700); await shot('map-near'); await down(2); await p.waitForTimeout(1200); await shot('map'); await down(5); await p.waitForTimeout(2600); await shot('globe');
  }
  console.log([...errors].join('\n') || 'no errors'); await b.close();
})();

/* Everything on and everything off, in turns, so that whatever else the computer is doing hits both alike. The median of what one picture of the world takes says
   more than the number of frames when others are at work on the same machine. */
async function fps(p) {
  return p.evaluate(async () => {
    const res = {}, V = G.view, more = V.more, ribbon = G._.ribbonOf, draw = V.draw; let times = null;
    V.draw = function (a, b) { const t = performance.now(); draw(a, b); if (times) times.push(performance.now() - t); };
    const run = ms => new Promise(done => { let n = 0; const t0 = performance.now(); (function f() { n++; const t = performance.now() - t0; if (t > ms) done(n / t * 1000); else requestAnimationFrame(f); })(); });
    const t = W.town(), c = W.fire(t), set = (way, speed) => {
      G.game.setSpeed(speed); V.more = way === 'on' ? more : null; G._.ribbonOf = way === 'on' ? ribbon : null; V.goTo(c.x, c.y, { zoom: 3, ms: 1 });
      if (speed === 1) { W.at(150); W.meet(t, { kind: 'sit', how: 'sit' }, 20); W.fray(t, 'brawl', [[-2.6, 3, 1.1, 0], [0.9, 3.4, 1.1, 0.1], [2.4, 4.4, 1.1, 0]], c.x, c.y); }
    };
    for (const way of ['on', 'off']) { set(way, 30); await run(4000); }                  // every picture has been made once
    for (const speed of [1, 30]) {
      const sum = { on: { f: 0, t: [] }, off: { f: 0, t: [] } }, rounds = speed === 1 ? 4 : 6;
      for (let round = 0; round < rounds; round++) for (const way of round % 2 ? ['off', 'on'] : ['on', 'off']) { set(way, speed); times = null; await run(500); times = sum[way].t; sum[way].f += await run(1500) / rounds; times = null; }
      for (const way in sum) { const l = sum[way].t.sort((a, b) => a - b), at = q => l[Math.floor(l.length * q)].toFixed(2); res['speed ' + speed + ', ' + way] = sum[way].f.toFixed(1) + ' frames a second, one takes ' + at(0.5) + ' ms (median), ' + at(0.9) + ' ms (nine of ten)'; }
    }
    V.more = more; G._.ribbonOf = ribbon; V.draw = draw; return res;
  });
}
