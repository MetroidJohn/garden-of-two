# Sounds of life

The player: "There should be a sound associated to each NPC's action in normal speed. Someone declares an attack or a war (horns, trumpet sound). Someone trades? (horse gallop sound.) Etc."

Until now js/75-sound.js has about thirty sounds, and of all the work only four can be heard: chopping, crafting, building, splashing. From now on one can close one's eyes and still know what is going on in the village.

## What one hears

### 1. What people do. At normal speed, close by
Every action has its own sound, and it depends on what it is made of and with what. It comes at the moment it is seen: the axe when it lands, the foot when it touches the ground.

- **Moving**: steps on grass, earth, paved road, sand, snow, wood, in shallow water, in a cave; running, climbing, swimming, rowing; a cart or wagon rolling, a sledge; a horse walking, trotting, galloping; bicycle, car, train, airplane.
- **Working**: chopping, a tree that falls (creaks, then lands), sawing, splitting; picking berries, digging, hoeing, sowing, watering, mowing, threshing; stone on stone, scraping hide, carving, kneading clay, the potter's wheel, spinning, weaving, sewing; hammer on wood, on stone, on hot iron, the bellows, the kiln; grinding grain, stirring, frying, baking; milking, shearing; casting a line, a fish that bites, a net; drawing a bow, sneaking; writing, printing, typing, a telephone, a radio, a camera.
- **Living**: eating (crunch), drinking, washing, yawning, snoring very softly, coughing when sick, a baby that cries and one that laughs, children playing, laughing, crying, sighing, humming while idle, a kiss, a hug, teaching (one voice, then many), a story at the fire, singing, flute, drum, lyre, dancing, praying, a rite with a chant, a wedding, a funeral.
- **Talking**: a babble without words, one or two seconds. Every person has their own voice: pitch from age, a color from their id. A question goes up at the end, a quarrel gets louder, a secret is whispered.
- **Things**: a door, a lid, something set down on the pile, a tool taken from the rack, coins, a knot being tied, something that breaks.

