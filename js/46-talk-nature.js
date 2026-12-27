/* What people say about what grows and hums around them: bees, a spring without them, a swarm in a tree, somebody who has been stung, something that has come up by itself, an old tree that
   lies down (js/26-nature.js). The same six ways of speaking as everywhere (design/TALK.md); " / " passes the word to the other. */
(function () {
  function say(topic, levels) { G.TALK[topic] = levels.map(function (list) { return list.map(function (c) { return c.split(' / '); }); }); }

  say('bees', [
    ['Hear? / Mm. Tree sing. / Small singers.', 'Fly. Yellow. / Good fly? / Good. Sharp behind.', 'Flower. Fly. Flower. / Fly busy. / Fly never sit.', 'Sweet in tree. / Who put sweet? / Small ones.'],
    ['Bee go in flower. / What for? / Me ask bee. Bee busy.', 'Where bee, there apple. / Bee bring apple? / Bee not say.', 'Tree hum all day. / Tree happy? / Tree full.', 'You follow bee. / Then? / Then honey. Then run.'],
    ['Look at her legs. She wears yellow trousers. / She has carried flour all morning.', 'The tree by the bees had twice as many apples. / Then plant me next to the bees.', 'They come home when it clouds over. / They know before you do. / Everybody does.', 'I sat by the bees for a while. / Did they mind? / They had no time to mind.'],
    ['Tell the bees who was born, my mother said, or they leave. / Did you? / Before I told you.', 'A bee never asks whose flower it is. / She pays for it, though.', 'One of them came in by the window, looked around and left. / She has seen better houses.', 'Honey is the summer, put away for later, they say. / Then pass me some July.'],
    ['I have counted, and one bee visited forty flowers. / And you? / I sat on a chair.', 'They dance to tell each other the way. / My husband only points. / Does he dance? / Not since the wedding.', 'One hears that without them there would be no apples. / Good heavens. Has anybody thanked them?', 'I take off my hat to a bee. / Why? / It was on the hat.'],
    ['There\u2019s a bee on your sleeve. / Is she cute? / She\u2019s judging you.', 'We should plant something for the bees. / We have a parking spot. / Not anymore.', 'Did you know they vote on where to live? / And it works? / They\u2019re bees.', 'Do bees sleep? / Sometimes in flowers. Two of them, holding feet. / I\u2019m going to need a minute.']
  ]);
  say('nobees', [
    ['No hum. / Listen more. / No hum.', 'Flower wait. / Who come? / Nobody come.', 'Tree white. Tree quiet. / Not good quiet.'],
    ['Where bee go? / Me look in tree. Tree empty. / Then who tell apple to come?', 'Quiet tree. / Tree sleep? / Tree alone.', 'Many flower, no bee. / Small apple soon. / No apple soon.'],
    ['Have you seen a single bee this year? / One. She was walking.', 'The apple tree is white, and nobody has come to the feast. / Then there will be leftovers. / No. There will be nothing.', 'I miss being afraid of them. / I never thought I would hear you say that.'],
    ['A quiet orchard is an empty cellar, my grandmother said. / What did she do about it? / She went and looked for a swarm.', 'We took too much honey last autumn. / We said thank you. / They cannot live on that.', 'I stood under the blossom and heard my own ears. / And? / They had nothing to say either.'],
    ['It is a most beautiful spring. / It is as silent as a museum. / Yes. That is what I do not like about it.', 'I went from flower to flower with a feather today. / What on earth for? / Somebody has to.', 'One reads that the bees have left the district. / Without giving notice? / They have been giving notice for years.'],
    ['No bees this year. / Maybe they\u2019re late. / It\u2019s June.', 'I put up a sign. Bees welcome. / Can they read? / They could read the room.', 'The cherries look terrible. / Nobody pollinated them. / I feel like that\u2019s on us.']
  ]);
  say('swarm', [
    ['Black thing. In tree. / It breathe? / It hum.', 'Many many many. / How many? / All.', 'Tree have beard. / Beard move. / Me go home.'],
    ['Bees leave house. / Why leave? / House full. Mother say out.', 'Big drop of bee. / Touch? / You touch. Me watch.', 'They hang and think. / Think what? / Where next house.'],
    ['Half of them have moved out. / A quarrel? / A daughter.', 'They hung there like a sack of grain, and it hummed. / Did you go close? / My feet had other plans.', 'I could have caught them with a basket. / You had a basket. / I had it on my head.'],
    ['A swarm in May is worth a load of hay, they say. / And in July? / Then it is worth a story.', 'The old queen goes, and the young one keeps the house. / I must tell my mother that. / Stand well back when you do.', 'They sent out scouts all afternoon. / And? / They took the hollow oak. It has a view.'],
    ['Ten thousand of them, and not one pushed. / Have you ever been to the market on a Saturday?', 'I found them quite good-tempered. / You were up a tree. / I was up a different tree.', 'They hung from the branch like a chandelier. / Did it light up? / No, but we did leave the room.'],
    ['There\u2019s a swarm on the lamppost. / Did you call somebody? / I called everybody. Nobody\u2019s coming outside.', 'They were deciding where to live. / Took them an afternoon. / We looked at flats for a year.', 'I filmed it. / Can I see? / It\u2019s mostly me running.']
  ]);
  say('stung', [
    ['Ow. / Show. / Ow. Here. And here.', 'Hand big. / Why big? / Honey.', 'Small fly. Big pain. / Fly win. / Fly win.'],
    ['Me want sweet. / You get sweet? / Me get this. Look.', 'Face funny. / Face hurt. / Face still funny.', 'Me run fast. / Bee run fast? / Bee not run. Bee there already.'],
    ['Eleven times. I counted them on the way to the water. / You can count while running? / Only up to eleven.', 'It smelled so good in there. / And then? / Then they came home.', 'Can you see out of that eye? / I can see you laughing.'],
    ['Smoke first, then the hand. That is what my uncle said. / And what did you do? / I remembered it in the right order afterward.', 'My ear has grown. / It suits you. You might listen more.', 'Put an onion on it. / I ate the onion.'],
    ['I believe I was mistaken for a flower. / By how many? / By all of them.', 'I maintained my composure. / You jumped into the pond. / With composure.', 'One should never wear a new hat near a hive. / Was it the hat? / It was certainly not my charm.'],
    ['How\u2019s the hand? / It has its own zip code.', 'You\u2019re supposed to stay calm. / I was calm. I was calmly screaming.', 'Did you at least get the honey? / There\u2019s some in my hair.']
  ]);
  say('sprout', [
    ['Small tree. / Who put? / Nobody. It come.', 'Green come up. / From where? / From down.', 'Me drop nut. Now this. / Drop more.'],
    ['Me spit seed here. / When? / Before. Now seed is boss.', 'Little tree walk here? / Bird bring. / Good bird.', 'Path go where? / Grass eat path. / Hungry grass.'],
    ['There is an apple tree by the path, as high as my knee. / Did you plant it? / I may have thrown something.', 'The wood has come out to look at us. / Three small pines. / That is how it begins.', 'Nobody sowed that, and it stands better than my beans. / Do not tell the beans.'],
    ['Who plants a tree is wise, they say. / And who drops a core? / Lucky. I have always been lucky.', 'A jay buried that oak. / And forgot it. / Half the forest is something somebody forgot.', 'My grandmother said the berries walk. / Where to? / They have been at our door since autumn.'],
    ['A poppy has come up between the paving stones. / How impertinent. / I have asked everybody to step around it.', 'I never planted that rose. / It has read your letters and moved in.', 'The birch in the gutter is doing splendidly. / Ought we to do something? / I have watered it.'],
    ['Something\u2019s growing in the crack by the door. / Weed? / It has more ambition than I do.', 'Is that a tomato plant? / By the bus stop. Somebody had a sandwich. / Nature, honestly.', 'Don\u2019t mow there. / Why? / Somebody\u2019s trying to be a tree.']
  ]);
  say('treefall', [
    ['Tree lie down. / Tree tired? / Old. Very old.', 'Big noise. Then sky. / Where tree was? / Now sky.', 'Tree sleep now. / Long sleep.'],
    ['Old tree fall. / Who push? / Nobody. Tree done.', 'Me sit on tree today. / Up in tree? / No. Now tree is low.', 'Bird look for house. / House on ground. / Bird angry.'],
    ['I walked past it every morning. / And today? / Today I had to walk around it.', 'There were more rings than I can count. / I counted. I fell asleep at eighty.', 'Mushrooms already. / Somebody always moves in.'],
    ['A tree falls once and feeds a hundred years, they say. / Beetles, mostly. / Beetles have to live, too.', 'My father proposed under that oak. / To your mother? / Eventually.', 'It did not break. It leaned over and thought about it. / For how long? / About forty years.'],
    ['It fell without disturbing a soul. / Most considerate. / I hope to manage it half as well.', 'One can see the hills from the kitchen now. / Do we like them? / I had got used to the tree.', 'Let it lie, I said. Something will want it. / The clock has stopped, too. / Let that lie as well.'],
    ['The big one came down. / The big one? / I know. I\u2019ve been weird about it all day.', 'Should we clear it away? / There\u2019s a hedgehog under it. / So, no.', 'It was older than the town. / And nobody took a picture. / I took one. It\u2019s of my thumb.']
  ]);
})();
