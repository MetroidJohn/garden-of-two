/* The switch in the menu, and dreams that sway people.   node tests/war-switch.js save-with-a-fight.txt */
'use strict';
const path = require('path'), fs = require('fs'), assert = require('assert'), J = path.join(__dirname, '../js');
for (const f of fs.readdirSync(J).sort()) if (/^([0-4]\d|50)-.*\.js$/.test(f)) require(path.join(J, f));
const text = JSON.parse(fs.readFileSync(process.argv[2], 'utf8')), open = () => { G.newWorld({ seed: 1 }); G.unpack(text); };
open(); assert(G.warsNow().length, 'this world is not at war'); const name = G.warsNow()[0].war.name; let began = 0; G.on('war', e => { if (e.what === 'begins') began++; });
G.allowWars(false); assert(!G.warsNow().length && !G.warsAllowed()); console.log('off:', G.S.log.filter(e => e.kind === 'peace').pop().text);
const t = G.pack(); G.unpack(t); assert(!G.warsAllowed(), 'the switch must be remembered'); for (let i = 0; i < 3840 * 6; i++) G.tick(); assert.strictEqual(began, 0); assert(!G.S.people.some(p => p.armed), 'somebody is still armed'); console.log('six years later:', G.S.people.length, 'people, no war');
G.allowWars(true); assert(G.warsAllowed());
/* the same world twice: once left alone, once with a dream of peace for two people in the more tired town */
function until(dream) { open(); const tie = G.warsNow()[0], a = G.town(tie.a), b = G.town(tie.b), t0 = G.S.tick; if (dream) [a, b].forEach(t => G.S.people.filter(p => p.town === t.id && !p.guest && !p.at && G.age(p) >= 20).slice(0, 2).forEach(p => G.sendDream(p, dream))); while (tie.war && G.S.tick - t0 < 3840 * 9) G.tick(); return Math.round((G.S.tick - t0) / 480); }
const plain = until(null), peace = until('Please make peace with them'), more = until('Attack them. Revenge!'); console.log(`${name}: ${plain} more days when left alone, ${peace} after a dream of peace, ${more} after a dream of revenge`);
assert(G.S.log.some(e => /clenched hands|could not shake it off|By noon it was forgotten/.test(e.text))); console.log('Good.');
