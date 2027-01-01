/* A new day is lived in pieces, so that a picture can be drawn in between (js/50-sim.js, G._.tickOn): is it the same day, is no piece as long as the whole morning was, and is nothing left half done?
     node tests/pieces-of-day-test.js [world.txt] */
'use strict';
const path = require('path'), fs = require('fs'), cp = require('child_process'), J = path.join(__dirname, '..', 'js');
for (const f of fs.readdirSync(J).sort()) if (/^([0-4]\d|50)-.*\.js$/.test(f)) require(path.join(J, f));
const args = process.argv.slice(2), mode = args[0] === '--run' ? args[1] : '', file = (mode ? args[2] : args[0]) || path.join(__dirname, 'worlds', 'y91b.txt');
G.strict = true; const q = JSON.parse(fs.readFileSync(file, 'utf8')); G.unpack(typeof q === 'string' ? q : JSON.stringify(q)); G.S.flow = 1; G.C.STEPS = 2;
const S = G.S, now = () => Number(process.hrtime.bigint()) / 1e6;

if (mode) {                                                                    // one day and a morning, in a process of its own: the same beginning for everybody
  let worst = 0, most = 0, n = 0, t0, step = 0, parts = 0; const dawn = Math.floor(S.tick / 480) * 480 + 480, end = dawn + 60;
  while (S.tick < end) {
    if (mode === 'whole') { t0 = now(); G.tick(); if (S.tick >= dawn) worst = Math.max(worst, now() - t0); continue; }
    t0 = now(); const over = G._.tickOn(); if (S.tick >= dawn) worst = Math.max(worst, now() - t0); parts++; if (!over) { if (G.hereTown().id !== G.focus) throw new Error('a picture would be drawn with another town at hand than the one in view'); n++; }
    if (over) { most = Math.max(most, parts); parts = 0; }
  }
  G._.finish(); console.log(JSON.stringify({ same: G.sameness(), worst, n, most })); process.exit(0);
}
let bad = 0; const check = (ok, what) => { console.log((ok ? 'ok   ' : 'BAD  ') + what); if (!ok) bad++; }, run = m => JSON.parse(cp.execFileSync(process.execPath, [__filename, '--run', m, file], { encoding: 'utf8' }).trim().split('\n').pop());
const l = [0, 1, 2].map(() => [run('whole'), run('pieces')]), least = i => Math.min(...l.map(r => r[i].worst)), whole = least(0), piece = least(1);
check(l.every(r => r[0].same === l[0][0].same && r[1].same === l[0][0].same), 'a day in pieces is the same day, to the letter');
check(l[0][1].n > S.towns.length * 12 && l[0][1].most > 8, l[0][1].n + ' times a picture could be drawn in between, in one step up to ' + l[0][1].most);
check(piece < Math.max(60, whole / 2), 'the longest piece takes ' + piece.toFixed(0) + ' ms, the longest whole step ' + whole.toFixed(0));          // generous: other programs may be running

/* Whoever writes the world down in the middle of a step gets a whole one. */
while (!G._.halfway()) G._.tickOn(); const text = G.pack(); check(!G._.halfway() && text.length > 1000, 'writing the world down brings the step to its end first');
while (!G._.halfway()) G._.tickOn(); G.unpack(text); check(!G._.halfway(), 'another world does not go on with the step of the last one'); G.tick(); check(G.S.people.length > 0, 'and lives');

/* One number for the whole world, at once and in pieces. */
{ let r, n = 0; const g = G._.samenessOn(), a = G.sameness(); do { r = g.next(); n++; } while (!r.done); check(r.value === a && n > 50, 'the number of the world is the same in ' + n + ' pieces'); }

/* Ways: what has been looked at from a place is not looked at again, and the way is the same as for somebody who comes fresh. */
{
  const P = G.P, c = G.S.towns[0], o = P.originOf(c.id), x = o.x + c.camp.x + 0.5, y = o.y + c.camp.y + 0.5, goals = []; for (let i = 0; i < 12; i++) goals.push([P.wrap(x + Math.cos(i * 0.9) * 900), y + Math.sin(i * 0.9) * 900]);
  const was = G.landAt; let asked = 0; G.landAt = function (a, b, s) { asked++; return was(a, b, s); };
  const first = goals.map(g => JSON.stringify(G.wayOver(x, y, g[0], g[1], false))), one = asked; asked = 0; const home = P.home.map;
  const again = goals.slice().reverse().map(g => { P.home.map = {}; G.wayOver(x + 1, y, x + 200, y, false); P.home.map = home; return JSON.stringify(G.wayOver(x, y, g[0], g[1], false)); }).reverse(), each = asked; G.landAt = was;
  check(first.join() === again.join(), 'the ways are the same whether the country is known or not, ' + first.filter(s => s !== 'null').length + ' of ' + first.length + ' goals can be reached'); check(one < each * 0.6, one + ' looks at the land instead of ' + each);
}
console.log(bad ? bad + ' bad' : 'all good'); process.exit(bad ? 1 : 0);
