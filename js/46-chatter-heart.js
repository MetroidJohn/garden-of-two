/* Garden of Two — chatter about the world and the heart. Plan: design/CHATTER.md. */
(function () {
  'use strict';

  /* ------------------------------------------------------------ the hours of the day, and what hangs above them */
  G.chat('morning', {
    early: ["Sun up. Me not yet.", "Eye one open. Eye two, no.", "Dew on foot. Foot awake.", "Night gone. Me still here.", "Bird start. Nobody ask bird."],
    old: ["Good morning, oak. You were here first.", "My feet found the cold spot first, as always.", "Yesterday left me its pots to scrub.", "Shoes first. Thoughts after.", "The light comes in where the roof is thin.",
      "Who asked the rooster?", "I was going to be up before the geese.", "Where did I put my face?"],
    late: ["Nobody talk to me until the kettle does.", "I put the milk in the cupboard. Good start.", "Left sock, right sock. Look at me go.", "Toast landed right side up. Suspicious.", "The clock and I disagree again.", "The bed let go of me around nine."]
  });
  G.chat('noon', {
    early: ["Half day done. Which half?", "Belly say middle.", "No shadow. Where me go?", "All sit. Me sit too.", "Big ones nap. Small ones not."],
    old: ["My shadow has gone in for dinner.", "Half the day gone, and one row to show.", "Even the dog has moved to the north side.", "I will sit until the shade reaches my toes.", "What I did not do this morning is still here.",
      "Noon already? Who has been eating my morning?", "The bread has gone soft in my shirt again.", "I have been saving this plum since sunrise."],
    late: ["The bell says noon. My stomach said it at ten.", "I ate my lunch at nine. No regrets. Some.", "This sandwich has been through a lot.", "On a bench, in the sun, owing nobody a word.", "Same soup as Tuesday. We've grown close.", "Those pigeons know my lunch hour by now."]
  });
  G.chat('evening', {
    early: ["Sun go down. Me let it.", "Long shadow. Tall me.", "Sky red. Nobody hurt.", "Bird go tree. Me go where?", "Count all. All home. Good."],
    old: ["That was a day. I will not ask for it back.", "The bats have taken over from the swallows.", "I can still see my hand. So, one more row.", "Who left the rake out? It was me. Who else.", "This is the light my mother liked to sew in.",
      "Everything I own is the color of honey now.", "The cows have gone home without me again.", "Smoke goes straight up. Dry tomorrow."],
    late: ["The windows are lighting up one by one.", "I'll do it tomorrow, I told the dishes.", "Someone's practicing the trumpet. Bravely.", "My shoes are off. I'm no longer available.", "I came home with everything but the bread.", "The light's pink. Even the bank looks kind."]
  });
  G.chat('night', {
    early: ["Something breathe. Me? Me.", "Owl say who. Me say me.", "Walk slow. Rock hunt toe.", "See nothing. Very much of it.", "Dark have ears. Shh."],
    old: ["I know this path. The path has moved.", "Ten steps to the door. Eleven. Twelve?", "If that is a wolf, it has a cold.", "Something fell over. Let it be the broom.", "Go home, feet. I will catch up.",
      "The river only talks this loud at night.", "One light still burning. Good for them.", "The dog hears it too. That is no comfort."],
    late: ["Which step creaks? That one. Of course.", "I like the town best with nobody using it.", "I'm whispering, and there's no one to wake.", "It's late enough to count as early.", "My key knows the lock better than I do.", "Every lamp has its own moths, like a family."]
  });
  G.chat('moon', {
    early: ["Moon follow me. Why me?", "Moon half. Somebody bite.", "Me throw stone. Moon far.", "Moon in water. Two moon now.", "Full again. Good job, moon."],
    old: ["Do not look at me like that. You are half.", "The moon gets three nights off. I get none.", "I told the moon. It can keep a secret.", "Waxing or waning? The beans want to know.", "Somebody should dust it.",
      "Bright enough to sew by, if I could sew.", "Full, and every dog has an opinion.", "You again. And where were you last night?"],
    late: ["It followed us home when I was small, too.", "To think that nobody has to wind it.", "I tried to draw it. I drew a button.", "Full moon. That explains the whole day.", "They say it's rock. It doesn't act like rock.", "Nobody's paying for that light. Enjoy it."]
  });
  G.chat('stars', {
    early: ["Many. Me stop at ten.", "Who poke holes in dark?", "That one mine. And that one.", "One fall. Nobody pick up.", "Neck hurt. Still look."],
    old: ["Three in a row. Somebody was neat once.", "My father named them all wrong. So do I.", "They look close enough to sweep up.", "You get stars or you get warm feet.", "Pointed them out to the dog. He saw my hand.",
      "What do they do all day?", "That one stood over the barn last winter.", "I count better lying down."],
    late: ["I came out for the trash. That was at nine.", "I know two of them by name. The rest, I nod.", "Turn off one lamp and forty come out.", "That one's moving. Somebody's working late.", "If they look back, I'm sorry about the yard.", "My neck says it's time. My neck has no poetry."]
  });

  /* ------------------------------------------------------------ weather, and what one says to it */
  G.chat('rain', {
    early: ["Sky leak.", "Hair drink first.", "Frog happy. One of us.", "Drop on nose. Drop aim good.", "Rain, go hill. Hill thirsty."],
    old: ["It found the hole in the roof before I did.", "One pot under the drip. Two. Where is three?", "The hens stand there as if I had done it.", "Do not run. You only meet more of it.", "The barley is drinking. Let it finish.",
      "My hat holds water. That was not the idea.", "My left side is wet. The wind has a favorite.", "I washed my hair yesterday for nothing."],
    late: ["The umbrella is at home, where it's dry.", "My left shoe has sprung a leak. Only the left.", "I hung the washing out. That's on me.", "Everybody's best friends under one awning.", "Between the drops, I said. I was wrong.", "That gutter's singing again. Same old tune."]
  });
  G.chat('storm', {
    early: ["Sky angry. Me did nothing.", "Hands over head. No storm.", "Tree bend. Me bend too.", "Who throw rocks up there?", "Cave good. Cave very good."],
    old: ["That one hit the hill. Better you, hill.", "I tied the roof down. Now, who ties me?", "If you want the shed, take it and go.", "Thunder never hit anybody. I keep saying it.", "My hair stands up. It knows something.",
      "Sheep in, pots in, me in. Who is missing?", "Not under the oak. Anywhere but the oak.", "The pots are ringing all by themselves."],
    late: ["The lamp blinked. Don't you dare.", "I'm not hiding. I always sit in the pantry.", "There goes a chair. Not one of ours.", "It's only weather, I tell the window.", "The forecast said breezy. Breezy.", "Count the candles. Now count the matches."]
  });
  G.chat('after_rain', {
    early: ["Mud eat my foot.", "Tree still rain. Late tree.", "Color stick in sky. Who bend?", "Worm come up. Bird very glad.", "Smell. Ground breathe out."],
    old: ["It stopped outside. Not yet in my house.", "Step there. No, not there. Too late.", "A rainbow, and I have both hands full.", "The snails have the path to themselves.", "My cloak will be dry by harvest.",
      "The ducks look at us with pity.", "Every leaf is still letting go of some.", "The frogs are already telling it bigger."],
    late: ["Jump over it. You're grown. Nobody's looking.", "I found the umbrella. So it stopped.", "Everything's been rinsed but the windows.", "Upside-down houses in every puddle.", "The road is steaming like a bun.", "Two sparrows are using my puddle as a bath."]
  });
  G.chat('snow', {
    early: ["White. Who spill?", "Look back. All my feet there.", "Tongue out. Got one.", "World gone to bed.", "Deer walk here. Rabbit. Me."],
    old: ["The path is under there. I believe in it.", "Small feet were up before me. Look.", "It covers my bad fence very kindly.", "The sheep look dirty all of a sudden.", "Soft as flour, and you cannot bake with it.",
      "Listen. You can hear it not making noise.", "Whose turn is it? Mine was last winter.", "Now we will see who stacked enough wood."],
    late: ["Let it lie one hour before we ruin it.", "I walked around it. It looked so finished.", "There's a carrot missing from the kitchen.", "I shoveled it. It came back with friends.", "One glove. There's always only one glove.", "The whole town is talking in its indoor voice."]
  });
  G.chat('fog', {
    early: ["Hill? Hill? Come back, hill.", "Nobody here. Maybe everybody.", "Hands out. Walk. Tree. Ow.", "Fog eat far things first.", "No see foot. Foot, you there?"],
    old: ["I counted the sheep. I counted one.", "The river has stood up.", "Say something, barn, so I can find you.", "That is either a horse or two goats.", "It is like walking inside a sheep.",
      "My own house came at me out of nothing.", "Whoever you are out there: good morning.", "If I keep the wall on my left, I am home."],
    late: ["The lamp's lighting itself and nothing else.", "The town's been rubbed out down to the corner.", "I can hear the bridge. That'll have to do.", "My glasses are foggy too. Now it's twice.", "Slowly. The curb is around here somewhere.", "Somewhere in there is my street."]
  });
  G.chat('wind', {
    early: ["Lean. Lean. Wind stop. Ow.", "Leaf run. Me run. Leaf win.", "Hair go there. Me go here.", "Cave sing one note. Same note.", "Shout. Wind eat shout."],
    old: ["Good drying today. Also good losing.", "It counts my ribs right through the wool.", "That was my hay. Now it is the valley's.", "The door has been knocking by itself all day.", "I say one thing, the wind says it elsewhere.",
      "East wind. It never brings anything back.", "The trees all talk at once. About what?", "Hold on to the small ones and the hats."],
    late: ["That's the neighbor's laundry. Hello, shirt.", "Whose newspaper is this? Page four. Thanks.", "My umbrella left without me.", "The chimney hums. Badly, but with feeling.", "I've combed my hair twice. The wind won.", "Hold the door. No. Hold the other door."]
  });
  G.chat('heat', {
    early: ["Air thick. Me chew it.", "Sun, sit other place.", "Sit on rock. No. Stand.", "Tongue out, like wolf.", "Me drip. Me melt?"],
    old: ["The milk turned before I did.", "If I move, I will only be hot over there.", "Not a leaf moves. I take it as advice.", "Do not touch the axe. It has been in the sun.", "The dog has dug himself a cool hole. Clever.",
      "I would trade this hat for a cloud.", "I have drunk the well down by a hand.", "Butter is only a memory of butter today."],
    late: ["The candles have bowed. Quite right.", "I live in the cellar now. Send down bread.", "My shirt and I are one person now.", "The cat's poured herself on the tiles.", "Don't tell me the number. I can feel it.", "Barefoot to the mailbox. A mistake. Ow."]
  });
  G.chat('cold', {
    early: ["Not cold. Teeth talk alone.", "Hands in armpit. Good place.", "Ear fall off? Check. No.", "Me hop. Hop warm.", "Nose drip. Drip go hard."],
    old: ["I am not cold. I always stand like this.", "The bucket has grown a lid overnight.", "Sleeping between two sheep is no shame.", "My fingers answer slowly today.", "Who left the door? Who left the door?",
      "Put your hands in the dough. It is warm.", "The trees crack at night like knuckles.", "Two shirts, two cloaks, and one cold nose."],
    late: ["I can see what I'm saying.", "I'm wearing everything I own. Hello.", "The stove knocks, but nobody comes in.", "I said it was fresh. I've stopped saying it.", "The key won't turn. Breathe on it.", "Only came out to look at the thermometer."]
  });

  /* ------------------------------------------------------------ the year going around */
  G.chat('spring', {
    early: ["Green poke out. Hello, green.", "Snow go. My rock back.", "Bear wake. Me walk other way.", "Nose run. Flower fault.", "Sun stay long. Who ask nice?"],
    old: ["One warm day and I believe everything.", "The swallows are back and want their beam.", "I did my part. The rest is up to the mud.", "The old plum has decided to try again.", "The calves run in circles for no reason.",
      "Put your hand on the ground. It is awake.", "What the snow hid is now mine to pick up.", "I walked out without a cloak. We will see."],
    late: ["They've put the chairs out. In coats, but out.", "My winter coat went to the attic. It'll snow.", "Is that a crocus or a candy wrapper?", "I bought seeds again. I know what happens.", "The tree on the corner went first. Show-off.", "I opened the window and spring sneezed."]
  });
  G.chat('summer', {
    early: ["Berry red. Mouth red. Not me.", "Fly love me. Me not love fly.", "Day so long. Me nap twice.", "Grass taller than small ones.", "Night warm. No roof. Good."],
    old: ["The day has more evening than it needs.", "Hay in my shirt, hay in my soup.", "That fly has been with me since breakfast.", "You could walk across the river on the ducks.", "We eat outside until somebody gets stung.",
      "Cherry stones on the path. I know who.", "My nose has peeled twice since the lambs.", "Sleep? It is still light. Ask the crickets."],
    late: ["The ice cream lost. It was never a fair race.", "The tomatoes have stopped asking permission.", "There's sand in the bed. I wouldn't change it.", "Nobody's answered a letter in weeks.", "I own one hat, and it's at the lake.", "We said early start. It's eleven, in sandals."]
  });
  G.chat('fall', {
    early: ["Me hide nut. Me forget nut.", "Leaf on head. Me tree now.", "Geese go. They not ask me.", "Dark come early. Not invited.", "Bear fat. Good for bear."],
    old: ["The geese are off. Safe road, noisy ones.", "I swept there. The tree watched me do it.", "The mushrooms are out. Tell nobody where.", "Who tells the wasps that it is over?", "The light comes in low and finds the dust.",
      "One more apple, the one out of reach.", "Count the apples. Then count the children.", "Jars full, wood stacked. Now it may come."],
    late: ["That leaf waited until I'd put the rake away.", "First smoke of the year. Somebody gave in.", "Sweater weather. The moths were here first.", "I have a pocket full of chestnuts again.", "Nobody told the roses. Look at them.", "I kicked through every pile on the street."]
  });
  G.chat('winter', {
    early: ["Fur, fur, fur. Me not bend.", "Eat old nut. Think of berry.", "River hard. Me walk on river.", "Long night. Same story. Good.", "How many sleep until green?"],
    old: ["The ants were right about everything.", "Nine logs. Eight, if I am weak.", "I can hear the turnips running out.", "We know each other's stories by now. Go on.", "The cow is the warmest of us all.",
      "Down in the ground it is already working.", "Every coat in the house is on the bed.", "It is dark before I have finished yawning."],
    late: ["The sun had other appointments, apparently.", "I've named the icicle. That was a mistake.", "My plants and I lean toward the window.", "Tea, then tea, and after that we'll see.", "Who ate the last jar of summer?", "Evening starts while I look for my gloves."]
  });

  /* ------------------------------------------------------------ the land underfoot, and who else is there */
  G.chat('river', {
    early: ["Water look like me. Wet me.", "Fish look up. Me look down.", "Stick swim. Rock not swim.", "Flat stone. Hop, hop, gone.", "Put foot in. Foot gone cold."],
    old: ["The ducks are deciding something. Still.", "One bucket, and it does not even notice.", "The water was over there when I was small.", "Skipped it five times. Nobody saw.", "An eel gave me a look. I gave it back.",
      "I come here to be looked at by frogs.", "It never once asked how my day was. Good.", "The stepping stone I like has moved again."],
    late: ["I could watch that water not need me all day.", "One boot in the reeds. Somebody hopped home.", "It's higher than yesterday. Or I'm shorter.", "Everybody comes here to think and eats a bun.", "I threw in a coin. I'd like it back now.", "The ducks have the right of way. They know it."]
  });
  G.chat('sea', {
    early: ["Big water. Nobody drink it.", "Taste. Ptui. Who salt this?", "Water come. Water change mind.", "Where other side? No side.", "Crab walk wrong. Me tell crab."],
    old: ["So that is where all the rivers were going.", "It has been breathing like that all night.", "The gull wants my bread more than I do.", "There is sand in places I had forgotten.", "They say it ends. None of them has been.",
      "Every wave says the same thing and means it.", "If I stand still, the sand buries my feet.", "Salt on my lips, and I have not cried today."],
    late: ["I told it my troubles. It went out.", "That ship's been the same size since noon.", "I brought a book and read one page of waves.", "One more shell. My pockets disagree.", "The tide took my sandal. We're negotiating.", "Everybody sits facing the same nothing."]
  });
  G.chat('hills', {
    early: ["Goat stand on nothing. How?", "Me shout. Hill shout same.", "Up, up. Why up? Now down.", "Rock look like uncle.", "Me up. World small. Good."],
    old: ["I shouted my name. It came back older.", "From up here I cannot see a single chore.", "The sheep go up quietly. I have remarks.", "One more bend. I have said that for a while.", "My house is as big as my thumb from here.",
      "Every stone here has its own lizard.", "That is our smoke. I can almost smell it.", "The hill was not this high last summer."],
    late: ["The view's behind me. I'm looking at my shoes.", "Somebody carried a bench up here. Thank you.", "You can see the whole town not noticing.", "I packed three sandwiches for one hill.", "The map says gentle slope. The map lies.", "My ears popped. The cows didn't look up."]
  });
  G.chat('woods', {
    early: ["Tree, tree, tree, me, tree.", "Who snap stick? Oh. Me.", "Wood look at me. All of it.", "Same tree. Same tree. Me lost.", "Moss soft. Moss my friend."],
    old: ["If that is the same birch, I am in trouble.", "The woods go quiet when I come in. Go on.", "Two mushrooms. One of them is lying.", "I fell out of that tree once. We both lived.", "It is always evening under the firs.",
      "Something with antlers was here before me.", "Nothing in here has ever been swept.", "Every path in here was made by a deer."],
    late: ["There's a heart carved here. And a correction.", "I came for quiet. The woodpecker didn't.", "That tree was here before the word for it.", "Half a sandwich on a log. For whom?", "My hat belongs to that branch now.", "No lamps, no bells, and a beetle going by."]
  });
  G.chat('meadow', {
    early: ["Grass tickle. Grass start it.", "Cricket stop. Cricket see me.", "Butterfly sit on me. Not move.", "Lie down. Sky very close.", "All small. All busy. Me big."],
    old: ["I sat down for a moment. The ants objected.", "Something in here is singing with its knees.", "Lie flat, and nobody can find you for work.", "The cows have eaten around the thistle again.", "Which of you smells like that? You? You.",
      "My knife is in here. The grass is not telling.", "The grass is flat here. A deer had a nap.", "Cut it tomorrow. The larks are still in it."],
    late: ["That cloud's a duck. Now it's an uncle.", "I've been lying on my glasses.", "The bees don't know it's Sunday.", "Somebody could build here. Nobody tell them.", "My coat is full of burrs. We're together now.", "Grass stains. Worth it. Ask the trousers."]
  });
  G.chat('path', {
    early: ["Foot, foot, foot. Still path.", "Who make path? Many foot.", "Stone in path. Same stone. Ow.", "Short way long today.", "Go there? Go there. Why there?"],
    old: ["My grandmother walked this rut into the hill.", "This is the shortcut. It takes longer.", "I met nobody, and we had a good talk.", "My shoe has opened its mouth. Not now.", "Somebody has put a flat stone where it is wet.",
      "There is the puddle that is never dry.", "The sheep went left. They know something.", "My feet know the way. I only come along."],
    late: ["I've left the stove on. No. Yes? No.", "There are tulips around the pothole now.", "Twelve lampposts. I always count. Why?", "My feet turned toward my old address.", "Wrong street, nice doors.", "I took the long way. Nobody's timing me."]
  });
  G.chat('fireside', {
    early: ["Fire pop. Me jump. All laugh.", "Front hot. Back cold. Turn.", "Smoke like my face. Go away.", "Me look. Fire look. No talk.", "Fire eat wood. Good belly."],
    old: ["Whoever moves first has to fetch the wood.", "That log was a good chair until yesterday.", "I was not asleep. I was watching it closely.", "It has a town in it, if you look low down.", "One side of me is done.",
      "Everybody tells the truth to a fire.", "There is an onion in there. I can wait.", "Leave the coals. They know tomorrow's bread."],
    late: ["The poker's mine. Nobody touches the poker.", "I own a lamp, and here I sit with the fire.", "I'm on page nine. I was on page nine at six.", "It sounds like someone folding paper.", "My socks are steaming. That's a good sign.", "One more log. That was the last one, too."]
  });
  G.chat('feed_fire', {
    early: ["Eat, fire. Eat.", "Here. Stick. More later.", "Fire hungry. Like me.", "Not my hand. Stick. Good.", "You eat, we warm. Good deal.", "Big one for night.", "Smoke go left. Me go right.", "Mine. Mine. Yours. Mine."],
    old: ["It eats more than all of us together.", "One for supper, one for the dark.", "Small ones first, or it sulks.", "Lay it across, not on top. Across.", "My turn again. It is always my turn.", "If it spits at me, it gets the wet one.", "There. Now it owes me an evening.", "Tomorrow somebody else feeds you."],
    late: ["That was the good wood. Too late.", "It ate the chair leg. It was a bad chair.", "Nobody told me there'd be a schedule.", "One more, and then I'm off duty.", "I didn't get up. I was standing anyway.", "Look at it. It has no manners at all."]
  });
  G.chat('light_fire', {
    early: ["Turn, stick. Turn, turn.", "Smoke. Smoke. Where fire?", "Hands hot. Wood cold. Why?", "Come out. We know you there.", "Blow. Cough. Blow.", "Last time, two breaths. Now?", "No rain now. Please, no rain."],
    old: ["It smokes. That is not yet a promise.", "Dry moss, dry stick, and nobody talks to me.", "If I stop now, I begin again.", "Stand there. No, there. You are my wall.", "I saw a spark. It saw me, too.", "Who let it go out? I am only asking.", "My father did this in ten turns. He said."],
    late: ["There's a trick to it. I forgot the trick.", "People did this every day once. Every day.", "I'm blowing. It's blowing back.", "Nobody look at me until it burns.", "My hands smell like a whole winter.", "It was smoking a second ago. I have witnesses."]
  });
  G.chat('fire_low', {
    early: ["Fire small now.", "Who go? You go.", "Red eyes in ash. Look.", "Fire sleepy. Wake it.", "Me sit closer. Still cold.", "No more stick? No more stick."],
    old: ["Somebody should get up. Somebody else.", "It wants wood, and I want to sit.", "There is still something red in there.", "The woodpile is shorter than the evening.", "I brought the last one. I remember it well.", "When it hums like that, it is asking.", "One breath more, and it is only a warm spot."],
    late: ["If we all look at it, somebody will go.", "I'll go when this story is over.", "It's down to the quiet part.", "We're out of wood, and nobody says it.", "Three of us, and one log. Who's hungry?"]
  });
  G.chat('fire_out', {
    early: ["Fire gone. Where?", "Ash. Cold. Ash.", "Who sleep? All sleep.", "Black stick. Good for draw.", "Now dark. Who there?", "Poke. Nothing. Poke."],
    old: ["Ash to the elbow, and not one spark.", "Yesterday it was here, and very much alive.", "I told you to look at it. I told me, too.", "Somebody has the drill. I have the blisters.", "Without it, the evening has no middle.", "We had one, and we were not grateful."],
    late: ["Whose turn was it? There was a list.", "Good for the roses, at least.", "It went out while we were discussing it.", "And now everybody is looking at me.", "I can see my breath. That's never good."]
  });
  G.chat('shade', {
    early: ["Shade walk. Me walk after.", "Move, ant. We share.", "Best place. Bird above. Hm.", "Tree make dark. Cool dark.", "Here good. Sun, stay there."],
    old: ["Whoever planted this one was thinking of me.", "My work is over there. I can see it fine.", "Another acorn. I can take a hint.", "The shade was here. I was here. It left.", "Cool as the inside of a jug.",
      "This is where I would be if I were a cow.", "Leaves above, roots below, me in the middle.", "The dog had it first. I asked him nicely."],
    late: ["A hat is only a tree you have to carry.", "Everybody discovers this tree in the heat.", "Sunlight in coins all over my shirt.", "The tree's doing all the work. Let it.", "This bench is spoken for until further notice.", "I've planted myself. Don't move me."]
  });
  G.chat('flowers', {
    early: ["Smell. Achoo. Smell more.", "Pretty. Not eat. Small eat.", "Bee in there. After you, bee.", "Flower open. Who knock?", "Red one. Look at you, red one."],
    old: ["Nobody asked you to, and look at you.", "The poppies are in my barley. I let them.", "They come up where they like, like my aunt.", "I was going to pick you. Now I cannot.", "One day it is open, and that day I had work.",
      "Blue. What do you need blue for?", "That is a weed. A very good one.", "I put one in my hat. Only the bees noticed."],
    late: ["I've killed three of these. This one's brave.", "Bought for nobody. They're for the table.", "It's growing out of the wall. Out of a wall.", "These get watered. I've never seen by whom.", "Smells like my grandmother's hallway.", "The rose won. I'm out of bandages."]
  });
  G.chat('birds', {
    early: ["Me sing. Bird leave.", "Bird say same thing. We know.", "Small bird, big shout.", "Up there. What you see? Me?", "Bird look. Me no have seed."],
    old: ["One song, all day, and proud of it.", "The crows stopped talking when I came.", "They sit on the scarecrow to eat. On it.", "A nest in my good basket. So it is theirs.", "Something up there has very good aim.",
      "The stork looked in and thought better of it.", "Swallows low. Bring in the wool.", "The young ones fell out, and then they flew."],
    late: ["That pigeon walked past me like a landlord.", "I fed one. Now I have thirty.", "They're all on the fence, like a tune.", "That starling does the kettle. I got up twice.", "A sparrow ate from my plate. We split it.", "That blackbird started at four. In the dark."]
  });
  G.chat('see_animal', {
    early: ["Look. {animal}. Look look.", "Go, {animal}. Me not hungry.", "Shh. {animal} think. Me too.", "Me stop. {animal} stop. Now?", "That {animal} look like you."],
    old: ["That {animal} saw me long before I saw it.", "Do not mind me, {animal}. I live here too.", "We looked at each other, the {animal} and I.", "Quietly. The {animal} has not decided yet.", "I would tell that {animal} anything.",
      "Nobody tells the {animal} to wash.", "One {animal}, in no hurry, crossing my path.", "I have nothing for you. It knows. It stays."],
    late: ["No, {animal}, this is not your sandwich.", "I had a speech ready. The {animal} left.", "The {animal} looked up, judged me, went on.", "Nobody move. There's the {animal} again.", "Stared down by some {animal}. Before lunch.", "It was here first. I'll walk around."]
  });
  G.chat('stump', {
    early: ["Sorry, tree. Me cold then.", "Tree gone. Good sit now.", "Bird come back. No tree. Hm.", "Foot of tree stay. Stubborn.", "Rings. Many. Old, old, old."],
    old: ["Somewhere there is a table that was you.", "It was older than our oldest, and I was quick.", "I still walk around it as if it were tall.", "We were told to leave one. We left this.", "There. A green one is coming up beside it.",
      "The light here is new. The ferns approve.", "There was shade here. Now there is a chair.", "Nutshells. A squirrel had this seat first."],
    late: ["Funny how much sky a tree was holding.", "My whole childhood was up there. Up where?", "It was in the way, they said. Of what?", "Each ring's a year. This thin one was hard.", "Mushrooms have opened a shop on it.", "Nobody remembers who decided that."]
  });
  G.chat('old_house', {
    early: ["Grass on roof. Goat want up.", "Who sleep here before?", "Mouse live here first.", "Old hut. Smell of old fire.", "Hut lean. Me lean. Same now."],
    old: ["The notches on the post stop at this height.", "This door knows more names than I do.", "The roof sags like an old cow.", "They built it by eye. One eye, I think.", "My grandfather carried that beam. He said so.",
      "Three families have burned soup in there.", "The step is worn on the side of the well.", "It leans toward the neighbor. They get on."],
    late: ["Four coats of paint, and the first was green.", "That gutter has been temporary for years.", "The ivy holds that wall up, I'm fairly sure.", "Nobody builds a crooked window anymore. Pity.", "Somebody loved that awful color once.", "I'd buy it tomorrow. With what, I don't know."]
  });
  G.chat('smell_food', {
    early: ["Nose say left. Feet go left.", "Me friend. Me always friend.", "Belly hear that. Belly up.", "Smell. Stop all. Smell.", "Somebody cook. Somebody good."],
    old: ["Onions. Somebody has remembered onions.", "I was on my way somewhere else. I was.", "I will only ask how they are. At length.", "They have burned it a little. Just right.", "My mother used that herb. Which was it?",
      "That is not our pot. I can change houses.", "Bread. I could find that house blind.", "If the wind turns, I am lost. It turned."],
    late: ["Cinnamon. Who's home, and are they lonely?", "I'm following a pie. Don't wait for me.", "I had dinner. That was before this smell.", "The bakery does that on purpose.", "Garlic, three doors down. I'm only human.", "Second floor, left. That's a stew with wine."]
  });
  G.chat('after_disaster', {
    early: ["Ground, you done? You done?", "Hut here before. Here. Here?", "Hand still shake. Stop, hand.", "Find flute. Flute still sing.", "Build again. First sit."],
    old: ["The cups are whole. The house is not.", "I keep walking around a wall that is gone.", "The neighbors brought soup. Theirs fell too.", "First the door. A door is nearly a house.", "I found the other shoe. It was in the tree.",
      "Every noise, and we all look up.", "The dog will not go in yet. Nor will I.", "Hand me that. And that. No more talking."],
    late: ["I swept the floor. There's no roof, but still.", "There was a portrait in our hedge. Smiling.", "We're fine. We say it to everyone. We're fine.", "The mailman came. Just like that. Mail.", "I jump when the kettle does.", "Somewhere under there is my good pan."]
  });

  /* ------------------------------------------------------------ the body, which has opinions */
  G.chat('hungry', {
    early: ["Belly talk. Rude belly.", "That rock look like food.", "One nut. Me and one nut.", "Me dream meat. Wake. No meat.", "When eat? Now eat? Now?"],
    old: ["I know three soups by heart. None is here.", "My stomach is telling the whole field.", "I could eat that hat. Is it wool?", "Talk to me about anything but bread.", "I am not counting the beans. Eleven.",
      "There was a heel of bread here. Was.", "An early supper is also a supper.", "I have tied my belt one knot tighter."],
    late: ["I've looked in the cupboard four times now.", "Dinner's at seven. It's been five for an hour.", "If nobody claims that pear in one minute.", "I'm fine. I only shouted at a spoon.", "That was a cracker. That was not lunch.", "Everything sounds like frying today."]
  });
  G.chat('thirsty', {
    early: ["Lick leaf. Small drink.", "Tongue dry. Tongue like bark.", "Water far. Spit near.", "Where river? Me hear river.", "Mouth full of sand. No sand."],
    old: ["That puddle and I have both seen better.", "My tongue has turned to wool.", "Not the pond. The pigs were in the pond.", "I should have gone when the jug was half.", "The well is near. It was nearer this morning.",
      "My spoon stuck to my lip.", "Water. Beer. Milk. I am not proud.", "I dreamed of the spring, and it was shut."],
    late: ["First fountain I see, I'm moving in.", "Salted nuts. I knew it. I ate them all.", "Coffee doesn't count, my aunt says. It counts.", "The glass by my bed. I can picture it.", "I keep licking my lips like a lizard.", "Who talks this much without water? Me."]
  });
  G.chat('tired', {
    early: ["Legs say no. Legs win.", "Sit. Only sit. Now lie.", "Eyes heavy. Who put stone?", "Yawn. Now you yawn. Good.", "Me sleep standing. Like tree."],
    old: ["I bent down for my shoe and stayed there.", "Even my hat is heavy.", "If I blink slowly, do not wake me.", "Who made the day so long and me so short?", "One more. That was the one. No more.",
      "My arms hang there like wet cloaks.", "I would lie down, but I would stay down.", "I have yawned at the neighbor twice now."],
    late: ["I've put salt in my tea. And drunk it.", "My coffee is asleep too.", "Bed. I'm thinking of you, bed.", "I waved at my own reflection. Politely.", "I've read the same line five times. It's good.", "Yawned in the meeting. With sound."]
  });
  G.chat('just_up', {
    early: ["Face stuck. Leaf on face.", "Who me? Ah. Me.", "Dream go. Come back, dream.", "Arm still sleep. Wake, arm.", "Sun in eye. Good aim, sun."],
    old: ["I was winning something. Then I woke up.", "One leg is awake. We start with that.", "Do not ask me yet. Ask me by the well.", "My shirt is on backward. So is the day.", "The blanket has me. Go on without me.",
      "There is straw in my hair. There always is.", "I got up. Nobody can take that from me.", "What day is it? Then why am I up?"],
    late: ["I've got a pillow printed on my face.", "That's not my slipper. That's not a slipper.", "Good morning, I said, to the coat rack.", "Who set that alarm? I want a name.", "My hair's had a better night than I have.", "I'm up. The rest of me is on its way."]
  });
  G.chat('cannot_sleep', {
    early: ["Eyes shut. Head walk.", "All snore. Me listen. Unfair.", "Turn. Turn. Leaf loud.", "Me count star. Now more wake.", "Night, hurry."],
    old: ["A mouse. One mouse. With heavy shoes.", "I counted sheep. One is missing. Now I am up.", "Sleep went past the door and did not stop.", "What I said to the neighbor. Why did I say it?", "I know every stick in that roof by now.",
      "I have turned over so often I am dizzy.", "All this time, and not one use for it.", "The straw knows every thought I have."],
    late: ["One sheep refused to jump. We're all waiting.", "Did I lock it? I locked it. Did I lock it?", "Three o'clock. My list has grown a list.", "The pillow has no cold side left.", "I'm composing a letter I'll never send.", "The house clicks. Houses click. Go to sleep."]
  });
  G.chat('sick', {
    early: ["Me hot. Me cold. Pick one.", "Belly bad. Berry lie to me.", "Nose river. Nose big river.", "Head hot. Put stone on head.", "Not touch. You get it too."],
    old: ["Tell the beans I am not angry with them.", "My voice went out and left the frog in.", "Onion on my chest, garlic on my feet. Dinner.", "I sneezed, and the hens moved out.", "Everyone brings a cure. I smell of them all.",
      "Leave the bucket where it is.", "The roof is breathing. No. That is me.", "My head is a pot with the lid on."],
    late: ["Don't come in. Put the toast down and run.", "I never get ill, I said. On Monday.", "Soup at ten, soup at two. I'm mostly soup.", "I've used every handkerchief and one sock.", "Everything tastes like the spoon.", "A hundred and one. Write that down for me."]
  });
  G.chat('well_again', {
    early: ["Me stand. Look. Me stand.", "Nose work again. Oh. Fish.", "Food taste like food.", "Legs thin. Legs mine. Go.", "Head quiet now. Good head."],
    old: ["I would like to be scolded again, please.", "They have moved the spoons while I lay there.", "Cabbage. I never thought I would miss cabbage.", "So the world went on without me. Hm.", "The bed has kept my shape. It can keep it.",
      "I finished the bowl. Somebody tell my aunt.", "My legs are as new as a calf's.", "I walked to the gate and back. And back."],
    late: ["Don't hover. All right, hover a little.", "I took the stairs. Nobody clapped.", "I can taste the toothpaste. Hello, world.", "I've missed nothing. I've asked everyone.", "My trousers are bigger. One good thing.", "I slept all night, like somebody in a story."]
  });
  G.chat('hurt', {
    early: ["Here hurt. Here. Here not.", "Red come out. Go back in.", "Not cry. Eye wet by self.", "Big ow. Now small ow. Good.", "Blow on it. Again. Again."],
    old: ["It will leave a mark. I need a better story.", "I looked at it once. That was enough.", "It only hurts when I do anything.", "I know. I was told. I was told twice.", "The left one will have to do the work alone.",
      "Do not make me laugh. It pulls.", "I have a hole in me, and they bring me soup.", "Wrap it tight. No. Not that tight."],
    late: ["It itches. That's good, they say. It itches.", "I'm limping on the wrong leg. Never mind.", "They said it would be sore. They were right.", "The bandage is bigger than the cut. Good.", "I held ice on it until my hand hurt too.", "It's blue. This morning it was only purple."]
  });
  G.chat('old_bones', {
    early: ["Knee say rain. Knee right.", "Up on three. One. Two. Two.", "Once me run. Deer remember.", "You run. Me know where to sit.", "Back make noise like stick."],
    old: ["The left knee says rain. The right knee lies.", "While I am down here, what else needs doing?", "I am not slow. I am looking at everything.", "I have named the one in my hip. We get on.", "My hands remember how. They just want time.",
      "I used to jump this ditch. It has not changed.", "I grunt when I sit. It helps the chair.", "Each winter puts another stone in my shoe."],
    late: ["My knee's been right more than the paper.", "I came upstairs for something. It can wait.", "I've got a pill for Tuesdays.", "Getting up is a project now. With stages.", "They print everything smaller. It's a plot.", "There's a bench of mine in every street."]
  });

  /* ------------------------------------------------------------ moods. Nobody says its name; they say what they are doing instead */
  G.chat('bored', {
    early: ["Look at rock. Rock look back.", "Stick. Still stick.", "Day big. Nothing in it.", "Me count ants. Ants finish.", "Hum. Hum. Stop hum. Hum."],
    old: ["I know what the hens will do next.", "A quarrel would be nice. A small one.", "I told the post a story. It knew it already.", "Something could fall over. Anything.", "A stranger could come now and stay a week.",
      "I have counted the beams. They are all there.", "I am teaching this straw to bend.", "I swept it twice. The second time for fun."],
    late: ["I've alphabetized the spices. Both of them.", "I've read the soap box twice. It ends well.", "Even the fly has left.", "It's only ten past. It was ten past before.", "I rearranged the chairs. Now they face me.", "I'd welcome a letter. Even a bill."]
  });
  G.chat('happy', {
    early: ["Me skip. Nobody see. Skip.", "Face go up by self.", "Me hug tree. Tree not mind.", "Me sing. No word. Big sing.", "Nut good. Sun good. You good."],
    old: ["Nobody talk. I want to keep this a moment.", "I greeted the same neighbor twice. On purpose.", "I gave the last plum away and did not mind.", "Look at this stone. No, look at it.", "Even the mud is a good brown today.",
      "I caught myself whistling at the turnips.", "The bread rose and nobody stepped on a rake.", "If somebody asks, nothing happened. It did."],
    late: ["I took the stairs two at a time. Down, too.", "My hat's on wrong and I'm leaving it.", "I've forgotten what I was worried about. Wait.", "Somebody saved me the window seat.", "I hummed through the whole line at the baker.", "I let three people go ahead of me. Gladly."]
  });
  G.chat('sad', {
    early: ["Rain in eye. No rain.", "Sit. Not talk. Sit with me.", "Food there. Me not go.", "Stone in chest. Not see it.", "Good stone in hand. No help."],
    old: ["I sat in the stable. A cow does not ask.", "I let the soup go cold. It was good soup.", "Nobody has told the flowers.", "I went to the well without the bucket.", "Do not be kind to me just now.",
      "It is the smoke. It is always the smoke.", "Talk about something. The roof. Anything.", "I folded the same cloth four times."],
    late: ["My coat's still on. I've been home an hour.", "I've been stirring this for a while now.", "Somebody whistled that song. Of all days.", "I said I was tired. That's what one says.", "Onions. I'll say it was onions.", "I walked to the end of the street and stood."]
  });
  G.chat('lonely', {
    early: ["Who there? Nobody. Come in.", "Say hey. Hear hey. Only me.", "Two stone for sit. One me.", "Me talk to rock. Good rock.", "Hello, foot. How you?"],
    old: ["I left the door open. For the air.", "I cooked for four again. It will keep.", "I lent out my rake so somebody must come back.", "The well has heard everything about me.", "I know my own footsteps too well.",
      "If somebody laughs over there, I look up.", "It is a big bench for one.", "I say good night. The pot says nothing."],
    late: ["I let the salesman finish. And start again.", "Table for one, by the window, so I'm two.", "I know the neighbor's laugh through the wall.", "The doorbell works. I checked. It works.", "I took the long line. People talk in it.", "I bought the small loaf. It still goes stale."]
  });
  G.chat('afraid', {
    early: ["You go first. Me hold you.", "Not look. Not there. Look.", "Big stick. Bigger stick?", "Small noise. Big me. Small me.", "Heart run. Feet wait for word."],
    old: ["Whoever is there: I have a very big brother.", "I am breathing as quietly as I can. Hear it?", "Hold the light higher. Not that high.", "It was a branch. We are agreed, a branch.", "It is nothing. Walk a little faster.",
      "Say something. No, not that.", "I only came back for my hat.", "That is my heart. I thought it was a drum."],
    late: ["My hands are fine. It's the cup that shakes.", "Why is the door open a little? Why a little?", "I've counted us. I'm counting us again.", "If I don't look outside, it isn't happening.", "Breathe in. Now the other thing.", "I'm not frightened. I'm holding this lamp."]
  });
  G.chat('guilty', {
    early: ["Not me. Nobody ask. Not me.", "Me put back. Small bite gone.", "Bird look at me. Bird know.", "Me eat last one. Shh, stone.", "You look sad. Me look at feet."],
    old: ["The dog was blamed. I let the dog be blamed.", "I said it, and now it is out there walking.", "They thanked me. That was the worst of it.", "I took the bigger half. Halves have no bigger.", "I owe a sack of barley and a sorry.",
      "If they had shouted, I would sleep better.", "I will mend it before anybody counts them.", "I walk around by the pond so as not to meet."],
    late: ["I forgot their plants. I've bought new ones.", "I wrote sorry. Then the weather. Then sorry.", "I said I never got the letter. It's here.", "They'd have understood. That's the trouble.", "I laughed along. I shouldn't have.", "It was only a small lie. It's grown since."]
  });
  G.chat('proud_day', {
    early: ["Big me today. Low branch, ow.", "Me did that. Ask anybody.", "Hands, you good. Both.", "Look. No. Look more.", "Tell hill. Tell river. Me did."],
    old: ["Nobody has said anything yet. I can wait.", "My mother would have said: hm. A good hm.", "I am trying to look as usual. It is hard.", "Ask me who did it. No, ask louder.", "My hat does not fit today.",
      "My feet are a little off the ground. Look.", "Today the neighbor greeted me first.", "I did not say much. I said it twice."],
    late: ["Go on, ask me how my day was.", "I've told three people. The third was a cat.", "I'm being modest. Can you tell? I can't.", "I've put today in the calendar, in ink.", "I'm taking the long way home. Past everyone.", "My handshake was a little too long, I think."]
  });
  G.chat('jealous', {
    early: ["{x} fast. Deer faster.", "{x} sing. Rain come.", "Why {x}? Why not me?", "Me also have hair, {x}.", "Everybody say {x}. Hm."],
    old: ["I am glad for {x}. Look how glad I am.", "{x} has such luck. I have such a hoe.", "They asked {x} to sing. I can sing.", "{x}'s wall is straight. So is a stick.", "If I had {x}'s roof, I would sing too.",
      "{x} smiled at everybody. I counted.", "{x} got the seat by the fire. Again.", "What did {x} say? No, do not tell me."],
    late: ["{x} ran here. For fun. In the rain.", "That's {x} laughing. At whose joke?", "Of course {x} is good at this too.", "{x}'s garden? Lovely. Very. Too green.", "Not that I count. {x} nine, me two.", "That was my idea. Ask {x}. No, don't."]
  });
  G.chat('angry', {
    early: ["{x} eat my nut. My nut.", "No talk, {x}. You hear?", "Kick rock. Ow. Not rock fault.", "Grr. Grr. Now better. Grr.", "{x} say sorry first."],
    old: ["I am calm. Look how calm I put this down.", "I thought of the right answer just now. Now.", "I will forgive {x}. After the harvest.", "If {x} asks, I have moved away.", "{x} knows what for. And if not, worse.",
      "I have a word for {x}. A short one.", "That was not the wind. I shut the gate.", "And the next time, I will say even less."],
    late: ["Dear {x}. Not dear. Just {x}.", "I've won this argument four times in my head.", "It was never about the spoon, {x}.", "I'm over it. I've been over it for years.", "{x} said fine. You know that fine.", "I'm not slamming it. It's a heavy door."]
  });
  G.chat('thankful', {
    early: ["{x} carry me. Me heavy.", "My good stone. For {x}.", "{x} stay whole night.", "Not forget this, {x}.", "{x} find me. Dark hole."],
    old: ["{x} says it was nothing. It was a roof.", "I never said thank you. I will bring eggs.", "Somebody stacked my wood. I know those hands.", "When I fell, {x} did not laugh. Much.", "{x} came before I had asked.",
      "I owe {x} a cheese. A big one. Two.", "The warm seat is for {x} from now on.", "If {x} needs a back, here is mine."],
    late: ["{x} sat by me. Didn't say cheer up.", "It was never on {x}'s way. Not once.", "The pie says it better, {x}. It's flat.", "{x} knew how I take my tea.", "I'd be in that ditch yet, but for {x}.", "I know it was {x} who fixed the gate."]
  });
  G.chat('love', {
    early: ["{x} look. Me hit tree.", "{x} there. Look busy.", "Wash face. {x} come.", "Last berry. For {x}.", "{x} name taste good."],
    old: ["{x} asked how I was. I said: goats.", "All my errands go past {x}'s door.", "Nobody sit there. {x} sat there.", "The flour is everywhere. {x} looked in.", "I would know {x}'s walk in any fog.",
      "Nine spoons I carved, and none good enough.", "I have washed my neck. Let it rain now.", "I had it all ready to say. Then: {x}."],
    late: ["I've ironed a shirt to buy milk. Just in case.", "{x} said enjoy it. I said you too.", "I've taken up rowing. {x} rows.", "{x} wrote. About a ladder. I kept it.", "My umbrella's big enough for two. Just saying.", "{x} forgot a scarf. I've had it a week."]
  });
  G.chat('couple', {
    early: ["{x} foot cold. My leg.", "Half for {x}. Almost.", "Where {x}? Ah. There.", "{x} warm. Me move in.", "{x} here. Cave good."],
    old: ["Good night, I say. Now {x} will talk.", "{x} is telling the hens about me.", "{x} hides the honey. Behind the salt.", "We plant the beans in two ways. Mine is right.", "That cough. {x} wants to say something.",
      "One of us snores. {x} says it is me.", "{x} moved my stool. I moved it back.", "Whose turn is it with the ashes? {x}'s."],
    late: ["{x} is humming. I'm forgiven.", "We've had this argument longer than the sofa.", "{x} tells me the news. I act surprised.", "There's a note in my lunch. It says: eat.", "{x} said left. So I went right.", "My side of the bed is now the edge."]
  });
  G.chat('miss', {
    early: ["Dust. {x}? No. Wind.", "Me sit where path start.", "Count sleep. Many sleep.", "Path empty. No {x}.", "{x} far. Bed too big."],
    old: ["I sweep the path, in case {x} is on it.", "Do not touch the ham. That is for {x}.", "Everyone far off walks like {x}.", "The stool by the door is still pulled out.", "Things to tell {x}: the calf, the roof.",
      "{x} must be past the third hill by now.", "The moon is over {x} too. Ask it.", "{x} would have laughed at that."],
    late: ["I've left {x}'s mess where it is.", "I called out, I'm home. Habit.", "No letter. The mailman shrugged, kindly.", "It's noon where {x} is. Eat something.", "{x}'s fern looks at the door, too.", "The postcard took longer than the trip will."]
  });
  G.chat('mourn', {
    early: ["Where you go, {x}?", "{x} stone here. Me sit.", "Quiet. {x} sit here.", "Small flower. For {x}.", "Still keep bit for {x}."],
    old: ["I still walk on the left, to leave room.", "{x} would have wanted the crust.", "I kept the hat. It still has a head in it.", "{x} planted that. It does not know.", "I had one more thing to show {x}.",
      "Only {x} knew how that gate shuts.", "Evenings I still listen for the gate.", "I tell {x}'s stories. I do the pauses."],
    late: ["The coat still smells of {x}. Less.", "Sunday. {x} always picked the jam.", "{x}'s other glove turned up today.", "I still walk past {x}'s door on tiptoe.", "People ask less now. That's all right.", "{x} would have hated these flowers."]
  });
  G.chat('expecting', {
    early: ["Shh. Somebody in there.", "Belly kick. Who win?", "Me eat. Small one eat. Fair.", "Not see feet. Feet there?", "Small one sleep when me walk."],
    old: ["You have a foot. I have just held your foot.", "I have swept the corner where you will sleep.", "Girl, say the aunts. Boy, says the rooster.", "It hiccups. I can feel it hiccup.", "Turn over, little one. That is a rib.",
      "I cannot reach my shoes. You will owe me.", "Pickled turnips. Do not ask. Bring them.", "Small shirts. I keep holding them up."],
    late: ["I've packed the bag. And unpacked it. Packed.", "We've painted the room. It's very yellow.", "Three at night, and you're doing somersaults.", "I talk to it in the street. People move over.", "Everyone gives advice. None of it matches.", "The bowl balances on me now. Convenient."]
  });
  G.chat('new_parent', {
    early: ["{x} cry. Now me cry.", "{x} sleep. Not breathe.", "Ten toe. Count again. Ten.", "My nose, {x}. Sorry.", "Who make this? We make this."],
    old: ["Asleep. Is {x} too quiet? Go and look.", "{x} smiled. At me, not at the milk.", "I ran out of songs. I sang the tools.", "{x} has my father's frown. Already.", "Step softly. That board talks.",
      "So small, and already the loudest of us.", "I have not slept since the barley came up.", "My shirt smells of sour milk. I like it."],
    late: ["I can't get up. {x} has my thumb.", "Nobody told me about the tiny fingernails.", "I sang {x} to sleep. No, that was me.", "This shirt is from Monday. I think Monday.", "We tiptoe around the smallest person here.", "You don't need a story. You need a burp."]
  });

  /* ------------------------------------------------------------ the small ones, the half-grown ones, and those who have seen it all before */
  G.chat('child_play', {
    early: ["Me wolf. You run now.", "Stick now snake. Sss.", "Me hide. You see foot? No.", "Mud fish. Eat. Eat it.", "Rock sleep. Shh. Rock baby.", "Me big bird. Me up. Me down."],
    old: ["You are dead now. No, lie down better.", "I am the chief, and the geese are my army.", "One, two, four, nine, I am coming.", "I made a house for a beetle. He moved out.", "You cannot see me. I have my eyes shut.",
      "The bread is mud, but you must say thank you.", "This stick is a horse. It does not like you.", "The step is land. Everything else is river.", "I won. We had not started, but I won."],
    late: ["I'm the doctor. You have eleven bones.", "Pause. My shoe.", "You be the shop. I'll be rich.", "No grown-ups in the tent. Except with cookies.", "This is Potato. He's a horse today.",
      "This box is a ship. That box is also the ship.", "Nobody move. The bear needs his coat.", "Only on the white ones. The others are deep.", "My kite's stuck. It likes it up there."]
  });
  G.chat('child_ask', {
    early: ["Why ow?", "Where me before me?", "Who push wind?", "Fish know it wet?", "Why moon not fall on us?", "Shadow hurt when step on?"],
    old: ["When I am asleep, who is being me?", "Does the goat know it is called goat?", "If the river is leaving, why is it still here?", "Why do old people sit down loudly?", "Where does the fire go when it goes out?",
      "Who was the first one to be called Mother?", "Do worms have a front?", "What does the scarecrow do at night?", "How old is that stone? Older than you?"],
    late: ["Who decided Wednesday?", "Is tomorrow already somewhere?", "How does the mailbox know where Grandma is?", "Do the numbers stop, or do people?", "Why can I feel my tongue now? Make it stop.",
      "If I eat a seed, who's in charge?", "What's under under the bed?", "Where does the light go when you blow on it?", "Were you born old?"]
  });
  G.chat('child_proud', {
    early: ["Me catch frog. Frog let me.", "Me lift. Look. Look. Me lift.", "One tooth out. Me big now.", "Me go there and back. Alone.", "See knot? Me make knot.", "Me tall like that grass."],
    old: ["I can whistle. That was it. That was me.", "I called the pig and it looked at me.", "I stayed awake until I fell asleep.", "This loaf is mine. I pushed the middle in.", "I was not afraid of the geese. They were.",
      "I carried it the whole way. Nearly the whole.", "I washed. Behind one ear, too.", "My tooth fell out and I did not swallow it.", "Now I am as high as the bean pole. On my toes."],
    late: ["I can ride it. I just can't stop it.", "I ate one pea. For everybody.", "I tied them myself. Don't look at how.", "I kept a secret all morning. Want to hear it?", "I'm not small. I'm far away.",
      "I wrote my name. The R is looking backward.", "I swam without the wings. With the wall.", "I made you a picture. That's you. That's rain.", "I know a word you don't. I'm not telling."]
  });
  G.chat('child_bored', {
    early: ["Poke. Poke. Poke.", "Big ones talk. Talk. Talk.", "Me lie down. Me now stone.", "Pull leaf. Pull leaf. Bald.", "Carry me. Legs finish.", "Go home? Here home? Oh."],
    old: ["How long is a while? Is it longer than this?", "Can I go and get into trouble? A small one.", "There is nobody to be the wolf.", "I gave all the hens new names. Twice.", "If I hang upside down, it is still the yard.",
      "Grown people sit there and call it a feast.", "I have looked at everything here once.", "Is it evening? Is it evening now?", "I kicked the stone home. It was a good stone."],
    late: ["Sunday's broken.", "There's nothing to do. No, not that.", "You said five minutes. I've had six birthdays.", "I live on the floor now.", "I counted the tiles. One has a face.",
      "The paper's full. The wall isn't.", "I've finished my book. And the cover.", "What if I push this? What if I only look?", "Even my shadow wants to go home."]
  });
  G.chat('young', {
    early: ["Not small. Not big. What me?", "Me go far one day. After eat.", "Hair here. Hair there. Why?", "Voice go up. Voice go down.", "Me carry alone. Not look."],
    old: ["In my house nobody will ever say: sweep.", "They say I will understand it later. When?", "I am not in love. I just sit here a lot.", "My mother waved. In front of everybody.", "I ate, and I ate again, and I am hungry.",
      "Too old for the swing. I looked around first.", "These sleeves fit me at sowing time.", "I will see the sea, and then I will decide."],
    late: ["I'm not slouching. I'm this shape.", "Nobody has ever felt this. I looked it up.", "I've written a poem. I've buried it.", "I said whatever. I meant quite a lot.", "One pimple, and the whole town has eyes.", "I'm moving out. After dinner. Next year."]
  });
  G.chat('grandparent', {
    early: ["{x} run. Me sit fast.", "Me chew. Then {x} chew.", "Small one of small one. Hm.", "{x} pull hair. Strong.", "{x} have my ears. Hah."],
    old: ["There is a honey cake. {x} knows where.", "I was strict once. Ask {x}'s mother.", "I let {x} win. Then I did not have to.", "I only have one lap. They take turns.", "I carved a duck. A cow, says {x}.",
      "{x} holds my finger. I hold the wall.", "{x} asked if I knew the first goat.", "{x} walks exactly like my brother did."],
    late: ["{x} asked who I was before I was old.", "Bedtime was an hour ago. We're not telling.", "I've got nine drawings of me. I'm purple.", "{x} showed me the buttons. With sighs.", "They've gone home. It's quiet. Too tidy.", "My coat pocket's all peppermints and string."]
  });

  /* ------------------------------------------------------------ what was, what one sees asleep, and what one gets up for */
  G.chat('remember', {
    early: ["Before, no fire. Before, cold.", "Old one hum this. Me hum it.", "Me small then. Hill big then.", "First fish. Me still see it.", "Old rock. Me sit here small."],
    old: ["The winters were harder. Or I was thinner.", "This was all reeds. And one very angry swan.", "Nobody else remembers the yellow dog.", "There was a song about that. Something, plum.", "We slept five in a row and turned on command.",
      "I knew the tree this table was.", "We had one pot, and it had one handle.", "My mother's hands smelled of thyme and smoke."],
    late: ["It smelled of floor wax and wet coats.", "We never locked the door. We had no key.", "I kept the ticket. Row nine. It rained.", "Our street had no name. We said: ours.", "This was a bakery. Before that, a field.", "One bell at six, and we all ran home."]
  });
  G.chat('dream', {
    early: ["Big fish say my name.", "Head go walk. Come back late.", "Me run, run. Legs of mud.", "Me fly. Wake. Not fly.", "Dream good. Who take it?"],
    old: ["The house had one more room. I miss it.", "All my teeth were beans. Good beans.", "I was at my own table and nobody knew me.", "The wolf could talk, and it was polite.", "I was told the answer. It was a boot.",
      "You were there, but as a tall bird.", "I was late, and I do not know for what.", "I had it until I reached for my shoes."],
    late: ["I wrote it down at three. It says: lamp duck.", "There was a door in the sea. It was ajar.", "I apologized to somebody I haven't met yet.", "I took the exam again. In my nightshirt.", "The stairs went on. I stopped for lunch.", "I woke up cross with you. You did nothing."]
  });
  G.chat('wish', {
    early: ["See other side of hill. Once.", "Small one grow. Me see it.", "Old. Me want be old. With you.", "Me make one good thing. Big.", "All belly full. One day."],
    old: ["I want to be missed. Not much. At supper.", "A roof that holds, and somebody under it.", "To make one pot that nobody can explain.", "I would like to hear the sea once. Just hear.", "Someday I will say the right thing in time.",
      "A chair my grandchildren will fight over.", "One field with no stones in it.", "When I am gone, let the pear tree still bear."],
    late: ["A bench with my name on it. Not too soon.", "I want to see whales. I've told nobody.", "One song that somebody hums without knowing.", "To get old enough to be rude in shops.", "A little house, a loud kitchen. That's it.", "I'd like to finish one book. Writing one."]
  });
  G.chat('music', {
    early: ["Bone sing. Dead bone. Sing.", "Foot hear it first.", "Bird stop. Bird listen.", "Again. Again that one.", "Me hit log. Log good. Boom."],
    old: ["I know this one. It gets sad after the geese.", "It has four notes and I have cried at three.", "We play it wrong, the way my father did.", "Even the neighbor is nodding. The neighbor.", "Play the one with the river in it.",
      "When it stops, everyone looks so awake.", "Not so fast. My heart is trying to keep up.", "Tune that, before I love it any less."],
    late: ["The violin is practicing being a door.", "They're playing it for strangers. It's ours.", "I only know the chorus, but I know it loudly.", "I don't dance. This is just my knee.", "Turn it up. No, that's the end.", "It's been in my head since Tuesday. Help."]
  });
  G.chat('dance', {
    early: ["My foot. No, that your foot.", "Jump. Jump. Ground jump back.", "Old one dance. With one hand.", "Round, round. World not stop.", "Dust dance too. Good dust."],
    old: ["The old ones do it with their eyebrows.", "Whose feet are these? They know the steps.", "I only came to hold the cloaks.", "Left, left, right. No, the other left.", "If you fall, fall that way. There is hay.",
      "Hold on. I learned this from a crane.", "My shoes are over there. They gave up.", "One more round, and then carry me home."],
    late: ["One, two, three, sorry. One, two, sorry.", "I have two moves, and you've now seen both.", "Nobody's watching. Why is nobody watching?", "My back will send me a letter about this.", "Slow ones are harder. One has time to think.", "I'll dance when the lamp's lower."]
  });
  G.chat('swim', {
    early: ["Cold. Cold. Cold. Good.", "Fish kiss foot. Not ask.", "No bottom. No bottom. Ah. Mud.", "Me float. Me big leaf.", "Water in nose. Wrong way."],
    old: ["Something touched my leg. It was my leg.", "First the toe. The knee has its doubts.", "Turn around until I am in.", "I swim like a stone with arms.", "Who has my shirt? That goat has my shirt.",
      "It is not cold once you stop feeling it.", "I lie on my back and nobody can ask me things.", "Quiet under there. Not one voice."],
    late: ["The suit shrank. Let's agree the suit shrank.", "I'm in up to the knees. That's swimming.", "My grandmother swam this in a wool dress.", "There's water in my ear. I can hear myself.", "I'll get out when my lips are blue. Bluer.", "Whose towel is this? Mine was blue."]
  });
  G.chat('idle', {
    early: ["Me do nothing. Busy with it.", "Sit. Why? Sit.", "Grass grow. Me watch.", "Scratch. Good. Other side.", "Cloud slow. Me slow. Good day."],
    old: ["I could do that now. I could also look at it.", "Somebody must hold up this wall.", "If they ask, I am checking the fence.", "That beetle has more plans than I do.", "I am waiting for the dough. It is in no hurry.",
      "A straw tastes best when nobody needs you.", "This post has a knot like an owl.", "Nothing swept, nothing mended. Hm."],
    late: ["I'm between two things. Neither has started.", "My to-do list says rest. Twice. Underlined.", "I've wound my watch. That's the day done.", "There's a nice draft here. I'll stay in it.", "I flipped a coin. Then I flipped it again.", "I've been looking for my pen, sort of."]
  });
  G.chat('think', {
    early: ["Why me me?", "Me think. Not poke.", "If no sun, me still me?", "Head full. Need two head.", "Thought big. Mouth small."],
    old: ["Everybody I see had a grandmother. Everybody.", "What if the geese are right, and we should go?", "If I had turned left that day. No. Never mind.", "Does the seed know, or does it just go?", "Who was the first to look at an egg and eat?",
      "My hands know it. My head is still asking.", "Where does a path begin? At which end?", "There was a word for this. A long one."],
    late: ["I've forgotten the question. The answer's yes.", "How many doors have I opened? Roughly?", "If I'd opened that letter, who would I be?", "I'll never know what the cat made of today.", "What if everyone's only pretending to know?", "Thought about it. I'll think about it."]
  });

  /* ------------------------------------------------------------ two of them in passing: what one says, what the other answers.
     x_parent: the parent speaks first, the child answers. x_old_young: the old one first, the young one answers. The others go either way round. x_weather fits any weather. */
  G.chat('x_couple', {
    early: [["You snore.", "Me guard. Loud guard."], ["Cold foot.", "Give. Both."], ["Why you look at me?", "Look at fly. On you."], ["Me bring rock. Pretty rock.", "Cave full of pretty rock."],
      ["Say nice thing.", "You smell less today."], ["Your hair full of leaf.", "Save for bed."], ["We old now?", "You first."], ["Who eat last nut?", "Nut fall in mouth."],
      ["Sit here.", "Here has you in it. Good."], ["You angry?", "No. Face do this."], ["Me lose word. For you.", "Point. Me know."], ["Same cave. Same you.", "Same you too. Hm. Good."]],
    old: [["You moved the salt.", "Last spring. Welcome home."], ["Did you hear what I said?", "I heard that you said it."], ["Does this cloak make me look like my father?", "Only from the front."], ["I let you sleep.", "I let you think so."],
      ["What did you bring me from the woods?", "Myself. And the wrong mushrooms."], ["You are humming. What have you broken?", "The small jug. And then the big one."], ["Whose idea was a fourth goat?", "The third goat's. It was lonely."],
      ["When did we stop holding hands?", "When you had a bucket in each."], ["You have flour on your nose.", "I know. I was waiting for you to see."], ["I married you for your pear tree.", "I know. I planted it for that."],
      ["Say it again.", "The roof is mended."], ["If you go first, who will argue with me?", "I will leave you a list."], ["I thought you liked my soup.", "I like you. The soup I eat."]],
    late: [["Is that my sweater?", "It was. It's happier now."], ["What are you smiling at?", "You're arguing with the jar."], ["I love you.", "What did it cost?"], ["You never said you were cold.", "I sneezed at you for an hour."],
      ["So. Tell me your day.", "It was long. It's shorter now."], ["One of us has to be sensible.", "I did it yesterday."], ["You said you'd fix the shutter.", "I gave it a talking-to."], ["Would you marry me again?", "Same cake?"],
      ["I can't find the thing.", "It's behind the other thing."], ["Listen. The house is quiet.", "Don't say it. You'll wake it."], ["You're reading over my shoulder.", "You turn the pages too fast."], ["Do I still surprise you?", "You ate salad on Tuesday."],
      ["We should go dancing again.", "We should sit down again first."]]
  });
  G.chat('x_friends', {
    early: [["You. Old stick.", "You. Old mud."], ["Me have secret.", "All know. You talk in sleep."], ["You have food?", "Me come ask same."], ["Smell me. Bad?", "Stand there. No. There."],
      ["Bear come, you help?", "Me help. From tree."], ["Me lend you good stone. When?", "What stone?"], ["We friend long?", "Since you fall on me."], ["Back itch. Here.", "Bear use tree for that."],
      ["Me fall. You see?", "Me see. Fall again?"], ["Good sit.", "Good sit."], ["Race to rock.", "Rock far. Race to sit."], ["Why laugh?", "You walk like duck. Good duck."]],
    old: [["I kept your secret.", "Good. Which one was it?"], ["You look terrible.", "You look like my best friend. Sit."], ["What are you thinking about?", "Whether you will share that."], ["How long have we known each other?", "Two hats. Three, counting the lost one."],
      ["Do you remember the night with the pig?", "I still cannot look at that pig."], ["Say something wise.", "Your sleeve is in the soup."], ["If I ever get rich, you get half.", "Half of what you have now is my rake."],
      ["Why are you limping?", "I am sharing your limp. It looked heavy."], ["Tell me I was right.", "You were loud. That is near it."], ["You came late.", "I came. Count that first."],
      ["Shall we do something foolish?", "Again? My knee is not done with the last one."], ["You still owe me a ladder.", "You still owe me the wall it broke."], ["I was just speaking of you.", "That explains my ears."]],
    late: [["You look rested.", "I look ironed. It's different."], ["Let's not talk about work.", "Good. So, at work today."], ["You haven't changed a bit.", "You need your glasses. Thank you."], ["I'm on a diet.", "Then I'll hold both cakes."],
      ["We must do this more often.", "We said so in this very spot."], ["I have to tell you something awful.", "Wait. Let me sit. Go. No, wait."], ["You never write.", "I never know where to stop."], ["Be honest. The hat.", "It's a brave hat."],
      ["Remember when we were young?", "Thursday?"], ["What would I do without you?", "Arrive on time."], ["I owe you lunch.", "You owe me a wedding speech and a goose."], ["Can I be blunt?", "You've never been anything else. Go on."],
      ["I told you not to trust that chair.", "The chair told me otherwise."]]
  });
  G.chat('x_kids', {
    early: [["My stick big.", "My stick has bug."], ["You cry.", "No. Face rain."], ["Frog in hand. Look.", "Hand empty. Frog fast."], ["Me chief.", "Me two chief."],
      ["Push me.", "Me push. You fall. Good."], ["That worm mine.", "Worm not think so."], ["Me tell mother.", "Tell. Mother sleep."], ["Dare you lick rock.", "Did. Salt."],
      ["Me run faster.", "Me stop faster."], ["What in there?", "Dark. And one spider."], ["Give shell.", "Give nose."], ["Me hide, you seek.", "You hide behind me."]],
    old: [["You be the wolf.", "I was the wolf. Be your own wolf."], ["What is in your mouth?", "Nothing. A stone."], ["I found it first.", "I found you finding it."], ["Swear you will not laugh.", "I laughed already. Now tell me."],
      ["If you tell, I will tell.", "Then we will both sweep."], ["How high can you count?", "To the sheep with the black ear."], ["We could dig to the other side.", "We tried. My mother called us in."], ["Let us run away.", "Before supper or after?"],
      ["I am never playing with you again.", "And tomorrow?"], ["That is not how a cow goes.", "It is a cow from far away."], ["My father is stronger than yours.", "Mine is asleep. So we cannot know."], ["I can spit over the fence.", "I can spit over my brother."],
      ["You have a leaf on your head.", "I am a tree. Do not talk to trees."]],
    late: [["What do you want to be?", "Taller."], ["It's my ball.", "Then it's your window."], ["You can't be the driver. You crashed.", "That was the old me."], ["I have a loose tooth.", "Can I be there?"],
      ["My sister can burp the alphabet.", "Up to what letter?"], ["Trade you. One marble for the string.", "What does the string do?"], ["Are you allowed?", "I'm not not allowed."], ["Let's play school.", "We just got out of there."],
      ["There's a ghost in the attic.", "That's my uncle. He rents."], ["I bet you can't be quiet.", "I'm being quiet out loud."], ["What's your cat called?", "Cat. My brother named her."], ["I'm older than you.", "I'm younger. I'll win later."],
      ["Swap sandwiches?", "Mine's already been somewhere."]]
  });
  G.chat('x_parent', {
    early: [["What in mouth?", "Nothing. Crunchy nothing."], ["Hold hand.", "Hand busy. Hold ear."], ["You wash?", "River see me."], ["Sleep now.", "Moon not sleep."],
      ["Not climb.", "Me not climb. Me up here."], ["Who break this?", "It break me first."], ["Where your shoe?", "Shoe go home."], ["You my big helper.", "Me small. Carry me."],
      ["Say sorry to goat.", "Goat say first."], ["Not afraid. Me here.", "You afraid? Me here."], ["You grow again.", "Night do it."], ["Come here.", "Me come. Slow come."]],
    old: [["I told you to feed the hens.", "I told the hens. They know."], ["What did you learn today?", "That geese can open doors."], ["Wash your hands.", "They are only going to get dirty again."], ["Who has eaten the middle of the bread?", "There was a middle?"],
      ["When I was small, I had one toy.", "What did you do to it?"], ["Do not bring that in the house.", "He is already in. He has a name."], ["You may stay up until the log is gone.", "I put on another one."], ["Are you listening to me?", "With this ear."],
      ["Come down from there.", "I can see your whole head from here."], ["I am not angry.", "Your nose is."], ["Where does it hurt?", "There. And there. And you have to blow."], ["Say good night to everybody.", "To the pots too?"],
      ["One day all this will be yours.", "The mud too?"]],
    late: [["How was school?", "It's still there."], ["Who drew on the wall?", "It's signed."], ["Did you brush your teeth?", "Ask me a different one."], ["Five more minutes.", "Yours or the clock's?"],
      ["Use your indoor voice.", "I left it outdoors."], ["What do we say?", "Can I have another?"], ["Put on a coat.", "Are you cold again?"], ["I've got eyes in the back of my head.", "Do they need glasses too?"],
      ["Try it. You might like it.", "That's what I'm afraid of."], ["Why is the floor wet?", "The question is why the duck is dry."], ["You used to fit in this hand.", "I still do. Look. Hold still."], ["We're leaving now.", "You said that to that lady an hour ago."],
      ["I'm counting to three.", "I can count to ten."]]
  });
  G.chat('x_old_young', {
    early: [["Me old like hill.", "Hill have more hair."], ["Once me chase bear.", "Bear tell it other way."], ["Help me up.", "One, two, hup. You light."], ["See this scar?", "See it. Every day see it."],
      ["You run. Why run?", "Legs new."], ["Listen to old one.", "Me listen. You sleep."], ["Two teeth. Enough.", "They not meet."], ["Me teach you wait.", "How long?"],
      ["When me small, big cold.", "Now you big. Small cold."], ["Your eyes good. What there?", "Deer. It look at you."], ["Not do like me.", "Me do like you. Better."], ["Hand shake. See.", "Give. Me hold it still."],
      ["You know my song?", "All. You hum in sleep."]],
    old: [["In my day the river was wider.", "In your day you were shorter."], ["Slow down. The field is not going anywhere.", "Neither are we, at your pace."], ["I have forgotten more than you know.", "Then we know the same by now."],
      ["Lend me your eyes. Who is that?", "That is a post. It waves, a little."], ["You will understand when you are old.", "And you? Do you?"], ["I planted that oak.", "I fell out of it. Thank you."], ["Nobody asks me anything anymore.", "Where did I put my hoe?"],
      ["Take my arm. It is slippery.", "Who is holding whom?"], ["That is not how we did it.", "I know. I saw the barn."], ["I was handsome once, you know.", "What happened to the witnesses?"], ["You never sit still.", "You sit for both of us."],
      ["When I am gone, who tells the bear story?", "I do. The bear wins in mine."], ["Have I told you about the flood?", "Not since the soup."]],
    late: [["What does it say? They print it so small.", "It says: turn it around."], ["We had no machines. We had arms.", "I've got arms. They're for the machines."], ["I'll just rest my eyes.", "You said that at the wedding. During it."], ["You kids have it easy.", "I'd trade. Not the knees."],
      ["I walked two hours to school.", "Last week it was one."], ["What's that you're humming?", "Yours. You hum it all day."], ["I don't need help with that.", "I know. I need the exercise."], ["Back then a loaf cost a penny.", "And what did a penny cost?"],
      ["You look just like your grandfather.", "Bald?"], ["Speak up, I'm not deaf.", "I said nothing."], ["Let me give you some advice.", "Is it the one about soup?"], ["I won't be around forever.", "You said that before I was born."],
      ["Is that what people wear now?", "Only the brave ones."]]
  });
  G.chat('x_weather', {
    early: [["Sky do what?", "Sky do sky."], ["Rain come?", "Ask knee."], ["That cloud look like boar.", "Now look like you."], ["Good day?", "Not bite yet."],
      ["Who make weather?", "Not me. Me ask all."], ["Sun or rain?", "Wait. Then you know."], ["Me no like this sky.", "Sky not like you back."], ["Wet finger. Hold up.", "Now have cold finger."],
      ["Tomorrow same?", "Tomorrow not tell."], ["Bird fly low.", "Bird look for worm. Easy."], ["Ant carry egg. Rain soon.", "Or ant move house."], ["Sky far today.", "Good. Stay far, sky."],
      ["What you smell?", "Weather. And you."]],
    old: [["Will it hold?", "It has held so far. So has my roof."], ["It will rain tomorrow.", "You said that about today."], ["What does your knee say?", "It says: sit down."], ["We could do with some weather.", "This is weather. You are in it."],
      ["The frogs were loud last night.", "They know something. Or they are frogs."], ["My grandfather could smell snow.", "Mine could smell my grandfather."], ["Too dry for the beans, too wet for the rye.", "Then it is just right for complaining."],
      ["A ring around the moon last night.", "Somebody up there is getting married."], ["The sky has not made up its mind.", "Then it is one of the family."], ["Should I bring in the wool?", "If you do, it will be dry for days."],
      ["Whoever makes the weather has no garden.", "Or a very strange one."], ["It was never like this before.", "It was like this the year you said so."]],
    late: [["What's it doing out there?", "Its best."], ["Could be worse.", "Don't tell it that."], ["The barometer's falling.", "Did you hang it on that nail again?"], ["Should I take an umbrella?", "It knows if you don't."],
      ["Nice weather, if you like weather.", "I'm more of an indoors person."], ["I dressed for any weather.", "You're dressed for four of them."], ["What will it be on Sunday?", "My turn to cook. Beyond that, who knows."], ["The forecast was wrong again.", "It was right. It was just early."],
      ["I blame the wind.", "For the weather or for your hair?"], ["The paper says it's sunny here.", "Look up. Keep the paper for the fish."], ["We always end up on the weather.", "It's the only thing we both have."], ["Look at that sky.", "I've seen it. It's been up there all day."],
      ["It's never normal anymore.", "It's never been normal. It's been outside."]]
  });

  /* somebody and a bear, and somebody who has met one: js/29-wild.js */
  G.chat('beast_near', {
    early: ["Nice beast. Go home.", "Me big. Very big. Look.", "Legs, do not run.", "It show teeth. Me show teeth.", "Me taste bad. Ask anybody.", "One of us leave now."],
    old: ["Slowly. It can hear my heart.", "I was never here. You were never here.", "Please let somebody be behind me.", "Eyes on it. Feet behind. Breathe.", "I have a mother. You have a mother.", "I will never complain about the roof again."],
    late: ["Okay. Okay. What did the sign say?", "I'm backing up. This is me, backing up.", "Good morning. I was just leaving.", "How do I not look like food?", "I should have taken the bus.", "Nobody is going to believe this."]
  });
  G.chat('beast_after', {
    early: ["All fingers here. Count again.", "Not go there. Never.", "Every bush look at me now.", "Want bigger stick.", "Who scream? Me scream."],
    old: ["I hear it every time a branch moves.", "My knees have only just come home.", "Next time with a spear. Or with two.", "I can still smell it on my sleeve.", "I was not afraid. My teeth were."],
    late: ["I jumped at a garden hose today.", "I'm fine. I walk on the other side now.", "Every shadow's a cougar. Great.", "I've told it four times. It keeps growing.", "I only go out with slower people now."]
  });
})();
