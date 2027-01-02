/* Garden of Two — the catalogue: what lies around in the world, and everything people can invent.
   Recipes read the way real making works:
     uses  what is used up            {flint: 1}
     with  the tool that shapes it    ['stone']      (needed, but kept)
     at    the place it is made       'campfire'     (a finished building, or null)
     needs know-how that must already be there       ['pot']
   "fish|meat" in a recipe means either will do.
   js/11-recipes.js, written from the research, fills in the final recipes and the words. */

G.RAW = {};
G.INV = {};
G.NODE = {};

/* What an invention can improve. Points add up across the village. */
G.DOMAINS = {
  food: 'More food', gather: 'Faster gathering', craft: 'Better making', carry: 'Carry more',
  travel: 'Easier travel', warmth: 'Warmer', rest: 'Better sleep', joy: 'More joy',
  health: 'Better health', learn: 'Faster learning', store: 'Keeps food longer'
};

G.ERAS = [
  { id: 0, name: 'The First Days', by: null },
  { id: 1, name: 'The Stone Age', by: 'rock_knife' },
  { id: 2, name: 'The Age of Seeds', by: 'field' },
  { id: 3, name: 'The Age of Clay', by: 'kiln' },
  { id: 4, name: 'The Bronze Age', by: 'bronze' },
  { id: 5, name: 'The Iron Age', by: 'iron' },
  { id: 6, name: 'The Age of Gears', by: 'gears' },
  { id: 7, name: 'The Electric Age', by: 'wire' },
  { id: 8, name: 'The Modern Age', by: 'plastic' }
];

/* Wild animals worth hunting, and what each one gives. New ones wander in within a few days. */
G.GAME = {
  rabbit: { meat: 1, hide: 1, bone: 1 },
  duck: { meat: 1, feather: 2 },
  goat: { meat: 2, hide: 1, bone: 1 },
  boar: { meat: 4, hide: 1, bone: 2 },
  deer: { meat: 4, hide: 2, bone: 2 }
};

