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

## What must hold
- A test goes through every kind of action (`G.acts`, every type an act can have, every pose, every step), every kind of event and every building people work at: each has a sound, or stands on a short list of what is silent, with the reason.
- No sound is longer than it says, starts or ends with a click, or is louder than its group allows: big events around -16 dB, actions around -26, steps around -34, surroundings around -38 (RMS of the loudest 200 ms, before the slider).
- They can be told apart: what one hears at the same time in a village differs clearly in pitch, brightness or rhythm.
- Below 0.3 ms per picture in a village with 40 people in view, below 8 MB of buffers, and nothing stutters while they are baked.
- Sounds never change the world: `G.rnd` is not touched, and the same world lives the same life with and without sound.
