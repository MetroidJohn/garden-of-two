/* What people say while there is a war, after they have been in one, and when it is over. The same six ways of speaking (design/TALK.md). */
(function () {
  function say(topic, levels) { G.TALK[topic] = levels.map(function (list) { return list.map(function (c) { return c.split(' / '); }); }); }
  say('war', [
    ['Bad. / What bad? / All.', 'They come? / No come. / Night come.', 'Hear feet? / Rain. / Good rain.'],
    ['{town} come back? / Door shut. / Door thin.', 'Why we fight {town}? / You forget? / Me forget.', 'Little one no sleep. / You sleep? / Me no sleep.'],
    ['Do you remember how it started? / No. Do you? / Do not tell anyone.', 'I know somebody in {town}. / And? / I hope they stay home.', 'I counted the doors again. / How many? / The same. I counted them again.'],
    ['The young ones are singing war songs. / Who taught them? / We did.', 'They say we are winning. / What do we win? / They did not say.', 'Every spear has two ends. / And? / Somebody stands at the other one.'],
    ['I have no quarrel with anyone in {town}. / Then why do you march? / My name was on the list.', 'It will be over by the harvest. / Which harvest? / They never say which.', 'One hears that {town} is tired of it. / One hears the same of us.'],
    ['Are we the good ones? / Everybody asks that. / And? / Everybody says yes.', 'I used to buy bread in {town}. / I know. / It was really good bread.', 'I heard the news and could not eat. / Then do not listen. / Then I could not sleep.']
  ]);
  say('fought', [
    ['You hurt? / Arm. / Bad? / Less.', 'You there? / Me there. / Sit here.'],
    ['You hit one? / Me shut eyes. / Me too.', 'One there had my shoes. / Your shoes? / Same shoes.', 'Loud there? / Loud. Then not loud.'],
    ['Were you afraid? / The whole time. / You did not look it. / Nobody looks it.', 'What was it like? / Ask me about supper instead.', 'Somebody there looked just like my brother. / Was it him? / It was somebody\u2019s.'],
    ['They cheered when we came home. / And you? / I looked for who was not cheering.', 'I still hear it at night. / Come and sit. We can be awake together.', 'My hands remember it. / Give them bread to knead.'],
    ['They want to give me a ribbon. / Will you wear it? / On the goat.', 'You never speak of it. / No. / Would you like some more tea?', 'They say I was brave. / Were you? / I was near the back, and I was loud.'],
    ['Do you want to talk about it? / No. / Okay. / You can stay, though.', 'They asked me if I was proud. / What did you say? / I said I was cold.', 'People keep thanking me. / For what? / For coming back, I think. / That was luck.']
  ]);
  say('peace', [
    ['No more? / No more. / Good good.', 'Them, us: sit. / Eat? / Eat.'],
    ['{town} come. / With spear? / With berry.', 'Me go {town}. / Now? / Now can.', 'Sleep good? / First time.'],
    ['Somebody from {town} sold me a pot today. / Did you say anything? / Thank you.', 'The door was open all night. / Did you forget it? / No.', 'Are we friends with {town} now? / We can start with hello.'],
    ['A war ends twice. Once out there and once in here. / And in here? / Not yet.', 'We took the spears off the wall today. / What hangs there now? / Onions.', 'I met somebody from {town} at the river. / Did you talk? / We both said it was a fine day.'],
    ['I danced with somebody from {town}. / How was it? / We kept stepping on the same foot.', 'They have signed it. / With what? / With the same pen.', 'I sent {town} a cake. / And? / They sent back the plate, washed.'],
    ['It is strange, going back to normal. / What is normal? / Complaining about the weather.', 'I was in {town} last week. / And? / They have a stone with names on it, too.', 'My kid has a friend in {town}. / Good. / That is what I thought.']
  ]);
})();
