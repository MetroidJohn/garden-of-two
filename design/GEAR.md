# Things help whoever has them in hand

The person who asked for this game: "Make sure some items made are equipable to be benefited. Like baskets needs to be held in order for the npcs have the ability to carry more (whatever)." And: "To cut a tree down. Npc needs to equipe (or hold) the axe."

Today an invention helps everybody at once: as soon as there is a basket, all of them carry more, and one axe in the stores is swung by five people at the same time. From now on a thing helps the one who holds or wears it. js/43-gear.js, words in js/46-talk-gear.js, what one sees in js/62-people-art.js and js/78-gear-view.js, a section on the card of a person.

## What is there already

- `S.stock`: the stores of the town. `G.level(want)` (js/40-mind.js): the sum of all `fx` of what a town knows; used for carrying (`G.carryCap`), gathering, crafting and so on. `G.toolFor(role)`: the best tool in the stores for a job (chop, cut, mine, dig, hunt, fish, farm, reap, fight, smoke), shared by all. `useTool`: tools wear out.
- What people wear is theirs already: `p.wear`, `p.head`, `p.feet`. `p.tool`: what is drawn in their hand while they work. `p.carry` {id, n}. `p.umbrella`, ice skates (js/50-things.js, `G.hasThing(town, id)`). `p.own`: a few things that are really theirs (js/49-trades.js). `p.armed` in wars.
- How many of a thing a town keeps: js/40-mind.js, `keep(id, n, u)` (about one for every fourteen people, goods one for every nine).

## Data

- `p.gear` = {hand: id, back: id, belt: id, face: id}, each one piece taken out of the stores (or out of `p.own`), one at a time in each place; clothes, hats and shoes stay where they are now. `G.holds(p, id)`, `G.bestHeld(p, role)`, `G.gearOf(p)` = [{slot, id, theirs}] for the card and the picture, `G.inUse(t)` = {id: n}. Event 'gear' {p, id, slot, what: 'took' | 'put'}.
- As built (js/43-gear.js): two more places, `feet` (snowshoes, skis, skates, under the shoes) and `wrap` (mittens, a scarf); `p.gear.of` = {place: whose it is} for what is somebody's own, lent, or taken at night; `G.slotOf(id)` also answers for things that were made up later; `G.whoHas(t, id)`, `G.owned(id)` (stores and hands), `G.useOfGear(id)` ('read', 'light', 'thirst', 'way', 'heal', 'stick', 'snow', 'warm', 'build').
- **`G.toolFor(role)` and `G.carryCap(p)` are about whoever is acting.** While somebody chooses what to do (`G.choose`), they answer with what this person has or could take from the stores now; while somebody works, with what they really have in hand; outside of both, with what the town owns. `G.townTool(role)` always means the town. An act that names a tool in its steps ('pick', 'craft', 'hold', 'music') needs nothing else: the way to the stores is added by itself. An act with `set: {}` is left alone.
- `p.want`, `p.next`, `p.then`, `p.loot`, `p.lost`, `town.queue`, `town.kept`, `town.turns`, `town.miss`, `S.gearWays`: the head of js/43-gear.js says what is in them. Everything is saved.
- `G.rackEmpty(p, need, job)`: there is no tool left. Returns something to do about it, or null. `G.enough(t, item, least, grown, role)`: how many a town would like to have.
- `G.SLOT` = {id: 'hand' | 'back' | 'belt' | 'face'} for everything that can be carried along, also for what people think up by themselves (G.FORMS: pouch, shoulder bag, yoke, backpack, wheelbarrow, bucket, walking stick and so on) and for what Claude invents (from its kind and want). Buildings, wells, granaries, laws and knowledge go on helping everybody.

## How it goes

- **Tools: no axe in the hand, no felled tree.** Before a job that needs a tool, somebody goes to the stores and takes one (the best that is free), has it in hand on the way and at work, and brings it back in the evening, or keeps it when it is theirs or when their job calls for it every day (js/49-trades.js: a builder has a hammer). Two axes mean two people can fell. Whoever finds the rack empty takes the next best tool, does
  something else, waits for it, or asks for a new one: "Both axes are out." That is a reason to make another one, and quarrels about whose turn it is are welcome (js/49-feuds.js has `turn` and `borrowed`).
