/* Garden of Two — more inventions, and what they are made of. They answer what has come into the world since the first list was written: winters and droughts, floods and storms
   and an earth that moves, laws and quarrels, towns far apart from each other, and rock that does not grow back (design/MORE.md).
   In the same shape as js/10-catalog.js and js/11-recipes.js, all in one place: uses, with, at, needs, makes; spark: the thought, in their own words; how, when: our own history.
   more: true. These come in between the others, on a clock of their own, and who thinks of what depends on what has happened there: js/50-things.js, where it also says what each of them does. */
(function () {
  /* ------------------------------------------------------------------ raw materials, and where they are found */
  function raw(id, name, extra) { G.RAW[id] = Object.assign({ id: id, name: name, many: name, kind: 'raw', more: true }, extra); }
  raw('limestone', 'Limestone');
  raw('silver_ore', 'Silver ore');
  raw('cinnabar', 'Cinnabar');
  raw('cotton', 'Cotton');
  raw('coffee_bean', 'Coffee beans');
  raw('spice', 'Spice');

  /* grows, on a planet that nobody has seen yet: js/15-planet.js asks G.alsoGrows (js/50-things.js) */
  function node(id, name, extra) { G.NODE[id] = Object.assign({ id: id, name: name, more: true, solid: true }, extra); }
  node('limerock', 'White rock', { once: true, gives: { limestone: { max: 12, grow: 0, role: 'mine' } } });
  node('silverrock', 'Silver vein', { once: true, vein: true, gives: { silver_ore: { max: 14, grow: 0, role: 'mine', power: 2 } } });
  node('redrock', 'Red vein', { once: true, vein: true, gives: { cinnabar: { max: 10, grow: 0, role: 'mine', power: 2 } } });
  node('cottonbush', 'Cotton bush', { gives: { cotton: { max: 5, grow: 1.6 } } });
  node('coffeebush', 'Coffee bush', { gives: { coffee_bean: { max: 5, grow: 1.4 } } });
  node('spicevine', 'Spice vine', { gives: { spice: { max: 4, grow: 1.2 } } });

  /* cotton is as good to spin as wool and flax are */
  G.INV.yarn.uses = { 'wool|flax|cotton': 2 };

  /* ------------------------------------------------------------------ inventions */
  function item(id, name, kind, era, want, made, spark, does, how, when) {
    G.INV[id] = Object.assign({ id: id, name: name, kind: kind, era: era, want: want, uses: {}, with: [], at: null, needs: [], makes: 1, fx: {}, spark: spark, does: does, how: how, when: when, more: true }, made);
  }

  /* The Age of Seeds */
  item('ice_skates', 'Ice skates', 'goods', 2, 'joy', { uses: { bone: 2, cord: 1 }, with: ['rock_knife', 'stone'], needs: ['bone_needle'], fx: { joy: 1 } },
    'I fell on the ice eleven times today. The twelfth time I got quite far.',
    'Makes winter a game, and a frozen path a quick one.', 'A long leg bone was ground flat on one side and tied under the foot. People did not lift their feet, but pushed themselves along with a pointed stick.', 'at least 4,000 years ago, in the north of Europe');
  item('wrestling_ring', 'Wrestling ring', 'place', 2, 'joy', { uses: { stick: 6, sand: 4, cord: 2 }, with: ['digging_stick'], needs: ['story_circle'], w: 3, h: 3, fx: { joy: 1 } },
    'If those two want to push each other around, they can do it on soft sand, and all of us will watch.',
    'Two who are angry settle it here, and nobody is badly hurt.', 'A round patch of soft ground with people standing around it. In a tomb at Beni Hasan in Egypt more than two hundred pairs of wrestlers are painted on one wall, hold after hold.', 'painted in Egypt about 4,000 years ago');
  item('incense', 'Incense', 'goods', 2, 'wonder', { uses: { resin: 2, herb: 1 }, with: ['stone'], at: 'campfire', needs: ['pitch'], makes: 2, fx: { joy: 1 } },
    'The herbs fell into the fire, and for one evening nobody smelled of fish.',
    'Burned where people come together. The evening gets calmer.', 'Resin and dried herbs were crushed and laid on glowing coals. Queen Hatshepsut sent ships to Punt for it, and they came back with thirty-one living incense trees.', 'more than 5,000 years ago, in Nubia');

  /* The Age of Clay */
  item('cistern', 'Cistern', 'place', 3, 'health', { uses: { stone: 6, clay: 6 }, with: ['digging_stick', 'basket'], needs: ['well'], w: 2, h: 2, fx: { health: 1 } },
    'All spring the water ran past us, and now we stand here and look at the dust. We should have asked it to stay.',
    'Keeps the rain of spring for a dry summer.', 'A pit was lined with stone and clay so that it held water, and channels led the winter rain into it. At Jawa, in the desert of Jordan, a whole town lived on water stored like this.', 'about 5,000 years ago, in Jordan');
  item('dike', 'Dike', 'place', 3, 'safe', { uses: { clay: 6, stone: 4, reed: 4 }, with: ['digging_stick', 'basket'], needs: ['water_channel'], w: 3, h: 1, on: 'shore', multi: true },
    'The river has been in my house twice. It never once knocked.',
    'Floods and great waves stop in front of it.', 'Clay, stones and bundles of reed were piled up into a long bank. At Tel Hreiz, people set up a wall of boulders more than 300 feet long against the rising sea. In the end the sea won.', 'about 7,000 years ago, on the coast of Israel');
  item('stilt_house', 'House on stilts', 'home', 3, 'rest', { uses: { log: 6, reed: 4, cord: 3 }, with: ['hand_axe'], needs: ['hut'], w: 2, h: 2, beds: 4, rest: 4, warm: 2, multi: true, fx: { rest: 1 } },
    'If the water wants to go through the house, let it go under the floor.',
    'A home that a flood does not touch.', 'Trunks were driven into the soft ground beside a lake, and a floor and a house were built on top of them. The mud kept the posts, and even bread and cloth, for thousands of years.', 'about 7,000 years ago, around the Alps');
  item('scales', 'Scales', 'goods', 3, 'store', { uses: { copper: 1, cord: 2, stick: 1 }, with: ['rock_knife'] },
    'Your handful and my handful have never been the same handful.',
    'What is paid is what was agreed, so fewer people argue about it.', 'A beam hung from a cord in its middle, with a pan on either side. In one pan lay the goods, in the other stones that everybody knew the weight of.', 'at least 4,600 years ago, in Egypt');
  item('seal', 'Seal', 'tool', 3, 'learn', { uses: { bone: 1, clay: 1 }, with: ['rock_knife', 'stone'], needs: ['writing'] },
    'They say they never promised. Next time there will be a mark on the promise, and the mark will be theirs.',
    'A promise between towns with a mark on it holds longer.', 'A small picture was cut into stone or bone and pressed into wet clay over a knot or a lid. Whoever opened the jar had to break the picture. Hundreds of such broken ones were found at Tell Sabi Abyad.', 'about 8,000 years ago, in Syria');
  item('calendar', 'Calendar', 'goods', 3, 'food', { uses: { hide: 1, charcoal: 1 }, with: ['rock_knife'], needs: ['standing_stones', 'writing'], fx: { food: 1, learn: 1 } },
    'We sowed too early, and the next year we sowed too late. Somebody should write down when it was right.',
    'They know when to sow, and no feast is ever forgotten.', 'The Egyptians counted twelve months of thirty days and added five days for birthdays of gods. A bright star that came back at dawn told them that the river was about to rise.', 'about 5,000 years ago, in Egypt');
  item('law_stone', 'Law stone', 'place', 3, 'learn', { uses: { 'limestone|stone': 6 }, with: ['hand_axe'], needs: ['writing'], w: 1, h: 1, fx: { learn: 1 } },
    'Everybody remembers the law a little differently, and always in their own favor.',
    'Anybody can read the laws. They are broken less often, and it takes more to strike one.', 'Laws were cut into a tall stone and set up where people passed. The one of King Hammurabi is over seven feet high, and there are almost three hundred laws on it.', 'about 3,750 years ago, in Babylon');
  item('gold_pan', 'Gold pan', 'tool', 3, 'gather', { uses: { copper: 1 }, with: ['stone'], opens: ['gold'] },
    'My feet glittered when I came out of the river. All day I have been washing mud to see it again.',
    'Washes a little gold out of the river, slowly, and for ever.', 'Sand from a river was swirled with water in a flat pan until only the heavy grains were left. In the mountains of Georgia sheepskins were laid into the streams, and the gold caught in the wool.', 'more than 6,000 years ago');
  item('tree_nursery', 'Tree nursery', 'place', 3, 'gather', { uses: { stick: 6, cord: 1, nut: 3 }, with: ['digging_stick'], needs: ['field'], w: 3, h: 2, fx: { gather: 1 } },
    'The forest is so far away by now that I have to take lunch along.',
    'Felled trees stand again in half the time.', 'Seeds were sown close together in good earth, watered and weeded, and planted out when they could stand alone. Cato wrote down for Roman farmers how to lay out such a bed.', 'about 2,200 years ago, in Rome');

  if (G.RAW.gem) G.INV.seal.uses = { 'bone|gem': 1, clay: 1 };                 // where somebody has been down in a mine: js/24-ground.js

  /* The Bronze Age */
  item('coins', 'Coins', 'goods', 4, 'store', { uses: { 'silver_ore|gold|copper': 2 }, with: ['crucible', 'stone'], at: 'smelter', needs: ['scales', 'bronze'], makes: 4 },
    'I have a goat and you have pots, and neither of us wants to carry the goat home again.',
    'Trade is worth more, and a little can be put aside. Some put aside more than others.', 'Small lumps of gold and silver, all of one weight, were laid on an anvil and struck with a stamp. The first ones show the head of a lion.', 'about 2,600 years ago, in Lydia');
  item('mortar', 'Mortar', 'part', 4, 'rest', { uses: { limestone: 2, sand: 2 }, at: 'kiln', makes: 4 },
    'The wall is made of good stones, and they do not know each other. Something has to introduce them.',
    'Walls built with it hardly crack when the ground moves.', 'Limestone was burned until it crumbled, then mixed with water and sand. While it hardens it takes back from the air what the fire drove out of it, and turns into stone again.', 'burnt lime about 9,000 years ago');
  item('crane', 'Treadwheel crane', 'place', 4, 'craft', { uses: { plank: 4, wheel: 1, cord: 4 }, with: ['bronze_tools'], needs: ['lever'], w: 2, h: 3, fx: { craft: 1 } },
    'Six of us lifted that stone, and four of us cannot stand up straight anymore.',
    'Stone buildings and great works go up a third faster.', 'Two people walked inside a big wheel, the wheel wound up a rope, and the rope lifted stones that no crowd of people could have carried. A Roman tomb shows one at work, with people on the ropes and a palm branch on top.', 'lifting with ropes and winches about 2,500 years ago, in Greece');
  item('level', 'Water level', 'tool', 4, 'travel', { uses: { plank: 1, bronze: 1 }, with: ['saw', 'bronze_tools'], fx: { craft: 1 } },
    'The channel was meant to run down to the field. The water has explained to us where down is.',
    'Roads, channels and tunnels take less time, and both sides meet.', 'Water in a groove along the top of a beam lies flat, wherever the beam stands. On the island of Samos a tunnel of 3,400 feet was dug from both ends, and the two sides met in the middle.', 'about 2,500 years ago, in Greece');
  item('quake_jar', 'Earthquake jar', 'tool', 4, 'safe', { uses: { bronze: 3 }, with: ['crucible'], at: 'smelter' },
    'The ground did not tell anybody that it was coming. Next time I want to hear of it before the roof does.',
    'Drops a ball when the ground moves far away, and people are outside before it comes.', 'Zhang Heng set eight dragons on a bronze jar, each with a ball in its mouth and a toad below it. One day a ball fell, and nobody had felt anything. Days later a rider came with the news.', 'the year 132, in China');
  item('fish_pond', 'Fish pond', 'place', 4, 'food', { uses: { stone: 6, clay: 4 }, with: ['digging_stick', 'net'], needs: ['water_channel'], w: 3, h: 2, fx: { food: 1 } },
    'In winter the fish are under the ice and I am on top of it. I would like us to be closer.',
    'Fish beside the house, also in winter.', 'A pond was dug, filled from a channel and stocked with young carp, which eat almost anything. Fan Li is said to have written a small book about it after he had grown rich with it.', 'about 2,500 years ago, in China');
  item('storm_cellar', 'Storm cellar', 'place', 4, 'safe', { uses: { plank: 4, stone: 6 }, with: ['bronze_tools', 'digging_stick'], needs: ['brick_house'], w: 2, h: 1 },
    'The wind took the roof and left us the floor. So the floor is where we should be, or better, under it.',
    'Everybody goes down there when the wind comes, and hardly anybody is hurt.', 'A room in the ground beside the house, with a heavy door that lies almost flat. In good years there were potatoes in it, and in bad hours the whole family sat between them.', 'on the American plains, about 150 years ago');

  /* The Iron Age */
  item('astrolabe', 'Astrolabe', 'tool', 5, 'travel', { uses: { bronze: 2, 'silver_ore|gold': 1 }, with: ['bronze_tools'], needs: ['standing_stones', 'writing'], fx: { travel: 1 } },
    'We sailed three nights in the wrong direction, and all the stars were watching us do it.',
    'Ships find their way at night, and through bad weather.', 'A flat map of the sky turned on a plate of brass, with a pointer that was held up to a star. The oldest one with a date on it was made in Baghdad in the year 927.', 'thought of about 2,000 years ago, in Greece');
  item('ice_house', 'Ice house', 'place', 5, 'store', { uses: { brick: 6, log: 3, fiber: 4 }, with: ['digging_stick', 'bronze_tools'], needs: ['brick_house'], w: 2, h: 2, fx: { store: 1 } },
    'In winter I curse the ice and break it with my heel. In August I would give a goat for a piece of it.',
    'Food keeps through the summer.', 'Ice was cut in winter and packed in straw in a thick-walled house, half under the ground. King Zimri-Lim had one built at Terqa and wrote that no king before him had ever done so.', 'about 3,750 years ago, in Syria');
  item('town_hall', 'Town hall', 'place', 5, 'learn', { uses: { brick: 8, plank: 4, limestone: 2, mortar: 2 }, with: ['saw'], needs: ['writing', 'brick_house'], w: 3, h: 3, fx: { joy: 1 } },
    'We have decided everything that matters standing in the rain. That may be why we decide so quickly.',
    'Meetings have a roof, more people come, and deciding together works for more of them.', 'In Athens five hundred people, drawn by lot, sat on wooden benches in a square hall and talked over what the whole city would vote on.', 'about 2,500 years ago, in Greece');
  item('post_house', 'Post house', 'place', 5, 'travel', { uses: { plank: 6, nails: 2, hide: 2 }, with: ['saw'], needs: ['cart', 'writing'], w: 2, h: 2, fx: { travel: 1 } },
    'My sister lives two valleys away. Once a year I hear of her, from somebody who sells pots.',
    'Letters go from town to town, so friendships far away do not fade.', 'Fresh riders and fresh horses waited a day apart along the road of the Persian kings. A letter crossed 1,600 miles in about nine days. On foot it took ninety.', 'about 2,500 years ago, in Persia');
  item('coffee', 'Coffee', 'food', 5, 'joy', { uses: { coffee_bean: 2 }, with: ['pot'], at: 'campfire', makes: 4, food: 4, joy: 12, lasts: true },
    'The goats ate those red berries and danced half the night. I only want to stay awake until the dishes are done.',
    'Keeps people awake and cheerful, and makes them talk.', 'The seeds of a red fruit were roasted, crushed and boiled. Sufis in Yemen drank it to stay awake for their prayers at night, and a hundred years later there were coffee houses everywhere.', 'about 550 years ago, in Yemen');
  item('spiced_stew', 'Spiced stew', 'food', 5, 'food', { uses: { 'meat|fish|root': 2, spice: 1 }, with: ['pot'], at: 'campfire', needs: ['stew'], makes: 3, food: 52, joy: 16 },
    'It is a good stew. It was a good stew yesterday. It has been a good stew for eleven years.',
    'The best meal so far, and everybody asks for more water.', 'Traces of garlic mustard were found burned onto cooking pots from the western Baltic. It has hardly any food value at all, so it must have been there for the taste.', 'about 6,000 years ago, in Denmark');

  /* The Age of Gears */
  item('umbrella', 'Umbrella', 'goods', 6, 'warmth', { uses: { 'cotton|cloth': 2, stick: 1, iron: 1 }, with: ['iron_tools', 'bone_needle'], makes: 2, fx: { joy: 1 } },
    'I have been wet since this morning, and I own four hats.',
    'Nobody gets wet.', 'Oiled paper or silk was stretched over thin ribs. In the year 21 one that could be folded was made for the carriage of a Chinese emperor. Ribs of steel came much later, from a maker of steel wire in England.', 'about 2,000 years ago, in China');
  item('thermometer', 'Thermometer', 'tool', 6, 'health', { uses: { glass: 1, cinnabar: 1 }, with: ['iron_tools'], at: 'forge', needs: ['lens'], fx: { health: 1 } },
    'I put a hand on the forehead and say warm. You put a hand on it and say hot. Somebody has to know.',
    'Fevers are noticed early, and frost does not surprise the fields.', 'Cinnabar was heated until quicksilver ran out of it, and the quicksilver was sealed in a thin glass tube, where it climbs when it gets warm. Daniel Fahrenheit was the first to make two that agreed with each other.', '1714, in Amsterdam');
  item('barometer', 'Barometer', 'tool', 6, 'safe', { uses: { glass: 1, cinnabar: 2, plank: 1 }, with: ['iron_tools'], needs: ['fire_pump'] },
    'My knee knows about the storm a day before. I would like a knee that everybody can read.',
    'Storms and blizzards are known a day before they come.', 'A tube of glass was filled with quicksilver and turned over in a bowl. The weight of the air held it up, a little higher on fine days and lower before a storm. Torricelli thought of it.', '1643, in Florence');
  item('lightning_rod', 'Lightning rod', 'goods', 6, 'safe', { uses: { iron: 2, copper: 1 }, with: ['iron_tools'], at: 'forge' },
    'It always takes the tallest thing there is. So let us give it something tall that does not mind.',
    'Lightning runs down it into the ground, and leaves the houses alone.', 'A pointed iron rod on the roof, with a wire down into the damp earth. Benjamin Franklin told everybody how to make one in his almanac, and asked for nothing in return.', '1752, in Philadelphia');
  item('greenhouse', 'Greenhouse', 'place', 6, 'food', { uses: { glass: 6, iron: 2 }, with: ['iron_tools'], needs: ['glass_window', 'field'], w: 3, h: 2, fx: { food: 1 } },
    'The old onion behind the window has grown leaves in the middle of winter. I would like a house made of that window.',
    'Fresh food in winter, and a few plants from far away.', 'The Emperor Tiberius wanted cucumbers every day of the year. His gardeners grew them in beds on wheels, under sheets of a clear stone, and rolled them into the sun.', 'about 2,000 years ago, in Rome');
  item('fire_pump', 'Fire pump', 'place', 6, 'safe', { uses: { iron: 3, wheel: 2, leather: 2 }, with: ['iron_tools'], needs: ['barrel', 'gears'], w: 2, h: 1 },
    'I ran to the river eleven times with one bucket, and eleven times the fire was quicker.',
    'A fire in the town is out in a third of the time.', 'Two pistons went up and down in turn and pressed water out of a nozzle. Ctesibius of Alexandria thought of it. Jan van der Heyden added a long hose of leather, so that nobody had to stand next to the fire.', 'about 2,250 years ago, in Egypt');
  item('newspaper', 'Newspaper', 'goods', 6, 'learn', { uses: { paper: 2, ink: 1 }, at: 'printing_press', makes: 3, fx: { learn: 1, joy: 1 } },
    'By the time a story has walked around the whole town, the goat in it has turned into a bear.',
    'Everybody hears the news on the same day, and has an opinion about it the next.', 'Johann Carolus copied the news from other cities by hand for people who paid for it. When he had bought a printing press, he let the press do it, once a week.', '1605, in Strasbourg');
  item('courthouse', 'Courthouse', 'place', 6, 'rest', { uses: { brick: 8, limestone: 4 }, with: ['iron_tools'], needs: ['town_hall', 'law_stone'], w: 3, h: 2 },
    'They argued about that fence in my kitchen until midnight. There should be a house for this, and it should not be mine.',
    'Quarrels are heard here, and fewer of them end in blows.', 'In Rome the judges sat in the open air, until Cato had a long hall built for them beside the market square. Everybody could walk in and listen.', 'about 2,200 years ago, in Rome');
  item('encyclopedia', 'Encyclopedia', 'tool', 6, 'learn', { uses: { book: 3, ink: 2 }, with: ['spectacles'], needs: ['printing_press', 'library'], fx: { learn: 2 } },
    'The only one who knew how it was done is gone. I want all of it in one book before the next one goes.',
    'Nothing the town knows is forgotten, and a copy can teach another town.', 'Denis Diderot and his friends asked people in workshops how things were made, and wrote it all down with pictures. It took them more than twenty years, and it was forbidden twice.', '1751 to 1772, in Paris');

  /* The Electric Age, and after */
  item('dam', 'Dam', 'place', 7, 'craft', { uses: { concrete: 6, steel: 3 }, with: ['iron_tools'], needs: ['generator', 'water_channel'], w: 4, h: 2, on: 'shore', fx: { craft: 1 } },
    'That river is strong enough to carry off a bridge, and not once has it offered to help.',
    'No more floods, no drought, and light without coal.', 'A river was held back, and the water it let through turned a wheel, and the wheel turned a generator. On the Fox River in Appleton, Wisconsin, it lit a paper mill and the house of its owner.', '1882, in Wisconsin');
  item('siren', 'Siren', 'place', 7, 'safe', { uses: { steel: 2, wire: 2 }, with: ['iron_tools'], needs: ['generator'], w: 1, h: 2 },
    'I shouted until my voice was gone, and at the other end of town they went on hanging out the washing.',
    'Everybody hides in time, whatever is coming.', 'Air was chopped into puffs by a spinning wheel with holes in it, and the faster it spun, the higher it sang. It also sang under water, so its inventor named it after the sirens of the old stories.', '1819, in Paris');
  item('weather_radar', 'Weather radar', 'place', 8, 'safe', { uses: { steel: 3, wire: 3, transistor: 1 }, with: ['iron_tools'], needs: ['radio', 'barometer'], w: 2, h: 2, fx: { learn: 1 } },
    'Whenever it rains there are small white spots on the screen. I was angry with them until I went outside.',
    'Storms, twisters and floods are known two days before.', 'Radar was built to look for airplanes, and rain got in the way. After the war people began to look at the rain. In Illinois a radar showed for the first time the hook that a storm grows before it sends down a twister.', '1953, in Illinois');
  item('recycling_yard', 'Recycling yard', 'place', 8, 'gather', { uses: { steel: 2, concrete: 3 }, with: ['iron_tools'], needs: ['refrigerator'], w: 3, h: 2, fx: { gather: 1 } },
    'We walk for a day to fetch a basket of ore, past a heap of broken things that were ore once.',
    'Old things give back a part of their metal, glass and plastic.', 'Broken glass was collected and melted down again already in Roman times. A new can made of old cans takes only a twentieth of the power that one made of ore takes.', 'glass about 2,000 years ago, cans since 1968');
  item('air_conditioner', 'Air conditioner', 'goods', 8, 'rest', { uses: { plastic: 2, copper: 1, wire: 1 }, with: ['iron_tools'], needs: ['refrigerator'], fx: { rest: 1 } },
    'I have turned the pillow over so often that it has no cold side left.',
    'The heat does not keep anybody awake.', 'In a printing house in Brooklyn the paper swelled in the damp summer air, and the colors did not meet. Willis Carrier sent the air over cold pipes until it was dry. That it was cool as well was only noticed later.', '1902, in Brooklyn');
})();
