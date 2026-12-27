/* Garden of Two — what people build once an animal has learned to pull: the chariot, the carriage, the sleigh, the stagecoach, and a box on wheels in which everybody may sit (design/WHEELS.md).
   In the same shape as js/14-herd-items.js, and on the same clock of their own (js/50-things.js). What each of them does is in js/29-wheels.js; nobody thinks of a sleigh where it never snows. */
(function () {
  function item(id, name, era, want, made, spark, does, how, when) {
    G.INV[id] = Object.assign({ id: id, name: name, kind: 'goods', era: era, want: want, uses: {}, with: [], at: null, needs: [], makes: 1, fx: {}, spark: spark, does: does, how: how, when: when, more: true, wheels: true }, made);
  }
  item('chariot', 'Chariot', 4, 'travel', { uses: { wheel: 2, plank: 2, leather: 2, bronze: 1 }, with: ['bronze_tools'], needs: ['cart', 'bridle'], fx: { travel: 1 } },
    'The cart was made for an ox, and it is as heavy as one. I want something so light that the horse forgets about it.',
    'One drives and the other has both hands free. In open country a band with chariots is there sooner and worth half as many again. In the woods and in the mud it is mostly in the way.', 'Thin wheels with spokes, a rail of bent wood, a floor of plaited leather that gave way a little, and two horses under one yoke. At Sintashta, east of the Urals, the wood is long gone, and the print of the wheels is still there in the floor of the graves.', 'about 4,000 years ago, on the steppe');
  item('carriage', 'Carriage', 5, 'travel', { uses: { wheel: 4, plank: 4, leather: 3, iron: 2 }, with: ['saw'], needs: ['wagon', 'saddle'], fx: { travel: 1, rest: 1 } },
    'Every stone between here and there has come up through the floor to say good morning to my back. What if the box did not touch the wheels at all?',
    'Up to six people travel dry and warm, twice as fast as on foot, and faster where there is a road. Somebody who cannot walk far anymore gets to see the town again.', 'The box hung from its posts on wide straps of leather, and swung where a wagon would have jolted. Bronze holders for such straps have been found along the Roman roads. Centuries later they built it so well in Kocs, a village in Hungary, that half of the world still says coach.', 'about 1,900 years ago, on the roads of Rome');
  item('sleigh', 'Sleigh', 5, 'travel', { uses: { plank: 3, iron: 1, leather: 1, 'hide|wool': 2 }, with: ['saw'], needs: ['sledge', 'bridle'], fx: { travel: 1 } },
    'The wheels are stuck, the horse is not, and the children have already gone past us twice on a board.',
    'Where there is snow it is the fastest way to get anywhere, and nobody has cold feet. The bells are there because nothing else about it makes a noise.', 'A light body on two long runners that turned up in front, with furs inside. In the ship of Oseberg, in Norway, four of them lay beside the two women who were buried there, carved from end to end, and with them iron rattles for the harness.', 'about 1,200 years ago, in Norway');
  item('stagecoach', 'Stagecoach', 6, 'travel', { uses: { wheel: 4, plank: 5, iron: 3, leather: 3 }, with: ['iron_tools'], needs: ['carriage', 'post_house'], fx: { travel: 1 } },
    'My mother lives two days from here. Every time I want to see her, I first have to find somebody who is going there anyway.',
    'Goes back and forth between two towns that have a post house, on fixed days, with the letters and with whoever would like to see somebody. Towns that visit each other stay friends.', 'Fresh horses waited at every stage of the way, and that is where the name comes from. The first one in Britain that left on fixed days went from Edinburgh to Leith. In 1784 one with the mail left Bristol at four in the afternoon and was in London at eight the next morning.', 'about 410 years ago, in Scotland');
  item('omnibus', 'Omnibus', 7, 'rest', { uses: { wheel: 4, plank: 5, iron: 2, glass: 2 }, with: ['iron_tools'], needs: ['stagecoach'], fx: { rest: 1 } },
    'Twenty of us walk down the same street at the same time, and each of us has feet of our own that hurt.',
    'Goes around a large town and stops for anybody who holds up a hand. People get where they are going without sore feet, and talk with somebody they would never have met.', 'A man in Nantes had a bath house at the edge of the city and sent a wagon to fetch people. They got on, and got off again somewhere on the way, and hardly any of them had brought a towel. He thought about it, and changed the route.', 'about 200 years ago, in France');

  G.WHEELITEMS = ['chariot', 'carriage', 'sleigh', 'stagecoach', 'omnibus'];                 // measured in tests/wheels-test.js
  if (G.HERDITEMS) G.HERDITEMS = G.HERDITEMS.concat(G.WHEELITEMS);
  /* js/50-things.js asks js/14-herd-items.js: how much a town could do with it, why just now, and what is said when the first one is there. These come along. */
  var herdItems = G.herdItems; G.herdItems = function (X) {
    if (herdItems) herdItems(X);
    function n(t, l) { var i = 0; (G.beastsOf ? G.beastsOf(t) : []).forEach(function (b) { if (l.indexOf(b.k) >= 0 && b.can >= 1) i++; }); return i; }          // only those who have learned something
    function cold(t) { var c = G.climateOf ? G.climateOf(t) : { w: 0.5 }; return c.zone === 'equator' ? 0 : c.w; }
    function heads(t) { return G.S.people.filter(function (p) { return p.town === t.id && !p.at && !p.guest; }).length; }
    var wish = {
      chariot: function (t) { var h = n(t, ['horse']); return h ? (h > 1 ? 2.6 : 1.7) * (G.S.known.saddle ? 0.6 : 1) + (G.threatened && G.threatened(t) ? 0.6 : 0) : 0; },
      carriage: function (t) { return n(t, ['horse']) ? 1.5 + (n(t, ['horse']) > 1 ? 0.5 : 0) + (G.S.towns.length > 1 ? 0.5 : 0) : 0; },
      sleigh: function (t) { return n(t, ['horse']) && cold(t) > 0.28 ? 1.4 + cold(t) : 0; },
      stagecoach: function (t) { return G.S.towns.length > 1 && G.built('post_house').length && n(t, ['horse']) > 1 ? 2.6 : 0; },
      omnibus: function (t) { var h = heads(t); return n(t, ['horse']) > 1 && h > 17 ? (h > 25 ? 2.2 : 1) : 0; }
    };
    Object.keys(wish).forEach(function (k) { X.wish[k] = function (t) { var d = G.timeFor ? G.timeFor(G.INV[k]) : 1; return d > 0.35 && !(k !== 'sleigh' && G.S.known.car) ? wish[k](t) * d : 0; }; });          // everything in its time (js/28-history.js), and nobody thinks of a stagecoach beside a car
    Object.assign(X.why, {
      chariot: ['{n} ran beside the horse as far as the big tree, and the horse waited there.', '{n} fell off the horse again, and said that one ought to be able to stand behind it.'],
      carriage: ['{n} came home from the next town and slept on the floor, because the floor holds still.', 'It rained the whole way, and {n} sat on the wagon in all of it.'],
      sleigh: ['The wagon is still standing where the snow began, and {n} has carried everything home.', '{n} walked for an hour in the snow, and was passed by a child on a board.'],
      stagecoach: ['{n} has been waiting for three weeks for somebody who is going the same way.', 'There is a whole basket of letters at the post house, and {n} has been told that it will not walk by itself.'],
      omnibus: ['{n} walked from one end of the town to the other, and then remembered what it was about.', '{n} took off both shoes in the middle of the street and said that this is a large town now.']
    });
    Object.assign(X.first, {
      chariot: '{n} drove the first chariot once around the houses. The horses had been in front of a cart before, and did not know what had happened to it.', carriage: '{n} built the first carriage. Everybody sat in it before it had moved at all, and said that they could feel the difference.',
      sleigh: '{n} finished the first sleigh, and hung bells on the horse. One hears it before one sees it, and then it is already gone.', stagecoach: '{n} built the first stagecoach. There is room for four inside, for the letters on the roof, and for an argument about who sits by the window.',
      omnibus: '{n} built the first omnibus. It stops wherever somebody holds up a hand, and by evening people had stopped waving to each other.'
    });
  };
})();