- **When somebody needs a thing and another one has it** (the player: "They can wait, make another one or ask or trade for it or steal it or fight for it or negotiate"), what they do comes from who they are, how they stand with each other and how badly they need it:

  | what | who does it | how it goes |
  |---|---|---|
  | wait | patient, careful people, friends of the one who has it; when it will be back soon | does something else, and is there when it comes back |
  | make another one | those who can (`G.canMake`), when there is stuff for it | a job like others, and from then on there are two |
  | ask | kind and open people, among friends and family | "Could I have it until noon?" Given, lent for a while, or not. Lent things come back, usually |
  | trade | traders, builders, everybody once deals are known (js/49-trades.js) | a thing for a thing, a day of work, coins |
  | negotiate | when both need it: taking turns, one in the morning and one after noon; doing the job together; the better one does it for both | a small agreement for that day, now and then for good: "Even days are mine" |
  | steal | somebody in need, or without much of a conscience (js/49-morals.js: own high, duty and fair low), at night or when nobody looks | found out or not; guilt, whispers, a case, a reason for a grudge; the one it was taken from looks for it all morning |
  | fight for it | proud, strong, angry people, and those who cannot stand each other anyway (js/49-feuds.js) | a tug, a shove, fists, or the wrestling ring; the winner has the axe, and both have a bad day |

  Asking and waiting are by far the most frequent, stealing is rare, fighting rarer still, and more of both where people have little, where the law and the conscience are weak, or in a bad winter. Every one of them is acted out, can be read in their thoughts, and changes how the two stand with each other. Between towns the same happens with what one town has and the other lacks (js/49-scarce.js).
- **Carrying: bare arms carry little** (two or three things). A basket, a bag, a yoke, a sledge, a wheelbarrow, a cart in somebody's hands or on their back carries much more, each in its own way: a basket needs a hand, a backpack leaves both free, a yoke is good for water, a sledge is good on snow, a cart needs a path and is slow to turn. `G.carryCap(p)` comes from what this person has with them. The amounts are set so that a town with
  enough of them carries about what it carries now at the same stage of history, and a town with too few less.
- **What people have with them for themselves:** spectacles on the nose of whoever reads badly (work and study go better, for that person), a lantern in the hand of whoever goes out at night, a water skin on long ways, a walking stick for the old, a compass, a map or an astrolabe on a journey, an umbrella in rain, snowshoes, skis and skates on snow and ice, mittens and a scarf when it is cold, a sword and a shield in a war, a flute at the fire,
  a medicine chest in the hand of whoever heals. It helps only them.
- A town makes as many as it has use for: more people, more jobs at the same time, more pieces. Things out of use lie in the stores, things that are given away are missed.
- Nobody may be stuck because of it: at night everything that belongs to all comes back, whoever dies or moves away leaves it (or passes it on, `p.own`), children take what is small. In the first days, when there is one rock knife, the two of them take turns without waiting long.
- Old worlds: enough pieces for the people there are appear in the stores once, so that nothing breaks off in the middle.

## What one sees

- What somebody holds and wears, small but clear: the basket on the arm on the way there (empty) and back (full), the backpack, the yoke with two buckets, the axe over the shoulder, the lantern with its light in the dark, spectacles, the walking stick, the cart pushed ahead. Not everything at once: what is in the hand and what is on the back.
- On the card of a person, a small figure with places around it, or a row of tiles: in the hand, on the back, on the belt, on the nose, on the head, on the body, on the feet; what each one does for them, in a few words; a place that is empty says so ("Nothing on the back. Carries two at a time.").
- In the stores: how many there are, and how many of them are out right now, with whom.

## What must hold

- Inventions, food, births over 90 years within 5 percent of before, in years that fly by and day by day; the first year of a new world plays as before (pair on day 9, about 27 inventions). Nobody waits for a tool longer than a day in a town that can make one. No thing is lost or doubled: stores plus what people hold stays the same, checked in a test over years.
- Cheap: no search over all people for every step.
- Words: warm, dry, concrete, no exclamation marks, no em dashes.
