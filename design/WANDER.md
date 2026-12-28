# Ways that people really walk

The player: "Could we also work a bit on path tracing. The NPCs seem to go pretty much directly to the area they want. It should be a bit sporadic. They might get lost too. It just feels too straightforward."

Until now `G.path` (js/20-world.js) finds the shortest way there is, everybody takes the same one, and nobody ever looks left or right.

## 1. Nobody walks along a ruler
- The way still avoids water and rock and likes trails, but it bends: every person sees the land a little differently on every day. What a tile costs is changed by soft patches of noise (three to seven tiles across, from the person's id and the day, up to about a third dearer or cheaper on open ground, hardly at all on trails, never on bridges, fords and gates). Two people going to the same tree take different ways.
- Between the tiles they do not go from middle to middle: a soft line, a step to the side, wider in the open, narrow on a path. Two who meet on a path make room.
- Pace changes: slower uphill, with a load, in deep snow, when dawdling; faster when late, cold, hungry, or somebody waits for them. Children run ahead, stop, and run after.

## 2. Things on the way
Only when there is time for it: nobody hungry, cold, sick, in danger, at war, carrying much, or late in the evening.
- They stop: to look (at a view, a flower, an animal, a new house), to shake a stone out of a shoe, to catch their breath, to listen. One to four seconds.
- They leave the straight way for something that is close: a bush with berries, a flower for somebody, a friend who sits there, the new building. A few steps, and on.
- They change their mind now and then: turn around because something was forgotten, stand in the middle of the meadow and cannot remember what they came for, pick a nearer tree.
- Children take the long way on principle. The old take the flat one. The curious (`p.trait.curious`) stop more often, the careful (`careful`) stay on the trail.

## 3. Getting lost
- Everybody knows some of the land: where they have been often (trails, `map.wear`, around the houses, along the river) and where they have hardly been. Far from what they know, in the woods, in fog, a snowstorm or at night, they may lose their way. Rarely: in a town of twenty perhaps once in ten to twenty lived days, more often in the first year, in a new town, for guests and for children.
- `p.lost` = {since, why: 'fog' | 'snow' | 'night' | 'woods' | 'far' | 'child', went: tiles, saw: something}: they believe they are right, walk the wrong way in a bow, begin to doubt, come past the same tree again, climb a hill to look, call.
- They find back: a trail, the river (follow it down), smoke or lights of the town, the stars (more easily once star pictures, a compass or a map are known), a dog, or somebody who has gone out to look. When it gets dark and somebody is missing, one to three people go and search with torches, and call. It is a good moment when they are found.
- It ends well: at the latest after a day and a half they are home, hungry and tired, never dead of it. What it brings: a story, sometimes a place nobody had seen, mushrooms, a quarrel ("Where were you"), for a child an evening on somebody's shoulders.
- Explorers and traders on the planet (js/48-voyage.js) do not go in straight lines either: their way bends around what they cannot know, and once in a while they come out somewhere else and are days late.

## Data and what others call
`p.lost` as above (or absent); `G.wayFor(p, x, y, w, h, near)` -> the way as `G.path` gives it, bent for this person and day (js/40-mind.js `walk` calls it); `G.knowsWay(p, x, y)` 0..1; `G.sideways(p)` -> something to do on the way, or null; event `lost` {p, what: 'lost' | 'searched' | 'found', by}. Everything lives in js/47-ways.js (name it so that it loads before js/48-voyage.js), with small hooks elsewhere.

## What one sees
The bent line itself. A question mark, a hand above the eyes, somebody turning around. On the card: "Lost in the woods since this morning. Does not know it yet." A pin nobody needs. In the story: who was lost, who found them, where. Whispers (js/44-hints.js): "Find Rowan", "Take a walk", "Go the long way round".

## What must hold
- It costs little: measured over days lived one by one in a grown world, people walk at most 12 % more than before, and what gets done (food brought in, things made, buildings finished) is at most 4 % less. In years that fly by nothing of 2 and 3 happens and 1 costs nothing: births, food, inventions as before.
- Nobody starves, freezes or drowns because of it; nobody stands around for more than a few seconds without a reason one can see; nobody is stuck. No two people in one spot for long.
- Bands in a war, people in danger, those who carry somebody, and the last way home at night go straight.
- At most 0.05 ms a tick more in a village of forty.
- Trails still form where many walk.

## As built (js/47-ways.js)
- Four manners of walking: 0 like a soldier (bands, fights, flight, woes, the armed), 1 the shortest way on a soft line (the hungry, the sick, the busy, whoever carries somebody or goes to bed), 2 as people walk, 3 the long way (children, and who has been told to). In years that fly by it is always 0 and the dice are not touched: a history comes out line for line as before.
- `p.lost` was taken already: js/43-gear.js calls a thing that is missing p.lost, {id, t, by, n}. Both names stay. Whoever is lost has `why`, a missing thing has `id`, and somebody who gets lost keeps the other one in `p.lost.thing` until they are home. Ask for `p.lost && p.lost.why`.
- The event `lost` was taken as well: js/38-knowing.js sends it with an `id` when something is forgotten. Ours has `what`, `p`, `by` and `town`. Whoever listens has to look which one it is.
- How often: `town.stray` grows by about one in 330 days for every person (double for children, guests and new towns), and only when it is due and the land, the weather and the hour are right does somebody lose the way.
- Searchers go out at dusk, for a child after an hour, and again the next morning. A child under nine rides home on somebody's shoulders.
- Things on the way: look, water, flower, beast, shoe or thorn, breath, listen, wave, blank, berry, posy (a flower for somebody), house, forgot, nearer. `act.halt`, `act.side`, `act.turn`.
- Not built: slower uphill only counts beside cliffs, since the land has no height; no dog fetches anybody until there are dogs (js/47-ways.js looks for an animal of the kind `dog`).

## Over the water (js/42-boats.js)

The player: "If it's faster to use a boat, then leave further down the path to reach another area, then they should add that to their equation. Then when walking back, they can grab that boat back again. Maybe cut up their pathing?"

- Many a town is cut in two by its river, and nobody had ever been on the other side. Now whoever sets out (the step `go`) and cannot walk there, or would have to walk around half the lake, gets pieces in front of that step: `['go', to the boat]`, `['row', boat, x, y]`, and then the old `go`. Compared are real times: to the boat, in, across, out, and on, against walking. The boat has to save more than a seventh, or nobody goes looking for a paddle.
- One gets out where the whole way is shortest, not where the shore is nearest: `G.water().path` searches the water and the land behind it in one go (js/20-world.js).
- Every piece is looked at again when it begins: is the boat still there, is there a bridge by now, has somebody left another boat closer by? A long way on foot is walked in pieces as well: about every eighteen tiles they look up and find the rest of it from where they are.
- The boat lies where they got out (`b.lies`), and belongs to them until they are home (`b.keep`). One or two others who want to go to the same place come along, and nobody rows home without them. In the small hours a boat that nobody needs is brought back to its place.
- What is missing on this side is fetched from the other one, but only when there is nothing within 28 tiles; and when everything on this side has been looked at, somebody goes over to see what is there. A town that the river cuts in two, or that has to walk around a lake for everything, builds a boat as soon as it knows how.
- Nobody is ever left behind. Whoever is over there without a boat (`p.shore`) waits at the water, somebody comes for them, and until then the boat is for nothing else. If nobody can come, two logs will do (`town.rafts`): a raft carries two, so whoever sees one being built waits for the second seat, and for a child somebody builds one at home. After two days a raft is firewood.
- That also holds in a town that has never had a boat, when a bridge is washed away behind somebody. On a shoal in the middle of a lake, where there is nothing to build with, they swim.
- Not in a storm, not in the evening, not with a fever, not under fourteen: that is for going over. Coming home is always allowed.
- What others call: `G.boats.by`, `.row`, `.far`, `.edge`, `.tick`, `.plan`, `.words`, `.of`. A town without a boat pays for none of it. js/77-boats-view.js draws it. tests/boats-test.js: twenty days of accidents, and everybody is home.