(function () {
  /* ------------------------------------------------------------------ raw materials */
  function raw(id, name, many, extra) {
    G.RAW[id] = Object.assign({ id: id, name: name, many: many, kind: 'raw' }, extra);
  }
  raw('stone', 'Rock', 'Rocks');
  raw('flint', 'Flint rock', 'Flint rocks');
  raw('stick', 'Stick', 'Sticks');
  raw('log', 'Log', 'Logs');
  raw('bark', 'Bark', 'Bark');
  raw('leaf', 'Big leaf', 'Big leaves');
  raw('fiber', 'Plant fiber', 'Plant fiber');
  raw('reed', 'Reed', 'Reeds');
  raw('flax', 'Flax', 'Flax');
  raw('clay', 'Clay', 'Clay');
  raw('sand', 'Sand', 'Sand');
  raw('shell', 'Shell', 'Shells');
  raw('resin', 'Pine resin', 'Pine resin');
  raw('ash', 'Wood ash', 'Wood ash');
  raw('hide', 'Hide', 'Hides');
  raw('bone', 'Bone', 'Bones');
  raw('feather', 'Feather', 'Feathers');
  raw('wool', 'Wool', 'Wool');
  raw('wax', 'Beeswax', 'Beeswax');
  raw('copper_ore', 'Copper ore', 'Copper ore');
  raw('tin_ore', 'Tin ore', 'Tin ore');
  raw('iron_ore', 'Iron ore', 'Iron ore');
  raw('coal', 'Coal', 'Coal');
  raw('gold', 'Gold nugget', 'Gold nuggets');
  raw('rubber', 'Rubber sap', 'Rubber sap');
  raw('oil', 'Crude oil', 'Crude oil');
  raw('salt', 'Rock salt', 'Rock salt');
  raw('gem', 'Crystal', 'Crystals');
  raw('herb', 'Herb', 'Herbs');
  raw('flower', 'Flower', 'Flowers');
  raw('fruit', 'Fruit', 'Fruit', { food: 24 });
  raw('berry', 'Berries', 'Berries', { food: 16 });
  raw('nut', 'Nuts', 'Nuts', { food: 20, lasts: true });
  raw('root', 'Root', 'Roots', { food: 12 });
  raw('mushroom', 'Mushroom', 'Mushrooms', { food: 12 });
  raw('honey', 'Honey', 'Honey', { food: 26, joy: 6, lasts: true });
  raw('egg', 'Egg', 'Eggs', { food: 12 });
  raw('milk', 'Milk', 'Milk', { food: 18 });
  raw('fish', 'Fish', 'Fish', { food: 8, better: true });       // better: people would rather cook it
  raw('meat', 'Meat', 'Meat', { food: 8, better: true });
  raw('grain', 'Grain', 'Grain', { food: 5, better: true, lasts: true });

  /* ------------------------------------------------------------------ places in nature
     gives: {item: {max, grow (per day), role (tool needed), power (how good the tool must be)}}
     once: it never grows back. max is what one of them holds on average, some more and some less (G.held). A rock is gone when it is used up, a vein stays there and is empty.
     whole: whoever takes the last piece takes the root as well, and then it is gone. As long as something is left it recovers, and the less is left the longer that takes. stock: something alive that has to
     multiply, as fish do. New ones come from others of their kind, or from somebody who sows: js/26-nature.js, js/28-gone.js, js/49-tending.js */
  function node(id, name, extra) { G.NODE[id] = Object.assign({ id: id, name: name }, extra); }
  node('oldtree', 'The old tree', { solid: true, gives: { leaf: { max: 12, grow: 6 }, stick: { max: 8, grow: 4 } } });
  node('figtree', 'Fig tree', { solid: true, gives: { fruit: { max: 7, grow: 3.5 } } });
  node('appletree', 'Apple tree', { solid: true, gives: { fruit: { max: 7, grow: 3.5 } } });
  node('berrybush', 'Berry bush', { solid: true, gives: { berry: { max: 6, grow: 3 } } });
  node('hazel', 'Hazel tree', { solid: true, gives: { nut: { max: 5, grow: 1.5 }, stick: { max: 5, grow: 2.5 } } });
  node('oak', 'Oak', { solid: true, fells: true, gives: { leaf: { max: 6, grow: 3 }, stick: { max: 4, grow: 2 }, bark: { max: 2, grow: 0.5, role: 'cut' }, log: { max: 3, grow: 0, role: 'chop' } } });
  node('pine', 'Pine', { solid: true, fells: true, gives: { stick: { max: 4, grow: 2 }, resin: { max: 3, grow: 0.8, role: 'cut' }, log: { max: 3, grow: 0, role: 'chop' } } });
  node('hive', 'Bee tree', { solid: true, gives: { honey: { max: 3, grow: 0.6, role: 'smoke' }, wax: { max: 3, grow: 0.6, role: 'smoke' } } });
  node('nest', 'Bird nest', { whole: true, gives: { egg: { max: 3, grow: 0.9 }, feather: { max: 3, grow: 0.5 } } });
  node('reeds', 'Reeds', { whole: true, gives: { reed: { max: 6, grow: 1.5 } } });
  node('tallgrass', 'Tall grass', { whole: true, gives: { fiber: { max: 5, grow: 1.3 } } });
  node('flaxpatch', 'Flax', { whole: true, gives: { flax: { max: 5, grow: 1 } } });
  node('wildgrain', 'Wild grain', { whole: true, gives: { grain: { max: 4, grow: 0.7 } } });
  node('rootpatch', 'Wild roots', { whole: true, gives: { root: { max: 5, grow: 0.9, role: 'dig' } } });
  node('mushrooms', 'Mushrooms', { whole: true, gives: { mushroom: { max: 4, grow: 0.9 } } });
  node('herbs', 'Herbs', { whole: true, gives: { herb: { max: 4, grow: 0.8 } } });
  node('flowers', 'Flowers', { whole: true, gives: { flower: { max: 5, grow: 1.1 } } });
  node('rocks', 'Rocks', { solid: true, once: true, gives: { stone: { max: 12, grow: 0 } } });
  node('flintbed', 'Flint bed', { once: true, gives: { flint: { max: 8, grow: 0 } } });
  node('claybank', 'Clay bank', { once: true, gives: { clay: { max: 60, grow: 0 } } });          // the river leaves another one somewhere, now and then
  node('sandbar', 'Sand', { once: true, gives: { sand: { max: 60, grow: 0 } } });
  node('shells', 'Shells', { whole: true, gives: { shell: { max: 5, grow: 0.01, year: 5 } } });          // year: what the water brings in a whole year
  node('copperrock', 'Copper vein', { solid: true, once: true, vein: true, gives: { copper_ore: { max: 30, grow: 0, role: 'mine' } } });
  node('tinrock', 'Tin vein', { solid: true, once: true, vein: true, gives: { tin_ore: { max: 26, grow: 0, role: 'mine' } } });
  node('coalrock', 'Coal seam', { solid: true, once: true, vein: true, gives: { coal: { max: 40, grow: 0, role: 'mine' } } });
  node('ironrock', 'Iron vein', { solid: true, once: true, vein: true, gives: { iron_ore: { max: 36, grow: 0, role: 'mine', power: 2 } } });
  node('goldrock', 'Gold vein', { solid: true, once: true, vein: true, gives: { gold: { max: 9, grow: 0, role: 'mine', power: 2 } } });
  node('rubbertree', 'Rubber tree', { solid: true, gives: { rubber: { max: 4, grow: 1.5, role: 'cut', power: 2 } } });
  node('oilseep', 'Oil seep', { once: true, vein: true, gives: { oil: { max: 40, grow: 0, role: 'dig', power: 3 } } });
  node('fishing', 'Fishing spot', { water: true, whole: true, stock: true, gives: { fish: { max: 7, grow: 2, role: 'fish' } } });
  /* The way into a quarry, a mine or an oil well (js/41-digging.js). What it holds is what can be got at right now. */
  node('digging', 'Under the ground', { below: true, once: true, gives: { stone: { max: 99, grow: 0, role: 'mine' }, clay: { max: 99, grow: 0, role: 'dig' }, flint: { max: 99, grow: 0, role: 'mine' }, coal: { max: 99, grow: 0, role: 'mine' }, copper_ore: { max: 99, grow: 0, role: 'mine' }, tin_ore: { max: 99, grow: 0, role: 'mine' }, iron_ore: { max: 99, grow: 0, role: 'mine', power: 2 }, gold: { max: 99, grow: 0, role: 'mine', power: 2 }, salt: { max: 99, grow: 0, role: 'mine' }, gem: { max: 99, grow: 0, role: 'mine', power: 2 }, oil: { max: 99, grow: 0, role: 'dig', power: 3 } } });
  /* Three raw materials do not come from a place in nature:
     hide, bone and meat come from hunting (role 'hunt'); wool and milk from the animal pen; ash from a campfire. */

  /* ------------------------------------------------------------------ inventions (draft recipes) */
  function inv(id, name, kind, era, want, extra) {
    G.INV[id] = Object.assign({
      id: id, name: name, kind: kind, era: era, want: want,
      uses: {}, with: [], at: null, needs: [], makes: 1, fx: {}, spark: '', does: '', how: '', when: ''
    }, extra);
  }

  /* A — stone, wood and fire */
  inv('rock_knife', 'Rock knife', 'tool', 1, 'craft', { uses: { flint: 1 }, with: ['stone'], tool: { cut: 1 }, fx: { craft: 1 } });
  inv('hand_axe', 'Hand axe', 'tool', 1, 'gather', { uses: { flint: 1 }, with: ['stone'], tool: { chop: 1, cut: 0.8 }, fx: { gather: 1 }, opens: ['log'] });
  inv('cord', 'Cord', 'part', 1, 'craft', { uses: { fiber: 3 }, with: ['rock_knife'], makes: 2 });
  inv('digging_stick', 'Digging stick', 'tool', 1, 'food', { uses: { stick: 1 }, with: ['rock_knife'], tool: { dig: 1, farm: 1 }, fx: { food: 1 }, opens: ['root'] });
  inv('wooden_spear', 'Wooden spear', 'tool', 1, 'food', { uses: { stick: 1 }, with: ['rock_knife'], tool: { hunt: 1, fish: 0.8 }, fx: { food: 1 }, opens: ['fish', 'meat', 'hide', 'bone'] });
  inv('fire_drill', 'Fire drill', 'tool', 1, 'warmth', { uses: { stick: 2, fiber: 1 }, with: ['rock_knife'] });
  inv('campfire', 'Campfire', 'place', 1, 'warmth', { uses: { stick: 4, stone: 4 }, with: ['fire_drill'], w: 1, h: 1, fx: { warmth: 2, joy: 1 }, opens: ['ash'] });
  inv('torch', 'Torch', 'tool', 1, 'learn', { uses: { stick: 1, resin: 1, fiber: 1 }, at: 'campfire', tool: { smoke: 1 }, fx: { travel: 1 }, opens: ['honey', 'wax'] });
  inv('pitch', 'Pitch glue', 'part', 1, 'craft', { uses: { resin: 2 }, at: 'campfire', makes: 2 });
  inv('stone_spear', 'Stone-tipped spear', 'tool', 1, 'food', { uses: { stick: 1, flint: 1, cord: 1, pitch: 1 }, with: ['stone'], needs: ['wooden_spear'], tool: { hunt: 1.6, fish: 1 }, fx: { food: 1 } });
  inv('stone_axe', 'Stone axe', 'tool', 1, 'gather', { uses: { stone: 1, stick: 1, cord: 1 }, with: ['hand_axe'], tool: { chop: 1.8 }, fx: { gather: 1 } });
  inv('stone_pick', 'Stone pick', 'tool', 2, 'gather', { uses: { stone: 1, stick: 1, cord: 1 }, with: ['hand_axe'], needs: ['stone_axe'], tool: { mine: 1 }, fx: { gather: 1 }, opens: ['copper_ore', 'tin_ore', 'coal'] });
  inv('bone_needle', 'Bone needle', 'tool', 1, 'warmth', { uses: { bone: 1 }, with: ['rock_knife'], fx: { craft: 1 } });
  inv('fish_hook', 'Fish hook', 'tool', 1, 'food', { uses: { bone: 1, cord: 1 }, with: ['rock_knife'], tool: { fish: 1.5 }, fx: { food: 1 } });
  inv('bow', 'Bow and arrows', 'tool', 2, 'food', { uses: { stick: 2, cord: 1, feather: 1, flint: 1 }, with: ['rock_knife'], needs: ['stone_spear'], tool: { hunt: 2.2 }, fx: { food: 1 } });
  /* Against what comes out of the woods (js/29-wild.js). more: they come in between, when somebody has been afraid, and do not make an age any longer. */
  inv('throwing_stick', 'Throwing stick', 'tool', 1, 'safe', { uses: { stick: 1 }, with: ['rock_knife'], tool: { hunt: 0.9 }, more: true });
  inv('club', 'Club', 'tool', 1, 'safe', { uses: { log: 1 }, with: ['hand_axe'], tool: { fight: 1 }, more: true });
  inv('spear_thrower', 'Spear thrower', 'tool', 2, 'safe', { uses: { stick: 2, bone: 1, flint: 1 }, with: ['rock_knife'], needs: ['stone_spear'], tool: { hunt: 1.9 }, more: true });
  inv('bolas', 'Bolas', 'tool', 2, 'safe', { uses: { stone: 2, cord: 1, hide: 1 }, with: ['rock_knife'], needs: ['cord'], tool: { hunt: 1.2 }, more: true });
  inv('sling', 'Sling', 'tool', 2, 'safe', { uses: { cord: 1, hide: 1 }, with: ['rock_knife'], needs: ['cord'], tool: { hunt: 1.3 }, more: true });
  inv('lever', 'Lever', 'tool', 2, 'craft', { uses: { log: 1 }, with: ['stone_axe'], needs: ['lean_to'], fx: { craft: 1, gather: 1 } });      // lifts stones, and takes old buildings apart
  inv('sledge', 'Sledge', 'tool', 2, 'carry', { uses: { log: 2, cord: 2 }, with: ['stone_axe'], fx: { carry: 2 } });

  /* B — food, farming and animals */
  inv('roast', 'Roast supper', 'food', 1, 'food', { uses: { 'fish|meat|root': 1 }, with: ['stick'], at: 'campfire', food: 38, joy: 5 });
  inv('fish_trap', 'Fish trap', 'place', 2, 'food', { uses: { stick: 4, reed: 4, cord: 1 }, with: ['rock_knife'], needs: ['basket'], w: 1, h: 1, on: 'shore', fx: { food: 2 } });
  inv('net', 'Fishing net', 'tool', 2, 'food', { uses: { cord: 4, stone: 2 }, needs: ['fish_hook'], tool: { fish: 2.2 }, fx: { food: 1 } });
  inv('drying_rack', 'Drying rack', 'place', 1, 'store', { uses: { stick: 5, cord: 2 }, with: ['rock_knife'], needs: ['roast'], w: 2, h: 1, fx: { store: 2 } });
  inv('hoe', 'Hoe', 'tool', 2, 'food', { uses: { stone: 1, stick: 1, cord: 1 }, with: ['hand_axe'], needs: ['field'], tool: { farm: 1.6, dig: 1.5 }, fx: { food: 1 } });
  inv('sickle', 'Flint sickle', 'tool', 2, 'food', { uses: { flint: 2, stick: 1, pitch: 1 }, with: ['stone'], needs: ['field'], tool: { reap: 1.8 }, fx: { food: 1 } });
  inv('field', 'Planted field', 'place', 2, 'food', { uses: { grain: 3 }, with: ['digging_stick'], w: 3, h: 2, multi: true, fx: { food: 2 } });
  inv('quern', 'Grinding stone', 'tool', 2, 'food', { uses: { stone: 2 }, with: ['stone'], needs: ['field'], fx: { food: 1 } });
  inv('flour', 'Flour', 'part', 2, 'food', { uses: { grain: 2 }, with: ['quern'], makes: 2 });
  inv('flatbread', 'Flatbread', 'food', 2, 'food', { uses: { flour: 1 }, at: 'campfire', makes: 2, food: 34, joy: 5, lasts: true });
  inv('stew', 'Stew', 'food', 2, 'food', { uses: { 'root|mushroom': 1, 'meat|fish': 1, herb: 1 }, with: ['pot'], at: 'campfire', makes: 3, food: 46, joy: 9 });
  inv('pen', 'Animal pen', 'place', 2, 'food', { uses: { log: 4, cord: 3 }, with: ['stone_axe'], w: 4, h: 3, multi: true, fx: { food: 2 }, opens: ['wool', 'milk'] });
  inv('cheese', 'Cheese', 'food', 3, 'food', { uses: { milk: 2 }, with: ['pot', 'basket'], makes: 2, food: 34, joy: 8, lasts: true });
  inv('oven', 'Bread oven', 'place', 3, 'food', { uses: { clay: 6, stone: 4 }, with: ['digging_stick'], needs: ['flatbread', 'kiln'], w: 2, h: 1, fx: { food: 1 } });
  inv('bread', 'Bread', 'food', 3, 'food', { uses: { flour: 2 }, at: 'oven', makes: 4, food: 48, joy: 9, lasts: true });
  inv('granary', 'Granary', 'place', 3, 'store', { uses: { log: 4, clay: 4, reed: 4 }, with: ['stone_axe'], needs: ['field'], w: 2, h: 2, fx: { store: 4 } });
  inv('water_channel', 'Water channel', 'place', 3, 'food', { uses: { stone: 5, clay: 4 }, with: ['hoe'], needs: ['field'], w: 3, h: 1, fx: { food: 3 } });
  inv('plow', 'Plow', 'tool', 3, 'food', { uses: { log: 2, cord: 1, bronze: 1 }, with: ['bronze_tools'], needs: ['pen', 'field'], tool: { farm: 3 }, fx: { food: 3 } });
  inv('pie', 'Fruit pie', 'food', 3, 'joy', { uses: { flour: 1, 'fruit|berry': 2, egg: 1 }, at: 'oven', makes: 3, food: 44, joy: 16 });

  /* C — shelter, clay and building */
  inv('leaf_bed', 'Leaf bed', 'home', 1, 'rest', { uses: { leaf: 5, fiber: 2 }, w: 2, h: 1, beds: 2, rest: 1, warm: 0, multi: true, fx: { rest: 1 } });
  inv('lean_to', 'Lean-to', 'home', 1, 'rest', { uses: { stick: 6, leaf: 6, cord: 2 }, with: ['rock_knife'], needs: ['leaf_bed'], w: 2, h: 2, beds: 2, rest: 2, warm: 1, multi: true, fx: { rest: 1, warmth: 1 } });
  inv('hut', 'Round hut', 'home', 2, 'rest', { uses: { stick: 8, clay: 5, reed: 5 }, with: ['hand_axe'], needs: ['lean_to'], w: 3, h: 2, beds: 4, rest: 3, warm: 2, multi: true, fx: { rest: 1, warmth: 1 } });
  inv('pot', 'Clay pot', 'tool', 2, 'store', { uses: { clay: 2 }, at: 'campfire', fx: { store: 1 } });
  inv('kiln', 'Kiln', 'place', 3, 'craft', { uses: { clay: 6, stone: 6 }, with: ['digging_stick'], needs: ['pot'], w: 2, h: 2, fx: { craft: 1 } });
  inv('charcoal', 'Charcoal', 'part', 3, 'craft', { uses: { log: 2 }, at: 'kiln', makes: 3 });
  inv('brick', 'Bricks', 'part', 3, 'rest', { uses: { clay: 2 }, at: 'kiln', makes: 3 });
  inv('potters_wheel', 'Potter\u2019s wheel', 'place', 3, 'craft', { uses: { log: 1, stone: 1, clay: 1 }, with: ['stone_axe'], needs: ['kiln'], w: 1, h: 1, fx: { craft: 1, joy: 1 } });
  inv('storage_jar', 'Storage jar', 'goods', 3, 'store', { uses: { clay: 3 }, with: ['potters_wheel'], at: 'kiln', fx: { store: 2 } });
  inv('well', 'Well', 'place', 3, 'health', { uses: { stone: 8, cord: 2 }, with: ['digging_stick', 'basket'], needs: ['pot'], w: 2, h: 1, fx: { health: 1 } });
  inv('brick_house', 'Brick house', 'home', 3, 'rest', { uses: { brick: 8, log: 3, clay: 3 }, with: ['stone_axe'], needs: ['hut'], w: 3, h: 2, beds: 5, rest: 4, warm: 3, multi: true, fx: { rest: 1, warmth: 2 } });
  inv('stone_path', 'Stone paths', 'works', 3, 'travel', { uses: { stone: 8, sand: 2 }, with: ['sledge'], fx: { travel: 2 } });
  inv('bathhouse', 'Bathhouse', 'place', 4, 'health', { uses: { brick: 6, stone: 4, log: 2 }, needs: ['soap', 'well', 'brick'], w: 3, h: 2, fx: { health: 3, joy: 1 } });
  inv('glass', 'Glass', 'part', 4, 'craft', { uses: { sand: 2, ash: 1, charcoal: 1 }, with: ['crucible'], at: 'forge', makes: 2 });
  inv('glass_window', 'Glass windows', 'goods', 5, 'warmth', { uses: { glass: 2, plank: 1 }, with: ['iron_tools'], fx: { warmth: 1, joy: 2 } });
  inv('timber_house', 'Timber house', 'home', 5, 'rest', { uses: { plank: 6, nails: 2, brick: 4 }, with: ['saw'], needs: ['brick_house'], w: 3, h: 3, beds: 6, rest: 5, warm: 4, multi: true, fx: { rest: 2, warmth: 1 } });
  inv('bridge', 'Bridge', 'place', 4, 'travel', { uses: { plank: 6, log: 4, cord: 3 }, with: ['bronze_tools'], w: 4, h: 2, on: 'river', fx: { travel: 2 } });
  inv('statue', 'Statue', 'place', 4, 'joy', { uses: { stone: 6 }, with: ['bronze_tools'], needs: ['painted_rock'], w: 1, h: 1, fx: { joy: 3 } });

  /* D — fiber, clothing, comfort and health */
  inv('basket', 'Basket', 'tool', 1, 'carry', { uses: { reed: 4 }, with: ['rock_knife'], fx: { carry: 2 } });
  inv('reed_cape', 'Reed cape', 'wear', 1, 'warmth', { uses: { reed: 4, cord: 1 }, with: ['rock_knife'], warm: 1 });
  inv('sandals', 'Woven sandals', 'wear', 1, 'travel', { uses: { fiber: 3, cord: 1 }, slot: 'feet', rank: 1, fx: { travel: 1 } });
  inv('hide_coat', 'Hide coat', 'wear', 1, 'warmth', { uses: { hide: 2, cord: 1 }, with: ['bone_needle'], warm: 3 });
  inv('water_skin', 'Water skin', 'tool', 1, 'travel', { uses: { hide: 1, cord: 1 }, with: ['bone_needle'], fx: { travel: 1, gather: 1 } });
  inv('leather', 'Leather', 'part', 2, 'craft', { uses: { hide: 1, bark: 1 }, with: ['pot'] });
  inv('shoes', 'Leather shoes', 'wear', 2, 'travel', { uses: { leather: 1, cord: 1 }, with: ['bone_needle'], needs: ['sandals'], slot: 'feet', rank: 2, warm: 1, fx: { travel: 2 } });
  inv('spindle', 'Spindle', 'tool', 2, 'craft', { uses: { stick: 1, clay: 1 }, with: ['rock_knife'], needs: ['cord'], fx: { craft: 1 } });
  inv('yarn', 'Yarn', 'part', 2, 'warmth', { uses: { 'wool|flax': 2 }, with: ['spindle'], makes: 2 });
  inv('loom', 'Loom', 'place', 2, 'warmth', { uses: { log: 2, stick: 4, stone: 3 }, with: ['stone_axe'], needs: ['yarn'], w: 2, h: 1, fx: { craft: 1 } });
  inv('cloth', 'Cloth', 'part', 2, 'warmth', { uses: { yarn: 2 }, at: 'loom' });
  inv('woven_clothes', 'Woven clothes', 'wear', 2, 'warmth', { uses: { cloth: 2, yarn: 1 }, with: ['bone_needle'], warm: 3, joy: 1 });
  inv('dyed_clothes', 'Dyed clothes', 'wear', 3, 'joy', { uses: { cloth: 2, flower: 2 }, with: ['pot'], at: 'campfire', needs: ['woven_clothes'], warm: 3, joy: 3 });
  inv('candle', 'Beeswax candle', 'goods', 3, 'learn', { uses: { wax: 1, cord: 1 }, at: 'campfire', makes: 2, fx: { joy: 1, learn: 1 } });
  inv('feather_bed', 'Feather bed', 'goods', 3, 'rest', { uses: { cloth: 2, feather: 4 }, with: ['bone_needle'], fx: { rest: 3 } });
  inv('herb_remedy', 'Herbal remedy', 'goods', 2, 'health', { uses: { herb: 2 }, with: ['pot'], at: 'campfire', makes: 2, fx: { health: 2 } });
  inv('soap', 'Soap', 'goods', 3, 'health', { uses: { ash: 1, meat: 1 }, with: ['pot'], at: 'campfire', makes: 2, fx: { health: 2 } });
  inv('wool_cloak', 'Wool cloak', 'wear', 4, 'warmth', { uses: { wool: 2, yarn: 2 }, with: ['bone_needle'], at: 'loom', needs: ['dyed_clothes'], warm: 5, joy: 2 });
  inv('medicine_chest', 'Medicine chest', 'goods', 6, 'health', { uses: { glass: 2, herb: 3, plank: 1 }, with: ['saw'], needs: ['herb_remedy', 'book'], fx: { health: 4 } });

  /* E — art, play, memory and learning */
  inv('shell_necklace', 'Shell necklace', 'goods', 1, 'joy', { uses: { shell: 3, cord: 1 }, with: ['rock_knife'], fx: { joy: 1 } });
  inv('painted_rock', 'Painted rock', 'place', 1, 'joy', { uses: { clay: 1, 'berry|flower': 1 }, with: ['stone'], w: 2, h: 1, fx: { joy: 2 } });
  inv('bone_flute', 'Bone flute', 'goods', 1, 'joy', { uses: { bone: 1 }, with: ['rock_knife'], fx: { joy: 1 } });
  inv('toy', 'Carved toy', 'goods', 1, 'joy', { uses: { stick: 1 }, with: ['rock_knife'], fx: { joy: 1 } });
  inv('drum', 'Drum', 'goods', 2, 'joy', { uses: { log: 1, hide: 1, cord: 1 }, with: ['hand_axe'], fx: { joy: 2 } });
  inv('story_circle', 'Story circle', 'place', 1, 'learn', { uses: { log: 3 }, with: ['hand_axe'], needs: ['campfire'], w: 3, h: 1, fx: { learn: 1, joy: 1 } });
  inv('tally_stick', 'Tally bone', 'goods', 1, 'learn', { uses: { bone: 1 }, with: ['rock_knife'], fx: { learn: 1 } });
  inv('standing_stones', 'Standing stones', 'place', 2, 'learn', { uses: { stone: 9, log: 2, cord: 2 }, with: ['digging_stick'], needs: ['tally_stick', 'field'], w: 4, h: 2, fx: { learn: 2, food: 1 } });
  inv('memorial', 'Memorial stone', 'place', 1, 'love', { uses: { stone: 2, flower: 2 }, with: ['hand_axe'], w: 1, h: 1, multi: true });
  inv('shrine', 'Shrine', 'place', 1, 'wonder', { uses: { stone: 5, flower: 2 }, with: ['hand_axe'], needs: ['painted_rock'], w: 2, h: 2, multi: true, fx: { joy: 1 } });
  inv('temple', 'Temple', 'place', 3, 'wonder', { uses: { brick: 8, stone: 6, log: 3 }, with: ['stone_axe'], needs: ['shrine'], w: 3, h: 3, multi: true, fx: { joy: 3, learn: 1 } });
  inv('lyre', 'Lyre', 'goods', 3, 'joy', { uses: { log: 1, cord: 2, shell: 1 }, with: ['rock_knife'], needs: ['bone_flute'], fx: { joy: 2 } });
  inv('board_game', 'Board game', 'goods', 3, 'joy', { uses: { clay: 1, shell: 2 }, at: 'kiln', needs: ['toy', 'tally_stick'], fx: { joy: 2 } });
  inv('writing', 'Clay tablet', 'goods', 3, 'learn', { uses: { clay: 1, reed: 1 }, with: ['rock_knife'], needs: ['tally_stick', 'pot'], fx: { learn: 3 } });
  inv('hide_map', 'Map', 'goods', 3, 'travel', { uses: { hide: 1, charcoal: 1 }, needs: ['painted_rock', 'writing'], fx: { travel: 1, learn: 1 } });
  inv('school', 'School', 'place', 4, 'learn', { uses: { log: 4, brick: 4, reed: 4 }, with: ['stone_axe'], needs: ['writing'], w: 3, h: 2, fx: { learn: 4 } });
  inv('ink', 'Ink', 'part', 4, 'learn', { uses: { charcoal: 1, resin: 1 }, with: ['pot'], needs: ['writing'], makes: 2 });
  inv('paper', 'Paper', 'part', 6, 'learn', { uses: { bark: 1, cloth: 1 }, with: ['pot'], needs: ['ink'], makes: 3 });
  inv('book', 'Book', 'goods', 6, 'learn', { uses: { paper: 3, leather: 1, ink: 1, yarn: 1 }, with: ['bone_needle'], fx: { learn: 2, joy: 1 } });
  inv('library', 'Library', 'place', 6, 'learn', { uses: { plank: 6, brick: 6, book: 2 }, with: ['saw'], needs: ['school'], w: 3, h: 2, fx: { learn: 5 } });

  /* F — metal, wheels and boats */
  inv('canoe', 'Dugout canoe', 'place', 2, 'travel', { uses: { log: 2, pitch: 1 }, with: ['stone_axe', 'torch'], w: 2, h: 1, on: 'water', fx: { travel: 2, food: 1 } });
  inv('bellows', 'Bellows', 'tool', 3, 'craft', { uses: { hide: 2, stick: 2, clay: 1 }, with: ['bone_needle'], needs: ['charcoal'], fx: { craft: 1 } });
  inv('crucible', 'Crucible', 'tool', 3, 'craft', { uses: { clay: 2, sand: 1 }, at: 'kiln', needs: ['charcoal'] });
  inv('smelter', 'Smelting furnace', 'place', 3, 'craft', { uses: { clay: 6, stone: 6, bellows: 1 }, with: ['digging_stick'], needs: ['crucible'], w: 2, h: 2, fx: { craft: 1 } });
  inv('copper', 'Copper', 'part', 3, 'craft', { uses: { copper_ore: 2, charcoal: 2 }, with: ['crucible'], at: 'smelter', makes: 2 });
  inv('copper_axe', 'Copper axe', 'tool', 3, 'gather', { uses: { copper: 1, stick: 1, leather: 1 }, with: ['stone'], needs: ['stone_axe'], tool: { chop: 2.6 }, fx: { gather: 1 } });
  inv('bronze', 'Bronze', 'part', 4, 'craft', { uses: { copper: 2, tin_ore: 1, charcoal: 1 }, with: ['crucible'], at: 'smelter', makes: 3 });
  inv('bronze_knife', 'Bronze knife', 'tool', 4, 'craft', { uses: { bronze: 1, stick: 1 }, with: ['stone'], needs: ['rock_knife'], tool: { cut: 2.4, reap: 2.4 }, fx: { craft: 1 } });
  inv('bronze_tools', 'Bronze tools', 'tool', 4, 'gather', { uses: { bronze: 2, stick: 2 }, with: ['stone'], tool: { mine: 2, dig: 2.4, chop: 3 }, fx: { gather: 2, craft: 1 }, opens: ['iron_ore', 'gold'] });
  inv('saw', 'Saw', 'tool', 4, 'craft', { uses: { bronze: 1, stick: 1 }, with: ['bronze_tools'], fx: { craft: 1 } });
  inv('plank', 'Planks', 'part', 3, 'craft', { uses: { log: 1 }, with: ['saw'], makes: 2 });
  inv('wheel', 'Wheel', 'part', 4, 'carry', { uses: { plank: 2 }, with: ['bronze_tools'], needs: ['sledge'] });
  inv('cart', 'Cart', 'tool', 4, 'carry', { uses: { wheel: 2, plank: 2, cord: 1 }, with: ['bronze_tools'], fx: { carry: 4, travel: 1 } });
  inv('bell', 'Bronze bell', 'goods', 4, 'joy', { uses: { bronze: 2, clay: 1 }, with: ['crucible'], at: 'smelter', fx: { joy: 2 } });
  inv('gold_ring', 'Gold ring', 'goods', 4, 'joy', { uses: { gold: 1 }, with: ['crucible'], at: 'smelter', fx: { joy: 2 } });
  inv('harbor', 'Harbor', 'place', 4, 'travel', { uses: { log: 6, stone: 6, cord: 2 }, with: ['stone_axe'], needs: ['canoe', 'bronze_tools'], w: 3, h: 2, on: 'coast', fx: { travel: 1, food: 2 } });
  inv('ship', 'Seagoing ship', 'place', 4, 'travel', { uses: { plank: 9, cloth: 4, cord: 4, pitch: 3 }, with: ['saw'], needs: ['harbor', 'sailboat'], w: 4, h: 2, on: 'sea', multi: true, fx: { travel: 4 } });
  inv('lighthouse', 'Lighthouse', 'place', 5, 'travel', { uses: { stone: 8, brick: 6, glass: 1 }, with: ['iron_tools'], needs: ['ship', 'torch'], w: 2, h: 2, on: 'coast', fx: { travel: 2, learn: 1 } });
  inv('sailboat', 'Sailboat', 'place', 4, 'travel', { uses: { plank: 6, cloth: 3, cord: 3, pitch: 2 }, with: ['saw'], needs: ['canoe'], w: 3, h: 2, on: 'water', fx: { travel: 4, food: 2 } });
  inv('forge', 'Forge', 'place', 5, 'craft', { uses: { brick: 6, stone: 4, bellows: 1 }, with: ['bronze_tools'], w: 3, h: 2, fx: { craft: 2 } });
  inv('iron', 'Iron', 'part', 5, 'craft', { uses: { iron_ore: 2, charcoal: 2 }, with: ['stone'], at: 'forge', makes: 2 });
  inv('iron_tools', 'Iron tools', 'tool', 5, 'gather', { uses: { iron: 2, stick: 2 }, with: ['stone'], at: 'forge', tool: { chop: 4, mine: 3.4, dig: 3.4, cut: 3, reap: 3 }, fx: { gather: 3, craft: 2 } });
  inv('nails', 'Nails', 'part', 5, 'rest', { uses: { iron: 1 }, with: ['iron_tools'], at: 'forge', makes: 3 });
  inv('barrel', 'Barrel', 'goods', 5, 'store', { uses: { plank: 3, iron: 1 }, with: ['saw'], fx: { store: 3 } });

  /* G — machines and instruments */
  inv('lantern', 'Lantern', 'goods', 5, 'learn', { uses: { glass: 1, iron: 1, candle: 1 }, with: ['iron_tools'], at: 'forge', fx: { joy: 1, learn: 1, craft: 1 } });
  inv('lens', 'Glass lens', 'part', 5, 'learn', { uses: { glass: 1, sand: 1 }, with: ['stone'], needs: ['glass_window'] });
  inv('spectacles', 'Spectacles', 'goods', 5, 'learn', { uses: { lens: 2, iron: 1 }, with: ['iron_tools'], fx: { learn: 2, craft: 1 } });
  inv('compass', 'Compass', 'goods', 6, 'travel', { uses: { iron: 1, bark: 1 }, with: ['pot'], needs: ['sailboat'], fx: { travel: 2 } });
  inv('gears', 'Gear wheels', 'part', 6, 'craft', { uses: { iron: 1 }, with: ['iron_tools'], at: 'forge', needs: ['wheel'], makes: 2 });
  inv('windmill', 'Windmill', 'place', 6, 'food', { uses: { plank: 6, cloth: 3, gears: 2, stone: 4 }, with: ['saw'], needs: ['quern'], w: 2, h: 2, fx: { food: 4 } });
  inv('clock_tower', 'Clock tower', 'place', 6, 'craft', { uses: { gears: 4, brick: 8, bell: 1 }, with: ['iron_tools'], w: 2, h: 2, fx: { craft: 4 } });
  inv('star_tower', 'Star tower', 'place', 6, 'learn', { uses: { brick: 8, lens: 2, bronze: 1 }, with: ['iron_tools'], needs: ['standing_stones', 'spectacles'], w: 2, h: 2, fx: { learn: 4, joy: 1 } });
  inv('printing_press', 'Printing press', 'place', 6, 'learn', { uses: { plank: 4, iron: 2, ink: 1, paper: 2 }, with: ['iron_tools'], needs: ['book', 'gears'], w: 3, h: 2, fx: { learn: 6 } });
  inv('steam_engine', 'Steam engine', 'place', 6, 'craft', { uses: { iron: 5, copper: 3, coal: 3, gears: 2 }, with: ['iron_tools'], at: 'forge', needs: ['clock_tower', 'barrel'], w: 3, h: 2, fx: { craft: 6, gather: 4 } });
  inv('balloon', 'Hot-air balloon', 'place', 6, 'joy', { uses: { cloth: 8, cord: 4, basket: 2, paper: 3 }, with: ['bone_needle'], at: 'campfire', needs: ['steam_engine'], w: 2, h: 2, fx: { joy: 8, travel: 6 } });

  /* H — electricity and engines */
  inv('microscope', 'Microscope', 'tool', 6, 'learn', { uses: { lens: 2, bronze: 1 }, with: ['iron_tools'], needs: ['spectacles'], fx: { learn: 3, health: 2 } });
  inv('steel', 'Steel', 'part', 7, 'craft', { uses: { iron: 2, coal: 2 }, with: ['bellows'], at: 'forge', needs: ['steam_engine'], makes: 2 });
  inv('steam_train', 'Steam train', 'place', 7, 'travel', { uses: { steel: 6, plank: 4, glass: 1, coal: 2 }, with: ['iron_tools'], needs: ['steam_engine'], w: 4, h: 2, fx: { travel: 6, carry: 6 } });
  inv('wire', 'Copper wire', 'part', 7, 'craft', { uses: { copper: 1 }, with: ['iron_tools'], needs: ['steel'], makes: 3 });
  inv('battery', 'Battery', 'part', 7, 'craft', { uses: { copper: 1, tin_ore: 1, cloth: 1 }, with: ['pot'], needs: ['wire'], makes: 2 });
  inv('telegraph', 'Telegraph', 'goods', 7, 'travel', { uses: { wire: 3, battery: 1, iron: 1, plank: 1 }, with: ['iron_tools'], needs: ['writing'], fx: { learn: 4, travel: 2 } });
  inv('generator', 'Power house', 'place', 7, 'craft', { uses: { wire: 4, steel: 3, brick: 4 }, with: ['iron_tools'], needs: ['steam_engine', 'compass'], w: 3, h: 2, fx: { craft: 6 } });
  inv('light_bulb', 'Light bulb', 'goods', 7, 'learn', { uses: { glass: 1, wire: 1, charcoal: 1 }, with: ['iron_tools'], needs: ['generator'], fx: { craft: 2, learn: 2, joy: 2 } });
  inv('camera', 'Camera', 'goods', 7, 'joy', { uses: { lens: 1, plank: 1, leather: 1, glass: 1 }, with: ['iron_tools'], fx: { joy: 3, learn: 2 } });
  inv('sewing_machine', 'Sewing machine', 'tool', 7, 'craft', { uses: { steel: 1, gears: 2, plank: 1 }, with: ['iron_tools'], needs: ['bone_needle'], fx: { craft: 4 } });
  inv('modern_clothes', 'Jeans and T-shirt', 'wear', 7, 'joy', { uses: { cloth: 2, flower: 1, copper: 1 }, with: ['sewing_machine'], warm: 6, joy: 4 });
  inv('telephone', 'Telephone', 'goods', 7, 'joy', { uses: { wire: 2, battery: 1, steel: 1, plank: 1 }, with: ['iron_tools'], needs: ['telegraph'], fx: { joy: 3, learn: 3 } });
  inv('bicycle', 'Bicycle', 'goods', 7, 'travel', { uses: { steel: 2, rubber: 2, leather: 1 }, with: ['iron_tools'], needs: ['cart'], fx: { travel: 5 } });
  inv('plumbing', 'Running water', 'works', 7, 'health', { uses: { steel: 3, copper: 3 }, with: ['iron_tools'], needs: ['well', 'bathhouse'], fx: { health: 6 } });
  inv('vaccine', 'Vaccine', 'goods', 7, 'health', { uses: { glass: 2, milk: 1 }, with: ['microscope'], needs: ['medicine_chest'], fx: { health: 7 } });
  inv('concrete', 'Concrete', 'part', 7, 'rest', { uses: { stone: 2, sand: 2, clay: 1 }, at: 'kiln', needs: ['steel'], makes: 4 });
  inv('refrigerator', 'Refrigerator', 'goods', 7, 'store', { uses: { steel: 2, wire: 2, glass: 1 }, with: ['iron_tools'], needs: ['generator'], fx: { store: 8 } });

  /* I — the modern age */
  inv('engine', 'Gasoline engine', 'part', 7, 'travel', { uses: { steel: 2, gears: 2, oil: 1 }, with: ['iron_tools'], needs: ['steam_engine', 'battery'] });
  inv('car', 'Motor car', 'place', 7, 'travel', { uses: { engine: 1, steel: 3, rubber: 2, glass: 1 }, with: ['iron_tools'], needs: ['bicycle'], w: 2, h: 1, multi: true, fx: { travel: 7, carry: 5 } });
  inv('road', 'Paved roads', 'works', 7, 'travel', { uses: { stone: 6, oil: 3, sand: 3 }, with: ['iron_tools'], needs: ['stone_path', 'car'], fx: { travel: 4 } });
  inv('airplane', 'Airplane', 'place', 7, 'travel', { uses: { engine: 1, cloth: 4, plank: 5, wire: 2 }, with: ['iron_tools'], needs: ['balloon'], w: 4, h: 2, fx: { travel: 8, joy: 4 } });
  inv('radio', 'Radio', 'goods', 7, 'joy', { uses: { wire: 2, battery: 1, glass: 1, plank: 1 }, with: ['iron_tools'], needs: ['telephone', 'light_bulb'], fx: { joy: 5, learn: 3 } });
  inv('cinema', 'Movie theater', 'place', 7, 'joy', { uses: { brick: 6, cloth: 2, camera: 1, light_bulb: 1 }, with: ['iron_tools'], w: 3, h: 2, fx: { joy: 7 } });
  inv('plastic', 'Plastic', 'part', 8, 'craft', { uses: { oil: 2, coal: 1 }, with: ['iron_tools'], at: 'forge', needs: ['engine'], makes: 3 });
  inv('penicillin', 'Penicillin', 'goods', 8, 'health', { uses: { mushroom: 2, glass: 1 }, with: ['microscope'], needs: ['vaccine'], fx: { health: 7 } });
  inv('television', 'Television', 'goods', 8, 'joy', { uses: { glass: 2, wire: 2, plastic: 1 }, with: ['iron_tools'], needs: ['radio', 'cinema'], fx: { joy: 6, learn: 3 } });
  inv('hospital', 'Hospital', 'place', 8, 'health', { uses: { concrete: 6, glass: 3, steel: 3 }, with: ['iron_tools'], needs: ['vaccine', 'light_bulb'], w: 4, h: 2, fx: { health: 8 } });
  inv('modern_house', 'Modern house', 'home', 8, 'rest', { uses: { concrete: 6, glass: 3, steel: 2, wire: 2 }, with: ['iron_tools'], needs: ['timber_house', 'plumbing'], w: 3, h: 3, beds: 8, rest: 7, warm: 6, multi: true, fx: { rest: 3, warmth: 3 } });
  inv('transistor', 'Transistor', 'part', 8, 'craft', { uses: { sand: 2, gold: 1, wire: 1 }, with: ['microscope'], needs: ['radio'], makes: 2 });
  inv('solar_panel', 'Solar panel', 'place', 8, 'warmth', { uses: { sand: 2, glass: 2, wire: 1, steel: 1 }, with: ['iron_tools'], needs: ['transistor'], w: 2, h: 1, fx: { craft: 4, warmth: 2 } });
  inv('wind_turbine', 'Wind turbine', 'place', 8, 'craft', { uses: { steel: 5, wire: 3, plastic: 2 }, with: ['iron_tools'], needs: ['windmill', 'generator'], w: 1, h: 1, fx: { craft: 5 } });
  inv('microchip', 'Microchip', 'part', 8, 'learn', { uses: { sand: 2, gold: 1, plastic: 1, transistor: 1 }, with: ['microscope'], makes: 2 });
  inv('computer', 'Computer', 'goods', 8, 'learn', { uses: { microchip: 2, wire: 1, plastic: 2, glass: 1 }, with: ['iron_tools'], needs: ['television'], fx: { learn: 9, craft: 5 } });
  inv('robot', 'Robot helper', 'goods', 8, 'gather', { uses: { microchip: 2, steel: 3, battery: 1, engine: 1 }, with: ['computer'], fx: { gather: 8, craft: 6 } });
  inv('internet', 'The internet', 'works', 8, 'learn', { uses: { computer: 2, wire: 5, glass: 2 }, with: ['iron_tools'], needs: ['telephone'], fx: { learn: 10, joy: 4 } });
  inv('smartphone', 'Smartphone', 'goods', 8, 'joy', { uses: { microchip: 2, battery: 1, glass: 1, plastic: 1 }, with: ['computer'], needs: ['internet', 'camera'], fx: { joy: 5, learn: 5, travel: 3 } });
  inv('rocket', 'Rocket', 'place', 8, 'learn', { uses: { steel: 6, oil: 4, microchip: 2, plastic: 2 }, with: ['computer'], needs: ['airplane', 'star_tower'], w: 2, h: 2, fx: { joy: 8, learn: 8 } });

  /* W — born of fear. war: nobody thinks of these before towns have fought (js/49-war.js), and a peaceful world never misses them. */
  inv('shield', 'Shield', 'tool', 2, 'safe', { uses: { bark: 3, stick: 2, cord: 1 }, with: ['rock_knife'], war: true });
  inv('palisade', 'Palisade', 'place', 2, 'safe', { uses: { log: 5, cord: 2 }, with: ['stone_axe'], w: 4, h: 1, on: 'edge', multi: true, war: true });
  inv('watchtower', 'Watchtower', 'place', 3, 'safe', { uses: { log: 6, stone: 4, cord: 3 }, with: ['stone_axe'], needs: ['palisade'], w: 2, h: 2, on: 'edge', multi: true, war: true, fx: { learn: 1 } });
  inv('sword', 'Sword', 'tool', 4, 'safe', { uses: { 'bronze|iron': 2, leather: 1 }, with: ['stone'], at: 'smelter', needs: ['rock_knife'], tool: { fight: 3 }, war: true });
  inv('helmet', 'Helmet', 'tool', 4, 'safe', { uses: { bronze: 1, leather: 1 }, with: ['stone'], at: 'smelter', needs: ['shield'], war: true });
  inv('gunpowder', 'Gunpowder', 'part', 6, 'safe', { uses: { charcoal: 1, ash: 2, iron_ore: 1 }, with: ['quern'], needs: ['iron_tools'], makes: 3, war: true });
  inv('musket', 'Musket', 'tool', 6, 'safe', { uses: { iron: 2, plank: 1, gunpowder: 1 }, with: ['iron_tools'], at: 'forge', needs: ['bow'], tool: { fight: 4 }, war: true });
  inv('cannon', 'Cannon', 'place', 6, 'safe', { uses: { bronze: 4, wheel: 2, gunpowder: 1, stone: 3 }, with: ['iron_tools'], needs: ['bell'], w: 2, h: 1, on: 'edge', multi: true, war: true });

  /* X — under the ground. dig: nobody thinks of these while there is enough lying about; js/41-digging.js knows when they are needed (G.digWish). */
  inv('quarry', 'Quarry', 'place', 2, 'gather', { uses: { log: 3, cord: 2, basket: 1 }, with: ['stone_pick'], w: 4, h: 3, on: 'below', multi: true, dig: true, fx: { gather: 1 } });
  inv('mine', 'Mine', 'place', 4, 'gather', { uses: { log: 6, cord: 3, basket: 1 }, with: ['stone_pick'], needs: ['copper'], w: 3, h: 2, on: 'below', multi: true, dig: true, fx: { gather: 1 }, opens: ['salt', 'gem'] });
  inv('windlass', 'Windlass', 'tool', 4, 'carry', { uses: { log: 2, cord: 3 }, with: ['bronze_tools'], needs: ['mine'], dig: true, fx: { carry: 1 } });
  inv('mine_lamp', 'Miner\u2019s lamp', 'tool', 4, 'craft', { uses: { clay: 1, fiber: 1, 'wax|meat': 1 }, at: 'kiln', needs: ['mine'], makes: 2, dig: true, fx: { learn: 1 } });
  inv('salted_fish', 'Salted fish', 'food', 4, 'store', { uses: { fish: 3, salt: 1 }, with: ['pot'], makes: 4, food: 36, joy: 6, lasts: true, dig: true });
  inv('mine_cart', 'Mine cart', 'tool', 5, 'carry', { uses: { plank: 3, wheel: 2, nails: 2 }, with: ['saw'], needs: ['mine'], dig: true, fx: { carry: 1 } });
  inv('gem_ring', 'Ring with a stone', 'goods', 5, 'joy', { uses: { gem: 1, gold: 1 }, with: ['iron_tools'], at: 'smelter', needs: ['gold_ring'], dig: true, fx: { joy: 2 } });
  inv('blasting', 'Blasting charge', 'tool', 6, 'gather', { uses: { gunpowder: 2, paper: 1, cord: 1 }, needs: ['mine'], makes: 3, dig: true, fx: { gather: 1 } });
  inv('mine_pump', 'Steam pump', 'place', 6, 'craft', { uses: { iron: 4, brick: 4, copper: 2, coal: 2 }, with: ['iron_tools'], needs: ['steam_engine', 'mine'], w: 2, h: 2, on: 'below', multi: true, dig: true, fx: { gather: 1 } });
  inv('oil_well', 'Oil well', 'place', 7, 'gather', { uses: { steel: 3, log: 4, cord: 2 }, with: ['iron_tools'], needs: ['steam_engine'], w: 2, h: 2, on: 'below', multi: true, dig: true, fx: { gather: 1 }, opens: ['oil'] });
  inv('rock_drill', 'Rock drill', 'tool', 7, 'craft', { uses: { steel: 2, rubber: 1, gears: 1 }, with: ['iron_tools'], needs: ['steam_engine', 'mine'], dig: true, fx: { gather: 2 } });
})();

