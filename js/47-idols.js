/* Garden of Two — idols: what people put in front of themselves when they want to see what they believe.

   A faith can do without a figure. But when a few of them have sat together for a while, somebody who is good with their hands begins to feel that one place in the
   circle is empty. They fetch something real from the stores, wood or clay or bone, go to where the others meet, and do not say what it is going to be. Then it stands
   there, it has a name, and one of its ears is larger than the other. From then on it has a life of its own. People stand in front of it when something is heavy, leave
   it berries, make it again and greater, push it over in the night, raise it, carry it off, want it back, and one day nobody knows anymore whom it was for.
   Nothing in here says who is right, and the figure never answers.

   Saved, all plain data:
     S.idols      what design/SOCIETY.md says, and for this file alone:
                  mat: what it is made of. was: [{t, by, byName, stage, who, name, mat}], the ones that came before it. copy: the one it was made after. at: {x, y}, its place at home.
                  visits: how many. met: when they first sat in front of it.      fell, pushed: when it was last pushed over, and by whom. moved: when it lost its building.
                  up: {from, done, of, who, day, on, n, tries}, how far they are with raising it.      taken: since when it has been away. trip: the war band that carries it.
                  from: the town that had it. sore: they do not ask for it again before that (on the calendar).      alone: since when nobody here follows that faith. forgot: since when
                  nobody knows what it is. proper: its name and words from before that
     town.figure  what somebody in this town is making right now: {id, faith, by, byName, since, stage, mat, need, have, done, of, x, y, who, idol: the one it replaces, hands: [ids]}
     town.figured when that was last over      p.stood: when this person last stood in front of one      p.shove: {id, until}, the one they will push over tonight
     a building   {k: 'idol', idol: id, look, w: 1, h: 1}, state 2 while it lies in the grass

   What other files ask here: G.idolAct, G.idolNeeds, G.idolDo (js/40-mind.js), G.idolTalk (js/45-talk.js), G.idolSpot, G.idolsDaily (js/47-faith.js), G.idolStop (js/48-voyage.js),
   G.takeIdol (js/49-war.js), G.idolDown, G.clearIdol (js/50-sim.js). */
