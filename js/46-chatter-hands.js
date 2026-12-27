/* Garden of Two — chatter about work and hands. Plan: design/CHATTER.md. */
(function () {
  'use strict';

  /* ---------------------------------------------------------------- wood, stone, water, earth */
  G.chat('chop', {
    early: ["Tree angry. Me too.", "Axe, eat tree.", "Fall there. Not here. There.", "Bird, move out. Sorry.", "Arm say stop. Tree say try.", "Me hit. Tree think about it.", "Big tree. Long talk.", "Why tree not just sit down?",
      "Krk. Krrrk. Which way?"],
    old: ["This one has been waiting for me for years.", "You give a little, knot, and so do I.", "The axe has moved in and will not come out.", "You were here before my grandfather. Sorry.",
      "I hear it creak. I have been wrong about that.", "If you fall on my lunch, we are enemies.", "A beam, two benches, and a spoon. I see them.", "Nine strokes, said my uncle. This is forty.",
      "Spit in the hands. Now it is serious.", "Thirty-one, thirty-two, what do you want?", "If it falls on the path, I was never here."],
    late: ["Timber. No, not yet. I'll say when.", "I told everyone it would fall left. Everyone.", "It's leaning. Or I am.", "Two names carved here. I'll pick another tree.", "One more swing and then lunch, or two, or...",
      "It smells wonderful. I feel terrible.", "That woodpecker is making me look slow."]
  });
  G.chat('tree_down', {
    early: ["Boom. Me like boom.", "Ground jump. Me jump.", "Now sky bigger here.", "Foot here. Tree there. Phew.", "Bird looks at me. Long.", "Tree lie down. Me lie down."],
    old: ["Now it is quiet. Even the birds are thinking.", "That is where the light was hiding.", "It fell where I said. Did anybody see that?", "A hundred winters up, and one breath down.", "I had left my bread on that side.",
      "Count the children. Good. Now count the goats.", "A hand away from the fence. I meant that hand.", "It looked shorter when it was standing.", "Now comes the part nobody sings about."],
    late: ["My ears are still falling.", "Exactly where I said. Give or take a shed.", "I felt that one in my teeth.", "There was shade here at breakfast.", "Everybody still here? Say your names.",
      "The stump's the right height for lunch.", "Count back to here. That's when I was born.", "So much tree, and home is uphill."]
  });
  G.chat('carry', {
    early: ["Heavy. Why me pick heavy?", "Arms long now. Arms very long.", "Not drop. Not drop. Dropped.", "Next time you carry me.", "Me bend. Load bend me more.", "Hill grew since last time.", "Nose itch. No hand. Rub tree.",
      "Put down. Sit on it. Pick up.", "Stop. Breathe. Blame hill.", "Sweat in eye. Where path?"],
    old: ["Whoever built this hill did not carry.", "It was half as heavy by the river.", "I will rest at the crooked tree. The next one.", "Something in my back just said my name.",
      "If you greet me now, I must wave with my nose.", "I could have gone twice. I am proud. And bent.", "My grandmother carried two of these. And me.", "My hat is slipping. I can see one foot.",
      "Hey ho, the hill is low, oh no, it is not.", "If I sing, my legs believe it is a feast day.", "They will name this hill after my back."],
    late: ["Lift with the knees, they said. Which knees?", "The handles are on the side I'm not on.", "I should've opened the door first.", "If I stop now, I'll live here.", "Just around the corner. There were four.",
      "Somebody get the gate. Anybody. My foot, then.", "Whoever designed this had no arms.", "And a one, and a two, and don't drop it."]
  });
  G.chat('pick_food', {
    early: ["Hand go pile, mouth, mouth.", "Mouth full. Me ate nothing.", "Ant found it first. Share.", "Sweet one far. Arm short.", "{food}. Here. Nobody tell.", "Worm in it. Worm lucky.", "Bird ate it. Bird fine. Eat.",
      "Last time this one bit me.", "Smell. Lick. Wait. Not dead.", "More {food} than fingers.", "This one for you. Oh. Gone.", "Knee wet. Face happy.", "Who eat half? Small teeth.", "Ugly one sweet. Always.",
      "Hands full. Pick with mouth.", "Bee want it too. Bee first."],
    old: ["Thorns have never once guarded anything bad.", "I know a better place. I will not say where.", "Leave some for the birds. Not for that bird.", "If I eat while I pick, it weighs less.",
      "Half of this one is gone, in very small bites.", "Enough {food} for five. We are nine.", "I was kneeling in {food} the whole time.", "I reached in, and so did something with legs.",
      "The old ones sang here, to find each other.", "The best one waits until I have turned around."],
    late: ["I came for {food} and stayed for the view.", "Every time I stand up, I see a better one.", "The basket has a hole. That explains a lot.", "Is this the good kind or the one that itches?",
      "Grandma would've filled two baskets by now.", "These never look like the ones in the book.", "Something's moving in my basket. It can stay."]
  });
  G.chat('pick_wood', {
    early: ["Stick. Stick. Not stick. Run.", "This stick have name now.", "Stick not want to leave tree.", "This one crooked like me.", "Big branch come home with me.", "Too long. Break on knee. Ow.",
      "Arm full. Ground still full.", "Hm hm. Stick. Hm hm. Stick.", "Nest in it. Put back.", "Under arm. Under other arm.", "Old tree drop gift."],
    old: ["Snap. That is how good wood answers.", "Kindling, not walking sticks. Kindling.", "If it bends, it is not ready. Neither am I.", "Gather in fall, and you may brag in winter.",
      "A beetle lives in this one. He can keep it.", "An armful is until it pokes you in the eye.", "Every year the wood lies farther away.", "As wet on the inside as my uncle's roof.", "The wind did half of the work last night.",
      "That is not a stack. That is an accident."],
    late: ["Bark side up. How often do I have to say it?", "Twigs, twigs, twigs, a log, somebody's mitten.", "Free heating, if you don't count my back.", "Whose spider is this?", "Smells like every winter I remember.",
      "I only came out for a walk. Look at me."]
  });
  G.chat('pick_stone', {
    early: ["You come. You stay. You come.", "Rock warm. Somebody sit here?", "Under rock, many legs.", "Flat one. Flat one. Toe.", "Rock old. Me polite.", "Best rock under all rocks.", "Tok. Dull. Tok. Dull. Ting.",
      "Pretty. No use. Take it."],
    old: ["The field grows these better than grain.", "You look like my uncle from this side.", "Not round. Round ones have their own plans.", "I put it back. It seemed to live there.", "Frost pushes them up, and I pick them up.",
      "This is a skipping stone. Work can wait.", "Every stone is wet on the side I grab.", "What did you see, lying here all this time?"],
    late: ["You'd be surprised how picky I am with rocks.", "There's a shell in this stone. Up here.", "I'm not lifting it. We're only talking.", "That was the stone holding up the others.", "Grandpa sorted them by temper.",
      "This one doesn't want to go. I respect that."]
  });
  G.chat('fetch_water', {
    early: ["Water run out between fingers.", "River, me again.", "Full. Walk slow. Less full.", "Frog in it. Frog stay.", "Looks light. Water lies.", "Face in water. Hello, face."],
    old: ["Half for the field and half for my shoes.", "If I hum, it does not spill. Do not ask why.", "That wet line all the way back is me.", "Four jars, and the field has not even noticed.",
      "The water is low today. Or my arm is short.", "A little fish came along. Back you go.", "Whoever wants news should come here thirsty.", "My aunt carried it on her head. And sang.", "Everybody drinks. I know who carries.",
      "Nobody ever runs with a full jar. I tried.", "If my arms were longer, they would drag.", "I have walked this so often that it sags.", "What I spill makes the path green. Look.", "One day this water will come by itself."],
    late: ["Slosh. That was my sock.", "Full to the brim is a beginner's mistake.", "Left bucket, right bucket. I'm a scale.", "Carrying it uphill so it can run back down.", "The pump is sulking, so here I am.",
      "I wave with my elbows on days like this.", "Don't look at the water. Look at the path.", "The handle's digging its name into my hand.", "I've carried this river up the hill by now."]
  });
  G.chat('dig', {
    early: ["Hole ready. For what?", "Worm, sorry. Worms, sorry.", "Root pull back. Strong root.", "Me deep. Sky small.", "Something hard. Food? Rock.", "Who put rock under dirt?", "Head in hole. Quiet here.",
      "Nails black. Me proud."],
    old: ["Every hole begins with a good complaint.", "I found a bowl. Somebody lived right here.", "That stone was the tip of a larger opinion.", "Down here it smells like after the first rain.",
      "The robin waits for me to turn around.", "Straight down. So why is it going left?", "When I cannot see the goat, it is deep enough.", "My hole is square. My neighbor's is a hole.",
      "I buried something here once. What was it?", "Deeper, they said, and then they went home."],
    late: ["Shovel, meet root. Root, meet shovel.", "I've reached the layer with the old spoons.", "How's the pile bigger than the hole?", "How deep? Until somebody gets worried.", "It filled with water while I was admiring it.",
      "The shovel is under the pile. I was quick.", "There's a wall down here. A good one, too."]
  });
  G.chat('mine', {
    old: ["Follow the stripe, it knows the way down.", "All this hill for one small shining crumb.", "The pick jumps back at me. I understand it.", "The hill gives it up. It does not have to.",
      "One basket of ore, ten of plain hill.", "How long did the hill work on this? And I...", "Here the vein turns. Shy thing.", "Hit, breathe, look, hit, breathe, look, hit.", "Tap here, it sings. Tap there, it grumbles.",
      "Even my bread tastes of stone by now.", "Do not blink. No, blink. It is in my eye.", "There is less hill every time I come here."],
    late: ["First shift. Second shift. Same rock.", "I know this rock by its first name.", "As long as the bird sings, so do I.", "I washed for an hour. My pillow disagrees.", "Sparks, sparks, sparks, and finally a lump.",
      "Everybody wants the shiny part. Here, carry.", "This rock is older than any bad mood of mine.", "My arms are still shaking at supper."]
  });

  /* ---------------------------------------------------------------- fields and trees */
  G.chat('sow', {
    old: ["Down you go. Come back with a beard.", "Not so deep. They have to find the way out.", "I am throwing bread at the ground and hoping.", "The crows are counting along.", "Step, throw, step, throw, do not dance.",
      "I missed a strip. It will show until harvest.", "There is a whole field growing in my shoe.", "The straight rows are mine. I say no more.", "If it rains tonight, I am a wise farmer.",
      "Sleep well, all of you. I will mind the birds."],
    late: ["Grow, please. I've told people.", "The packet shows a giant. We'll see.", "I lost count, so it's a wild meadow now.", "Same field, same hat, same sparrow.", "Did I do this row? I did this row. Did I?",
      "One thumb deep. I've worn out the thumb.", "Soil's warm enough. I asked with my elbow.", "That scarecrow's wearing my coat."]
  });
  G.chat('water_field', {
    old: ["Drink. I will not ask you twice.", "The earth is so dry that it hisses.", "Water goes where it wants. I go after it.", "Open the ditch, run, close the ditch, run.", "A mole has opened a ditch of his own.",
      "My neighbor's side is wetter. I can see that.", "One jar for each row, and one row left over.", "They lift their heads when I come. Truly.", "Somewhere there is a cloud with our name."],
    late: ["Watch. I'll finish, and then it'll pour.", "I've watered my boots. The field's next.", "The sky looked at me and moved on.", "Is it drinking or is it drowning?", "There's a frog who thinks this is for him.",
      "I talk to them. The watering's an excuse.", "The far corner thinks I've forgotten it.", "That's mud now. That was a path."]
  });
  G.chat('harvest', {
    old: ["The field is gold, and my back is wood.", "Cut, bind, stand it up. Cut, bind. Water.", "Do not rain. Do not. I am looking at you.", "A mouse nest. I will cut around it.", "Every stalk bows, and I bow back.",
      "There is bread in this row. I can smell it.", "Who left me the dull sickle? It was me.", "We sing so that nobody counts the rows.", "Leave the last handful. My father did.", "One more row, said the row before this one."],
    late: ["Don't anybody mention the weather.", "Half a field by noon. The small half.", "I planted a handful and got a month of work.", "There's my hat. I lost that in spring.", "There's a straight line, and there's mine.",
      "First loaf's mine. I've said it out loud.", "I can hear the rain thinking.", "Everybody's cousin turns up for supper today."]
  });
  G.chat('plant_tree', {
    early: ["Put nut in dirt. Now wait.", "Small stick. Be tree.", "Me sit. When you big?", "Squirrel, me see you see it.", "Baby tree. One leaf. Brave."],
    old: ["I will not sit under you. Somebody will.", "Stand straight. They told me the same.", "I cut three this winter. Here are four.", "The goat must never know about this.", "In twenty winters you may hold up a roof.",
      "Up is the side with the leaves. Good so far.", "This one is for the child. Same size, today.", "Far enough from the wall, says the wall."],
    late: ["It looks like a stick with plans.", "I've given it a name, so now it has to live.", "See you in thirty years. I'll bring a chair.", "Dig twice as wide as you'd like to.", "Stake, string, water. Now leave it alone.",
      "Don't mind the stump, it was before your time.", "Somebody will hang a swing on you. Be ready."]
  });

  /* ---------------------------------------------------------------- building, mending, making */
  G.chat('build', {
    early: ["Why it lean? Stand like me.", "This hold that. That hold me.", "Big {thing}. Small me.", "Stick up. Stick fall. Again.", "Built around me. Where out?", "Hold, hold, hold. Let go. Oh.", "Wind, not now.",
      "Step back. Squint. Step up.", "Who took my long stick?", "Me in way of me.", "Here? No. Here? Yes. No.", "Big one at bottom. Me learn.", "{thing} want more stick."],
    old: ["The {thing} looked smaller in my head.", "One stone too many or one too few. Always.", "That beam has a bend. Now it has a purpose.", "If it stands until evening, it stands.",
      "I have built three of these. Two are standing.", "Where is the good stone? Ah. Under the wall.", "The gap is for the wind. I have just decided.", "Straight enough, if you have had a long day.",
      "More clay. There is no such thing as enough.", "Everybody who walks by has advice."],
    late: ["Measure, measure, cut, sigh, measure.", "On paper the {thing} had no mud in it.", "Who drew this? Oh. That's my handwriting.", "Dad hit a nail twice. I'm at nine.", "The bubble's in the middle. The wall isn't.",
      "I'd say 'hold this,' if anyone were here.", "I only sat on it to test it.", "If I let go now, it'll...", "Go in, nail, there's nothing to see out here."]
  });
  G.chat('build_done', {
    early: ["Done. Nobody touch.", "{thing}. It stand. Ha.", "Me walk around it. Again.", "Push it. No, hand. Sit, hand.", "Now rain, come.", "Not ask how. It stand.", "Lean on it. Slow. Slow. Ha.", "From far, good. Near, hm.",
      "Arms done. Arms go sleep.", "Already bird on top."],
    old: ["There. Now let the wind come and ask.", "It leans a little, toward the people.", "My hands do not know what to do now.", "Tonight I will get up twice to look at it.", "The last stone fits. I did not even push.",
      "Here stood nettles. I remember the nettles.", "Our own {thing}. Say it again, slowly.", "I hid my handprint where nobody looks."],
    late: ["And only eleven bandages.", "Stand here. No, here. From here it's perfect.", "I'd like to thank the one nail that held.", "Now we find out who sweeps up.", "The {thing} and I need a moment alone.",
      "What do I do with my Saturdays now?"]
  });
  G.chat('mend', {
    early: ["More cord. Cord fix all.", "Fix one side. Other side fall.", "{thing} sick. Mud help.", "Who did this? Oh. Me.", "Stick in hole. Wind sad now.", "Hold still, {thing}."],
    old: ["I mended this before. I know that bad knot.", "One more patch and it will be all patch.", "Good as new, if you squint at both.", "Whoever built the {thing} was in a hurry.", "The wind did this. The wind and my cousin.",
      "Do not throw it away. My mother is listening.", "There. Broken somewhere else from now on.", "A little clay, a little spit, a little hope."],
    late: ["Whoever fixed this last was me, apparently.", "That rattle used to be on the other side.", "Glue first, think later. No, the other way.", "They don't make them like this. Luckily.", "If I can hear it, I can find it.",
      "A five-minute job, I said. On Monday.", "It's not broken. It's... okay, it's broken.", "I checked it twice, and now I doubt both."]
  });
  G.chat('wreck', {
    early: ["Wall, goodbye.", "Pull. Pull. Run.", "Down easy. Up hard.", "Me built this. Me break this.", "Mouse out first. Go, mouse."],
    old: ["I helped to put this up. It took a summer.", "Keep the good beams. Thank the bad ones.", "It fights back. It was built well.", "Here we notched how tall the children were.", "So that is where my good knife went.",
      "The roof first. My uncle did the walls first.", "Somebody laughed in this room, for years.", "Every stone will be a wall again by winter.", "The spiders are moving out in a long line."],
    late: ["Careful. The wall doesn't know it's over.", "Six layers of paint. We really liked green.", "There's a newspaper in the wall. I'm reading.", "Don't stand there. Or there. Go home, maybe.",
      "I keep finding nails with my feet.", "That was the door I always slammed.", "Somebody papered over a window. Hello, light."]
  });
  G.chat('make', {
    early: ["Hands know. Head not know.", "Not {thing} yet. Soon.", "Bend, bend, bend, snap.", "Tongue out. Work better.", "Ow. Thumb not part of it.", "First one ugly like frog.", "Why stick only bend wrong way?",
      "Hit here. Chip there. Why?", "Foot hold it. Teeth pull it."],
    old: ["Halfway, it looks like a mistake. Go on.", "My mother made {athing} with her eyes shut.", "Shh, I am counting. Five. Six. Four.", "I have thumbs like a cow today.", "Where does this piece go? It was important.",
      "Come out, {thing}, I know you are in there.", "Too tight. Too loose. Too tight. There.", "This is the part my teacher used to do.", "Nobody will see the inside. I will know.", "I was told this was the easy kind.",
      "Left over right, pull, and then it should..."],
    late: ["Step four assumes I did step three.", "I've made {athing} before. It's in the shed.", "Why are there two left halves?", "Breathe out, then cut. Or was it breathe in?", "The glue holds everything but the {thing}.",
      "Why is every one of these screws different?", "Close enough. No. Do it again."]
  });
  G.chat('make_done', {
    early: ["It work. Why it work?", "Ha. {thing}. Ha.", "Done. Hand still shaking.", "Look. Look. You not look.", "Me made it. Me. With these.", "Before: stick. Now: this.", "Nobody had this. Now me.",
      "Bite it. Shake it. It stay.", "Long day. Small thing. Mine.", "What now? Make two?", "It not fall apart. Wait. No.", "Carry it. Put down. Carry it."],
    old: ["There you are. You took your time.", "It only took three tries. Say two.", "I will put it where everybody has to pass.", "Turn it so that the crack looks at the wall.", "If anybody asks, it was meant to be this way.",
      "My first one is still holding a door open.", "I would trade it for nothing. For a goat.", "Now I see how I should have done it.", "Still warm from my hands. Feel it.", "It is done when I stop touching it. So, no.",
      "That went so well that I am suspicious.", "The next one will be for me."],
    late: ["It even works if you hold it right.", "And to think it used to be a pile.", "Nobody breathe on it.", "I kept the first try. It keeps me modest.", "Signed it on the bottom. Very small.",
      "That's {athing}, all right. I checked.", "Is it done, or am I just tired of it?", "It doesn't wobble. The table wobbles.", "One down. Don't ask out of how many.", "There. Now I'm allowed to sit."]
  });

  /* ---------------------------------------------------------------- fire, table, cup */
  G.chat('cook', {
    early: ["Smoke go where me go.", "Black outside. Red inside.", "Me turn it. Only me turn it.", "Who put leaf in? More leaf.", "Nose happy. Hand burned.", "Fire, slow. {food}, fast.", "Fall in ash. Blow. Eat.",
      "Spit on rock. Hiss. Ready."],
    old: ["It needs something. It needs a guest.", "A pinch more. That was two pinches.", "Whoever complains will cook tomorrow.", "My mother burned it too. We never said so.", "When the spoon stands by itself, it is done.",
      "The smell has already left to tell them.", "My secret is that I forget it on the fire.", "I taste it so often that we will need more.", "Salt first, or salt last? We never agreed.",
      "The fire does what it wants. I stand near it.", "Thank you, little fire, do not get ideas."],
    late: ["The recipe says stir gently. I'm past gently.", "What's burning, if it isn't the {food}?", "How did one supper use every pot we own?", "I doubled everything, possibly twice.",
      "Grandma wrote 'until it looks right.' Thanks.", "Don't come in. It's at a delicate age.", "It's supposed to do that. I looked it up.", "Taste this. No, first say it's good.", "A little of this, and a lot of... oh."]
  });
  G.chat('bake', {
    old: ["Hush. I am listening to the crust.", "Knock on the loaf. If it answers, it is done.", "The fire has one hot corner and a mean one.", "The dough has grown more than the children.",
      "Walk softly. The dough is thinking about it.", "The first one is the fire's own breakfast.", "Nothing is as good for bread as being angry.", "My arms go in, and my eyebrows stay out.",
      "Old dough feeds new dough. My aunt began it."],
    late: ["It sings when it cools. Listen.", "Golden brown, or brown brown? Get it out.", "The clock says wait. My nose says now.", "How does flour get on a ceiling?", "I've been up since four. So has the dough.",
      "It was supposed to rise. So was I.", "The ugly one never makes it to the table.", "Warm crust, cold butter, shut the door.", "It's the best I've ever made, and it's stuck."]
  });
  G.chat('eat', {
    early: ["What crunch? Eat faster.", "You want? No? Good.", "Belly talk. Now belly quiet.", "{food}. Mouth happy.", "This one make me close eyes.", "Save half. Half of half.", "Lick hand. Lick other hand.",
      "Chew. Look at sky. Chew.", "Last bite. Say goodbye.", "Mmm. Mmmm. Mm?"],
    old: ["The smallest piece is mine. I like it small.", "If you chew long enough, it is two meals.", "There is always a piece nobody dares to take.", "Eat with the door open. Somebody may come.",
      "After this I will be a better person.", "I hid a little for tonight. From myself.", "Some {food}, and a warm stone to sit on.", "The last one to finish sweeps. I eat quickly.",
      "I earned this one. The other one, I did not.", "What a thing, to sit down and just chew.", "My hands still smell of work. So does this.", "If I close my eyes, it is a feast.", "Somebody worked for every bite of this. Me."],
    late: ["I wasn't even hungry, two plates ago.", "I'm only tasting. Thoroughly.", "Standing up doesn't count as a meal.", "Cold {food} at the window. No regrets.", "I said half. This is how I cut halves.",
      "It went quiet. That's how I know it's good.", "I should've planned that last bite better.", "And a little for my sleeve, as usual.", "This was going to be tomorrow's lunch.", "I'll just even out the edge.",
      "No, it's fine, I like it cold now.", "Crumbs are the best part. Don't argue."]
  });
  G.chat('drink', {
    early: ["Cold go in teeth, out ear.", "Water go down. Me hear it.", "Fish live in this. Hm.", "Me drink river. River stay.", "Nose in. Too deep.", "Ahh. Again.", "Like cold snake inside."],
    old: ["The first cup is for the dust.", "How can nothing taste this good?", "It is colder from the bottom of the jar.", "My teeth ache. One more.", "A leaf in the cup is good luck. I decided so.",
      "Slowly, my mother said. I never could.", "I can feel it go all the way to my knees.", "This water walked down from the snow."],
    late: ["That's better. I was mostly dust.", "I forgot what I came for. I'll drink to that.", "Is this my glass? It's my glass now.", "Hic. Too fast. Hic. Oh no.", "Half for me, half down my shirt.",
      "Eight glasses a day. Does soup count?", "Gulping like a horse, and proud of it."]
  });

  /* ---------------------------------------------------------------- game, fish, animals, bees */
  G.chat('hunt', {
    early: ["Shh, foot. Shh, other foot.", "{animal} there. Me bush.", "Me no breathe. Me blue.", "Wind tells. Wind, hush.", "You run. Me run. You better.", "Small {animal}. Grow first.", "Itch. Itch. Now? Now itch?",
      "Track, track, track, river."],
    old: ["These tracks are older than my breakfast.", "Do not sneeze. Do not think about sneezing.", "It knows I am here. We are both pretending.", "Downwind. Downwind. Which way is that now?",
      "That {animal} has fooled three of us before.", "If I miss, it is roots again. Hear me, arm?", "I sat so still that a snail passed me.", "Forgive me, {animal}. Winter is long.", "Fatter than any of us, that {animal}.",
      "If it turns its head just a little..."],
    late: ["That's a stump. I've been stalking a stump.", "Quiet boots, they said. They squeak.", "My stomach just warned the whole woods.", "Four hours behind a bush. I know this bush.",
      "Stay downwind and don't hum. I'm humming.", "Look at you. Go on. I didn't see a thing.", "The {animal}'s having a better day than me."]
  });
  G.chat('hunt_miss', {
    early: ["It laugh. Me heard it.", "Me hit tree. Tree surprised.", "Arm, we talk later.", "So. Roots.", "Spear went there. Food there.", "Gone. Grass still move.", "Fast legs, that one."],
    old: ["The wind moved. Everybody saw the wind move.", "I hit exactly where it had been.", "It was thin anyway. It was very thin.", "Now I walk home slowly and think of a story.", "That oak has taken three of my spears now.",
      "They will ask. I will talk about the weather.", "Run, then. Tell the others how big I was.", "Next time I will not say thanks beforehand."],
    late: ["It looked right at me. Then it left. Politely.", "I'll say it was foggy.", "That was a warning shot. A gentle one.", "Good news for one of us.", "The one that got away had lovely eyes.",
      "Who steps on a twig? In a wood full of twigs?", "Well. A walk in the woods, then."]
  });
  G.chat('fish', {
    early: ["Fish, come. Me friendly.", "Bite me. No. Bite that.", "Shh. Fish hear thinking.", "Toe, stay out. Fish look.", "Fish slow today. Me slower.", "Something pull. Weed pull.", "Got it. Slippery. Not got it."],
    old: ["The big one lives under that root. I know him.", "Do not splash. That was me. Do not splash.", "I have told the worm that I am sorry.", "If I look away, one will bite. I look away.",
      "My father's best fish still grows every year.", "The net is heavy. Fish or a log? Say fish.", "Patience is most of it. The rest is worms.", "There. There. There, there, there... no."],
    late: ["I don't come for the fish. Don't tell them.", "Bite. No, reed. Bite. No, my own sleeve.", "Nobody asks questions when you're fishing.", "By now I know every reed here by name.", "The duck's doing better than I am.",
      "He's looking at it. He's reading the label."]
  });
  G.chat('fish_none', {
    early: ["No fish. Much river.", "Fish ate worm. Me ate nothing.", "River lies.", "Fish all go home. Me too.", "Fish saw me first.", "Me shout at water. Better."],
    old: ["I fed them well today. That is something.", "The river kept everything it had.", "There was one. We could not agree.", "An empty basket, and two wet feet to carry it.", "I will say that I was only washing my feet.",
      "I sat here so long that the moss knows me.", "They were jumping on the other side. Laughing.", "Then it is roots again. Roots hold still."],
    late: ["Caught a boot. My size, too.", "No fish. I did learn what that bird says.", "The cat will be so disappointed in me.", "Six hours, one nibble, and it was a twig.", "I think they've met my hook before.",
      "We're having soup. Clear soup."]
  });
  G.chat('tend', {
    early: ["You smell. Me smell. Friends.", "Hair mine. Grass there.", "{animal} warm. Sleep here.", "Stop look at me. Eat.", "You stay? Stay. Me glad.", "Me not mother. Stop follow."],
    old: ["That is my sleeve. The grass is over there.", "The {animal} and I had words this morning.", "Move over. No, over. You know what over is.", "This one kicks. The other one apologizes.",
      "You ate the fence. Who eats a fence?", "I counted six heads and five tails.", "I know that look. The gate is shut, my friend.", "You would follow anybody who smells of salt.", "They have more sense than half my family.",
      "You are standing on my foot, {animal}."],
    late: ["Who left the gate open? Don't all look at me.", "The {animal} has heard all my secrets.", "You were fed an hour ago. I was there.", "Nice try. I've seen you limp on both sides.",
      "I said good morning and got a sneeze.", "Everybody's brushed but me.", "Don't tell them I talk to you like this.", "Down. Off. Not the hat."]
  });
  G.chat('bees', {
    early: ["Many bee. One me. Slow.", "Honey sweet. Nose big.", "Smoke in. Bee sleep. Quick.", "Hello, bee. Hello, other bee.", "Not flower. Me not flower.", "Run. No. Not run. Run."],
    old: ["Move like honey, and they let you be.", "I tell them the news first. Or they sulk.", "Something is crawling up my sleeve. Calmly.", "Only a little smoke. They have to live here.",
      "One comb for us, two for them. They counted.", "Of all the places to sting, why the ear?", "That hum is friendly. That hum is not.", "Half of them left with the old queen, singing."],
    late: ["Slowly. I'm furniture. I'm a nice shelf.", "That was only a scout. Be nice to the scout.", "This year it tastes like apple blossom.", "Thirty thousand, and one's inside my hat.",
      "I don't own them. I do the paperwork.", "Don't swat. They tell each other."]
  });

  /* ---------------------------------------------------------------- needle, hammer, millstone, engine */
  G.chat('sew', {
    early: ["In. Out. In. Finger. Ow.", "Hole here. Hole gone. Ha.", "Thread, find eye. Find eye.", "Two skins. Now one skin.", "Arm hole. Arm hole. Arm hole?"],
    old: ["I sewed my own sleeve to it. Again.", "Small stitches, said my aunt, and long talks.", "It fits whoever I was last winter.", "One more knot, so that it holds a child.", "The left leg is longer. So is mine, a little.",
      "Come on, thread. You fit in there yesterday.", "I dropped it. Nobody walk. Nobody.", "This patch was my mother's skirt."],
    late: ["Four buttons, five holes. Let's see who wins.", "Who ate the pins? I had ten pins.", "It's not crooked. You're breathing crooked.", "Black thread, black cloth, poor light.",
      "I'd rather sew ten shirts than one pocket.", "I've got a box with every button we ever lost.", "The seam's inside out. So is my evening.", "Mm. Mm-hm. Pins. Mouth.", "You and me, knot, we can both walk away."]
  });
  G.chat('smith', {
    old: ["Not yet. Not yet. Now. Too late.", "Listen. It rings when it is right.", "When it is the color of a ripe plum, hit it.", "The hammer does the work. I only insist.", "Every spark finds the hole in my apron.",
      "Do not touch that. It is black and still hot.", "Two blows for the metal, one for the anvil.", "It hissed at me. Good. That means yes.", "My hair was longer this morning.", "What cannot be cast right is cast again.",
      "Bend, stubborn thing. I have all day."],
    late: ["I can't hear you. I can't hear anybody.", "Everyone wants a gate. Nobody wants hinges.", "Tongs. Tongs. Not those tongs.", "Fifty nails. Forty-nine. I dropped one. Where?", "That scratch is where I sneezed.",
      "My handshake scares people. I forget.", "Heat, hit, turn, hit, heat. Lunch.", "Grandpa's anvil. It has his dent in it.", "Straight. Finally. Now bend it."]
  });
  G.chat('mill', {
    old: ["Round and round, and supper is still far off.", "This stone and I know each other by the knee.", "My arms made this bread before the fire did.", "A little grit is from the stone. Chew softly.",
      "Sing slower. The stone follows the song.", "Three handfuls in, one handful on the floor.", "If I stop, I hear how tired I am.", "White hair already. It washes out, this time.", "What does the stone think about all day?",
      "I hate this work. Do not take it from me."],
    late: ["No wind, no flour. Tell the baker gently.", "She turns. Listen to that. She turns.", "When it stops, I wake up.", "My watch has stopped. Flour, I suppose.", "Clunk, every ninth turn. One missing tooth.",
      "Mind the sack, mind the beam, mind the cat.", "It goes in gold and comes out as a sneeze.", "Everyone's bread has been up these stairs."]
  });
  G.chat('machine', {
    late: ["Don't lean on that lever. Nobody knows why.", "It runs better if you hum along.", "The gauge says it's fine, but the floor...", "As long as it rattles, I don't worry.", "If the whistle goes off, walk. If I go, run.",
      "Big wheel, little wheel, me.", "I kicked it. Don't write that down.", "Eight hours of clank. I dream in clank.", "It ate my glove and didn't even slow down.", "All of this hangs on one bit of string.",
      "It only starts if you insult it a little.", "The manual fell in. That's the crunching.", "Turn it off? I've never seen it off.", "Belts on, guards on, fingers: ten. Go.", "Faster, says the foreman. He's sitting.",
      "When it's quiet, everyone looks up.", "It makes four hundred a day. I make coffee.", "A drop of oil and a kind word. Mostly oil."]
  });

  /* ---------------------------------------------------------------- desks, stalls, roads */
  G.chat('office', {
    old: ["Forty jars of oil. Or is that a duck?", "The clay dries faster than I can think.", "Nine sheep came in. He says ten. Nine.", "One wrong mark, and we own another field.", "Nobody thanks the one who counts.",
      "What I press into clay, they cannot forget.", "My neighbor's debt has dried nicely.", "Who wrote this? A hen walked across it."],
    late: ["This meeting could've been a note.", "Stamp. Stamp. Stamp. Wrong stamp.", "I filed it under 'later.' That drawer's full.", "Who keeps making my chair shorter?", "The pen ran dry four lines ago.",
      "Three copies. One to file, two to lose.", "My desk is a map. That hill is last spring.", "I nodded. I hope it wasn't a question.", "The letter E is stuck. I'm avoiding it.", "Is that a signature or did the pen fall?",
      "It's a form to ask for the other form.", "I've sharpened everything that can be sharp.", "I look busy. It takes a lot out of me.", "Urgent, it says. It's from last summer.", "I've written 'as discussed.' We never did.",
      "Window seat. That's my whole career.", "The plant in here has outlived two bosses.", "And sincerely, and sincerely, and sincerely..."]
  });
  G.chat('market', {
    early: ["Fish. For shell? For shell.", "Too many nuts. You want nuts?", "You give. Me give. Both smile.", "Rock for fish. Rock last long.", "You count. Me count. Same?", "Came with goat. Go with hat."],
    old: ["Smell it. Go on. You smelled it, you buy it.", "I brought one basket, and I carry home three.", "He asks for two. I look at the sky. He waits.", "Everybody touches the fruit. Nobody buys.",
      "That pot has a crack. That is why I smile.", "I only wanted a needle, and I own a duck.", "Say nothing, look sad, and walk away slowly.", "The first price is only a greeting.", "My goat is not for sale. How much?",
      "Not for that, not for that, well, for that."],
    late: ["Do I need another one? No. Two, please.", "That's not the price, that's a wish.", "Why are the good apples always underneath?", "I came out with a list. It's in the kitchen.",
      "Same spot since my grandmother. Rain included.", "Last ones, I say. There's a crate behind me.", "The scale's honest. It's the thumb."]
  });
  G.chat('deliver', {
    early: ["For you. Me carried. Far.", "{thing}. You said. Here.", "Close eyes. Open eyes. Ha.", "Me keep? No. You keep.", "Where you live? All same."],
    old: ["I practiced what to say, all the way here.", "Please let it be smaller than their door.", "The {thing} and I have walked since dawn.", "Promised for yesterday. Today is close.", "Part of me hopes they are not at home.",
      "It has a small scar. I will hold it like this.", "Is it the house with the goat or the geese?", "Do not drop it now. Not at the door.", "They said no hurry. Nobody means that."],
    late: ["Knock, step back, smile. Don't drop it.", "I've been to every door but the right one.", "They'll say it's lovely. Watch their eyes.", "Sign here. Anywhere. A wiggle will do.", "The dog here knows my ankles.",
      "Top floor. I could've guessed top floor.", "Nobody home. The curtain moved, though."]
  });
  G.chat('drive', {
    old: ["Who dug all these holes, and why in a row?", "One wheel sings, the other one complains.", "Whoa. Whoa. Whoa. It does not know whoa.", "Make way, or make friends. I cannot stop.",
      "The {thing} goes left. I wanted left. Good.", "Everything in the back has moved to the front.", "Downhill we are quick. I do not like quick.", "Something fell off. I will call it a gift.",
      "My back counts every stone on this road.", "If we get stuck, I was never the driver.", "The ruts are from my grandfather. Deep man."],
    late: ["We passed that barn before. Twice.", "The {thing} makes a noise I can't describe.", "Wind in my teeth. And something with wings.", "Hold on to your hat. That was my hat.", "If I brake now, the eggs go first.",
      "Nobody waves anymore. I still wave.", "I know a shortcut. It has a river in it.", "Everyone else is driving wrong today.", "Are we there? I'm asking myself."]
  });

  /* ---------------------------------------------------------------- wires, screens, pages */
  G.chat('phone', {
    late: ["Hello? Hello. Yes, hello. Who is this?", "I'm nodding. You can't hear that. Yes.", "Mm. Mm. No. Mm. She did what?", "You're shouting. No, you. Now I'm shouting.", "I called to ask one thing. An hour ago.",
      "Wrong number. Nice chat, though.", "It rang once and stopped. Now I'll wonder.", "Say it again, slower, and without the wind.", "I'll let you go. No, you're not keeping me.", "That's my aunt. I can tell by the ring.",
      "I've said goodbye four times. Goodbye.", "Nobody's calling. I checked that it works.", "I wrote down the number. Not whose it is.", "Are you still there? I was being profound.", "Not on the first ring, that looks lonely.",
      "I walk in circles when I talk. Ask the rug.", "Mother, I'm eating. Yes. Vegetables.", "I can hear your kettle. Go. I'll wait.", "No, the other left, by the... yes. That one."]
  });
  G.chat('radio', {
    late: ["Shh. They're about to say the weather.", "If I stand on one leg, it comes in clearer.", "That song again. Turn it up.", "I answered the announcer. Politely.", "Same song as the day we met. Worse singer.",
      "Crackle, crackle, trumpet, crackle.", "He's got a voice like warm gravy.", "The cow gives more with the waltz on.", "Somewhere far away, somebody just coughed.", "I know all the words. None of them in order.",
      "If anyone talks during the violin...", "My knee knew about that rain before he did.", "It's company. It doesn't eat much.", "Who dances with a broom? I do. Go away.", "I like the part where nobody's talking.",
      "There's a tiny man in there, said Grandma."]
  });
  G.chat('computer', {
    late: ["I pressed something. It's thinking about it.", "Where do the files go when I save them?", "Wrong password. It's my own birthday.", "The little hourglass and I are old friends.",
      "I typed that with two fingers and pride.", "Forty windows open. One of them's singing.", "It asks if I'm sure. I was, until it asked.", "I just wanted to print one page.", "Don't update. Not now. Oh, it's updating.",
      "I've sat so still that the light went off.", "One small bug, I said. It had a family.", "There's a crumb under the letter R.", "I looked up one word, and now I know eels.", "Delete. Undo. Delete. Undo. Fine, stay.",
      "Why's it warm? Should it be warm?", "The cat wrote half of this. The better half.", "Saved it as final. Then as final two.", "I was muted. It was my best speech ever.", "Ninety-eight percent, ninety-eight percent..."]
  });
  G.chat('photo', {
    late: ["Hold still. Stiller. Now look natural.", "All nine blinked. It's almost a talent.", "My thumb's in this one, too.", "A bit to the left. Not you. The mountain.", "The light's gone. Wait. No. Now it's gone.",
      "I look like my mother. When did that happen?", "Smile like you mean it. Less. Less.", "Watch Uncle. He makes a face every time.", "I'll be in the next one, I say, every time.", "That's the back of the goat. Nice light.",
      "One more, in case the first one is honest.", "Closer together. You're family, aren't you?", "I only wanted the sunset. There's an elbow.", "One day they'll ask who these people were.",
      "Don't move. There's a bird on your hat.", "Step back. One more. Mind the pond.", "She hated this picture. I look at it a lot.", "Nobody told me my ears did that.", "Everyone say... no, don't say anything."]
  });
  G.chat('read', {
    old: ["This mark is a goat. Or a good harvest.", "I read it twice. It still says we owe them.", "The one who wrote this pressed too hard.", "It says 'beware of,' and then it is broken.",
      "My lips move when I read. The words like it.", "So that is what Grandfather paid for the cow.", "Slow down, little marks. One at a time.", "Somebody thought this long before me.",
      "I can hear him say it, and he is long dead.", "There is a thumbprint here. Small. A child?"],
    late: ["To the end of the page, or the book, or...", "I've peeked at the end, and I'm furious.", "Four times the same line. One of us is tired.", "The brother did it. It's always the brother.",
      "Someone's pressed a flower in here.", "My glasses are on my head. Read on.", "Don't die, don't die. Oh, he died.", "The margin's full of somebody's opinions.", "It's about a man who fishes. I'm worn out.",
      "I'm not crying. It's small print."]
  });

  /* ---------------------------------------------------------------- teachers, tools, troubles, ideas */
  G.chat('teach', {
    early: ["{x}. Not bird. Look me.", "Like this. No. Like this.", "You do. Me sit on hands.", "Yes, {x}. Yes. No.", "Ow. See? Not like that.", "Small hand on big hand. So."],
    old: ["{x} learns fast. I need a new secret.", "Ask me why after supper, {x}. Now pull.", "That was my teacher talking, out of my mouth.", "Wrong way around, {x}. But it works.", "Again. My hands learned it from again.",
      "If {x} sighs once more, I sigh back.", "You hold it like a fish. It is not a fish.", "I never knew that I knew this.", "My face is not where the work is, {x}.", "How do I show something my hands just do?"],
    late: ["Good question, {x}. I'm stalling.", "{x} got it on the first try. Rude.", "That's exactly how I got it wrong, too.", "Don't help. Don't help. Fine, I'll help.", "When I was your age... no. Start over.",
      "Nobody showed me. It shows.", "Forget what I said. Watch what I do.", "Soon {x} will call it easy. I'll smile."]
  });
  G.chat('learn', {
    early: ["Hand want be {x} hand.", "Eye know. Hand not listen.", "{x} make look easy.", "Me nod. Me not know.", "Head full. Stop words.", "Slow, {x}. Slower."],
    old: ["{x} shows it with one hand. I have two.", "When {x} does it, the thing obeys.", "First over, then under. Or was it under?", "Three times wrong, and {x} only smiled.", "My fingers learned it before I did.",
      "One day I will do it better. Not out loud.", "So much to know about one small knot.", "Feel it, says {x}. I only feel a stone.", "I carried water for a year before I saw this.",
      "I will say I understood. Then I will practice."],
    late: ["Wait, go back. What did you do with that hand?", "I took notes. I can't read them.", "Got it. Got it. Lost it.", "{x} keeps saying 'simply.' It isn't.", "I'll pretend I knew that.",
      "Nobody's born knowing this. {x} was.", "It made sense while {x} was talking."]
  });
  G.chat('wait_tool', {
    early: ["{thing} not here. Me here.", "Where {thing}? Who has?", "Hands ready. Nothing in them.", "Me wait loud. Hmm. Hmmm.", "Teeth cut it? No. Wait."],
    old: ["An empty hook. I know what hung there.", "I will sit where they have to walk past me.", "Soon, they said. Soon has a long beard by now.", "I could do it by hand. No. I could not.",
      "We should have made two. I said so in spring.", "Somebody is using the {thing} and humming.", "I have swept twice. I never sweep.", "When it comes back, and it will come back...", "If there is a new dent, I will know."],
    late: ["It says 'back soon.' It says it in old ink.", "Borrowed 'for a minute.' It's Thursday.", "I happen to be standing here. With a nail.", "How long can they possibly need it?",
      "I've planned the whole job twice in my head.", "If I whistle, they'll feel watched.", "Who has the {thing}? No, who really has it?", "Sleeves up, gloves on, nothing to hold."]
  });
  G.chat('tool_broken', {
    early: ["Crack. Not me. Crack not me.", "{thing} dead. Dig hole?", "Two now. Both bad.", "Handle here. Rest there.", "Where other half? Fly far.", "Long friend. Short now."],
    old: ["It was my father's. So was the last handle.", "I heard it coming for three days.", "At the knot. I told it about that knot.", "I did not know that I could hit that hard.", "It had one good day left. Yesterday.",
      "You served me well. Nearly to the end.", "Now who tells the one I borrowed it from?", "One half is in the bushes. I ducked.", "My hands still think they are holding it."],
    late: ["That wasn't me. That was the last person.", "Snap. And the shop's just closed.", "There's my whole afternoon, in two pieces.", "If I hold it together, it almost works.", "Guaranteed for life, it said. Whose?",
      "It was fine until I said 'still going strong.'", "I'll glue it where I glued it last time.", "I've got the handle. Who's got the rest?"]
  });
  G.chat('stuck', {
    early: ["Me look at it. It look at me.", "Throw it. Get it. Sorry.", "Turn it. Turn it. Same.", "Idea near. Idea gone.", "Rock not tell me.", "Sit on it. Now broken.", "Ask river. River talk fast.",
      "Hit it. Hit it nice. Nothing.", "Walk away. It follow in head."],
    old: ["I have asked the goat. She walked away.", "It was clear as water in the night.", "Walk around the house. Twice. The other way.", "The answer is sitting right behind my ear.",
      "If I sleep, it will come. Or morning will.", "I pulled at it until it was a different knot.", "My father scratched his head here, too.", "How can all the parts be right and this wrong?",
      "Begin again at the beginning. Where was that?", "I frown at it. It has seen frowns before."],
    late: ["Eleven ideas. All of them bad. One's loud.", "I'll wash the dishes. That's where ideas are.", "It can't be that. I checked that. Check that.", "If I explain it to the lamp, maybe.",
      "I was so close. Or very far, facing it.", "Somebody clever would've stopped by now.", "I know less than I did this morning.", "I had it in the bath. I had it all."]
  });
  G.chat('idea', {
    early: ["Head itch. From inside.", "{thing}. In here. Get out.", "Nobody talk. It come.", "Wait. What if. Wait.", "Stick and stone. Oh. Oh.", "Me saw it in sleep.", "Why nobody do this? Me do.", "Something big under hair.",
      "Draw in dirt. Wind, stop.", "This on that. Tie. Ha.", "Head do it. Hand, you now.", "Two things. One thing. Oh.", "Me stop chew. Me think.", "Shh. {thing} talk to me.", "Nobody need this. Yet."],
    old: ["What we need is {athing}. Is it not?", "My grandmother would laugh. Then use it.", "Quick, a stone to scratch it on.", "I see the {thing}, all but the middle.", "It came while I was looking for my shoe.",
      "With {athing} I could do this sitting down.", "Do not run, little thought. Come here.", "They will say it cannot be done. Good.", "If this goes with that, and that goes round.", "I cannot sit. I have an idea in my legs."],
    late: ["Where's a pencil? Where's anything?", "What about {athing}? Don't laugh yet.", "It's either genius or lunchtime.", "I'll need string, a spoon, and some nerve.", "I thought of it on the stairs. Always stairs.",
      "Somebody must've tried this. Right? Nobody?", "On the back of this envelope: {athing}.", "It's so simple that I don't trust it."]
  });
  G.chat('proud', {
    early: ["See {thing}? Ask who.", "Walk past it. Slow. Again.", "Small thing. Big chest.", "You say good. Say it.", "Show bird. Bird look twice.", "Sleep near it. One eye open.", "{thing} make me tall.",
      "Even tree lean to look.", "Me not say. Me point.", "These hands. Look. These.", "Nobody clap. Me clap.", "Drop it. Pick up. Still good.", "First one in all world.", "You ask, me tell. Ask."],
    old: ["They stopped to look. I looked away. Nearly.", "The {thing}? That is nothing. Come closer.", "It is crooked, and it holds. So am I, so do I.", "My father would say hm. That was his praise.",
      "I pass it on my way to everywhere.", "Somebody asked who made the {thing}. Me.", "One does not brag. One leaves the door open.", "Even my aunt found nothing wrong with it.", "I could look at it until the soup is cold.",
      "I show it to guests before they sit down.", "They asked how long it took. I said a day.", "In ten winters I will say it was bigger.", "I have stopped saying that it was easy."],
    late: ["Ask me what I did today. Go on, ask.", "It's a bit crooked. It's mine, though.", "The {thing}? I had a free afternoon.", "Somebody used it today. Without asking how.", "I still pat it when nobody's around.",
      "You should've seen the nineteen before it.", "Say something nice. I'll act surprised.", "I walk the long way so we pass it.", "It squeaks, but it squeaks my tune.", "No plan, and you can tell, and I love it.",
      "Somebody asked if I'd bought it.", "I could retire now. I won't, but I could."]
  });

  /* ---------------------------------------------------------------- little, plenty, nothing to do */
  G.chat('scarce', {
    early: ["Last {thing}. Me sit on it.", "Before: here. Now: far.", "Count. One. Count again. One.", "Where all go? We used it.", "Hide it deep. Where me hid?", "Few {thing}. Many hands."],
    old: ["I used to trip over {thing} right here.", "That is the last of the {thing}. I looked.", "Walk farther, dig deeper, ask nicer.", "We used it as if the hill would refill.", "Somebody has hidden {thing}. I can tell.",
      "Use the small piece. And then the smaller one.", "My father threw away more than we have now.", "Every bit that is left has three owners.", "Say 'enough.' Say it as if there were some.",
      "Some dream of feasts. I dream of {thing}.", "We used to build with it. Now we weigh it.", "I found a crumb of it in my shoe. I am rich."],
    late: ["The sign says {thing}. There isn't any.", "Prices went up while I was reading the price.", "I'm saving the rest for something. For what?", "People are so polite about {thing} lately.",
      "Scrape the corners. That's nearly a handful.", "I counted it out loud, and everyone got quiet.", "Grandpa used to kick it out of the way.", "Everyone's got a cousin who has some.", "I used to give this away. Ask anyone.",
      "Shake the box. Shake it like you mean it."]
  });
  G.chat('full_store', {
    early: ["Much. Much much.", "Pile up to chin. Me smile.", "Winter, come. Me laugh.", "Even mouse fat now.", "Where me put this? On you.", "Smell all of it. One by one."],
    old: ["The pile is taller than the one who counts it.", "Let it snow. I have counted everything twice.", "Do not pull at the bottom one.", "My mother never saw a pile like this.", "Even the mice are choosy this year.",
      "Some people look at the stars. I look at this.", "Somewhere under all this is my other shoe.", "A full store, and everybody says good morning.", "Count it again. I enjoy it.", "Grain, grain, roots, grain, and what is that?"],
    late: ["We'll be eating this until we hate it.", "I stacked it so nicely that nobody may eat.", "One more jar and the whole thing comes down.", "Feels like money. Smells like onions.",
      "Who's been labeling these? 'Stuff.' Helpful.", "Breathe in. Squeeze past. Don't sneeze.", "A good problem. It's still on my foot.", "This time last year it was two sacks and me."]
  });
  G.chat('rest', {
    early: ["Grass soft. Work far.", "Me only blink. Long blink.", "Ant walk on me. Fine.", "Do nothing. Me good at it.", "Legs off. Me sit.", "Cloud work. Me watch.", "Legs say thank you.", "Work can come to me."],
    old: ["Only until that cloud has passed the hill.", "My legs are still walking. Let them finish.", "This stone fits me. It took years.", "If somebody asks, I am thinking.", "The work is not going away. I checked.",
      "Shoes off. Hello, toes. All still here.", "I could sleep on a fence. I have.", "I will get up when the goat gets up.", "Listen to that. Nobody needs me."],
    late: ["Five minutes. Turn the clock around.", "I sat down and heard all of me creak.", "I'll just lie here until I...", "Nothing hurts if I don't move. So.", "My list can't see me from here.",
      "Just until the whistle. Was that it?", "I'm up. I'm nearly up. I'm thinking about up.", "Somebody else's turn to look busy."]
  });

  /* ---------------------------------------------------------------- two at a time: [what one says, what the other answers] */
  G.chat('x_work', {
    early: [["You lift. Me say up.", "No. Me say up."], ["You slow.", "You loud."], ["Stop sing.", "Then arms stop, too."], ["Rock on my foot.", "Me see. Nice rock."], ["Back hurt.", "Lean on my back."],
      ["You drop it.", "It want down."], ["Arms tired.", "Be tired there. Not here."], ["What we make?", "Me thought you know."], ["Me four. You?", "Also four. Bigger four."], ["Race?", "Race. Go. What we race?"],
      ["That my stick.", "Stick not say that."], ["What smell?", "Not me. Little bit me."], ["You help or you look?", "Look. You do it good."]],
    old: [["You are humming the same three notes.", "I only know three."], ["Are we nearly done?", "We are nearly begun."], ["Your row is crooked.", "My row is friendly."],
      ["My father worked until dark.", "Your father had you to help him."], ["Do you ever stop talking?", "Once. We both disliked it."], ["I am faster today.", "You are louder today."],
      ["What would you do if we were done?", "Complain that there is nothing to do."], ["Your cousin works twice as fast.", "My cousin does everything twice."], ["Careful, that is my thumb.", "It looked like part of the wood."],
      ["I dreamed of this work all night.", "Then you have done your share. Sit."], ["Listen. A lark.", "That is my knee."], ["We make a good pair.", "One of us does."],
      ["Tell me the story with the goat again.", "Only if you laugh at the right place."]],
    late: [["You missed a spot.", "I'm saving it for you."], ["Are you singing or in pain?", "It's a long song."], ["Same time tomorrow?", "Don't say tomorrow. I'm still in today."],
      ["Hand me the small one.", "That's the small one."], ["That's not how they showed us.", "They aren't here."], ["I think I've got the hang of it.", "That's the wrong end."],
      ["Who taught you to do it like that?", "You did. Last spring."], ["We're actually ahead.", "Shh. They'll give us more."], ["Talk to me, or I'll fall asleep.", "My cousin bought a gate."],
      ["You're very quiet today.", "I was counting. I was at nine hundred."], ["Can I ask you something?", "You're going to ask me to hold it."], ["It's supposed to be a two-person job.", "Which of us is the second one?"],
      ["Switch? My arm's asleep.", "Don't wake it. It's the only one resting."]]
  });
  /* the one who comes to help speaks first */
  G.chat('x_help', {
    early: [["Me hold. You hit.", "Not move thumb."], ["You need arm?", "Two arm. And back."], ["Push?", "Push. Not me. Rock."], ["Me help.", "Last time you help. Ow."], ["Heavy end mine.", "Good. Me like you."],
      ["Where it go?", "Up there. Sorry."], ["Me pull thorn.", "Slow. Slow. Ow. Thank."], ["Hand.", "Hand."], ["You on ground.", "No. Ground come up."], ["Take my water.", "Half. You half."],
      ["Both pull. Now.", "Now now, or soon now?"], ["Me bring food.", "Best help."], ["You sit. Me do.", "Me sit. Me say how."]],
    old: [["I came to help.", "Then hold this. And that. And the goat."], ["Shall I take the other end?", "Take both. I will encourage you."], ["You looked as if you needed a hand.", "That is my face. But stay."],
      ["Tell me when.", "Now. Before now, to be honest."], ["My mother sent me to help you.", "Did she send bread, too?"], ["I have no work today.", "You had no work today."],
      ["Is it meant to hang like that?", "It is meant to be held by two."], ["You did this alone?", "I was waiting for somebody to be amazed."], ["I will not say a word.", "You have never lasted until noon."],
      ["Last year you helped me with the roof.", "And it still leaks. I am sorry."], ["Give me that before you hurt yourself.", "Too late, but take it."], ["Where do you want this stone?", "Where it was before. I was wrong."],
      ["I can do that part.", "You can. That is why I saved it."]],
    late: [["Need a hand?", "I need three. One's a start."], ["I've got it. I've got it.", "You've got my sleeve."], ["Want me to hold the ladder?", "I want you to hold it still."],
      ["I brought the right tool.", "That's a ladle. But thank you."], ["I've done this before.", "Successfully?"], ["I can stay an hour.", "You said that last Sunday. It got dark."],
      ["You should've called me sooner.", "I did. You said 'in a minute.'"], ["Let me. You've been at it all day.", "Don't be kind now. I'll cry."], ["It's stuck.", "It's bolted. Wait. Let me show you."],
      ["That's one you owe me.", "Nine. I keep a list."], ["Just say where to stand.", "Out of the light, please."], ["I'm not strong, but I'm here.", "That's most of it."], ["What can I do?", "Keep everyone else from helping."]]
  });
  G.chat('x_food', {
    early: [["You eat my half.", "Halves look same."], ["What this?", "Not ask. Eat."], ["You chew loud.", "Food loud. Not me."], ["One left.", "Look. Behind you. Deer."], ["You have thing on face.", "Me save it."],
      ["Me not hungry.", "Then why hand in my food?"], ["More?", "Belly no. Mouth yes."], ["Good?", "Ask when mouth empty."], ["Me save this for winter.", "You chew it now."], ["Here. For you.", "Bite gone already."],
      ["Give.", "Look nice first."], ["You big piece. Me small.", "Swap. You look sad."], ["Eat slow.", "You eat slow. Me eat."]],
    old: [["You gave me more than you took.", "Eat before I notice."], ["Slowly. It is not running away.", "I grew up with five brothers."], ["What is in this?", "First say if you like it."],
      ["There is one piece left.", "I see it. It sees me, too."], ["You always bring too much.", "You always say so with a full mouth."], ["My mother did it differently.", "Your mother is welcome to come and show me."],
      ["Shall we keep some for tomorrow?", "We could. We are not going to."], ["You are quiet.", "I am busy being happy."], ["Is that your third?", "I stopped counting for you."], ["It is not much.", "It is with you."],
      ["I saved you the good piece.", "What do you want from me?"], ["Eat, you are all bones.", "They are good bones."], ["You eat as if somebody is coming to take it.", "Somebody did, once."]],
    late: [["I'm not hungry.", "Then whose fork is that?"], ["Do you like it?", "I'm on my third. What do you think?"], ["I made it from memory.", "Whose?"], ["You cut that in half?", "There's a big half. It's yours."],
      ["You're humming while you chew.", "It's that good. Or I'm that hungry."], ["How was your day?", "Ask me after this bite. And the next."], ["You're smiling at your plate.", "It's been nicer to me than most."],
      ["Who's doing the dishes?", "Look at that. I'm suddenly asleep."], ["Grandma's recipe?", "Grandma's pot. My mistakes."], ["We never sit down like this.", "Don't say it. Somebody will knock."],
      ["Leave some for the others.", "I'm leaving them the plate."], ["What's this bit?", "The good bit. Give it here."], ["Sit down while you eat.", "If I sit, I'll stay."]]
  });
})();
