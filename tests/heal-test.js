/* Who is hurt gets better, a little every day, and lends a hand as soon as it is possible. node tests/heal-test.js */
'use strict';
const path = require('path'), fs = require('fs'), assert = require('assert'), J = path.join(__dirname, '../js'); for (const f of fs.readdirSync(J).sort()) if (/^([0-4]\d|50)-.*\.js$/.test(f)) require(path.join(J, f)); G.strict = true; const DAY = 480;
const run = (health, steps) => {
  G.C.STEPS = steps; G.newWorld({ seed: 4 * 7919, her: 'Wren', him: 'Ash' }); G.S.flow = 1; while (G.S.tick < 3 * DAY + 70) G.tick(); const p = G.S.people[0], q = G.S.people[1], kinds = {}, tell = []; p.sick = G.S.tick + 3 * DAY; p.wound = G.S.tick; p.helped = false; p.health = health; G.release(p); let bed = 0, work = 0, n = 0;
  for (let i = 0; i < 2 * DAY * steps; i++) { G.tick(); if (G.S.tick % 1) continue; if (G.S.tick % DAY === 70) tell.push(Math.round(p.health)); const t = G.date().t; if (t > 60 && t < 260 && p.sick) { n++; if (p.pose === 'sleep') bed++; if (p.act && /gather|make|farm|fire|water/.test(p.act.type)) { work++; kinds[p.act.type] = 1; } assert(!p.act || !/^(build|explore|wreck|hunt)$/.test(p.act.type), 'too heavy: ' + (p.act && p.act.label)); } }
  return { p, q, tell, bed: bed / Math.max(1, n), work: work / Math.max(1, n), kinds: Object.keys(kinds), well: !p.sick };
};
for (const steps of [1, 8]) {
  const light = run(60, steps), bad = run(12, steps); console.log(`${steps} steps: lightly hurt ${light.tell.join(' > ')}, in bed ${(light.bed * 100).toFixed(0)} % of the day, at work ${(light.work * 100).toFixed(0)} % (${light.kinds.join(', ')}); badly hurt ${bad.tell.join(' > ')}, in bed ${(bad.bed * 100).toFixed(0)} %`);
  assert(light.tell[0] >= 60 && light.tell[1] > light.tell[0], 'it gets better'); assert(light.work > 0.08, 'and helps'); assert(light.bed < 0.5, 'not in bed all day'); assert(light.well, 'well again after two days'); assert(bad.tell[1] > 12 + 6, 'a bad wound heals as well'); assert(bad.bed > light.bed, 'and takes more rest');
}
/* a fever is not a wound */
const p = G.S.people[0]; p.wound = undefined; p.sick = G.S.tick + 2 * DAY; p.helped = false; assert(G._.mending(p).day < 0); p.helped = true; assert(G._.mending(p).day > 0); console.log('All good.');
