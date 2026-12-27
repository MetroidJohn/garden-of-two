/* What people say about the sky: a star with a tail, the day the sun went out, a red moon, falling stars, lights in the north, and the pictures they see up there. {sign} is what they call it.
   The same six ways of speaking as everywhere (design/TALK.md). js/39-sky.js decides when there is something to say. */
(function () {
  function say(topic, levels) { G.TALK[topic] = levels.map(function (list) { return list.map(function (c) { return c.split(' / '); }); }); }
  say('heaven_comet', [
    ['Star. Tail. / Tail? / Tail.', 'Up. Look. / Big. / No sleep.', 'It see me. / Me too.'],
    ['Star has hair. / Hair? / Long. Like you.', 'You see {sign}? / Me see. Me no like. / Me like.', 'Star go where? / Not here. / Good.'],
    ['Have you seen {sign} tonight? / I have not seen anything else.', 'My neck hurts. / From work? / From {sign}.', 'Is {sign} closer than yesterday? / Ask it. / I did.', 'What does it want? / Does it have to want something?'],
    ['A star with a tail is a guest, my mother said. / And? / You put a bowl out.', 'They say that {sign} brings change. / Something always changes. / That is what worries me.', 'I slept on the roof because of {sign}. / And? / I know the roof now.', 'What is the tail for? / For turning, as with a goat.'],
    ['I have drawn {sign} eleven times. / May I see? / They all look like spoons.', 'One hears that it is mostly ice. / Who went to look?', 'The learned say that it moves in a great curve. / So does my brother, coming home.', 'It will be gone in a month, they say. / Then I shall be up late for a month.'],
    ['Did you see {sign}? / I took a picture. It looks like a crumb. / Same.', 'The last time it was here, nobody had a phone. / Lucky comet.', 'You know it is only ice and dust? / So am I, some mornings.', 'I set an alarm for {sign}. / And? / I stood there in my socks for an hour.']
  ]);
  say('heaven_eclipse', [
    ['Sun gone. / Gone. / Sun back. / Good sun.', 'Dark. Why? / Me no do.', 'Sun shut eye. / Now open. / Now open.'],
    ['Sun die. Sun come back. / Me saw. Me sit down.', 'You afraid? / Goat afraid. / Goat hold your hand?', 'Who eat sun? / Somebody. / Spit out. Too hot.'],
    ['Where were you when it went dark? / Behind the pots. / So that was your foot.', 'I thought that this was the end. / And what did you do? / I finished my soup.', 'It came back a little cleaner, I think. / The sun? / The sun.'],
    ['They call it {sign}. / I call it the day I burned the bread.', 'I held somebody by the hand in the dark. / Whose was it? / I did not ask.', 'If the sun can go out, what can one rely on? / It came back. / Then on that.', 'The goats lay down at noon. / They were the only ones who knew what to do.'],
    ['I had my watch in my hand, and it lasted four minutes. / It lasted longer where I stood.', 'They had announced it, you know. / I was not told. / Nobody told the goats, either.', 'I took off my hat. / To the sun? / It seemed the least one could do.'],
    ['I had the special glasses and everything. / And? / I cried in them.', 'The street lamps came on by themselves. / And the birds went quiet. / I liked the birds better.', 'When is the next one? / Maybe not in my lifetime. / Then I am glad we were outside.']
  ]);
  say('heaven_redmoon', [
    ['Moon red. / Hurt? / No. Shy.', 'Red. / Red. / Sit.'],
    ['Moon eat berries. / Too many. / Ha.', 'Red moon, bad? / Red berry good.', 'Moon hot? / You touch? / You touch.'],
    ['The moon was red last night. / I saw it. I kept my shoes on.', 'I woke everybody to see it. / And? / They have not thanked me yet.', 'Do you think that it hurts? / The moon? / Being looked at like that.'],
    ['{sign}, they call it. / It looked like a coal to me. / Everything looks like a coal to you.', 'My grandmother shut the goats in when the moon was red. / Why? / She liked shutting the goats in.', 'It turned white again in the end. / It always does. / You say that as if it were nothing.'],
    ['It is our own shadow, I have read. / On the moon? / We are bigger than we think.', 'I watched it through the glass. / How was it? / Red, and nearer.', 'A red moon, and not a cloud. / One ought to write to somebody about it.'],
    ['I stayed up for the red moon and overslept. / Was it worth it? / Do not ask me before coffee.', 'My picture of it is a red dot. / Mine is a black square.', 'It is every sunset in the world at once, they say. / That is what makes it red? / That is what they say.']
  ]);
  say('heaven_shower', [
    ['Star fall. / Where? / Gone.', 'Tss. Tss. / Many. / Many.'],
    ['Stars fall down. / Still many up. / Good. Me counted.', 'You wish? / Me wish food. / Star fast. Food slow.', 'Where star now? / In grass. / Me look. Only frog.'],
    ['I counted forty. / I counted you counting.', 'What did you wish for? / If I say it, it will not come. / Was it bread?', 'Where do they land? / Behind the hill. Always behind the hill.'],
    ['So many stars fell, and none is missing. / Somebody must be very careful up there.', 'I wished the same thing three times. / And? / My feet are still cold.', 'One of them fell right behind the last house. / Did you look? / Of course not. Twice.'],
    ['I wrote down every one of them until midnight. / Why? / Somebody will ask one day.', 'They are only small stones, burning. / I know. I wished anyway.', 'It is the same night as last year. / Then the sky keeps a calendar, too.'],
    ['We lay in the grass until two. / How many? / Nine, and one airplane.', 'I wished on a satellite by accident. / It may still count.', 'My neck is stiff and my coat is wet. / So you saw some? / Thirty-one.']
  ]);
  say('heaven_lights', [
    ['Green. / Where? / All.', 'Sky move. / Sky no move. / Look.'],
    ['Green fire up there. / Hot? / No hot.', 'Who dance there? / Old ones. / Good feet.'],
    ['The sky was green last night. / I thought that I had eaten something.', 'It made no sound at all. / I heard something. / That was me.', 'Would you walk there? / Where the light is? / Where it begins.'],
    ['{sign}, they call it. / I would have called it washing. / You always would.', 'My hair stood up. / From the cold? / Let us say from the cold.', 'It moved when I whistled. / It moved when I did not.'],
    ['I attempted to paint it. / And? / There is no such green.', 'It is electrical, they say. / Then somebody ought to switch it off.', 'I stood there without my hat for an hour. / In this cold? / I noticed later.'],
    ['I waited my whole life to see that. / And? / I forgot to take a picture. / Good.', 'The power went out for a second. / I did not notice. I was outside.', 'It is just particles, right? / Just. Sure.']
  ]);
  say('sign', [
    ['Look. Star, star, star. / Stars. / No. Goat.', 'See that? / No. / Me show.', 'There. Same as hand. / Your hand? / Any hand.'],
    ['See up there? {sign}. / Me see stars. / Look more.', 'That one is {sign}. / Me see it. / Good eyes.', 'You point at moon. / Me point at {sign}. / Finger too fat.'],
    ['Do you see {sign}? / I see a boot. / It is not a boot.', 'Follow my finger. / Your finger is shaking. / It is cold. Look.', 'Who put {sign} up there? / Nobody. That is the nice part.', 'I always look for {sign} first. / And then? / Then I go in.'],
    ['{sign} stood right over your roof last night. / Good. The roof needs it.', 'My mother showed me {sign}. / Mine showed me how to find dry wood. / One needs both.', 'On the road I kept {sign} in front of me. / And? / It never once complained.', 'Elsewhere they see something else in it. / Elsewhere they see something else in everything.'],
    ['{sign} is not on any of the charts. / Then the charts are wrong.', 'They have given every star a number now. / And {sign}? / Six numbers. I say good night to all.', 'Left of the chimney, that is {sign}. / I would have said a hat. / Everybody says a hat.'],
    ['One can still see {sign} from here, with the lamps off. / They are never off. / We could ask.', 'There is an app for the stars. / Does it know {sign}? / No. / Then it knows nothing.', 'My grandmother called that one {sign}. / That is not its real name. / It is now.']
  ]);
})();
