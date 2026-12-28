/* Garden of Two — the words for a band that is met on the way: who brings the news, what those at home make of it, what is said when both sides stand across from each other, and how it ends.
   js/49-meeting.js fills them in. {a} is the town that marches, {b} the one it marches on, {c} the one that has come to meet them, {who} the names of those who march, {them} of those who went out, {p} and {q}
   one of each, {n} and {m} how many, {at} and {to} the place, {arms} what they carry, {x} and {goods} what changes hands.
   At the end what people at home say about it, six ways of speaking, as in design/TALK.md. */
(function () {
  'use strict';
  var W = G.MET = {};

  /* at, to: in the middle of a sentence.   say: why one would wait just there.   name: what a battle is called after.   on: for the card */
  W.place = {
    pass: { at: 'in the pass', to: 'to the pass', the: 'the pass', name: 'Pass', say: 'where the rocks leave room for two at a time', on: 'A gap in the rocks. Whoever is there first decides how wide it is.' },
    bridge: { at: 'at the bridge', to: 'to the bridge', the: 'the bridge', name: 'Bridge', say: 'where everybody has to walk behind somebody else', on: 'A bridge. Nobody gets across it all at once.' },
    ford: { at: 'at the ford', to: 'to the ford', the: 'the ford', name: 'Ford', say: 'where one has wet feet before one can do anything else', on: 'A ford. Whoever comes through the water comes slowly.' },
    hill: { at: 'on the hill', to: 'up the hill', the: 'the hill', name: 'Hill', say: 'from where one sees everything a little earlier', on: 'A stony hill. Whoever stands on top is less out of breath.' },
    wood: { at: 'at the edge of the woods', to: 'to the edge of the woods', the: 'the edge of the woods', name: 'Wood', say: 'where the trees end and nobody can see who is standing in the shade', on: 'The edge of the woods. One comes out of it blinking.' },
    field: { at: 'on the open road', to: 'along the road', the: 'a bend in the road', name: 'Road', say: 'without knowing how far', on: 'The open road. There was nothing there to stand behind.' }
  };
  W.names = {
    battle: { pass: 'the Battle of {A} Pass', bridge: 'the Battle of {A} Bridge', ford: 'the Battle of {A} Ford', hill: 'the Battle of {A} Hill', wood: 'the Battle of {A} Wood', field: 'the Battle of the {A} Road' },
    small: { pass: 'the Skirmish at {A} Pass', bridge: 'the Skirmish at {A} Bridge', ford: 'the Skirmish at {A} Ford', hill: 'the Skirmish on {A} Hill', wood: 'the Skirmish at {A} Wood', field: 'the Skirmish on the {A} Road' },
    words: { pass: 'the Standoff at {A} Pass', bridge: 'the Standoff at {A} Bridge', ford: 'the Standoff at {A} Ford', hill: 'the Standoff on {A} Hill', wood: 'the Standoff at {A} Wood', field: 'the Standoff on the {A} Road' }
  };
  W.named = { battle: 'the Battle of ', small: 'the Skirmish at ', words: 'the Standoff at ' };          // near a town that is called Hospitable Ford
  W.nth = ['', '', 'Second ', 'Third ', 'Fourth ', 'Fifth ', 'Sixth '];

  /* ================================================================ the news */
  W.sees = [                                                                 // on the road, face to face with them. They turn around
    '{p} came over a hill on the way to {t} and saw {n} people from {a} coming the other way, with {arms}. {p} put down everything that was heavy, and ran back.',
    '{p} heard them before there was anything to see: {n} people from {a}, with {arms}, and none of them singing. {p} lay in the ditch until they were past, and then took the shorter way home.',
    '{p} was sitting beside the road with a loaf when {n} people from {a} came by with {arms}. They did not say where they were going. {p} left the loaf where it was.'
  ];
  W.news = {
    eye: ['{p} was not expected in {b} for days, and could not speak at first. Then it was only one sentence: {n} people from {a} are on the road, with {arms}.', '{p} came running into {b} without a hat and without having sold anything. There are {n} people from {a} on the way, with {arms}. They are not coming to buy.', '{p} is back in {b} already, with bad news and one shoe. {n} people from {a}, with {arms}, and not very far behind.'],
    tower: ['From the tower of {b} {p} saw dust where there was no wind. {n} people from {a}, still a good way off, with {arms}.', '{p} was on the tower of {b} because of the view. The view had {n} people from {a} in it, with {arms}.', '{p} looked down from the tower of {b}, looked again, and rang whatever could be rung: {n} people from {a}, far out on the road, with {arms}.'],
    watch: ['Somebody always stays awake in {b}, and this time it was {p}. There was a fire out there where nobody has a fire. {n} people from {a}, with {arms}.', '{p} had the night watch in {b}, and saw a light on the road that did not move for hours. Then {p} went close enough to count: {n} from {a}, with {arms}.'],
    town: ['{n} people from {a} had walked past {c} with {arms}, and {c} knew where that road goes. {p} was in {b} before them.', '{p} came from {c} to {b}, out of breath: {n} people from {a}, with {arms}. {c} had thought that {b} would like to know.', '{c} had counted them from the last house: {n} from {a}, with {arms}. {p} ran all the way to {b} to say so.'],
    scout: ['{p} came back to {b} at a gallop. {n} people from {a}, on the road, with {arms}.', '{p} had sat on a hill for {b} since yesterday, with a horse and an apple. The apple is still there. {n} people from {a} are coming, with {arms}.', 'The horse was still steaming when {p} said it in {b}: {n} people from {a}, with {arms}, and in no hurry.'],
    post: ['{p}, who lives in {a} for {b}, had stood at the window and counted: {n} people, and what each of them took down from the wall. {b} has read the letter now.', 'A letter has come to {b} from {p}, who lives in {a}. It is short. {n} people, it says, with {arms}, and it was still dark when they left.', '{p} is a guest in {a}, and guests see things. {n} people had come to the stores in the evening, and all of them left with {arms}. {b} knows it now.'],
    kin: ['Somebody in {a} has a sister in {b}, and a wire. {n} people have just left, it said, with {arms}. It did not say who had sent it.', 'A wire came to {b} without a name under it: {n} of ours are on the way to you, with {arms}. Please do not hurt the tall one.', 'Not everybody in {a} had wanted this. The wire to {b} was one line long: {n} people, with {arms}, since just now.'],
    wire: ['The wire to {b} began to click: {n} people from {a}, on the road, with {arms}. Whoever had sent it added the hour.', 'Somebody beside the road had counted {n} people from {a} with {arms}, and had a wire. {b} knew of it before the tea was cold.', '{n} people from {a} were still putting one foot before the other, with their {arms}, when the wire had already told {b} about them.']
  };
  W.sight = ['From {c} they saw {n} people from {a} go by with {arms}, on the way to {b}. {p} set out at a run to be there first.', '{n} people from {a} came past {c} with {arms}, and did not say good morning. {c} sent {p} ahead to {b}.', 'In {c} they counted {n} people from {a} on the road to {b}, with {arms}. {p} knows a shorter way, and took it.'];

  /* ================================================================ what they make of it at home */
  W.march = {
    alone: ['\u201cBetter out there than here,\u201d said {h}, and that was that. {them} took their {arms2} and went {to}, {say}.', '{h} did not want to wait until somebody knocks at {c}. {them} set out {to}, {say}.', '{h} drew a line in the dust, and a cross where nobody can get around it. {them} left {c} for the cross: {to}, {say}.'],
    hands: ['{c} counted hands, and quickly this time: {x} for going out to meet them, {y} for staying behind the door. {them} set out {to}, {say}.', '{x} hands went up in {c} for meeting them on the way, and {y} stayed down. {them} went {to}, {say}.', 'There was no time for long speeches in {c}. {X} were for going out to meet them, {y} against. {them} are the ones who went: {to}, {say}.'],
    field: ['{c} will not wait until they are at the door. {them} set out {to}, {say}.', 'There was no good place to stand, and not much time to look for one. {them} took their {arms2} and left {c} all the same.', '\u201cThen we will meet them wherever we meet them,\u201d said {h}. {them} set out from {c}.'],
    all: ['Nobody in {c} wanted to sit behind a door and wait. {them} went out {to}, {say}.', 'In {c} everybody looked at the same place on the map. {them} set out {to}, {say}.', '{c} did not need to count hands. {them} took their {arms2} and went {to}, {say}.']
  };
  W.told = '{p} had been saying so all along.';                              // somebody had dreamed of it
  W.wall = ['{c} counted its own people, and then the others, and shut every door there is. They will wait at home.', '\u201cLet them come,\u201d said {h}. \u201cThey are the ones with the sore feet.\u201d {c} carried everything inside that can be carried.', 'In {c} they thought about going out to meet them, and about who would come back. They stay behind the wall.', '{c} will not go out to meet anybody. Somebody has put {arms2} beside every door, and a bucket beside every bed.'];
  W.few = ['{c} has nobody to send out. Those who can carry something are carrying the little ones inside.', 'In {c} they looked at each other, and there were not enough of them to look at. They shut the doors.'];
  W.late = ['By then there was only time to shut the doors in {c}.', 'It was good to know, and too late to do much about it. {c} got the children in.'];
  W.talk = ['{c} did not send {arms2}. It sent {them}, with a white cloth on a stick{and}.', '\u201cSomebody could simply ask them,\u201d said {h}. {them} left {c} to do it, with a white cloth{and}.', '{them} went out from {c} to meet them, with empty hands and a white cloth{and}. The others in {c} did not talk much until they were out of sight.'];
  W.friends = ['{c} had given its word. {them} set out for the same place, with {arms2}.', 'Word had gone out to {c} as well. {them} left at once, and will be there or thereabouts.', '{c} did not read the message to the end. {them} are on the way to the same place.'];
  W.cross = ['To get to {b}, {a} has to walk past {c}, and {c} has promised {b} something. {them} went out to stand in the road.', '{c} had said that whoever comes for {b} will find somebody from {c} in the way. {them} went out {to} and stood in the way.', '{who} had come by {c} with {arms}, on the way to {b}. {c} is a friend of {b}. {them} set out to tell them so.'];
  W.bars = ['{who} were walking over the land of {c} with {arms}, and nobody had asked {c}. {them} went out to ask them about it.', 'Nobody walks through {c} with {arms} without a word, they said in {c}. {them} went out to hear the word.'];
  W.chase = ['{who} had not been gone for long. {them} took what was left on the wall in {c} and went after them.', '{h} counted what was missing in {c}, and then who could still run. {them} set out after {who}. With full arms nobody is fast.', 'In {c} they had not yet swept up when {them} were already on the road, after {who} and everything {who} had taken along.'];
  W.scout = ['{p} rode out of {c} to sit on a hill and look at the road to {a}.', '{c} wants to know it early this time. {p} has saddled a horse, and taken an apple along.'];

  /* ================================================================ they stand across from each other */
  W.met = {
    first: ['{them} had been {at} for a while when {who} came down the road. Both sides stopped. Somebody coughed.', 'When {who} came {to}, {them} were already there: {m} from {c}, and none of them in a hurry.', '{who} saw them late: {m} people from {c}, {at}, standing quite still.'],
    road: ['They met {at}, sooner than anybody had wanted: {n} from {a}, and {m} from {c}. For a moment everybody looked for a better place.', '{them} came around a bend, and there were {who}. Neither side had thought of what to say first.', '{n} from {a} and {m} from {c} ran into each other {at}, and stopped as if somebody had shut a gate between them.'],
    home: ['{them} caught up with {who} {at}. The baskets were set down first.', '{who} had stopped {at} to change shoulders. When they looked up, {m} people from {c} were standing there.', '{who} heard them coming long before they saw them. {them} had run most of the way, and looked it.']
  };
  W.night = ['It was too dark to do anything about it. Both sides lit a fire {at}, and nobody slept.', 'Night came before the first word. There are two fires {at}, a stone\u2019s throw apart, and people sitting around both of them who listen.'];
  /* Without a blow. */
  W.words = {
    turned: ['{who} counted the people {at}, and counted again, and got the same number. They turned around without having put anything down.', 'They shouted at each other {at} until both sides had run out of words. Then {a} went home. Nobody had been touched.', '{p} of {a} and {q} of {c} had once traded a knife for a goat. They talked about the goat {at}. After that nobody could have begun.', '\u201cAnd what then?\u201d asked {q} of {c}, {at}. {p} of {a} thought about it, and did not find an answer. They went home.'],
    kin: ['{p} of {a} has family in {b}, and so does {q}. It turned out to be the same family. They stood {at} for a while and asked after everybody. Then {a} went home.', '\u201cYou have his chin,\u201d said {q} of {c}, {at}, to {p} of {a}. They worked it out on their fingers. One does not fight with cousins, or not on a road.'],
    ransom: ['{goods} changed hands {at}. {who} had wanted more than that, and farther away. They looked at the baskets, and at the road, and went home.', '{q} of {c} had brought {goods}, and put everything on the ground between them, {at}. It was not what {a} had come for. It was enough to go home with.'],
    truce: ['{p} of {a} put {arms1} down in the grass, {at}, and it made a small noise. {q} of {c} did the same. After that there was suddenly a great deal to talk about.', 'They had been standing {at} for so long that somebody shared out bread. One does not hit somebody with whom one has shared bread. By evening {p} of {a} and {q} of {c} had agreed that it was over.'],
    aside: ['{them} stood {at} and saw how many there were. They stepped off the road, all of them, and let them pass.', '{q} of {c} looked at {who}, and then at the {m} people standing {at}, and said that this had been a mistake. The road was free again.'],
    refused: ['{them} talked for as long as {who} would listen, {at}. It was not long. {who} walked on.', '{who} heard {them} out, {at}, with great politeness, and then walked around them.', '{q} held up the white cloth {at}, and said everything there was to say. {who} nodded, and went on toward {b}.'],
    around: ['{who} were told {at} whose land this is. They went around it. It took them half a day, and nobody sang.', '\u201cNot here,\u201d said {q} of {c}, {at}. {who} looked at the {m} of them, and took the long way.'],
    gone: ['In the morning there was a warm fire {at}, and nobody beside it. {a} had thought better of it in the dark.', 'Nobody had heard them leave. When it was light {at}, there were footprints, and all of them pointed toward {a}.'],
    peace: ['Somebody came running, with both arms in the air. It was over, and here they stood, {at}.', 'They were still standing {at} when they heard that there was nothing left to fight about. Nobody knew where to look.']
  };
  /* With blows. */
  W.blows = {
    back: ['{them} held {at}. {who} tried it {r}, and then went back the way they had come.', '{who} did not get past {them}. They tried it {r} {at}, and each time there was somebody standing there.', '{c} had chosen the place well. {who} came no farther than this, {at}, and turned around.'],
    rout: ['{who} ran, {at}, all of them at once. {them} ran after them for a while, and then stood there out of breath and did not know what one says.', 'It was over quickly {at}. {who} were on the road back before they had noticed it themselves, and {them} behind them, as far as the next hill.'],
    through: ['{who} broke through {at}. {them} had held it for as long as they could. {a} went on toward {b}, fewer than before, and later.', '{who} got past {them}, {at}. It had cost them a good part of the day and most of their courage. They went on toward {b} all the same.'],
    broken: ['{who} got through {at}, and then there were hardly enough of them left to carry each other. They looked at the road to {b}, and turned around.', 'They had won {at}, one could say. Nobody in {a} did. Those who could still walk took the others home.'],
    apart: ['They fought {at} until nobody could see whom. Then each side sat down beside its own fire, and in the morning both fires were cold.', 'Neither side could get past the other {at}. When it was dark they stopped, because of the dark, and nobody began again.', 'Nobody won {at}, and all of them knew it. They stood apart until it was dark, and then they left, in both directions.']
  };
  W.loot = {
    back: ['{them} caught them {at}, and whoever carries three baskets cannot fight. {goods} went home to {b} on other shoulders.', '{who} put everything down {at} and went on without it. {them} carried {goods} back to {b}.'],
    rout: ['{who} let everything drop {at}, and ran. {them} did not run after them for long. There was {goods} to be carried home.'],
    turned: ['{who} looked at {them} {at}, and at the baskets, and put them down. Nobody had been touched. {goods} went back to {b}.', '\u201cThat is ours,\u201d said {q} of {c}, {at}. There was not much one could say to that. {who} went home without {goods}.'],
    through: ['{them} caught up with {who} {at}, and were sent home again. What had been taken went on to {a}.', '{who} held on to every basket {at}. {them} went home with empty hands and a long story.'],
    apart: ['They pulled at the same baskets {at} until it was dark. {who} got away with what they had, and {them} with their lives.'],
    aside: ['{them} saw how many there were {at}, and that they were not tired enough. They followed them for a while, and then they went home.'],
    broken: ['{who} held on to every basket {at}. {them} went home with empty hands and a long story.']
  };
  W.kept = {                                                                 // who, and what, by name
    hurt: ['{x} were hurt.', '{x} had to be carried.', '{x} did not walk home by themselves.'], hurt1: ['{x} was hurt.', '{x} had to be carried.'],
    dead: ['{x} died there.', '{x} did not get up again.'], held: ['{x} did not get away in time, and had to go along to {c}.', '{c} took {x} along. There will be soup, and a door with a bolt.'], left: ['In the grass lay {x}. {c} took it all along.', 'What {a} left lying there: {x}.', '{x} stayed behind {at}. {c} has room on the wall.']
  };
  W.called = 'People call it {name}.';
  W.times = ['', 'once', 'twice', 'three times', 'four times', 'five times', 'six times'];

  /* ================================================================ home again, or not even there */
  W.home = {
    turned: ['{who} were back in {a} sooner than anybody had expected. They had got as far as {the}, and no farther.', '{who} came home to {a}. They hung everything back on the wall, and said that the others had been standing {at}.', '{who} are back in {a}. When somebody asked how it had been in {b}, they said that they had not been there.'],
    robbed: ['{who} came home to {a} with empty hands. They had had their arms full as far as {the}.', '{who} are back in {a}. What they had set out for is not. It was theirs for part of a day, {who} say, and not a good one.'],
    won: ['{them} are home in {c} again. Somebody had kept the soup warm for all of them.', '{them} came home to {c}, and the little ones wanted to hear everything about it. They heard about the place, and what the weather had been like.', 'In {c} everybody stood outside when {them} came back. It took until dark before anybody went to bed.'],
    lost: ['{them} came home to {c} with less than they had taken along. Nobody asked.', '{them} are back in {c}. They had done what they could, and said so, more than once.', '{them} came back to {c} one after the other.'],
    even: ['{them} are back in {c}. Nobody had won, they said, and went to look at the goats.', '{them} came home to {c}. It had come to nothing, and they were glad of it.'],
    less: ['{them} came home to {c}, without {x}.', '{them} are back in {c}. {x} did not come back with them.'],
    vain: ['{them} had sat {at} for as long as the bread lasted. Nobody came. They went home to {c}, and said that it had been a nice spot.', '{them} came back to {c}. {At} there had been birds, and otherwise nobody.', '{them} waited {at}, and in the end they played a game with stones. Then they went home to {c}.'],
    empty: ['{them} came to the road, and the road was empty. There were footprints, and they were not fresh. They went home to {c}.', '{them} of {c} were too late. The others had gone by, and only the grass was still lying down.'],
    missed: ['{them} and {who} had walked past each other {why}. {them} noticed it when they found the ashes of a fire, and ran home to {c}.', '{them} never saw them. {who} must have gone by {why}, close enough to hear them breathe. {them} are running back to {c}.'],
    hurt: ['Those whom they had sent home are back in {a}: {who}. They are in bed, and will be up again.', '{who} came home to {a}, slowly, one leaning on the other.'],
    hurt1: ['{who} came home to {a} alone, slowly, with a stick. The others are still out there.', '{who} is back in {a}, and in bed, and will be up again. The others had gone on.']
  };
  W.why = { fog: 'in the fog', dark: 'in the dark', snow: 'in the snow' };
  W.behind = ['{them} came back to {c} and saw from the hill what was going on there. They did not stop to put anything down.', '{them} had run all the way home. In {c} it had already begun, and now there were {m} more on one side of it.'];
  W.held = ['{x} of {a} sleep in {c} now, in a room with a small window, and are given the same as everybody else.', '{c} has put {x} up in the old storehouse. The children go there to look at them, and they look back.'];
  W.held1 = ['{x} of {a} sleeps in {c} now, in a room with a small window, and is given the same as everybody else.', '{c} has put {x} of {a} up in the old storehouse. The children go there to look, and {x} looks back.'];
  W.awaited = ['{b} had been expecting them. \u201cThere they are,\u201d said {p}, and that was all.', 'Nobody in {b} was surprised. {p} had been sitting on the last fence with an apple, and only had to wave: {who} from {a}, with {arms}.', '{who} came over the hill from {a} with {arms}. {b} had known it for a while, and everybody was already standing where they were supposed to stand.'];

  /* ================================================================ what stays in their heads, and what the panels say. One line each */
  W.feels = ['Keeps thinking about {the}. The grass there had been very green.', 'Slept badly. In the dream they were still standing {at}.', 'Everybody says that it was the right place. It was a place.', 'Has cleaned both shoes twice, and can still see where they were.'];
  W.how = {
    seen: 'They stand across from each other.', words: 'They stand across from each other, and somebody is talking.', night: 'It is dark, and both sides are waiting for the morning.', blows: 'They are fighting.', returned: 'What had been taken went back to where it came from.',
    turned: 'It stayed at words, and they turned around.', kin: 'It stayed at words, and they turned around.', ransom: 'They took what was offered, and went home.', truce: 'They made peace on the spot.', aside: 'The road was cleared, and they went on.', refused: 'They heard them out, and went on.', around: 'They took another way.', gone: 'They were gone in the morning.', peace: 'It was over before it had begun.',
    back: 'They did not get through, and turned around.', rout: 'They did not get through, and ran.', through: 'They broke through, and went on.', broken: 'They broke through, and were too few to go on.', apart: 'Nobody won. In the dark both sides left.'
  };
  W.doing = {
    gather: 'Going to meet {foe} on the way.', out: 'On the way {to}, to meet {foe} there.', wait: 'Waiting {at} for {foe}.', night: 'Awake around a small fire, {at}.', face: 'Standing across from {foe}, {at}.', blows: 'Fighting {at}.', back: 'Going home to {home}.', chase: 'Following them for a while.', run: 'Running.',
    after: 'After those who carry things out of {home}.', scout: 'Riding out to look at the road.', perch: 'Sitting on a hill, looking at the road.', warn: 'Running to {t} with the news.', hurt: 'On the way home, slowly.', talk: 'On the way to meet {foe}, with a white cloth.'
  };

  /* ================================================================ a whisper: js/44-hints.js */
  W.hint = {
    say: { road: ['\u201cNot at the door,\u201d said {p}. \u201cBefore that.\u201d', '\u201cOut there,\u201d said {p}, and pointed at a wall.'], pass: ['\u201cThere is only one way through,\u201d said {p}, and drew it on the blanket.', '\u201cIt is narrow there,\u201d said {p}, before {his} eyes were open.'], wall: ['\u201cLet them walk,\u201d said {p}. \u201cWe have chairs.\u201d', '\u201cNobody goes outside,\u201d said {p}, in {his} nightshirt.'], home: ['\u201cThey will have full arms,\u201d said {p}, slowly.', '\u201cAnd on the way back?\u201d said {p}, and sat up.'] },
    did: { road: ['Said it to everybody at the fire: meet them on the way. {M} of them nodded.', 'Has shown the others where one could stand and wait. They walked there and back, and said nothing against it.'], pass: ['Took {q} to the place where the road gets narrow, and let {q} walk through it alone. {q} understood.', 'Said it at the fire: there is one place where a few are enough. Nobody has forgotten it since.'],
      wall: ['Said that whoever comes should come to them, and find the door shut. The others liked that. It is warm inside.', 'Has carried a bench behind the wall, and told everybody what it is for.'], home: ['Said it at the fire: whoever has taken something has to carry it home, and it is a long way. Then everybody was quiet for a while.', 'Has explained it to {q} with two baskets and a stick. {q} dropped both baskets, and saw the point.'] },
    no: ['There is nobody on the way to {t}, and nobody whom one would have to meet. {p} looked, to be sure.', 'Dreamed of a road full of people with bad intentions. In the morning there was a goat on it.'],
    label: 'Going to say something about it to the others', saw: { road: 'a road with somebody standing in the middle of it', pass: 'two rocks, and somebody between them with folded arms', wall: 'a door, and a great many feet that stopped in front of it', home: 'somebody with far too many baskets, and a long shadow behind them' },
    ideas: ['Meet them on the way', 'Stop them at the pass', 'Wait for them behind the wall', 'Attack their army on its way home']
  };

  /* ================================================================ at home, some days later: six ways of speaking
     {place} is where it was, {town} the other side. */
  if (!G.TALK) return;
  G.TALK.field = [
    ['They come. / We go there. / Now they not come. / Good.', 'Me stand on road. / All day? / All day. / Road tired too.', '{town} stop. / Why? / We in way. / Ha.', 'Big noise {place}. / You there? / Me behind tree. / Tree good.'],
    ['We wait {place}. / They come? / They come. They look. They go. / Best kind of fight.', 'You go out to meet them? / Me go. Legs not want. / But you go. / Legs come too.', 'My man stand {place}. / He brave? / He say he was cold. / Cold is brave.', 'They bring spear. We bring spear. / And then? / Then all look at spear.'],
    ['They never got as far as our door. / Who told you? / The door.', 'My brother stood {place} for a whole day. / What did he do there? / He says he was in the way.', 'They will take another road next time. / There is no other road. / That is what I like about it.', 'Were you afraid, out there? / I was hungry. It feels nearly the same.', 'I found a shoe {place}. / Ours or theirs? / It fits nobody we know.'],
    ['A guest who is met halfway needs no chair, my mother said. / Did she mean {town}? / She meant my uncle.', 'It was over {place} before the porridge was cold. / Who says so? / Those who stayed with the porridge.', 'I would rather meet trouble on the road than in the kitchen. / Your kitchen is trouble enough.', 'He tells it differently every evening. / How many were there today? / Forty. Tomorrow they will have horses.', 'What does one say to somebody from {town}, out there? / I said good morning. It was one, too.'],
    ['I hear there was an affair {place}. / An affair with {town}, no less. / One hopes everybody wore boots.', 'My nephew was there, you know. / And how did he find it? / Damp, he writes. Very damp.', 'The papers call it a battle. / And what does your husband call it? / A very long afternoon.', 'They had expected us to stay at home. / Everybody always expects us to stay at home. / It has its advantages.', 'There is to be a sign put up {place}. / What will it say? / They are still discussing the adjectives.'],
    ['Did you see the video from out there? / It is mostly somebody\u2019s thumb. / A brave thumb, though.', 'So they just turned around? / They just turned around. / Best news I never got a push for.', 'There is a parking lot planned {place}. / Where it all happened? / They kept the tree.', 'My grandmother was there. / What did she say about it? / That she missed her show.', 'You ever think about the ones from {town}? / Sometimes. They had a long walk home, too.']
  ].map(function (l) { return l.map(function (c) { return c.split(' / '); }); });
})();
