/* Garden of Two — what people thought of once there were animals in the house: halter, stable, hay barn, shears, churn, butter, bridle, saddle, wagon, horse collar (design/HERDS.md).
   In the same shape as js/13-more-items.js, and on the same clock of their own (js/50-things.js). What each of them does is in js/29-herds.js; nobody thinks of a bridle where there is no horse. */
(function () {
  function item(id, name, kind, era, want, made, spark, does, how, when) {
    G.INV[id] = Object.assign({ id: id, name: name, kind: kind, era: era, want: want, uses: {}, with: [], at: null, needs: [], makes: 1, fx: {}, spark: spark, does: does, how: how, when: when, more: true }, made);
  }
  item('churn', 'Churn', 'goods', 3, 'food', { uses: { clay: 3 }, with: ['stick'], at: 'kiln', needs: ['pot', 'pen'], fx: { store: 1 } },
    'I carried the milk home over the hill, and when I got there, there was something swimming in it. It was the best thing I have ever licked off a finger.',
    'Turns milk into butter, if somebody rocks it for long enough.', 'A clay pot in the shape of a barrel, with a loop at each end, was hung from a branch and rocked to and fro. Some of the oldest were found in houses under the ground near Beersheba.', 'about 6,000 years ago, in the south of Israel');
  item('butter', 'Butter', 'food', 3, 'food', { uses: { milk: 2 }, with: ['churn'], needs: ['churn'], makes: 2, food: 27, joy: 7, lasts: true },
    'If it wants to be solid, we should let it.',
    'Keeps much longer than milk, and makes yesterday\u2019s bread a good idea.', 'Milk was rocked until the fat came together, then washed and pressed. On a wall from Ubaid, men sit beside their cows and do just that. In Ireland it was laid down in the bog, and some of it is still there.', 'at least 4,500 years ago, in Mesopotamia');
  item('halter', 'Halter', 'goods', 3, 'craft', { uses: { cord: 2 }, with: ['bone_needle'], needs: ['pen'], fx: { travel: 1 } },
    'Whoever pulls at the neck gets an argument. It goes where its nose goes, so that is where the rope belongs.',
    'Animals can be led by it, and are calmer for it. Taming and teaching go faster.', 'One loop of cord went around the nose and one behind the ears, so that a pull turned the head and did not choke. With that, a child could lead an ox.', 'about 5,000 years ago');
  item('wagon', 'Wagon', 'goods', 4, 'carry', { uses: { wheel: 4, plank: 3, cord: 2 }, with: ['bronze_tools'], needs: ['cart', 'halter'], fx: { store: 1 } },
    'Two wheels fall over as soon as nobody is looking. Four of them would simply stand there, and two oxen could pull a whole house.',
    'With two animals in front of it, it moves more than ten people can carry, and traders take twice as much along.', 'A box on four wheels, with a pole between two oxen. Somebody scratched one into a pot at Bronocice, in Poland, and it may be the oldest picture of a wagon there is.', 'about 5,400 years ago, in Poland');
  item('bridle', 'Bridle', 'goods', 4, 'travel', { uses: { leather: 2, 'bone|bronze': 1 }, with: ['rock_knife'], needs: ['halter'], fx: { travel: 1 } },
    'We got as far as the river, and that was not my idea. Somebody has to be able to ask it to turn.',
    'A rider can say where to go. Fewer falls, and faster ways.', 'A bit of cord, bone or bronze lay in the gap between the teeth, and two reins went from it to the hands. In graves at Sintashta, east of the Urals, horses still lie with the pieces beside their jaws.', 'about 4,000 years ago, on the steppe');
  item('stable', 'Stable', 'place', 4, 'safe', { uses: { log: 8, reed: 4, stone: 3 }, with: ['stone_axe'], needs: ['pen'], w: 4, h: 3, multi: true, fx: { food: 1 } },
    'I lay awake and listened to the rain, and it was raining on them.',
    'Warm and dry in winter, no wolf gets in, and more of the young ones live.', 'A long room with a floor that slopes, a channel in it, and a stone with a hole for every rope. In the stables of Ramesses the Second, at Qantir in the Nile delta, there was room for more than four hundred horses.', 'about 3,250 years ago, in Egypt');
  item('shears', 'Shears', 'goods', 5, 'warmth', { uses: { 'iron|bronze': 1 }, with: ['stone'], at: 'forge', needs: ['yarn', 'pen'], fx: { warmth: 1 } },
    'All spring I have been pulling it out by the handful, and the sheep and I are both tired of it.',
    'One big shearing in early summer, and a third more wool.', 'Two blades were joined by a springy bow, so that one hand could close them and they opened again by themselves. Before that, wool was plucked when the sheep began to lose it.', 'about 3,000 years ago');
  item('hay_barn', 'Hay barn', 'place', 5, 'store', { uses: { log: 7, reed: 5, cord: 2 }, with: ['sickle'], needs: ['pen'], w: 3, h: 3, fx: { store: 1 } },
    'Half of what I cut in July was black by November. I am not going to explain that to a cow again.',
    'Hay stays dry until spring, and nothing of it is lost.', 'Grass was cut in summer, turned until it was dry, and laid up high under a roof. In the long houses north of the Alps, the cattle stood at one end, the people sat at the other, and the hay kept both of them warm.', 'about 2,700 years ago, in the north of Europe');
  item('saddle', 'Saddle', 'goods', 5, 'travel', { uses: { leather: 3, 'wool|fiber': 2 }, with: ['bone_needle'], needs: ['bridle'], fx: { joy: 1 } },
    'I have sat on the bones of that horse for three days, and it has sat on mine.',
    'Riding gets faster and longer, and hardly anybody falls off anymore.', 'Two leather cushions, stuffed with hair and grass, lay on both sides of the spine and were held by a strap under the belly. In the frozen graves of Pazyryk, in the Altai, they still have their colors.', 'about 2,400 years ago, in the Altai');
  item('horse_collar', 'Horse collar', 'goods', 5, 'food', { uses: { leather: 2, log: 1, 'wool|fiber': 2 }, with: ['saw'], needs: ['bridle', 'plow'], fx: { food: 1 } },
    'It is as strong as an ox, and as soon as it pulls, it cannot breathe. The strap is in the wrong place. The strap has always been in the wrong place.',
    'A horse can pull a plow or a wagon with all of its strength.', 'A padded ring rests on the shoulders and not on the throat. It is painted on the wall of a cave at Dunhuang, and five hundred years later horses were plowing all over Europe.', 'about 1,500 years ago, in China');

  G.HERDITEMS = ['churn', 'butter', 'halter', 'wagon', 'bridle', 'stable', 'shears', 'hay_barn', 'saddle', 'horse_collar'];          // measured in tests/herds-test.js
  /* js/50-things.js: how much a town could do with it, why just now, and what is said when the first one is there. */
  G.herdItems = function (X) {
    function n(t, k) { var i = 0; (G.beastsOf ? G.beastsOf(t) : []).forEach(function (b) { if (k.indexOf(b.k) >= 0) i++; }); return i; }
    function cold(t) { var c = G.climateOf ? G.climateOf(t) : { w: 0.5 }; return c.w > 0.2; }
    var wish = {
      churn: function (t) { return n(t, ['cow', 'goat', 'sheep']) > 1 ? 1.6 : 0.3; }, butter: function () { return 2.4; }, halter: function (t) { return n(t, ['cow', 'donkey', 'horse']) ? 2.4 : n(t, ['goat', 'sheep']) ? 1.3 : 0.2; },
      wagon: function (t) { return n(t, ['cow', 'donkey', 'horse']) > 1 ? 1.9 : 0; }, bridle: function (t) { return n(t, ['horse']) ? 2.8 : n(t, ['donkey']) ? 0.5 : 0; }, stable: function (t) { return (n(t, ['cow', 'horse', 'donkey']) > 1 ? 1.5 : 0.3) + (cold(t) ? 0.5 : 0); },
      shears: function (t) { return n(t, ['sheep']) > 1 ? 2 : 0; }, hay_barn: function (t) { return cold(t) && n(t, ['cow', 'sheep', 'goat', 'horse', 'donkey']) > 3 ? 1.6 + (t.herd && t.herd.lean ? 1 : 0) : 0; }, saddle: function (t) { return n(t, ['horse']) ? 2.2 : 0; }, horse_collar: function (t) { return n(t, ['horse']) ? 2.2 : 0; }
    };
    Object.keys(wish).forEach(function (k) { X.wish[k] = function (t) { var d = G.timeFor ? G.timeFor(G.INV[k]) : 1; return d > 0.35 ? wish[k](t) * d : 0; }; });          // everything in its time: js/28-history.js
    Object.assign(X.why, {
      churn: ['{n} carried a skin of milk all day, and it was not milk anymore in the evening.', 'The cream had been standing for three days, and {n} looked at it and thought of an arm that never gets tired.'], butter: ['{n} has been rocking the pot since noon, and it has begun to sound different.', 'Something yellow is stuck to the inside of the pot, and {n} has tried it.'],
      halter: ['{n} wanted to go left, the animal wanted to go right, and they went right.', '{n} has rope burns on both hands, and the goat has nothing at all.'], wagon: ['The cart tipped over twice today, and {n} picked up everything twice.', '{n} walked beside the ox for a whole day and thought that it did not seem to notice the cart.'],
      bridle: ['{n} got on in front of the house and got off in the river.', '{n} said stop. {n} said it several times.'], stable: ['It snowed on their backs last night, and {n} had looked out of the window.', '{n} counted them this morning, and there was one less.'],
      shears: ['{n} has wool in both hands, wool in the hair and wool in the soup.', 'The sheep have rubbed half of it off against the trees, and {n} has been picking it out of the bark.'], hay_barn: ['{n} pulled the wet hay apart, and it was warm inside, and black.', 'The stack got smaller all winter, and {n} went to look at it every evening.'],
      saddle: ['{n} rode for one day, and has been standing up for two.', '{n} slid off again today. It was slow, and everybody saw it coming.'], horse_collar: ['{n} watched the horse in front of the plow, and saw it gasp.', 'The ox takes all day for one field, and the horse beside it looks bored. {n} has been thinking.']
    });
    Object.assign(X.first, {
      churn: '{n} rocked the first churn until {his} arms gave out. Then somebody else sat down, and after that somebody else.', butter: '{n} made the first butter. There was not enough bread for it, so they baked again.', halter: '{n} tied the first halter. The goat stood still and thought about it.', wagon: '{n} drove the first wagon once around the houses. Everybody under the age of ten was sitting in it.',
      bridle: '{n} put on the first bridle, and the two of them went exactly where {n} wanted. Almost exactly.', stable: '{n} finished the first stable. It is warmer in there than in most of the houses, and people have noticed.', shears: '{n} sheared the first sheep in one piece. It looked at the others, and the others did not know who it was.',
      hay_barn: '{n} filled the first hay barn to the roof. It smells of July in there, and children are not allowed to jump into it.', saddle: '{n} sat in the first saddle, and forgot to get off for supper.', horse_collar: '{n} laid the first collar on a horse, and it walked away with the plow as if there were nothing behind it.'
    });
    var an = G.an; G.an = function (id) { return id === 'butter' ? 'butter' : id === 'shears' ? 'a pair of shears' : an(id); };
  };
})();
