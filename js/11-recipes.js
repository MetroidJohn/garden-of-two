/* Garden of Two — what every invention is really made of, and the words on its card.
   Written from research into archaeology and craft history (sources: design/sources.md). uses: used up. with: the tool that
   shapes it. at: where it is made. needs: know-how it grew from. spark: the thought, in their own words. how, when: our own history. */
(function () {
  function r(id, uses, tools, at, needs, makes, spark, does, how, when) {
    var i = G.INV[id];
    i.uses = uses; i.with = tools; i.at = at; i.needs = needs; i.makes = makes; i.spark = spark; i.does = does; i.how = how; i.when = when;
  }
  r("rock_knife", { flint: 1 }, ["stone"], null, [], 1,
    "I cut my thumb on a broken rock today. That edge could cut other things too.",
    "Cuts fiber, hide and wood.", "A round hammerstone struck the edge of a core of flint or other hard stone, and each good blow split off a thin, sharp flake.", "about 2.6 million years ago");
  r("hand_axe", { flint: 1 }, ["stone"], null, [], 1,
    "However hard I pull, that dead branch will not break. A heavy stone with an edge might bite it.",
    "Chops down trees, so there are logs to build with.", "A big flake of flint or volcanic rock was chipped around its edges and on both faces with a hammerstone until it came to a point.", "about 1.76 million years ago");
  r("cord", { fiber: 3 }, ["rock_knife"], null, [], 2,
    "Wet grass twisted around my finger and would not let go. Twisted things hold on.",
    "Ties, binds and strings things together.", "Plant fibers were stripped thin with a stone edge, twisted into strands, then twisted together the other way so they held.", "about 41,000 to 52,000 years ago");
  r("digging_stick", { stick: 1 }, ["rock_knife"], null, [], 1,
    "The root is still down there and my nails are broken. A pointed stick would not mind the dirt.",
    "Digs up roots and breaks the ground for seeds.", "A thin alder trunk was trimmed of its branches and shaped with stone tools, and its wear suggests it dug the ground by a lake.", "about 430,000 years ago");
  r("wooden_spear", { stick: 1 }, ["rock_knife"], null, [], 1,
    "Fish always see my hands coming. A long sharp stick could get there first.",
    "Catches fish and brings home meat and hides.", "A yew branch was scraped down to a long, sharp taper, and in modern tests a notched flint flake did that job best.", "about 400,000 years ago");
  r("fire_drill", { stick: 2 }, ["rock_knife"], null, [], 1,
    "Rubbing my palms together makes them hot. Would two dry sticks get hot enough to glow?",
    "Turns two dry sticks into a glowing ember.", "A dry stick was spun between the palms in a notch cut into a softwood board until the hot dust glowed and could light dry grass.", "about 7,000 years ago (oldest kit found)");
  r("campfire", { stick: 4, stone: 4, fiber: 1 }, ["fire_drill"], null, [], 1,
    "This ember is so small and the night is so cold. I think it would grow if I kept feeding it.",
    "Keeps people warm, lights the night and cooks food.", "An ember was fed with dry tinder and then with sticks, and some Stone Age hearths were lined with river pebbles.", "about 790,000 years ago");
  r("torch", { stick: 2, resin: 1, fiber: 1 }, ["rock_knife"], "campfire", [], 1,
    "The fire cannot follow me into the dark. A piece of it could.",
    "Carries fire anywhere and calms bees with smoke.", "Several dry pine or juniper branches were bundled with bark and vines, fed with pine resin, and lit at the fire.", "about 41,000 years ago");
  r("pitch", { resin: 2 }, ["stick"], "campfire", [], 2,
    "No matter how I scrub, pine sap stays on my fingers. Maybe it could hold other things too.",
    "Glues stone to wood so it stays put.", "Pine resin hardens in the air, so it was warmed over a small fire until soft and pressed between a stone tool and its handle.", "about 40,000 to 55,000 years ago");
  r("stone_spear", { stick: 1, flint: 1, cord: 1, pitch: 1 }, ["stone", "rock_knife"], null, ["wooden_spear"], 1,
    "That thick hide turned my spear aside, yet it never stops my knife. What if the spear carried the knife?",
    "Stops big animals that a wooden point cannot.", "A point of flint or obsidian was flaked with a hammerstone, then fixed to a wooden shaft with plant twine and sticky resin.", "about 280,000 years ago");
  r("stone_axe", { stone: 1, stick: 1, cord: 1, pitch: 1 }, ["stone", "hand_axe"], null, [], 1,
    "Every chop stings my hand. A longer arm would swing harder and hurt less.",
    "Fells trees faster and spares the hand.", "A stone blank was flaked to shape, ground sharp on sandstone, and fixed to a wooden handle with plant fiber and resin.", "about 44,000 to 49,000 years ago");
  r("stone_pick", { stone: 1, stick: 1, cord: 1 }, ["stone", "stone_axe"], null, [], 1,
    "A woodpecker opens hard wood with one sharp beak. I could use a beak for this rock.",
    "Breaks copper, tin and coal out of the rock.", "Heavy picks were chipped from hard stone with hammerstones, and later miners cut a groove around the head to lash on a handle.", "about 43,000 years ago");
  r("bone_needle", { bone: 1 }, ["rock_knife", "stone"], null, ["cord"], 1,
    "I can poke a hole with a thorn, but the cord never follows. The thorn needs a hole of its own.",
    "Sews hides and cloth together with cord.", "A splinter was cut from an animal bone with a flint graver, rubbed sharp on sandstone, and its eye was bored from both sides.", "about 40,000 years ago");
  r("fish_hook", { "shell|bone": 1, cord: 1 }, ["rock_knife", "stone"], null, [], 1,
    "A bramble caught my arm and held tighter when I pulled. A fish could be caught the same way.",
    "Catches fish without chasing them.", "The hook was carved from a sea snail shell, ground to a point on sandstone, and tied to a line of plant fiber.", "about 23,000 years ago");
  r("bow", { stick: 1, cord: 1, feather: 1, flint: 1 }, ["rock_knife", "stone"], null, ["stone_spear"], 1,
    "When I let go of that bent branch, it flung a twig farther than I can throw. What else could it fling?",
    "Hits deer and ducks from far away.", "A stave of elm or yew was shaved to shape with flint blades and strung with cord, and its arrows were given flint tips and feathers.", "about 60,000 years ago");
  r("throwing_stick", { stick: 1 }, ["rock_knife"], null, [], 1,
    "I threw the first thing in my hand, and it was a stick, and the growling stopped. I would like to choose the stick next time.",
    "Flies farther than an arm is long, and can be picked up again.", "A piece of spruce was split, scraped smooth and pointed at both ends, so that it turned in the air. One as long as an arm lay beside a lake at Sch\u00f6ningen, among the bones of horses.", "about 300,000 years ago, at Sch\u00f6ningen");
  r("club", { log: 1 }, ["hand_axe"], null, [], 1,
    "It came close enough to smell. I do not want to do that again with empty hands.",
    "Keeps teeth at the length of an arm. It is heavy, and it does not miss much.", "A young trunk was cut where the root makes it thick, and the thin end was scraped until it lay well in the hand. Wood rots, and so nobody has the first one. What is left is a skull from Atapuerca with two dents of the same shape.", "perhaps about 430,000 years ago: two blows on a skull from Atapuerca");
  r("spear_thrower", { stick: 2, bone: 1, flint: 1 }, ["rock_knife"], null, ["stone_spear"], 1,
    "My arm is too short to throw that far. What if I had a longer arm, for only as long as I throw?",
    "Throws a light spear twice as far, and hard enough for a bear.", "A hook was carved from antler or bone and tied to a stick as long as a forearm. The end of a light spear sat in the hook, and the stick went on pushing when the arm had already stopped.", "about 17,500 years ago, at Combe Sauni\u00e8re");
  r("bolas", { stone: 2, cord: 1, hide: 1 }, ["rock_knife"], null, ["cord"], 1,
    "It ran, and I ran, and it has four legs. Somebody should tie two of them together, from back here.",
    "Wraps itself around the legs. Whatever it was, it stops for a while.", "Round stones with a groove, or stones in small bags of hide, were tied to the ends of a few cords. One held the middle, swung them overhead and let go.", "about 14,500 years ago, at Monte Verde");
  r("sling", { cord: 1, hide: 1 }, ["rock_knife"], null, ["cord"], 1,
    "I swung the bag around, and a pebble flew out of it and over the river. I have been looking for that pebble ever since, and for a bag that does it again.",
    "Throws a pebble farther than any arm. There are pebbles everywhere, and some of them can be found again.", "Two cords were tied to a small cradle of hide or braided fiber. A round stone lay in it, went around once or twice, and flew when one of the cords was let go. Heaps of stones made for it have been found in the oldest villages.", "about 8,000 years ago; the oldest one that is left lay in a cave in Nevada, and is 4,500 years old");
  r("lever", { log: 1 }, ["stone_axe"], null, ["lean_to"], 1,
    "The old hut is in the way, and so is that rock. I leaned on a pole, and the whole thing lifted.",
    "Lifts stones, and takes old buildings apart.", "A strong pole laid across a small stone lifts a weight many times heavier than the person who leans on it.", "at least 5,000 years ago");
  r("sledge", { log: 2, stick: 1, cord: 1 }, ["stone_axe"], null, [], 1,
    "My back aches from all this carrying. Dragged over wet grass, the same load slides along behind me.",
    "Slides loads too heavy to carry.", "Runners were hewn from wood with stone axes and chisels, then joined by crosspieces lashed through holes so the frame could flex.", "about 9,000 years ago");
  r("roast", { "fish|meat|root": 1 }, ["stick", "rock_knife"], "campfire", [], 1,
    "My supper fell in the fire and came out smelling wonderful. Next time I will do it on purpose.",
    "Makes meat, fish and roots hot, soft and good to eat.", "Meat was sliced with flint blades and roasted over a hearth, and starchy roots were laid in the hot ash until they turned soft.", "about 300,000 years ago");
  r("fish_trap", { stick: 6, cord: 2 }, ["rock_knife"], null, ["basket"], 1,
    "A fish swam into my basket and could not find its way out. A basket could fish while I sleep.",
    "Catches fish day and night with nobody watching.", "Thin rods of alder, birch or dogwood were cut with stone tools and tied with cord into a cone that fish could enter but not leave.", "about 8,000 years ago");
  r("net", { cord: 3, stone: 1 }, ["bone_needle"], null, [], 1,
    "The spider hangs up threads and waits for her supper. I have cord, so why do I chase every fish?",
    "Catches many fish at once.", "Willow bark cord was worked into wide mesh, likely with a bone needle, then hung from bark floats and weighed down with stones.", "about 10,500 years ago");
  r("drying_rack", { stick: 5, cord: 2 }, ["rock_knife"], null, ["roast"], 1,
    "Everything on the ground went bad. The strip I left hanging in the smoke did not.",
    "Dries meat and fish so they keep for a long time.", "Meat was cut into thin strips and hung on a frame of tied poles, where sun, wind and smoke dried it before it could rot.", "about 19,000 years ago");
  r("hoe", { stone: 1, stick: 1, cord: 1 }, ["stone", "hand_axe"], null, ["field"], 1,
    "One poke, one little hole, and my back aches. A wide stone on the stick could open a whole row.",
    "Breaks up soil faster than a digging stick.", "A broad stone blade was flaked to shape and tied across the end of a wooden handle with thongs, sometimes set in sticky bitumen.", "about 7,000 years ago");
  r("sickle", { flint: 2, stick: 1, pitch: 1 }, ["stone", "rock_knife"], null, [], 1,
    "When I pull the stalks, half the grain drops in the dirt. A row of little teeth would cut clean.",
    "Cuts a whole handful of grain in one stroke.", "Small flint blades were set in a row in a groove cut along a wooden or bone handle, and stuck fast with bitumen, a natural tar.", "about 23,000 years ago");
  r("field", { grain: 3 }, ["digging_stick"], null, [], 1,
    "Grain is growing where I spilled some last time. The ground gives back more than I dropped.",
    "Grows grain close to home, season after season.", "Instead of eating all their wild wheat and barley, people sowed some of it in soil they had loosened with digging sticks.", "about 11,500 years ago");
  r("quern", { stone: 2 }, ["stone"], null, ["hand_axe"], 1,
    "These seeds are so hard they hurt my teeth. Let the stones do the chewing.",
    "Grinds hard grain into something soft.", "A block of hard stone was flaked to shape with a hammerstone, then pecked all over its face so that it stayed rough enough to grind.", "about 32,000 years ago");
  r("flour", { grain: 2 }, ["quern"], null, [], 2,
    "The longer I rub, the softer it gets. It is like dust, and it smells good enough to eat.",
    "Becomes dough, the start of every bread.", "Wild oats were dried with a little heat, then pounded and ground to powder with a stone that still carries their starch.", "about 32,000 years ago");
  r("flatbread", { flour: 1 }, ["stone"], "campfire", [], 2,
    "Some wet flour stuck to a hot stone by the fire. I peeled it off and ate it, and I want more.",
    "Fills the belly and keeps for days.", "Flour ground from wild wheat, barley and roots was mixed with water and baked in thin cakes on a hearth built of flat stones.", "about 14,400 years ago");
  r("stew", { "root|mushroom": 1, "meat|fish": 1, herb: 1 }, ["pot"], "campfire", [], 3,
    "A bit of meat, a few roots, and not enough of either. Together in one pot it might be plenty.",
    "Feeds many from a little of everything.", "Fish or meat simmered with plants in a clay pot on the fire, and some Stone Age cooks added crushed garlic mustard seed for taste.", "about 15,000 years ago");
  r("pen", { log: 4, stick: 6, cord: 2 }, ["stone_axe", "digging_stick"], null, [], 1,
    "I chase the same goats up the same hill every day. They could live here, and I could sit down.",
    "Keeps animals close by for milk and wool.", "Posts were set in the ground and woven with branches, and the trampled dung inside shows that sheep and goats were kept there.", "about 10,000 years ago");
  r("cheese", { milk: 2, flower: 1 }, ["pot", "basket"], null, [], 2,
    "A thistle flower fell in the milk and it went thick. The lumps are the best part.",
    "Turns milk into food that keeps much longer.", "Milk was curdled in a pot with rennet, thistle flowers or fig sap, then drained in a basket or a clay sieve to leave the curd.", "about 7,000 years ago");
  r("oven", { clay: 6, stone: 4, fiber: 2 }, ["digging_stick"], null, ["flatbread"], 1,
    "My bread burns on one side and stays raw on the other. It wants heat all around, like a hot little cave.",
    "Bakes bread evenly, with heat from every side.", "Clay kneaded with chopped straw was built up by hand into a dome over a floor of stones, then dried hard by a fire lit inside.", "about 9,500 years ago");
  r("bread", { flour: 2 }, ["pot"], "oven", [], 4,
    "I forgot the dough overnight, and now it is twice as big and full of bubbles. I want to bake it.",
    "Feeds everyone with big, soft loaves.", "Flour and water stood in a clay bowl until wild yeast soured and raised the dough, then it was baked as a loaf in a hot clay oven.", "about 5,500 years ago");
  r("granary", { log: 4, clay: 4, stone: 3, reed: 4 }, ["stone_axe"], null, ["field", "hut"], 1,
    "The mice eat our grain before we do. A little house on legs would keep them out.",
    "Keeps grain dry and away from mice.", "Round walls of mud and stone held a floor of wooden beams raised on notched stones, so air moved under the grain and mice stayed out.", "about 11,000 years ago");
  r("water_channel", { stone: 5, clay: 4 }, ["digging_stick", "basket"], null, ["field"], 1,
    "I carry water to the field all day while the river just runs past. It could walk here by itself.",
    "Waters the field even when no rain falls.", "Farmers dug a sloping ditch from a stream down to their fields, and some lined the bed with rough stones and burned clay.", "about 8,000 years ago");
  r("plow", { log: 2, cord: 2, stick: 1 }, ["stone_axe"], null, ["pen", "hoe"], 1,
    "The big ram dragged me clear across the pen today. Next time he can drag my hoe.",
    "Lets animals turn the soil for bigger harvests.", "A bent tree limb was hewn into a wooden hook that oxen dragged through the soil, and later its tip was capped with cast bronze.", "about 6,000 years ago");
  r("pie", { flour: 1, "fruit|berry": 2, "egg|milk": 1 }, [], "oven", [], 3,
    "The berries burst and ran into the crust, and nobody says a word. We are all licking our fingers.",
    "Makes an ordinary day feel like a feast.", "Babylonian cooks baked small birds in a crust of flour and milk, and by 1390 English cooks were filling a crust with apples and pears.", "about 3,700 years ago");
  r("leaf_bed", { leaf: 5, fiber: 2 }, [], null, [], 1,
    "The ground has a stone for every one of my bones. Leaves do not.",
    "Something soft between you and the cold ground.", "Sleepers in a South African cave laid thick layers of grass over ash, which kept crawling insects away.", "about 200,000 years ago");
  r("lean_to", { stick: 6, leaf: 6, cord: 2 }, ["rock_knife"], null, ["leaf_bed"], 1,
    "The rain found me in the middle of a good dream. A fallen branch kept the dry spot under it dry.",
    "Keeps rain and wind off two sleepers.", "Branches of willow and oak were set in the ground beside a lake, leaned together and covered with grass and leaves.", "about 23,000 years ago");
  r("hut", { stick: 8, clay: 5, reed: 5 }, ["hand_axe"], null, ["lean_to"], 1,
    "The wind walks straight in one side and out the other. My muddy hands dried hard as rock today.",
    "A warm, dry home for a whole family.", "Sticks were woven between posts like a basket, then plastered with clay mixed with straw, under a roof of reeds.", "at least 6,000 years ago");
  r("pot", { clay: 2, sand: 1 }, ["stone"], "campfire", [], 1,
    "I dropped a lump of clay in the fire. This morning it is hard, and rain sits in it.",
    "Holds water, cooks supper, keeps things safe.", "Coils of clay mixed with sand or grit were pressed together, smoothed with a pebble and hardened in an open fire.", "about 20,000 years ago");
  r("kiln", { clay: 6, stone: 6 }, ["digging_stick"], null, ["pot"], 1,
    "Half my pots cracked in the open fire. The heat keeps running away. I want to shut it in.",
    "A fire hot enough to turn clay to stone.", "Pots were stacked in a clay chamber above the fire, so they baked in even heat, away from the flames.", "about 8,000 years ago");
  r("charcoal", { log: 2 }, [], "kiln", [], 3,
    "The wood that got no air did not burn away. It went black and light, and it burns hotter than ever.",
    "Burns far hotter than wood.", "Wood was stacked, covered with earth and left to smolder with hardly any air, until only black charcoal remained.", "at least 7,000 years ago");
  r("brick", { clay: 2, sand: 1 }, [], "kiln", [], 3,
    "Every pot is a different shape. If I bake plain blocks, all the same, they will sit on each other.",
    "Strong blocks that rain cannot melt.", "Clay was pressed into a wooden frame, dried in the sun and then baked in a kiln until it rang when struck.", "about 6,000 years ago");
  r("potters_wheel", { log: 1, stone: 1, clay: 1 }, ["stone_axe"], null, ["kiln"], 1,
    "I keep walking around this pot to reach the other side. The pot could do the walking.",
    "Makes round, even pots in no time.", "A heavy disc turned on a pivot let the potter shape wet clay with both hands while it spun.", "about 6,000 years ago");
  r("storage_jar", { clay: 3 }, ["stone"], "kiln", ["pot"], 1,
    "Mice in the baskets, damp in the sacks. I want something tall, hard and shut.",
    "Keeps grain, oil and water safe for months.", "Great jars were built from rings of clay, fired in a kiln and closed with a lid, for grain, oil or wine.", "about 8,000 years ago");
  r("well", { stone: 8, cord: 2, log: 1 }, ["digging_stick", "basket"], null, ["pot"], 1,
    "I dug for roots and my hole filled up with water. We have been walking to the river all this time.",
    "Fresh water, right beside the homes.", "On Cyprus people cut round shafts many meters down into soft rock with stone and antler tools, until water seeped in.", "about 10,000 years ago");
  r("brick_house", { brick: 8, log: 3, clay: 3 }, ["stone_axe"], null, ["hut"], 1,
    "A corner of our wall washed away again. These little blocks do not mind the rain at all.",
    "A house the wind cannot get into.", "In the cities of the Indus, walls of same-sized baked bricks were laid in rows with mud between them.", "about 4,500 years ago");
  r("stone_path", { stone: 8, sand: 2 }, ["sledge"], null, [], 1,
    "Three steps out of the door and I am up to my ankles in mud. The flat stones by the river stay clean.",
    "Dry feet and faster walking.", "Flat stones were laid close together on a bed of sand or gravel, so carts and feet did not sink in.", "about 6,000 years ago");
  r("bathhouse", { brick: 6, stone: 4, pitch: 2 }, ["digging_stick"], null, ["soap", "well"], 1,
    "One warm pot of water between nine of us, and I am always the ninth. I want to sit in it.",
    "Warm, clean water for everyone.", "The Great Bath of Mohenjo-daro was built of tightly fitted bricks and sealed with natural tar to hold water.", "about 4,500 years ago");
  r("glass", { sand: 2, ash: 1, charcoal: 1 }, ["crucible"], "smelter", [], 2,
    "The sand under the fire has gone shiny and hard. I can see my finger through it.",
    "Hard, clear, and lets the light through.", "Sand was melted together with the ash of plants, which makes it melt at a heat a good furnace can reach.", "about 4,500 years ago");
  r("glass_window", { glass: 2, plank: 1 }, ["iron_tools"], null, [], 1,
    "I can have the light or I can have the warm. Every day I open the shutter and choose.",
    "Lets light in and keeps the cold out.", "Roman glassmakers spread hot glass into small, greenish panes, which were set in frames of wood or bronze.", "about 2,000 years ago");
  r("timber_house", { plank: 6, nails: 2, brick: 4 }, ["saw"], null, ["brick_house"], 1,
    "There are six of us in one room, and all of us snore. If the walls were lighter, we could build up.",
    "Two floors, a steep roof, room for six.", "Heavy beams were cut to lock into one another as a frame, and the gaps between were filled with brick or clay.", "about 2,000 years ago");
  r("bridge", { plank: 6, log: 4, cord: 3 }, ["bronze_tools"], null, [], 1,
    "The best berries are always on the other side, and my knees remember every crossing.",
    "Crosses the river with dry feet.", "Rows of oak posts were driven into the bed of a lake or river, and planks were laid along the top of them.", "about 3,500 years ago");
  r("statue", { stone: 6 }, ["bronze_tools"], null, ["painted_rock"], 1,
    "There is somebody in this rock. I can see the shoulder already.",
    "A face that will still be here when we are gone.", "A block of limestone was carved with stone tools into a man of full height, with eyes of black volcanic glass.", "about 11,000 years ago");
  r("basket", { reed: 4 }, ["rock_knife"], null, [], 1,
    "Berries, berries, back and forth, and half of them fall. My hands are the problem.",
    "Carries twice as much in one trip.", "Split reeds or bark were woven over and under in rows, and the ends were tucked in to make a rim.", "about 10,500 years ago (oldest whole one)");
  r("reed_cape", { reed: 4, cord: 1 }, ["rock_knife"], null, [], 1,
    "The reeds stand in the rain all day and never look wet. I would like to be a reed.",
    "Sheds rain and cuts the wind.", "The iceman found in the Alps had a mat of long grass with him, knotted together with twisted grass cord.", "about 5,300 years ago");
  r("sandals", { fiber: 3, cord: 1 }, ["rock_knife"], null, [], 1,
    "I found every sharp stone in the valley today. With my feet.",
    "Walks over sharp stones without a word.", "Shredded sagebrush bark was twisted into cord and woven into a flat sole with a flap to cover the toes.", "about 10,000 years ago");
  r("hide_coat", { hide: 2, cord: 1 }, ["bone_needle", "rock_knife"], null, [], 1,
    "The deer was not cold. I have been wondering about that all night.",
    "Keeps the winter out.", "Hides were scraped clean with stone and bone tools, softened, cut to shape and laced together with cord.", "at least 90,000 years ago");
  r("water_skin", { hide: 1, cord: 1 }, ["bone_needle"], null, [], 1,
    "I walked all morning and then had to walk back for one drink. The river will not come with me.",
    "Takes water along on long walks.", "A goat skin was taken off almost whole, tied shut at the legs and neck, and greased so that it held water.", "at least 3,000 years ago");
  r("leather", { hide: 1, bark: 1 }, ["pot"], null, [], 1,
    "The hide I forgot in the brown bark water did not rot. It bends, and it even smells better.",
    "Hide that stays soft and never rots.", "Clean hides lay for weeks in water with crushed oak bark, whose tannin turns skin into leather.", "at least 5,500 years ago");
  r("shoes", { leather: 1, cord: 1 }, ["bone_needle"], null, ["sandals"], 1,
    "Sandals are a fine idea until it snows on your toes.",
    "Warm, dry feet in any weather.", "One piece of cowhide was wrapped around the foot and laced up the front with a leather cord.", "about 5,500 years ago");
  r("spindle", { stick: 1, clay: 1 }, ["rock_knife"], "campfire", ["cord"], 1,
    "My fingers are sore from twisting. But a stick with a lump on it goes on spinning all by itself.",
    "Twists thread quickly and evenly.", "A round weight of clay or stone on a stick kept it spinning while the fibers twisted into thread.", "at least 8,000 years ago");
  r("yarn", { "wool|flax": 2 }, ["spindle"], null, [], 2,
    "The goats leave fluff on every bush. It is a shame to let the bushes be the warm ones.",
    "Long, strong thread for weaving.", "Tufts of wool or flax were drawn out thin and twisted on a spindle, so the fibers held on to each other.", "at least 8,500 years ago");
  r("loom", { log: 2, stick: 4, clay: 2 }, ["stone_axe"], null, ["yarn"], 1,
    "My threads tangle the moment I look away. If they hung straight down, they would have to behave.",
    "Turns thread into cloth.", "Threads hung from a beam, pulled tight by weights of baked clay, while others were passed across them.", "about 8,000 years ago");
  r("cloth", { yarn: 2 }, [], "loom", [], 1,
    "Over, under, over, under. It is a basket, only soft.",
    "Soft, warm, and cut to any shape.", "Thread was passed over and under a row of tight threads, line after line, and each line was beaten close.", "about 8,500 years ago");
  r("woven_clothes", { cloth: 2, yarn: 1 }, ["bone_needle"], null, [], 1,
    "My coat is warm, but it smells of deer and so do I. I would like to smell of nothing.",
    "Light clothes for every day.", "A linen dress from Egypt was cut from woven cloth, finely pleated and sewn with sleeves.", "about 5,000 years ago (oldest woven dress)");
  r("dyed_clothes", { cloth: 2, flower: 2 }, ["pot"], "campfire", ["woven_clothes"], 1,
    "I spilled the flower soup on my sleeve. Everybody asked me how I did it.",
    "Color, for no reason except joy.", "Cloth soaked in warm water with crushed plants took on their color, such as the blue of indigo leaves.", "about 6,000 years ago");
  r("candle", { wax: 1, cord: 1 }, [], "campfire", [], 2,
    "The honeycomb dripped on a string and the string burned half the night.",
    "A small, steady light for the evening.", "A twisted wick was dipped into melted wax or fat again and again, and grew thicker with every coat.", "about 2,500 years ago");
  r("feather_bed", { cloth: 2, feather: 4 }, ["bone_needle"], null, [], 1,
    "The ducks sleep on the ice and look perfectly happy about it.",
    "Sleep like nobody ever slept before.", "Tightly woven cloth was sewn into a big sack and stuffed with the soft down of geese.", "about 2,000 years ago");
  r("herb_remedy", { herb: 2 }, ["pot"], "campfire", [], 2,
    "The bitter tea was horrible. This morning the cough was gone.",
    "Helps the sick get well sooner.", "A clay tablet from Sumer lists remedies made of plants such as thyme and willow, crushed and boiled.", "about 4,000 years ago (first written down)");
  r("soap", { ash: 1, meat: 1 }, ["pot"], "campfire", [], 2,
    "Fat dripped in the ashes, and now my hands come up slippery and cleaner than the rest of me.",
    "Washes away dirt, and sickness with it.", "Animal fat was boiled with water and wood ash, a recipe written down on clay in Babylon.", "about 4,800 years ago");
  r("wool_cloak", { wool: 2, yarn: 2 }, ["bone_needle"], "loom", ["dyed_clothes"], 1,
    "The sheep stands in the snow and chews. It knows something I do not.",
    "The warmest thing anybody has worn.", "Thick wool cloth was woven wide and beaten in water until it matted, so that wind and rain could not get through.", "about 3,400 years ago");
  r("medicine_chest", { glass: 2, herb: 3, plank: 1 }, ["saw"], null, ["herb_remedy", "book"], 1,
    "He was sick in the night, and I spent half of it looking for the right pot in the dark.",
    "The right remedy, found at once.", "Ships' surgeons carried wooden chests fitted with bottles, every remedy in its own place.", "about 400 years ago");
  r("shell_necklace", { shell: 3, cord: 1 }, ["rock_knife"], null, [], 1,
    "This shell already has a hole in it. It wants to be worn. I can tell.",
    "Something pretty, for someone.", "Small sea snail shells were pierced, rubbed with red ochre and strung on a cord.", "about 142,000 years ago");
  r("painted_rock", { clay: 1, "berry|flower": 1 }, ["stone"], null, [], 1,
    "I leaned on the rock with muddy hands, and my hand is still there. It waved at me.",
    "Says that we were here.", "Red ochre was ground between stones and blown around a hand held on the rock, or painted on with fingers.", "at least 51,000 years ago");
  r("bone_flute", { bone: 1 }, ["rock_knife"], null, [], 1,
    "I blew the dust out of a bone and it answered me.",
    "The first music that is not a voice.", "A hollow wing bone of a vulture was scraped smooth, and finger holes were cut into it with a stone blade.", "about 40,000 years ago");
  r("toy", { stick: 1 }, ["rock_knife"], null, [], 1,
    "She has been talking to that stick for days. It only needs a face.",
    "Makes small people very happy.", "A child's grave in Siberia held a little doll with a face carved from soft stone.", "about 4,500 years ago");
  r("drum", { log: 1, hide: 1, cord: 1 }, ["hand_axe"], null, [], 1,
    "The hollow log booms when I kick it. It would boom better with a skin on.",
    "Gets every foot in the village moving.", "A wet skin was stretched over a hollow log or clay pot and tied down, and pulled itself tight as it dried.", "about 7,000 years ago");
  r("story_circle", { log: 3 }, ["hand_axe"], null, ["campfire"], 1,
    "Everybody stands around the fire getting smoke in their eyes. If we sat, somebody might tell something.",
    "A place to sit, listen and remember.", "In a cave in Israel the same big hearth was used again and again, with people eating and working around it.", "about 300,000 years ago");
  r("tally_stick", { bone: 1 }, ["rock_knife"], null, [], 1,
    "How many nights since the moon was thin? I had it on my fingers, but I ran out of fingers.",
    "Remembers numbers, so nobody has to.", "Someone cut 29 neat notches into the leg bone of a baboon, perhaps to count the days.", "about 43,000 years ago");
  r("standing_stones", { stone: 9, log: 2, cord: 2 }, ["digging_stick"], null, ["tally_stick", "field"], 1,
    "On the longest day the sun comes up behind that one hill. Every time. I want to mark the spot.",
    "Shows when to sow and when to reap.", "Great stones were shaped with smaller ones, pulled with ropes and tipped into pits, in line with the midsummer sun.", "about 4,500 years ago");
  r("memorial", { stone: 2, flower: 2 }, ["hand_axe"], null, [], 1,
    "I am afraid I will forget where we laid them. I am more afraid the children will.",
    "A place to go when you miss someone.", "In a cave in Israel graves were lined with sage and mint before the dead were laid in them.", "about 13,000 years ago");
  r("shrine", { stone: 5, flower: 2 }, ["digging_stick"], null, ["painted_rock"], 1,
    "My feet keep bringing me back to this one spot. If stones stood here, others would stop too.",
    "Gives the big questions a quiet place to sit down.", "Rough stones were chosen with care, set upright in dug holes and wedged with smaller ones, in the same age that first laid flowers in graves.", "about 11,000 to 13,000 years ago");
  r("temple", { brick: 8, stone: 6, log: 3 }, ["stone_axe"], null, ["shrine"], 1,
    "It rained on us at the shrine last night and nobody went home. A place like that should have a roof.",
    "A roof over the quiet, with room for everyone.", "At Eridu in Iraq a small room of mud brick was built with a niche and a table, and each later temple rose on the ruins of the one before.", "about 7,000 years ago");
  r("lyre", { log: 1, cord: 2, shell: 1 }, ["rock_knife"], null, ["bone_flute"], 1,
    "The bow hums when I let go of it. A small one hums higher. How many can I tie on one frame?",
    "Plays more than one note at a time.", "Strings were stretched from a wooden arm over a hollow box, which made their soft hum loud enough for a room.", "about 4,500 years ago");
  r("board_game", { clay: 1, shell: 2 }, ["rock_knife"], "kiln", ["toy", "tally_stick"], 1,
    "He says he is cleverer than me. We need some way to settle this without shouting.",
    "Makes long evenings short.", "Squares were scratched or painted on a board, and pebbles or carved pieces raced across it.", "about 5,000 years ago");
  r("writing", { clay: 1, reed: 1 }, ["rock_knife"], null, ["tally_stick", "pot"], 1,
    "I told him four baskets. He says I told him five. The clay would have remembered.",
    "Words that stay after the mouth is shut.", "A cut reed was pressed into damp clay, and its small wedge marks stayed when the tablet dried.", "about 5,400 years ago");
  r("hide_map", { hide: 1, charcoal: 1 }, ["rock_knife"], null, ["painted_rock", "writing"], 1,
    "I drew the river for her in the dust, and then it rained. Next time I will draw it on something.",
    "Shows the way to where you have never been.", "A slab carved in France seems to show a river valley from above, with its streams and hills.", "about 4,000 years ago");
  r("school", { log: 4, brick: 4, reed: 4 }, ["stone_axe"], null, ["writing"], 1,
    "I have explained this eleven times to eleven children. They could all have been sitting here at once.",
    "Everyone learns, not only the lucky ones.", "In Sumer pupils copied signs onto clay tablets again and again, and thousands of their practice pieces survive.", "about 4,500 years ago");
  r("ink", { charcoal: 1, resin: 1 }, ["pot"], null, ["writing"], 2,
    "My sooty fingers leave marks on everything I touch. I should at least choose where.",
    "Writes on anything, not only on clay.", "Fine soot was ground with water and the gum of trees, so that it flowed smoothly and stayed where it was put.", "about 5,000 years ago");
  r("paper", { bark: 1, cloth: 1 }, ["pot"], null, ["ink"], 3,
    "The wasps chew old wood and make the thinnest walls I have ever seen.",
    "Light sheets to write on, as many as you like.", "Bark, hemp and old rags were beaten to mush in water, lifted out on a fine screen, pressed and dried.", "about 2,000 years ago");
  r("book", { paper: 3, leather: 1, ink: 1, yarn: 1 }, ["bone_needle"], null, [], 1,
    "The wind took page four. It is always page four. I am going to sew them to each other.",
    "Keeps a thousand thoughts in the right order.", "Folded sheets were sewn together along one edge and wrapped in a cover of leather or wood.", "about 1,900 years ago");
  r("library", { plank: 6, brick: 6, book: 2 }, ["saw"], null, ["school"], 1,
    "Everyone has one book, and I have read it. If we put them all in one room, I would never come out.",
    "All that anyone knows, under one roof.", "At Ebla in Syria thousands of clay tablets stood sorted on wooden shelves in a palace room.", "about 4,300 years ago");
  r("canoe", { log: 2, pitch: 1 }, ["stone_axe", "torch"], null, [], 1,
    "I sat on a log and floated off with it. It would be better if I could sit in it.",
    "Carries people over deep water.", "A thick pine trunk was hollowed out with tools of flint or antler until one person could sit inside.", "about 10,000 years ago");
  r("bellows", { hide: 2, stick: 2, clay: 1 }, ["bone_needle"], null, ["charcoal"], 1,
    "Blowing on the fire makes it roar and makes me dizzy. A bag of air would not get dizzy.",
    "Makes a fire hotter than breath can.", "A skin bag was pressed with hand or foot, and pushed its air through a clay nozzle into the heart of the fire.", "at least 3,500 years ago");
  r("crucible", { clay: 2, sand: 1 }, [], "kiln", ["charcoal"], 1,
    "Whatever that shiny stuff was, it ran away into the ashes. I need a cup that does not mind the fire.",
    "Holds what is too hot for any pot.", "A thick little cup of clay mixed with sand was baked hard, so that it could stand in the coals and not crack.", "about 7,000 years ago");
  r("smelter", { clay: 6, stone: 6, reed: 3 }, ["digging_stick"], null, ["crucible"], 1,
    "The green stones around the fire are weeping something red. I want to make them weep more.",
    "Melts metal out of stone.", "Ore and charcoal were heated together while people blew air in through reeds tipped with clay, until beads of metal ran out of the rock.", "about 7,000 years ago");
  r("copper", { copper_ore: 2, charcoal: 2 }, ["crucible"], "smelter", [], 2,
    "It went in green and came out the color of sunset, and it is not a stone anymore.",
    "Metal that bends and can be hammered.", "Crushed green malachite gives up its copper when it is heated red hot with charcoal.", "about 7,000 years ago");
  r("copper_axe", { copper: 1, stick: 1, leather: 1 }, ["stone"], null, ["stone_axe"], 1,
    "My stone axe chipped again, so I start over again. This red stuff only dents, and I can hammer that out.",
    "Bites deep, and can be mended.", "The iceman's axe has a cast copper blade, set in a handle of yew with birch tar and wrapped with leather.", "about 5,300 years ago");
  r("bronze", { copper: 2, tin_ore: 1, charcoal: 1 }, ["crucible"], "smelter", [], 3,
    "I dropped a gray stone in with the copper by mistake. The mistake is harder than the copper.",
    "Harder than copper, and easier to cast.", "About nine parts of copper melted with one part of tin make a new metal, stronger than either.", "about 5,300 years ago");
  r("bronze_knife", { bronze: 1, stick: 1 }, ["stone"], "smelter", ["rock_knife"], 1,
    "My old rock knife has a nick for every year. This one I can sharpen until the edge disappears.",
    "Cuts cleaner and stays sharp longer.", "Molten bronze was poured into a mold of stone or clay, and the edge was hammered thin and rubbed on stone.", "about 5,000 years ago");
  r("bronze_tools", { bronze: 2, stick: 2 }, ["stone"], "smelter", [], 1,
    "If it can be a knife, it can be anything. I have a whole list of things it can be.",
    "Picks and chisels that open hard rock.", "Picks, chisels and adzes were cast in molds, hammered hard along the edge and fixed to wooden handles.", "about 5,000 years ago");
  r("saw", { bronze: 1, stick: 1 }, ["bronze_tools"], null, [], 1,
    "The nicked knife went through the branch faster than the good one. More nicks, then. In a row.",
    "Cuts logs into straight boards.", "Small teeth were cut along one edge of a thin metal blade, and the first saws only cut when pulled.", "about 5,000 years ago");
  r("plank", { log: 1 }, ["stone_axe"], null, ["lever"], 2,
    "Everything I build out of round things rolls away. I would like something flat, please.",
    "Flat, straight wood for building.", "The first planks were split from oak trunks with wedges, and later ones were sawn from end to end.", "about 7,000 years ago");
  r("wheel", { plank: 2 }, ["copper_axe"], null, ["sledge"], 1,
    "The sledge ran away from me over some round logs. It has never been so easy to push.",
    "Rolls where everything else drags.", "The oldest wooden wheel, found in Slovenia, is two planks of ash held together by crosspieces of oak.", "about 5,200 years ago");
  r("cart", { wheel: 2, plank: 2, cord: 1 }, ["copper_axe"], null, [], 1,
    "One wheel falls over. Two wheels with a stick between them follow me around like a goat.",
    "Brings home a whole harvest at once.", "Solid wooden wheels turned with an axle under a simple box, pulled along by oxen.", "about 5,500 years ago");
  r("bell", { bronze: 2, clay: 1 }, ["crucible"], "smelter", [], 1,
    "I dropped the bronze bowl, and everybody in the village looked up at the same moment.",
    "Calls everybody together with one stroke.", "Hot metal was poured between two shapes of clay, one for the outside and one for the hollow inside.", "about 4,000 years ago");
  r("gold_ring", { gold: 1 }, ["crucible", "stone"], "smelter", [], 1,
    "This yellow stone is useless for everything. It never even gets dull. I want to give it to somebody.",
    "A promise you can wear.", "Soft gold was hammered and bent into rings and beads, like those from the graves at Varna in Bulgaria.", "about 6,500 years ago");
  r("harbor", { log: 6, stone: 6, cord: 2 }, ["stone_axe"], null, ["canoe", "bronze_tools"], 1,
    "We drag the boats up the beach and down the beach. We have built houses. We could build a beach.",
    "A safe place for boats to wait.", "At Wadi al-Jarf in Egypt a long pier of heaped stones ran out into the Red Sea and sheltered the king's ships.", "about 4,500 years ago");
  r("ship", { plank: 9, cloth: 4, cord: 4, pitch: 3 }, ["saw"], null, ["harbor", "sailboat"], 1,
    "I stood where the land stops. It cannot be that this is all there is.",
    "Crosses the open sea to whatever is there.", "Long planks were joined edge to edge, sealed with fiber and pitch, and driven by broad square sails.", "about 4,500 years ago");
  r("lighthouse", { stone: 8, brick: 6, glass: 1 }, ["iron_tools"], null, ["ship", "torch"], 1,
    "They came home on a night with no moon, and we ran along the shore waving torches like fools.",
    "Shows ships the way home at night.", "At Alexandria a tower of stone blocks carried a great fire at its top, which sailors saw from far out at sea.", "about 2,300 years ago");
  r("sailboat", { plank: 6, cloth: 3, cord: 3, pitch: 2 }, ["saw"], null, ["canoe"], 1,
    "I held up my cloak to dry it, and the canoe went without me paddling.",
    "Lets the wind do the rowing.", "A painted disc from Kuwait shows a boat with a mast, and a square of cloth or reed matting caught the wind.", "about 7,000 years ago");
  r("forge", { brick: 6, stone: 4, bellows: 1 }, ["bronze_tools"], null, [], 1,
    "The red rock only softens. It will not melt. Fine. Then I will hit it while it is soft.",
    "Works the metal that will not melt.", "Iron was heated in a bed of charcoal, blown bright with bellows, and hammered on a block while it glowed.", "about 3,200 years ago");
  r("iron", { iron_ore: 2, charcoal: 2 }, ["stone"], "forge", [], 2,
    "It came out of the fire an ugly black sponge. I hit it because I was angry, and it got better.",
    "Strong metal from the commonest red rock.", "Ore heated with charcoal left a spongy lump, which was hammered hot until the bits became solid iron.", "about 4,000 years ago");
  r("iron_tools", { iron: 2, stick: 2 }, ["stone"], "forge", [], 1,
    "I bent my bronze pick on that rock. The rock is still laughing.",
    "Better at nearly everything.", "Axes, hoes and picks were hammered from glowing bars, and a quick dip in water hardened the edge.", "about 3,000 years ago");
  r("nails", { iron: 1 }, ["iron_tools"], "forge", [], 3,
    "Every rope I tie works itself loose by spring. I want a knot that never changes its mind.",
    "Holds wood to wood for good.", "A thin rod was heated, pointed and cut, and its end was struck flat to make a head.", "about 5,400 years ago (in bronze)");
  r("barrel", { plank: 3, iron: 1 }, ["saw"], null, [], 1,
    "Jars are heavy, and when they fall they stop being jars. A tub that rolls would forgive me.",
    "Rolls, stacks, and keeps things for months.", "Oak boards were warmed and bent, then pulled into a tight round by hoops of wood or iron.", "about 2,300 years ago");
  r("lantern", { glass: 1, iron: 1, candle: 1 }, ["iron_tools"], "forge", [], 1,
    "I walked home with a candle, and the wind put it out at the first corner. It was laughing at me.",
    "Light that goes outside with you.", "Roman lanterns had a metal frame with thin sheets of horn or glass, so the wind could not reach the flame.", "about 2,000 years ago");
  r("lens", { glass: 1, sand: 1 }, ["stone"], null, [], 1,
    "Through this drop of glass the ant is as big as my thumb. It has a face.",
    "Makes small things big.", "Clear rock crystal or glass was ground with wet sand until it curved smoothly and gathered the light.", "about 2,700 years ago");
  r("spectacles", { lens: 2, iron: 1 }, ["iron_tools"], null, [], 1,
    "My eyes are fine. It is my arms that got too short to read with.",
    "Gives the old their eyes back.", "Two polished lenses were set in frames of wood or bone and joined by a rivet that sat on the nose.", "about 730 years ago");
  r("compass", { iron: 1, bark: 1 }, ["pot"], null, ["iron_tools"], 1,
    "My needle floats in the water bowl, and it always turns to the same wall. I moved the bowl. Same wall.",
    "Knows the way, even in fog.", "A needle rubbed on a natural magnet was floated in a bowl of water, where it turned to point north and south.", "about 1,000 years ago");
  r("gears", { iron: 1 }, ["iron_tools"], "forge", ["wheel"], 2,
    "Two wheels rubbed together, and when one turned, so did the other. It only slipped because they were smooth.",
    "Passes movement from wheel to wheel.", "Even teeth were cut around the rims of wheels, so that each turning wheel pushed the next one along.", "about 2,300 years ago");
  r("windmill", { plank: 6, cloth: 3, gears: 2, stone: 4 }, ["saw"], null, ["quern"], 1,
    "The wind blows all day and does nothing for it. My back would like to talk to the wind.",
    "Grinds grain while people rest.", "Sails of reeds or cloth turned an upright post, and the post spun one round stone on top of another.", "about 1,100 years ago");
  r("clock_tower", { gears: 4, brick: 8, bell: 1 }, ["iron_tools"], null, [], 1,
    "I said I would come at noon, and he waited since breakfast. We need one noon for everybody.",
    "One time, for the whole village.", "A falling weight pulled a row of iron wheels around, and a swinging bar let them go one tick at a time.", "about 700 years ago");
  r("star_tower", { brick: 8, lens: 2, bronze: 1 }, ["iron_tools"], null, ["standing_stones", "spectacles"], 1,
    "I held one glass in front of the other and the moon jumped at me. It has mountains.",
    "Brings the moon and stars close.", "Two lenses in a tube made far things look near, and in 1609 Galileo turned one on the moon.", "about 400 years ago");
  r("printing_press", { plank: 4, iron: 2, ink: 1, paper: 2 }, ["iron_tools"], null, ["book", "gears"], 1,
    "I have copied this page forty times. My hand hurts, and I am starting to disagree with it.",
    "Makes a hundred books as easily as one.", "Metal letters were set in rows, inked, and pressed on paper by a wooden screw like the ones used for wine.", "about 1440, in Germany");
  r("steam_engine", { iron: 5, copper: 3, coal: 3, gears: 2 }, ["iron_tools"], "forge", ["clock_tower", "barrel"], 1,
    "The lid of the kettle keeps lifting itself off. Something in there wants to work.",
    "Does the work of many hands, all day.", "Coal boiled water into steam, and its power moved a heavy beam that pumped water out of deep mines.", "1712, in England");
  r("balloon", { cloth: 8, cord: 4, basket: 2, paper: 3 }, ["bone_needle"], "campfire", [], 1,
    "My shirt was drying over the fire, and it filled up and tried to leave. I would like to go with it.",
    "Sees the whole land from above.", "The Montgolfier brothers filled a huge bag of cloth and paper with hot air from a fire, and it rose into the sky.", "1783, in France");
  r("microscope", { lens: 2, bronze: 1 }, ["iron_tools"], null, ["spectacles"], 1,
    "Through two lenses at once, the ant on my bread has hairy knees. What else have I never really seen?",
    "Shows the tiny living things no eye can see alone.", "Dutch makers set two ground glass lenses in line in a long tube on a brass stand, so that one enlarged what the other had already enlarged.", "about 1620");
  r("steel", { iron: 2, coal: 1 }, ["bellows", "crucible"], "forge", ["steam_engine"], 2,
    "My axe bent again. Iron that sat in the wind of the bellows never does. Let the wind go through all of it.",
    "Makes metal tough enough for rails, engines and machines.", "Henry Bessemer blew air through melted iron in a deep vessel, and the blast burned out the carbon that made it brittle while keeping it hot.", "1856 for cheap steel, by hand long before");
  r("steam_train", { iron: 6, wheel: 4, copper: 2, coal: 2 }, ["iron_tools"], null, ["steam_engine", "cart"], 1,
    "The engine pumps all day and never tires, while my feet gave out before noon. It could pull itself, and me.",
    "Pulls whole crowds and heavy loads across the land.", "Copper tubes in the boiler made steam fast enough to drive the wooden wheels of the 1829 Rocket, and steel rails later replaced worn iron ones.", "1804, on an ironworks track in Wales");
  r("wire", { copper: 1 }, ["iron_tools"], null, ["steam_engine"], 3,
    "My wool cloak bit my finger with a little spark, and a copper rod passed it on. How far would copper take it?",
    "Carries electricity from one place to another.", "A copper rod was gripped with tongs and pulled through smaller and smaller holes in a hard iron plate until it was long and thin.", "about 1,200 years ago, for drawn wire");
  r("battery", { copper: 1, tin_ore: 1, cloth: 1, ash: 1 }, ["pot"], null, ["wire"], 2,
    "The tin cup I mended with copper stings my tongue. Tin alone never did. Something wakes when the two meet.",
    "Holds a little electricity, ready whenever it is needed.", "Alessandro Volta stacked discs of copper or silver with discs of tin or zinc, and put cloth or card soaked in salt water or lye between them.", "1800");
  r("telegraph", { wire: 2, battery: 1, iron: 1 }, ["iron_tools"], null, ["writing"], 1,
    "It took me all day to carry one word over the hill. A click runs down this wire before I can blink.",
    "Sends words over the hills in the blink of an eye.", "Samuel Morse sent pulses from a battery down a wire to an iron magnet wound with more wire, which pushed a pencil onto a strip of paper.", "1837");
  r("generator", { wire: 4, iron: 3, brick: 4, coal: 2 }, ["iron_tools"], null, ["steam_engine", "compass"], 1,
    "I slid a magnet through a coil of wire and the compass twitched. The steam engine could do that all day long.",
    "Turns steam into electricity for the whole village.", "Coal-fired steam engines spun coils of copper wire between strong magnets, and the moving magnetism pushed electricity out along the lines.", "1832, and 1882 for a city power house");
  r("light_bulb", { glass: 1, yarn: 1, wire: 1 }, ["iron_tools"], "forge", ["generator"], 1,
    "The thin wire shone bright enough to read by, then burned up. Fire needs air, so I will take the air away.",
    "Lights the night with no flame and no smoke.", "Edison and his team baked cotton thread into carbon, joined it to wires inside a blown glass bulb, pumped out the air and sealed the glass.", "1879");
  r("camera", { lens: 1, plank: 1, tin_ore: 1, resin: 1 }, ["saw"], null, [], 1,
    "A crack in the shutter paints the garden upside down on my wall. I wish I could make it stay.",
    "Keeps a face or a moment just as it was.", "The oldest surviving photo was a pewter plate coated with natural tar and left behind a lens in a wooden box until daylight had hardened it.", "about 1827");
  r("sewing_machine", { gears: 2, steel: 1, plank: 1 }, ["iron_tools"], null, ["bone_needle"], 1,
    "One coat, a thousand stitches, and a thumb full of holes. Gears never get a sore thumb.",
    "Sews in minutes what took a whole day by hand.", "Elias Howe built one with gears, a steel needle with its eye near the point, and a shuttle that ran a second thread through each loop.", "1846, after a first design in 1790");
  r("modern_clothes", { cloth: 2, flower: 1, copper: 1 }, ["sewing_machine"], null, ["dyed_clothes"], 1,
    "My pocket tore again just as the dancing began. A bit of copper would hold that corner.",
    "Soft, tough clothes for work, play and dancing.", "Cotton dyed blue with indigo was woven into denim and sewn into work pants, and Jacob Davis set copper rivets where the pockets tore.", "1873 for jeans, 1913 for the T-shirt");
  r("telephone", { hide: 1, wire: 1, iron: 1, battery: 1 }, ["iron_tools"], null, ["telegraph", "drum"], 1,
    "I laughed beside the drum and felt its skin laugh too. Could a wire carry that shiver over the hill?",
    "Lets you hear a voice you love from far away.", "Alexander Graham Bell stretched a skin beside a magnet wound with wire and glued iron to it, so a voice shook the iron and the current too.", "1876");
  r("bicycle", { steel: 1, gears: 1, rubber: 1, leather: 1 }, ["iron_tools"], null, ["cart"], 1,
    "A loose wheel rolled past me down the hill and never fell over. My tired feet would like a ride on that.",
    "Goes far and fast on nothing but your own legs.", "The 1885 Rover had a frame of steel tubes, two equal wheels with rubber tires, and a chain running over toothed wheels to drive the back one.", "1817, and 1885 with a chain");
  r("plumbing", { copper: 5, iron: 3 }, ["iron_tools"], null, ["well", "steam_engine"], 1,
    "The water is clean at the well and dusty by the time I am home. It runs on its own, so why do I carry it?",
    "Brings clean water into every home.", "Egyptian smiths hammered copper sheet into pipes to drain a temple, and by 1801 steam engines were pumping water to homes in Philadelphia.", "about 4,500 years ago for copper pipes");
  r("vaccine", { milk: 1, glass: 2, wax: 1 }, ["bone_needle"], null, ["medicine_chest"], 1,
    "The milkers get a small blister or two, but never the bad fever. I would trade a scratch on my arm for that.",
    "Keeps a deadly sickness from ever taking hold.", "Edward Jenner scratched cowpox from a milkmaid into the arm of a boy, and early doses traveled dried between glass plates sealed with wax.", "1796");
  r("concrete", { shell: 1, clay: 1, sand: 1, stone: 1 }, ["quern"], "kiln", ["brick"], 4,
    "Rain crept in between the bricks again last night. I wish I could pour a whole wall like porridge.",
    "Pours like mud and sets as hard as rock.", "Limestone or shells were burned in a kiln with clay, ground to powder, and mixed with sand, stones and water into a paste that sets hard.", "about 150 BC, with modern cement by 1850");
  r("refrigerator", { copper: 1, steel: 1, rubber: 1, plank: 1 }, ["iron_tools"], null, ["generator"], 1,
    "The milk turned by noon again, yet a wet cloth keeps my neck cool as it dries. Could drying cool the milk?",
    "Keeps milk, meat and leftovers cold and fresh.", "A pump squeezes a fluid and lets it boil away in copper pipes, which draws the heat out, and the first one ran on a liquid made from rubber.", "1913 for homes, from an 1830s ice machine");
  r("engine", { steel: 2, gears: 1, oil: 1 }, ["iron_tools"], "forge", ["steam_engine", "battery"], 1,
    "The steam engine wants an hour of fire before it will stir. I want the fire to start inside, when I say so.",
    "Turns fuel into power, small enough to carry.", "A cast iron cylinder, a steel crankshaft and a heavy flywheel were cut and fitted by hand, fed with gasoline through a float, and lit by a coil and a battery.", "1876 for the four stroke, 1885 for this one");
  r("car", { engine: 1, steel: 4, rubber: 2, leather: 1 }, ["iron_tools"], null, ["bicycle"], 1,
    "My legs burn on the bicycle before I am halfway up the hill. The engine never tires. Let it turn the wheels.",
    "Carries people and loads faster than any horse.", "A single cylinder engine was hung in a frame of bent and welded steel tube, on three wire spoked wheels with solid rubber tires, driven by a flat leather belt.", "1885, patented in January 1886");
  r("road", { stone: 6, oil: 3, sand: 3 }, ["iron_tools", "cart"], null, ["stone_path"], 1,
    "The cars pull the dust out from between the stones and leave ruts behind them. The road needs a binding.",
    "Smooth, dustless going for every wheel in the village.", "Broken stone was mixed hot with tar, or with the heavy residue of refined oil, spread over a firm bed with sand, and rolled flat with a heavy roller.", "1870 in sheet asphalt, 1902 in tarmac");
  r("airplane", { engine: 1, cloth: 4, plank: 5, wire: 2 }, ["saw", "sewing_machine"], null, ["bicycle"], 1,
    "A gull holds still on the wind with its wings bent just so. With an engine behind me I could hold still too.",
    "Flies over hills, rivers and everything between.", "Spruce and ash were shaped into a frame, braced with steel wire and covered with muslin sewn on the family sewing machine, then driven by two propellers on bicycle chains.", "December 17, 1903");
  r("radio", { wire: 2, glass: 1, battery: 1 }, ["iron_tools"], null, ["telephone", "light_bulb"], 1,
    "Lightning crackles in the telephone wire from storms a long way off. Something is crossing the air on its own.",
    "Brings voices and music from far away.", "A coil of copper wire tuned the aerial, and the signal was caught first by metal filings in a sealed glass tube, later by a valve that was a lamp with a plate inside.", "1895 to 1901");
  r("cinema", { brick: 6, cloth: 2, camera: 1, light_bulb: 1 }, ["iron_tools"], null, [], 1,
    "One picture stands still, but twelve of them in a blink and the horse runs. Everyone should see this, not just me.",
    "Shows moving pictures to the whole village at once.", "One machine was camera, printer and projector: a claw borrowed from a sewing machine jerked the film along, and a lamp behind it threw each frame onto a sheet.", "1895; the first hall built for it in 1899");
  r("plastic", { coal: 2, log: 1 }, ["crucible"], "kiln", ["charcoal", "steam_engine"], 3,
    "The tar left in the kiln sets as hard as stone, and while it is still warm it takes any shape I press into it.",
    "Light, tough stuff that can be molded into any shape.", "Phenol from coal tar was cooked with formaldehyde from wood spirit, then set hard under heat and pressure in a sealed steam vessel.", "1907");
  r("penicillin", { mushroom: 2, glass: 1 }, ["microscope"], null, ["vaccine"], 1,
    "The mold on the loaf we forgot keeps a clear ring around itself. Something in that fuzz holds the rot back.",
    "Cures wounds and fevers that used to kill.", "A stray mold landed on a dish of bacteria left out over a holiday, and the clear ring around it, studied under a microscope, was the first antibiotic.", "1928, and in use on patients by 1942");
  r("television", { glass: 2, wire: 1, plastic: 1 }, ["iron_tools"], null, ["radio", "cinema"], 1,
    "I plow the field row by row. A picture could be sent like that, one line at a time, and put back together.",
    "Shows moving pictures at home, from far away.", "A farm boy saw that a picture could be scanned in lines like plowed furrows, and swept one across a glass vacuum tube with a beam of electrons.", "1927, after a spinning disc set in 1926");
  r("hospital", { concrete: 6, glass: 3, steel: 3 }, ["iron_tools"], null, ["plumbing", "medicine_chest"], 1,
    "The sick lie in their own beds all over the village, and I walk half the night going between them.",
    "Care for the sick and the hurt, day and night.", "Once surgeons knew that dirt carried fever, wards were built of steel and concrete with wide windows, piped water and curved corners that held no dust.", "about 370 AD; rebuilt for antisepsis by 1900");
  r("modern_house", { concrete: 6, glass: 3, steel: 2, wire: 2 }, ["iron_tools"], null, ["timber_house", "plumbing"], 1,
    "Thick walls leave room for only small windows, and small windows leave dark rooms. I want a wall of light.",
    "Warm, dry rooms with light and water laid on.", "Walls and floors were poured as concrete around iron bars, so the frame alone carried the house and the outer wall could be one long band of glass.", "1853 in concrete, in this shape by the 1920s");
  r("transistor", { sand: 2, gold: 1, plastic: 1 }, ["microscope"], null, ["radio"], 2,
    "Another glass valve burned out tonight. A chip of crystal did the same work once, cold and quiet.",
    "Switches and swells a current, cold and small.", "Two gold contacts, split a hair apart with a razor on a plastic wedge, were pressed onto a slab of germanium by a spring, and a small current came out larger.", "December 1947");
  r("solar_panel", { sand: 2, glass: 2, wire: 1, steel: 1 }, ["iron_tools"], null, ["transistor"], 1,
    "The battery out at the far hut is flat again, and the sun beats on its roof all day for nothing.",
    "Makes power out of plain sunlight.", "Thin strips of silicon, treated so that one face differed from the other, were wired together behind glass, and sunlight alone pushed a current along the wire.", "April 25, 1954");
  r("wind_turbine", { steel: 5, wire: 3, plastic: 2 }, ["iron_tools"], null, ["windmill", "generator"], 1,
    "The mill grinds grain whenever the wind blows. The same wind could fill the power house instead.",
    "Makes power out of the wind, day and night.", "A cloth sailed windmill in a garden was belted to a dynamo to charge batteries, and later towers were steel, with blades molded from glass fiber and resin.", "July 1887");
  r("microchip", { sand: 2, gold: 1, transistor: 1 }, ["microscope", "camera"], null, ["printing_press"], 2,
    "Every joint in it is soldered by hand, and one loose wire stops the lot. What if the parts grew in one piece?",
    "A thousand parts in one piece, with no wires to solder.", "Transistor, resistor and capacitor were cut into one slice of semiconductor and joined by printed metal paths, patterned with a camera as printers etch a plate.", "September 12, 1958");
  r("computer", { transistor: 2, wire: 1, plastic: 1, glass: 1 }, ["iron_tools"], null, ["television"], 1,
    "The same long sums every evening, and one slip spoils them all. A machine could do them and never tire.",
    "Works out in a blink what took a year by hand.", "The first working one was built from about 2,600 salvaged telephone relays and read its program off punched film; later ones fit on one board of chips.", "1941 for the first, 1975 for home ones");
  r("robot", { steel: 2, microchip: 1, engine: 1 }, ["computer"], null, ["plumbing"], 1,
    "The same lift, the same turn, all day long, and the metal too hot to hold. An arm that felt nothing could do it.",
    "Does the heavy, dull work and never tires.", "A hydraulic arm was led by hand through the job once, kept the motions on a magnetic drum, and then repeated them, lifting hot castings out of a press all day.", "1961");
  r("internet", { computer: 2, wire: 5, glass: 2 }, ["iron_tools"], null, ["telephone"], 1,
    "Three machines stand in this room and there are three ways to talk to them. There should be one way to reach them all.",
    "Puts everything anybody knows within reach.", "Distant computers were joined over leased telephone lines through small switching machines, and later by hair thin glass fiber that carries light instead of current.", "October 29, 1969");
  r("smartphone", { microchip: 1, battery: 1, glass: 1, plastic: 1 }, ["computer"], null, ["internet", "camera"], 1,
    "My pockets are full: the phone, the camera, the letters, the maps. One flat thing could be all of them.",
    "A phone, a camera and a library in one pocket.", "A pocket computer with a cellular radio was worked by touching its glass screen instead of pressing keys, and held a notebook, a fax and a pager in one case.", "1994");
  r("rocket", { steel: 6, oil: 4, transistor: 2, plastic: 2 }, ["computer"], null, ["airplane", "star_tower"], 1,
    "A fire pushing out of the back pushes the rest of it forward. Pointed down, it might carry us past the stars.",
    "Carries people and instruments out past the sky.", "Gasoline and liquid oxygen were fed up thin pipes to a small burner mounted above the tanks, and the whole frame rose 41 feet in two and a half seconds.", "March 16, 1926");
  r("shield", { bark: 3, stick: 2, cord: 1 }, ["rock_knife"], null, [], 1,
    "Everything that came at me today would have gone into a piece of bark, if I had been holding one.",
    "Takes the blow instead of the arm behind it.", "A sheet of bark stiffened with thin laths, with a handle behind a woven boss and a rim of split wood. One was found in England, painted with red checks.", "2,300 years old, the only bark one found");
  r("palisade", { log: 5, cord: 2 }, ["stone_axe"], null, [], 1,
    "They walked right up to the door. I want something between the door and the hill.",
    "Makes people think twice before they walk in.", "Trunks set side by side in the ground, points up. At Amnya in Siberia, hunters who never farmed put banks of earth and wooden walls around their houses.", "about 8,000 years ago, in Siberia");
  r("watchtower", { log: 6, stone: 4, cord: 3 }, ["stone_axe"], null, ["palisade"], 1,
    "From the top of that tree I could have seen them an hour earlier. I cannot sit in a tree every day.",
    "Shows who is coming while they are still far away.", "Long legs, a ladder and a floor to stand on. The stone tower of Jericho is 28 feet high with stairs inside, and nobody is sure what it was for.", "a tower at Jericho, 10,000 years ago");
  r("sword", { "bronze|iron": 2, leather: 1 }, ["stone"], "smelter", ["rock_knife"], 1,
    "Every tool we have is for wood or grain or animals. This one would only be for people.",
    "Good for one thing, and nobody likes to say which.", "Copper with a little arsenic in it was poured into a mold, blade and grip in one piece. Nine swords and daggers lay together in a palace at Arslantepe.", "about 5,300 years ago, in Turkey");
  r("helmet", { bronze: 1, leather: 1 }, ["stone"], "smelter", ["shield"], 1,
    "The stone hit my hat and not my head. A better hat would have let me keep standing.",
    "Keeps a head whole when the day goes badly.", "A cap of hammered copper worn over one of leather or wool. Six soldiers in such helmets were found at the foot of the ramp to a tomb in the city of Ur.", "about 4,500 years ago, at Ur");
  r("gunpowder", { charcoal: 1, ash: 2, iron_ore: 1 }, ["quern"], null, ["iron_tools", "sword"], 3,
    "The dust beside the forge flashed and took my eyebrows with it. I keep thinking about that flash.",
    "Burns all at once, with a bang.", "Alchemists in China mixed charcoal, sulfur and saltpeter. The first mixtures only burned fiercely. The bang came later.", "about 1,200 years ago, in China");
  r("musket", { iron: 2, plank: 1, gunpowder: 1 }, ["iron_tools"], "forge", ["bow"], 1,
    "The cannon takes four people and a cart. One of these would take one person, and that frightens me more.",
    "Reaches farther than a bow and is much louder.", "A tube of iron on a wooden stock. A small lever, the serpentine, pressed a glowing cord into the powder. A stock for the shoulder came around 1470.", "in Europe, about 550 years ago");
  r("cannon", { bronze: 4, wheel: 2, gunpowder: 1, stone: 3 }, ["iron_tools"], null, ["bell"], 1,
    "A bell is a loud thing that hurts nobody. I know how to pour one, and I wish I had not thought of this.",
    "Stands by the gate and hopes it is never needed.", "A tube of bronze, closed at one end. The oldest with a date on it was cast in China in 1298. A smaller one is thought to be ten years older.", "China, before 1300");
  r("quarry", { log: 3, cord: 2, basket: 1 }, ["stone_pick"], null, [], 1,
    "The rock did not run out. It only pulled the grass over its head.",
    "Good stone close to home, until the hole is empty.", "At G\u00f6bekli Tepe people cut tall pillars out of the limestone of their own hill, without any metal, and levered them loose. One of them, 23 feet long, still lies in the quarry.", "about 11,500 years ago, in Turkey");
  r("mine", { log: 6, cord: 3, basket: 1 }, ["stone_pick"], null, ["copper"], 1,
    "The green streak does not end where the rock ends. It goes in, and so could I.",
    "Brings up what does not show from above.", "At Rudna Glava miners followed veins of copper ore straight down into the hill. They heated the rock with fire, cracked it with cold water and broke it out with stone hammers and antler picks.", "about 7,000 years ago, in Serbia");
  r("windlass", { log: 2, cord: 3 }, ["bronze_tools"], null, ["mine"], 1,
    "The rope wound itself around the log when the log rolled, and the basket came up a little. I would like it to come up a lot.",
    "Lifts stone and people out of a deep shaft.", "A wooden drum lay across the mouth of the shaft, and two people turned it by its handles, so that the rope wound up and the bucket rose. Georgius Agricola described it in his book about mining, as something every miner knew.", "old already in 1556, when it was written down");
  r("mine_lamp", { clay: 1, fiber: 1, "wax|meat": 1 }, [], "kiln", ["mine"], 2,
    "A torch eats all the air down there and leaves the smoke. A very small fire would be better company.",
    "A little light that does not mind the dark.", "Small clay altars with the heads of deer were found in the old copper mine at Rudna Glava, and they seem to have held a light down there. Later miners used open lamps of clay, with oil and a wick.", "about 7,000 years ago, in Serbia");
  r("salted_fish", { fish: 3, salt: 1 }, ["pot"], null, [], 4,
    "The fish I forgot on the salt is still a fish. The one I did not forget is a smell.",
    "Fish that waits until winter.", "Cleaned fish was packed in salt, which draws out the water, so that nothing can spoil it. Salted fish from Gadir, which is C\u00e1diz today, was shipped in jars as far as Corinth.", "about 2,500 years ago, in Spain");
  r("mine_cart", { plank: 3, wheel: 2, nails: 2 }, ["saw"], null, ["mine"], 1,
    "My back is the only cart in this mine, and it wants to retire.",
    "Rolls the heavy baskets out of the tunnel.", "A box on four small wheels ran on two planks, and a pin that slid in the gap between them kept it on its way. Miners called it a dog, because of the noise it made.", "about 500 years ago, in the mines of Germany");
  r("gem_ring", { gem: 1, gold: 1 }, ["iron_tools"], "smelter", ["gold_ring"], 1,
    "It caught the light in my hand all the way home. It should be somewhere where others can see it.",
    "Says something that is hard to say out loud.", "A polished stone was laid in a bed of gold, and a thin rim of the metal was pressed down around it. Women of the court of Ur were buried with such rings on their fingers.", "about 4,500 years ago, at Ur");
  r("blasting", { gunpowder: 2, paper: 1, cord: 1 }, [], null, ["mine"], 3,
    "If that powder has to be angry at something, it might as well be the rock.",
    "Moves in one moment what took a month.", "A hole was drilled into the rock by hand, filled with black powder and plugged, and a slow fuse gave people time to walk away. The first blast on record was set off by Kaspar Weindl at Schemnitz.", "February 1627");
  r("mine_pump", { iron: 4, brick: 4, copper: 2, coal: 2 }, ["iron_tools"], null, ["steam_engine", "mine"], 1,
    "The water comes back every night, and it does not get tired. Neither does the engine.",
    "Keeps the deepest galleries dry, day and night.", "Steam was let in under a piston and cooled with a spray of water, and then the weight of the air pushed the piston down and lifted the pump rods at the other end of a beam. Thomas Newcomen set the first one to work at a coal mine near Dudley.", "1712");
  r("oil_well", { steel: 3, log: 4, cord: 2 }, ["iron_tools"], null, ["steam_engine"], 1,
    "The puddle has to come from somewhere, and it is not coming from above.",
    "Brings up oil from far below the puddles.", "A steam engine lifted a heavy iron bit on a rope and let it fall, again and again, inside an iron pipe that kept the hole from caving in. Edwin Drake struck oil in Pennsylvania at 69 and a half feet.", "August 27, 1859");
  r("rock_drill", { steel: 2, rubber: 1, gears: 1 }, ["iron_tools"], null, ["steam_engine", "mine"], 1,
    "I hit the rock forty times before breakfast. Something that never eats breakfast could hit it all day.",
    "Bites through the hardest rock there is.", "Compressed air threw a piston against the drill many times in a second and turned it a little after every blow. The first ones cut the tunnel under Mont Cenis in the Alps.", "1861");
})();
