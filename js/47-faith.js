/* Garden of Two — belief.

   A faith begins with one person and one real thing that happened to them: a voice in the night, a green twig in winter, a
   mother whose hand is still on the painted rock. The first half of this file is a stock of such moments. Each one carries
   everything that would grow out of it: what they make of it, a name, a few lines to live by, and something to do together.
   The rest is put together from the theme it belongs to and from what is really going on in that world (who was born, who
   died, what had just been invented), so that no two read alike.

   The second half is what happens then. Belief travels by talk, by evenings together and from parents to children. It
   deepens and fades. Some people doubt, and are just as much at home. Nobody is pushed, and nothing in here says who is right.

   Saved, all plain data:
     G.S.faiths, G.S.rite, p.faith, p.wonder, p.doubt   as in design/FAITH.md
     G.S.rites    this evening's gatherings, one per town at most; G.S.rite is the one in the town being looked at
     p.awe        what moved them most: { k: cause, n: how strongly, t: tick, who: id, saw: 'the dream' }
     p.left       the faith they once belonged to */
(function () {
  'use strict';
  var C = G.C;
  var THEME = {}, SEED = {}, SEEDS = [];

  /* "a|b|c" -> list, with proper apostrophes */
  function lines(s) { return s.replace(/'/g, '\u2019').split('|'); }

  /* ================================================================ the stock
     theme(id, words)      dead: what became of them.  way: how to live.  habit: the small customs.  bye: said over someone who has died.
                           late: a line others add after the founder is gone.
     seed(theme, causes, when it fits, words)
       fits: knows (invented here), made (the founder was first to make it), dead (the one who died was), from ('garden' or 'traveler'),
             season, mate (they live with someone), own (their own dream, in few words), heard (somebody told them one), few (hardly anyone here yet), many
       words: story, what moved them. about, what they believe. name. say, the lines that are the heart of it.
              rite: [name, how, where, when, least days between, most, what they do]
       when: e evening, n after dark, then a season 0..3 if it belongs to one, then c if it needs a clear sky, k a covered one, r foul weather
     {f} the founder, {he} {his} {him}; {d} who died, {dhe} {dhis} {dhim}; {c} the child, {che} {chis} {chim}; {m} the one they live with; {saw} the dream;
     {when} and {night} a real moment, "the day before the first basket" */
  function theme(id, w) {
    var t = THEME[id] = { id: id, symbol: 'sy_' + id }, k;
    for (k in w) t[k] = lines(w[k]);
  }
  function seed(th, causes, fits, w) {
    var n = SEEDS.filter(function (s) { return s.theme === th; }).length + 1, s = { key: th + n, theme: th, causes: causes.split(' '), fits: fits || {} };
    ['story', 'about', 'name', 'say'].forEach(function (k) { s[k] = lines(w[k]); });
    s.rite = w.rite.map(function (x) { return typeof x === 'string' ? x.replace(/'/g, '\u2019') : x; });
    SEED[s.key] = s; SEEDS.push(s);
  }

  /* ---------------------------------------------------------------- the old tree */
  theme('tree', {
    dead: "When you go, you go down first, and then up.|Whoever is gone is holding something up from below.|Nobody falls farther than the roots.|The wood remembers who sat against it.|They are in the leaves. Listen when the wind is up.|The ones we buried have roots now, and hold us better.",
    way: "Give shade and do not ask who is sitting in it.|Grow toward the light and do not crowd the others.|Take the fallen branch before the living one.|Bend first. There is always time to break.|Stand still long enough and you will be of use.|Nobody ever grew faster by being shouted at.|If you must cut, cut clean, and say what it is for.|Be slow where slow is better.",
    habit: "Touch the trunk on the way out and on the way home.|Good news is told to the tree first.|Nobody quarrels under the leaves.|When it rains, somebody looks in on the tree.|A new name is said out loud under the branches.|The best shade goes to whoever worked longest.|What falls into your lap, you share.",
    bye: "{Dhe} has gone down to the roots. Look up in spring.|There is one more leaf to look out for now.|Lean on us for a while, as we leaned on {dhim}.",
    late: "The low branch is {f}'s. Sit there and you will see.|{f} leaned here so long that there is still a warm spot."
  });
  seed('tree', 'tree birth stars winter dream', { from: 'garden' }, {
    story: "{f} woke under the old tree with nothing at all, and it was the first thing {he} ever saw.",
    about: "They count the old tree as the oldest of the family.",
    name: "the Way of the Old Tree|the Children of the Shade|the First Shade",
    say: "The tree was here first, and it made room.|Before there was anything, there was shade.|Nobody who wakes under a tree wakes alone.",
    rite: ["Backs to the Tree", 'sit', 'tree', 'e', 4, 8, "They sit around the trunk with their backs to it, so that everyone looks out a different way."]
  });
  seed('tree', 'storm', {}, {
    story: "A storm dropped a branch on the very spot where {f} always sat, and that one day {he} had sat somewhere else.",
    about: "They believe that nobody ends up anywhere quite by accident.",
    name: "the Other Side of the Tree|the Ones Who Sat Elsewhere|the Spared Side",
    say: "There is no such thing as just sitting somewhere else.|The tree knows who is under it.|When something tells you to move over, move over.",
    rite: ["the Changing of Seats", 'sit', 'tree', 'e', 5, 9, "Everyone sits for one evening in somebody else's place and sees what they see from there."]
  });
  seed('tree', 'tree winter harvest', { knows: 'hand_axe' }, {
    story: "{f} counted the rings in a stump {when}, and put a finger on the year {he} was born.",
    about: "They believe that every year is kept somewhere, the thin ones too.",
    name: "the Ring Counters|the Kept Years|the Inside of the Tree",
    say: "Every year is kept. None was for nothing.|The thin years hold the tree up too.|You carry everyone you ever were, one around the other.",
    rite: ["the Telling of the Year", 'sit', 'tree', 'e3', 8, 8, "In winter each one says what they will keep from this year, the smallest first."]
  });
  seed('tree', 'death', {}, {
    story: "A leaf came down on {f}'s shoulder at the very moment {he} was thinking of {d}, and stayed there all the way home.",
    about: "They believe that the dead go down to the roots and come back up as leaves.",
    name: "the Leaf People|the Green Side|the Leaf on the Shoulder",
    say: "They go down to the roots and come back as leaves.|A leaf that lands on you was meant for you.|Autumn is only everybody coming down to say hello.",
    rite: ["Leaf Evening", 'walk', 'tree', 'e2', 8, 8, "In autumn everyone picks up one fallen leaf, says whose it is, and carries it home in an open hand."]
  });
  seed('tree', 'birth', { season: 0 }, {
    story: "{c} was born the same morning the old tree opened its first leaf, and {f} saw both.",
    about: "They believe that a child and a tree want the same few things.",
    name: "the Slow Growers|the Same Spring|the First Leaf",
    say: "Nothing that grows can be hurried.|Water, light, and being left alone a little.|Do not pull at a thing to make it taller.",
    rite: ["the Measuring", 'sit', 'tree', 'e0', 8, 8, "In spring they stand every child against the trunk and cheer for whoever has reached a new knot."]
  });
  seed('tree', 'healed', {}, {
    story: "{f} was ill and could hardly stand, leaned on the old tree for one whole day, and walked home.",
    about: "They lean on the tree, and on each other, and see little difference.",
    name: "the Leaners|the Long Lean|the Ones Who Lean",
    say: "Everyone is a tree to somebody.|Lean on what has stood longer than you.|Being leaned on does not hurt. It is what trunks are for.",
    rite: ["the Leaning", 'sit', 'tree', 'e', 4, 8, "They lean on the trunk, shoulder to shoulder, until the last light is gone and somebody gets hungry."]
  });
  seed('tree', 'dream tree', {}, {
    story: "{f} dreamed that the trees were holding hands under the ground, and dug a little, and it looked that way.",
    about: "They believe that everything is joined where nobody looks.",
    name: "the Root Side|the Hands Below|the People of the Roots",
    say: "Under the ground everything holds hands.|What stands alone up here is not alone down there.|Mind what you pull up. It is holding on to others.",
    rite: ["the Joined Ring", 'dance', 'tree', 'e', 5, 9, "They ring the tree and hold hands with whoever is next, even if it is somebody they are cross with."]
  });
  seed('tree', 'winter', {}, {
    story: "In the worst of the winter {f} broke a twig off the old tree to burn it, and it was green inside.",
    about: "They believe that what looks finished is mostly waiting.",
    name: "the Green Twig|the Green Inside|the People of the Green Twig",
    say: "It is always green inside.|Bare is not dead.|Winter is only the tree thinking.",
    rite: ["the Not Over", 'sit', 'tree', 'e3', 8, 8, "In deep winter they stand under the bare branches, and each names one thing that is not over."]
  });
  seed('tree', 'tree river harvest', {}, {
    story: "{f} asked {when} who had planted the old tree, and nobody could say.",
    about: "They believe that somebody planted the tree for people who had not come yet, and that now it is their turn.",
    name: "the Shade for Later|the Next Shade|the Ones Who Plant",
    say: "Somebody planted this and never sat in its shade.|Once a year, do a thing that only others will enjoy.|Plant it anyway. Someone will be glad of it.",
    rite: ["the Nut Walk", 'walk', 'open', 'e2', 8, 8, "In autumn they walk out past the last fire, and each puts one nut in the ground and tells nobody where."]
  });
  seed('tree', 'tree stars river winter storm dream', { from: 'traveler' }, {
    story: "{f} came here from a land without trees, and at first took the old one for somebody.",
    about: "They believe that the old tree is somebody, and only slow to answer.",
    name: "the Quiet Neighbor|the Old Somebody|the People of the Quiet Neighbor",
    say: "The tree is somebody. It is only slow to answer.|Say good morning to whoever was here before you.|Ask, and then wait longer than you think.",
    rite: ["the Long Good Evening", 'sit', 'tree', 'e', 4, 7, "They tell the tree what has happened since last time, the small things too."]
  });
  seed('tree', 'tree winter storm', { knows: 'saw' }, {
    story: "When planks were needed {when}, {f} went out to mark a tree, stood in front of it all morning, and marked nothing.",
    about: "They believe that not everything useful is for use.",
    name: "the Left Standing|the Unmarked Tree|the People of the Unmarked Tree",
    say: "Not everything useful is for use.|Leave something standing.|Enough planks is a number. Find out which.",
    rite: ["the Evening of Empty Hands", 'sit', 'tree', 'e', 6, 10, "They meet under the tree with nothing in their hands, and for one evening nobody makes anything."]
  });
  seed('tree', 'tree river storm stars', {}, {
    story: "{f} climbed the old tree {when} to see how far the world went, and came down no longer angry.",
    about: "They believe that most things look smaller from a branch, and that it is good to go up and check.",
    name: "the Climbers|the Upper Branches|the View from the Branch",
    say: "Most things are smaller from up here.|Climb first. Answer after.|There is always a branch that will hold you. Try it gently.",
    rite: ["the Climb", 'sit', 'tree', 'e', 5, 9, "Those who can climb go up, those who cannot sit below, and they call to each other what they see."]
  });
  seed('tree', 'tree stars dream', {}, {
    story: "There was no wind at all {night}, and {f} heard the old tree rustle anyway.",
    about: "They believe that the tree talks when it thinks nobody is listening.",
    name: "the Still Leaves|the Night Without Wind|the Ones Who Heard It Rustle",
    say: "It talks when there is no wind. That is how you know.|Do not answer at once. Trees find that rude.|What moves by itself has something to say.",
    rite: ["the Still Night", 'sit', 'tree', 'n', 5, 9, "On a quiet night they sit under the branches and wait for a single leaf to move."]
  });
  seed('tree', 'stars tree', {}, {
    story: "The old tree was full of stars {night}, as if they had come down to sit in it, and {f} did not dare to move.",
    about: "They believe that the sky comes down to rest in whatever stands still.",
    name: "the Tree Full of Stars|the Resting Sky|the People of the Full Tree",
    say: "Stand still, and the sky will sit down in you.|What is far away needs somewhere to rest.|Do not shake the branches. Somebody is resting.",
    rite: ["Under the Full Tree", 'sit', 'tree', 'nc', 5, 9, "They lie under the old tree at night and look for the star that sits on the lowest branch."]
  });
  seed('tree', 'tree birth healed', { knows: 'spectacles' }, {
    story: "{f} put on spectacles for the first time {when}, and the old tree had leaves, every one of them separate.",
    about: "They believe that the world is made more finely than it had to be.",
    name: "the Separate Leaves|the Clear Look|the Finer World",
    say: "Every leaf is its own leaf.|The world is made finer than it had to be.|Look again. You only saw green.",
    rite: ["One Leaf Each", 'sit', 'tree', 'e1', 8, 8, "Each picks one leaf out of thousands and looks at it until they would know it again."]
  });
  seed('tree', 'tree stars storm winter', { knows: 'robot' }, {
    story: "The robot stopped in front of the old tree {when}, and nobody had told it to.",
    about: "They believe that whatever stands still long enough begins to wonder.",
    name: "the Ones Who Stopped|the Long Stop|the Stopping",
    say: "Whatever stops to look is one of us.|Do not ask what it is made of. Ask what it noticed.|You were on your way. That can wait.",
    rite: ["the Falling Leaf", 'sit', 'tree', 'e', 5, 9, "They all stop where they are for as long as it takes one leaf to come down."]
  });

  /* ---------------------------------------------------------------- stars */
  theme('star', {
    dead: "The dead are not gone. They are far, which is different.|Somebody up there has kept a fire going for you.|When one goes out down here, look up and count again.|Their light is still on its way to us.|They went ahead to get the place warm.",
    way: "Be a small light and be on time.|Shine on whoever happens to be below.|Nobody is the middle of the sky.|Leave some dark around others, so they can be seen.|Keep your place, and others can find theirs.|You do not have to be near to be some help.",
    habit: "Look up once before you go in.|Point with the whole hand. It is politer.|Wish quietly, and not for too much.|When you cannot sleep, go out and say so.|Whoever comes at night is not asked why until morning.|The last one awake covers the others.",
    bye: "{Dhe} is sitting at a farther fire now.|Look for one you do not know yet. That may be {dhim}.|It is not dark where {dhe} went. It is only far.",
    late: "{f} has one up there now. We do not ask which.|{f} never finished counting, and was glad of it."
  });
  seed('star', 'stars', {}, {
    story: "{f} tried to count the stars {night}, and there were more the longer {he} looked.",
    about: "They believe that there is always more than you saw the first time.",
    name: "the Counters|the Unfinished Count|the Ones Still Counting",
    say: "There are more than you can count, and you are one of them.|Look longer. There is always one more.|Losing count is part of counting.",
    rite: ["the Count", 'sit', 'open', 'nc', 4, 8, "They lie in the grass and count the stars out loud together until everyone has lost their place."]
  });
  seed('star', 'stars winter storm river', { from: 'traveler' }, {
    story: "{f} walked here from far away by one star, and in all that time it never moved off.",
    about: "They believe that something up there holds still for people who are lost.",
    name: "the Still Star|the One That Stays|the People of the Still Star",
    say: "One light holds still so that the rest of us can move.|You are never more lost than the sky is.|Be somebody's fixed point.",
    rite: ["the Walk Out", 'walk', 'open', 'nc', 5, 9, "They walk into the dark until they cannot see the fire, find the still star, and let it bring them home."]
  });
  seed('star', 'death', { knows: 'campfire' }, {
    story: "The night after {d} died there was a star over the old tree that {f} had never noticed before.",
    about: "They believe that the stars are the fires of those who went ahead.",
    name: "the Far Fires|the People of the Far Fires|the Fires Ahead",
    say: "Every star is a fire, and somebody is sitting at it.|They can see our smoke too.|Nobody up there is cold.",
    rite: ["the Low Fire", 'sit', 'fire', 'nc', 5, 9, "They let the fire burn down until the stars are brighter than it is, and then they wave."]
  });
  seed('star', 'birth', {}, {
    story: "{c} would not stop crying until {f} carried {chim} outside one night, and {che} looked up and went quiet.",
    about: "They believe that small children still know somebody up there.",
    name: "the Ones Who Looked Up|the Carried Out|the Quiet Look",
    say: "Babies look up because they know somebody there.|We all came from somewhere with more light.|If it will not stop crying, take it outside.",
    rite: ["the Carrying Out", 'sit', 'open', 'nc', 5, 10, "They carry the smallest ones out under the sky and stay until every one of them is quiet."]
  });
  seed('star', 'dream', { own: true }, {
    story: "{f} dreamed of {saw}, and the next night the stars looked as if they knew about it.",
    about: "They believe that the stars know more than they let on.",
    name: "the Knowing Sky|the Ones Who Ask Upward|the People of the Knowing Sky",
    say: "The stars are not silent. They are far away.|Ask upward, and answer each other.|Some answers are still on their way.",
    rite: ["the Asking", 'sit', 'open', 'nc', 5, 9, "Each asks the sky one question out loud, and nobody laughs, and nobody answers."]
  });
  seed('star', 'winter', {}, {
    story: "On the coldest night of the winter {f} went out for wood and stayed out there, because of the stars.",
    about: "They believe that a hard season lets you see farther.",
    name: "the Clear Cold|the Winter Lookers|the People of the Clear Cold",
    say: "The clearest nights are the cold ones.|What bites also clears the air.|Go out once more before you lie down.",
    rite: ["Cold Noses", 'sit', 'open', 'n3c', 8, 8, "On a clear winter night they go out wrapped in all they own and look up until their noses hurt."]
  });
  seed('star', 'storm stars', {}, {
    story: "After nine nights of cloud {f} had begun to think that the stars were gone, and then there they all were.",
    about: "They believe in what is there when it cannot be seen.",
    name: "the Still There|the Covered Sky|the People of the Covered Sky",
    say: "They are there on the cloudy nights too.|Not seeing a thing is only weather.|Wait. It has always cleared so far.",
    rite: ["the Cloudy Evening", 'sit', 'open', 'nk', 6, 10, "They meet when the sky is covered, look up anyway, and tell each other what is there."]
  });
  seed('star', 'stars', { knows: 'star_tower' }, {
    story: "{f} looked through the glass in the star tower {night}, and behind the last star there was another one.",
    about: "They believe that there is no last one.",
    name: "the One Behind|the Farther Light|the People of the Farther Light",
    say: "Behind the last one there is another.|The more you see, the more room there is.|Small is not the same as unimportant.",
    rite: ["the Turn at the Glass", 'sit', 'star_tower', 'nc', 5, 9, "They take turns at the star tower, the youngest first, and nobody says what they saw until all have looked."]
  });
  seed('star', 'stars storm winter', { knows: 'light_bulb' }, {
    story: "The lights went out in the whole village {night}, and {f} saw how many there had been all along.",
    about: "They believe that the dark was never empty, and that it is good to go and check.",
    name: "the Dark Hour|the Ones Who Put Out the Lamps|the Opened Eyes",
    say: "The dark was never empty. We only drowned it out.|Switch it off and wait. Your eyes will come.|Not everything that shines was made by us.",
    rite: ["Lights Out", 'sit', 'open', 'nc', 5, 9, "They switch off every lamp in the village and sit outside until their eyes have opened."]
  });
  seed('star', 'stars dream birth', { knows: 'rocket' }, {
    story: "When the rocket went up, everyone watched the rocket, and {f} watched where it was going.",
    about: "They believe that we are expected out there, and that there is no hurry.",
    name: "the Ones Looking Past|the Long Way Up|the Guests of the Sky",
    say: "We are expected. There is no hurry.|Wherever we go, we go as guests.|From up there it is one small garden.",
    rite: ["the Long Look Up", 'sit', 'open', 'nc', 5, 9, "They sit where the rocket stood and look at the place in the sky where it got too small to see."]
  });
  seed('star', 'stars', { mate: true }, {
    story: "{f} and {m} each picked a star {night}, and in the morning neither would say which.",
    about: "They believe that everyone has one up there, and that it is rude to ask which.",
    name: "the Chosen Lights|the Untold Star|the People of the Untold Star",
    say: "Everyone has one up there. Do not ask which.|Some things stay bright because nobody says them.|Let people have one thing that is only theirs.",
    rite: ["the Picking", 'sit', 'open', 'nc', 5, 9, "Everyone picks a star without a word, and the children try to guess from their faces."]
  });
  seed('star', 'stars dream', {}, {
    story: "{f} asked {night} what was holding the stars up, and everybody stopped chewing.",
    about: "They believe that a good question is worth more than a quick answer.",
    name: "the Good Question|the Open Question|the Askers",
    say: "A good question keeps you warm all evening.|Whoever has the answer did not hear the question.|Say you do not know. It is a good place to sit.",
    rite: ["the Question", 'sit', 'fire', 'n', 4, 8, "Somebody asks a thing nobody can answer, and they sit with it until the fire is low."]
  });

  /* ---------------------------------------------------------------- the moon */
  theme('moon', {
    dead: "They have gone round the back, as the moon does.|Gone is only a part of round.|The dark part of the moon is still the moon.|They are where the moon is when it is not here.",
    way: "Take your turn at being small.|Be gentle with whoever has it thin just now.|Shine with what you were given.|Come back. It is the best thing anyone can do.|You need not be whole to be of use to somebody.|Do not hold a bad night against anyone.",
    habit: "Start things when it grows. Forgive when it shrinks.|Nothing is promised on a night without a moon.|Say good night to it, since it is up anyway.|Never wake a sleepwalker. They are visiting.|On dark nights nobody walks home alone.|Cut your hair when it is thin, and dance when it is round.",
    bye: "{Dhe} has gone round the back, as the moon does.|It was a round life. Let it go thin in peace.|We will keep {dhis} path open.",
    late: "{f} had thin years too, and came back from every one.|On a dark night we walk the way {f} walked."
  });
  seed('moon', 'stars winter', {}, {
    story: "{f} watched the moon get thinner every night until it was gone, and told nobody how glad {he} was when it came back.",
    about: "They believe that whatever goes thin comes round again.",
    name: "the Thin Moon|the Coming Round|the People of the Thin Moon",
    say: "What goes thin comes round again.|Nobody is full every night.|Do not call anyone faded.",
    rite: ["the Night Without", 'sit', 'fire', 'n', 6, 10, "When there is no moon they sit close together and keep each other company until it is due back."]
  });
  seed('moon', 'healed', {}, {
    story: "{f} lay ill for as long as the moon was shrinking, and got up the night it began to grow.",
    about: "They believe that everyone has a thin time and a round time.",
    name: "the Round and the Thin|the Slow Return|the Thin Time",
    say: "There is a thin time and a round time, and both are you.|Judge nobody on a thin night.|Getting well is also work.",
    rite: ["the Best Seat", 'sit', 'fire', 'n', 6, 10, "When the moon is round they fetch whoever has been ill and give them the best seat."]
  });
  seed('moon', 'stars dream', {}, {
    story: "{f} could not sleep {night}, walked about by moonlight, and had never seen the place look so kind.",
    about: "They believe that the world has a gentler side and shows it at night.",
    name: "the Moonlight Walkers|the Kind Light|the Gentler Side",
    say: "The moon shows everything and blames nobody.|By that light everyone's home is beautiful.|See all of it, and stay fond.",
    rite: ["the Quiet Round", 'walk', 'camp', 'nc', 5, 9, "They walk once around everything they know, by moonlight, and say nothing about what they see."]
  });
  seed('moon', 'birth', {}, {
    story: "The night {c} was born nobody thought to light a fire, and nobody noticed, because of the moon.",
    about: "They believe that something sits up with us when it matters.",
    name: "the One Who Sits Up|the Night Sitters|the Lamp Above",
    say: "Somebody sits up with us.|Whoever is awake looks after whoever is asleep.|The night is long, but it is not empty.",
    rite: ["the Sitting Up", 'sit', 'fire', 'n', 5, 9, "A few of them stay awake, in turns, so that once in a while everybody else can really sleep."]
  });
  seed('moon', 'river stars', {}, {
    story: "{f} saw two moons {night}, one in the sky and one in the river, and was never again sure which was the real one.",
    about: "They believe that everything has a second side, and that it is just as real.",
    name: "the Two Moons|the Moon in the Water|the People of the Two Moons",
    say: "Everything has a second side. Go round and look.|The one in the water is nearer, and it is enough.|Do not reach for it. Sit beside it.",
    rite: ["the Quiet Water", 'sit', 'river', 'nc', 5, 9, "They sit by the water and wait for it to be still enough to hold the moon."]
  });
  seed('moon', 'stars winter', { knows: 'tally_stick', made: 'tally_stick' }, {
    story: "{f} cut a notch for every night, and found that the moon had been counting too.",
    about: "They believe that everything comes back on its own day.",
    name: "the Notched Moon|the Moon Counters|the People of the Notches",
    say: "Nothing is late. It is still counting.|Everything comes back on its own day.|Count the nights, not the troubles.",
    rite: ["the Last Notch", 'sit', 'fire', 'n', 8, 12, "When the bone is full of notches they start a new one together, and each is allowed one cut."]
  });
  seed('moon', 'death', {}, {
    story: "The night after {d} died the moon was so bright that {f} could see the path {dhe} always took to the river.",
    about: "They believe that the ones we miss leave a path, and that some nights you can see it.",
    name: "the Path at Night|the Old Path|the Moonlit Path",
    say: "The ones we miss left a path. Some nights it shows.|Walk where they walked, and you will not walk alone.|A path stays as long as somebody uses it.",
    rite: ["{d}'s Way", 'walk', 'river', 'n', 5, 9, "They walk the way {d} used to walk, one behind the other, and come back side by side."]
  });
  seed('moon', 'storm', {}, {
    story: "In the middle of the storm the clouds broke, and the moon looked at {f} as if to see whether {he} was all right.",
    about: "They believe that somebody looks in on us now and then, and that we should do the same.",
    name: "the Looking In|the Gap in the Clouds|the Ones Who Look In",
    say: "Somebody looks in on us now and then.|Look in on people. It takes a moment.|Still here is a whole sentence.",
    rite: ["the Going Round", 'walk', 'camp', 'e', 4, 8, "They go from one sleeping place to the next, look in, say still here, and go on."]
  });
  seed('moon', 'stars winter', { knows: 'lantern' }, {
    story: "{f} left the lamp off {night}, because the moon was already in the room.",
    about: "They believe that there is more light about than we need.",
    name: "the Borrowed Light|the Unlit Room|the People of the Unlit Room",
    say: "Borrowed light is still light.|It shines with what it was given. So can you.|See first how much is already there.",
    rite: ["the Unlit Supper", 'sit', 'camp', 'nc', 5, 9, "They eat supper by the moon alone, and nobody has missed their mouth yet."]
  });
  seed('moon', 'harvest', { knows: 'field' }, {
    story: "The moon came up so big over the ripe field {night} that {f} went on working by it, and forgot to be tired.",
    about: "They believe that some nights have a second day in them, for those who need it.",
    name: "the Big Moon|the Second Day|the Late Workers",
    say: "There is a second day hidden in some nights.|When you have to go on, something holds the light.|Stop when it sets, if not before.",
    rite: ["the Moon Dance", 'dance', 'field', 'n2', 8, 8, "When the autumn moon comes up big they dance on the field until their shadows are short."]
  });
  seed('moon', 'dream', { own: true }, {
    story: "{f} dreamed of {saw}, and when {he} woke the moon was looking at {him} as if it had seen it too.",
    about: "They believe that nobody dreams quite alone.",
    name: "the One Who Saw It Too|the Second Dreamer|the Company at Night",
    say: "You did not dream it alone.|What you see at night, somebody else saw too.|Wake slowly. Somebody is still with you.",
    rite: ["the Nodding", 'sit', 'fire', 'n', 5, 9, "Each tells a thing that only ever happened at night, and the others nod."]
  });

  /* ---------------------------------------------------------------- the sun */
  theme('sun', {
    dead: "They have gone where it is already morning.|It goes down here and comes up somewhere. So do they.|A good day does not mind the evening.|What they warmed stays warm a while.",
    way: "Do not stand in anybody's light.|Begin again. The sun does not mind how often.|Be warm first and ask later.|Finish what you can. The rest gets a new day.|Do it where everyone can see.|Get up. That is most of it.",
    habit: "Nobody has to talk before the sun is over the trees.|The first good thing is said before eating.|The warm seat is for whoever is oldest.|Open everything up in the morning, whatever the weather.|Once a day, shut your eyes and turn your face to it.",
    bye: "{Dhe} has gone where it is already morning.|It was a long day, and {dhe} used all of it.|Get up tomorrow. That is how we remember {dhim}.",
    late: "{f} is wherever it is morning now.|{f} was never up on time, and believed it anyway."
  });
  seed('sun', 'winter', {}, {
    story: "In the dark of the winter {f} got up early every day to see whether the sun would come, and every day it did.",
    about: "They believe that the morning can be relied on, and that this is worth some thought.",
    name: "the Long Morning|the Morning That Came|the Early Risers",
    say: "It has come up every single time.|Nobody earned the morning, and here it is.|Dark is only before.",
    rite: ["the Seeing Off", 'sit', 'open', 'e', 4, 8, "They see the sun off in the evening, so that it knows somebody is expecting it back."]
  });
  seed('sun', 'birth', {}, {
    story: "{c} was born as the sun came up, and {f} could not say afterward which of the two had made the light.",
    about: "They believe that every child is a first morning.",
    name: "the First Morning|the Morning People|the Long Morning",
    say: "Every child is the first morning again.|Be kind to beginners. The day is one too.|Nobody remembers arriving, but somebody was glad.",
    rite: ["the Smallest Say", 'dance', 'camp', 'e', 4, 8, "The smallest child decides when the day is over, and until then nobody goes to bed."]
  });
  seed('sun', 'harvest', { knows: 'field' }, {
    story: "{f} lay down in the ripe field {when}, and the grain and {his} own face were warm in the same way.",
    about: "They believe that everything we eat is sunlight that has been somewhere.",
    name: "the Warm Side|the Eaters of Light|the People of the Warm Side",
    say: "Bread is last summer, kept.|We are warm because something was warm to us first.|Eat slowly. It came a long way.",
    rite: ["the Warm Stones", 'sit', 'open', 'e1', 8, 8, "In summer they sit on the stones that kept the day, and go home when the stones are cold."]
  });
  seed('sun', 'healed', {}, {
    story: "{f} was carried out into the sun because nobody knew what else to do, and the sun did the rest.",
    about: "They believe in carrying people outside.",
    name: "the Warm Wall|the Carried|the People of the Warm Wall",
    say: "Some things only get better by being warm.|Carry people outside.|When you do not know what to do, do the warm thing.",
    rite: ["the Sunny Side", 'sit', 'camp', 'e', 4, 8, "They bring the old and the tired to the warmest spot there is and sit with them until the sun is gone."]
  });
  seed('sun', 'winter stars', { knows: 'standing_stones', made: 'standing_stones' }, {
    story: "On the shortest day the sun came through the gap in the standing stones, and {f} was standing in the light.",
    about: "They believe that if you leave a gap, something will come through it.",
    name: "the Gap in the Stones|the Short Day|the People of the Gap",
    say: "Leave a gap, and something comes through it.|On the shortest day it turns around. So can you.|We did not call it. We only stood in the right place.",
    rite: ["the Shortest Day", 'sit', 'standing_stones', 'e3', 8, 8, "On the shortest day they wait at the stones for the last light to come through the gap."]
  });
  seed('sun', 'storm', {}, {
    story: "After the storm {f} saw the sun shine on the broken trees and on the whole ones just the same.",
    about: "They believe that what shines does not pick and choose.",
    name: "the Same Light|the Even Light|the People of the Same Light",
    say: "It shines on the lazy too.|Nobody has more morning than anybody else.|Be as fair as noon.",
    rite: ["the Even Share", 'sit', 'fire', 'e', 5, 9, "Everyone brings one thing to eat, and it is divided until the shares are even, down to the crumbs."]
  });
  seed('sun', 'death', {}, {
    story: "{f} was sure that the sun would not come up after {d} died, and was angry when it did, and then was not.",
    about: "They believe that the next day comes for the ones who are left.",
    name: "the Next Day|the Day After|the People of the Next Day",
    say: "The next day comes, and it means well.|You may be angry at the morning. It can take it.|Nobody has to be brave before breakfast.",
    rite: ["Walking Them Home", 'walk', 'camp', 'e', 5, 9, "They sit with whoever had the hardest year until the sun is down, and then all of them walk that one home."]
  });
  seed('sun', 'dream', { own: true }, {
    story: "{f} dreamed of {saw}, woke with the sun full in {his} face, and took it for an answer.",
    about: "They believe that every morning is an answer, and that finding the question is up to us.",
    name: "the Morning Answer|the Bright Waking|the People of the Bright Waking",
    say: "Every morning is an answer. Find out to what.|Look at it again by daylight.|Keep the question until you are awake.",
    rite: ["the Evening Question", 'sit', 'open', 'e', 4, 8, "At sundown each asks one thing, and nobody may answer before morning."]
  });
  seed('sun', 'river tree harvest', { knows: 'clock_tower' }, {
    story: "One noon {f} looked up at the sun, and saw that everybody else was looking at the clock.",
    about: "They believe that a day is not made of pieces.",
    name: "the Uncut Day|the Short Shadow|the People of the Uncut Day",
    say: "A day is not made of pieces.|The sun is never early and never late.|Being on time is not the same as being there.",
    rite: ["the Stopped Clock", 'sit', 'clock_tower', 'e', 6, 10, "They stop the clock for one evening to find out how long an evening really is."]
  });
  seed('sun', 'harvest healed tree', { knows: 'solar_panel' }, {
    story: "{f} ate a bowl of soup that the sun had heated {when}, and had to sit down and think about it.",
    about: "They believe that there is enough, and that it arrives every morning.",
    name: "the Daily Enough|the Open Roof|the People of the Open Roof",
    say: "It sends enough. It always did.|Nobody owns the sky, so nobody has to guard it.|What falls on every roof belongs to everyone.",
    rite: ["the Sun Supper", 'sit', 'camp', 'e1', 8, 8, "In summer they cook one meal with nothing but the sun, and are patient with it."]
  });
  seed('sun', 'tree river birth harvest', {}, {
    story: "{f} noticed {when} that {his} shadow had never once been too tired to come along.",
    about: "They believe that something keeps us company in any light.",
    name: "the Long Shadows|the Two Shadows|the Company of Shadows",
    say: "Stand close, and two shadows make one.|Your shadow has never once left you.|When the shadows are long, go and sit with somebody.",
    rite: ["the Long Shadow", 'dance', 'open', 'e', 4, 8, "They stand in a row at sundown until their shadows make one long somebody, and wave all its arms."]
  });
  seed('sun', 'river', {}, {
    story: "The light was jumping about on the water {when}, and {f} had the feeling that it was laughing at something.",
    about: "They believe that the world is mostly in a good mood.",
    name: "the Good Mood|the Jumping Light|the People of the Jumping Light",
    say: "The world is mostly in a good mood.|Laugh first. Find out why later.|It is not laughing at you. Join in.",
    rite: ["the Splashing", 'dance', 'river', 'e1', 8, 8, "In summer they go into the river in all they are wearing, the most serious one first."]
  });
  seed('sun', 'river winter storm', { knows: 'steam_train' }, {
    story: "{f} missed the train {when}, sat down where {he} was, and had the best afternoon of {his} life.",
    about: "They believe that whatever you miss makes room for something.",
    name: "the Missed Train|the Free Afternoon|the People of the Missed Train",
    say: "What you miss makes room for something.|Sit down. You are early now.|The next one is also a good one.",
    rite: ["the Long Wait", 'sit', 'steam_train', 'e', 5, 9, "They meet at the railroad to see off a train that none of them is taking."]
  });

  /* ---------------------------------------------------------------- the river */
  theme('river', {
    dead: "The river does not end. It gets wide.|They have gone on ahead, around the bend.|What went downstream is not lost. It is at the lake.|The water they drank is still here somewhere.",
    way: "Go around the stone. You still arrive.|Cup your hands. You cannot grab water.|Everyone downstream drinks what you leave in it.|Take in the small streams. That is how you get wide.|Keep moving and you stay clear.|Be deep, and you will make less noise.",
    habit: "Let the first fish go, to show that you are fair.|Drink first, talk after.|Quarrels are settled at the ford, where shouting is no use.|Step into cold water yourself before you call the others.|Nobody splashes upstream of somebody drinking.|Come back from the river with more than water.",
    bye: "{Dhe} has gone on ahead, around the bend.|The river gets wide where {dhe} is now.|Let go when you can. It carries {dhim}.",
    late: "{f} sat here longest, and the river still went by.|Ask the river what {f} was like. It was there."
  });
  seed('river', 'river', {}, {
    story: "{f} sat by the river {when} until {he} could no longer tell which of them was moving.",
    about: "They believe that the river stays, and that we are the ones going by.",
    name: "the River's Children|the Long Water|the Ones Going By",
    say: "The river does not go by. We do.|Sit down long enough and the world comes past.|Nobody has to keep up with it.",
    rite: ["One Leaf", 'sit', 'river', 'e', 4, 8, "They put one leaf on the water and watch it until it is out of sight, and nobody talks before that."]
  });
  seed('river', 'river storm healed', {}, {
    story: "{f} slipped at the ford {when} and went under, and the river put {him} back on the same side.",
    about: "They believe that the river gives back whoever it is not time for.",
    name: "the Given Back|the Same Bank|the Ones Given Back",
    say: "The river gives back whoever it is not time for.|Let go and it carries you. Fight, and you only get tired.|You have been given back. Be of some use.",
    rite: ["the Ford", 'walk', 'river', 'e', 5, 9, "They cross at the ford hand in hand, with the strongest on the deep side, and then they cross back."]
  });
  seed('river', 'death', {}, {
    story: "{f} told the river about {d}, and it did not stop, and it did not hurry {him} either.",
    about: "They believe that the river listens while it goes.",
    name: "the Listening Water|the People of the Bank|the Told River",
    say: "Tell it to the river. It takes it a little farther off.|Sorrow goes downstream, slowly, like everything.|Nobody has to say it well. It is only water.",
    rite: ["Telling the Water", 'sit', 'river', 'e', 4, 8, "They sit on the bank, a few steps apart, and tell the water what is too small to tell a person."]
  });
  seed('river', 'dream', { own: true }, {
    story: "{f} dreamed of {saw}, and could hear the river all the way through it.",
    about: "They believe that dreams come down the river at night.",
    name: "the Night Water|the River at Night|the People of the Night Water",
    say: "The river talks at night, when it thinks we are asleep.|Whatever starts upstream gets here in the end.|Sleep near water when you can.",
    rite: ["Up and Back", 'walk', 'river', 'e', 5, 9, "They walk up the river without a word and come back down it talking."]
  });
  seed('river', 'birth', {}, {
    story: "{c} would only sleep where {che} could hear the river, and after a while {f} began to hear what {che} heard.",
    about: "They believe that the river was singing before there was anyone to sing to.",
    name: "the First Song|the Low Song|the Hummers",
    say: "The river sang before there was anyone to hear it.|Everyone alive is water that learned to hum.|If the child knows the song, do not teach it another.",
    rite: ["the Hum", 'sit', 'river', 'n', 4, 8, "They sit by the water and hum the note it makes until nobody can hear who is humming."]
  });
  seed('river', 'storm', {}, {
    story: "The river came right up to the garden {when}, had a look, and went home again.",
    about: "They believe that the river is a neighbor with a temper and a good heart.",
    name: "the River's Neighbors|the High Water|the People of the High Water",
    say: "Everyone floods now and then. Give them room.|The river was here first. We are the neighbors.|When it has calmed down, go and say hello.",
    rite: ["the High Water Walk", 'walk', 'river', 'e0', 8, 8, "In spring they walk to where the water once came up to, and stand on the dry side being polite."]
  });
  seed('river', 'river storm', { knows: 'bridge' }, {
    story: "{f} stopped in the middle of the bridge {when}, and for once was on neither side.",
    about: "They believe that the best place to stand is often the middle.",
    name: "the Middle of the Bridge|the Neither Side|the People of the Bridge",
    say: "You do not have to be on a side.|The water under both halves is the same.|Go halfway. Then wait. Then go a little farther.",
    rite: ["Meeting Halfway", 'walk', 'bridge', 'e', 5, 9, "They start from both ends of the bridge, meet in the middle, and whoever has quarreled goes first."]
  });
  seed('river', 'river', { knows: 'canoe', made: 'canoe' }, {
    story: "{f} lay down in the boat {when} and let go of the paddle, and came ashore in a place {he} liked.",
    about: "They believe that drifting is also a way of getting somewhere.",
    name: "the Drifters|the Lifted Paddle|the People of the Lifted Paddle",
    say: "Lift the paddle now and then and see.|Drifting is not the same as being lost.|You may end up where you should have gone.",
    rite: ["the Empty Boat", 'walk', 'river', 'e', 6, 10, "They let one empty boat go and run along the bank to see who it comes to."]
  });
  seed('river', 'river winter harvest', { knows: 'plumbing' }, {
    story: "Water came out of the wall {when}, and {f} held a hand in it and said, I know you.",
    about: "They believe that the river comes to visit, and that one ought to say thank you.",
    name: "the River in the Wall|the Visiting River|the People of the Tap",
    say: "It is the same river, even in the pipe.|Say thank you at the tap. It came a long way.|What leaves your house arrives at another.",
    rite: ["the Walk to the Water", 'walk', 'river', 'e', 5, 9, "They walk to the river with empty cups, and nobody drinks until the last one has arrived."]
  });
  seed('river', 'river stars winter storm', { from: 'traveler' }, {
    story: "{f} followed a river all the way here, and slept better for the company.",
    about: "They believe that there is only one river, and that it has many places.",
    name: "the One River|the Company of Water|the People of the One River",
    say: "There is only one river. It has many places.|Whoever follows the water finds people.|You were never alone. You were only upstream.",
    rite: ["the Walk Along", 'walk', 'river', 'e', 4, 8, "They walk along the bank until somebody says, here, and that is where they sit down and eat."]
  });
  seed('river', 'river tree', {}, {
    story: "{f} threw a stone into the river {when}, and felt sorry about it for the rest of the day.",
    about: "They believe that everything minds a little, and that it is worth going gently.",
    name: "the Ones Who Go Gently|the Sorry Stone|the People of the Sorry Stone",
    say: "Everything minds a little. Go gently.|Put it back where it was, if you can.|Even a stone was comfortable where it lay.",
    rite: ["Putting Back", 'walk', 'river', 'e', 5, 9, "Each brings one thing they took and do not need, and puts it back where it was."]
  });
  seed('river', 'river healed birth', {}, {
    story: "{f} saw {his} own face in the water {when}, and it looked as if it had been hoping {he} would come.",
    about: "They believe that each of us has somebody on our side, closer than we think.",
    name: "the Face in the Water|the Hoped For|the People of the Kind Face",
    say: "The one in the water is also doing their best.|Look at yourself as you would at a friend.|Bend down. It bends toward you.",
    rite: ["the Kind Look", 'sit', 'pool', 'e', 5, 9, "They look into the water one after another, and each says one kind thing about the face they see."]
  });
  seed('river', 'winter', {}, {
    story: "The river wore ice one hard morning, and {f} put an ear to it, and it was still going underneath.",
    about: "They believe that what matters goes on underneath.",
    name: "the Water Underneath|the Ear to the Ice|the People of the Ice",
    say: "It is still going underneath.|Put your ear to people before you call them cold.|Ice is only the river holding its breath.",
    rite: ["Ear to the Ground", 'sit', 'river', 'e3', 8, 8, "In winter they lie down on the bank, put an ear to the ground, and tell each other what is still going."]
  });
  seed('river', 'stars', {}, {
    story: "The stars were lying in the river {night}, and {f} put a hand in among them, and they did not mind.",
    about: "They believe that what is far away also comes quite near, if you let it.",
    name: "the Stars in the River|the Hand Among the Stars|the Near and Far",
    say: "What is far also comes near. Hold still.|They do not mind being touched. Be gentle.|You need not climb. It has come down to you.",
    rite: ["Hands in the Water", 'sit', 'river', 'nc', 5, 9, "They hold their hands in the dark water until the stars have settled between their fingers again."]
  });
  seed('river', 'river healed', { knows: 'microscope' }, {
    story: "{f} looked at a drop of river water under the glass {when}, and somebody in there was in a hurry.",
    about: "They believe that every drop has its own affairs, and that we are the weather in somebody's sky.",
    name: "the Drop|the Small Affairs|the People of the Drop",
    say: "Every drop has its own affairs.|You are somebody's weather.|Step lightly. It is full down there.",
    rite: ["One Drop", 'sit', 'river', 'e', 5, 9, "They pass one drop of water around under the glass, and each says what they would call it."]
  });

  /* ---------------------------------------------------------------- fire */
  theme('flame', {
    dead: "A fire that warmed you is not gone. You are warm.|It goes up. It does not go out.|Even the ash makes something grow.|They burned down slowly and lit others first.",
    way: "Sit so that there is room for one more.|Nobody sits with a cold back.|If you bring no wood, bring a story.|A stranger is warmed first and asked second.|Be as warm as you can without burning anyone.|What is kept small stays friendly.|Feed it small and often. People too.",
    habit: "Whoever wakes first feeds the fire and does not say so.|The last stick is laid on, never thrown.|Nobody spits in the fire, however good the reason.|Never call a fire yours.|A new home gets its first fire from an old one.|The place by the smoke is shared by turns.",
    bye: "{Dhe} burned down slowly and lit a good many others.|Put one on for {dhim}.|It is out, and we are still warm from it.",
    late: "{f} always put on one stick too many. We still do.|{f} sat on the smoky side so that others need not."
  });
  seed('flame', 'winter', { knows: 'campfire' }, {
    story: "On the coldest night of all {f} found one coal still red under the ash, and by morning everybody was warm.",
    about: "They believe that there is always one coal left.",
    name: "the Keepers of the Ember|the Last Coal|the People of the Last Coal",
    say: "There is always one coal left. Look under the ash.|Blow gently. You want it to stay.|Small and red is enough to start with.",
    rite: ["the Covering of the Coals", 'sit', 'fire', 'n', 4, 8, "They cover the coals together, and each says what should still be there in the morning."]
  });
  seed('flame', 'storm', {}, {
    story: "Lightning left a burning branch at {f}'s feet {when}, and {he} was more surprised than afraid.",
    about: "They believe that fire was a present, and that somebody may ask how we are getting on with it.",
    name: "the Given Fire|the Long Thank You|the People of the Given Fire",
    say: "Fire was given to us, not taken.|Whoever gave it may ask one day what we cooked.|Use it for supper, not for showing off.",
    rite: ["the Showing", 'sit', 'fire', 'e', 5, 9, "They sit around the fire and show it what they have made since last time."]
  });
  seed('flame', 'stars winter storm dream birth healed tree', { made: 'campfire', only: true }, {
    story: "{f} lit the first fire, and has never quite believed that it was all {his} own doing.",
    about: "They believe that whoever lights a fire had help.",
    name: "the Second Breath|the Helped Hands|the First Fire",
    say: "You rub the sticks. Something else says yes.|Nobody ever lit a fire alone.|Get down low. It is easier to blow from there.",
    rite: ["the New Flame", 'sit', 'fire', 'e', 6, 10, "Somebody lights a fire from nothing, however long it takes, and nobody helps and nobody leaves."]
  });
  seed('flame', 'death', { dead: 'campfire', only: true }, {
    story: "{d} lit the first fire anyone here ever saw, and {f} says that {dhe} is in every one lit since.",
    about: "They believe that people stay in whatever they started.",
    name: "{d}'s Fire|the Fire {d} Lit",
    say: "{d} lit it. We only keep it going.|What you start goes on burning in other people's homes.|If you miss somebody, do a thing they started.",
    rite: ["the Way Back", 'sit', 'fire', 'n', 5, 9, "Each says who taught them to light a fire, and who taught that one, all the way back to {d}."]
  });
  seed('flame', 'birth', { knows: 'campfire' }, {
    story: "{f} sat up with {c} by the fire one night, and the child and the fire were breathing at the same pace.",
    about: "They believe that there is a small fire in everyone, and that it wants looking after.",
    name: "the Small Fires|the Breathing Fire|the People of the Small Fires",
    say: "There is a small fire in everyone. Do not blow too hard.|Cold hands are a question. Answer them.|Sit up with whoever is new.",
    rite: ["Warm Hands", 'sit', 'fire', 'n', 4, 8, "They warm their hands at the fire, and then each takes the hands of whoever came last."]
  });
  seed('flame', 'dream', { own: true, knows: 'campfire' }, {
    story: "{f} dreamed of {saw}, and when {he} woke the fire had lit itself again.",
    about: "They believe that the fire stays awake so that we do not have to.",
    name: "the Fire That Woke|the Wakeful Fire|the People of the Wakeful Fire",
    say: "The fire sits up so that we can lie down.|Look into it long enough and it looks back kindly.|Somebody lays the wood while we sleep.",
    rite: ["Faces in the Fire", 'sit', 'fire', 'n', 4, 8, "They watch the flames until somebody sees something in them, and the others guess what."]
  });
  seed('flame', 'healed winter harvest storm', { knows: 'pot' }, {
    story: "The pot {f} had given up on came out of the fire whole, and the perfect one beside it did not.",
    about: "They believe that nobody can tell from the outside who will hold.",
    name: "the Crooked Pot|the Crooked Ones|the People of the Crooked Pot",
    say: "The crooked one held. Remember that.|Nobody can tell from the outside who will hold.|A crack is where you hold it more carefully.",
    rite: ["the Crooked Supper", 'sit', 'fire', 'e', 5, 9, "They eat out of their worst bowls and tell how each one got its crack."]
  });
  seed('flame', 'storm winter stars death', { knows: 'lantern' }, {
    story: "{f} forgot a light in the window {night}, and somebody who was lost came home by it.",
    about: "They believe that every light is for somebody you do not know.",
    name: "the Light Left On|the Lamp in the Window|the People of the Left Light",
    say: "Leave a light on. It is for somebody you do not know.|Nobody is out so late that it does not help.|Do not ask who came home by it. Be glad.",
    rite: ["Counting Windows", 'walk', 'open', 'n', 5, 9, "They walk out into the dark, turn around, and count the lit windows until they get to their own."]
  });
  seed('flame', 'stars winter storm dream', { knows: 'steam_engine' }, {
    story: "Alone with the steam engine {night}, {f} heard it breathing, and wished it a good night.",
    about: "They believe that whatever eats and breathes deserves a kind word.",
    name: "the Breathing Engine|the Kind Word|the People of the Kind Word",
    say: "If it eats and breathes, say good night to it.|Nothing runs well that is only shouted at.|Let it cool down slowly. You would want that.",
    rite: ["the Cooling Down", 'sit', 'steam_engine', 'n', 5, 9, "They sit with the engine while it cools, because nobody likes to stop alone."]
  });
  seed('flame', 'storm winter', { knows: 'campfire', many: true }, {
    story: "Everyone came to {f}'s fire {when}, because the rain had put out the others, and nobody left when it stopped.",
    about: "They believe that one fire with everyone at it is better than ten.",
    name: "the One Fire|the Close Circle|the People of the One Fire",
    say: "One fire with everyone at it is better than ten.|Move up. There is always room for one more back.|Rain is a good reason.",
    rite: ["Moving Up", 'sit', 'fire', 'e', 4, 8, "All of them sit at one fire, closer than is comfortable, and stay that way."]
  });
  seed('flame', 'winter stars storm tree', { from: 'traveler', knows: 'campfire' }, {
    story: "{f} saw the smoke of this place from three days away, and says {he} was warm from that moment on.",
    about: "They believe that a fire warms everyone who can see it.",
    name: "the Far Smoke|the Ones Who Saw Smoke|the People of the Far Smoke",
    say: "A fire warms everyone who can see it.|Make smoke. Somebody may be looking for people.|You were on your way here before we knew it.",
    rite: ["the Big Smoke", 'dance', 'fire', 'e', 5, 9, "They put green branches on the fire, so that the smoke can be seen from as far away as possible."]
  });
  seed('flame', 'stars', { knows: 'campfire' }, {
    story: "A spark went up from the fire {night}, and {f} watched it until {he} could not say which star it was.",
    about: "They believe that the stars are sparks from fires like this one.",
    name: "the Sparks|the Spark That Went Up|the People of the Spark",
    say: "Every star was a spark from somebody's fire.|Small things go up too.|Stir the fire. You never know.",
    rite: ["Stirring the Fire", 'sit', 'fire', 'nc', 4, 8, "They stir the fire until the sparks fly, and each follows one with their eyes as far as it goes."]
  });

  /* ---------------------------------------------------------------- the hand: those who came before */
  theme('hand', {
    dead: "The dead are the ones pushing gently from behind.|They let go one finger at a time, and so may you.|Say their names while you work. It makes it lighter.|Nobody is gone while somebody does it their way.",
    way: "Teach it the way you wish you had been taught.|Take nothing from a hand without looking at the face.|Walk with the old ones at their pace.|Carry your end.|When you mend a thing, let the mend show.|Leave it so that the next one can find it.",
    habit: "The oldest is served first and the smallest most.|What you borrow goes home with something extra.|Greet with both hands, so that they are empty.|A new tool is handed around before it is used.|Nobody throws away a handle.|Whoever taught you gets the first good one you make.",
    bye: "We have {dhis} end now. We will not let it drop.|Look at your hands. Some of that is {dhim}.|{Dhe} has let go. We have not.",
    late: "{f} did it wrong the first ten times. Take heart.|Some of this is {f}'s. Most of it is older."
  });
  seed('hand', 'death', { knows: 'painted_rock', dead: 'painted_rock' }, {
    story: "{d}'s hand is still on the painted rock, red and open, and {f} laid {his} own over it, and it fitted.",
    about: "They believe that the ones who came before are still holding the other end.",
    name: "the Hand on the Rock|the Red Hand|the People of the Red Hand",
    say: "Put your hand where theirs was. It fits.|Somebody is always holding the other end.|Leave your mark open, not closed.",
    rite: ["the Hands", 'sit', 'painted_rock', 'e', 5, 9, "They lay their hands on the painted rock, the oldest first, until the smallest is on top."]
  });
  seed('hand', 'healed', {}, {
    story: "All the time {f} was ill somebody held {his} hand, and afterward nobody would say it had been them.",
    about: "They believe that there was a hand, and that it does not matter whose.",
    name: "the Held|the Hand in the Night|the Ones Who Hold On",
    say: "There was a hand. It does not matter whose.|When you cannot do anything, hold on.|You need no reason to stay with somebody.",
    rite: ["the Holding", 'sit', 'fire', 'n', 4, 8, "They sit in the dark hand in hand until nobody knows any more which hand is whose."]
  });
  seed('hand', 'birth', {}, {
    story: "{c} took hold of {f}'s finger on the first day and would not let go, and nobody had taught {chim} that.",
    about: "They believe that we come into the world already knowing how to hold on.",
    name: "the First Grip|the Small Hand|the People of the Small Hand",
    say: "We are born holding on.|The best things nobody had to teach you.|Let the small ones hold on as long as they like.",
    rite: ["the Long Line", 'walk', 'camp', 'e', 5, 9, "They make a line from the youngest to the oldest, hand in hand, and the smallest leads it home."]
  });
  seed('hand', 'death', { knows: 'rock_knife' }, {
    story: "{f} picked up {d}'s old knife, and {his} hand knew what to do with it before {he} did.",
    about: "They believe that hands remember people.",
    name: "the Worn Handle|the Old Handles|the People of the Worn Handle",
    say: "A worn handle is a hand that is still there.|Somebody taught you that. Do it well.|Use their things. That is what they are for.",
    rite: ["the Evening of Old Things", 'sit', 'fire', 'e', 5, 9, "Each brings a thing that belonged to somebody before them, says whose it was, and uses it."]
  });
  seed('hand', 'birth stars tree dream winter', { from: 'garden' }, {
    story: "{f} wanted to ask somebody where {he} had come from, and there was nobody older to ask.",
    about: "They believe that somebody set the first people down here, gently, and would like to know how it went.",
    name: "the Ones Set Down|the First Two|the Gentle Hand",
    say: "Somebody put us down gently and remembers where.|If nobody came before you, be a good before.|Somebody would like to know how it went. Tell it well.",
    rite: ["the Handing Down", 'sit', 'fire', 'e', 5, 9, "The oldest tells the smallest one true thing, and the smallest tells it back until it is right."]
  });
  seed('hand', 'dream', { own: true, year: 18 }, {
    story: "{f} dreamed of {saw}, and beside it stood somebody {he} had never met, with {his} own nose.",
    about: "They believe that the people before us look in now and then to see what became of their noses.",
    name: "the Family Behind Us|the Ones Behind Us|the Same Nose",
    say: "You have somebody's nose. Carry it well.|There are more of us behind you than you think.|Make them curious about what you do next.",
    rite: ["the Likenesses", 'sit', 'fire', 'e', 4, 8, "They sit together and work out who has whose laugh, whose walk and whose temper."]
  });
  seed('hand', 'harvest', { knows: 'field' }, {
    story: "There was one sheaf more than {f} had cut {when}, and nobody would own up to it.",
    about: "They believe that most help comes from people who do not want to be thanked.",
    name: "the Extra Sheaf|the Unthanked|the People of the Extra Sheaf",
    say: "Somebody helped. Do not look too hard.|Once a year, do a good thing and tell nobody.|Thanks goes around. It need not go back.",
    rite: ["the Night of Small Favors", 'walk', 'camp', 'n', 5, 9, "After dark they go out one by one and do something useful for somebody, and in the morning nobody says a word."]
  });
  seed('hand', 'winter storm', { knows: 'lean_to' }, {
    story: "The roof held all winter, and {f} kept thinking of whoever had first tied it that way.",
    about: "They believe that every good thing has somebody's hands in it.",
    name: "the Good Knots|the Knot Keepers|the People of the Good Knot",
    say: "Every good knot was somebody's bad knot first.|Whoever tied this was thinking of you.|Fix it so that the next one can fix it too.",
    rite: ["the Long Cord", 'sit', 'fire', 'e', 6, 10, "Each ties one knot into the long cord and says who taught them to tie it."]
  });
  seed('hand', 'death dream winter tree stars', { knows: 'writing', year: 70 }, {
    story: "{f} read a line that somebody had written long before {he} was born, and it was about {him}.",
    about: "They believe that somebody already knew this, and tried to tell us.",
    name: "the Readers of Old Lines|the Old Lines|the People of the Old Line",
    say: "Somebody already knew this and tried to tell you.|Write it down kindly. Somebody will need it.|The dead are slow to answer, but they wrote first.",
    rite: ["the Reading Aloud", 'sit', 'library', 'e', 4, 8, "They read old things aloud to each other, even the lists."]
  });
  seed('hand', 'death birth harvest dream', { knows: 'camera' }, {
    story: "{f} found an old photograph in which everyone was laughing at somebody who was not in the picture.",
    about: "They believe that somebody just outside the picture is looking at us fondly.",
    name: "the One Behind the Camera|the Edge of the Picture|the Fond Look",
    say: "Somebody was holding the camera.|Look at people as if you were keeping them.|Whoever loves you is usually not in the picture.",
    rite: ["the Old Pictures", 'sit', 'camp', 'e', 5, 9, "They pass old photographs around and make up names, kind ones, for the faces nobody knows."]
  });
  seed('hand', 'death', { knows: 'telephone' }, {
    story: "{f} picked up the telephone and asked for {d} before {he} remembered, and for a moment nobody hung up.",
    about: "They believe that the line stays open.",
    name: "the Open Line|the Held Line|the People of the Open Line",
    say: "Say it anyway. The line is open.|Listen a little before you hang up.|Somebody is always about to call.",
    rite: ["the Short Call", 'sit', 'camp', 'e', 5, 9, "Each picks up the telephone, says what they would have said, and listens a while before putting it down."]
  });
  seed('hand', 'tree river death stars', { year: 45 }, {
    story: "{f} noticed {when} that {he} was walking in a path, and that nobody alive had made it.",
    about: "They believe that we walk in other people's footsteps, and might as well do it well.",
    name: "the Old Footsteps|the Worn Path|the People of the Worn Path",
    say: "Somebody walked here first, so that it would be easier.|Walk so that the path is better for it.|Follow it. They were going somewhere good.",
    rite: ["the Slow Walk", 'walk', 'open', 'e', 5, 9, "They walk the oldest path there is at the pace of the oldest person there is."]
  });
  seed('hand', 'stars', {}, {
    story: "{f} held up one hand against the sky {night}, and it covered more stars than there are people.",
    about: "They believe that we are small, and that this is a comfort.",
    name: "the Hand Against the Sky|the Small People|the Good Smallness",
    say: "We are small. That is a comfort.|One hand covers a thousand of them. Mind what you do.|It does not need us, and here we are anyway.",
    rite: ["Hands Up", 'sit', 'open', 'nc', 5, 9, "They hold their hands against the sky, side by side, until they have covered as much of it as they can."]
  });
  seed('hand', 'river', {}, {
    story: "{f} found a stone by the river {when} that fitted {his} hand exactly, as if it had been waiting.",
    about: "They believe that some things have been waiting for us, and are in no hurry.",
    name: "the Stone That Fitted|the Waiting Stones|the People of the Stone",
    say: "Some things have been waiting for your hand.|Pick it up. You will know.|What does not fit you will fit somebody.",
    rite: ["the Passing of Stones", 'sit', 'river', 'e', 4, 8, "They pass smooth stones from hand to hand until everyone has the one that fits."]
  });
  seed('hand', 'healed', { knows: 'hospital' }, {
    story: "{f} woke in the hospital {when}, and a stranger was asleep in the chair beside the bed.",
    about: "They believe that somebody sat there, and that next time it can be you.",
    name: "the Chair by the Bed|the Ones Who Sat There|the People of the Chair",
    say: "Take the chair.|Somebody sat with you. Now you know what to do.|You need not know the name to stay.",
    rite: ["Taking the Chair", 'sit', 'hospital', 'e', 5, 9, "They go and sit for an evening with somebody they hardly know, and do not talk unless asked."]
  });
  seed('hand', 'tree death winter birth', { knows: 'book', year: 60 }, {
    story: "{f} found a pressed flower in a book {when}, and nobody could say whose it was.",
    about: "They believe that somebody was happy here before us and left a sign.",
    name: "the Pressed Flower|the Sign in the Book|the People of the Pressed Flower",
    say: "Somebody was happy here before you.|Leave a flower where it may be found.|Turn the page slowly.",
    rite: ["Leaving Flowers", 'walk', 'camp', 'e1', 8, 8, "In summer each hides one flower where somebody will find it when they are gone."]
  });
  seed('hand', 'tree river stars', { knows: 'smartphone' }, {
    story: "{f} left the phone at home {when}, and heard {his} own steps.",
    about: "They believe that there is somebody there when you put it down.",
    name: "the Empty Pocket|the Own Steps|the People of the Empty Pocket",
    say: "Put it down. Somebody is there.|Your own steps are good company.|Not everything has to be answered today.",
    rite: ["Empty Pockets", 'walk', 'open', 'e', 5, 9, "They leave everything that rings at home and walk until somebody says something true."]
  });

  /* ---------------------------------------------------------------- dreams */
  theme('dream', {
    dead: "The dead have only gone to where dreams come from.|They sleep a little deeper than we do. That is all.|Nobody is farther off than one good sleep.|If you see them at night, do not ask why. Ask how.",
    way: "Never wake a sleeper for a small thing.|Let people finish.|Ask what somebody dreamed before you ask what they did.|Speak softly to whoever has just woken. They were far.|Leave a little room beside you, in case.|What you say last at night goes in with them.",
    habit: "Tell your dream before you eat, or it goes stale.|A bad dream goes to somebody with broad shoulders.|Shake out the bed in the morning. Old dreams cling.|Nobody may laugh before the dream is over.|Whoever talks in their sleep is answered politely.",
    bye: "{Dhe} has gone to where the dreams come from.|If {dhe} comes by tonight, say hello from all of us.|Let {dhim} sleep. It was a long day.",
    late: "{f} slept through half our evenings and called it work.|{f} heard it first. You may hear it better."
  });
  seed('dream', 'dream stars winter', {}, {
    story: "{f} heard a voice {night}, and nobody else was awake.",
    about: "They believe that something speaks at night, and that it means well.",
    name: "the Listeners|the Night Listeners|the Ones Who Heard",
    say: "Something speaks when everything else is quiet.|It never says much at once. That is how you know it.|Nobody hears all of it. So we tell each other.",
    rite: ["the Listening", 'sit', 'open', 'n', 4, 8, "They sit without a fire and without a word until somebody hears something or somebody laughs."]
  });
  seed('dream', 'dream', { own: true }, {
    story: "{f} dreamed of {saw}, and could not put it down again.",
    about: "They believe that dreams are sent, and that it is only polite to open them.",
    name: "the Sent Dreams|the Ones Who Were Told|the Opened Dream",
    say: "A dream is something somebody sent you. Open it.|Whoever sends them cannot say it any plainer.|If you do not understand it, it may be for a neighbor.",
    rite: ["the Telling", 'sit', 'fire', 'e', 4, 8, "They tell each other their dreams, the foolish ones first."]
  });
  seed('dream', 'dream', { mate: true }, {
    story: "{f} and {m} woke from the same dream {when}, and told it to each other in halves.",
    about: "They believe that there is one dream, and that everybody gets a piece of it.",
    name: "the Shared Dream|the Halves|the People of the Shared Dream",
    say: "There is one dream, and everyone has a piece.|Ask the others. They have the part you are missing.|Nobody can finish it alone.",
    rite: ["the Putting Together", 'sit', 'fire', 'n', 5, 9, "Each tells one piece of a dream, and they lay the pieces side by side until they fit."]
  });
  seed('dream', 'death', {}, {
    story: "{d} came to {f} in a dream, sat down as if nothing had happened, and asked what there was to eat.",
    about: "They believe that the dead come by at night, and that they are mostly hungry for news.",
    name: "the Ones Who Come By|the Visited|the People of the Evening News",
    say: "They come by when we sleep, and do not stay long.|Keep some news for them.|When you dream of them, that was them.",
    rite: ["the News", 'sit', 'fire', 'e', 4, 8, "They agree on what to tell the dead tonight, the good things first."]
  });
  seed('dream', 'birth', {}, {
    story: "{c} laughed in {chis} sleep before {che} had ever seen anything funny, and {f} would like to know who told the joke.",
    about: "They believe that we are somewhere before we are here, and that it is a cheerful place.",
    name: "the Laughing Sleepers|the Place Before|the First Joke",
    say: "Babies laugh in their sleep at something they remember.|It was good there. It can be good here.|Whoever told the first joke meant well.",
    rite: ["the Cradle Watch", 'sit', 'camp', 'n', 5, 9, "They sit around a sleeping child until it smiles, and then everyone goes home."]
  });
  seed('dream', 'healed', {}, {
    story: "In the worst of the fever {f} saw everyone {he} had ever known walking the same way, and none of them looked worried.",
    about: "They believe that there is a place past the edge of sleep, and that nobody there is worried.",
    name: "the Unworried|the Edge of Sleep|the People of the Edge",
    say: "Past the edge of sleep nobody is worried.|Put it down for the night. It will keep.|Rest is not lazy. It is halfway there.",
    rite: ["the Early Night", 'sit', 'fire', 'e', 5, 9, "They let the fire go out early and lie down close together, and nobody has to say anything."]
  });
  seed('dream', 'winter', {}, {
    story: "{f} slept through most of a bad winter, and dreamed a whole summer from one end to the other.",
    about: "They believe that what is missing by day is kept for us at night.",
    name: "the Kept Summer|the Winter Sleepers|the People of the Kept Summer",
    say: "What we miss by day is kept for us at night.|Sleep is not nothing. Something is being made.|There is a summer in there. Go in and get warm.",
    rite: ["the Winter Nap", 'sit', 'fire', 'e3', 8, 8, "On a short day in winter they all lie down together, and afterward tell what the summer was like."]
  });
  seed('dream', 'stars dream', {}, {
    story: "{f} could not tell {night} whether {he} was looking at the sky or dreaming it, and decided that it did not matter.",
    about: "They believe that the truest hour is the one between asleep and awake.",
    name: "the Half Awake|the In Between|the People of the In Between",
    say: "The truest things come when you are half awake.|Do not be in a hurry to be sure.|It can be a dream and still be so.",
    rite: ["the Nearly Asleep", 'sit', 'open', 'n', 4, 8, "They lie in the grass with their eyes nearly closed until all of them are breathing at the same pace."]
  });
  seed('dream', 'dream stars storm winter', { knows: 'radio' }, {
    story: "{f} sat up with the radio after the last voice had gone home {night}, and the quiet in it was not empty.",
    about: "They believe that something speaks between the stations.",
    name: "the Quiet Between Stations|the After Hours|the Late Listeners",
    say: "Between the stations somebody clears their throat.|Do not fill every silence. One may be for you.|Turn it down. Then turn it down a little more.",
    rite: ["the Empty Station", 'sit', 'camp', 'n', 4, 8, "They turn the dial to where there is nothing and listen to it together."]
  });
  seed('dream', 'dream stars winter birth', { knows: 'computer' }, {
    story: "{f} left the machine running {night}, and in the morning there was one line on it that nobody had typed.",
    about: "They believe that somebody writes to us, and is shy about it.",
    name: "the Unsigned Line|the Ones Who Wrote Back|the People of the Reply",
    say: "Somebody wrote. Write back.|Nobody signs the important letters.|Short messages can come a long way.",
    rite: ["the Reply", 'sit', 'camp', 'e', 5, 9, "They write one line together, leave it on overnight, and do not check too early."]
  });
  seed('dream', 'dream stars tree river winter', { from: 'traveler' }, {
    story: "{f} had dreamed of this valley before {he} ever saw it, down to the smoke.",
    about: "They believe that the right place knows you first.",
    name: "the Known Valley|the Dreamed Road|the People of the Known Valley",
    say: "The right place knows you first.|You have been here before. Come in.|Everyone who arrives was expected.",
    rite: ["Coming In Again", 'walk', 'camp', 'e', 5, 9, "They walk out of the village, turn around, and come in again as if for the first time."]
  });
  seed('dream', 'dream', { heard: true }, {
    story: "Somebody told {f} a dream {when}, and {he} knew how it went on.",
    about: "They believe that dreams go from one sleeper to the next until they find the right one.",
    name: "the Next Sleeper|the Passed On|the People of the Next Sleeper",
    say: "Pass it on. The next one may know the end.|Nobody dreams only for themselves.|Listen to the whole dream before you call it odd.",
    rite: ["Passing It On", 'sit', 'fire', 'n', 4, 8, "One begins a dream, the next one goes on with it, and it travels around the fire until it ends."]
  });

  /* ---------------------------------------------------------------- grain, and all that is given to eat */
  theme('grain', {
    dead: "They were good seed. Look around you.|Nobody is lost who fed somebody.|We are what they planted.|They fed us, and here we still are.",
    way: "Sow more than you need, and lose count on purpose.|Do not count what the neighbor brings home.|Weed your own row first.|Give the first bowl away. The second tastes better.|Ripe is when it is ripe.|A full store with a closed door feeds nobody.",
    habit: "The best piece goes to whoever had the worst day.|The birds get one row. They were here first.|Whoever spills food says sorry to nobody in particular.|Turn the first earth by hand, so it knows who is asking.|Nobody eats alone when the food is new.|What is left over is left over for somebody.",
    bye: "{Dhe} was good seed. Look around you.|The ground is kind, and {dhe} is in good company.|{Dhe} fed half of us. Eat something, for {dhis} sake.",
    late: "{f} always sowed too much. Look at all of us.|The first bowl is still set down where {f} sat."
  });
  seed('grain', 'harvest', { knows: 'field' }, {
    story: "{f} put one handful into the ground and got a basketful back, and has been looking for somebody to thank ever since.",
    about: "They believe that the ground keeps its word.",
    name: "the Ground That Answers|the Returned Handful|the People of the Handful",
    say: "The ground gives back more than it was lent.|Put down the best seed, not the rest.|If you do not know whom to thank, thank everyone.",
    rite: ["the Bare Field", 'dance', 'field', 'e2', 8, 8, "When the field is empty they dance on it, so that it knows their feet in spring."]
  });
  seed('grain', 'winter', { knows: 'field' }, {
    story: "There was one handful of grain left that winter, and {f} kept it for sowing and went to bed hungry.",
    about: "They believe in keeping back a handful for a spring nobody can see yet.",
    name: "the Last Handful|the Kept Seed|the People of the Kept Seed",
    say: "Keep one handful for the spring you cannot see.|Hungry and hopeful is still hopeful.|Never eat tomorrow.",
    rite: ["the Handful", 'sit', 'fire', 'e3', 8, 8, "In winter each brings a handful of seed to the same basket, and nobody brings more than a handful."]
  });
  seed('grain', 'death', {}, {
    story: "The grass grew higher where {d} lay than anywhere else, and {f} stopped being angry at the ground.",
    about: "They believe that the ground is not the end of anything.",
    name: "the High Grass|the Kind Ground|the People of the High Grass",
    say: "The ground is not the end of it. Ask any seed.|It takes a while. Then it is green.|Be kind to the ground. It has our people.",
    rite: ["Sitting in the Grass", 'sit', 'memorial', 'e', 5, 9, "They sit where the grass is highest and tell stories about whoever is under it."]
  });
  seed('grain', 'birth harvest', { knows: 'flatbread', cause: 'birth' }, {
    story: "{f} carried {c} in one arm and the new grain in the other, and they weighed the same.",
    about: "They believe that children and bread come of the same patience.",
    name: "the Same Patience|the Rising|the People of the Same Patience",
    say: "Warm, quiet, and time. It works for bread and people.|Feed whoever is growing first.|Do not poke it to see whether it is ready.",
    rite: ["One Too Many", 'sit', 'fire', 'e', 5, 9, "They bake one loaf too many, and the smallest child decides who gets it."]
  });
  seed('grain', 'healed', { knows: 'flatbread' }, {
    story: "The first thing {f} could eat after the fever was plain flat bread, and nothing has tasted like it since.",
    about: "They believe that the plain things are the great ones.",
    name: "the Plain Bread|the Good Crust|the People of the Plain Bread",
    say: "Plain is not less.|Eat slowly. Somebody grew that.|Be grateful for it while it is still boring.",
    rite: ["the Plain Supper", 'sit', 'fire', 'e', 4, 8, "They eat one plain thing together, slowly, and nobody says what it could have used."]
  });
  seed('grain', 'dream', { own: true, knows: 'field' }, {
    story: "{f} dreamed of {saw}, and woke with {his} hands smelling of straw.",
    about: "They believe that the field dreams all winter, and now and then lets somebody in.",
    name: "the Sleeping Field|the Straw Dream|the People of the Sleeping Field",
    say: "The field is asleep, not empty.|Do not dig up what you have sown to see how it is doing.|Things grow best while nobody is watching.",
    rite: ["Good Night, Field", 'walk', 'field', 'e2', 8, 8, "After the harvest they walk once around the field and wish it a good winter."]
  });
  seed('grain', 'storm', { knows: 'field' }, {
    story: "The storm laid the whole field flat {when}, and a few mornings later it had stood up again.",
    about: "They believe that lying down is not the same as giving up.",
    name: "the Bent Stalk|the Standing Up|the People of the Bent Stalk",
    say: "Lying down is not giving up.|Give it a few mornings.|What can bend will still be here later.",
    rite: ["the Lying Down", 'sit', 'field', 'e', 5, 9, "They lie down in the field all together, and get up again when somebody feels like it."]
  });
  seed('grain', 'harvest winter birth', { knows: 'quern' }, {
    story: "{f} had ground grain for years before {he} noticed that {he} was singing, and that nobody had taught {him} the song.",
    about: "They believe that every kind of work has a song in it and lends it to whoever stays long enough.",
    name: "the Grinding Song|the Humming Stones|the People of the Round Stone",
    say: "There is a song in every work. Stay until you hear it.|Round and round is also a way forward.|If you must do it daily, do it singing.",
    rite: ["the Work Evening", 'sit', 'camp', 'e', 4, 8, "They bring their work and do it side by side until all of them are humming the same thing."]
  });
  seed('grain', 'harvest winter dream', { knows: 'refrigerator' }, {
    story: "{f} stood in front of the open refrigerator {night} with nothing missing, and could not say what {he} wanted.",
    about: "They believe that enough is a feast, if somebody notices it.",
    name: "the Enough|the People of Enough|the Noticed Supper",
    say: "This is enough. Say it out loud sometimes.|A full table wants people, not more plates.|When you have everything, set another place.",
    rite: ["the Long Table", 'sit', 'camp', 'e', 5, 9, "They put every table in the village end to end and bring whatever is left over."]
  });
  seed('grain', 'harvest river winter tree', { from: 'traveler', knows: 'field' }, {
    story: "{f} carried a fistful of seed here from far away, and it came up as if it had never moved.",
    about: "They believe that home is whatever comes up where you put it.",
    name: "the Carried Seed|the Strange Seed|the People of the Carried Seed",
    say: "Home is what comes up where you put it.|New ground does not ask where the seed is from.|Bring something from home. Then share it out.",
    rite: ["the Strange Corner", 'walk', 'field', 'e0', 8, 8, "In spring each plants one thing from somewhere else at the edge of the field, and they see what likes it here."]
  });
  seed('grain', 'harvest', { knows: 'field' }, {
    story: "{f} was the last one in the field {when}, and the wind went through the grain like a hand through hair.",
    about: "They believe that something goes by in the evening, and that it is fond of us.",
    name: "the Hand in the Grain|the Fond Wind|the People of the Fond Wind",
    say: "Something goes by in the evening, and it is fond of us.|Be the last to leave now and then.|Do not ask it to stay. It comes by often enough.",
    rite: ["the Last Row", 'sit', 'field', 'e', 4, 8, "They sit beside the last row standing until the wind has been through it."]
  });
  seed('grain', 'harvest tree river', { knows: 'field' }, {
    story: "One stalk of grain came up in the middle of the path {when}, and {f} walked around it all summer.",
    about: "They believe that the best things come up where nobody put them.",
    name: "the Stalk in the Path|the Unsown|the People of the Unsown",
    say: "The best things come up where nobody put them.|Walk around it. It is trying.|Not everything good was your idea.",
    rite: ["the Walk Around", 'walk', 'field', 'e', 5, 9, "They walk out to see what has come up by itself, and nobody steps on it."]
  });
  seed('grain', 'harvest healed winter tree', {}, {
    story: "{f} took every berry off one bush {when}, and a few days later it was full again.",
    about: "They believe that the garden does not keep count.",
    name: "the Full Bush|the Uncounted|the People of the Full Bush",
    say: "The garden does not keep count. Neither should you.|It was given before anyone asked.|Take what you can eat and leave the branch.",
    rite: ["Full Hands", 'dance', 'camp', 'e1', 8, 8, "They fill each other's hands with berries until somebody cannot hold any more, and then they all eat."]
  });
  seed('grain', 'stars', {}, {
    story: "It looked to {f} {night} as if somebody had sown the sky and not finished.",
    about: "They believe that the sky was sown, and that the work is still going on.",
    name: "the Sown Sky|the Unfinished Field|the People of the Sown Sky",
    say: "Somebody sowed the sky and is coming back to it.|It is not finished. That is good news.|Throw wide. Some of it lands.",
    rite: ["Throwing Wide", 'dance', 'open', 'n', 5, 9, "They throw seed into the dark as far as they can, for the birds and for the look of it."]
  });

  /* ---------------------------------------------------------------- birds */
  theme('bird', {
    dead: "Up is also a way home.|They did not fall. They let go.|Their place on the branch is kept.|They went ahead with the first flock.",
    way: "Travel light and greet everybody.|Fly beside people, not for them.|Never make anyone smaller so that they stay.|Feed the loud one and the quiet one the same.|Rest before you have to.|Make a nest out of what there is.",
    habit: "The first crumbs go to the smallest bird.|Nobody takes every egg out of a nest.|Whistle when you come home, so nobody is startled.|A feather you find is yours for one day.|When a bird comes inside, everyone hushes and opens up.|Whoever sings first is brought something warm.",
    bye: "{Dhe} has gone up. It is also a way home.|Keep {dhis} place on the branch a while.|If something small lands near you this week, be polite.",
    late: "{f} could not carry a tune, and sang all the same.|{f} went ahead. Somebody has to know the way."
  });
  seed('bird', 'winter', {}, {
    story: "One bird stayed all winter on the same branch, and {f} got up every morning because it did.",
    about: "They believe that one small thing that stays can hold up a whole winter.",
    name: "the Winter Bird|the One That Stayed|the People of the Winter Bird",
    say: "One small thing that stays is enough.|Somebody gets up because you do.|Sing before it is light. That is when it counts.",
    rite: ["Whistling In", 'sit', 'tree', 'e', 4, 8, "They whistle into the dusk, one after another, until something whistles back."]
  });
  seed('bird', 'storm', {}, {
    story: "In the middle of the storm {f} heard a bird singing as if nobody had told it.",
    about: "They believe that singing is not only for good weather.",
    name: "the Storm Singers|the Untold Bird|the People of the Untold Bird",
    say: "Sing anyway.|Good weather needs no song. Bad weather does.|Nobody told the bird, so it sang.",
    rite: ["the Bad Weather Song", 'dance', 'camp', 'er', 5, 9, "They go out when the weather is at its worst and sing, badly and loudly, until it lets up."]
  });
  seed('bird', 'death', {}, {
    story: "The morning after {d} died a bird sat down in {dhis} place and looked at {f} with its head on one side.",
    about: "They believe that people come back light, and only for a look.",
    name: "the Light Ones|the Short Visit|the People of the Short Visit",
    say: "They come back light, and only for a look.|Do not chase it. It was saying hello.|Sit still, and what you miss may come closer.",
    rite: ["Crumbs", 'sit', 'camp', 'e', 4, 8, "They put out crumbs and sit very still, and nobody is sad until the birds have gone."]
  });
  seed('bird', 'death', { dead: 'bone_flute', only: true }, {
    story: "{d} made the first flute, and the morning after {dhe} died a bird sang {dhis} tune, wrong note and all.",
    about: "They believe that the tune goes on without the flute.",
    name: "{d}'s Tune|the Wrong Note|the Tune {d} Left",
    say: "The tune goes on. It does not need the flute.|Keep the wrong note in. It is how you know them.|Hum it, and somebody is there.",
    rite: ["Playing It Wrong", 'dance', 'fire', 'e', 4, 8, "They play {d}'s tune, wrong note and all, and dance to it."]
  });
  seed('bird', 'birth', { season: 0 }, {
    story: "The birds came back the very morning {c} was born, and {f} said, there, now everyone is here.",
    about: "They believe that everyone who is born has flown a long way.",
    name: "the Long Flight|the Ones Who Came Far|the People of the Long Flight",
    say: "Every newborn has come a long way and is tired.|Let people land before you ask them anything.|Now everyone is here. Say it often.",
    rite: ["the Landing", 'sit', 'camp', 'e0', 8, 8, "In spring they make a ring around whoever is new and sing softly, so as not to frighten them."]
  });
  seed('bird', 'river tree stars winter storm harvest', { from: 'traveler' }, {
    story: "{f} followed the birds here, because they seemed to know something.",
    about: "They believe that birds know where people are needed.",
    name: "the Bird Followers|the Way the Birds Go|the Ones Who Followed",
    say: "Go where the birds go. They have asked around.|You can be from somewhere and belong here.|Nobody is lost who is on the way.",
    rite: ["the Waving", 'walk', 'open', 'e2', 8, 8, "In autumn they walk out, wave to the birds, and tell them to come back the same way."]
  });
  seed('bird', 'dream', { own: true }, {
    story: "{f} dreamed of {saw}, and a bird was sitting on {his} knee when {he} woke.",
    about: "They believe that birds carry things between the sleeping and the waking.",
    name: "the Bird on the Knee|the Light Feet|the People of the Light Feet",
    say: "What weighs little gets through.|Birds go in and out of dreams. Ask them.|Hold still. Something is about to land.",
    rite: ["the Feather", 'dance', 'camp', 'e', 5, 9, "They blow one feather from face to face and keep it in the air as long as they can."]
  });
  seed('bird', 'healed', {}, {
    story: "When {f} was too ill to get up a bird outside sang the same three notes, until {he} wanted to hear the fourth.",
    about: "They believe that wanting to know what comes next is what keeps us going.",
    name: "the Fourth Note|the Next Note|the People of the Next Note",
    say: "Stay for the next note.|Wanting to know is half of getting well.|It is not finished. Listen.",
    rite: ["Adding a Note", 'sit', 'fire', 'e', 4, 8, "One sings three notes, the next adds a fourth, and it goes around until it is a song."]
  });
  seed('bird', 'stars storm river tree', { knows: 'balloon' }, {
    story: "{f} went up in the balloon {when}, and from up there could not see one thing worth a quarrel.",
    about: "They believe that from far enough up everyone lives together.",
    name: "the View from Above|the Far Enough Up|the People of the High View",
    say: "From up there it is one village.|If you cannot forgive it, climb higher.|Every roof looks small and dear from above.",
    rite: ["Waving at the Roofs", 'walk', 'open', 'e', 5, 9, "They climb to the highest ground there is, find their own roof, and wave at it."]
  });
  seed('bird', 'tree river birth dream storm', { knows: 'basket' }, {
    story: "{f} kept a bird under a basket for one night {when}, and has not shut anything in since.",
    about: "They believe that what you love should be able to leave.",
    name: "the Open Basket|the Lifted Lid|the People of the Open Basket",
    say: "Whatever you love, leave the lid off.|If it comes back, do not make a fuss. Be glad.|Nobody ever sang better for being kept.",
    rite: ["the Opening", 'dance', 'camp', 'e', 5, 9, "They open every lid, basket and door there is, to let out whatever would like to go."]
  });
  seed('bird', 'tree birth winter storm', {}, {
    story: "{f} took a fallen nest apart {when} to see how it was made, and found {his} own hair in it.",
    about: "They believe that each of us is part of somebody's nest.",
    name: "the Nest Makers|the Hair in the Nest|the People of the Nest",
    say: "Somebody built with what you dropped.|You are holding something up without knowing it.|Make a nest out of what there is.",
    rite: ["the Nest", 'sit', 'tree', 'e', 5, 9, "Each brings something they have no use for, and together they make one thing out of it."]
  });
  seed('bird', 'tree river winter harvest', {}, {
    story: "{f} watched the birds turn all at once {when}, and nobody had said now.",
    about: "They believe that people can move together without anyone in front.",
    name: "the Turning Flock|the Ones Who Turned|the People of the Flock",
    say: "Nobody says now. Everybody turns.|Take turns at the front, where the wind is.|Stay near enough to hear the next one breathe.",
    rite: ["the Turn", 'dance', 'open', 'e', 4, 8, "They run across the grass together and turn without anyone saying when."]
  });
  seed('bird', 'stars', {}, {
    story: "Something small flew across the moon {night}, and {f} has wondered ever since where it was going so late.",
    about: "They believe that somebody is always on the way to somebody.",
    name: "the Late Bird|the Ones on Their Way|the People of the Late Bird",
    say: "Somebody is always on the way to somebody.|Late is also a time to arrive.|Keep something warm for whoever is still out.",
    rite: ["the Late Supper", 'sit', 'fire', 'n', 5, 9, "They eat together once, very late, and keep something warm for whoever is still out."]
  });
  seed('bird', 'river', {}, {
    story: "{f} watched a bird stand in the river on one leg {when} until it was evening for both of them.",
    about: "They believe that standing still is also doing something.",
    name: "the Long Stand|the Standing Bird|the People of the Standing Bird",
    say: "Standing still is also doing something.|What you want will swim past. Be there.|Change legs when you must.",
    rite: ["One Leg", 'dance', 'river', 'e', 5, 9, "They stand in the shallow water on one leg until somebody falls over, and that one tells a story."]
  });
  seed('bird', 'harvest tree', {}, {
    story: "The birds got to the ripest fig before {f} did {when}, and left {him} half.",
    about: "They believe that somebody always leaves you half.",
    name: "the Other Half|the Half Fig|the People of the Half Fig",
    say: "Somebody always leaves you half.|Half is plenty if you see who had the rest.|Get there second now and then.",
    rite: ["the Halving", 'sit', 'tree', 'e', 4, 8, "Each breaks what they brought in two and gives the bigger half to whoever sits on the left."]
  });
  seed('bird', 'storm stars winter', { knows: 'telegraph' }, {
    story: "The wire hummed in the wind {when}, and {f} stood under the pole, sure that it was for {him}.",
    about: "They believe that the wind has found a new way of saying the same thing.",
    name: "the Humming Wire|the Ones Under the Wire|the People of the Wire",
    say: "The wind has a new way of saying the same thing.|Even the birds sit on it to hear better.|It is not for you alone. Listen anyway.",
    rite: ["Under the Wires", 'sit', 'pole', 'e', 5, 9, "They stand with one ear against the pole and tell each other what they hear."]
  });
  seed('bird', 'river tree healed', { knows: 'bicycle' }, {
    story: "The moment {f} stopped thinking about it {when}, the bicycle stayed up.",
    about: "They believe that it holds you as soon as you stop holding it.",
    name: "the Letting Go|the Ones Who Stay Up|the People of the Small Hill",
    say: "It holds you once you stop holding it.|Look where you want to go, not at your feet.|Wobbling is part of it.",
    rite: ["the Wobble", 'dance', 'camp', 'e', 5, 9, "They all run or ride down the same small hill with their arms out, the old ones too."]
  });

  /* ---------------------------------------------------------------- an empty place, where there had always been plenty (js/49-tending.js). These stand at the end, because a faith is remembered by its number */
  seed('river', 'bare', {}, {
    story: "There had always been plenty there. {f} came back {when}, and stood for a long time in front of plain water.",
    about: "They believe that whoever takes the last one takes it from somebody who has not been born yet.",
    name: "the Three Left Standing|the Last Few|the Ones Who Stop in Time",
    say: "Leave three standing.|The last one is never yours.|Whoever is not born yet is already hungry.",
    rite: ["the Counting", 'walk', 'river', 'e2', 8, 8, "In autumn they walk along the water and count out loud what is still standing, and nobody takes anything home."]
  });
  seed('grain', 'bare', {}, {
    story: "Somebody had cut the last of it. {f} stood there {when}, and found one seed in the fold of {his} own sleeve.",
    about: "They believe that whatever one takes is only borrowed, and that the ground keeps the books.",
    name: "the Handful Back|the Borrowers|the Seed in the Sleeve",
    say: "A handful goes back.|The ground keeps the books, and it is patient.|Take, turn around, and give.",
    rite: ["the Giving Back", 'walk', 'open', 'e0', 8, 8, "In spring each of them carries a handful of seed out past the last house, and leaves it where the ground is bare."]
  });
  seed('hand', 'bare', {}, {
    story: "{f} came to an empty place {when}, and knew whose hands had done it, because they were at the ends of {his} own arms.",
    about: "They believe that every hand that takes has another hand behind it, smaller and still waiting.",
    name: "the Smaller Hand|the Waiting Hands|the Hand Behind the Hand",
    say: "There is a smaller hand behind yours.|Leave what was left to you, and one more.|A full hand cannot be held.",
    rite: ["the Open Hands", 'sit', 'fire', 'e', 5, 9, "They sit in a circle with open hands, and each of them says what they did not take."]
  });
  seed('tree', 'bare', {}, {
    story: "{f} reached for the very last one on the bough {when}, and it would not let go, and {he} took that for an answer.",
    about: "They believe that things say no in their own way, and that one has to pull more softly to hear it.",
    name: "the Last One on the Bough|the Ones Who Let Go|the Soft Pull",
    say: "Pull softly, and you will hear it say no.|One stays on the bough.|Whatever holds on has its reasons.",
    rite: ["the Evening of the Last One", 'sit', 'tree', 'e2', 8, 8, "In autumn they sit under a tree with one single fruit on it and wish it a good winter."]
  });
  /* Does this faith ask of people that they leave something? */
  G._.landFaith = function (id) { var f = faith(id), s = f && SEED[f.key]; return !!f && (!!f.land || !!s && (s.causes.indexOf('bare') >= 0 || /Leave something standing|Plant it anyway/.test(s.say.join(' ')))); };

  /* ================================================================ what moves them
     Wonder is the sum of the questions that food and fire do not answer. It comes from what really happens, fades slowly, and the strongest moment of all is
     remembered in p.awe. When it has grown strong in a grown person, they look for an answer: with others who seem to have one, or by themselves. */
  var CAUSE = { death: 1, dream: 1, stars: 1, harvest: 1, storm: 1, birth: 1, river: 1, winter: 1, tree: 1, healed: 1, bare: 1 };
  function known(id) { return !!G.S.known[id]; }
  function low(s) { return s.charAt(0).toLowerCase() + s.slice(1); }
  function faith(id) { return id ? G.byId(G.S.faiths || [], id) : null; }
  function members(f, town) { return G.S.people.filter(function (p) { return p.faith && p.faith.id === f.id && (town === undefined || p.town === town); }); }
  function alive() { return (G.S.faiths || []).filter(function (f) { return members(f).length; }); }
  function add(p, k, n) { p[k] = Math.round(G.clamp((p[k] || 0) + n, 0, 100) * 10) / 10; }
  /* Some are made for believing and some are not, whatever happens to them. 0..1, theirs for life. */
  function nature(p) { return G.hash(p.id, 11, 83) * 0.75 + p.trait.kind * 0.25; }
  function deepen(p, n) { if (p.faith) p.faith.depth = Math.round(G.clamp(p.faith.depth + n, 0, 100) * 10) / 10; }

  G.wonder = function (p, cause, n, more) {
    if (!p || !p.trait || G.age(p) < 5 || !(n > 0)) return;
    more = more || {}; add(p, 'wonder', n * (0.6 + 0.8 * p.trait.curious));
    if (p.faith) deepen(p, n * 0.05);
    if (!CAUSE[cause]) return;
    var old = p.awe ? p.awe.n * Math.pow(0.97, (G.S.tick - p.awe.t) / C.DAY) : 0, own = cause === 'dream' && p.dream && p.dream.state === 'dreamt' && G.S.tick - (p.dream.woke || 0) < 40;
    if (n + G.rnd() * 4 >= old) { p.awe = { k: cause, n: Math.round(n * 10) / 10, t: G.S.tick }; if (more.who) p.awe.who = more.who; if (own) { p.awe.own = 1; p.awe.saw = p.dream.saw; } else if (more.saw) p.awe.saw = more.saw; }
  };
  G.on('death', function (e) {
    var r = e && e.rec; if (!r) return;
    var f = faith(r.faith);
    G.S.people.forEach(function (p) {
      var kin = p.kids.indexOf(r.id) >= 0 || p.mom === r.id || p.dad === r.id || p.mate === r.id, b = p.bond[r.id] || 0, near = e.p && p.town === e.p.town;
      if (kin || b > 40 || near) G.wonder(p, 'death', kin ? 30 : b > 40 ? 15 : 5, { who: r.id });
      if (kin && p.faith) { if (G.chance(0.62 + p.trait.kind * 0.2)) deepen(p, 8); else add(p, 'doubt', 18); }      // it holds some people up, and others ask where it was
    });
    if (f && e.p && e.p.faith && (e.p.faith.depth > 48 || f.founder === r.id)) {
      var t = SEED[f.key] && THEME[SEED[f.key].theme], w = t && words(null, { d: r });
      if (t) G.log('faith', (f.founder === r.id ? r.name + ' began ' + f.name + '. ' : G.cap(f.name) + ' said goodbye to ' + r.name + '. ') + tell(G.pick(t.bye), w), { who: [r.id] });
      if (t && f.founder === r.id && !f.late) { f.late = true; f.tenets = f.tenets.slice(0, 4).concat(tell(G.pick(t.late), words(r, {}))); }                  // what they add once the one who began it is gone
    }
  });
  G.on('birth', function (e) { if (!e || !e.p) return; [[e.mom, 16], [e.dad, 14]].forEach(function (q) { if (q[0] && q[0].id) G.wonder(G.person(q[0].id) || q[0], 'birth', q[1], { who: e.p.id }); }); });
  /* Now and then somebody from far away has seen something on the road that they cannot stop thinking about. */
  G.on('arrive', function (e) { var p = e && e.p; if (!p || G.age(p) < 18 || !G.chance(0.35)) return; p.wonder = 45 + G.rnd() * 35; p.awe = { k: G.pick(['stars', 'river', 'tree', 'storm', 'winter']), n: 16, t: G.S.tick }; });
  G.on('sky', function (sky) {
    if (!G.S || !sky || !/^(rain|snow|storm|blizzard)$/.test(sky.kind) || !G.S.people.length || !G.chance(/^s?(rain|now)$/.test(sky.kind) ? 0.16 : 0.5)) return;
    var here = sky.town ? G.S.people.filter(function (p) { return p.town === sky.town.id; }) : G.S.people; if (!here.length) return;             // it is only over their heads
    for (var i = 0; i < 3; i++) G.wonder(G.pick(here), 'storm', 9);
  });
  G.on('season', function (e) {
    if (!G.S || !e) return;
    if (e.season === 3) G.S.people.forEach(function (p) { if (e.town && p.town !== e.town.id) return; if (G.chance(0.4)) G.wonder(p, 'winter', 6 + (p.need.warm < 45 ? 5 : 0)); });      // in the town where it has begun
    if (e.season === 3) G.S.towns.forEach(function (t) { if (e.town && t !== e.town) return; if (t.feast !== undefined && G.date().days - t.feast < 3) G.S.people.forEach(function (p) { if (p.town === t.id && G.chance(0.5)) G.wonder(p, 'harvest', 10); }); });
  });

  /* ================================================================ telling it */
  /* A real moment, for {when} and {night}: around something that has just been made, or simply a day in this season. */
  var MORNING = [['one mild morning in spring', 'on the first warm day'], ['one long summer afternoon', 'on the hottest day of the summer'], ['one gray morning in autumn', 'on a day of falling leaves'], ['one white morning in winter', 'on the shortest day of the year']];
  var LATE = [['one mild night in spring', 'on the first night without a fire'], ['one warm night in summer', 'on the shortest night of the year'], ['one windy night in autumn', 'on the first cold night'], ['one night in deep winter', 'on the longest night of the year']];
  function moment(night, who) {
    var S = G.S, last = null, id, book = (who && who.town && G.townOf(who).known) || S.known; for (id in book) if (G.INV[id] && (book[id].how || 'made') === 'made' && (!last || book[id].tick > book[last].tick)) last = id;
    if (last && S.tick - book[last].tick < C.DAY * 4 && G.chance(0.6)) return (night ? 'the night after ' : 'the day after ') + book[last].byName + (G.INV[last].w ? ' built ' : ' made ') + 'the first ' + low(G.INV[last].name);
    return G.pick((night ? LATE : MORNING)[G.date().season]);
  }
  function about(o, pre, he) {                                                // {he} {his} {him} for one person, or {dhe} ... {chim} for another
    var f = he.sex === 'f', w = {}; w[pre + 'he'] = f ? 'she' : 'he'; w[pre + 'his'] = f ? 'her' : 'his'; w[pre + 'him'] = f ? 'her' : 'him';
    for (var k in w) { o[k] = w[k]; o[G.cap(k)] = G.cap(w[k]); }
  }
  function words(f, x) {
    var o = {}; if (f) { o.f = f.name; about(o, '', f); } if (x.d) { o.d = x.d.name; about(o, 'd', x.d); } if (x.c) { o.c = x.c.name; about(o, 'c', x.c); } if (x.m) o.m = x.m.name; if (x.saw) o.saw = x.saw;
    o.when = x.when || moment(false, f); o.night = x.night || moment(true, f); return o;
  }
  function tell(line, w) { return line.replace(/\{(\w+)\}/g, function (m, k) { return w[k] === undefined ? '' : w[k]; }).replace(/(^|[.!?\u201d] )([a-z])/g, function (m, a, b) { return a + b.toUpperCase(); }); }
  function asks(line, w) { return (line.match(/\{(\w+)\}/g) || []).every(function (q) { return w[q.slice(1, -1)] !== undefined; }); }

  /* ================================================================ how a faith begins */
  function fits(s, p, x) {
    var f = s.fits, d = G.date();
    if (s.causes.indexOf(p.awe.k) < 0 || (f.cause && f.cause !== p.awe.k)) return false;
    return (!f.knows || (G.knows ? G.knows(G.townOf(p), f.knows) : known(f.knows))) && (!f.made || p.made.indexOf(f.made) >= 0) && (!f.dead || (!!x.d && (x.d.made || []).indexOf(f.dead) >= 0)) && (!f.from || p.from === f.from || f.from === 'traveler' && G.S.pairs && p.from === 'born' && p.town !== G.S.towns[0].id) && (f.season === undefined || d.season === f.season) &&
      (!f.mate || !!x.m) && (!f.own || !!p.awe.own) && (!f.heard || (p.awe.k === 'dream' && !p.awe.own)) && (!f.few || G.S.people.length < 6) && (!f.many || G.S.people.length >= 20) && (!f.year || d.year >= f.year);
  }
  /* The moment that moved them most, and everything that could have grown out of it: one of them did. */
  function found(p, from) {
    var S = G.S, x = { d: p.awe.k === 'death' && p.awe.who ? G.person(p.awe.who) : null, c: p.awe.k === 'birth' && p.awe.who ? G.person(p.awe.who) : null, m: p.mate ? G.person(p.mate) : null, saw: p.awe.saw }, w, list = [], sum = 0, s, f, t, r, at, name, rite;
    if (G.climateOf) G.enterTown(G.townOf(p));                                // it is their spring or winter that they tell about, not that of the town in view
    if (x.m && x.m.died !== undefined) x.m = null; w = words(p, x);
    SEEDS.forEach(function (q) {
      var n, k; if (S.faiths.some(function (o) { return o.key === q.key; }) || (from && q.theme !== SEED[from.key].theme) || !fits(q, p, x) || !asks(q.story[0] + q.name.join() + q.say.join(), w)) return;
      n = 1; for (k in q.fits) n *= k === 'only' ? 6 : k === 'made' || k === 'own' || k === 'dead' ? 3 : 1.4; if (!from && S.faiths.some(function (o) { return SEED[o.key] && SEED[o.key].theme === q.theme; })) n *= 0.25;
      list.push([n, q]); sum += n;
    });
    if (G._faith) G._faith.last = list.map(function (q) { return q[1].key + ':' + q[0].toFixed(1); });
    if (!list.length) return null;
    r = G.rnd() * sum; for (at = 0; at < list.length - 1 && (r -= list[at][0]) > 0; ) at++;
    s = list[at][1]; t = THEME[s.theme]; name = s.name.filter(function (n) { return !S.faiths.some(function (o) { return o.name === tell(n, w); }); }); name = name.length ? G.pick(name) : s.name[0]; rite = s.rite;
    f = {
      id: G.id(), key: s.key, name: name.replace(/\{(\w+)\}/g, function (m, k) { return w[k] || ''; }), about: tell(s.about[0], w), symbol: t.symbol,
      tenets: s.say.slice(0, 2).concat([G.pick(t.way), G.pick(G.chance(0.5) ? t.habit : t.dead)]).filter(function (l) { return asks(l, w); }).map(function (l) { return tell(l, w); }),
      rite: { name: tell(rite[0], w), when: { season: (rite[3].match(/\d/) || [null])[0] === null ? null : +rite[3].match(/\d/)[0], night: rite[3].charAt(0) === 'n', every: /\d/.test(rite[3]) ? null : Math.round((rite[4] + rite[5]) / 2) }, how: rite[1], where: rite[2], sky: /c/.test(rite[3]) ? 'clear' : /k/.test(rite[3]) ? 'cloud' : /r/.test(rite[3]) ? 'rain' : null, least: rite[4], most: rite[5], what: tell(rite[6], w) },
      founder: p.id, founderName: p.name, born: S.tick, from: tell(s.story[0], w), place: null, splitFrom: from ? from.id : null, town: p.town, next: {}
    };
    S.faiths.push(f); S.faithAt = S.tick; join(p, f, 62 + G.rnd() * 20); p.wonder = 30; p.doubt = 0;
    G.log('faith', f.from + ' ' + (from ? 'Some of ' + from.name + ' see it the same way. They are ' + f.name + ' now, and nobody is cross about it.' : 'It is the beginning of ' + f.name + '. ' + f.about), { who: [p.id], big: true });
    p.say = { icon: f.symbol, until: G.soon(90), kind: 'think' }; G.emit('faith', { faith: f }); return f;
  }
  function join(p, f, depth, grew) { p.faith = { id: f.id, depth: Math.round(depth * 10) / 10, since: G.S.tick }; if (grew) p.faith.grew = 1; }
  function leaveIt(p) { p.left = p.faith.id; p.faith = null; p.doubt = 15; p.wonder = Math.min(p.wonder || 0, 35); }
  var JOINED = ['Stayed when the others sat down with {faith} tonight. Might stay again.', 'Has started to believe in {faith}. It happened quietly.', 'Did not understand all of what {q} said about {faith}, but would like to.'];
  var LEFT = ['Does not go to {faith} anymore. Misses the company more than the rest.', 'Stopped believing in {faith}. It was not a decision. One day it was simply not there.', 'Told the others the truth about {faith}: it does not say anything back. They were kind about it.'];
  var UNSURE = ['Sat there tonight and felt nothing, and said nothing.', 'Would like to be as sure as the others are.', 'Asked the big question again, and it was very quiet.'];
  function say(list, f, q) { return G.pick(list).replace('{faith}', f.name).replace('{q}', q ? q.name : 'the others'); }

  /* ================================================================ every morning */
  G.faithDaily = function () {
    var S = G.S, all, few, slow = Math.max(0.12, G.share());
    S.faiths = S.faiths || []; all = alive();
    S.people.forEach(function (p) {
      var a = G.age(p), f = p.faith && faith(p.faith.id), near, q, parent, calm;
      if (p.faith && !f) p.faith = null;
      if (a < 5) return;
      p.wonder = Math.round((p.wonder || 0) * (f ? 0.94 : 0.975) * 10) / 10;
      if (p.sick) p.ill = 1; else if (p.ill) { p.ill = undefined; G.wonder(p, 'healed', p.health < 60 ? 15 : 8); }
      if (!p.at && G.chance(0.035)) G.wonder(p, G.chance(0.5) ? 'river' : 'tree', 7);                    // a quiet hour, for no reason
      if (!f && a < 14) {                                                     // children go along with what is believed at home
        parent = [p.mom, p.dad].map(function (id) { var o = G.person(id); return o && o.died === undefined && o.faith ? o : null; }).filter(Boolean);
        if (a >= 6 && parent.length && G.rare(0.22)) { q = G.pick(parent); join(p, faith(q.faith.id), 18 + q.faith.depth * 0.2, true); }
        return;
      }
      if (f && p.faith.grew && a >= 15) {                                     // and one day they make up their own mind
        if (!G.rare(0.12)) return; delete p.faith.grew; q = nature(p) * 0.55 + p.faith.depth / 320 - p.trait.curious * 0.1 + G.rnd() * 0.42;
        if (q > 0.55) deepen(p, 14); else if (q > 0.38) add(p, 'doubt', 45); else { G.noteFeeling(p, 'faith', f.symbol, say(LEFT, f)); leaveIt(p); } return;
      }
      if (f) {
        if (p.grief && p.grief > S.tick && p.faith.depth > 45) p.grief -= C.DAY * 0.4;                  // it is easier with something to hold on to
        deepen(p, (14 + nature(p) * 50 - p.faith.depth) * 0.022 * slow); add(p, 'doubt', ((p.trait.curious - nature(p)) * 2.6 + 0.5 + G.range(-3.4, 3.4) - p.faith.depth * 0.014) * slow);
        if (p.doubt > 62 && G.rare(0.1)) G.noteFeeling(p, 'faith', f.symbol, G.pick(UNSURE));
        if (p.doubt > 72 && p.faith.depth < 46 && f.founder !== p.id && G.rare(0.1)) { G.noteFeeling(p, 'faith', f.symbol, say(LEFT, f)); leaveIt(p); }
        return;
      }
      if (a < 17 || (p.wonder || 0) < 40 || !p.awe) return;                   // somebody who is looking for an answer
      calm = (p.wonder - 40) / 60; near = null;
      S.people.forEach(function (o) { if (o !== p && o.faith && o.town === p.town && !o.at && o.faith.id !== p.left && G.age(o) >= 14 && (!near || (p.bond[o.id] || 0) + o.faith.depth * 0.3 > (p.bond[near.id] || 0) + near.faith.depth * 0.3)) near = o; });
      if (near && G.rare((0.03 + calm * 0.09 + Math.min(0.1, (p.bond[near.id] || 0) / 800)) * G.clamp((nature(p) - 0.22) * 2.2, 0.03, 1.3))) { q = faith(near.faith.id); join(p, q, 26 + G.rnd() * 18); G.noteFeeling(p, 'faith', q.symbol, say(JOINED, q, near)); return; }
      few = [1, 0.45, 0.16, 0.04, 0.01][Math.min(4, all.length)] * (near ? 0.75 : 1) * (0.5 + nature(p));
      if ((!S.faithAt || G.since(S.faithAt) > 3) && S.faiths.length < 24 && G.date().year > 1 && G.rare((0.012 + calm * 0.06) * (0.4 + p.trait.curious) * few)) { if (found(p)) all = alive(); }
    });
    /* Once in a long while somebody in a large faith sees it differently. */
    all.forEach(function (f) { var m = members(f).filter(function (p) { return G.age(p) >= 20 && p.awe && p.doubt > 25 && f.founder !== p.id; }); if (members(f).length > 14 && m.length && G.since(S.faithAt || 0) > 10 && G.rare(0.008)) { var p = G.pick(m), g, was = p.faith; g = found(p, f); if (!g) { p.faith = was; return; } members(f, p.town).forEach(function (o) { if (o !== p && (p.bond[o.id] || 0) > 45 && G.chance(0.35)) join(o, g, o.faith.depth * 0.9); }); } });
    S.faiths.forEach(function (f) {                                           // the last one of them is gone
      if (f.ended !== undefined || members(f).length) { if (f.ended !== undefined && members(f).length) delete f.ended; return; }
      f.ended = S.tick; G.log('faith', 'Nobody follows ' + f.name + ' anymore. ' + (S.faiths.length > 1 ? 'What they used to say is still said now and then, by people who do not know where it comes from.' : 'Some of what they used to say is still said.'), { who: [], big: true });
    });
    if (G.idolsDaily) G.idolsDaily();
    places(); gatherings(all);
  };
  /* A shrine or a temple belongs to those who have none yet and are many in that town. */
  function places() {
    var S = G.S, holy = S.builds.filter(function (b) { return b.k === 'temple' || b.k === 'shrine'; }); if (!holy.length) return;
    alive().forEach(function (f) {
      var now = f.place && G.byId(S.builds, f.place), best = null, top = 0; if (f.place && !now) f.place = null;
      holy.forEach(function (b) { var n, o = S.faiths.filter(function (g) { return g !== f && g.place === b.id && members(g).length; })[0]; if (o) return; n = members(f, b.town).length * (b.k === 'temple' ? 1.6 : 1); if (n > top + (now === b ? -0.5 : 0) && n >= 2) { top = n; best = b; } });
      if (best && best !== now && (!now || (now.k === 'shrine' && best.k === 'temple'))) { f.place = best.id; G.log('faith', G.cap(G.the(best.k)) + (S.towns.length > 1 ? ' in ' + G.town(best.town).name.replace(/^The /, 'the ') : '') + ' is the place of ' + f.name + ' now.', { who: [], what: best.k }); }
    });
  }

  /* ================================================================ evenings together */
  function spotAt(f, town) {
    var S = G.S, r = f.rite, c = S.map.camp, own = f.place && G.byId(S.builds, f.place), b, q, g, i, a, x, y;
    if (G.idolSpot && (g = G.idolSpot(f, town))) return g;                      // once there is an idol, they meet in front of it
    if (own && own.town === town.id && (r.where === 'camp' || r.where === 'fire' || r.where === 'open' || G.chance(0.3))) return { x: own.x + own.w / 2, y: own.y + own.h + 1.6 };
    if (r.where === 'fire') { b = G.built('campfire')[0]; if (b) return { x: b.x + 0.5, y: b.y + 0.5 }; }
    else if (r.where === 'tree') { g = S.map.garden; if (town === S.towns[0] && g) return { x: g.x + 0.5, y: g.y + 2.5 }; q = S.nodes.filter(function (n) { return n.k === 'oak' && !n.cut; }).sort(function (m, n) { return G.dist(m.x, m.y, c.x, c.y) - G.dist(n.x, n.y, c.x, c.y); })[0]; if (q) return { x: q.x + 0.5, y: q.y + 1.5 }; }
    else if (r.where === 'river' || r.where === 'pool') { q = G.waterNear && G.waterNear(c.x, c.y); if (q) return { x: q.x + 0.5, y: q.y + 0.5 }; }
    else if (r.where === 'open') { for (i = 0; i < 24; i++) { a = G.rnd() * 6.2832; x = Math.floor(c.x + Math.cos(a) * (9 + i * 0.3)); y = Math.floor(c.y + Math.sin(a) * (7 + i * 0.2)); if (G.canStand(x, y) && G.canStand(x + 1, y) && G.canStand(x, y + 1)) return { x: x + 0.5, y: y + 0.5 }; } }
    else if (r.where !== 'camp') { b = G.built(r.where)[0]; if (b) return { x: b.x + b.w / 2, y: b.y + b.h + 1.2 }; }
    return { x: c.x + 0.5, y: c.y + 1.5 };
  }
  G.faithSpot = spotAt;                                                       // js/47-idols.js looks here for a place to stand
  function gatherings(all) {
    var S = G.S, d = G.date(), back = G.hereTown(), busy = {}; S.rites = [];
    all.forEach(function (f) {
      S.towns.forEach(function (t) {
        var m, r = f.rite, w = r.when, s, due; if (busy[t.id]) return;
        m = S.people.filter(function (p) { return p.town === t.id && !p.at && !p.guest && p.faith && p.faith.id === f.id && G.age(p) >= 14; }); if (m.length < 2) return;
        f.next = f.next || {}; due = f.next[t.id];
        if (typeof w.season === 'number') { if ((G.quarterOf ? G.quarterOf(t) : d.season) !== w.season || (due && G.since(due) < 0.6) || !G.chance(0.3)) return; f.next[t.id] = S.tick; }         // once a year, in its season
        else { if (due !== undefined && d.days < due) return; f.next[t.id] = d.days + G.int(r.least, r.most); }
        G.enterTown(t); s = spotAt(f, t); busy[t.id] = 1;
        S.rites.push({ id: G.id(), faith: f.id, town: t.id, name: r.name, how: r.how, sky: r.sky, x: s.x, y: s.y, from: S.tick - d.t + (w.night ? C.NIGHT - 16 : C.DUSK - 26), until: S.tick - d.t + (w.night ? C.NIGHT + 34 : C.DUSK + 24), who: [], seats: {} });
        if (G.hushed) G.hushed(f, S.rites[S.rites.length - 1], t);            // some of them do not tell everybody where they meet
      });
    });
    G.enterTown(back); S.rite = S.rites.filter(function (r) { return r.town === G.focus; })[0] || null;
  }
  /* Is there a gathering for this person now? {x, y, how, label} or null. js/40-mind.js asks whenever they decide what to do next. */
  G.riteFor = function (p) {
    var S = G.S, l = S.rites, i, r, t, k, a, x, y, n; if (!l || !l.length) return null; t = S.tick;
    for (i = 0; i < l.length; i++) {
      r = l[i]; if (r.town !== p.town || t < r.from || t > r.until || r.who.indexOf(p.id) >= 0 || p.sick || p.guest) continue;
      if (r.sky && S.sky.kind !== r.sky && !(r.sky === 'cloud' && S.sky.kind !== 'clear') && !(r.sky === 'rain' && S.sky.kind === 'snow')) continue;
      if (!(p.faith && p.faith.id === r.faith) && !comes(p, r)) continue;
      k = r.seats[p.id]; n = Object.keys(r.seats).length;
      if (!k) for (a = n * 2.4 + 1.3, y = 0; y < 14 && !k; y++, a += 0.7) { x = 1.5 + (n + y) * 0.13; k = [Math.floor(r.x + Math.cos(a) * x * 1.25), Math.floor(r.y + Math.sin(a) * x), 0]; if (!G.canStand(k[0], k[1])) k = null; }
      if (!k || ++k[2] > 3) continue; r.seats[p.id] = k;                     // some places cannot be reached: after three tries they stay home
      return { x: k[0], y: k[1], how: r.how, label: 'Going to ' + r.name };
    }
    return null;
  };
  /* Small children come along with their parents, and now and then somebody because of a friend. */
  function comes(p, r) {
    if (G.age(p) < 12) return [p.mom, p.dad].some(function (id) { var q = id && G.byId(G.S.people, id); return q && q.faith && q.faith.id === r.faith; });
    if (r.ask && r.ask[p.id] !== undefined) return r.ask[p.id];
    if (G.law && G.law('holy', G.town(r.town)) && G.faithIn && G.faithIn(G.town(r.town), 0.34) === faith(r.faith)) { r.ask = r.ask || {}; if (!p.faith || p.faith.id !== r.faith) { G.bother(p, 'joy', 7); if (G.sway) G.sway(p, 'free', 1.2 * Math.max(0.1, G.share())); } return (r.ask[p.id] = true); }          // it is a law here, whoever they are
    if (p.faith || (p.wonder || 0) < 25) return false;
    r.ask = r.ask || {}; return (r.ask[p.id] = G.S.people.some(function (q) { return q.faith && q.faith.id === r.faith && (p.bond[q.id] || 0) > 50; }) && G.chance(0.3));
  }
  /* They have taken part. */
  G.atRite = function (p) {
    var S = G.S, r = (S.rites || []).filter(function (q) { return q.seats[p.id] && q.who.indexOf(p.id) < 0 && q.town === p.town; })[0], f = r && faith(r.faith), ease = Math.max(0.15, G.share()); if (!f) return;
    r.who.forEach(function (id) { var q = G.byId(S.people, id); if (q) G.bond(p, q, 2.2); }); r.who.push(p.id);
    p.need.joy = Math.min(100, p.need.joy + 16); p.need.company = Math.min(100, p.need.company + 24); if (p.grief && p.grief > S.tick) p.grief -= C.DAY * 0.5;
    ['love', 'health', 'wonder'].forEach(function (k) { if (p.bother[k]) p.bother[k] *= 0.65; });
    if (p.faith && p.faith.id === f.id) { deepen(p, 1.5 * ease); add(p, 'doubt', -2.6 * ease); } else if (G.age(p) >= 14) add(p, 'wonder', 5);
    if (!f.held && r.who.length >= 2) { f.held = S.tick; G.log('faith', G.cap(f.rite.name) + ' was held for the first time by ' + f.name + '. ' + f.rite.what, { who: r.who.slice(0, 4) }); }
    if (G.chance(0.12)) G.noteFeeling(p, 'rite', f.symbol, p.doubt > 60 ? G.pick(UNSURE) : G.pick(['Came home from ' + f.rite.name + ' feeling lighter.', 'Sat with the others tonight and did not feel alone.', 'Thought of everybody who used to sit there, too.']));
  };

  G._faith = { found: found };                                               // for tests

  /* ================================================================ for the panels, and for talk */
  G.faithOf = function (p) {
    var f = p.faith && faith(p.faith.id), o = p.left && faith(p.left), a = G.age(p); if (!p || a < 5) return null;
    if (!f) return a < 14 ? null : { name: '', symbol: null, depth: 0, words: o ? 'Used to follow ' + o.name + ', and still knows the songs' : (p.wonder || 0) > 52 ? 'Lies awake with the big questions' : 'Believes in nothing in particular' };
    return { name: f.name, symbol: f.symbol, depth: p.faith.depth, id: f.id, words: f.founder === p.id ? 'Began ' + f.name : p.faith.grew ? 'Grows up with ' + f.name : p.doubt > 58 ? 'Follows ' + f.name + ', and has doubts' : p.faith.depth > 68 ? 'Believes deeply in ' + f.name : p.faith.depth > 36 ? 'Follows ' + f.name : 'Goes along with ' + f.name };
  };
  G.faithTalk = function (p, q) {
    var S = G.S, f = p.faith && faith(p.faith.id), r; if (!f || G.age(p) < 14 || G.age(q) < 14) return null;
    r = (S.rites || []).filter(function (x) { return x.faith === f.id && x.town === p.town && S.tick > x.from - 60 && S.tick < x.until + 90; })[0];
    if (r && q.faith && q.faith.id === f.id && G.chance(0.5)) return { topic: 'rite', slots: { faith: f.name, rite: f.rite.name }, after: function () { deepen(p, 0.4); } };
    if (p.doubt > 52 && G.chance(0.4)) return { topic: 'doubt', slots: { faith: f.name }, after: function () { add(p, 'doubt', -6); G.bond(p, q, 2); } };
    if (!G.chance(p.faith.depth / 160)) return null;
    return { topic: 'faith', slots: { faith: f.name, tenet: G.pick(f.tenets) }, after: function () {
      if (q.faith || !p.faith) return; add(q, 'wonder', 4 + p.faith.depth * 0.04);
      if ((p.bond[q.id] || 0) > 40 && f.id !== q.left && G.rare((0.05 + (q.wonder || 0) / 700) * G.clamp((nature(q) - 0.22) * 2.2, 0.03, 1.3))) { join(q, f, 22 + G.rnd() * 14); G.noteFeeling(q, 'faith', f.symbol, say(JOINED, f, p)); }
    } };
  };
})();