(function () {
  'use strict';
  var C = G.C, DAY = C.DAY;
  function person(id) { return id ? G.byId(G.S.people, id) : null; }
  function faith(id) { return id ? G.byId(G.S.faiths || [], id) : null; }
  function idol(id) { return id ? G.byId(G.S.idols || [], id) : null; }
  function build(o) { return o && o.build ? G.byId(G.S.builds, o.build) : null; }
  function low(name) { return String(name).replace(/^The /, 'the '); }
  function knows(t, id) { return G.knows ? !!G.knows(t, id) : !!G.S.known[id]; }
  function inTown(t, fn) { var back = G.hereTown(), r; G.enterTown(t); r = fn(); G.enterTown(back); return r; }
  function ease() { return Math.max(0.15, G.share()); }                         // belief moves more slowly when every day of the year is lived
  function themeOf(f) { var k = f && String(f.symbol).replace(/^sy_/, ''); return SHAPE[k] ? k : 'tree'; }
  /* Those who follow a faith in this town, are at home, and are old enough to mean it. */
  function believers(f, t) { return G.S.people.filter(function (p) { return p.town === t.id && !p.at && !p.guest && p.faith && p.faith.id === f.id && G.age(p) >= 14; }); }

  /* ================================================================ words */
  function lines(s) { return s.replace(/'/g, '\u2019').split('|'); }
  function table(o) { for (var k in o) o[k] = lines(o[k]); return o; }
  function slots(s, o) { return s.replace(/\{(\w+)\}/g, function (m, k) { return o[k] === undefined || o[k] === null ? '' : o[k]; }); }
  function fill(s, o) { return slots(s, o).replace(/(^|[.!?\u201d] )([a-z])/g, function (m, a, b) { return a + b.toUpperCase(); }); }
  /* One of several ways of saying it, and not the same one twice in a row. */
  function one(key, list) {
    var S = G.S, said = S.said = S.said || {}, i = Math.floor(G.rnd() * list.length); key = 'idol ' + key;
    if (list.length > 1 && i === said[key]) i = (i + 1) % list.length; said[key] = i; return list[i];
  }
  function count(n) { return ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'][n] || String(n); }
  function about(w, pre, p) { var f = p && p.sex === 'f'; w[pre + 'he'] = f ? 'she' : 'he'; w[pre + 'his'] = f ? 'her' : 'his'; w[pre + 'him'] = f ? 'her' : 'him'; return w; }
  /* "Ada, Ben and three others" */
  function names(ids) { var l = ids.map(function (id) { return G.person(id); }).filter(Boolean).map(function (p) { return p.name; }); return l.length > 4 ? l.slice(0, 2).join(', ') + ' and ' + count(l.length - 2) + ' others' : G.list(l); }

  /* ---- what it shows, theme by theme. js/65-builds-8.js draws it, so the two have to agree.
     names. small: a sentence about the first one, which is not much taller than a child. words: about the greater ones. Both say what it shows and why it looks the way it
     does; {p} made it. When it shows the one who began the faith: who, the names for that, and sign, what they hold up. from: what a small one is made of, what suits it best
     first. likes: what people leave in front of it. ---- */
  var SHAPE = {};
  function shape(id, w) { SHAPE[id] = { names: lines(w.names), small: lines(w.small), words: lines(w.words), who: lines(w.who), sign: w.sign, from: w.from.split(' '), likes: w.likes.split(' ') }; }
  /* a woman of bark with roots for feet, holding up her crown of leaves with both arms */
  shape('tree', {
    names: "the Grandmother of Bark|the One Who Stood First|the Mother of Shade|the Lady with the Roots|the One Who Holds Up the Leaves|the Slow Lady|the Green Aunt|the One Who Stays",
    small: "It shows a small woman of bark with both arms full of leaves. {p} said that she was still growing. One ear is larger, and nobody has ever mentioned it.|It has roots where other people have feet, because whoever stays has to hold on to something. {p} lost count of them, and so has everybody who has tried it since.|It is half a tree and half somebody. {p} said that it was all there already, and that one only had to take away the rest. One arm was nearly part of the rest.",
    words: "It shows a woman of bark who holds up her own leaves with both arms, so that there is shade for everybody else. One ear is larger, and nobody has ever mentioned it.|It shows a woman with roots for feet, because whoever stays has to hold on to something. {p} lost count of the roots, and so has everybody who has tried it since.|It shows somebody who carries a whole crown of leaves and does not complain. The face came out sleepy. {p} said that one gets like that after three hundred winters.|Both arms are up, the way branches go. One of them is a little shorter. {p} said that this is the one that has been holding more leaves.",
    who: "{f} with the Leaves|{f} in the Shade|{f} Who Stayed", sign: 'a handful of leaves', from: 'log stick', likes: 'nut flower fruit berry leaf'
  });
  /* a slender figure in a robe, with a star for a head, pointing upward with the whole hand */
  shape('star', {
    names: "the One Who Points|the Far Cousin|the Light Left On|the One Who Counts Us|the Upstairs Neighbor|the Night Aunt|the Small Bright One|the One Without a Face",
    small: "It is mostly star, with a little body underneath, because {p} said that it has to stand on something.|One point of the star is crooked. {p} said that it is the one that shows the way home. The children hold on to that one.|It is a star that has come down and stands there. It has no face. {p} said that nobody knows what they look like from close up.",
    words: "It has a star where other people have a head, and points at the sky with the whole hand, because that is politer. {p} said that the face is up there.|It shows somebody in a long robe, with a star for a head and one arm up. The arm came out too long, and points a little past the sky.|It has a star for a head, and no face. {p} had given it one at first, and it looked so much like {p} that people laughed.|One point of the star is crooked. {p} said that it is the one that shows the way home.",
    who: "{f} with the Star|{f} Still Counting|{f} on a Clear Night", sign: 'a star', from: 'bone clay', likes: 'shell feather flower nut berry'
  });
  /* a long-haired woman with her arms around a thin moon that is as tall as she is */
  shape('moon', {
    names: "the One Who Holds It|the Woman with the Moon|the Pale Aunt|the One Who Sits Up|the Long-Haired Sister|the One Who Comes Back|the Lady Who Waits|the Nurse of the Moon",
    small: "It shows a woman with her arms around a thin moon, because that is when it needs it most. {p} said that it only looks small from here.|It shows somebody sitting on the ground with the moon in her arms, and with so much hair that one has to look twice to see which is which.|She has her eyes closed, and the moon has no eyes at all. {p} said that one of the two is asleep, and would not say which.",
    words: "It shows a woman with her arms around a thin moon, because that is when it needs it most. The moon is as tall as she is. {p} said that it only looks small from here.|It shows a woman on a stool, holding the moon until it is well again. {p} made the stool first, and it is the best part.|It shows somebody with very long hair and her cheek against the moon. One arm is longer than the other. {p} said that it has to go all the way around.|She has her eyes closed, and the moon has no eyes at all. {p} said that one of the two is asleep, and would not say which.",
    who: "{f} with the Moon|{f} Awake at Night|{f} Coming Round", sign: 'a thin moon', from: 'clay bone log', likes: 'shell egg flower feather berry'
  });
  /* a wide smiling face with its eyes shut, rays around the top, on a post */
  shape('sun', {
    names: "the Big Warm Face|the Early One|the Wide Smile|the One Who Always Comes|the Uncle Who Gets Up First|the Mother of Mornings|the Grandfather of Noon|the One with Closed Eyes",
    small: "It is a round face on a stick, smiling with its eyes shut, the way people do on the first warm day. {p} said that it was meant to look solemn.|It is as big as a loaf and has rays all around the top. {p} counted them, and then broke one off, because it had been one too many.|It keeps its eyes shut. {p} said that nobody can look at it for long either, so that is only fair.",
    words: "It is a wide face on a post, smiling with its eyes shut, the way people do on the first warm day. {p} said that it was meant to look solemn.|It has rays all around the top and none below. {p} ran out of them, and says that the chin is warm enough.|It keeps its eyes shut. {p} said that nobody can look at it for long either, so that is only fair.|The smile goes up a little farther on one side. {p} had slipped, looked at it for a while, and left it.",
    who: "{f} with the Sun|{f} in the First Light|{f} Before Breakfast", sign: 'a small sun', from: 'clay log', likes: 'fruit flower berry honey bread'
  });
  /* a woman whose hair curls like waves, with a big fish upright in her arm */
  shape('river', {
    names: "the Lady with the Fish|the One with the Long Hair|the Mother of the Ford|the One Who Gives Back|the Aunt of All Fish|the One Going By|the Lady with Wet Hair|the Old Swimmer",
    small: "It shows a small woman with blue hair that runs down her back like water. {p} would not say what the blue was made of. It did not come off the hands for a week.|Her hair curls at the end, the way water does behind a stone. {p} made one curl too many, and called it a flood.|It shows a woman with a fish in her arm, or a fish with a woman. It is very small, and {p} said that one can see it better with wet eyes.",
    words: "It shows a woman with hair like waves and a big fish in her arm, upright, like a child that wants to see something. {p} said that the fish was harder than the woman.|Her hair curls at the end, the way water does behind a stone. {p} made one curl too many, and called it a flood.|It shows a woman holding a fish, and nobody can say whether she has just caught it or is about to let it go. {p} said that this is the point.|The fish is nearly as big as she is. Everybody who ever went fishing with {p} knew why.",
    who: "{f} with the Fish|{f} at the Water|{f} with Wet Feet", sign: 'a fish', from: 'clay log', likes: 'shell flower berry reed fruit'
  });
  /* a small keeper with a round face, holding a bowl of real fire over the head */
  shape('flame', {
    names: "the Keeper of the Coal|the One with the Bowl|the Little Blaze|the One Who Stays Up|the Mother of Suppers|the One Who Does Not Spill|the Warm Aunt|the Round-Faced One",
    small: "It is not much more than a pot with a face, and it carries a fire on its head. {p} said that this is all one needs to be of use.|It shows somebody small with a bowl on the head, and in the bowl there is a real fire. One stick a day is enough for it, and somebody always knows whose turn it is.|It has a round face and looks a little worried. {p} said that anybody would, with a fire on the head.",
    words: "It shows somebody with a round face who holds up a bowl with both hands, and in the bowl there is a real fire. Somebody has to get up at night and feed it. In the beginning it was always {p}.|It holds a bowl of fire over its head, where everybody can see it. The face came out a little worried. {p} said that anybody would look like that.|The bowl leans, so there is always some ash on the left shoulder. {p} used to brush it off when nobody was looking.|It holds up a bowl of fire and has never spilled any. {p} did, twice, while making it.",
    who: "{f} with the Fire|{f} on the Smoky Side|{f} Who Stayed Up", sign: 'a bowl of fire', from: 'clay', likes: 'nut stick berry bread flower'
  });
  /* an open hand with the print of a small one in its palm, growing out of leaves, and at first out of the ground */
  shape('hand', {
    names: "the Big Hand|the One Behind Us|the One Who Held On|the Grandparent of Everybody|the Old Hello|the Steady One|the One Who Reaches Up|the Hand That Waits",
    small: "It is an open hand that comes out of the ground, as if somebody down there wanted to say hello. It is a left one. {p} said that the right one is holding something.|It is a hand with a smaller hand in it, in red. The small print was not planned. A child had been standing next to {p} all day, and in the end it was easier to say yes.|It is a hand that comes up out of the grass. On the first evening two people turned around and went home. {p} said that it is friendly, and by now most of them believe it.",
    words: "It is a large open hand that grows out of leaves, and in its palm there is the print of a small one. {p} said that this is the whole story. It is a left hand. The right one is busy.|The small print in the palm was not planned. A child had been standing next to {p} all day, and in the end it was easier to say yes.|The hand is open, so that everybody can see that there is nothing in it but the print of a smaller one. One finger is crooked. {p} said that it was crooked on the person, too.|It is a hand, held up, and nobody agrees whether it says stop or hello. {p} said that this depends on who is coming.",
    who: "{f} with the Small Hand|{f} Holding On|{f} Showing How", sign: 'a small open hand', from: 'clay log', likes: 'berry flower bread nut fruit'
  });
  /* a great head asleep on a pillow with a moth on top, and at first a small one with a winged seed */
  shape('dream', {
    names: "the Sleeper|the Great Sleepy Head|the One Who Knows the End|the Night Visitor|the Quiet Aunt|the One Who Sends Them|the Soft Somebody|the One Who Smiles at Night",
    small: "It is a round, sleepy head, and a seed with two wings has landed on it. {p} said that this is how they come: from above, and without a sound.|It is only a head. {p} said that nobody needs the rest for dreaming.|It is asleep, and there is something with wings on top of it. {p} said that it is a seed. It could also be an idea.",
    words: "It is a great head asleep on a pillow, with a moth sitting on top. {p} said that the moth is the dream. It is a good deal heavier than it looks.|It sleeps with its cheek on a pillow, and smiles a little. {p} took a week over the smile and one evening over the pillow, and one can tell.|There is a moth on its head with its wings open. {p} said that it has just arrived. Others say that it is about to leave.|It is only a head. {p} said that nobody needs the rest for dreaming.",
    who: "{f} with the Wings|{f} Listening|{f} Half Asleep", sign: 'something with wings', from: 'clay log', likes: 'feather flower berry shell nut'
  });
  /* a woman with a sheaf for a skirt, a crown of ears and a loaf in her arms, and at first a doll made of straw */
  shape('grain', {
    names: "the Mother of Bread|the Lady of the Last Sheaf|the One Who Fed Us|the Straw Lady|the One Who Never Counts|the Lady with the Wide Skirt|the One with the Crown of Ears|the Aunt of All Loaves",
    small: "It is a doll made of straw, with a red belt. {p} tied it out of the last sheaf, and it has been losing a little hair ever since.|It is made like the dolls that children make, only bigger, and nobody plays with it. {p} gave it a belt, so that it looks like somebody.|It is made of straw and has hardly any face. {p} said that everybody who looks at it sees somebody who once fed them, and should not be disturbed.",
    words: "It shows a woman whose skirt is a sheaf, with a crown of ears and a loaf in her arms. {p} said that the loaf has the right size, and the woman is too small.|She holds a loaf the way one holds a child. {p} said that both are warm, and that one should drop neither.|There are five ears of grain in her crown, and one of them is bent. {p} said that this was the year with the storm.|Her skirt is a sheaf, tied at the waist. {p} pulled the string too tight, and apologized to her for it.",
    who: "{f} with the Ear of Grain|{f} After the Harvest|{f} Who Sowed Too Much", sign: 'an ear of grain', from: 'straw', likes: 'grain bread berry flatbread flower'
  });
  /* a songbird on a post with its wings up, about to let go */
  shape('bird', {
    names: "the Light One|the One Who Went Ahead|the Whistler|the Small Gray Somebody|the One About to Leave|the Singing Aunt|the One Who Knows the Way|the Early Flier",
    small: "It is a small bird on a post, about to let go. It has been about to let go ever since {p} put down the knife. One wing is shorter.|It is no bigger than a hen, and has thin legs. {p} said that this is how one knows that it can fly.|Its beak is open, and in a strong wind it whistles, always the same note. {p} said that it was made that way. People who knew {p} had their doubts.",
    words: "It is a bird on a post with both wings up, about to let go. It has been about to let go ever since {p} put down the tools. One wing is shorter.|Its beak is open, and in a strong wind it whistles, always the same note. {p} said that it was made that way. People who knew {p} had their doubts.|It has its wings up. {p} said that it is leaving. The children say that it has just come home. Nobody has asked the bird.|Its feet hold on to the post, and everything else has already left. {p} said that this is the best moment, and that it does not last. Here it does.",
    who: "{f} with the Bird|{f} Whistling|{f} and the Small Guest", sign: 'a small bird', from: 'log bone', likes: 'feather nut grain berry flower'
  });
  /* The one who began it all, holding up the sign of it: a woman with a braid and a hand on her hip, or a man with a beard and boots. {how} says that; a small one is mostly hair.
     knew: made by somebody who had known {fhim}. late: by somebody who came too late for that. */
  var WHO = table({
    knew: "It shows {f}, who began it all, {how}, holding up {sign}. Those who knew {fhim} say that the nose is right, and that the patience is exaggerated.|It shows {f} {how}, holding up {sign}. {p} made it from memory, and it smiles, which {fhe} hardly ever did.|It shows {f} holding up {sign}, {how}. One shoulder is higher than the other. That is not a mistake. {fhe} stood like that.",
    late: "It shows {f} {how}, holding up {sign}. {p} never met {fhim}, and asked everybody who had. They could not agree on the nose, so it has two halves.|It shows {f}, who began it all, holding up {sign}. Nobody alive knows what {fhe} looked like, so {p} gave {fhim} the face of somebody kind.|It shows {f} {how}, holding up {sign}. The old people said that {fhe} was shorter. {p} said that this was not the point."
  }), HOW = { f: 'with her braid and one hand on her hip', m: 'with his beard and his good boots', small: 'very small and with a great deal of hair' };
  /* What it is called once nobody knows, and what there is to say about it then. few, little: the same for a small one, which nobody can climb on. */
  var OLD = table({
    names: "the Horse|Old Mossy|the Leaning One|Grandfather Moss|the Climbing Thing|the Goat|the Lookout|the Coat Hanger|the Cold One",
    few: "the Doorstop|the Little Old Somebody|the One in the Grass|the Boot Scraper|the Dog|the Cold One|the Stub|the Mushroom",
    little: "It is a small old figure, and the grass is nearly as tall as it is. One can still see that somebody took great care over it.|The rain has rubbed out most of it. The children have given it a hat.|It leans toward a place where people must have sat once. The grass there is a little greener than the rest.",
    words: "It is an old figure with moss halfway up. One can still see that somebody took great care over it, and most of all over the parts that nobody looks at.|The rain has rubbed out most of it. The children have drawn a face on it with charcoal, and a mustache.|It leans toward a place where people must have sat once. The grass there is a little greener than the rest."
  });

  /* ---- the chronicle ---- */
  var LOG = table({
    made: "There was one empty place at every gathering, {p} thought, and went and got {mat}. Now {x} stands where those who follow {faith} meet in {t}. {words}|For days {p} would not say what it was going to be. Now {x} stands in {t}, and everybody who follows {faith} has already touched it once. {words}|{p} had never seen what they all talk to in the evening, and thought that this could be helped. It took {mat} and some patience. {x} stands in {t} now. {words}|{p} carried {mat} to the place where those who follow {faith} sit in the evening, and began. When it was done, they all moved closer without a word. It is called {x}. {words}",
    hidden: "{p} has made something and put it where nobody walks by. Those who follow {faith} in {t} know where {x} stands, and do not say. {words}|For a while {p} carried {mat} out of {t} in the evening and came home with empty arms. Now {x} stands out there, where nobody walks by. {words}|There is something new outside {t}, behind the last houses. Hardly anybody has seen {x}, and nearly everybody knows that it is there. {words}",
    copy: "One bundle had been heavier than the others all the way. In {t} they unpacked it: {x}, made after the one in {a}, and small enough to carry under one arm.|They had come to {t} without a table and without a door, but {p} had saved {mat} for this. {x} stands by the fire now, and looks very nearly like the one in {a}.|Before there was a roof in {t}, there was {x}, as small as a loaf. {p} says that the one in {a} is better, and that this one has come farther.",
    greater: "There are {n} people in {t} who follow {faith} now, and {x} had begun to look small among them. {p} has made it again, out of {mat}. {old} lies under its feet.|Rain and many hands had worn {x} smooth. {p} made it again, greater, out of {mat}, and put {old} inside, so that it is still there.|{x} has been made again in {t}, out of {mat}. {p} worked on it for as long as there was light. A child asked whether it had grown, and everybody said yes.|In {t} they stood around {x} and could not find the old one in it at first. {p} has made it again, out of {mat}. {old} lives beside somebody's bed now.",
    little: "{x} has been made again in {t}, out of {mat}, and is taller than {p} now. The name has stayed.|{p} has made {x} again, out of {mat}. It does not fit under one arm anymore, and nobody in {t} has thought of another name.|The people in {t} still call it {x}. {p} has made it again, out of {mat}, and it looks over the roof of the stores.",
    shows: "It has a new face, too, and it is {f}'s. They call it {y}. {words}|And this time it shows {f}, who began it all. It is called {y}. {words}|Somebody said that it looked like {f}, and {p} stopped pretending that it did not. It is called {y}. {words}",
    rival: "{p} follows {g}, and has to walk past {x} every morning. In the night {he} went out without a light and pushed it over.|Somebody had told {p} once too often how wonderful {x} is. In the morning it lay in the grass, and {p} had not slept.|There was one dull thud in {t} in the middle of the night. {x} lay on its side, and {p}, who follows {g}, stood beside it and looked more surprised than anybody.|{p}, who follows {g}, says that {x} had looked at {him} all night, every night. Now it lies in the grass of {t} and looks at the sky.",
    sore: "{p} had asked {x} for one thing only. In the night {he} went back and pushed it over. It was lighter than it looked.|{p} stood in front of {x} for a long time last night and waited for an answer. Then {he} pushed it over, and waited a little longer.|{x} lies in the grass in {t}. It was {p}, and nobody had to ask why. The first thing they did was to put a blanket around {him}.",
    wind: "The wind went through {t} in the night and laid {x} on its back. For once it got to see the sky.|{x} lay in the grass in {t} this morning. Nobody had touched it, and everybody had an explanation.|The ground in {t} had gone soft, and {x} lay down. It had been on its feet for a long time, people said, as if somebody had blamed it.",
    moved: "{x} had to make room in {t}. It lies beside the path now, until they have found it a better place.|Where {x} stood in {t}, there is something else now. They carried it a few steps and laid it down, very carefully, on somebody's coat.|They have moved {x} in {t}. Nobody had remembered how heavy it is, and so it did not get very far.",
    raised: "{x} stands again in {t}. It took {n} people, some evenings and a rope, and nobody remembers who began to sing.|{names} have got {x} back on its feet. It leans a little to the left now. Nobody wants to be the one who straightens it.|{x} is standing again. {names} had not talked to each other that much in years.|They put {x} back where it was in {t}, and then nobody wanted to go home. {names} sat there until it was dark.",
    alone: "{p} raised {x} again, alone, a little every day. On the last evening somebody from next door came and held the rope.|{x} stands again in {t}. {p} did it with a rope, a pole, and a good many words that one does not say in front of it.|{p} has got {x} back on its feet. There was nobody left to help, and it took a while, and it stands quite straight.",
    sorry: "On the last evening {p} came, who had pushed it, and held the rope. Nobody said anything, and that was the right thing to say.|{p} brought the rope. Everybody knew who had pushed it, and nobody mentioned it.",
    taken: "The people from {b} carried {x} out of {a} between two poles, with a blanket over it. Nobody could say what the blanket was for.|{x} is gone from {a}. Those from {b} took it along, and had to put it down and rest on every hill.|There is a bare patch in the grass of {a} where {x} used to stand. It is on its way to {b}, and it weighs more than anybody had thought.",
    back: "{x} stands in its old place in {a} again. It has one scratch more, and looks as if it had seen something of the world.|They brought {x} back to {a}. The children ran ahead and shouted. The old ones put one hand on it and left it there for a while.|The bare patch in the grass of {a} is covered again. {x} has come home from {b} with flowers on it, and nobody took them off.",
    quiet: "One morning {x} stood outside {a}, facing home. Nobody had heard a thing, and nobody from {b} will say a word about it.|Somebody in {b} could not sleep with {x} so far from where it belongs. In the morning it was back in {a}, wiped clean.|{x} is back in {a}. There were fresh tracks from {b} in the wet grass, and that is all anybody knows.",
    won: "Those who had marched to {b} came back to {a} with {x} on their shoulders. They put it down very gently, for people who had just been in a fight.|{x} is home in {a} again. The ones who carried it had to ask the way twice, because nobody could see past it.|They did not bring much from {b}. They brought {x}. It stands in {a} again, where the grass had not even grown back.",
    forgotten: "Nobody in {t} knows anymore what {x} was called or whom it was for. The moss has come halfway up. The children climb on it and call it {y}.|The last one in {t} who could have said something about {x} is gone. It still stands there. People hang wet coats on it, and call it {y}.|Somebody asked in {t} what that old figure was. Nobody said anything for a while, and then a child said that it was {y}, of course.",
    dropped: "Nobody in {t} knows anymore what {x} was called or whom it was for. The grass is nearly as tall as it is. The children dress it up and call it {y}.|The last one in {t} who could have said something about {x} is gone. It still stands there. People knock the mud off their feet on it, and call it {y}.|Somebody asked in {t} what that little old figure was. Nobody said anything for a while, and then a child said that it was {y}, of course.",
    known: "{p} scraped the moss off {y} in {t}, and stopped. It was {x}. It had been {x} all along.|There are people in {t} again who follow {faith}. They stood in front of {y} and knew at once who it was: {x}.|{y} in {t} has its old name back. {p} had heard about it as a child, down to the smallest crack. It is {x}.",
    cleared: "There was no more room in {t}, and {x} stood in the middle of what there was. {p} took it down slowly, and said thank you, just to be safe.|{x} does not stand in {t} anymore. Nobody knew whom it had been for, but everybody agreed that one does not simply throw away a face. {p} set it down at the edge of the woods.|{p} needed the place where {x} stood in {t}. The children were asked first. They said yes, after a long talk among themselves."
  });
  /* ---- its own story, for whoever looks at it ---- */
  var TALE = table({
    made: "{p} made it at the place where they meet, out of {mat}.|It began as {mat}. {p} did the rest, and let nobody look.|Made by {p}, out of {mat}, on the very spot where it was going to stand.",
    copy: "{p} made it after the one in {a}, out of {mat}, for the people who had walked all the way to {t}.|{p} made it from memory, out of {mat}. The one in {a} is bigger, and stands straighter.|Made by {p}, out of {mat}, before there was a single roof in {t}.",
    greater: "{p} made it again, greater, out of {mat}. {old}, by {was}, lies under its feet.|{p} made it again, out of {mat}. {old}, by {was}, is inside it. One can hear it if one knocks.|Made again by {p}, out of {mat}. {old}, by {was}, went home with somebody and stands beside a bed.",
    shows: "It shows {f} now. Before that it was called {x}.|It has {f}'s face since that day. The name it had before was {x}.",
    met: "{n} people sat in front of it for the first time, for {rite}.|The first evening in front of it was {rite}. {n} people came.",
    rival: "Pushed over in the night by {p}, who follows {g}.|{p} pushed it over. {he} follows {g}, and has not slept well since.|{p} could not stand the sight of it any longer, and pushed. {he} follows {g}.",
    sore: "{p} pushed it over in the night, and sat beside it until the morning.|Pushed over by {p}, who had waited for an answer.",
    wind: "It fell over in the night, and nobody had been near it.|The ground gave way, and it lay down.",
    moved: "It had to make room, and was carried to another place.|Somebody needed the place where it stood. It lay beside the path for a while.",
    raised: "Raised again by {names}.|{names} raised it, with a rope and a good deal of advice from everybody else.|It stands again. {names} saw to that.",
    taken: "Carried off to {b}, under a blanket.|The people from {b} took it with them after the fighting.",
    arrived: "In {b} they put it where everybody can see it. Some walk around it at night.|It stands near the fire in {b} now, and faces the way it came from.",
    back: "It is back in {a}, with one scratch more.|It came home from {b}.",
    won: "The people of {a} went to {b} and got it back.",
    stays: "Nobody in {a} asks for it anymore. It belongs to {b} now.",
    forgotten: "The last one who knew its name is gone. The moss has come halfway up, and it is called {y}.|Nobody knows anymore whom it was for. The children call it {y}.",
    dropped: "The last one who knew its name is gone. The grass is nearly as tall as it is, and it is called {y}.|Nobody knows anymore whom it was for. The children call it {y}.",
    known: "Somebody recognized it. It has its old name back."
  });
  /* ---- what people think when they stand there. js/45-talk.js keeps the thoughts log. ---- */
  var THINK = table({
    missing: "Counted everybody at the gathering, and still had the feeling that somebody was missing.|Has begun to see a face in every piece of wood.|Would like to know what they are all looking at when they shut their eyes.",
    done: "Finished {x}, and then did not know what to do with both hands.|{x} looks different from what it was going to be. Better, probably.|Keeps going back to see whether {x} is still standing there.",
    birth: "Stood in front of {x} and asked for an easy night.|Told {x} that there will soon be one more of them.|Asked {x} whether it is looking forward to the child, too.",
    baby: "Held the little one up, so that {x} could have a look.|Told {x} the name of the little one. Said it twice, to be sure.",
    death: "Sat in front of {x} and said the name out loud.|Did not ask {x} why. Only sat there.|It was quiet in front of {x}. It was a better quiet than the one at home.",
    harvest: "Asked {x} for a few dry days.|Told {x} how much there was last year, and that it need not be more.|Put one hand on {x} before the harvest. Nearly everybody does.",
    journey: "Put a hand on {x} before setting out. It was warm from the sun.|Told {x} which way it goes, in case somebody asks.|Stopped at {x} for a moment. It is easier to leave when somebody stays.",
    weight: "Told {x} all of it. It is good at not interrupting.|Stood in front of {x} until it weighed a little less.|Did not ask {x} for anything. Only stood there.|Complained to {x} for quite a while, and felt better, and a little sorry for it.",
    passing: "Nodded to {x} in passing, and then stayed for a while after all.|Said good evening to {x}. One says good evening.|Brushed a leaf off {x}.",
    gift: "Left {gift} in front of {x}. It was not the worst that there was.|Brought {gift} for {x}, and hid it a little from the birds.|Put down {gift} in front of {x}, and did not tell anybody.",
    nothing: "Stood in front of {x} and felt nothing at all. Got cold feet.|Waited in front of {x} for something to happen. Somebody coughed. That was all.|Looked at {x} and saw {mat}. Did not tell anybody.|{x} is well made. Today that was all there was to say about it.|Asked {x} something, and heard only the wind. It was a nice wind.",
    pushed: "Pushed {x} over. It was lighter than it looked, and that was the worst part.|Went out in the night and came back with grass on both knees.|Had thought that it would feel better afterward.",
    lying: "Walked past {x} lying there, and did not know where to look.|Put a cloth under {x}, so that it does not lie in the wet.|Could not eat in peace while {x} was lying out there.",
    raise: "Held the rope for {x}. Somebody told a joke, and it was a good one.|Pulled on the same rope as somebody who had not said a word in months.|Has a blister from the rope, and is rather proud of it.",
    bare: "Walked to the place where {x} used to stand, out of habit.|Everybody walks around the bare patch in the grass where {x} stood.|Heard somebody say good evening to the place where {x} is not.",
    foreign: "Walks around {x} on the way home. It looks as if nobody had asked it.|Put something down in front of {x} when nobody was looking. It is a long way from home.|{x} stands by our fire now, and faces the wrong way. Toward home, probably."
  });
  var GIFT = { flower: 'a flower', berry: 'a handful of berries', shell: 'a shell', feather: 'a feather', nut: 'a few nuts', fruit: 'a ripe fruit', honey: 'a spoonful of honey', egg: 'an egg', grain: 'a handful of grain', bread: 'the end of a loaf', flatbread: 'a piece of flatbread', stick: 'a dry stick', leaf: 'a big leaf', reed: 'a reed' };

  /* ================================================================ what it is made of
     need: what leaves the stores. of and one: the words for that much and for a small piece. old: what they call it once there is a greater one. */
  var MAT = {
    log: { need: { log: 2 }, of: 'two logs', one: 'one good log', old: 'the wooden one', tool: 'cut', does: 'Carving' },
    stick: { need: { stick: 6 }, of: 'a bundle of sticks', one: 'a straight stick', old: 'the one made of sticks', tool: 'cut', does: 'Binding' },
    straw: { need: { fiber: 4 }, of: 'an armful of straw', one: 'a handful of straw', old: 'the one made of straw', does: 'Tying' },
    clay: { need: { clay: 3 }, of: 'three lumps of clay', one: 'a lump of clay', old: 'the clay one', does: 'Shaping' },
    bone: { need: { bone: 3 }, of: 'three old bones', one: 'an old bone', old: 'the one made of bone', tool: 'cut', does: 'Carving' },
    stone: { need: { stone: 6 }, of: 'the best stones in the stores', one: 'a smooth stone', old: 'the stone one', tool: 'mine', does: 'Cutting' },
    bronze: { need: { bronze: 3, stone: 4 }, of: 'bronze, on a foot of stone', old: 'the bronze one', tool: 'mine', does: 'Hammering' },
    gold: { need: { stone: 9, gold: 2 }, of: 'white stone and a little gold', old: 'the white one', tool: 'mine', does: 'Polishing' }
  };
  /* The greater ones: how many must follow the faith in that town, how many years the last one has stood, and what they must know there. */
  var NEXT = [null,
    { mat: 'stone', many: 5, years: 7, can: function (t) { return knows(t, 'hand_axe') && (has('stone', 6) || near('stone', t)); } },
    { mat: 'bronze', many: 8, years: 9, can: function (t) { return knows(t, 'bronze') && (has('bronze', 3) || G.built('smelter').length > 0); } },
    { mat: 'gold', many: 11, years: 11, can: function (t) { return knows(t, 'bronze_tools') && (has('gold', 2) || (!!G.S.found.gold && near('gold', t))); } }
  ], WORK = [2, 4, 6, 8];                                                       // how many times somebody has to sit down to it
  function has(id, n) { return (G.S.stock[id] || 0) >= n; }
  function near(id, t) { return !!G.nearestNode(id, t.camp.x, t.camp.y, {}); }
  function material(t, f, stage) {
    var list = SHAPE[themeOf(f)].from, i, k; if (stage) return NEXT[stage].mat;
    function here(k) { return Object.keys(MAT[k].need).every(function (q) { return has(q, MAT[k].need[q]); }); }
    for (i = 0; i < list.length; i++) if (here(list[i]) && G.chance(0.62)) return list[i];                     // what suits it best, or simply what was lying there
    for (i = 0; i < list.length; i++) if (here(list[i])) return list[i];
    for (i = 0; i < list.length; i++) { k = list[i]; if (k !== 'bone' && (k !== 'log' || G.toolFor('chop').id) && near(k === 'straw' ? 'fiber' : k, t)) return k; }
    return null;
  }

  /* ================================================================ asking about them */
  G.idol = idol;
  /* The figure of a faith in a town: its own one first, otherwise one that was carried there. */
  G._.idolOf = function (faithId, townId) {
    var l = G.S.idols || [], i, o, best = null;
    for (i = 0; i < l.length; i++) { o = l[i]; if (o.faith === faithId && o.town === townId && !o.trip && (!best || (best.state === 'taken' && o.state !== 'taken'))) best = o; }
    return best;
  };
  /* Where the evening gatherings of a faith are held: in front of it, also while it lies there. js/47-faith.js asks. */
  G.idolSpot = function (f, t) { var o = G._.idolOf(f.id, t.id), b = build(o); return b && !o.forgot ? { x: b.x + 0.5, y: b.y + 2.2 } : null; };

  /* ================================================================ putting it there and taking it away */
  function show(o) { var b = build(o); o.look = { theme: o.look.theme, stage: o.stage, who: o.who, gifts: Math.max(0, Math.min(6, o.gifts)) }; if (b) b.look = o.look; }
  function stand(o, t, s, state) {
    var S = G.S, b = { id: G.id(), k: 'idol', idol: o.id, look: o.look, x: s.x, y: s.y, w: 1, h: 1, tick: o.made, by: o.by, v: G.rnd(), state: state || 0, town: t.id };
    S.builds.push(b); o.build = b.id; o.town = t.id; delete o.trip;
    S.people.forEach(function (p) { if (p.town === t.id && !p.at && Math.floor(p.x) === s.x && Math.floor(p.y) === s.y) p.y = p.py = s.y + 1.5; });       // nobody ends up inside it
    G.buildsChanged(); return b;
  }
  function lift(o) { var b = build(o); o.build = null; if (b) G.takeDown(b.id); }
  /* Somebody else has taken the building away, for whatever reason. The figure is still there: it lies somewhere until its people have found it another place. */
  G.idolDown = function (b) { var o = idol(b.idol); if (o && o.build === b.id) { o.build = null; if (o.state === 'stands') { o.state = 'toppled'; o.moved = G.S.tick; } } };
  /* Near a place, and with room in front of it for everybody who will want to sit there. */
  function place(t, s) {
    var best = null, top = -1, i, q, n, x, y;
    for (i = 0; i < 4; i++) {
      q = G.freeSpot(1, 1, { on: 'land', near: { x: Math.floor(s.x) + (i ? G.int(-4, 4) : 0), y: Math.floor(s.y) + (i ? G.int(-3, 3) : 0) }, id: 'idol' }); if (!q) continue;
      for (n = 0, y = 1; y < 5; y++) for (x = -2; x < 3; x++) if (G.canStand(q.x + x, q.y + y)) n++;
      if (n > top) { top = n; best = q; } if (n > 15) break;
    }
    return best;
  }
  /* At the place where they gather. Those who lean toward the hidden (js/49-morals.js) do not tell everybody where that is: out where hardly anybody has walked. */
  function apart(f) { return (G.faithLeans ? G.faithLeans(f) : f.leans) === 'hidden'; }
  function meets(t, f) {
    var c = t.camp, i, a, d, x, y, s, best = null, top = -1e9; if (!apart(f)) return (G.faithSpot && G.faithSpot(f, t)) || { x: c.x + 0.5, y: c.y + 1.5 };
    for (i = 0; i < 26; i++) { a = G.rnd() * 6.2832; d = 11 + G.rnd() * 7; x = Math.floor(G.wrapX(c.x + Math.cos(a) * d * 1.2)); y = Math.floor(c.y + Math.sin(a) * d * 0.85); if (!G.seenAt(x, y) || !G.canStand(x, y) || !G.path(c.x, c.y, { x: x, y: y })) continue; s = -G.wearAt(x, y) + (G.tileAt(x, y) === G.T.WOODS ? 30 : 0) - G.S.builds.filter(function (b) { return b.town === t.id && G.dist(b.x, b.y, x, y) < 6; }).length * 25; if (s > top) { top = s; best = { x: x, y: y }; } }
    return best || { x: c.x + 0.5, y: c.y + 1.5 };
  }
  /* The same spot as before if nothing has been built there since. */
  function again(o, t, f) { var a = o.at; return (a && G.freeSpot(1, 1, { on: 'land', near: a, exact: true, id: 'idol' })) || place(t, a || meets(t, f)); }

  function tell(o, key, w, nth) { o.story.push({ t: G.S.tick, text: fill(nth === undefined ? one('tale ' + key, TALE[key]) : TALE[key][nth], w) }); if (o.story.length > 30) o.story.splice(1, 1); }
  function chronicle(key, w, who, big) { return G.log('idol', fill(one('log ' + key, LOG[key]), w), { who: who.filter(Boolean), big: !!big }); }
  function think(p, o, key, w) { if (p) G.noteFeeling(p, 'idol', (faith(o.faith) || {}).symbol || 'ui_idol', fill(one('think ' + key, THINK[key]), Object.assign({ x: o.name, mat: (MAT[o.mat] || {}).of || 'an old figure' }, w || {}))); }
  function deepen(p, n) { if (p.faith) p.faith.depth = Math.round(G.clamp(p.faith.depth + n, 0, 100) * 10) / 10; }
  function doubt(p, n) { p.doubt = Math.round(G.clamp((p.doubt || 0) + n, 0, 100) * 10) / 10; }
  function cheer(p, n) { p.need.joy = G.clamp(p.need.joy + n, 6, 100); }
  function used(name) { return (G.S.idols || []).some(function (o) { return o.name === name || (o.proper && o.proper.name === name) || (o.was || []).some(function (q) { return q.name === name; }); }); }
  /* What a figure looks like: something that nobody has said yet about any other one in this world, as long as there is anything left. */
  function untold(key, list) {
    var l = list.filter(function (s) { var bit = s.split(/\{\w+\}/).sort(function (a, b) { return b.length - a.length; })[0].slice(0, 44); return !(G.S.idols || []).some(function (o) { return String(o.words).indexOf(bit) >= 0 || (o.proper && String(o.proper.words).indexOf(bit) >= 0); }); });
    return l.length ? G.pick(l) : one(key, list);
  }
  function fresh(list, w) { var l = list.map(function (n) { return slots(n, w); }).filter(function (n) { return !used(n); }); return l.length ? G.pick(l) : slots(G.pick(list), w).replace(/^(the )?/, '$1Other '); }

  /* ================================================================ making one
     Somebody with some depth and a hand for making things has the feeling that something is missing. What it takes comes out of the stores of the town; what is not there is
     put on the list of jobs (js/40-mind.js asks G.idolNeeds). Then they go to the place, sit down to it a few times, and it stands there. */
  function skill(p) { return Math.max(p.skill.art || 0, p.skill.craft || 0, (p.skill.build || 0) * 0.8); }
  function maker(list) {
    return list.filter(function (p) { var a = G.age(p); return a >= 15 && a < 80 && p.faith.depth >= 32 && skill(p) >= 8 && !p.sick && !p.leaving && !p.idea && !p.shove; })
      .map(function (p) { return [skill(p) * 0.6 + p.faith.depth * 0.5 + p.trait.curious * 10 + G.rnd() * 16, p]; }).sort(function (a, b) { return b[0] - a[0]; }).map(function (q) { return q[1]; })[0] || null;
  }
  function begin(t, f, list, o) {
    var S = G.S, p = maker(list), stage = o ? o.stage + 1 : 0, mat = p && material(t, f, stage), s = mat && (o ? build(o) : place(t, meets(t, f))), first, g; if (!s) return null;
    first = G.person(f.founder);
    g = t.figure = { id: G.id(), faith: f.id, by: p.id, byName: p.name, since: S.tick, stage: stage, mat: mat, need: Object.assign({}, MAT[mat].need), have: {}, done: 0, of: WORK[stage], x: s.x, y: s.y, who: o ? o.who : null, idol: o ? o.id : null, hands: [], last: {} };
    if (!g.who && first && first.died !== undefined && G.chance(0.42)) g.who = first.sex;                              // the one who began it is gone, and can be missed
    if (!o) think(p, { faith: f.id, name: '', mat: mat }, 'missing'); return g;
  }
  function missing(g) { var out = {}, any = null, k, n; for (k in g.need) { n = g.need[k] - (g.have[k] || 0); if (n > 0) { out[k] = n; any = out; } } return any; }
  /* The same without what is already in somebody's arms. */
  function wanting(g) {
    var out = missing(g), any = null, k; if (!out) return null;
    G.folk().forEach(function (q) { var l = q.act && q.act.figure === g.id && q.carry && q.carry.parts, k; if (l) for (k in l) if (out[k]) out[k] -= l[k]; });
    for (k in out) if (out[k] > 0) any = out; else delete out[k]; return any;
  }
  G.idolNeeds = function (t) { return (t.figure && missing(t.figure)) || {}; };
  function giveUp(t) { var g = t.figure, k; t.figure = null; t.figured = G.S.tick; for (k in g.have) G.addStock(k, g.have[k]); }
  /* Every morning: is somebody making one here, or is it time that somebody did? */
  function figures(t) {
    var S = G.S, g = t.figure, f, p, list, i, o, n, s;
    if (g) {
      f = faith(g.faith); list = f ? believers(f, t) : []; p = person(g.by); o = g.idol && idol(g.idol);
      if (!list.length || (g.idol && (!o || o.state !== 'stands' || !build(o)))) { giveUp(t); return; }                 // nobody is left to finish it, or the one it was to replace is gone
      if (!p || p.town !== t.id || !p.faith || p.faith.id !== g.faith) { p = maker(list) || list[0]; g.by = p.id; g.byName = p.name; }        // then somebody else goes on with it
      if ((g.tries || 0) > 6) { g.tries = 0; s = !g.idol && (g.moved = (g.moved || 0) + 1) < 4 && place(t, meets(t, f)); if (!s) { giveUp(t); return; } g.x = s.x; g.y = s.y; }       // nobody gets to that spot
      if (missing(g) && S.tick - g.since > DAY * 8 && (S.tick - g.since) % (DAY * 4) < DAY) { n = !g.stage && !Object.keys(g.have).length && material(t, f, 0); if (n && n !== g.mat) { g.mat = n; g.need = Object.assign({}, MAT[n].need); } else if (S.tick - g.since > DAY * 24) giveUp(t); }
      return;
    }
    if (t.figured !== undefined && G.since(t.figured) < 0.24) return;             // one after the other
    list = (S.faiths || []).map(function (f) { return [f, believers(f, t)]; }).filter(function (q) { return q[1].length >= 3; }).sort(function (a, b) { return b[1].length - a[1].length; });
    for (i = 0; i < list.length; i++) {
      f = list[i][0]; p = list[i][1];
      o = S.idols.filter(function (q) { return q.faith === f.id && q.home === t.id && !q.forgot && (q.state !== 'taken' || G.since(q.taken) < 9); })[0];
      if (!o) { if (G.rare(0.42) && begin(t, f, p, null)) return; continue; }
      n = NEXT[o.stage + 1]; if (!n || o.state !== 'stands' || !build(o) || p.length < n.many || G.since(o.made) < n.years || !G.rare(0.13) || !n.can(t)) continue;
      if (begin(t, f, p, o)) return;
    }
  }
  function finish(t, g) {
    var S = G.S, f = faith(g.faith), p = person(g.by) || g.hands.map(person).filter(Boolean)[0], o = g.idol ? idol(g.idol) : null, b = build(o), s = b, m = MAT[g.mat], th = f && themeOf(f), list = f ? believers(f, t) : [], first, met, w, name, was, k;
    if (!f || !p || (g.idol && (!b || o.state !== 'stands'))) { giveUp(t); return; }
    if (!o) { s = G.freeSpot(1, 1, { on: 'land', near: { x: g.x, y: g.y }, exact: true, id: 'idol' }) || place(t, meets(t, f)); if (!s) { giveUp(t); return; } }
    first = G.person(f.founder); if (!first || first.died === undefined) g.who = null;
    met = g.who && G.age(p) - G.since(first.died) > 7 && !(p.from === 'traveler' && p.arrived > first.died) ? 'knew' : 'late';              // did whoever made it ever see them?
    w = about({ p: p.name, faith: f.name, t: low(t.name), mat: m.of, f: first ? first.name : f.founderName, n: count(list.length) }, '', p); about(w, 'f', first); w.sign = SHAPE[th].sign; w.how = HOW[g.stage ? g.who : 'small'];
    name = o && o.who === g.who ? o.name : fresh(g.who ? SHAPE[th].who : SHAPE[th].names, w);
    w.words = fill(g.who ? untold('words ' + met, WHO[met]) : untold('words ' + th, SHAPE[th][g.stage ? 'words' : 'small']), w);
    if (o) {
      was = { t: o.made, by: o.by, byName: o.byName, stage: o.stage, who: o.who, name: o.name, mat: o.mat }; (o.was = o.was || []).push(was);
      w.x = o.name; w.y = name; w.old = (MAT[o.mat] || MAT.log).old; w.was = o.byName; k = /Little /.test(o.name) ? 'little' : 'greater'; k = one('log ' + k, LOG[k]);
      tell(o, 'greater', w, [0, 1, undefined, 2][LOG.greater.indexOf(k)]); k = fill(k, w);                    // what became of the old one is the same in both
      if (name !== o.name) { k += ' ' + fill(one('log shows', LOG.shows), w); tell(o, 'shows', w); }
      Object.assign(o, { name: name, words: w.words, made: S.tick, by: p.id, byName: p.name, stage: g.stage, who: g.who, mat: g.mat }); b.tick = S.tick; b.by = p.id; show(o); G.buildsChanged();
      G.log('idol', k, { who: [p.id], big: true });
    } else {
      o = { id: G.id(), faith: f.id, town: t.id, home: t.id, build: null, name: name, words: w.words, made: S.tick, by: p.id, byName: p.name, stage: 0, who: g.who, look: { theme: th, stage: 0, who: g.who, gifts: 0 }, gifts: 0, state: 'stands', story: [], mat: g.mat, at: { x: s.x, y: s.y }, visits: 0 };
      S.idols.push(o); stand(o, t, s, 0); w.x = name; tell(o, 'made', w); chronicle(apart(f) ? 'hidden' : 'made', w, [p.id], true);
    }
    t.figure = null; t.figured = S.tick; think(p, o, 'done');
    list.forEach(function (q) { cheer(q, q === p ? 26 : 10); deepen(q, 2); if (q.bother.wonder) q.bother.wonder *= 0.7; g.hands.forEach(function (id) { if (id !== q.id && g.hands.indexOf(q.id) >= 0) G.bond(q, person(id), 2); }); });
    p.say = { icon: f.symbol, until: G.soon(80), kind: 'think' }; G.fx('new', s.x + 0.5, s.y + 0.6); G.fx('star', s.x + 0.5, s.y - 0.6);
    G.emit('idol', { idol: o, what: was ? 'greater' : 'made', town: t, by: p });
  }

  /* ================================================================ what somebody does about it: js/40-mind.js asks G.idolAct(p) whenever they decide what to do next
     The answer is an act, and act.u says how much they want to. Never instead of eating or sleeping. */
  function pile() { var b = G.built('stock')[0], c = G.S.map.camp; return b ? ['go', b.x, b.y, b.w, b.h, 1] : ['go', c.x, c.y, 1, 1, 1]; }
  function act(type, label, steps, more) { return Object.assign({ type: type, label: label, steps: steps, i: 0, n: 0, busy: true }, more); }
  /* One of the free tiles in front of it, or any side if there is none. */
  function front(b, p) { var l = [], x, y; for (y = 1; y < 3; y++) for (x = -1; x < 2; x++) if (G.canStand(b.x + x, b.y + y)) l.push([b.x + x, b.y + y]); return l.length ? ['go'].concat(l[(p.id * 7 + Math.floor(G.S.tick / 60)) % l.length], [1, 1, 0]) : ['go', b.x, b.y, 1, 1, 1]; }
  G.idolAct = function (p) {
    var S = G.S, t = G.hereTown(), now = G.date().t, a = G.age(p), n = p.need;
    if (p.guest || !t || !S.idols) return null;
    if (p.shove) return pushing(p, now);
    if (p.sick || a < 4 || now < 34 || now > C.NIGHT - 24 || n.food < 36 || n.water < 36 || n.rest < 28) return null;
    if (a < 13) return S.idols.length ? climbing(p, t) || wondering(p, t) : null;
    if (!p.faith || a < 14) return null;
    return (t.figure && t.figure.faith === p.faith.id && making(p, t, t.figure, now)) || (S.idols.length ? raising(p, now) || standing(p) : null);
  };
  function making(p, t, g, now) {
    var S = G.S, mine = g.by === p.id, miss = wanting(g), here, share = 0, all = 0, k, m = MAT[g.mat], o = idol(g.idol), at = ['go', g.x, g.y, 1, 1, 1], steps;
    if (now > C.DUSK - 26 || p.leaving || (!mine && (!g.stage || skill(p) < 6 || S.tick - (g.last[p.id] === undefined ? -1e9 : g.last[p.id]) < DAY * 0.7))) return null;
    if (G.folk().filter(function (q) { return q !== p && q.act && q.act.figure === g.id; }).length >= (g.stage ? 3 : 1)) return null;
    here = miss && Object.keys(miss).some(function (k) { return has(k, 1); });
    for (k in g.need) { all += g.need[k]; share += g.have[k] || 0; }
    if (!here && share < all && g.done >= Math.floor(g.of * share / all)) return null;                                            // nothing to go on with until somebody brings more
    steps = [['do', 'idol', 'begin', g.id]].concat(here ? [pile(), ['do', 'idol', 'fetch', g.id], at, ['do', 'idol', 'put', g.id]] : [at], [['craft', 66 + g.stage * 8, m.tool ? G.toolFor(m.tool).id || G.toolFor('cut').id || 'stone' : null], ['do', 'idol', 'work', g.id]]);
    return act('figure', o ? 'Working on ' + o.name : mine ? m.does + ' something, and not saying what' : 'Helping with a figure', steps, { figure: g.id, skill: 'craft', u: mine ? 75 : 59 });
  }
  /* What weighs on somebody, or what is ahead of them: {k: why, n: how likely it is today that they go there with it}. */
  var HEAVY = ['love', 'wonder', 'health', 'safe', 'rest', 'joy'];
  function reason(p) {
    var S = G.S, deep = 0.45 + p.faith.depth / 115, m = p.preg || (p.mate && (person(p.mate) || {}).preg), top = 0;
    if (p.grief && p.grief > S.tick) return { k: 'death', n: 0.55 * deep };
    if (m && m.due - G.cal() < DAY * 70) return { k: 'birth', n: 0.75 * deep };
    if (p.kids.some(function (id) { var q = person(id); return q && q.town === p.town && S.tick - q.born < DAY * 5 && G.age(q) < 0.6; })) return { k: 'baby', n: 0.4 * deep };
    if (G.date().season === 2 && G.today().newSeason) return { k: 'harvest', n: 0.5 * deep };
    HEAVY.forEach(function (k) { top = Math.max(top, p.bother[k] || 0); });
    if (top > 44) return { k: 'weight', n: (0.07 + (top - 44) / 280) * deep };
    return p.faith.depth > 42 ? { k: 'passing', n: p.faith.depth / 1100 } : null;
  }
  /* Something small and real: whatever of the right kind the stores can spare. */
  function gift(o) { var l = SHAPE[o.look.theme] ? SHAPE[o.look.theme].likes : SHAPE.tree.likes, i, all = l.concat(Object.keys(GIFT)); for (i = 0; i < all.length; i++) if (has(all[i], i < l.length ? 2 : 6)) return all[i]; return null; }
  function standing(p) {
    var S = G.S, o = G._.idolOf(p.faith.id, p.town), b = build(o), day = G.date().days, why, id;
    if (!b || o.forgot || o.state === 'toppled' || (p.stood !== undefined && S.tick - p.stood < DAY * 2) || !(why = reason(p)) || G.hash(p.id, day, 191) > why.n) return null;
    id = G.hash(p.id, day, 193) < (why.k === 'passing' ? 0.2 : 0.46) ? gift(o) : null; return visit(p, o, b, why.k, id, why.k === 'death' || why.k === 'birth' ? 67 : 61);
  }
  function visit(p, o, b, why, id, u) {
    var steps = [['do', 'idol', 'begin', o.id]]; if (id) steps.push(pile(), ['do', 'idol', 'take', id]);
    steps.push(front(b, p), ['do', 'idol', 'face', o.id], ['pose', why === 'death' || why === 'weight' ? 'sit' : 'stand', why === 'journey' ? 26 : 46], ['do', 'idol', 'stood', o.id, why, id]);
    return act('worship', id ? 'Bringing ' + GIFT[id] + ' to ' + o.name : why === 'journey' ? 'Stopping at ' + o.name + ' before the journey' : 'Going to ' + o.name, steps, { idol: o.id, u: u });
  }
  /* Before a long way: js/48-voyage.js asks when somebody is about to leave. */
  G.idolStop = function (p, trip) {
    var S = G.S, o = p.faith && !p.guest && G.age(p) >= 14 ? G._.idolOf(p.faith.id, p.town) : null, b = build(o);
    if (!b || o.forgot || o.state === 'toppled' || trip.st !== 'gather' || G.date().t > C.NIGHT || (trip.word && /^(meet|warn|scout)$/.test(trip.word.k)) || p.need.food < 36 || p.need.water < 36 || p.need.rest < 28 || S.tick - trip.since > 140 || (p.stood !== undefined && S.tick - p.stood < DAY * 0.6) || G.dist(p.x, p.y, b.x, b.y) > 22 || G.hash(p.id, trip.id, 7) > 0.3 + p.faith.depth / 170) return null;
    return visit(p, o, b, 'journey', null, 99);
  };
  function raising(p, now) {
    var S = G.S, o = G._.idolOf(p.faith.id, p.town), b = build(o), up = o && o.up, day = G.date().days, n; if (!b || !up || o.state !== 'toppled' || now > C.DUSK || p.leaving || S.tick < up.from || up.day[p.id] === day) return null;
    n = (up.on === day ? up.n : 0) + G.folk().filter(function (q) { return q !== p && q.act && q.act.idol === o.id; }).length; if (n >= Math.ceil(up.of / 3)) return null;       // a little every day
    return act('worship', 'Raising ' + o.name + ' again', [['do', 'idol', 'begin', o.id], ['go', b.x, b.y, 1, 1, 1], ['do', 'idol', 'face', o.id], ['craft', 54, G.S.known.lever ? 'lever' : 'cord'], ['do', 'idol', 'raise', o.id]], { idol: o.id, skill: 'build', u: 68 });
  }
  /* An old figure that belongs to nobody belongs to the children. */
  function climbing(p, t) {
    var o = G.S.idols.filter(function (q) { return q.town === t.id && q.forgot; })[0], b = build(o); if (!b || G.hash(p.id, G.date().days, 195) > 0.14) return null;
    return act('play', (o.stage ? 'Climbing on ' : 'Playing with ') + o.name, [['go', b.x, b.y, 1, 1, 1], ['pose', 'dance', 34], ['do', 'enjoyed', 24]], { busy: false, u: 45 });
  }
  /* A child stands in front of it, looks up, and then goes and asks somebody. */
  function wondering(p, t) {
    var S = G.S, l = S.idols.filter(function (q) { return q.town === t.id && !q.forgot && q.state === 'stands' && build(q); }), o = l.length ? l[Math.floor(G.hash(p.id, G.date().days, 198) * l.length)] : null, b = build(o), q;
    if (!b || (p.stood !== undefined && S.tick - p.stood < DAY * 3) || G.hash(p.id, G.date().days, 197) > 0.2) return null;
    q = G.folk().filter(function (r) { return G.age(r) >= 16 && r.act && !r.act.busy && !r.in && r.pose !== 'sleep' && !r.sick && !(r.carry && r.carry.parts) && r.act.type !== 'talk' && G.dist(r.x, r.y, b.x, b.y) < 14; })
      .map(function (r) { return [(r.id === p.mom || r.id === p.dad ? 30 : 0) + (r.faith && r.faith.id === o.faith ? 14 : 0) + (p.bond[r.id] || 0) * 0.2 - G.dist(r.x, r.y, b.x, b.y), r]; }).sort(function (x, y) { return y[0] - x[0]; })[0]; if (!q) return null; q = q[1];
    return act('talk', 'Looking up at ' + o.name, [['do', 'idol', 'begin', o.id], front(b, p), ['do', 'idol', 'face', o.id], ['pose', 'stand', 18], ['meet', q.id], ['do', 'greet', q.id], ['speak', q.id], ['do', 'talked', q.id]], { busy: false, with: q.id, asks: o.id, u: 52 });
  }
  function pushing(p, now) {
    var S = G.S, o = idol(p.shove.id), b = build(o); if (S.tick > p.shove.until || !b || o.state !== 'stands' || S.noWar || b.town !== p.town || p.sick) { p.shove = undefined; return null; }
    if (now < C.NIGHT - 6 || now > C.NIGHT + 64) return null;
    return act('push', 'Out in the dark, alone', [['go', b.x, b.y, 1, 1, 1], ['do', 'idol', 'face', o.id], ['pose', 'stand', 18], ['pose', 'work', 12], ['do', 'idol', 'shove', o.id]], { u: 140 });
  }

  /* ---- what happens at the end of a step. js/40-mind.js calls G.idolDo for every ['do', 'idol', what, id, ...]: 1 when done, -1 to give up. ---- */
  var DO = {
    /* Counted before anything can go wrong on the way, so that nobody tries the same thing all day long. */
    begin: function (p, a, s) {
      var g = G.hereTown().figure, o = idol(s[3]);
      if (g && g.id === s[3]) { g.tries = (g.tries || 0) + 1; g.last[p.id] = G.S.tick; } else if (o && o.state === 'toppled' && o.up) { o.up.tries = (o.up.tries || 0) + 1; o.up.day[p.id] = G.date().days; } else p.stood = G.S.tick - Math.round(DAY * 1.2);
      return 1;
    },
    fetch: function (p, a, s) {
      var g = G.hereTown().figure, miss = g && g.id === s[3] && wanting(g), k, n, parts = {}; if (!miss) return -1;
      for (k in miss) { n = Math.floor(Math.min(miss[k], G.S.stock[k] || 0, Math.max(2, G.carryCap(p)))); if (n < 1) continue; G.addStock(k, -n); parts[k] = n; p.carry = { id: k, n: n, parts: parts }; return 1; }
      return -1;
    },
    put: function (p, a, s) { var g = G.hereTown().figure, k, n; if (!g || g.id !== s[3] || !p.carry || !p.carry.parts) return -1; for (k in p.carry.parts) { n = Math.max(0, Math.min(p.carry.parts[k], (g.need[k] || 0) - (g.have[k] || 0))); g.have[k] = (g.have[k] || 0) + n; if (p.carry.parts[k] > n) G.addStock(k, p.carry.parts[k] - n); } p.carry = null; g.tries = 0; return 1; },
    work: function (p, a, s) {
      var t = G.hereTown(), g = t.figure, f = 0.012 * Math.max(0.06, G.share()); if (!g || g.id !== s[3]) return -1;
      g.done++; g.tries = 0; if (g.hands.indexOf(p.id) < 0) g.hands.push(p.id); ['art', 'craft'].forEach(function (k) { p.skill[k] = Math.min(100, (p.skill[k] || 0) + (100 - (p.skill[k] || 0)) * f * 2); }); cheer(p, 5);
      if (!missing(g) && g.done >= g.of) finish(t, g); return 1;
    },
    take: function (p, a, s) { var parts = {}; if (!has(s[3], 1)) return 1; G.addStock(s[3], -1); parts[s[3]] = 1; p.carry = { id: s[3], n: 1, parts: parts }; return 1; },
    face: function (p, a, s) { var b = build(idol(s[3])), dx, dy; if (!b) return -1; dx = G.dx(p.x, b.x + 0.5); dy = b.y + 0.5 - p.y; p.dir = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 2 : 3) : (dy < 0 ? 1 : 0); return 1; },
    stood: function (p, a, s) {
      var S = G.S, o = idol(s[3]), why = s[4], id = s[5], e = ease(), top = null, given = false; if (!build(o)) return -1;
      if (id && p.carry && p.carry.id === id) { p.carry = null; o.gifts = Math.min(9, o.gifts + 1); show(o); given = true; G.fx('leaf', p.x, p.y - 0.2); }
      p.stood = S.tick; o.visits = (o.visits || 0) + 1;
      HEAVY.forEach(function (k) { if ((p.bother[k] || 0) > (top ? p.bother[top] : 12)) top = k; });
      if (G.chance(0.03 + (p.doubt || 0) / 560)) { doubt(p, 3 * e); think(p, o, 'nothing'); return 1; }                        // now and then there is nothing there at all
      if (top) p.bother[top] *= 0.74; if (p.grief && p.grief > S.tick) p.grief -= DAY * 0.3;
      cheer(p, given ? 9 : 6); p.need.company = Math.min(100, p.need.company + 5); deepen(p, 0.8 * e); doubt(p, -1.1 * e); if (G.sway) G.sway(p, 'sky', 0.6 * e);
      G.fx('star', p.x, p.y - 1); if (G.chance(why === 'passing' ? 0.12 : 0.26)) think(p, o, given && G.chance(0.5) ? 'gift' : THINK[why] ? why : 'passing', { gift: GIFT[id] || 'something small' });
      return 1;
    },
    raise: function (p, a, s) {
      var o = idol(s[3]), up = o && o.up, day = G.date().days; if (!build(o) || !up || o.state !== 'toppled') return -1;
      if (up.on !== day) { up.on = day; up.n = 0; } up.n++; up.done++; up.tries = 0;
      up.who.forEach(function (id) { var q = person(id); if (q && q !== p) G.bond(p, q, 3.2); }); if (up.who.indexOf(p.id) < 0) up.who.push(p.id);
      cheer(p, 6); p.need.company = Math.min(100, p.need.company + 14); if (G.chance(0.3)) think(p, o, 'raise'); if (up.done >= up.of) raised(o); return 1;
    },
    shove: function (p, a, s) { p.shove = undefined; G._.toppleIdol(s[3], p); return 1; }
  };
  G.idolDo = function (p, a, s) { var f = DO[s[2]]; return f ? f(p, a, s) : 1; };

  /* ================================================================ children ask about it, and grown people talk about it when they stand near it. js/45-talk.js asks. */
  G.idolTalk = function (p, q) {
    var l = G.S.idols, a = G.age(p), kid = a < 13, i, o, b, best = null, bd = kid ? 17 : 10, d; if (!l || !l.length || a < 4 || G.age(q) < 4) return null;
    for (i = 0; i < l.length; i++) { o = l[i]; b = o.town === p.town && build(o); if (!b) continue; d = G.dist(p.x, p.y, b.x + 0.5, b.y + 0.5); if (d < bd) { bd = d; best = o; } }
    o = best; if (!o || (!kid && (o.forgot || !((p.faith && p.faith.id === o.faith) || (q.faith && q.faith.id === o.faith)) || !G.chance(0.5)))) return null;
    return { topic: 'idol', w: !kid ? 5.5 : p.act && p.act.asks ? 30 : 9, slots: { idol: o.name }, after: function () {
      var own = q.faith && q.faith.id === o.faith, e = ease(); if (G.wonder) G.wonder(kid ? p : own ? p : q, 'idol', 4); if (p.faith && p.faith.id === o.faith) deepen(p, 0.5 * e); if (own) deepen(q, 0.5 * e); G.bond(p, q, 1.5); cheer(q, kid ? 4 : 2);
    } };
  };

  /* ================================================================ pushed over, and raised again */
  /* Who might do that? Somebody who follows another faith and cannot bear the sight of it, or somebody who has asked for one thing and did not get it. */
  function plot(o, f, t) {
    var S = G.S, feud = (G.feudOf && G.feudOf(t, f.id)) || null, calm = G.law && G.law('belief', t) ? 0.2 : 1; if (S.noWar || G.since(o.fell === undefined ? o.made : o.fell) < 2) return;
    G.folk().some(function (p) {
      var a = G.age(p), n = 0; if (a < 16 || a > 74 || p.sick || p.guest || p.leaving || p.shove || p.id === o.by) return false;
      if (p.faith && p.faith.id !== f.id && p.faith.depth > 42 && p.trait.kind < 0.62) n = 0.0007 * (feud ? 9 : 1) * calm * (0.5 + p.trait.hardy) * (G.idealsOf && G.idealsOf(p).peace > 20 ? 0.4 : 1);
      else if ((p.left === f.id && !p.faith) || (p.faith && p.faith.id === f.id && (p.doubt || 0) > 58)) n = p.grief && p.grief > S.tick ? 0.03 : (p.bother.love || 0) > 60 ? 0.004 : 0;
      if (!n || !G.rare(n)) return false; p.shove = { id: o.id, until: S.tick + Math.round(DAY * 1.4) }; return true;
    });
  }
  G._.toppleIdol = function (id, by) {
    var S = G.S, o = id && id.story ? id : idol(id), b = build(o), p = by && by.name ? by : person(by), t, f, g, key, w, list, q; if (!b || o.state !== 'stands' || o.forgot) return false;
    t = G.town(o.town); f = faith(o.faith); g = p && p.faith && p.faith.id !== o.faith ? faith(p.faith.id) : null; key = !p ? 'wind' : g ? 'rival' : 'sore';
    o.state = 'toppled'; o.fell = S.tick; o.pushed = p ? p.id : null; b.state = 2; lie(o, f, t);
    w = about({ x: o.name, t: low(t.name), p: p ? p.name : '', g: g ? g.name : '' }, '', p); tell(o, key, w); chronicle(key, w, [p && p.id], !!p);
    inTown(t, function () { G.fx('puff', b.x + 0.5, b.y + 0.6); G.fx('chip', b.x + 0.5, b.y + 0.4, 'log'); }); list = f ? believers(f, t) : [];
    list.forEach(function (q) { if (q === p) return; cheer(q, -9); G.bother(q, 'wonder', 7); }); q = G.pick(list.filter(function (r) { return r !== p; })); if (q) think(q, o, 'lying');
    if (p) {
      think(p, o, 'pushed'); cheer(p, -8);
      if (!g) list.slice(0, 5).forEach(function (r) { if (r !== p) G.bond(p, r, 2); });       // the others sit with somebody who hurts. What it does between two faiths is up to js/49-feuds.js, which listens
    }
    G.emit('idol', { idol: o, what: 'toppled', town: t, by: p }); return true;
  };
  /* It lies there. They need a day to get over it, and then some more to get it up. */
  function lie(o, f, t) { var n = f ? believers(f, t).length : 0; o.up = { from: G.S.tick + Math.round(DAY * 0.7), done: 0, of: Math.min(5 + o.stage * 2, 3 + n * 2), who: [], day: {}, on: -1, n: 0 }; }
  function raised(o) {
    var S = G.S, b = build(o), t = G.town(o.town), f = faith(o.faith), who = o.up.who, p = person(o.pushed), w, text, key = who.length > 1 ? 'raised' : 'alone', sorry = p && who.length > 1 && who.indexOf(p.id) < 0 && p.town === o.town && !p.at && !(p.faith && p.faith.id !== o.faith && p.trait.kind < 0.35) && G.chance(0.3 + p.trait.kind * 0.4);
    o.state = 'stands'; b.state = 0; o.at = { x: b.x, y: b.y }; delete o.up; delete o.pushed;
    w = { x: o.name, t: low(t.name), names: names(who), n: count(who.length), p: (G.person(who[0]) || {}).name || 'Somebody' }; tell(o, 'raised', w); text = fill(one('log ' + key, LOG[key]), w);
    if (sorry) { text += ' ' + fill(one('log sorry', LOG.sorry), { p: p.name }); who.forEach(function (id) { var q = person(id); if (q) G.bond(p, q, 7); }); cheer(p, 14); }
    G.log('idol', text, { who: who.slice(0, 4), big: false });
    if (f) believers(f, t).forEach(function (q) { cheer(q, 12); deepen(q, who.indexOf(q.id) >= 0 ? 4 : 2); }); inTown(t, function () { G.fx('star', b.x + 0.5, b.y - 0.6); });
    G.emit('idol', { idol: o, what: 'raised', town: t });
  }

  /* ================================================================ carried off, and brought back */
  /* A war band takes one home. js/49-war.js calls this when it plunders; anybody else may, too. Its name, or null if there is nothing to take. */
  G.takeIdol = function (from, to) {
    var S = G.S, list, o, trip, w, f, own; if (!from || !to || from === to || !S.idols) return null;
    function theirs(q) { return S.people.filter(function (p) { return p.town === to.id && p.faith && p.faith.id === q.faith; }).length; }
    own = S.idols.filter(function (q) { return q.state === 'taken' && q.town === from.id && q.home === to.id && !q.trip; })[0];                  // what was theirs to begin with comes first
    list = S.idols.filter(function (q) { return q.town === from.id && q.home === from.id && q.state !== 'taken' && !q.forgot && build(q); }).sort(function (a, b) { return theirs(a) - theirs(b) || b.stage - a.stage; });
    o = own || list[0]; if (!o) return null; f = faith(o.faith);
    trip = (S.trips || []).filter(function (q) { return q.why === 'war' && q.home === to.id && q.to === from.id && q.st === 'stay'; })[0];
    lift(o); w = { x: o.name, a: low(from.name), b: low(to.name) }; delete o.up; delete o.pushed; o.town = to.id;
    if (own) { o.trip = trip ? trip.id : 0; if (!trip) arrive(o); return o.name; }
    o.state = 'taken'; o.taken = S.tick; o.gifts = 0; show(o); if (trip) o.trip = trip.id;
    if (f) believers(f, from).forEach(function (q, i) { cheer(q, -12); G.bother(q, 'wonder', 8); if (i < 3) think(q, o, 'bare'); });
    tell(o, 'taken', w); chronicle('taken', w, trip ? trip.crew.slice(0, 3) : [], true); if (!trip) arrive(o);
    G.emit('idol', { idol: o, what: 'taken', town: from, to: to }); return o.name;
  };
  /* The ones who carried it are home. It gets a place where everybody sees it, or its own place back. */
  function arrive(o) {
    var t = G.town(o.town), f = faith(o.faith), s, p; delete o.trip; if (o.home === o.town) { home(o, 'won', G.town(o.from)); return; }
    s = inTown(t, function () { return place(t, { x: t.camp.x + 0.5, y: t.camp.y + 1.5 }); }); if (!s) return; inTown(t, function () { stand(o, t, s, 0); });
    tell(o, 'arrived', { b: low(t.name) }); o.from = t.id; p = G.pick(G.S.people.filter(function (q) { return q.town === t.id && !q.at && G.age(q) >= 14; })); if (p && f) think(p, o, 'foreign', { b: low(t.name) });
  }
  function home(o, how, from) {
    var S = G.S, t = G.town(o.home), f = faith(o.faith), w = { x: o.name, a: low(t.name), b: from ? low(from.name) : 'the others' }, s;
    lift(o); delete o.trip; delete o.taken; delete o.from; delete o.sore; o.town = t.id; s = inTown(t, function () { return again(o, t, f); }); o.state = s ? 'stands' : 'toppled'; if (s) { inTown(t, function () { stand(o, t, s, 0); }); o.at = { x: s.x, y: s.y }; }
    tell(o, how === 'won' ? 'won' : 'back', w); chronicle(how, w, [], true); if (f) believers(f, t).forEach(function (q) { cheer(q, 16); deepen(q, 3); });
    G.emit('idol', { idol: o, what: 'back', town: t, from: from }); return o.name;
  }
  /* Whatever one town has carried off from the other goes home. Its name, or null. */
  G.giveBackIdol = function (from, to, how) {
    var out = null; if (!from || !to) return null;
    (G.S.idols || []).slice().forEach(function (o) { if (o.state === 'taken' && ((o.town === from.id && o.home === to.id) || (o.town === to.id && o.home === from.id))) out = home(o, how || 'back', G.town(o.town)); }); return out;
  };
  G.on('peace', function (e) { if (e && e.tie && e.was === 'idol') G.giveBackIdol(G.town(e.tie.a), G.town(e.tie.b)); });
  G.on('war', function (e) {
    var S = G.S; if (!S || !S.idols || !e) return;
    if (e.what === 'home' && e.trip) S.idols.slice().forEach(function (o) { if (o.trip === e.trip.id) arrive(o); });
    if (e.what !== 'peace' || !e.tie) return;
    /* A war is over. What was carried off comes back, unless it stands in the town that has won. That one keeps it, and the others do not forget. */
    S.idols.slice().forEach(function (o) {
      if (o.state !== 'taken' || !((o.town === e.tie.a && o.home === e.tie.b) || (o.town === e.tie.b && o.home === e.tie.a))) return;
      if (e.won && e.won.id === o.town) { o.sore = G.inYears(1.5 + G.rnd() * 2); return; } home(o, e.how === 'quiet' || e.how === 'hush' ? 'quiet' : 'back', G.town(o.town));
    });
  });
  /* While it stands somewhere else. The town it came from wants it back, and says so as soon as there is nothing else between the two. */
  function away(o, f) {
    var S = G.S, t = G.town(o.town), h = G.town(o.home), n = f ? S.people.filter(function (p) { return p.town === h.id && p.faith && p.faith.id === f.id; }).length : 0, tie;
    if (o.trip !== undefined) { if (!S.trips.some(function (q) { return q.id === o.trip; })) arrive(o); return; }
    if (!build(o)) { arrive(o); return; }
    if (n) delete o.alone; else if (o.alone === undefined) o.alone = S.tick;
    if (!n && G.since(o.alone) > 3) { tell(o, 'stays', { a: low(h.name), b: low(t.name) }); o.home = o.town; o.state = 'stands'; o.at = null; delete o.taken; delete o.from; return; }
    if (n && G.chance(0.04)) think(G.pick(believers(f, h)), o, 'bare');
    tie = n && G.tie && G.politics && G.politics.quarrel ? G.tie(h, t) : null; if (!tie || tie.row || tie.war || G.since(o.taken) < 0.25 || G.cal() < (o.sore || 0) || !G.rare(0.24)) return;
    G.politics.quarrel(tie, 'idol', { a: low(h.name), b: low(t.name), x: o.name }, 0.6);
  }
  /* Whoever moves away for good may take a small one along. */
  G.on('town', function (e) {
    var S = G.S, t = e && e.town, h = t && t.from && G.byId(S.towns, t.from), back = G.hereTown(); if (!h || !S.idols) return; G.enterTown(t);
    (S.faiths || []).some(function (f) {
      var o = G._.idolOf(f.id, h.id), l = believers(f, t), p = l.sort(function (a, b) { return skill(b) + b.faith.depth - skill(a) - a.faith.depth; })[0], th = themeOf(f), mat = SHAPE[th].from.concat(['stick', 'clay', 'bone', 'stone']).filter(function (k) { return has(Object.keys(MAT[k].need)[0], 1); })[0], n, w, s, name, q = G.person(f.founder);
      if (!o || o.state !== 'stands' || o.forgot || l.length < 2 || !mat || !G.chance(0.66)) return false; s = place(t, { x: t.camp.x + 0.5, y: t.camp.y + 1.5 }); if (!s) return false;
      G.addStock(Object.keys(MAT[mat].need)[0], -1); name = /^(the )?Little /.test(o.name) ? o.name.replace(/Little /, 'Very Little ') : o.name.replace(/^(the )?/, '$1Little '); if (used(name)) name = fresh(SHAPE[th].names, {});
      w = about({ p: p.name, faith: f.name, x: name, t: low(t.name), a: low(h.name), mat: MAT[mat].one, f: q ? q.name : f.founderName, sign: SHAPE[th].sign, how: HOW.small }, '', p); about(w, 'f', q);
      w.words = fill(o.who ? untold('words late', WHO.late) : untold('words ' + th, SHAPE[th].small), w);
      n = { id: G.id(), faith: f.id, town: t.id, home: t.id, build: null, name: name, words: w.words, made: S.tick, by: p.id, byName: p.name, stage: 0, who: o.who, look: { theme: th, stage: 0, who: o.who, gifts: 0 }, gifts: 0, state: 'stands', story: [], mat: mat, at: { x: s.x, y: s.y }, visits: 0, copy: o.id };
      S.idols.push(n); stand(n, t, s, 0); q = one('log copy', LOG.copy); tell(n, 'copy', w, [G.int(0, 1), G.int(1, 2), undefined][LOG.copy.indexOf(q)]); G.log('idol', fill(q, w), { who: [p.id], big: true });       // unpacked there, or made there: both say the same
      G.emit('idol', { idol: n, what: 'made', town: t, by: p }); return true;
    });
    G.enterTown(back);
  });

  /* ================================================================ forgotten */
  function forget(o, t) {
    var k = o.stage ? 'forgotten' : 'dropped', w = { x: o.name, t: low(t.name), y: fresh(o.stage ? OLD.names : OLD.few, {}) }; o.proper = { name: o.name, words: o.words }; o.forgot = G.S.tick; o.gifts = 0; show(o); delete o.up;
    o.name = w.y; o.words = o.stage ? one('old words', OLD.words) : one('old little', OLD.little); tell(o, k, w); chronicle(k, w, [], false);
  }
  /* Somebody comes who knows it after all. */
  function known(o, f, t, list) {
    var p = list.sort(function (a, b) { return b.faith.depth - a.faith.depth; })[0], w = { y: o.name, x: o.proper.name, t: low(t.name), p: p.name, faith: f.name }; o.name = o.proper.name; o.words = o.proper.words; delete o.proper; delete o.forgot; delete o.alone;
    tell(o, 'known', w); chronicle('known', w, [p.id], false); if (o.state === 'toppled') lie(o, f, t);
  }
  function clear(o, t) {
    var p = G.pick(G.folk().filter(function (q) { return G.age(q) >= 18; })), k = Object.keys((MAT[o.mat] || MAT.stone).need)[0]; lift(o); G.S.idols.splice(G.S.idols.indexOf(o), 1); if (k !== 'clay') G.addStock(k, 1);                 // what is still good goes back to the stores
    chronicle('cleared', { x: o.name, t: low(t.name), p: p ? p.name : 'Somebody' }, [p && p.id], false);
  }
  /* Nowhere left to build: an old figure that nobody knows anymore goes before anybody's house does. js/50-sim.js asks. */
  G.clearIdol = function (t) { var o = (G.S.idols || []).filter(function (q) { return q.town === t.id && q.forgot && build(q); })[0]; if (!o) return false; inTown(t, function () { clear(o, t); }); return true; };

  /* ================================================================ once a day, at dawn, before the gatherings are planned */
  /* Every figure has its building and every building its figure, whatever has happened in between. */
  function tidy() {
    var S = G.S, owner = {}; S.idols.forEach(function (o) { if (o.build) owner[o.build] = o.id; });
    S.builds.filter(function (b) { return b.k === 'idol' && owner[b.id] !== b.idol; }).forEach(function (b) { G.takeDown(b.id); });
    S.idols.slice().forEach(function (o) {
      var b = build(o), t = G.byId(S.towns, o.town), h = G.byId(S.towns, o.home);
      if (o.build && !b) { o.build = null; if (o.state === 'stands') { o.state = 'toppled'; o.moved = S.tick; } }
      if (b && t && b.town !== t.id) b.town = t.id;
      if (t && h) return;                                                       // a town can be gone: then it belongs where it is, or goes home, or nobody is left for it
      if (t) { o.home = t.id; if (o.state === 'taken') { o.state = 'stands'; delete o.taken; delete o.from; } } else if (h) { lift(o); o.town = h.id; o.state = 'toppled'; delete o.taken; delete o.trip; delete o.from; } else { lift(o); S.idols.splice(S.idols.indexOf(o), 1); }
    });
  }
  function morning(o) {
    var S = G.S, t = G.town(o.town), f = faith(o.faith), list = f ? believers(f, t) : [], b = build(o), s, r;
    if (o.gifts && G.chance(0.36)) { o.gifts--; show(o); }                        // birds, children, and the weather
    if (o.state === 'taken') { away(o, f); return; }
    r = f && (S.rites || []).filter(function (q) { return q.faith === f.id && q.town === t.id && q.who.length > 2; })[0];                             // last night
    if (r && b && !o.forgot) { if (!o.met) { o.met = S.tick; tell(o, 'met', { n: count(r.who.length), rite: low(r.name) }); } if (G.chance(0.3) && (s = gift(o))) { G.addStock(s, -1); o.gifts = Math.min(9, o.gifts + 1); show(o); } }
    if (!b) {                                                                   // it had to make way. Whoever still cares lays it down somewhere else
      if (!list.length) { if (o.forgot || !f || o.moved === undefined || G.since(o.moved) > 1) { S.idols.splice(S.idols.indexOf(o), 1); } return; }
      s = place(t, o.at || meets(t, f)); if (!s) return; stand(o, t, s, 2); o.state = 'toppled'; o.at = { x: s.x, y: s.y }; lie(o, f, t); delete o.moved; s = { x: o.name, t: low(t.name) }; tell(o, 'moved', s); chronicle('moved', s, [], false); return;
    }
    if (o.forgot) { if (list.length > 1) known(o, f, t, list); else if (G.since(o.forgot) > 24 && G.rare(0.012)) clear(o, t); return; }
    if (list.length) delete o.alone; else if (o.alone === undefined) o.alone = S.tick; else if (G.since(o.alone) > 2) { forget(o, t); return; }
    if (o.state === 'toppled') {
      if (!o.up) lie(o, f, t); else if (list.length && (o.up.tries || 0) > 10) { s = place(t, meets(t, f)); if (s) { lift(o); stand(o, t, s, 2); o.up.tries = 0; } }            // nobody can get to it there
      if (list.length && G.chance(0.2)) think(G.pick(list), o, 'lying'); return;
    }
    if (o.look.theme === 'flame' && has('stick', 6)) G.addStock('stick', -1);       // the fire in the bowl is a real one
    if (!o.stage && G.since(o.made) > 9 && S.sky.kind !== 'clear' && G.rare(0.002)) { G._.toppleIdol(o, null); return; }                       // wood and clay do not stand forever
    if (f) plot(o, f, t);
  }
  G.idolsDaily = function () {
    var S = G.S, back = G.hereTown(); if (!S.idols) S.idols = []; if (S.idols.length) { tidy(); S.idols.slice().forEach(function (o) { G.enterTown(G.town(o.town)); morning(o); }); }
    S.towns.forEach(function (t) { G.enterTown(t); figures(t); }); G.enterTown(back);
  };
  /* A new world, or an old one from before all this: there is a place for them. The figure and its building share one look. */
  G.on('loaded', function () {
    var S = G.S; if (!S) return; ['sides', 'meets', 'grudges', 'feuds', 'frays', 'idols'].forEach(function (k) { if (!Array.isArray(S[k])) S[k] = []; });
    S.idols.forEach(function (o) { var b = G.byId(S.builds, o.build); if (b) b.look = o.look; });
  });

  G._.idols = { LOG: LOG, TALE: TALE, THINK: THINK, SHAPE: SHAPE, WHO: WHO, HOW: HOW, OLD: OLD, MAT: MAT, GIFT: GIFT, slots: slots, fill: fill, begin: begin, believers: believers, reason: reason };       // for tests
})();