### 2. What happens. Normal speed to 3x; what is printed bold can be heard at every speed
- **War is declared: horns.** Before bronze a cow's horn, two long notes. From bronze on trumpets in two voices, a call and its echo. From about 1900 a siren that rises once under the trumpets. The other town answers from far away, lower. A dream of attack that takes hold: one far horn, very soft.
- A band sets out: drums and marching feet, getting quieter. A band comes in sight of a town: a bell rung fast. Blows, arrows, shots as they are (`clash`). Friends come to help: a second horn, higher. **Peace: bells.** A town that has to obey: one low drum. A town that is free again: bells and a cheer.
- **Trade: hooves.** Traders ride off: a gallop that gets quieter and leaves to the side they go to. Traders arrive: one that comes closer, slows down, a snort, bags on the ground. Two people make a deal: two hands clap together, then coins if the town knows coins, else two wooden knocks. A deal goes wrong: a coin that rolls and falls over.
- An envoy: three short trumpet notes, then hooves. A treaty: a quill, then a seal. A treaty broken: paper tears.
- A law: three knocks with a staff. A law that goes: two knocks, downward. Somebody new decides: a short fanfare. They are chosen by all: the cheer that exists.
- A country is born: **its own anthem**, eight notes made from its id and never changed again. It is heard once more when the country wins, grows, or its page is opened. An alliance: two chords that become one. A country ends: its anthem, slow, without the last note.
- A group is founded: its own short drum rhythm. A faith: its own chant of four notes, heard again at its rites. An idol is raised: a gong. One is toppled: stone falls.
- A quarrel begins: two voices that talk over each other. Fists: as it is. It is settled: a sigh and a handshake.
- Theft: four notes on tiptoe. Caught: a short shout and running feet. A verdict: knocks, and a murmur.
- A dream sent by the player arrives: soft chimes. The person acts on it: the same chimes, in daylight. A goal is reached: a small bright run.
- An idea, an invention, a birth (add a baby's first cry), love, death, somebody arriving: as they are, or better.
- A town is founded: a hammer, and a cheer. A ship leaves: a ship's bell and water, later a ship's horn. Explorers are back: somebody whistles.
- A mine: picks and drops as they are; something is found: a sparkle; water breaks in: a gush; a cave-in: a rumble. Oil: a gurgle. A building is finished: the last nail, and a "there".

### 3. What is around them. Very quiet, at most three at once
Fire crackling, a river, the sea, wind in the trees, crickets on summer nights, birds in the morning (others in spring than in winter), bees, frogs near water in the evening, a mill, a forge, a market, a factory, a station, a street with cars: whatever is close to the middle of the picture. Animals now and then: duck, goat, boar, deer, wolf; and once they are there (`S.beasts`, js/29-herds.js) horse, cow, sheep, pig, dog, donkey, hen.

## How it is built: js/76-life-sounds.js, on top of js/75-sound.js
- All sounds are calculated by the game: square, triangle, saw and noise voices, slides, envelopes, a simple filter. No sound files, no libraries. `G.SOUNDS[id]` = {make: function (s) -> calls to a small synth, group, gap, many}. `G.bakeSound(id, how)` -> Float32Array at 22050 Hz, in plain JavaScript without a page, so that tests in Node can measure it and write it as WAV.
- In the page each sound is baked once, a few at a time when there is nothing else to do (never more than 4 ms at once), and then played from its buffer, each time a little faster or slower (0.94 to 1.06), so that no two blows of an axe are the same.
- `G.soundOf(p)` -> what this person sounds like just now, or null. `G.sound.near(id, x, y, how)` and `G.sound.play(id)` stay the way in for everybody else.
- **Where**: to the left and right by where it is in the picture, quieter toward its edges and gone six tiles beyond; quieter from high up; nothing of 1. and 3. on the map, the globe or in space.
- **Never a wall of noise**: at most twelve voices at once and three of a kind, the closest first, one per person. A town with thirty people is not louder than one with eight. Big events push everything else down for as long as they last. A limiter at the end.
- **Menu**: "Sound" stays the switch. Next to it a slider for the loudness, remembered on this computer, and a second switch "Everyday sounds" for 1. and 3.
- Nothing at all while paused, except the wind and rain that are there. In "Weeks" and while running to a year only what is printed bold, and not more than one every two seconds.

- `js/76-life-sounds.js` is the synth, the bank, the playing, `G.soundOf` and what is around them; `js/76-wild-sounds.js` has those of people and wild animals, `js/76-life-sounds-2.js` holds nothing but the other sounds, each with its score and a few words that say what it is.
- **An invention sounds like itself.** After the little fanfare for something new one hears the thing: a pot that is knocked on, a bell, a steam engine, a computer. `G.SOUNDOF[item id]` = sound id; the forms people come up with themselves are in `G.FORM_SOUNDS`, and everything else answers with what it is made of (`G.MATTER_SOUNDS`). `G.soundOfThing(id)` finds it. The same sound comes quietly from wherever somebody uses the thing, the school bell rings in the morning, the tower clock strikes in the morning, at noon and in the evening, the factory whistles.
- **Music belongs to whoever plays**: a theme made from their id, glad, calm or sad as they are today, with wrong notes from a beginner and little runs from a master. Voices belong to the person as well: man, woman or child, high or low, one of two colors.
- **Recordings may take the place of any sound.** `G.RECORDED[id]` = a data URI (base64: wav, mp3, ogg) or the path of a file next to the page, such as `sounds/horse_gallop_1.mp3`, or a list of them; with several, one is picked at random each time. `{w: [...], m: [...]}` for voices of women and of men. The names stand in `js/76-recorded.js`; the sounds themselves are not in this repository, only in the finished game: the collection they come from may be used in a game, but not handed on as sounds. `tools/recordings.py` makes them from four tapes that the person who plays has on their computer, by the list in `tools/recordings.json`. The menu has a switch, "Real recordings"; without it, in every test and in the offline copy one hears the calculated sounds. Disasters and battles have recordings without a calculated twin (`only(...)` in that file).
  - `sounds/pack_3.bin#chop_1` is one recording out of a pack: the storage of the finished game holds at most 512 files, and there are 343 recordings. `node tools/pack-sounds.js` makes one pack for each row of the table in `js/76-recorded.js`, `G._.recording(path)` cuts one out of it. A pack is fetched once, when the first of its recordings is wanted.
  - Each is decoded when it is first wanted, brought to the loudness of its group by the same measure, cut to at most one and a half times the length of the calculated one, and played by the same path: gap, many, near and far, left and right, limiter. Loops, wind and rain included, are closed by running the end into the beginning. Until it is there, or if it cannot be read, the calculated sound plays.
  - To belong to this world it is made mono, held to about 11 kHz and about 7 bits. `G.SOUNDS[id].clean = true` leaves it as it is.
  - Files are never asked for from a folder (file://), and on localhost only when the address ends in `?sounds`, so that no test ever sees an error. After three failures and no success nobody asks again.
  - Sounds that other files bring (`rumble`, `crash`, `gale`, `slosh`, `surf`, `crackle`, `blast`, `tumble`, `alarm`, `below_pick`, `below_drop`, `below_cart`) can be replaced in the same way.
- What is bold does not wait for anything smaller, and a war waits for nothing. If a sound is wanted that has not been baked yet, what happens is told a moment later, and an everyday sound is left out.

## What must hold
- A test goes through every kind of action (`G.acts`, every type an act can have, every pose, every step), every kind of event and every building people work at: each has a sound, or stands on a short list of what is silent, with the reason.
- No sound is longer than it says, starts or ends with a click, or is louder than its group allows: big events around -16 dB, actions around -26, steps around -34, surroundings around -38 (RMS of the loudest 200 ms, before the slider).
- They can be told apart: what one hears at the same time in a village differs clearly in pitch, brightness or rhythm.
- Below 0.3 ms per picture in a village with 40 people in view, below 8 MB of buffers, and nothing stutters while they are baked.
- Sounds never change the world: `G.rnd` is not touched, and the same world lives the same life with and without sound.

## All sounds

`node tools/sound-sheet.js table=1` writes this table, `node tools/sound-sheet.js sheet.png` draws them, `wav=folder` turns them into files. A recording of the same id takes the place of the calculated one. For the kinds with a seed (anthem, chant, group, flute, drum, lyre) a recording would make them all alike.

| id | group | longest, seconds | what it is |
| --- | --- | --- | --- |
| `step_grass` | steps | 0.16 | a foot in the grass |
| `step_earth` | steps | 0.13 | a foot on a trodden path |
| `step_paved` | steps | 0.12 | a heel and a toe on stone slabs |
| `step_sand` | steps | 0.2 | a foot in dry sand |
| `step_snow` | steps | 0.2 | a foot that presses snow together |
| `step_wood` | steps | 0.18 | a foot on planks |
| `step_water` | steps | 0.28 | wading through shallow water |
| `step_cave` | steps | 0.5 | a foot under a stone roof, and what comes back of it |
| `step_ice` | steps | 0.16 | a careful foot on ice |
| `climb` | steps | 0.36 | hands and feet on steep rock, small stones going down |
| `swim` | what people do | 0.6 | a stroke through the water |
| `row` | what people do | 1 | an oar: wood creaks, the blade goes in, water swirls |
| `cart` | what people do | 0.62 | wooden wheels, a load that rattles, an axle nobody has greased |
| `sledge` | what people do | 0.55 | runners over the ground |
| `skate` | what people do | 0.5 | a skate cutting the ice |
| `horse_walk` | what people do | 1.05 | a horse at a walk: four even beats |
| `horse_trot` | what people do | 0.72 | a horse at a trot: two feet at a time |
| `gallop` | what people do | 0.52 | one stride of a gallop, da-da-dum |
| `bicycle` | what people do | 0.95 | a bicycle bell |
| `car` | what people do, loop | 1 | an engine going round |
| `plane` | what people do, loop | 2 | a propeller, high up |
| `rocket` | what people do, loop | 2 | fire that pushes against the ground |
| `burner` | what people do | 1.5 | the flame that keeps a balloon up |
| `chop` | what people do | 0.46 | an axe that bites into a trunk, and chips that fly |
| `treefall` | what people do | 3 | a tree leans, cracks, and lands |
| `saw` | what people do | 0.5 | a saw, pulled and pushed |
| `split` | what people do | 0.42 | a log falls into two halves |
| `pluck` | what people do | 0.16 | something ripe comes off its stem |
| `snap` | what people do | 0.2 | a twig breaks |
| `rustle` | what people do | 0.4 | a hand in leaves and stalks |
| `dig` | what people do | 0.5 | a spade goes in, and earth falls beside the hole |
| `dig_sand` | what people do | 0.5 | a shovel in sand |
| `hoe` | what people do | 0.32 | a hoe hacks, and draws the earth along |
| `sow` | what people do | 0.5 | an arm swings, and seeds rain down |
| `watering` | what people do | 0.56 | water poured on dry ground |
| `mow` | what people do | 0.42 | a sickle through the stalks |
| `thresh` | what people do | 0.42 | a flail on the straw |
| `knap` | what people do | 0.34 | stone struck on stone, and a flake that falls |
| `pick` | what people do | 0.42 | a pick on rock: it rings, and it crumbles |
| `scrape` | what people do | 0.42 | a hide scraped clean |
| `carve` | what people do | 0.3 | a knife takes a curl off the wood |
| `knead` | what people do | 0.42 | clay or dough under two hands |
| `wheel` | what people do | 0.62 | a potter’s wheel turning, wet clay under the thumbs |
| `spin` | what people do | 0.5 | a spindle whirrs |
| `weave` | what people do | 0.42 | the shuttle runs, the loom beats |
| `sew` | what people do | 0.36 | a needle goes in, and the thread after it |
| `stitch` | what people do | 0.56 | a sewing machine |
| `hammer` | what people do | 0.26 | a hammer drives a nail into wood |
| `chisel` | what people do | 0.34 | a chisel on stone |
| `anvil` | what people do | 0.95 | a hammer on hot iron: the anvil rings, the hammer bounces |
| `bellows` | what people do | 0.95 | a leather bellows breathes, and the fire answers |
| `kiln` | what people do | 1.1 | a fire shut in behind clay |
| `blowglass` | what people do | 0.9 | a long breath into hot glass |
| `grind` | what people do | 0.58 | grain between two stones |
| `stir` | what people do | 0.48 | a spoon in a pot that bubbles |
| `fry` | what people do | 0.58 | something in a hot pan |
| `bake` | what people do | 0.75 | the bread goes in, and the oven is hot |
| `milk` | what people do | 0.5 | milk into a bucket, left and right |
| `shear` | what people do | 0.4 | shears through wool |
| `cast` | what people do | 0.95 | a line flies out, and the hook drops in |
| `bite` | what people do | 0.6 | a fish has bitten |
| `net` | what people do | 0.75 | a net spreads and splashes down |
| `pan` | what people do | 0.56 | gravel going round in a pan of water |
| `bowdraw` | what people do | 0.5 | a bow is drawn |
| `arrow` | what people do | 0.45 | the string lets go, the arrow is away |
| `throw` | what people do | 0.4 | a spear leaves the hand |
| `write` | what people do | 0.52 | a quill on paper |
| `print` | what people do | 0.7 | a press comes down on paper |
| `type` | what people do | 0.5 | fingers on keys |
| `telephone` | what people do | 1.15 | a telephone with two small bells |
| `phone` | what people do | 0.4 | a small screen answers a finger |
| `radio` | what people do | 1.9 | a tune out of a small box |
| `camera` | what people do | 0.32 | click, and the film moves on |
| `tinker` | what people do | 0.4 | small metal parts, one after the other |
| `sweep` | what people do | 0.5 | a broom |
| `wash` | what people do | 0.52 | hands and cloth in water |
| `pry` | what people do | 0.56 | old boards come apart |
| `polish` | what people do | 0.5 | glass or metal rubbed until it squeaks |
| `pump` | what people do | 0.75 | a handle goes down, and something comes up |
| `smoker` | what people do | 0.75 | smoke for the bees, and what they say to it |
| `twist` | what people do | 0.46 | fibers rolled into a cord, straw into a basket |
| `steady` | what people do | 0.4 | a spear set down on the ground, in a row with the others |
| `say_m1` | voices | 0.3 | a man speaks, one syllable |
| `say_m2` | voices | 0.3 | another man speaks |
| `say_f1` | voices | 0.3 | a woman speaks |
| `say_f2` | voices | 0.3 | another woman speaks |
| `say_c1` | voices | 0.3 | a child speaks |
| `say_c2` | voices | 0.3 | another child speaks |
| `whisper` | voices | 0.28 | something that nobody else should hear |
| `laugh` | voices | 1.05 | somebody laughs |
| `kids` | voices | 1.5 | children at play: a shout, a giggle |
| `cry` | voices | 1.6 | somebody cries, and tries not to |
| `sigh` | voices | 0.95 | a long breath out |
| `yawn` | voices | 1.8 | somebody is tired |
| `snore` | around them | 2.1 | somebody asleep, very softly |
| `cough` | voices | 0.62 | somebody is not well |
| `babycry` | voices | 2.3 | a baby cries |
| `babylaugh` | voices | 1.05 | a baby laughs |
| `coo` | voices | 0.95 | a baby talks to a beetle |
| `humming` | voices | 2.5 | somebody hums to themselves |
| `sing` | voices | 2.8 | somebody sings |
| `whistle` | what people do | 1.7 | somebody comes home, whistling |
| `teach` | voices | 2.2 | one voice says it, and many say it after |
| `story` | voices | 2.9 | an old voice tells a story, and somebody gasps |
| `pray` | voices | 1.9 | a quiet voice, talking to somebody who is not there |
| `kiss` | voices | 0.42 | a kiss |
| `hug` | voices | 0.8 | two people hold each other |
| `gasp` | voices | 0.5 | a breath drawn in, sharply |
| `grunt` | voices | 0.45 | two who push against each other |
| `shout` | voices | 0.55 | a shout |
| `sniff` | voices | 0.7 | somebody smells a flower |
| `eat` | what people do | 0.3 | something that crunches |
| `sip` | what people do | 0.46 | soup |
| `drink` | what people do | 0.48 | two long swallows |
| `rubhands` | what people do | 0.5 | cold hands at the fire |
| `dance` | what people do | 0.3 | two feet come down, and something jingles |
| `stomp` | steps | 0.25 | feet that jump about |
| `splash` | what people do | 0.55 | somebody splashes about |
| `gamepiece` | what people do | 0.24 | a pebble moves on a board |
| `page` | what people do | 0.4 | a page is turned |
| `projector` | what people do | 1.6 | a film running through a machine, and a tune behind the wall |
| `flute` | what people do | 3.6 | a bone flute, with a theme that belongs to whoever plays |
| `drum` | what people do | 2.3 | a drum, with a rhythm that belongs to whoever plays |
| `lyre` | what people do | 3.8 | a lyre, with a theme that belongs to whoever plays |
| `door` | what people do | 0.75 | a door creaks and falls into its latch |
| `lid` | what people do | 0.3 | the lid of a jar |
| `setdown` | what people do | 0.32 | a load of wood goes down on the pile |
| `setdown_soft` | what people do | 0.34 | a bundle goes down on the pile |
| `setdown_stone` | what people do | 0.34 | stones go down on the pile |
| `rack` | what people do | 0.42 | a tool is taken from the rack |
| `coins` | what people do | 0.6 | coins from one hand into the other |
| `barter` | what people do | 0.34 | two wooden knocks: it is agreed |
| `shake` | what people do | 0.26 | two hands clap together |
| `knot` | what people do | 0.42 | a knot is pulled tight |
| `break` | what people do | 0.6 | something breaks |
| `cloth` | what people do | 0.42 | somebody puts on something new |
| `nail` | what people do | 0.95 | the last nail |
| `there` | voices | 0.6 | “There.” |
| `cowhorn` | what happens, at every speed | 6.2 | war is declared, before bronze: a cow’s horn, two long notes |
| `trumpets` | what happens, at every speed | 7 | war is declared: trumpets in two voices, a call and its echo |
| `siren` | what happens, at every speed | 7.4 | war is declared, in the days of engines: a siren rises once under the trumpets |
| `answer` | what happens, at every speed | 6 | the other town answers from far away, lower |
| `horn_dream` | what people do | 5 | one far horn, out of a dream that has taken hold |
| `friends` | what happens | 4.6 | friends come to help: a second horn, higher |
| `march` | what happens | 5.4 | a band sets out: drums and many feet, getting quieter |
| `alarmbell` | what happens | 3.4 | strangers in sight: a bell rung fast |
| `lowdrum` | what happens | 2.6 | a town has to obey: one low drum |
| `peace` | what happens, at every speed | 6.6 | peace: bells, near and far |
| `cheer` | what happens | 2 | many people are glad at once |
| `free` | what happens | 5.2 | a town is free again: bells, and a cheer |
| `clash` | what people do | 0.42 | metal on metal |
| `whack` | what people do | 0.26 | a club or a stone spear lands |
| `thud` | what people do | 0.4 | a fist, and what somebody says to it |
| `shot` | what happens | 1.5 | a musket |
| `boom` | what happens | 2.4 | a cannon |
| `horses_off` | what happens, at every speed | 4.3 | traders ride off: a gallop that gets quieter |
| `horses_in` | what happens, at every speed | 6.2 | traders arrive: a gallop comes closer and slows down, a snort, bags on the ground |
| `coinfall` | what people do | 1.35 | a coin rolls away and falls over |
| `envoy` | what happens | 4.4 | an envoy: three short trumpet notes, then hooves |
| `treaty` | what happens | 3 | a treaty: a quill, then a seal |
| `tear` | what happens | 1.3 | a treaty is broken: paper tears |
| `discord` | what happens | 2.4 | two towns have fallen out: two horns that do not fit together |
| `law` | what happens | 2.3 | a law: three knocks with a staff |
| `law_gone` | what happens | 1.9 | a law goes: two knocks, downward |
| `fanfare` | what happens | 3 | somebody new decides: a short fanfare |
| `speech` | what people do | 1.6 | somebody wants something for everybody, and says so |
| `anthem` | what happens, at every speed | 7 | a country is born, wins or grows: its own anthem, eight notes made from its id |
| `anthem_end` | what happens | 8.6 | a country ends: its anthem, slow, without the last note |
| `alliance` | what happens | 4.2 | two chords that become one |
| `group` | what happens | 2.7 | a group is founded: its own short drum rhythm, made from its id |
| `chant` | what people do | 4.6 | the chant of a faith, four notes made from its id |
| `gong` | what happens | 5.4 | an idol is raised: a gong |
| `topple` | what happens | 2.6 | an idol falls: stone on stone |
| `quarrel` | voices | 2.1 | two voices that talk over each other |
| `settled` | what people do | 1.35 | a quarrel is over: a sigh and a handshake |
| `theft` | what people do | 1.5 | somebody takes what is not theirs: four notes on tiptoe |
| `caught` | what people do | 1.7 | caught: a short shout, and running feet |
| `murmur` | voices | 1.2 | many people talk quietly at once |
| `pebble` | what people do | 0.22 | a pebble falls into a jar: a vote |
| `verdict` | what happens | 2.9 | a verdict: knocks, and a murmur |
| `dream` | what happens | 4.6 | a dream arrives: soft chimes |
| `dream_day` | what happens | 2.6 | the same chimes in daylight: somebody does what they dreamed |
| `goal` | what happens | 1.8 | somebody reaches what they live for: a small bright run |
| `idea` | what happens | 1.3 | somebody has an idea |
| `new` | what happens | 2.4 | something is made for the first time in this world |
| `birth` | what happens | 3.6 | a child is born: four notes, and its first cry |
| `love` | what happens | 2.8 | two people find each other |
| `farewell` | what happens | 5 | somebody has died |
| `arrive` | what happens | 2 | a stranger at the door, and a friendly word |
| `learn` | what people do | 0.9 | somebody knows something they did not know yesterday |
| `lost` | what happens | 2.4 | nobody knows anymore how it was done |
| `era` | what happens | 4.6 | a new age begins |
| `wonder` | what happens | 4.4 | something in the sky that nobody has a word for |
| `finished` | what happens | 2 | a building is finished: the last nail, and a “there” |
| `town` | what happens | 3 | a town is founded: a hammer, and a cheer |
| `shipbell` | what happens | 3.8 | a ship leaves: its bell, and water |
| `shiphorn` | what happens | 4.4 | a steamer leaves: its horn, and water |
| `find` | what happens | 1.5 | something glitters in the rock |
| `gush` | what happens | 2.2 | water breaks into the mine |
| `cavein` | what happens | 3 | the roof of a tunnel comes down |
| `breakthrough` | what happens | 3 | a tunnel is through: stones fall, and there is wind from the other side |
| `oil` | what happens | 1.8 | something black gurgles up |
| `empty` | what happens | 1.6 | the last of it is gone: a knock on an empty barrel |
| `stones_fall` | what happens | 1.7 | a gate or a wall is shut with stones |
| `fire` | around them, loop | 3.4 | a fire crackles |
| `river` | around them, loop | 3.8 | a river, or a brook |
| `sea` | around them, loop | 6.8 | waves on a beach |
| `trees` | around them, loop | 4.6 | wind in the leaves |
| `wind` | around them, loop | 5 | the wind itself |
| `rain` | around them, loop | 3.6 | rain |
| `crickets` | around them, loop | 3 | crickets on a summer night |
| `frogs` | around them, loop | 4 | frogs by the water |
| `hum` | around them | 1.3 | bees at their hive |
| `swarm` | around them | 1.6 | a swarm of bees in the air |
| `mill` | around them, loop | 3.4 | a mill turns: wood, sails, stone |
| `turbine` | around them, loop | 3 | three long wings against the wind |
| `waterwheel` | around them, loop | 3.48 | a wheel in the brook |
| `forge` | around them, loop | 3.4 | a forge, somewhere behind a wall |
| `market` | around them, loop | 4 | a market: many voices, a coin, a chicken |
| `factory` | around them, loop | 2.4 | an engine that never sleeps |
| `station` | around them, loop | 3 | a locomotive, waiting under steam |
| `street` | around them, loop | 4.4 | a street with cars |
| `station_whistle` | around them | 1.7 | the whistle of a locomotive |
| `bird_spring` | around them | 1.9 | a bird in spring and summer: blackbird, tit, finch, cuckoo, wren, robin |
| `bird_winter` | around them | 1.3 | a bird in winter: a thin one, a crow, a sparrow |
| `owl` | around them | 2.4 | an owl |
| `beast_duck` | around them | 0.8 | a duck |
| `beast_goat` | around them | 1.05 | a goat |
| `beast_sheep` | around them | 1.2 | a sheep |
| `beast_boar` | around them | 0.8 | a wild boar |
| `beast_pig` | around them | 0.95 | a pig |
| `beast_deer` | around them | 0.75 | a deer barks |
| `beast_wolf` | around them | 3.8 | a wolf, far away |
| `beast_horse` | around them | 1.8 | a horse neighs |
| `beast_snort` | around them | 0.75 | a horse blows through its nose |
| `beast_cow` | around them | 1.9 | a cow |
| `beast_dog` | around them | 0.75 | a dog barks |
| `beast_donkey` | around them | 2.3 | a donkey |
| `beast_hen` | around them | 1.35 | a hen |
| `beast_rooster` | around them | 2 | a rooster, in the morning |
| `thunder` | around them | 4 | thunder, far away: it only rolls |
| `thunder_near` | what happens | 4.6 | thunder close by: a crack, and then it rolls |
| `ding` | what people do | 2.2 | a bell, struck once |
| `school_bell` | what people do | 1.7 | a hand bell: school begins |
| `clock_strike` | what people do | 4.4 | a tower clock strikes three |
| `clock` | what people do | 2 | a clock ticks |
| `pot_ring` | what people do | 0.7 | somebody knocks on a pot, and it rings |
| `knock_wood` | what people do | 0.4 | somebody knocks on wood |
| `knock_stone` | what people do | 0.36 | somebody taps a stone |
| `knock_metal` | what people do | 0.9 | somebody taps metal with a fingernail |
| `knock_glass` | what people do | 1 | a glass that rings |
| `bricks` | what people do | 0.6 | bricks put one on the other |
| `pour` | what people do | 1.2 | water poured into a vessel that fills |
| `winch` | what people do | 1.1 | a rope runs over a wheel, and a pawl clicks |
| `steam` | what people do | 1.9 | a steam engine: it puffs, and puffs again |
| `steam_whistle` | what people do | 1.6 | a factory whistle |
| `motor` | what people do | 1.9 | an engine is started: it coughs, and runs |
| `generator` | what people do | 1.4 | something begins to hum |
| `bulb` | what people do | 0.7 | a switch, and light |
| `zap` | what people do | 0.55 | a spark jumps |
| `telegraph` | what people do | 1.2 | a telegraph taps |
| `beep` | what people do | 0.9 | a machine that thinks |
| `robot` | what people do | 1.1 | a machine that walks and says so |
| `television` | what people do | 1.6 | a hiss, and then a tune |
| `modem` | what people do | 1.9 | two machines greet each other over a wire |
| `fridge` | what people do | 1.5 | something that keeps cold, and shudders |
| `ping` | what people do | 1.5 | an echo from far up |
| `siren_test` | what people do | 2 | a siren is tried out, once |
| `rockdrill` | what people do | 0.9 | a drill that hammers its way into the rock |
| `rattle` | what people do | 0.6 | a rattle |
| `ball` | what people do | 1.1 | a ball bounces, lower each time |
| `top` | what people do | 1.3 | a spinning top |
| `puff_out` | what people do | 0.5 | a flame is lit, or blown out |
| `sandclock` | what people do | 1.1 | sand runs through a narrow neck |
| `churn` | what people do | 0.9 | a churn goes up and down |
| `laser` | what people do | 1.2 | something new hums very high |
| `creaking` | what people do | 1.7 | a swing goes back and forth |
