/* What people say about who decides, about laws, elections, other towns, journeys and quarrels. The same six ways of speaking (design/TALK.md). */
(function () {
  function say(topic, levels) { G.TALK[topic] = levels.map(function (list) { return list.map(function (c) { return c.split(' / '); }); }); }
  say('rule', [
    ['Who say? / Old one say. / Mm.', '{name} loud. / {name} right. / Mm.'],
    ['{name} say go, all go. / You too? / Me first.', 'Why {name} decide? / {name} listen long. / Ah.', 'Me ask {name}. / And? / {name} ask me.'],
    ['{name} never raises a hand to anyone. / That is why everyone sits down.', 'Do you always agree with {name}? / No. But {name} asks me why.', 'I would not want to be {name}. / Nobody who wants it should be.'],
    ['{name} sleeps badly. / Good. Somebody who decides should.', 'They say {name} once changed a decision. / Twice. That is why I trust it.', 'A town is a cart, and {name} only holds the rope. / And who pushes? / Look at your hands.'],
    ['I do not care for {name}\u2019s hat. / You voted for the hat. / I voted for what is under it.', 'What do you make of {name}? / A good listener with bad handwriting.', '{name} spoke for an hour. / What about? / Being brief.'],
    ['Did you hear what {name} said? / I heard how {name} said it. / And? / I still do not know.', 'I met {name} at the market. / What is {name} like? / Buys the bruised apples so nobody else has to.', '{name} is doing okay, I think. / High praise. / From me? Very.']
  ]);
  say('vote', [
    ['Stone in pot. / Why? / Good.', 'Me pick. / Pick who? / Shh.'],
    ['You put pebble? / Me put pebble. / Where? / Secret pebble.', 'Two jars. Hard. / Look at hands of them. / Ah. Easy.'],
    ['I held that pebble until it was warm. / And then? / Then I knew.', 'Who did you choose? / Somebody who will be sad when they are wrong.', 'It was only one pebble. / Every heap says that.'],
    ['My grandmother was never asked. / And you? / I put in two. One for her. / You did not. / I thought about it.', '{name} by a few pebbles. / A river is a few drops ahead of a puddle.'],
    ['I trust you did your duty at the jars. / I did, and I got mud on it.', 'They counted twice. / Were they the same both times? / Nearly.'],
    ['Did you vote? / Obviously. Did you? / I am wearing the pebble dust.', 'My one did not win. / Mine did. Lunch? / Lunch.', '{name} won. / By how much? / By enough to worry about it.']
  ]);
  say('law', [
    ['No do that. / Why? / All say.', 'All say yes. / Me say yes too. / Good.'],
    ['New rule. {law}. / Who make? / We make.', '{law}. / Hard rule? / Good rule.'],
    ['It is a law now: {law}. / I did that anyway. / Now everybody does.', 'What happens if I forget the new law? / Then somebody reminds you. / And if they forget? / Then I do.'],
    ['{law}. My mother said it without any paper. / Your mother did not need paper.', 'A law is a fence. / Fences keep the goats in. / And the wind goes through.'],
    ['{law}. I must say I approve. / You wrote it. / That does not make it wrong.', 'Have you read the new law? / I have. It is short. / Those are the good ones.'],
    ['{law}. Finally. / I thought that already was a law. / That is how you know it is a good one.', 'Did you see the new law? / I saw the argument about the new law. / Same thing.']
  ]);
  say('town', [
    ['Smoke. There. / Who? / Others.', 'They far. / Far. / Many?'],
    ['{town} big? / Not big. Good fish.', 'Me go {town} one day. / Why? / See if sky same.'],
    ['Somebody came from {town} today. / What do they say there? / The same as here, with other hats.', 'My sister lives in {town} now. / Do you miss her? / Only at supper.', 'Do they have {town} bread here? / You can only get it by walking.'],
    ['{town} was four families and a fire when I first saw it. / And now? / Now it has corners.', 'They do things differently in {town}. / Worse? / First.'],
    ['I am told {town} has a very fine clock. / Does it go? / It is on time once a day.', 'One should see {town} in autumn. / What happens in autumn? / Nothing. Beautifully.'],
    ['I could live in {town}. / You said that about the last place. / I could live anywhere with you complaining.', 'How is {town}? / Good coffee, bad parking. / So, civilization.']
  ]);
  say('row', [
    ['They bad. / All? / Mm. One.', 'Grr. / Why grr? / Forget.'],
    ['{town} take our goat. / You see? / Goat gone. {town} there.', 'No go {town} now. / Why? / Loud there.'],
    ['Are we still angry at {town}? / I think so. / What about? / I would have to ask.', 'My cousin in {town} says it is our fault. / Mine says the same about you.'],
    ['{town} has a good reason to be cross. / Whose side are you on? / The side that wants its traders back.', 'Two dogs and one bone. / And who eats? / The ants.'],
    ['This business with {town} is most regrettable. / You started it. / That is what I regret.', 'Someone ought to go and talk to them. / Someone with soft shoes and a cake.'],
    ['This thing with {town} is so stupid. / Completely. / They should apologize. / So should we. / I know.', 'Has anybody just called {town}? / And said what? / Hi.']
  ]);
  say('tale', [
    ['Far. Big water. / Drink? / Bad water.', 'Go, go, go. Then: oh. / Oh what? / Big.'],
    ['Me walk many sun. / See what? / {tale}. / You lie. / Me have sand in shoe.', 'Land not stop. / Must stop. / Me try find stop.'],
    ['What was out there? / {tale}. I kept wanting to show you.', 'Were you afraid? / At night. In the day I forgot to be.', 'I walked until I did not know the birds anymore. / And then? / Then I learned them.'],
    ['I have seen {tale}. / Tell it. / There are no words for it. / Then tell it badly.', 'The world does not end. I checked. / How far did you check? / Until the food did.'],
    ['You are quite brown. / I have been standing in front of {tale}. / For how long? / Not long enough.', 'And did you bring me anything? / A stone from the other side of everything.'],
    ['How was the trip? / I saw {tale}. / Did you take pictures? / I forgot I had hands.', 'You are different since you came back. / Taller? / Quieter. / There was a lot of sky.']
  ]);
})();
