# What animals pull, and who sits in it

The player: "Are they going to be able to make cariages, chariots, etc?"

Until now a horse carried one person, or stood in front of a cart full of logs. From now on people build things to sit in: light ones for whoever is in a hurry, closed ones for whoever is old, cold or important, one on runners for the snow, and
in the end a box on wheels for everybody. What the animals themselves are like is in [HERDS.md](HERDS.md).

## The things (js/14-wheels-items.js)
Kind `goods`, `more: true`, `wheels: true`; `G.WHEELITEMS` is the list. Nobody thinks of one without a horse that has learned to pull, of a sleigh where it never snows, of an omnibus in a village, or of any of them (but the sleigh) beside a car.

| Item | Real age | Made of | Needs | What it is good for |
| --- | --- | --- | --- | --- |
| chariot | 3,880 years | 2 wheels, 2 planks, 2 leather, bronze or another metal | cart, bridle | war in open country, races, celebrations |
| carriage | 1,900 | 4 wheels, 4 planks, 3 leather, 2 iron | wagon, saddle | envoys, families, traders with small things, the old and the sick |
| sleigh | 1,200 | 3 planks, leather, iron, 2 hides or wool | sledge, bridle | the same in snow |
| stagecoach | 410 | 4 wheels, 5 planks, 3 iron, 3 leather | carriage, post_house | between two towns that are friends |
| omnibus | 200 | 4 wheels, 5 planks, 2 iron, 2 glass | stagecoach | once around a large town |

The sixth is the wagon (or a cart) after the harvest, with children on top of the hay: kind `hay`, `of: 'wagon'`.

A town makes the first one of each as soon as somebody has time, and then as many as it has a use for (`G.wheelsWanted(town, item, people)`): two chariots for a race, up to four when there is war in the air, none once people have saddles
for ten years. One that nobody uses lies in the stores (`town.stock.carriage`) and is drawn beside the stable. It is nobody's own: nobody orders one for the shelf, and no thief carries it home in a bag.

## Data (all plain, in G.S)
- `S.herds.wheels` = {cars, lines, towns, told}. It is there in every world that has been opened (event `loaded`), so that several cores never make two of it.
- `cars` = [{id, k, of, home, land, by, who, guests, ids, trip, why, x, y, since, tries, say, st}]: those that are in use. As soon as one is brought back it is one more in the stores and gone from here, so there is never one too few or one too many.
  `by` drives, `who` sits in it, `guests` are to come along, `ids` are the animals. why: trip, race, parade, ride, sleigh, hay, bus, home. st:
  - `plan`: somebody is on the way to it, it is still in the stores
  - `wait`: the animals are in front of it, people get in
  - `roll`: it moves, or is about to
  - `stand`: left somewhere without animals, for instance in a town where they are guests
  - `road`: on a journey, `land` is 0
  - `war`: driven in a strange town by those who have come to fight
- `lines` = [{id, a, b, by, trip, next, n, since, letters}]: the stagecoach. It belongs to the town `a`. `towns[id]` = {race, raced, wins, next, out, want, fete, bused, rode}.
- An errand that is about one has `act.car`. Kinds of acts: `drive` (whoever drives or sits in one) and `watching` (whoever stands beside a race).

## How fast
Compared with somebody on foot, on good ground, with an ordinary horse: chariot 2.6, sleigh 2.6 (0.42 of it without snow), stagecoach 2.2, carriage 1.95, omnibus 1.6, hay 1.1. A fast horse adds up to 0.45, one horse instead of two makes it 0.86 of that,
a paved road adds 0.5 to the closed ones, and beside a road the ground counts: woods 0.66, sand 0.7, gravel 0.86, jungle 0.5; rain 0.85. On horseback it is 2 to 2.5: somebody young who travels alone still rides. `G.tripRide(trip)` tells all of this to
js/48-voyage.js. A band in which not everybody has a place is slower: those who walk hold on to the rail, and they change places.

Whoever travels in a closed one or under a fur arrives warm, rested and in company.

## War
- `G.chariotsOf(trip, place)` = {n, force, pace}: how many there are, how many times stronger the whole band is because of them, and how many times faster than on foot. place: {x, y} on the planet, {walls: 0 to 8}, or nothing: where they are.
  force = 1 + share of the people who stand in one x (0.58 x ground - 0.08): 1.5 on grass, 1.21 there after rain, 1.27 on sand, 0.92 in the woods, on rock and in front of a wall. `G.chariotGround({x, y})` = 0 to 1.
