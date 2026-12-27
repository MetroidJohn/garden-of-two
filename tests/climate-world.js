/* A world with towns wherever one wants them, for looking at climates. They are founded the way the game does it, by families who arrive (js/48-voyage.js).
   In Node:    const { world } = require('./climate-world.js'); world({ seed: 5, lats: [2, 50, -38], people: 8 })
   As a save:  node tests/climate-world.js out.txt lats=2,50,-38 people=8 eras=5 days=2 [year=30] [part=0.4: how far into the year] [known=ship,lantern]
   In a page:  add this file as a script; it adds G.climateWorld and nothing else. */
if (typeof require !== 'undefined' && typeof document === 'undefined' && !globalThis.G) { const path = require('path'); for (const f of require('fs').readdirSync(path.join(__dirname, '../js')).sort()) if (/^([0-4]\d|50)-.*\.js$/.test(f)) require(path.join(__dirname, '../js', f)); }
(function () {
  'use strict';
  /* The best camp in a land, or null: the same demands as in js/48-voyage.js, a little more modest. */
  function campIn(cx, cy) {
    const l = G.P.piece(cx, cy), t = l.t, w = l.w, h = l.h; let best = null, top = -1e9, green = 0, wet = 0;
    for (let i = 0; i < t.length; i++) { const k = t[i]; if (k < 3 || k === 9 || k === 11 || k === 12) green++; else if (k === 5 || k === 6) wet++; }
    if (green < t.length * 0.4 || wet < 40) return null;
    for (let y = 16; y < h - 16; y += 2) for (let x = 22; x < w - 22; x += 2) {
      let s = 0, d = 0; for (let j = -5; j <= 5 && s < 9; j++) for (let i = -6; i <= 6; i++) { const k = t[(y + j) * w + x + i]; if (k > 2 && k !== 11 && k !== 12) s += 3; else if (k === 2 || k === 12) s += 0.12; }
      if (s >= 9) continue; for (let j = -14; j <= 14; j += 2) for (let i = -14; i <= 14; i += 2) if (t[(y + j) * w + x + i] === 5) d++;
      if (!d) continue; s = -s + Math.min(d, 8) * 0.8 - (Math.abs(x - w / 2) / w + Math.abs(y - h / 2) / h) * 6; if (s > top) { top = s; best = { x, y }; }
    }
    return best;
  }
  /* The nearest land to the garden's meridian on that parallel where one could live. want: a kind of ground there should be a good deal of, such as 12 for jungle. */
  function siteAt(lat, want) {
    const P = G.P, cy = Math.floor(((0.5 - lat / 180) * P.H + P.TOP) / P.CH);
    for (let pass = 0; pass < 2; pass++) for (let k = 0; k < P.NX; k++) {
      const cx = ((k % 2 ? -(k + 1) / 2 : k / 2) % P.NX + P.NX) % P.NX; if (G.S.towns.some(t => Math.abs((t.cx || 0) - cx) < 3 && Math.abs((t.cy || 0) - cy) < 2)) continue;
      if (P.sea(cx * P.CW + 72, cy * P.CH + 40)) continue; if (want && !pass) { let n = 0; for (let i = 0; i < 15; i++) if (G.landAt((cx + (i % 5 + 0.5) / 5) * P.CW, (cy + (Math.floor(i / 5) + 0.5) / 3) * P.CH, 8) === want) n++; if (n < 8) continue; }
      const q = campIn(cx, cy); if (q) return { cx, cy, x: q.x, y: q.y };
    }
    return null;
  }
  const NAMES = 'Juma Ama Kofi Sade Tarik Leila Ravi Mina Oskar Freya Nils Ingrid Mateo Lucia Chen Mei Yaw Zola Emeka Nia Piotr Hana Luca Vera Tomas Elif Bao Suri Amon Kira Dario Noor Isak Tuva Remy Asha Pavel Rosa Hugo Lina Omar Maia Finn Edda Kai Yuna Jonas Ines Emil Thea Arvo Sofi Tadeo Alma Milo Runa Basil Dalia Anton Petra Viggo Salme Ilan Neta'.split(' ');
  let next = 0;
  function family(n) {                                                         // grown couples, and every third a child
    const out = []; while (out.length < n) { const kid = out.length > 3 && out.length % 3 === 2, i = next++, p = G.newPerson({ name: NAMES[i % NAMES.length] + (i >= NAMES.length ? ' ' + 'the Younger' : ''), sex: i % 2 ? 'f' : 'm', age: kid ? 5 + (i * 7) % 11 : 20 + (i * 5) % 19, x: 40, y: 40, from: 'traveler' }); out.push(p); }
    for (let i = 0; i + 1 < out.length; i += 3) { const a = out[i], b = out[i + 1]; if (G.age(a) >= 18 && G.age(b) >= 18 && a.sex !== b.sex) { a.mate = b.id; b.mate = a.id; a.bond[b.id] = b.bond[a.id] = 82; } } return out;
  }
  function found(lat, n, want) {
    const S = G.S, s = siteAt(lat, want); if (!s) return null; const P = G.P, x = P.wrap(s.cx * P.CW + s.x), y = s.cy * P.CH + s.y, crew = family(n), home = S.towns[0], before = S.towns.length;
    const t = { id: G.id(), k: 'walk', why: 'settle', home: home.id, to: null, crew: crew.map(p => p.id), st: 'out', exit: { x: 5, y: 5, w: 1, h: 1 }, legs: [{ sea: false, len: 2, pts: [x - 1, y, x, y] }], leg: 0, i: 0, x: x - 1, y, ship: null, cargo: { berry: 60, nut: 40, grain: 30, stick: 24, log: 16, stone: 16, fiber: 12, cord: 6, clay: 10, leaf: 20, bread: 20, hide_coat: 2, basket: 3, hand_axe: 2, stone_axe: 2, hoe: 2, sickle: 2, bow: 2 }, since: S.tick, until: 0, title: '', goal: { x, y, cx: s.cx, cy: s.cy, lx: s.x, ly: s.y }, sea: false, face: 1, news: [], len: 2 };
    Object.keys(t.cargo).forEach(k => { if (!G.item(k)) delete t.cargo[k]; });
    S.trips.push(t); crew.forEach(p => { p.town = home.id; p.at = t.id; p.act = null; p.in = null; }); G.folkChanged();
    const dark = G.darkness; G.darkness = () => 0; for (let i = 0; i < 20 && S.towns.length === before; i++) G.voyages(); G.darkness = dark;
    const town = S.towns[S.towns.length - 1]; return S.towns.length > before ? town : null;
  }
  /* o: seed, lats, people in each town, eras: what they know, houses: how many homes each town already has, want: {lat: kind of ground} */
  function world(o) {
    o = Object.assign({ seed: 5, lats: [], people: 6, eras: 4, houses: 2, want: {} }, o); next = 0; G.newWorld({ seed: o.seed * 7919, her: 'Wren', him: 'Ash' }); const S = G.S, by = S.people[0];
    Object.keys(G.INV).forEach(k => { const it = G.INV[k]; if (it.era <= o.eras && !it.war) S.known[k] = { tick: 0, by: by.id, byName: by.name, n: 1 }; }); (o.known || []).forEach(k => { S.known[k] = { tick: 0, by: by.id, byName: by.name, n: 1 }; });
    if (S.towns[0].known) S.towns[0].known = S.known; G.knowledgeChanged(); S.snowed = true;
    o.lats.forEach(l => { const t = found(l, o.people, o.want[l]); if (!t) console.log('nowhere to live at ' + l); });
    S.towns.forEach(t => { G.enterTown(t); if (S.known.shelf || 1) ['berry', 'nut', 'fruit'].forEach(k => { t.stock[k] = Math.max(t.stock[k] || 0, 40); }); const best = ['timber_house', 'brick_house', 'hut', 'lean_to'].find(k => S.known[k]); for (let i = 0; i < o.houses; i++) house(t, best); if (S.known.field) for (let i = 0; i < 2; i++) house(t, 'field'); });
    if (o.home) family(o.home).forEach((p, i) => { const c = S.towns[0].camp; p.town = S.towns[0].id; p.x = p.px = c.x + 0.5 + Math.cos(i) * 3; p.y = p.py = c.y + 1.5 + Math.sin(i) * 2; });      // more people for the garden
    G.folkChanged(); G.homesChanged = true; G.buildsChanged(); G.enterTown(S.towns[0]); return S;
  }
  function house(t, k) { const it = G.item(k), s = it && G.freeSpot(it.w, it.h, { on: 'land', near: t.camp, id: k, far: k === 'field' }); if (!s) return; G.S.builds.push({ id: G.id(), k, x: s.x, y: s.y, w: s.w || it.w, h: s.h || it.h, tick: G.S.tick, by: null, v: G.rnd(), state: 0, town: t.id }); G.buildsChanged(); }
  const all = { world, found, siteAt, family }; G.climateWorld = all;
  if (typeof module !== 'undefined') module.exports = all;
})();
if (typeof module !== 'undefined' && typeof require !== 'undefined' && require.main === module) {
  const path = require('path'), fs = require('fs'), [out, ...rest] = process.argv.slice(2), o = { lats: '2,50', people: 8, eras: 5, days: 1, seed: 5, houses: 2 }; rest.forEach(a => { const [k, v] = a.split('='); o[k] = isNaN(+v) ? v : +v; });
  const make = module.exports.world; o.lats = String(o.lats).split(',').map(Number); if (o.known) o.known = String(o.known).split(','); if (o.jungle !== undefined) o.want = { [o.jungle]: 12 };
  const S = make(o); if (o.year) { S.cal = [[0, (o.year - 1) * G.C.YEAR + Math.round((o.part || 0) * G.C.YEAR), 1]]; S.people.forEach(p => { p.born -= 0; }); G.emit('loaded'); }
  for (let i = 0; i < o.days * G.C.DAY; i++) G.tick(); fs.writeFileSync(out, G.pack()); console.log(G.stamp(), S.towns.map(t => t.name + ' ' + G.climateOf(t).lat + ' ' + G.climateOf(t).zone + ' ' + G.seasonWord(t) + ' ' + t.sky.kind).join('; '));
}
