/* A hundred everyday sentences, whispered to real people: does everybody answer, do something about it soon, or say why not?   node tests/hints-test.js [from=world.txt] [show=1] [part=1/2] */
'use strict';
const path = require('path'), fs = require('fs'), assert = require('assert'), o = {}; process.argv.slice(2).forEach(a => { const i = a.indexOf('='); o[a.slice(0, i)] = a.slice(i + 1); });
for (const f of fs.readdirSync(path.join(__dirname, '../js')).sort()) if (/^([0-4]\d|50)-.*\.js$/.test(f)) require(path.join(__dirname, '../js', f));
const L = `Make friends with Wren
Go talk to your neighbor
Find a wife
You should get married
Have a baby
Have more children
Go fishing
Learn to fish
Plant more trees
Plant some flowers
Build me a statue
Build a wall around the town
Build a bigger house
Build a castle
Build a road to the next town
Make a sword
Make weapons
Invent something new
Invent electricity
Invent the car
Discover fire
Keep the fire burning
Gather firewood
Do not let the fire go out
Light the fire again
Go explore the world
Go west
Find gold
Dig for gold
Dig a mine
Start a war with the next town
Attack Windhollow
Make peace
Stop fighting
Be the leader
Become king
You should be the leader of this town
Overthrow the leader
Make a new law
No more stealing
Start a religion
Believe in God
Pray more
Worship the sun
Worship me
Move to another town
Found a new town
Leave this place
Be nicer to people
Be kind
Don't be sad
Cheer up
Eat something
Drink some water
Go to sleep
Take a rest
Take a bath
Work harder
Get a job
Become a builder
Become a doctor
Trade with the others
Make more food
Hunt a deer
Get more wood
Chop down trees
Save the stones
Teach your kids
Teach the children to read
Learn to read
Write a book
Sing a song
Dance
Throw a party
Have fun
Say hi to me
I am watching you
Who are you
Hello
Love each other
Kill the leader
Steal some food
Break up with him
Forgive him
Get revenge
Look at the stars
Go to the moon
Build a boat and sail across the sea
Build a bridge over the river
Build a school
Build a hospital
Get a dog
Tame a wolf
Protect the town
Watch out for the volcano
Leave before the storm comes
Store food for the winter
It will be cold soon
You need a basket
Use the axe
Unite the towns
Create a country
Make an alliance with the others
Write a law against war
Build an idol
Make a statue of a wolf
Do a backflip
Tell a joke
Give Remi a present
We need more tools
Build a mine
Make me a sandwich
Plant an apple tree
Protect the animals
Bring peace to the world
Just relax
What do you want?
You will die tomorrow
asdf qwer`.split('\n'), DAY = G.C.DAY, near = path.join(__dirname, 'worlds/w5.txt'), from = o.from || (fs.existsSync(near) ? near : null), count = {}, rows = []; let raw = null;
if (from) { const t = fs.readFileSync(from, 'utf8'), q = JSON.parse(t); raw = typeof q === 'string' ? q : t; } else { G.newWorld({ seed: 7, her: 'Wren', him: 'Ash' }); G.S.flow = G.C.LEAP; while (G.date().year < 45) G.tick(); G.packMinds && G.packMinds(); const t = G.pack(); raw = typeof t === 'string' ? t : JSON.stringify(t); }
const [a, b] = (o.part || '1/1').split('/').map(Number), list = L.filter((s, i) => i % b === a - 1), BAD = /undefined|NaN|\{\w*\}|null|!|\u2014/;
let k = 0; while (k < list.length) {
  G.unpack(raw); G.S.flow = 1; const S = G.S, grown = S.people.filter(p => !p.at && !p.guest && !p.leaving && G.age(p) >= 18 && G.age(p) < 62 && !p.sick), n = Math.min(20, grown.length), part = list.slice(k, k + n), used = new Set(); k += n;
  const use = part.map((s, i) => { let j = (i * 3) % grown.length; while (used.has(j)) j = (j + 1) % grown.length; used.add(j); const q = grown[j]; q.dream = null; q.hint = null; q.need.food = q.need.water = 90; G.sendDream(q, s); return { s, p: q, t0: S.tick }; });
  for (let i = 0; i < DAY * 2.6; i++) { G.tick(); if (i === DAY) { const keep = use.map(u => JSON.stringify([u.p.dream, u.p.hint, u.p.whispers])); G.packMinds && G.packMinds(); const t = G.pack(); G.unpack(typeof t === 'string' ? t : JSON.stringify(t)); use.forEach((u, x) => { u.p = G.byId(G.S.people, u.p.id) || u.p; if (u.p.died === undefined) assert.strictEqual(JSON.stringify([u.p.dream, u.p.hint, u.p.whispers]), keep[x], 'not the same after loading: ' + u.s); }); } }
  use.forEach(u => { const d = u.p.dream || {}, st = d.state !== 'dreamt' ? 'asleep' : d.st || 'NONE'; count[st] = (count[st] || 0) + 1; [d.saw, d.reply, d.did].forEach(s => { if (s) assert(!BAD.test(s.replace(u.s, '')), u.s + ': ' + s); }); if (d.st) assert(d.did, 'nothing came of it, and nobody says why: ' + u.s); rows.push(`${(d.hint || {}).k || '-'}`.padEnd(9) + u.s.padEnd(36) + st.padEnd(6) + (d.reply || '') + ' | ' + (d.did || '')); });
}
if (o.show) console.log(rows.join('\n')); const good = (count.done || 0) + (count.now || 0); console.log(`${list.length} sentences: ${JSON.stringify(count)}`); assert(!count.NONE, 'some led to nothing at all'); assert(good >= list.length * 0.72, 'too few of them lead to something: ' + good); assert((count.no || 0) >= 1, 'nobody ever says no');
/* what a few of them must be understood as */
const p = G.S.people.find(q => !q.at && G.age(q) > 20), is = (s, k) => { const h = G.hintOf(s, p); assert.strictEqual(h && h.k, k, s + ' is taken for ' + (h && h.k)); };
[['go fishing', 'fish'], ['Have a baby', 'baby'], ['hello', 'hello'], ['who are you?', 'hello'], ['what do you want', 'ask'], ['be kind', 'kind'], ['chop wood', 'fetch'], ['throw a party', 'party'], ['become a doctor', 'job'], ['take the axe', 'take'], ['Build a wall', null], ['Make peace with them', null], ['plant more trees', 'odd']].forEach(q => is(q[0], q[1])); console.log('Everybody has an answer.');