/* Everything about a thing by its id: raw material, built-in invention, or one Claude dreamed up in this world. */
(function () {
  /* What everybody can know stands in the books above and never changes once everything is loaded, so it is put together in one: a book for all of it. */
  var all = null, sorts = null, kinds = -1, day = -1;
  function put() { var k; all = new Map(); for (k in G.INV) all.set(k, G.INV[k]); for (k in G.RAW) all.set(k, G.RAW[k]); }
  G.item = function (id) { if (all === null) put(); var it = all.get(id); return it !== undefined ? it : (G.S && G.S.custom && G.S.custom[id]) || G.RAW[id] || G.INV[id] || (G.PART && G.PART[id]) || null; };
  /* The same by what a thing is good for: { food: [ids], wear: [ids] }, of all there is in this world. Going through the stores of a town for something to eat takes much longer than asking the stores for
     each thing that can be eaten. Whoever puts a new thing into G.S.custom says so with G.newKind(); and in case somebody forgets, it is counted again every morning. */
  G.sorts = function () {
    var S = G.S, d = Math.floor(S.tick / G.C.DAY), id, n; if (sorts !== null && sorts.S === S && sorts.custom === S.custom && day === d) return sorts;
    n = Object.keys(S.custom).length; day = d; if (sorts !== null && sorts.S === S && sorts.custom === S.custom && kinds === n) return sorts;
    kinds = n; sorts = { S: S, custom: S.custom, food: [], wear: [] }; if (all === null) put();
    function sort(it, id) { if (it.food) sorts.food.push(id); if (it.kind === 'wear') sorts.wear.push(id); }
    all.forEach(sort); for (id in S.custom) if (!all.has(id)) sort(S.custom[id], id); if (G.PART) for (id in G.PART) if (!all.has(id) && !S.custom[id]) sort(G.PART[id], id); sorts.eaten = new Set(sorts.food); return sorts;
  };
  G.newKind = function () { sorts = null; };
  G.on('loaded', function () { all = sorts = null; });
})();
G.nameOf = function (id, n) { var it = G.item(id); return !it ? id : n !== undefined && n !== 1 && it.many && typeof it.many === 'string' ? it.many : it.name; };
/* 'fish|meat' -> ['fish', 'meat'] */
G.either = (function () { var kept = new Map(); return function (key) { var l = kept.get(key); if (l === undefined) kept.set(key, l = key.split('|')); return l; }; })();          // always the same list for the same words: nobody may change it
