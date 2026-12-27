/* What people say: being stuck, thanks, news, dreams, stories, children, seasons, meals, work, belief. Six ways of speaking, from the first days to
   today (design/TALK.md). Written as one line per conversation; " / " passes the word to the other. */
(function () {
  function say(topic, levels) { G.TALK[topic] = levels.map(function (list) { return list.map(function (c) { return c.split(' / '); }); }); }
  function need(want, levels) { (G.TALK.needs = G.TALK.needs || {})[want] = levels.map(function (list) { return list.map(function (c) { return c.split(' / '); }); }); }

  say('stuck', [
    ['Head empty. / Mine too.', 'No. No. No. / Sit. Fruit. / Mm.', 'Not work. / Again? / Not work again.'],
    ['Me think and think. Nothing come. / Maybe thing is shy.', 'Head hurt. / Put water on it. / Now head hurt and wet.', 'Me stuck like foot in mud. / Then no kick. Sink slow.'],
    ['I have tried it every way I know. / How many ways is that? / Two.', 'It will not come to me. / Then go and do something else. / I did. That did not work either.', 'I am stuck. / I would help, but I came to ask you something.'],
    ['I have turned it over so often the edges are worn off. / Leave it out in the rain a night.', 'There is an answer, and it is laughing at me. / Let it. It will get tired before you do.', 'My father would have known. / Your father asked me every time.'],
    ['I confess I am quite at a loss. / Then you are in excellent company.', 'I have made eleven drawings and learned nothing. / You have learned eleven things. / I have learned one thing eleven times.', 'It is maddening. It is right there. / Where? / If I knew that.'],
    ['I give up. / You gave up yesterday. / I gave up on giving up.', 'Nothing works. / Have you tried turning it off and on? / It is a chair.', 'I am so stuck. / Want to talk it through? / I want you to tell me the answer. / Ah.']
  ]);
  say('thanks', [
    ['You. Good. / Me good? / Mm. Good.', 'Here. Fruit. / Why? / You know why.', 'You help. / Mm. / Mm.'],
    ['You bring it. Me not forget. / Me forget already.', 'You good friend. / You have leaf in hair. / Good friend with leaf.', 'Me owe you. / Fish? / Fish.'],
    ['Thank you for helping me. / It was on my way. / It was on the other side of the river.', 'I did not think you would really come. / I said I would. / People say things.', 'You stayed the whole night. / You snore when you are ill. / You stayed anyway.'],
    ['I will carry this kindness a long way. / Carry the water too, then.', 'My mother would have baked you something. / And you? / I baked it. That is why I am warning you.', 'If you ever need me, call. / I will call softly. You always come running.'],
    ['I am much obliged to you. / Nonsense. I enjoyed it. / Nobody enjoys hauling clay.', 'You have been more than kind. / Do stop. You will make me kind again.', 'I shall never be able to repay you. / Good. Then we need not keep count.'],
    ['Hey, thanks for earlier. / For what? / You know. For showing up.', 'I owe you one. / You owe me about nine. / Nine it is.', 'You did not have to do that. / I know. That is why it was fun.']
  ]);
  say('news_new', [
    ['{name}. {thing}. Come see. / Ooh.', '{name} make. Look. / What it do? / Look.'],
    ['You see what {name} make? / No. / {thing}! With hands!', '{name} show me {athing}. / What for? / Me not ask. Me clap.', '{thing}. {name} make it. / Me want one. / Everybody want one.'],
    ['Have you heard? {name} made {athing}. / Does it work? / Better than {name} does.', '{name} has been hiding something all week. / What is it? / {athing}. Come and look.', 'We have {athing} now. / Since when? / Since {name} stopped sleeping.'],
    ['They say {name} made {athing}. / They say a lot. / I held it in my hands.', '{name} is walking around like a rooster. / Why? / {athing}. The first one ever. / Then let the rooster walk.'],
    ['Have you seen it? {name} has produced {athing}. / Whatever will they think of next? / Sleep, one hopes.', 'I am told {name} succeeded at last. / With the {thing}? / And with only the one small fire.'],
    ['Did you see what {name} did? / The {thing}? Everyone is talking about it. / I called it first.', '{name} actually built {athing}. / No way. / Way. It even looks good.']
  ]);
  say('news_birth', [
    ['Small one. New. / Where from? / {name}.', 'Listen. Cry. / Small one! / {baby}.'],
    ['{name} have baby! {baby}! / Boy, girl? / Loud.', 'You see {baby}? / So small. / You was small too. / Never.'],
    ['{name} has a little one. {baby}. / Is everyone well? / Everyone but the father. He is lying down.', 'Have you held {baby} yet? / I am afraid to. / So was I. Then you cannot stop.'],
    ['{baby} was born when the birds began. / That is a good hour. / It was a long night before the good hour.', 'They named the child {baby}. / That is a big name for such a small person. / {baby} has time to grow into it.'],
    ['I hear {name} has a fine new baby. / {baby}. Yes. Lungs like a steam whistle.', 'They have called the child {baby}. / Charming. Whom does it resemble? / A potato, at present.'],
    ['{baby} is finally here. / Oh my goodness. How is {name}? / Tired. Happy. Mostly tired.', 'Have you met {baby} yet? / I have seen forty pictures. / Only forty?']
  ]);
  say('news_death', [
    ['{dead}. / Mm. / Mm.', '{dead} not wake. / Me know. / Sit here.'],
    ['{dead} gone. Fire feel smaller. / Sit close. Make fire big.', 'Me still look for {dead}. / Me too. By the water.', 'Who tell the fish story now? / You. / Me tell it wrong. / Good.'],
    ['I keep setting out a bowl for {dead}. / Leave it. Somebody always needs a bowl.', 'I dreamed that {dead} was laughing at us. / That sounds like {dead}.', 'I never told {dead} how much I learned. / {dead} watched you work. That is telling.'],
    ['We are fewer at the fire without {dead}. / We are more than we were when {dead} came.', '{dead} said the river never hurries and still arrives. / {dead} was late for everything. / Yes. And got there.'],
    ['I found {dead}\u2019s hat today. / What did you do with it? / I put it on. It is much too big.', 'It is strange, is it not? The house is so quiet. / {dead} hummed, you know. All day long. / I had forgotten that. Thank you.'],
    ['I almost told {dead} something funny today. / Tell me. / It is not the same. / I know. Tell me anyway.', 'I miss {dead}. / Me too. / Want to go for a walk? / Yeah.']
  ]);
  say('news_arrive', [
    ['New one. / Bite? / No bite. {name}.', 'See? Two legs. Like us. / Mm. {name}.'],
    ['Stranger come. {name}. / Good stranger? / Bring nothing. Eat much. Good.', '{name} walk long way. / From where? / Point there. / There is far.'],
    ['There is somebody new by the fire. {name}. / Where from? / From past the hills. There is a past the hills.', 'Have you talked with {name}? / A little. {name} says our water tastes of flowers. / Does it?'],
    ['{name} followed our smoke for nine days. / Then we had better feed the fire. And {name}.', 'Give {name} a warm corner. / Mine? / You have two.'],
    ['Have you met {name}? / Briefly. A firm handshake and very sad shoes.', 'We have a newcomer, {name}. / How splendid. Can {name} sing? / Loudly.'],
    ['Did you meet {name} yet? / Yeah, seems nice. / Does not know anyone. Let us say hi.', '{name} just moved here. / On purpose? / Be nice.']
  ]);
  say('dream', [
    ['Night. Eyes shut. See thing. / What thing? / Big. Bright. Gone.', 'Head make picture. / Fruit? / Not fruit.'],
    ['Me sleep, me see strange thing. / Eat too much fish. / Fish not talk like that.', 'Sleep show me something. / Good something? / Me want to sleep more.'],
    ['I dreamed of {dream}. / What does it mean? / I hoped you would know.', 'Last night I saw {dream}. / You were asleep. I heard you. / I saw it asleep.'],
    ['A dream sat on me all night. {dream}. / Some dreams are only supper. / This one looked at me.', 'I dreamed of {dream}. / Tell it to the river, my mother said. / I did. The river wants to know more.'],
    ['I had the most curious dream. {dream}. / Cheese before bed? / I assure you it was not the cheese.', 'I cannot shake it. I dreamed of {dream}. / Write it down before it goes. / It does not seem to be going.'],
    ['Okay, weird dream last night. {dream}. / That is so specific. / Right? It felt like a message. / From who? / That is the weird part.', 'I dreamed of {dream}. / You need a vacation. / I need whatever that was.']
  ]);
  say('teach', G.TALK.teach ? G.TALK.teach.map(function (l) { return l.map(function (c) { return c.join(' / '); }); }) : [[], [], [], [], [], []]);
  say('story', [
    ['Before. No {thing}. / None? / None.', 'You know {thing}? Me see first. / Ooh.'],
    ['When me small, no {thing}. / How you live? / Cold. Hungry. Fast.', '{name} make first {thing}. / You there? / Me hold the other end.'],
    ['When I was your age there was no {thing}. / None at all? / We did not know we were missing it.', 'Do you know who made the first {thing}? / Who? / {name}. And burned a thumb doing it.'],
    ['Before the {thing}, winters were longer. / Winters are always the same. / You did not have to live in them.', 'I was there when {name} made the first {thing}. / What did people say? / That it would never last.'],
    ['In my day, child, one managed without the {thing}. / However did you? / Badly, but with excellent posture.', 'I was there when {name} made the first {thing}. / Were you impressed? / I was underneath it.'],
    ['When I was a kid we did not have the {thing}. / What did you do all day? / Complained that we were bored.', 'You know {name} invented the {thing}, right? / Everyone knows that. / I knew {name}. Terrible at cards.']
  ]);
  say('kids', [
    ['Run! / Run! / Why run? / Run!', 'Stick. / My stick. / Big stick!', 'Boo. / Aah!'],
    ['You it! / No, you it! / Tree it!', 'Me find worm. / Me find two worm. / Me find worm with friend.', 'Me strong. / Me strong. / Lift rock. / You lift rock.', 'You eat bug? / No. / Good bug.'],
    ['I bet I can jump over that. / You cannot. / I nearly can.', 'Let us be goats. / I am always the goat. / You are good at it.', 'My tooth fell out. / Let me see. / I planted it.', 'Do not tell. / Tell what? / Good.'],
    ['I will be the queen and you be the horse. / I was the horse yesterday. / You are a very good horse.', 'There is a monster behind the pen. / It is a goat. / It is a monster goat.', 'When I am old I will eat only honey. / When I am old I will be your honey man. / Deal.'],
    ['Race you to the bridge. / My shoes are new. / Then lose slowly.', 'What are you building? / A machine that does chores. / What does it do now? / Falls over.', 'I am not allowed to go there. / Neither am I. / Shall we?'],
    ['Do you want to play? / Play what? / I do not know. Lava. / The floor is always lava.', 'My dad can fix anything. / My mom can break anything. / Cool.', 'Can you keep a secret? / Yes. / I have a frog in my pocket.', 'Tag. / I was not playing. / That is why you lost.']
  ]);
  say('kid_adult', [
    ['That? / Tree. / That? / Also tree.', 'Up! / You heavy. / Up!'],
    ['Why sky blue? / Ask sky. / Sky not talk.', 'Me help! / You help. / Me tired.', 'Where sun go at night? / Bed. / Where bed?'],
    ['Why do I have to sleep? / So you grow. / I grew yesterday.', 'What is it for? / Everything. / What is it really for?', 'Can I hold it? / Careful. / I am careful. / That was not careful.'],
    ['Were you ever small? / Smaller than you. / Who carried you? / Somebody just as tired.', 'Who made the river? / It made itself. / Can I make myself a river?', 'Is that true? / Nearly. / Tell me the part that is not.'],
    ['Why does the kettle whistle? / Because it is happy. / It sounds cross.', 'May I come too? / It will be dreadfully dull. / I like dull.', 'What is on the moon? / Mountains, they say. / Who are they?'],
    ['Are we there yet? / We have not left. / Are we there now?', 'Why? / Because. / Because why? / Because it is seven in the morning.', 'Do fish get thirsty? / That is a great question. / So you do not know.', 'Can we get a dog? / Ask your mother. / She said ask you.']
  ]);
  say('welcome', [
    ['You. Far? / Far. / Sit.', 'Hungry? / Hungry. / Here.'],
    ['You new. Me show you water. / Good water? / Best water. Only water.', 'What they call you there? / Same as here. / Good. Easy.'],
    ['You must be tired. Sit here. / Is this somebody\u2019s place? / Yours, if you sit on it.', 'What was it like where you lived? / Flatter. / Flatter?'],
    ['The first night in a new place is long. / It was. / The second is shorter. Eat.', 'If you hear drumming at night, that is only us. / And the other sound? / That is also us.'],
    ['I do hope you will be comfortable here. / Everyone stares so. / They are admiring your buttons.', 'Allow me to show you around. / Is there much to see? / It takes four minutes. Five with the goat.'],
    ['Settling in okay? / Everyone keeps bringing me soup. / Yeah, that will go on for a while.', 'If you need anything, just knock. / Which door? / Any of them, honestly.']
  ]);
  say('child_expected', [
    ['Belly. Kick. / Kick? / Hand here. / Oh.', 'Two in here. / Two? / Me. And small.'],
    ['Small one kick all night. / Kick me too. / Good. Now you know.', 'What we call it? / See face first.'],
    ['It turned over just now. / What does it feel like? / Like a fish that knows me.', 'I am hungry again. / You just ate. / That was for me. This is for the other one.', 'Are you afraid? / A little. Are you? / I am carving things. So, yes.'],
    ['My mother says it will be a girl. / Your mother said that about the goat.', 'What if we do it wrong? / Everyone does. Look how well they turned out.'],
    ['I have knitted three hats. / It will have one head. / One must be prepared.', 'You are staring at me again. / I am staring at both of you.'],
    ['I read that it can hear us now. / Hi in there. / Do not shout. / I am introducing myself.', 'We still have no name. / We have a list. / We have nine lists.']
  ]);
  say('spring', [
    ['Green. / Green. / Mm.', 'Bird back. / Bird loud. / Good loud.'],
    ['Snow go. Mud come. / Mud better. / Mud in ear.', 'Flowers! / Eat? / No eat. Look.', 'Sun stay longer. / Sun like us now.'],
    ['Everything is coming up at once. / Even the things I did not plant.', 'Do you smell that? / Rain on warm ground. / I waited all winter for that.', 'The bees are awake. / So is my nose.', 'Is it too early to sow? / Ask the ground. / It says it is cold.'],
    ['Spring owes us nothing and pays anyway. / Do not say it so loud.', 'The old tree is budding on the side that burned. / Trees do not hold grudges.', 'I found last year\u2019s knife under the snow. / I found last year\u2019s bread.'],
    ['What a morning. One feels quite reborn. / One\u2019s back does not.', 'The apple trees are in bloom. / I have been sneezing in their honor.', 'I have opened every window. / I noticed. So have the pigeons.'],
    ['It is finally warm. / It is eleven degrees. / I am wearing shorts.', 'I am going to plant tomatoes this year. / You say that every year. / Every year I mean it.', 'Spring cleaning? / I moved a chair. / Good start.']
  ]);
  say('summer', [
    ['Hot. / Water? / Water.', 'Sun big. / Shade. / Mm. Shade.'],
    ['Too hot for work. / Too hot for talk. / Yes. / Shh.', 'River good today. / You smell of fish. / Good fish.', 'Fly on you. / Fly live there now.'],
    ['The stones are too hot to sit on. / Sit on the goat. / The goat is hot too.', 'Listen to that. Every cricket in the world. / Tell them we are sleeping.', 'I could stay in the river until autumn. / You are already wrinkled.', 'It is so bright at night, I forget to go to bed. / I noticed.'],
    ['In heat like this even the shadows lie down. / Move over, then.', 'The barley is as high as my belt. / You wear it low.', 'We will miss this in the cold. / We complained about it at breakfast. / That is how we will miss it.'],
    ['Lemonade would be the very thing. / What is a lemon? / I read about them.', 'It is positively tropical. / You have taken off one glove. / I am giving in to it.', 'The children have been in the pond since noon. / Which children? / All of them.'],
    ['Did you put on sunscreen? / It is cloudy. / Your nose says otherwise.', 'I am melting. / Fan? / You are standing in front of it.', 'Beach this weekend? / Everyone will be there. / Then we will fit right in.']
  ]);
  say('autumn', [
    ['Leaf fall. / Mm. / Another.', 'Red tree. / Pretty. / Cold soon.'],
    ['Tree throw leaves at me. / Throw back.', 'Nuts! / Quick. Before squirrel. / Squirrel look at us.', 'Dark come early. / Sit close, then.'],
    ['We should gather more before the frost. / We said that last year. / Last year we were right.', 'Look at the hill. It looks like it is on fire. / Is it on fire? / No. / Good.', 'The geese are leaving. / Do they know something? / They know everything about leaving.', 'I like this light. / It makes everyone look kind.'],
    ['A full store and a short day. That is all I ask. / And dry feet. / And dry feet.', 'The year is folding itself up. / It does it more neatly than you.', 'My bones say frost tomorrow. / Your bones said rain today. / They were thinking ahead.'],
    ['The leaves are very fine this year. / I raked them all this morning. / So I see. / The wind also saw.', 'I have made eleven jars of jam. / For whom? / For February.', 'There is a nip in the air. / I shall fetch the good blanket. / The one with the hole? / That is why it is good.'],
    ['Soup season. / You had soup all summer. / Now it is official.', 'It is dark at five. / Who approved that? / Nobody ever answers.', 'I love this weather. / You love the sweater. / It is the same thing.']
  ]);
  say('winter', [
    ['Cold. / Cold. / Come here.', 'White! Eat? / No taste. / Eat more.', 'Brr. / Brr.'],
    ['Nose gone. / Nose there. / Not feel nose.', 'Snow quiet. / Too quiet. / Boo! / No boo!', 'Winter long. / Tell story. / Long story.'],
    ['Put another log on. / We only have so many. / Then put me on.', 'Your breath is smoking. / I am cooking a thought.', 'I walked to the stores and back and my beard froze. / You look very wise.', 'How long until spring? / Two moons. / You said that last moon.'],
    ['Winter counts your logs for you. / And always gets a smaller number.', 'My grandmother slept with the sheep in years like this. / And how did the sheep feel? / They never said.', 'The river has a skin today. / Do not wake it.'],
    ['I believe my tea has frozen. / Drink faster. / It is a question of character.', 'What a perfectly dreadful wind. / It has been asking for you.', 'Do come away from the window. / I am watching the snow. / It will manage without you.'],
    ['It is too cold to exist. / You are under three blankets. / Barely.', 'Did you clear the steps? / I looked at them firmly.', 'Snow day? / You work from home. / Snow day.']
  ]);
  say('rain', [
    ['Wet. / Wet. / Sky leak.', 'Tree. Under. / Tree leak too.'],
    ['Me wet. / You always wet. / Now me wet outside.', 'Rain good for berry. / Rain bad for me. / Be berry.'],
    ['Listen to it on the roof. / That is not on the roof. That is in my bed.', 'The field needed this. / I did not. / The field thanks you anyway.'],
    ['Rain at midday, guests by night, they say. / Then hide the good bread.', 'I left my shoes outside. / They are boats now.'],
    ['It is coming down in buckets. / I put out buckets. / Then we understand each other.', 'My umbrella has turned inside out. / It has given up. I admire that.'],
    ['Did you bring an umbrella? / I brought optimism. / You are soaked.', 'I love the sound of rain. / Tell that to my laundry.']
  ]);
  say('night', [
    ['Dark. / Me here. / Good.', 'Eyes there! / Owl. / Owl big eyes.', 'Small fires up. Many. / Who make? / Mm.'],
    ['Fire make faces. / Which face? / Yours. Uglier.', 'You hear that? / Your belly. / Good. Not bear.', 'Look up. So many. / Count. / One. Two. Many.'],
    ['Do you think somebody up there is looking at our fire? / I hope they are warm.', 'I should go to sleep. / You said that when the moon was over there.', 'It is so quiet I can hear you thinking. / What am I thinking? / About bread.'],
    ['The fire is low and nobody wants to be the one to get up. / I am old. / You are always old when the fire is low.', 'My father named that star after his dog. / Which one? / The one that follows.'],
    ['How bright the stars are tonight. / Shall we count them? / We lost our place last time.', 'One more story, and then to bed. / You said that two stories ago.'],
    ['Look, no clouds. / I forgot there were that many. / They have been there the whole time.', 'I cannot sleep. / Me neither. / Toast? / Toast.', 'What are you thinking about? / Whether fish know it is night.']
  ]);
  say('meal', [
    ['Good. / Good. / More?', 'Mine. / Half. / Mm. Half.'],
    ['{food} good. / You make? / Fire make. Me watch.', 'You eat fast. / You eat slow. Give.', 'Save some. / For who? / For me.'],
    ['Who made the {food}? / I did. / I will have a little more, then.', 'There is something crunchy in this. / That is the secret. / What is it? / Sand.', 'I could eat this every day. / We do eat this every day.'],
    ['{food} tastes better when somebody else is tired. / Then it must be delicious. I am worn out.', 'Eat. You are thin as a rake. / I have been raking.'],
    ['The {food} is excellent. / It is burnt. / It is excellent on the inside.', 'Pray, pass the {food}. / Use your arms. / I was being civilized.'],
    ['How is the {food}? / Honestly? Really good. / Why do you sound surprised?', 'Are you going to finish that? / Yes. / Are you sure?', 'We should cook together more. / I cooked. You read the recipe out loud. / Together.']
  ]);
  say('work', [
    ['Up. / Up. / Heavy. / Up!', 'Here? / There. / Here?'],
    ['Hold this. / How long? / Until me say. / Say.', 'It lean. / Wind lean it. / No wind.', 'Big {thing}. / Big work. / Big sleep after.'],
    ['Is it straight? / Close one eye. / Now it is straight.', 'You are holding it upside down. / That is why it felt wrong.', 'We will be done with the {thing} by evening. / Which evening?'],
    ['Measure twice, cut once. / I cut twice. / Then go and find another log.', 'My grandfather built like this. / Is his still standing? / Parts of it are very proud.'],
    ['Splendid progress. / You have been sitting down. / I was admiring it.', 'Have we any more nails? / You are sitting on them. / That explains a good deal.'],
    ['Did you read the plan for the {thing}? / There is a plan? / Never mind.', 'We have three parts left over. / Is that bad? / Do not lean on it.', 'Coffee break? / We just started. / Exactly.']
  ]);
  say('faith', [
    ['Look. / What? / Up. / Who make?', 'Tree old. / Mm. / Tree know.'],
    ['Me feel somebody listen. / Who? / No see. Just feel.', 'Something bigger there. / Bear? / Bigger. Kinder.', 'Me put flower there. / Why? / Feel right.'],
    ['We believe this: {tenet} / Did somebody tell you that? / Something did.', 'When I sit with {faith}, I am less afraid. / Of what? / Of the big things.', 'Come once with me to {faith}. / And do what? / Be quiet together. It is not easy.'],
    ['{tenet} My mother said so. / And you believe it? / On most days. On the others I hope it.', 'I was angry at the sky for a year. / And now? / Now we are talking again.'],
    ['I find great comfort in {faith}. / I have noticed. You sing more. / Is it dreadful? / A little.', '{tenet} / That is lovely. / It has held me up more than once.'],
    ['Do you ever pray? / I do not know what I would call it. / That counts.', 'We are meeting tonight, {faith}. / I am not sure I believe it all. / Neither is anyone. There is cake.']
  ]);
  say('doubt', [
    ['Nobody there. / Maybe. / Maybe.', 'Sky just sky. / Mm. Pretty sky.'],
    ['Me call. Nothing call back. / Maybe it sleep. / Long sleep.', 'You think tree hear? / Me think tree is tree.'],
    ['I sat there all evening and felt nothing. / Not even the cold? / Only the cold.', 'I am not sure about {faith}. / You may still come for the singing. / I do come for the singing.'],
    ['My father believed enough for both of us. / And now? / Now I look, and I am not sure, and I miss him.', 'If it is true, it will not mind my asking. / And if it is not? / Then nobody minds.'],
    ['I confess I have questions. / {faith} has room for questions. / I have rather a lot of them.', 'I should like to believe it. / That is where many begin.'],
    ['I grew up with it. I just do not feel it anymore. / That is okay. / You are not disappointed? / In you? Never.', 'I think it is just us here. / Maybe. We could do worse than us.']
  ]);
  say('rite', [
    ['Come. / Where? / All go.', 'Sing. / Mm mm. / Mm mm mm.'],
    ['Tonight we sit. / Everyone? / Everyone. Bring warm thing.', 'Me like when all quiet. / Me like when all loud after.'],
    ['Are you coming to {rite}? / I would not miss it. / You slept through the last one. / With all my heart.', 'It was good tonight. / The part where nobody spoke? / That part.'],
    ['{rite} comes around, and we are all a little older. / And the song is still too high for you.', 'Did you bring flowers? / I brought bread. / The living also need remembering.'],
    ['I do look forward to {rite}. / So do my feet. We dance too seldom.', 'What a turnout. / Even old Tomas, and he believes in nothing. / He believes in company.'],
    ['You going to {rite} later? / Yeah. I need it this week. / Save me a seat.', 'I always feel lighter after {rite}. / Same. And hungrier.']
  ]);

  need('carry', [
    ['Arms. Ow. / Mine. Ow.', 'Heavy. / Put down. / Need it.'],
    ['Arms tired. Always carry. / Use head. / Head tired too.', 'Me drop half. / Birds happy.'],
    ['I walked that way six times today. / I know. I counted for you. / You could have helped. / I was counting.', 'Whatever I carry, I need one more arm. / I have two. / Those are busy too.'],
    ['My shoulders are older than the rest of me. / Mine left years ago.', 'Two trips make a road, my uncle said. / Your uncle never carried anything.'],
    ['I am little better than a mule. / A mule would complain more. / I have only paused for breath.', 'Surely this can be done in fewer journeys. / One, if you are brave.'],
    ['I am doing it in one trip. / You have nine bags. / One trip.', 'Why is everything so heavy? / You packed the rocks. / I like the rocks.']
  ]);
  need('food', [
    ['Belly. / Loud. / Mm.', 'Eat? / None. / Oh.'],
    ['Me hungry. / Me hungry first. / We hungry same.', 'Berries again. / Berries good. / Berries again.'],
    ['There is hardly anything left in the stores. / I had only a little. / Everyone had only a little.', 'I dreamed of a fish as long as my arm. / And? / I woke up before supper.'],
    ['An empty pot rings the loudest. / Then ours is singing.', 'We are more mouths every year. / And more hands. / The hands eat too.'],
    ['I could eat a horse. / Please do not say that near the horse.', 'Supper is rather modest tonight. / It is a turnip. / It is a modest turnip.'],
    ['There is nothing to eat. / The shelf is full. / Of ingredients.', 'I am starving. / You ate an hour ago. / That was the past.']
  ]);
  need('warmth', [
    ['Brr. / Mm. Brr.', 'Cold night. / Come. Close.'],
    ['Me shake all night. / Me hear teeth.', 'Fire far. Cold near. / Move. / Too cold to move.'],
    ['I could not feel my feet this morning. / Were they there? / I had to look.', 'The wind knows every hole in my clothes. / Mine invited friends.'],
    ['This cold has a grudge. / What did you do to it? / I complained about the summer.', 'I sleep in everything I own. / I can see that. Is that my scarf?'],
    ['There is a draft. / There is always a draft. / This one has a voice.', 'My fingers are quite blue. / They suit your eyes.'],
    ['Who touched the heat? / Nobody. / Somebody did.', 'I am cold. / Put on a sweater. / I am wearing yours. / I noticed.']
  ]);
  need('rest', [
    ['No sleep. / Rock? / Rock.', 'Eyes heavy. / Shut. / Rock.'],
    ['Me sleep on root. / Root win? / Root win.', 'All night turn. This side, that side. / Me know. You kick.'],
    ['I woke up more tired than I lay down. / Where did you go? / Nowhere. That is what is so unfair.', 'My back has a mind of its own. / What does it say? / Ow.'],
    ['A bad bed makes a long year. / Then we have lived for centuries.', 'I heard every owl. / There is only one. / He has a great deal to say.'],
    ['I have not closed an eye. / I heard you snoring. / That was resentment.', 'This mattress is a personal enemy. / Shall I speak to it?'],
    ['I slept terribly. / You slept until ten. / Terribly, until ten.', 'I need a nap. / You just got up. / That is when I need it most.']
  ]);
  need('gather', [
    ['Slow. / Slow. / Mm.', 'Tree strong. / Hit more. / Hit more.'],
    ['Whole sun, one stick. / Good stick? / One stick.', 'Tree laugh at me. / Me hear it.'],
    ['I hit that tree a hundred times. / And? / It is thinking about it.', 'By the time I have enough, I need more. / That is called winter.'],
    ['Slow hands, long days. / Fast hands, sore hands. / I have both. How is that fair?', 'There must be a better way than this. / There was. It rained.'],
    ['Four hours for one basket. I call that absurd. / I call it Tuesday.', 'If only it could fetch itself. / You might ask it nicely.'],
    ['This is taking forever. / It has been ten minutes. / Forever.', 'Someone should make a machine for this. / Someone did. It is broken.']
  ]);
  need('craft', [
    ['Hands. Red. / Blow. / Fff.', 'Not cut. Not cut! / Teeth? / Ow.'],
    ['Me bend it. It bend back. / Rude.', 'No good tool. / Use rock. / That was rock.'],
    ['It breaks every time at the same place. / Then stop there. / That is the middle.', 'I know just how it should look. / And how does it look? / Do not look.'],
    ['A bad tool blames the hand. / And a sore hand blames everybody.', 'I have made it three times. / May I see? / You are standing on two of them.'],
    ['I require something thin, sharp and strong. / Do not we all.', 'This wretched thing will not hold. / Have you insulted it? / Repeatedly.'],
    ['I need the right tool for this. / What is the right tool? / Not this one.', 'I watched a video. It took them four minutes. / How long have you been at it? / Since Saturday.']
  ]);
  need('joy', [
    ['Sit. / Sit. / Sit more?', 'Nothing. / Nothing. / Poke.'],
    ['Me bored. / Look at fire. / Me look. Now what?', 'You make face. / This face? / Ha. Again.'],
    ['We have not laughed all day. / Tell me something funny. / You have a feather on your head. / Since when?', 'The evenings are so long. / We could talk. / We are talking. / Ah.'],
    ['Work, sleep, work. Where did the singing go? / You stopped starting it.', 'I would dance if anyone would start. / I would start if anyone would dance.'],
    ['How shall we pass the evening? / In silence? / We passed the last one that way.', 'I find myself in want of amusement. / I could juggle. / Could you? / No. That is the amusing part.'],
    ['I am bored. / Hi, Bored. / Please never do that again.', 'There is nothing to do. / You said that yesterday. / And I was right.']
  ]);
  need('health', [
    ['Hot head. / Water. / Mm.', 'Cough. / Bad cough? / Cough.'],
    ['You look green. / Me feel green.', 'Belly angry. / What you eat? / Everything.'],
    ['Somebody is always coughing. / It was me. Then it was you. / It is going around in a circle.', 'I worry about the little ones when it gets cold. / So do I. Every night.'],
    ['Health is a guest, my aunt says. / And you left the door open again.', 'I listen for his breathing at night. / And? / It is the best sound there is.'],
    ['I fear I am coming down with something. / You feared that in March. / And I was right in April.', 'One ought to do something about all this coughing. / One ought.'],
    ['I think I am getting sick. / Did you look it up? / Now I think I am dying.', 'Drink some water. / That is your answer to everything. / Is it ever wrong?']
  ]);
  need('learn', [
    ['Why? / Mm? / Why.', 'How many? / Many. / How many many?'],
    ['Sun come same side. Always. / So? / So why?', 'Me forget something. / What? / Me forget.'],
    ['I had a thought this morning and now it is gone. / What was it about? / It was very good.', 'How do the geese know when to go? / They ask the oldest one. / Who did the oldest one ask?'],
    ['The more I know, the bigger the dark gets. / Then stay near the fire. / The fire is what makes it look so big.', 'Nobody can tell me why. / Ask better. / I asked four different ways.'],
    ['I have a question. / I was afraid of that.', 'Is it not strange that nobody knows? / It is a relief. I thought it was only me.'],
    ['Random question. / Here we go. / Why do we yawn? / I hate you. Now I am yawning.', 'I read half an article about that. / Which half? / The wrong one.']
  ]);
  need('store', [
    ['Smell. / Bad. / Bad fruit.', 'Fly on food. / Many fly.'],
    ['Fish yesterday good. Fish today no. / Same fish? / Sad fish.', 'Me hide berries. / Good? / Berries hide green fur.'],
    ['Half of it went bad before we could eat it. / Then we should eat faster. / I am eating as fast as I can.', 'Something has been in the grain. / Something with small feet. / And a big family.'],
    ['We gather for the mice. / They have never said thank you.', 'What the frost leaves, the damp takes. / And what the damp leaves, my brother.'],
    ['The milk has turned. / Into what? / I did not stay to find out.', 'We threw away a whole basket today. It breaks my heart. / And my nose.'],
    ['How old is this? / Do not smell it. / I smelled it.', 'We waste so much food. / I had plans for that lettuce. / Everyone has plans for lettuce.']
  ]);
  need('travel', [
    ['Feet. / Mm. Feet.', 'Far. / Too far. / Sit.'],
    ['Me walk, walk, walk. / Where? / There. / Why? / Forget.', 'Thorn. / Which foot? / Yes.'],
    ['My feet have never forgiven me for the hills. / What is up there? / More hills.', 'The river was cold again. / Which part of you was in it? / The part that talks.'],
    ['The world is wider than my shoes are long. / Then buy the world smaller. / If only.', 'What is behind the last hill? / Somebody asking the same thing.'],
    ['It is a frightful distance on foot. / It is a frightful distance on anything.', 'I should like to see the sea before I am old. / Then we had better leave today.'],
    ['Ten thousand steps. / Is that good? / My feet say no.', 'Are you sure this is the way? / The map says so. / The map says we are in the lake.']
  ]);
  need('love', [
    ['Gone. / Mm. / Hold hand.', 'Empty there. / Mm. Me sit there.'],
    ['Me hear step. Not them. / Me hear too.', 'Me talk to fire. Fire not laugh same. / Talk to me.'],
    ['I still save the crust for them. / Give it to the birds. They liked the birds.', 'Does it get smaller? / No. You get bigger around it.'],
    ['Grief is love with nowhere to sit. / Sit here, then.', 'I forgot the voice for a moment. It scared me. / Say something they used to say. / Shut the door, you were not born in a barn. / There it is.'],
    ['The chair by the window has stayed empty. / I did not like to take it. / They would want you to. It has the good light.', 'I keep the letters. / Do you read them? / I keep them.'],
    ['I still have the last message. / Do you listen to it? / Only when I need to.', 'Some days are fine. / And today? / Today is not one of those. / Okay. I am here.']
  ]);
  need('wonder', [
    ['Who? / Who what? / Who all this.', 'Up there. / Mm. / Mm.'],
    ['Where they go when they stop? / Me not know. / Me want to know.', 'Sky look back at me. / Good look? / Big look.'],
    ['Do you ever feel somebody is listening? / When it is very quiet. / Then I am not the only one.', 'What was there before the river? / More river? / Before that.'],
    ['I asked the stars, and they were polite about it. / What did they say? / Nothing, beautifully.', 'There must be a reason for it all. / Must there? / I would like one.'],
    ['One wonders what it is all for. / I wonder that every washing day.', 'It moves me, and I cannot say why. / Then do not say. Just look.'],
    ['What do you think happens after? / After what? / You know. After. / I hope there is somebody to tell about it.', 'We are so small. / Speak for yourself. / I mean compared to that. / Oh. Yes. Wow.']
  ]);
})();
