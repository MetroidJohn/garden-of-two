# Seas, ships, far shores, new towns

The person who asked for this game: "Enough for them to find the sea and then make ships and do exploration, then colonization."

The story: exploring on foot, they come to the sea. One day somebody thinks of a harbor and a ship that can stand the open water. A few of the brave and curious sail out, are gone for days, sight land nobody knew, and come home with news. When the garden gets crowded, families board the
ship with tools and seed and found a town over there. Ships go back and forth with goods, news and people. Later there may be several towns on several shores.

## State (js/48-voyage.js, written by the lead)

    G.S.towns: [{ id, name, x, y (camp), founded: tick, founders: [ids], stock, projects }]     towns[0] is the garden, name "The Garden"
    p.town                       town id of each person; builds have b.town
    G.S.ships: [{ id, k: 'ship' (later also 'airplane'), name, x, y, px, py, face: -1 | 1, st: 'docked' | 'out' | 'ashore' | 'back', why: 'explore' | 'settle' | 'visit', crew: [person ids], home: town id, to: name or null }]
                                 moving things: draw them like animals, sliding between px,py and x,y. Their crew is aboard (p.in is the ship's id) and not drawn; a small light at night
    G.S.lands: [{ id, name, x, y, tick, by: [names], kind }]       shores discovered and named
    G.focus                      id of the town the panels talk about. G.focusTown(id) changes it. G.S.stock, G.S.projects and G.S.map.camp always show the focused town
    G.town(id), G.townOf(p), G.townNear(x, y)
    Events: 'voyage' {ship, what: 'leave' | 'land' | 'home'}, 'discover' {land}, 'town' {town}, 'focus' {town}

## What the land provides (js/20-world.js)

- The home continent has a real sea. A deep bay reaches to within 70 to 95 walking tiles of the garden, always reachable on foot, with a natural place for a harbor. The nearest other continents or big islands lie 700 to 2500 tiles across the water from there, others further.
- G.T gets SEA:13, salt water: deep and wide, not to be walked, not good to drink; near shores the bottom shows (SHALLOW). Lakes and rivers stay DEEP and SHALLOW.
- `G.coast()`: the harbor place near home as {x, y, sea: {x, y}} (a shore tile to build on, 3 wide 2 high, and open water beside it), or null while nobody has seen the sea yet. `G.coastNear(x, y)` the same near another place, or null.
- `G.freeSpot` with opt.on 'coast' (land at the sea, for the harbor and the lighthouse) and 'sea' (water beside the harbor, for the ship).
- `G.farShores(x, y)`: landfalls on other landmasses that can be sailed to, nearest first, up to 8: [{x, y, sea: {x, y}, dist, kind}], far apart from each other. May take up to 50 ms; the result is cached.
- `G.sailPath(x0, y0, x1, y1)`: a course over water as [x, y, x, y, ...] with points up to about 60 tiles apart, never crossing land, or null. Up to 50 ms.
- `G.goodPlace(x, y)`: the best place for a new village within about 45 tiles of a landfall: flat, near fresh water, with wood, rocks, flint, clay, reeds, tall grass, wild grain, berries and fishing within 20 tiles. Where something is missing it may add a few plants or rocks. Returns {x, y} for the camp with a clearing of 4 tiles around it.

## What places are called (js/28-names.js)

The person who asked for this game: "Can the names of the places really be random, i feel like i see the same names over and over again."

- Every name of a place comes from `G.naming`: lands, the line, volcanoes, passes and tunnels, pits and wells, towns, countries, leagues. Nobody else keeps a list of names. It is put together from parts, in one of some twenty ways: what the place looks like, its color, a sound,
  the weather, an animal, a number, whoever came there first, somebody's grandmother, what went wrong on the way, how many days it is from home, why they moved there, or a new word.
- Every world has a sound of its own and habits of its own, both drawn from its seed. New words in one world are cousins, and a town may end like the one its people come from.
- No name twice in one world, not even that of a place that is gone (`S.named` keeps those that stand in no list anymore), and hardly a word twice among the lands. Nothing from the real world, nothing rude, 24 letters at most, 18 for a town, "the" with a small t.
- It takes one number of the world's own luck and works everything else out from that and the seed. So new names change nothing else about a world, and the number of calls of `G.rnd` around them has to stay as it is.
- A new kind of place: a row in `K` (what one can call it, what fits only there, its colors, who lives there), a row in `W` (which ways fit it), and a line in tests/names-test.js, which reads forty names for every kind in sixty worlds.

## New inventions (js/10-catalog.js)

harbor (place, era 4), ship (place, era 5), lighthouse (place, era 5).

## The display and the panels

- Ships are drawn on the water with their wake; the view can follow one (G.view.follow also takes a ship's id). On the map and planet views every town has its pin with its name, ships are small sails, discovered shores carry their names.
- Whoever is in a boat is seen in it (js/77-boats-view.js, for all four: raft, canoe, sailboat, ship): in a canoe the first one rows, on a raft they push it with a pole, in a sailboat and on a ship somebody holds the helm. The others sit, look around and talk. `LOOK` in that file says where the seats are in
  the pictures of js/65-builds-3.js and js/65-builds-6.js; whoever draws a boat anew changes them there. A boat has its bow to the left; one that goes to the right is turned around and lit anew, only its sails stay as they are. Behind it the water foams, and at night its lantern shines.
- The view tells which town it is near: when the middle of the view comes within 60 tiles of a town, it calls G.focusTown(id).
- Panels: the clock counts everybody and names the town in view; the People tab groups people by town once there is more than one, with those at sea in a group of their own; Stores are those of the town in view, with its name; "Find them" goes through the towns and ships one after another; a list "Places" in the Story tab or the menu: towns and discovered
  lands with who found them and when, each clickable to fly there. Notices for 'voyage', 'discover' and 'town'.

## By boat where that is faster (js/48-voyage.js)

- Traders, envoys and families weigh walking all the way against sailing along the coast, going ashore where the whole journey takes the fewest days, and walking on: beside the goal, on the other side of the headland, or anywhere along the way one would walk (`byShip`). The boat has to save more than a tenth. Walkers sleep at night, sailors take turns; horses count. Whoever says how many they are (`{n, trade, to}`) gets the faster of the two; bands, diggers and those who meet halfway keep to the land as long as there is any.
- The boat goes right up to the beach and waits there (`t.anchor`), and they walk back to it. Meanwhile nobody else can have it, and one can see it lying there.
- About every half day they look at the rest of the way again (`again`): is there a pass by now, or has it been a detour from the beginning? What saves less than a tenth is not worth the argument. At most one party looks for a way in the same tick, and only if the crow would be there much sooner.