- In a fight between the houses (js/49-war.js) without walls and on open ground, those in a chariot have more strength and hit harder. The one with the bow stays where the other one drives.
- A band with saddles leaves the chariots at home. js/29-wheels.js asks for the horses before js/29-herds.js gives them to riders (`G.hitchUp`, in `fitOut`).

## Peace
- **A race**, once or twice a year where there are two chariots: two to four drivers, a course of about a hundred tiles around the houses (`course`), and everybody who has time stands beside the place where it begins. Everybody has good stretches and bad ones,
  whoever is behind does not give up, and a horse that is a little faster helps. The winner is in the chronicle, and in `towns[id].raced`.
- **A celebration** (a new head of the town, a peace, a great work that is finished): whoever is in charge is driven around the houses and waves.
- **A ride** for somebody who is ill (half a day less of it) or old, fetched at the door and brought back there. **The sleigh** and **the hay** wait beside the stable, and whoever is to come along comes running.
- **The omnibus** goes around three times and stops at six places. Whoever is tired, old or would like company goes to the nearest one.
- One outing at a time in a town, none while something cannot wait, and none for pleasure while years fly by (`S.flow > 2`): only races, celebrations and the coach.
- **The stagecoach**: two towns with a post house, a tie of 55 and more, no war and no quarrel. It leaves every two or three weeks with up to three people who have somebody over there, and with the letters: the tie gets warmer (less and less, the warmer it is),
  and everybody who knows somebody in the other town stays closer to them. It stops when there is a war, or when both have cars.

## Nobody is lost
Whoever drives holds the animals (`G.carHolds`). When they die on the road somebody else takes the reins; if nobody is left it is brought home. In the town the horses stop, those inside get out, and after a while it is fetched. In a strange town it stands
beside the houses with the horses tied next to it. People who move away for good only borrow it.

## Dreams, talk, sounds
- Whispers: `race` ("Hold a race"), `bycar` ("Go to Goldmead by carriage", "Take a ride in the sleigh"). "Build a chariot" is a dream about an invention like any other.
- All words are in js/46-talk-wheels.js (`G.WHEELSAY`). `G.carWords(p)`: "In a carriage with Una and Sina, on the way to Goldmead."
- Events: `race` {what: call, starts, won; race, town, p} and `wheels` {what: ride, sleigh, hay, parade, bus, coach, mail; town, car}. Hooves and wheels take turns while one is driven, a sleigh has bells (`sleighbells`).

## Pictures (js/61-icons-wheels.js, js/67-wheels-art.js, js/79-wheels-view.js)
- `G._.CARS` has the size of each (chariot, carriage, sleigh, stagecoach, omnibus, a wagon full of hay, a farm wagon, a cart), where the animals stand and where people are: `sits`, [x, y, how, which way they look], the driver first; how is 'stand', 'drive', 'bench' or 'head' (in a window).
- `G._.carPx(k, o)` is one layer of one of them. o: dir, frame (0 to 5, one round of a spoke), layer ('back' is behind those who sit in it, 'front' before them), paint (three letters: the body of a chariot, a carriage and a sleigh has the color of the town), up (the springs give), down (nobody is in front
  of it: the pole lies on the ground), trunk, night (its lamps are lit), load (an item, or two letters), cover.
- `G._.teamLayers(k, o)` says what lies in front of what: a wheel before a leg, a head behind a window. `G._.teamPerson(p, seat, o)` is somebody on such a seat, with `fx, fy` like every picture of a person, `G._.rein` a rein. `G._.teamPx(k, o)` is all of it in one picture, for the map and the cards.
- Wheels turn by the way they cover, springs give on a rough road, hay sways, reins go from hand to bit, dust flies behind, lanterns light the road at night, and in a ford the wheels are half under water: js/79-wheels-view.js.
- `G.wheelPic(trip, now, still)`: a journey as one small picture, for its pin on the map (js/72-far.js) and its card.

## Proof
`node tests/wheels-test.js` lives all of it, with one and with eight steps to a tick. `node tests/wheels-shots.js tests/worlds/w5.txt folder` takes the pictures.
