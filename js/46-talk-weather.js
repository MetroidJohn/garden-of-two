/* What people say about the weather when it is more than just weather: storms, blizzards, fog, heat, wind, the rains and the wait for them, and the line where nobody
   has a shadow (js/21-climate.js). The same six ways of speaking as everywhere (design/TALK.md); " / " passes the word to the other. */
(function () {
  function say(topic, levels) { G.TALK[topic] = levels.map(function (list) { return list.map(function (c) { return c.split(' / '); }); }); }

  say('storm', [
    ['Boom. / Not me. / Sky. / Big sky.', 'Light! / Now noise. / There. / Mm. Close.', 'You shake. / Ground shake. / Ground hold my hand.'],
    ['Sky break. / Who fix it? / Morning.', 'One. Two. Three. / Boom. / Three far? / Three far enough.', 'Me not afraid. / You sit on my foot. / Foot afraid.'],
    ['Count with me. One. Two. / That was it already. / Then it lives next door.', 'Did you see that? / I saw all of it. I saw my own bones.', 'Come away from the tree. / It is dry here. / That tree is taller than its luck.'],
    ['The sky is moving its furniture. / It never liked where the hills were.', 'My mother covered the mirror in a storm. / Against the lightning? / Against her hair.', 'Four between the light and the noise. / Last time it was six. / Then put the kettle on. It is coming to visit.'],
    ['I do not mind thunder in the least. / You have put on both your hats. / One wishes to be prepared.', 'They say it never strikes twice. / I should not care to be the one who checks.', 'What a magnificent storm. / You are under the table. / One sees it best from here.'],
    ['Did you unplug everything? / I unplugged the lamp. / Our hero.', 'The dog is under the bed. / So is your sister.', 'I love a good storm. / From where? / From in here. With you.']
  ]);
  say('blizzard', [
    ['White. All white. / Where tree? / Tree gone. / Tree sleep.', 'No go out. / Go out? / No.'],
    ['Snow come from side. / Snow have bad manners.', 'Door gone. / Door under snow. / Then we live here now.'],
    ['I went to the woodpile. / And? / I found the wall. Then I found it again.', 'How long have we been in here? / You have told the bear story twice. / Then it is evening.'],
    ['When it blows like this, my father tied a rope to the door. / And to himself? / After the first time.', 'We have bread, wood and each other. / Two of those will last.'],
    ['One cannot see the gate. / One cannot see the garden. / I was being hopeful.', 'I have read this book three times. / Does it end differently? / Not yet.'],
    ['The road is closed. / Which road? / I can\u2019t tell. That\u2019s the problem.', 'We\u2019re snowed in. / How much chocolate? / Enough for a day. / So, an hour.']
  ]);
  say('fog', [
    ['World gone. / Me here. / You here. World small.', 'Who there? / Me. / Which me?', 'Cloud fall down. / Cloud tired.'],
    ['Me see hand. / Me see your hand too. / That my hand?', 'Where hill? / Hill hide. / Big thing, hide good.', 'Say something. / Why? / So me know where you end.'],
    ['I said good morning to a bush. / Did it answer? / It was politer than you.', 'Hold my sleeve. / Why? / So that we get lost in the same place.', 'It smells of nothing at all. / Nothing smells like wet wool, then.'],
    ['Fog in the morning, a clear head by noon, they say. / They never saw your head.', 'I walked to the well by ear. / And back? / By bruise.', 'The old ones say the fog is the river, out for a walk. / It could wipe its feet.'],
    ['I could not see my own boots this morning. / Were they on? / That is how I found out.', 'It has a certain charm. / Where are you? / I am in the charm, a little to the left.', 'One feels like the only person in the world. / Good morning. / And there it goes.'],
    ['Can you see the end of the street? / I can\u2019t see the start of it.', 'It\u2019s very romantic. / It\u2019s very damp. / Both, then.', 'I waved at somebody for a full minute. / Who was it? / A mailbox.']
  ]);
  say('heat', [
    ['Hot. / No talk. / Mm.', 'Sun sit on me. / Push sun. / Too hot to push.', 'Shade mine. / Shade big. / Shade ours.'],
    ['Stone burn foot. / Why stand on stone? / Foot stuck in thinking.', 'Where you go? / River. / Why? / Be river.', 'Goat lie down. Bird lie down. / Good plan. / Smart goat.'],
    ['I would work, but the work is in the sun. / Move the work. / It is a field.', 'My shadow has crawled under me. / It knows what it is doing.', 'I will tell you something in the evening. / What about? / I will know when it is cooler.'],
    ['Hot enough to bake bread on the roof. / Is that what you are doing up there? / I am the bread.', 'My grandfather slept in the well in summers like this. / In it? / Nobody has had such good water since.', 'Even the flies walk. / I saw one sit down.'],
    ['I have taken off my hat. / Things are as bad as that? / I am considering the collar.', 'A cool drink would be the saving of me. / There is warm milk. / Then I am lost.', 'One does not perspire. / One is dripping on my papers.'],
    ['It\u2019s too hot to cook. / It\u2019s too hot to eat. / Ice cream? / Obviously.', 'I sat down and the chair came with me. / Welcome to summer.', 'The fan just moves it around. / So do we.']
  ]);
  say('wind', [
    ['Wind take leaf. / Your leaf? / Now wind leaf.', 'Hold me. / Wind strong? / You heavy. Good.'],
    ['Wind push me. / Push where? / To work. / Bad wind.', 'Hair in mouth. / My hair? / Everybody hair.'],
    ['I put a basket here. / The wind put it there. / The wind has never carried a thing for me before.', 'Talk louder. / I said talk louder. / That is what I said.'],
    ['A wind like this has somewhere to be. / I wish it would stop asking for directions.', 'My hat has gone to see your cousin. / He has a head for it.'],
    ['Good heavens, what a wind. / I beg your pardon? / I said, what a wind. / Quite. Thursday.', 'The washing has left. / All of it? / The good sheets went first.'],
    ['My umbrella is a bowl now. / At least it\u2019s holding water.', 'Was that our tent? / That was somebody\u2019s tent. / Ours is behind it.']
  ]);
  say('wet', [
    ['Rain again. / Rain good. / Rain in ear.', 'Wet. / Always wet. / Mm. Warm wet.', 'Frog on you. / Frog live here now.'],
    ['Rain come when sun there. / Every day? / Every day. Rain have good head.', 'Things grow fast. / How fast? / Move foot. See.', 'My bed is river. / Good river? / Has fish.'],
    ['Shall we meet after the rain? / Which rain? / The one at noon. The other one is nobody\u2019s business.', 'I planted a stick yesterday. / And? / It has asked for a bigger garden.', 'I have not been dry since the moon was thin. / Dry is for bread.'],
    ['Rain on the leaves, rain in the pot, they say. / They never said how to get it out of the bed.', 'My shoes have mushrooms. / Good ones? / I would not eat them. I would wear them.', 'You can hear the beans climb at night. / That is my neighbor.'],
    ['It has begun to rain. / It is four. / So it is. How very punctual.', 'My books have grown a beard. / It suits the philosophers.', 'I opened my umbrella and a frog fell out. / Yours or a visitor? / We have not been introduced.'],
    ['Is it raining? / Is it four? / Then yes.', 'My phone says rain. / Your phone is a genius.', 'Laundry\u2019s been drying since Monday. / It isn\u2019t drying. It\u2019s just hanging out.']
  ]);
  say('dry', [
    ['No rain. / No rain. / Dust in teeth.', 'Look up. / Cloud? / Bird.', 'River thin. / Drink small.'],
    ['Ground open mouth. / Ground thirsty. / Me too, ground.', 'Me spit. / Now flower come? / Small flower.', 'Sky forget us. / Shout. / Me shout. Sky sleep.'],
    ['Was that a drop? / That was me. I sneezed. / Do it again, over the beans.', 'The spring runs like an old man talks. / Slowly? / And it stops to think.', 'I waved at a cloud. / Did it stop? / It was only passing through.'],
    ['My knees have said nothing for weeks. / Mine neither. I miss them.', 'When the frogs go quiet, fill every jar, my mother said. / And when the jars go quiet? / Then she prayed.', 'You could write a letter in that dust. / Somebody has. It says water.'],
    ['The lawn has given up. / I admire its honesty.', 'I dreamed of a puddle. / Large? / Magnificent. I was the only one invited.', 'They say it will rain by Sunday. / They did not say which Sunday.'],
    ['When did it last rain? / When I washed the car. / Then wash the car. / I\u2019ve washed it four times.', 'The river\u2019s so low I found my old bike. / Does it work? / Better than the river.', 'Short showers only. / I sang half a song. / Which half?']
  ]);
  say('line', [
    ['Shadow gone. / Where? / Under foot. / Sneaky.', 'Me have no shadow there. / Give back? / Next day. Yes.'],
    ['Far place. Sun on top of head. / Top of your head? / Everybody head. Same time.', 'Me look for shadow. / Find? / Me stand on it.'],
    ['I have been where nobody has a shadow. / Were you frightened? / I felt a little lighter.', 'Nobody sees the line. / Then how do you know it is there? / I looked down, and I was alone.'],
    ['At noon there I had no more shadow than a thought. / And in the evening? / It came home late and said nothing.', 'The whole world is folded at that place. / Can you see the crease? / I tripped over it. The others say it was a rope.'],
    ['One simply sails across, and nothing happens. / Nothing whatever? / The cook wept. But he had onions.', 'I have stood on both halves of the world. / At once? / With some dignity, I hope.'],
    ['I\u2019ve crossed the equator, you know. / You\u2019ve mentioned it. / Today? / Twice.', 'So what does it look like? / Water. Exactly like the water before it. / And you took a photo? / Forty.']
  ]);
})();
