/* Checks the conversations against design/TALK.md and prints samples.   node tools/talk-check.js [topic] [level] */
'use strict';
const fs = require('fs'), path = require('path'), root = path.join(__dirname, '..');
require(path.join(root, 'js/00-core.js')); require(path.join(root, 'js/45-talk.js'));
for (const f of fs.readdirSync(path.join(root, 'js')).sort()) if (/^46-talk/.test(f)) require(path.join(root, 'js', f));
const SLOTS = { rule: 'name', vote: 'name', law: 'law', town: 'town', row: 'town', tale: 'tale', war: 'town', fought: 'town', peace: 'town', idea: 'thing athing', help: 'thing athing part place', stuck: '', thanks: '', news_new: 'name thing athing', news_birth: 'baby name', news_death: 'dead', news_arrive: 'name', dream: 'dream', needs: '', sweet: 'you', pair: 'you', teach: 'thing part tool', story: 'thing name', kids: '', kid_adult: 'you', welcome: 'you', spring: '', summer: '', autumn: '', winter: '', rain: '', night: '', meal: 'food', work: 'thing', child_expected: '', faith: 'faith tenet', doubt: 'faith', rite: 'faith rite',
  yes_own1: '', yes_own2: '', no_own1: '', no_own2: '', yes_open1: '', yes_open2: '', no_open1: '', no_open2: '', yes_new1: '', yes_new2: '', no_new1: '', no_new2: '', yes_peace1: '', yes_peace2: '', no_peace1: '', no_peace2: '', yes_free1: '', yes_free2: '', no_free1: '', no_free2: '', yes_earth1: '', yes_earth2: '', no_earth1: '', no_earth2: '', yes_sky1: '', yes_sky2: '', no_sky1: '', no_sky2: '',
  storm: '', blizzard: '', fog: '', heat: '', wind: '', wet: '', dry: '', line: '',
  side: 'side', mood: 'name', grudge: 'name', insult: '', sorry: '', feud: 'side', idol: 'idol', promise: 'name', right_care: '', right_whole: '', right_divine: '', right_hidden: '', right_duty: '', right_fair: '', right_own: '', guilt: '', omen: '', whisper: 'name', cause: 'goal', life: 'goal' };
