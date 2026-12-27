/* A note from outside is dreamed whenever somebody rests: at night, during a nap, nodding off by the fire, on the road and at sea.
   node tests/rest-test.js [from=world-with-trips.txt] */
'use strict';
const path = require('path'), fs = require('fs'), assert = require('assert'), o = {}; process.argv.slice(2).forEach(a => { const i = a.indexOf('='); o[a.slice(0, i)] = a.slice(i + 1); });
for (const f of fs.readdirSync(path.join(__dirname, '../js')).sort()) if (/^([0-4]\d|50)-.*\.js$/.test(f)) require(path.join(__dirname, '../js', f));
const DAY = G.C.DAY, how = {}, waits = []; let byDay = 0, all = 0;
/* 1. twelve times a note in the morning: when does it arrive, and how do they rest then? */
for (let s = 1; s <= 12; s++) {
  G.newWorld({ seed: s * 7919, her: 'Wren', him: 'Ash' }); while (G.S.tick < DAY * (2 + s % 4) + 60 + s * 9) G.tick();
  const p = G.S.people[s % 2], d = G.sendDream(p, 'a basket would help you carry'), t0 = G.S.tick; let began = 0, ended = 0;
  for (let i = 0; i < DAY * 1.5 && !ended; i++) { G.tick(); if (!began && p.dream.state === 'dreaming') { began = G.S.tick; how[p.act && p.act.type] = (how[p.act && p.act.type] || 0) + 1; assert(p.pose === 'sleep', 'dreams with open eyes: ' + p.pose); if (began % DAY > 40 && began % DAY < G.C.NIGHT) byDay++; } if (p.dream.state === 'dreamt') ended = G.S.tick; }
  all++; assert(began && ended > began, 'the dream did not come: ' + d.state); assert(p.dream.saw, 'nobody knows what it was'); waits.push(began - t0); assert(ended - began >= 8, 'too short to be a dream: ' + (ended - began));
}
waits.sort((a, b) => a - b); console.log(`${all} notes sent in the morning: ${byDay} dreamed before the night, half of them within ${waits[6]} ticks. How: ${JSON.stringify(how)}`); assert(byDay >= all * 0.6, 'most of them should not have to wait for the night');
/* 2. sitting by the fire, in the shade, under the stars */
G.newWorld({ seed: 5 * 7919, her: 'Wren', him: 'Ash' }); while (G.S.tick < DAY * 6 + 200) G.tick();
for (const type of ['fireside', 'shade', 'stars', 'meet']) {
  let seen = 0, p = null, done = false;
  for (let go = 0; go < 6 && !done; go++) {                                   // somebody may be struck by an idea in the middle of it, or called away: then once more
    G.S.towns[0].sky = G.S.sky = { kind: 'clear', until: G.S.tick + DAY * 4 };          // nobody has to run from a storm just now
    p = G.S.people[0]; G.release(p); p.carry = null; p.dream = null; G.sendDream(p, 'be kind to each other'); p.dream.sent = G.S.tick; p.need.food = p.need.water = p.need.rest = 90; p.pose = 'sit'; p.act = { type, label: 'Sitting', steps: [['pose', 'sit', 60]], i: 0, n: 0 }; seen = 0;
    for (let i = 0; i < 80 && p.dream.state !== 'dreamt'; i++) { G.tick(); if (p.act && p.act.type !== type && p.dream.state === 'waiting') break; if (p.dream.state === 'dreaming') { seen++; assert.strictEqual(p.act.type, type); } } done = seen > 15 && p.dream.state === 'dreamt';
  }
  assert(done, type + ': ' + seen + ' ' + p.dream.state); assert(p.pose !== 'sleep', 'and wakes up again');
}
/* 3. on the road and at sea */
if (o.from) {
  const t = fs.readFileSync(o.from, 'utf8'), q = JSON.parse(t); G.unpack(typeof q === 'string' ? q : t); let n = 0, back = 0, far = null;
  for (let d = 0; d < 60 && !far; d++) { for (let i = 0; i < DAY && !far; i++) { G.tick(); const l = G.S.people.filter(p => p.at && G.trip(p.at) && G.trip(p.at).camp && G.date().t < 420 && !p.preg); if (l.length) far = l.slice(0, 3); } }          /* whoever has to spend a night out there: most ways take less than a day */
  if (far) { far.forEach(p => { p.dream = null; G.sendDream(p, 'come home soon'); }); for (let i = 0; i < DAY * 1.6; i++) { G.tick(); far.forEach(p => { if (p.at && p.dream.state === 'dreaming' && !p.sawIt) { p.sawIt = 1; n++; } if (p.dream.state === 'dreamt' && !p.told) { p.told = 1; back++; } }); } console.log(`${far.length} people on a journey: ${n} dreamed on the way, ${back} remember it.`); assert(n >= 1 && back >= 1, 'nobody dreams on the road'); far.forEach(p => { delete p.sawIt; delete p.told; }); }
  else console.log('nobody set out in these sixty days');
}
console.log('Dreams come wherever people rest.');
