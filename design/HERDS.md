# Animals that live with people

The player: "Is animal husbandry implemented? A way for them to tame horses, breed animals."

Until now a pen is a building that gives milk and wool, and nobody has ever seen the cow. From now on every animal that lives with people is somebody: it has a mother, a coat, a temper and often a name.
People get to know the wild ones, bring some of them home, keep them through the winter, pair them, and after twenty generations there stands a sheep that no wolf would recognize.

## The wild ones
- What lives where depends on the land (js/20-world.js, js/21-climate.js): **horses** in bands on open grass, **aurochs** (wild cattle) at the edge of the woods, **wild sheep** on stony slopes, **goats** and **boars** as before, **wolves** in the woods, **donkeys** where it is dry, **wild hens** in the jungle and the warm belt. Deer, rabbits and ducks stay wild.
- A band has a lead animal, stays together, runs from people, and has young in spring. Whoever hunts too many of them has none left. They come back only from the land next door, slowly.

## Data (all plain, in G.S)
- `S.beasts` = [{id, k, sex: 'f' | 'm', born: tick, mom, dad, coat: [two genes, two genes, two genes], g: {size, calm, milk, wool, fast}: each 0..1 as the mean of what the parents gave and a little luck, town: id or 0 when wild, own: person id or 0, x, y, st: 'wild' | 'pasture' | 'stable' | 'led' | 'ridden' | 'pulling' | 'away', trust: 0..1, name, with: person id, young: {due, by}, last: {milk, shear, calf}, ate, sick, story: [{t, text}]}]. k: horse, cow, sheep, goat, pig, dog, donkey, hen.
- Added by js/29-herds.js, on an animal: `land` (the town on whose land it stands, 0 while it is on the road; x and y are places on that land), `band` (id of its band as long as it is wild), `pen` (id of the building it sleeps in),
  `can` (0 to 1: how well it has learned to pull, carry, or be ridden), `thin` (0 to 1: how closely its parents were related; above 0.22 it is weak), `n` (how many hens a flock has), `tied` [x, y] (where a guest's horse waits).
  `ate` is 0 to 1 and missing when it is full, `sick` and `young.due` are moments of the calendar (`G.cal()`), `young.of` is what comes from the father. A field that would be empty may be missing: name, with, young, ate, sick, thin.
  Not saved, for the pictures only: `px`, `py` (where it was a tick ago), `face` (-1, 1), `pose` ('stand', 'graze', 'walk', 'run', 'lie'). `last.milk` is not kept.
- `S.herds` {rng, next, first: {kind | ride | yoke: {t, by, byName, town}}, bands: [{id, k, land, x, y, lead}], out: [animals on a journey: {trip, home, to, ids, crew, who: {person: horse}, v: how much faster, here, good, sell, stolen}],
  past: {id: [what is left of a dead mother or father]}, told}. Chance comes from a stream of its own (`S.herds.rng`), so nothing else in a world changes because of a sheep.
- `town.herd` also has need (hay for the winter), who (person who chooses which two are paired), tame {k, id, band, by, n, st: watch | sit | rope}, teach {id, by}, news, again, next, lean. A person has `p.ride` (id of the horse they sit on) and `p.herds`
  (how many they have tamed), an act `act.beasts` (ids of the animals that take part in it), a field `ox` (1.5 where an ox went in front of the plow), a journey `trip.rustle` {by, k, own, sent}.
- `G.beastsAt(t)`: all that stand on the land of t, its own, the wild ones and the horses of guests. `G.beastOnce(id)`: a living one, or what is left of a dead parent (`gone: true`). `G.beastTitle(b)`: name, or "a brown ewe". `G.beastSort(b)`: ewe, ox, foal,
  wolf. `G.weakBeast(b)`. `G.beastWords(b)` and `G.herdWords(t)` are lists of sentences with the single facts on them as properties: name, sort, age, ageWords, temper, gives, own, mom, dad, kids, story, weak; by, n, beasts, hay, need.
- In a save every animal is one short row (`G.packHerds`, `G.unpackHerds`, called by G.pack and G.unpack in js/50-sim.js): about 170 bytes each. In a running world `S.beasts` always holds whole objects.
- `G.barks(t)` 0 to 1, `G.houndHelps(p)`, `G.tripRide(trip)`, `G.mounted(p)`, `G.trample(x, y)` (js/20-world.js), `G.herdHints` (whispers: rustle, nameit, letgo, ride, breedit, tame, tendit). Kinds of acts: tame, train, hay, ride, dog, pet; labels say what is done ("Milking ...", "Shearing the sheep",
  "Plowing with ..."). Chronicle kind 'herd', all words in js/46-talk-herds.js (`G.HERDSAY`).
- At most about 45 in one town and 8 bands in the wild. Hens may be counted as a flock ({k: 'hen', n}) instead of one by one.
- `town.herd` = {fodder, hay, seen: {k: tick first tamed}, wish}. A pen, a pasture, a stable is a building with `b.beasts` = [ids].
- `G.beastsOf(t)`, `G.beast(id)`, `G.herdWords(t)`, `G.beastWords(b)`, `G.coatOf(b)` = {base, spots, mane}: what the pictures are made from, `G.rides(p)` = the horse or null, `G.tameJob(t)`, `G.herdJobs(t)`. Events: `beast` {what: tamed | born | died | bred | sold | stolen | shorn | ridden | gone, b, p, town}.

## Taming
- Nobody thinks "horse" on day one. First somebody watches them. Then somebody sits in the grass with a hand full of grain, for days, a little closer every time. Trust grows, or a loud noise ends it. In the end a rope of cord goes around a neck, or a young one simply follows.
- Order as it was: the **dog** first (a wolf that stays by the fire), then **goat and sheep**, **pig and cow**, **hen**, **donkey**, and the **horse** last. How hard it is differs: a goat takes a week, a horse takes a season, and it throws people off (a sore back, now and then a broken arm). A deer never stays.
- The first of each kind is a day for the chronicle, with the name of the one who did it.

## Living together
- They want grass, water, company, and hay in winter. Somebody looks after them every day (js/40-mind.js, the job of a herder in js/49-trades.js). Too many animals eat the land bare: grass becomes earth around the pasture. Too little hay, and in autumn somebody has to decide.
- **What they give**: milk (cow, goat, sheep, only after they have had young), wool (sheep, once a year, in one big shearing), eggs, meat and hide (seldom, and not lightly: people who gave it a name do not eat it), dung for the fields (better harvests), warmth in winter.
- **What they do**: an ox or a horse in front of the plow (fields count half as much again), in front of a cart (a load of fifteen and more, js/43-gear.js) or of something one can sit in (WHEELS.md), a donkey with bags on journeys (traders carry twice as much), a **horse to ride** (two to three times as fast, js/48-voyage.js; messages arrive while they are still true; riders in war, js/49-war.js), a **dog** that barks when somebody comes at night (thieves, js/49-thieves.js, and bands, js/49-war.js), finds game and herds sheep.
- Wolves take a sheep in a hard winter. Now and then a sickness goes through a herd.

## Breeding
- Each kind carries its young as long as in life: hen 21 days, dog 9 weeks, pig 4 months, sheep and goat 5, cow 9, donkey 12, horse 11. In years that fly by it comes out the same.
- The young one gets one gene of each pair from the mother and one from the father, and in between of what they can do, with a little luck. So a white foal can come from two brown horses.
- Somebody who knows animals **chooses**: the calmest with the calmest, the one with the most milk with the son of the other good one. Then a town has better milk after thirty years, longer wool after fifty, faster horses, and one can see it: horns get shorter, coats get spots, ears hang down. Without choosing nothing changes.
- With only two of a kind the grandchildren are weak. Fresh blood comes from the wild, or from another town: a ram is worth a great deal, and is traded, lent, given at a wedding, or stolen (js/49-scarce.js, js/49-thieves.js).

## Inventions (js/14-herd-items.js, with recipes, real dates and pictures as in js/13-more-items.js)
halter, stable, hay barn, shears, milking stool or churn (butter), saddle, bridle, horse collar, wagon, riding boots, dog collar with a bell, trough. Needs and dates as in life, `old` is worked out by js/28-history.js.

## What one sees
- Every animal has a modeled body (js/67-beast-art.js, js/66-animal-art.js), seen from all four sides, grown and young, in at least four coats with patches, belts, blazes and wool, and the light always comes from the top left. How high they are, ears, horns and antlers included:
  stag 38, horse 35, donkey 34, aurochs 33, cow 31 (24 at the back), hind 31, goat 26, wolf 21, boar and sheep 20, pig 18, dog 17, hen 14, rabbit 13, duck 10. People are 30.
- They walk, trot, gallop or hop by the way they cover, so no foot slides. Standing they breathe, flick an ear, swing the tail and look at us; they graze, chew, lie, sleep and play, and where there is water before their nose they drink, with rings around their mouth. A dog sits, wags when it sees somebody it knows and keeps watch at night, a cock crows,
  a duck dives, a wolf howls and its eyes shine in the dark. In shallow water they sink in as people do.
- Whoever rides, leads, milks, shears or plows is the same person as on foot (`G._.personPx` with `move` 'ride', 'lead', 'milk', 'push'), with reins, rope, pail, shears or plow in their hands.
- Pasture with a fence, stable, hay barn. The bare ring of earth where too many graze.
- A click on an animal opens its card: portrait, name, age, whose it is, temper, what it gives, mother and father with pictures, its young, what has happened to it. The page of a town gets a part "Animals". A tab or a list is not needed.
- On the map: riders go faster, and one can see that they ride.

### Pictures: js/67-beast-art.js
- `G._.beastPic(k, o)` = {px, ax, ay: the ground it stands on, tx, ty: where a rope is tied, sx, sy: where one sits, eyes}. `G._.beastArt(k, o)` is the same with a canvas `img`, made once and kept. k: horse, donkey, cow, aurochs, sheep, goat, pig, boar, dog, wolf, deer, rabbit, hen, duck, bird, butterfly.
  o: pose (stand, graze, drink, lie, sleep, walk, trot, canter, run, play, sit, howl, wag; crow, flap, swim, dive, fly), frame, dir (0 toward us, 1 away, 2 left, 3 right), coat {base, spots, mane}, sex, young, bred (0 to 2: how far from the wild one), v (which patches), big, wool, shorn, milk, halter,
  tack ('saddle bags blanket collar bell'), only ('head', 'face', 'body'), season.
- `G._.beastLook(b)` makes o out of an animal of the world, `G._.wildLook(a, season)` out of a wild one without a name. `G._.beastNow(k, pose, ms)` is the picture of a pose at that time, `G._.beastGait(k, young, v, runs)` = [walk, trot, canter or run; how far one round of its pictures takes it].
- `G._.mountedPic(person, look, o)` rider, horse and reins in one picture, `G._.milkerPx`, `G._.shearingPx`, `G._.plowPx` those who work with an animal. js/79-herds-view.js puts all of it into the world, js/70-view.js the wild ones.
- A new kind of animal: its body in `KIND`, its head from the side, from the front and at the grass with `head(...)`, its tail, its coats in `COATS`. A new pose is one line in `DO`. `node tests/herds-shots.js` takes the pictures.

## Whispers (js/44-hints.js)
"Tame a horse", "Get a dog", "Breed the cows", "Ride to Goldmead", "Give the horse a name", "Let the animals go", "Steal the horse of Arun": all of it understood and done, or a reason why not.

## What must hold
- Births, food, inventions and years of life of the people within 6 % of before at the same seeds: what animals give replaces what the pen gave, and riding, plowing and hauling come late enough.
- At most 0.4 ms a tick for all animals of a grown world; those of towns nobody looks at are lived in larger steps, with the same result.
- Old worlds: every pen gets two to four animals that fit the climate, with names, and the pet of somebody who has tamed one stays what it is.
- Saving in the middle comes back the same, and all animals together take less than 60 KB.
- Nobody is eaten on screen. When an animal is slaughtered, it is said in one quiet sentence.