SLOTS.how = SLOTS.hush = 'thing athing town';
'comet eclipse redmoon shower lights'.split(' ').forEach(k => { SLOTS['heaven_' + k] = 'sign'; }); SLOTS.sign = 'sign';          // js/46-talk-sky.js
Object.assign(SLOTS, { beast_lost: 'beast' }); 'wolf wild dog goat milk horse born new breed hay'.split(' ').forEach(k => { SLOTS['beast_' + k] = ''; });          // js/46-talk-herds.js
Object.assign(SLOTS, { wild_near: '', wild_hurt: '', wild_tell: '', wild_won: '' });          // js/46-talk-wild.js
SLOTS.wheels_race = SLOTS.wheels_ride = '';          // js/46-talk-wheels.js
Object.assign(SLOTS, { short: 'x', digthere: 'x town', dighere: 'x town' });      // js/46-talk-scarce.js
Object.assign(SLOTS, { bare: 'x', leavesome: 'x', sowing: 'x', greener: 'x town' });      // js/46-talk-land.js
Object.assign(SLOTS, { treaty: 'town', theybroke: 'town', webroke: 'town', guest: 'town name', border: 'town x', gate: 'town', lastword: 'town', table: 'town', chamber: 'town', paper: 'x' });      // js/46-talk-diplomacy.js
Object.assign(SLOTS, { field: 'place town' });      // js/46-talk-meeting.js
const WANTS = 'carry food warmth rest gather craft joy health learn store travel love wonder'.split(' ');
const FILL = { thing: 'basket', athing: 'a basket', part: 'reeds', beast: 'Button', tool: 'rock knife', place: 'by the river', name: 'Zola', me: 'Ash', you: 'Wren', baby: 'Mina', dead: 'Orin', kid: 'Tavi', dream: 'a log that carried him over the river', food: 'stew', side: 'the Open Door', idol: 'the Grandmother of Bark', goal: 'peace with Heronsmere' };
Object.assign(SLOTS, { woe_now: 'what', woe: 'woe big' }); Object.assign(FILL, { what: 'the flood', woe: 'the Long Minute', big: 'the wall walked across the room' });
const bad = [], seen = new Map(); let total = 0, lines = 0;
Object.assign(SLOTS, { life: 'goal', life_yes: 'goal', life_no: 'goal' }); FILL.goal = FILL.goal || 'to see the sea';
const [only, onlyLevel] = process.argv.slice(2);
'care whole divine hidden duty fair own'.split(' ').forEach(k => { SLOTS['right_' + k] = ''; }); Object.assign(SLOTS, { guilt: '', omen: 'omen', whisper: 'name', gossip: 'name' });      // js/46-talk-morals.js
'deal_days deal_yes deal_thing deal_coins deal_favor deal_gift deal_no deal_late learn_ask deal_talk'.split(' ').forEach(k => { SLOTS[k] = 'wish pay offer job ajob aold can todo what o x n name'; });          // js/46-talk-trades.js
Object.assign(FILL, { wish: 'a chair', pay: 'two loaves of bread', offer: 'a week in the field', job: 'builder', ajob: 'a builder', aold: 'an old builder', can: 'build', todo: 'the roof', o: 'Una', x: 'a chair', n: 'three' });
'yes soon now half days no better both gone deal'.split(' ').forEach(k => { SLOTS['gear_' + k] = 'tool a_tool is it pay'; }); Object.assign(FILL, { tool: 'the copper axe', a_tool: 'a copper axe', is: 'is', it: 'it', pay: 'three eggs' });          // js/46-talk-gear.js
Object.assign(SLOTS, { bees: '', nobees: '', swarm: '', stung: '', sprout: '', treefall: '' });          // js/46-talk-nature.js
Object.assign(SLOTS, { farstone: '', below: 'mine t' }); FILL.mine = 'the Deep Cellar'; FILL.t = 'the garden';                                  // js/46-talk-dig.js
function check(name, levels, slots, least) {
  if (!Array.isArray(levels) || levels.length !== 6) { bad.push(`${name}: needs 6 levels, has ${levels && levels.length}`); return; }
  levels.forEach((list, lv) => {
    if (list.length < least) bad.push(`${name} level ${lv}: ${list.length} conversations, at least ${least} wanted`);
    list.forEach((c, i) => {
      total++;
      if (c.length < 2 || c.length > 5) bad.push(`${name} level ${lv} #${i}: ${c.length} lines`);
      c.forEach(s => {
        lines++;
        for (const m of s.matchAll(/\{(\w+)\}/g)) if (!slots.concat(['me', 'you']).includes(m[1])) bad.push(`${name} level ${lv} #${i}: slot {${m[1]}} not allowed here`);
        const n = s.replace(/\{\w+\}/g, 'xxxxxxxxxx').length, max = lv < 2 ? 40 : 60; if (n > max) bad.push(`${name} level ${lv} #${i}: ${n} long (max ${max}): ${s}`);
        if (/\u2014|\u2013| - /.test(s)) bad.push(`${name} level ${lv} #${i}: dash: ${s}`); if (lv > 1 && /!/.test(s)) bad.push(`${name} level ${lv} #${i}: exclamation mark: ${s}`);
      });
      const key = c.join('|'); if (seen.has(key)) bad.push(`${name} level ${lv} #${i}: same as ${seen.get(key)}`); seen.set(key, `${name} level ${lv}`);
    });
    if ((!only || only === name) && (onlyLevel === undefined || +onlyLevel === lv)) { const c = list[(lv * 7) % list.length]; console.log(`${name} ${lv}: ` + c.map((s, i) => (i % 2 ? 'B ' : 'A ') + s.replace(/\{(\w+)\}/g, (m, k) => FILL[k] || m)).join('  /  ')); }
  });
}
for (const t in G.TALK) if (t === 'needs') WANTS.forEach(w => check('needs.' + w, G.TALK.needs[w], [], 2)); else if (SLOTS[t] === undefined) bad.push(`unknown topic ${t}`); else check(t, G.TALK[t], SLOTS[t].split(' ').filter(Boolean), 2);
console.log(`\n${total} conversations, ${lines} lines. Topics there: ${Object.keys(G.TALK).join(', ')}`);
if (bad.length) { console.log(bad.length + ' problem(s):'); bad.slice(0, 60).forEach(b => console.log('  ' + b)); process.exitCode = 1; } else console.log('No problems.');
