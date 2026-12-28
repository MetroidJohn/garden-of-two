/* how people walk, measured over days lived one by one:   node tools/ways-run.js <js folder> <new | world file> <days> [shake] [cpu seconds]
   Prints one line of JSON: tiles walked per person and day, how far the ways are from the straight ones, food, things, hunger, time per tick, and who got lost.
   With the same world and another `shake` the same days are lived a little differently. tools/ways-sheet.js draws the same days. */
'use strict';
const path = require('path'), fs = require('fs'), [J, from, days, shake, limit] = process.argv.slice(2);
for (const f of fs.readdirSync(path.resolve(J)).sort()) if (/^([0-4]\d|50)-.*\.js$/.test(f)) require(path.resolve(J, f));
const DAY = G.C.DAY, cpu0 = process.cpuUsage().user, cpu = () => (process.cpuUsage().user - cpu0) / 1e6;
if (from === 'new') G.newWorld({ seed: (1 + (+shake || 0)) * 7919, her: 'Wren', him: 'Ash' }); else { const text = fs.readFileSync(path.resolve(from), 'utf8'), o = JSON.parse(text); G.unpack(typeof o === 'string' ? o : text); G.S.rng = (G.S.rng + (+shake || 0) * 7919) | 0; }
G.S.flow = 1; const S = G.S; while (S.tick % DAY) G.tick(); G.tick();
const o = { days: 0, body: 0, walked: 0, food: 0, brought: 0, made: 0, firsts: 0, built: 0, hungry: 0, thirsty: 0, cold: 0, sick: 0, died: 0, lost: 0, found: 0, searched: 0, stood: 0 }, ways = [], open = new Map(), was = new Map(), kinds = {}, tale = [], gone = new Map(); let all = 0, ruler = 0, still = 0;
if (G._.sideways) { const plain = G._.sideways; G._.sideways = p => { const w = plain(p); if (w) kinds[w.k] = (kinds[w.k] || 0) + 1; return w; }; }
G.on('lost', e => { if (!e.what || !e.p) return; if (e.what === 'lost') gone.set(e.p.id, { t: G.S.tick, why: e.p.lost.why, name: e.p.name }); else if (gone.has(e.p.id)) gone.get(e.p.id)[e.what] = e.by ? 1 : 0; });
G.on('made', () => o.made++); G.on('new', () => o.firsts++); G.on('death', () => o.died++); G.on('lost', e => { if (o[e.what] !== undefined) o[e.what]++; });
const sites = () => S.builds.reduce((n, b) => n + (b.k === 'site' ? b.done || 0 : 1), 0), b0 = sites(), c0 = cpu(), t0 = S.tick; let busy = 0;
/* One way: from where somebody set out with a goal to where the walking ended. */
function close(id) { const w = open.get(id); open.delete(id); if (!w || w.pts.length < 6) return; const [ax, ay] = w.pts[0], [bx, by] = w.pts[w.pts.length - 1], dx = G.dx(ax, bx), dy = by - ay, l = Math.hypot(dx, dy); if (l < 6) return; let sum = 0, most = 0; w.pts.forEach(([x, y]) => { const off = Math.abs(G.dx(ax, x) * dy - (y - ay) * dx) / l; sum += off; most = Math.max(most, off); }); ways.push([l, w.len, sum / w.pts.length, most]); }
while (S.tick < t0 + days * DAY && cpu() - c0 < (+limit || 50)) {
  const a = process.cpuUsage(); G.tick(); const b = process.cpuUsage(a); busy += b.user + b.system;
  for (const [id, g] of gone) { const p = G.byId(S.people, id); if (!p || !(p.lost && p.lost.why)) { tale.push(g.why + ' ' + (S.tick - g.t) + (g.found ? ' found' : g.searched ? ' searched' : '') + ' food ' + (p ? Math.round(p.need.food) : 'dead')); gone.delete(id); } }
  for (const p of S.people) {
    if (p.act && p.act.halt) still++;
    if (p.at) { close(p.id); continue; } const q = was.get(p.id) || {}, d = G.dist(p.px === undefined ? p.x : p.px, p.py === undefined ? p.y : p.py, p.x, p.y), s = p.act && p.act.steps && p.act.steps[p.act.i], go = s && s[0] === 'go' && G.age(p) >= 4 ? s[1] + ',' + s[2] + ':' + p.act.i : null;
    o.body++; if (d < 3) o.walked += d; if (d > 0.05 && d < 3) { const g = Math.atan2(p.y - p.py, G.dx(p.px, p.x)) / (Math.PI / 4), e = Math.abs(g - Math.round(g)); all += d; if (e < 0.03) ruler += d; } const f = p.carry && G.item(p.carry.id); if (q.n && (!p.carry || p.carry.id !== q.id) && G.item(q.id) && G.item(q.id).food) o.brought += q.n * G.item(q.id).food; if (q.n && !p.carry) o.food += 0;
    was.set(p.id, { id: p.carry && p.carry.id, n: p.carry && !p.carry.parts ? p.carry.n : 0 });
    if (p.need.food < 20) o.hungry++; if (p.need.water < 20) o.thirsty++; if (p.need.warm < 25) o.cold++; if (p.sick) o.sick++;
    const w = open.get(p.id); if (w && w.go !== go) close(p.id); if (go) { const v = open.get(p.id); if (!v) open.set(p.id, { go, pts: [[p.x, p.y]], len: 0 }); else if (d > 0.001) { v.pts.push([p.x, p.y]); v.len += d; } }
  }
}
const D = (S.tick - t0) / DAY, per = o.body / DAY, mean = k => ways.reduce((n, w) => n + w[k], 0) / Math.max(1, ways.length), r = (v, n) => +v.toFixed(n === undefined ? 1 : n);
console.log(JSON.stringify({ days: r(D), people: r(per / D), tiles: r(o.walked / per), ways: ways.length, longer: r(ways.reduce((n, w) => n + w[1], 0) / ways.reduce((n, w) => n + w[0], 0), 3), off: r(mean(2), 2), widest: r(mean(3), 2), food: r(o.brought / per), made: r(o.made / per, 2), firsts: o.firsts, built: r((sites() - b0) / D, 2), hungryH: r(o.hungry / per / 20, 2), thirstyH: r(o.thirsty / per / 20, 2), coldH: r(o.cold / per / 20, 2), sickH: r(o.sick / per / 20, 2), died: o.died, lost: o.lost, searched: o.searched, found: o.found, ms: r(busy / 1000 / (S.tick - t0), 3), ruler: r(100 * ruler / all, 0), trails: S.towns.reduce((n, t) => n + (t.map || S.map).wear.reduce((k, w) => k + (w >= 90 && w < 254 ? 1 : 0), 0), 0), still: r(still / per / 10, 1), kinds, tale }));
