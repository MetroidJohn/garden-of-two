/* Garden of Two — chatter about the town and the others. Plan: design/CHATTER.md.

   What these lines take for granted: {x} is a grown person (funeral, gossip, master, neighbor); {law} already stands in quotation marks here; master is said by anybody who watches one at work,
   thief by anybody but the thief, traveler by whoever is on the way to {town} or comes from there. The lines should be true at any hour, in any season and weather, and say nothing that one could look up and find wrong. */
(function () {
  'use strict';

  /* ---------------------------------------------------------------- in the street, with strangers and guests */
  G.chat('greet', {
    early: ["{x}. Face dirty. Good.", "Nice foot, {x}.", "{x}. Say my name again.", "Soft, {x}. Bird sleep.", "{x} run? Me run too.", "Nut for {x}. Me save.", "{x}. Me bring you frog.", "Snake, {x}. No. Stick.", "{x}. Want half?",
      "Hoo, {x}. Me bored.", "{x}. Me here. In tree.", "{x}. Beetle on head.", "{x}. Look. Tooth out.", "{x}. Good. Not bear.", "{x} back. Count again.", "{x}. See. Round stone."],
    old: ["{x}, your shoe is talking.", "There you are, {x}. Did the roof hold?", "Only {x} coughs like that.", "Come closer, {x}, I have lost my voice.", "{x}, about that song you promised me.", "Is that {x} in there, or only the coat?",
      "Stand still, {x}. That crow likes you.", "I was just talking to your onions, {x}.", "If anybody asks, {x}, I was with you.", "Good day, {x}. Good day, my bucket.", "{x}, you whistle like my grandmother.",
      "Was I loud last night, {x}?", "{x}, say something. I had a bad dream.", "You are standing on my shadow, {x}.", "{x}, come and look at this egg.", "Say nothing about the hat, {x}."],
    late: ["{x}, how is my umbrella?", "Third time today, {x}. I'm flattered.", "Quick, {x}, pretend we're talking.", "{x}, was that your stomach or the door?", "Oh, not {x}. Just somebody's laundry.", "Hi, {x}. I forget what I wanted.",
      "{x}, did you just salute me?", "Don't get up, {x}. Oh. You weren't.", "{x}, what day is it? Don't laugh.", "Not now, {x}. I'm carrying eggs.", "{x}, you've got jam. No, other side.", "{x}, you're tall. Come with me.",
      "I found your glove, {x}. One of them.", "{x}, hide me. It's my landlord.", "You dropped a potato, {x}. Back there."]
  });
  G.chat('busy_street', {
    early: ["Many feet. One path.", "Elbow in ribs. Whose?", "Me lose me. Ah. Here.", "Big one first. Me behind.", "All talk. No one listen."],
    old: ["Elbows in, eyes up, pot over my head.", "Somebody stood on my foot and thanked me.", "Who stops in the middle of a road to whistle?", "Under all these feet there used to be grass.", "I only wanted salt. Now I own half a pig.",
      "…and that is why the pig sleeps inside.", "A pig went by, and then a door with legs.", "Everybody is going that way. What is that way?", "Salt, rope, and an excuse for being late.", "Mind the baskets. Mind the goose. Too late.",
      "If we all breathe out, the cart gets through.", "…so I married the brother instead."],
    late: ["I was carried past my own door just now.", "Somebody just said twins. Who has twins?", "If I stop to tie this shoe, I'm done for.", "…no, the other Tuesday, the one with the fire.", "That's the third person with a ladder today.",
      "Stamps, milk, a reason to see the baker.", "I walk fast so it looks like I know where.", "The man I never talk to is late today.", "Under all that noise, somebody's whistling.", "A man with a mattress has stopped to think."]
  });
  G.chat('stranger', {
    early: ["New feet. Not our feet.", "Me smile. Too many teeth?", "You smell of other fire.", "Who that? Tree? No. Wave.", "Not know you. Want nut?", "Me hide nut. Then me sorry."],
    old: ["Dust to the knees, and that is not our dust.", "My mother was the stranger once. Make room.", "You have eaten, I hope. No? Then sit.", "What do I say first, welcome or who are you?",
      "Look at that seam. It is from very far away.", "Three nights here, and not a word about why.", "I asked where from. It was mostly rivers.", "The children found the stranger before I did.",
      "Whoever it is, the dogs have stopped barking."],
    late: ["I sent a stranger left. It was right.", "Who says hello to a whole square?", "Somebody out there keeps turning a map around.", "New face at the counter. I straightened mine.", "The suitcase is bigger than the person.",
      "They stop and read the signs. We have signs?", "I was the new face once. It took three coats.", "Somebody should offer them a bed. Me, then."]
  });
  G.chat('guest_here', {
    early: ["Not my fire. Warm same.", "They laugh. Me laugh. Why?", "Which ground me sleep on?", "Home that way. Far. Mm.", "Me eat slow. They watch.", "Me not know song. Me clap."],
    old: ["They gave me the best bed. I lie very still.", "Every bowl here is somebody's. Which is mine?", "I have said four times how good it is.", "Their bread is good. It is not our bread.", "At home the door is on the other side.",
      "I reached for a bucket. Three people ran.", "My host has introduced me to every pig.", "Even their crows say it differently.", "Tomorrow I will say that I must be going."],
    late: ["Their stairs creak in a different order.", "I said I love fish. That was five days ago.", "Do they fold the towel, or hang it? Quick.", "I'm whispering, and nobody's even asleep.", "It's a lovely house. I miss my ugly one.",
      "Where are the spoons? Don't ask. Look.", "Two days here, and I've broken one cup.", "They keep saying make yourself at home. How?"]
  });

  /* ---------------------------------------------------------------- who decides, and what was decided */
  G.chat('leader_good', {
    early: ["{x} point. Fish there.", "{x} give me big piece.", "{x} eat last. Me saw.", "{x} loud. Good loud.", "{x} ask all. Even me."],
    old: ["{x} asked me and waited for the answer.", "The ditch broke. {x} was already wet.", "{x} got up at night to help my cow.", "Who took the heavy end again? {x}.", "I told {x} no. I still have my house.",
      "{x} was wrong about frost, and said so.", "{x} eats what we eat. I have looked.", "My hens are not afraid of {x}.", "{x} remembers who was hungry that year."],
    late: ["Saw {x} in line for bread, like me.", "{x} said I don't know. On a stage.", "If {x} isn't lying, this may even work.", "{x} let my mother finish. All of it.", "{x} fixed my street and never said so.",
      "I was against {x}. I'm coming around.", "{x} listens with the whole face.", "{x} wrote back to me, in pencil."]
  });
  G.chat('leader_bad', {
    early: ["{x} point. Nobody go.", "{x} sleep. Who say go?", "Big word, {x}. No fish.", "{x} sit. We carry.", "{x} eat all. We look."],
    old: ["{x} came to count my hens again.", "I clapped for {x}. My poor hands.", "{x} decides things with a full mouth.", "Quiet. {x} has cousins everywhere.", "{x}'s new well is still a speech.", "Who will tell {x} that it is enough?",
      "One sack in ten, and now {x} says two.", "Did {x} ask you? Me neither.", "{x} was kind, before the big chair.", "Winters pass, and so will {x}."],
    late: ["{x} cut the ribbon again. Same bridge.", "I wrote to {x}. A stamp wrote back.", "They clap before {x} even starts now.", "I said roof. {x} said harbor.", "There was a limit. {x} had it moved.",
      "{x} has a chair with lions on it now.", "I'm too tired to be angry at {x}.", "{x}'s speech had eleven endings."]
  });
  G.chat('i_lead', {
    early: ["Me point. They go. Why?", "All wait. For me. Me wait too.", "Which way? Wait. Me ask tree.", "Me say left. Me think right.", "Loud all day. Throat gone.", "Me sneeze. All stand up."],
    old: ["I only yawned, and they all went home.", "Nobody beats me at games anymore. I miss it.", "Both of them are right, and both are waiting.", "Who decides when I quarrel with myself?", "My own aunt brought me a complaint today.",
      "The seat is comfortable. That worries me.", "If one more person says ditch today…", "They look at me, and I look at the sky.", "I said no to somebody with a thin child."],
    late: ["Everybody stood up. I'd only lost my way.", "I signed it. Did I read it? I signed it.", "At home I'm not even asked about supper.", "I said soon. I hear myself say soon a lot.", "They were kind to my ears in the portrait.",
      "What do they say when I leave the room?", "Everyone agrees with me. That can't be right.", "I used to know what a loaf of bread costs."]
  });
  G.chat('new_law', {
    old: ["“{law}.” Has anybody told the goat?", "Did I say yes to “{law}”? I was hungry.", "Nothing in “{law}” about geese. I asked.", "My aunt has broken “{law}” twice today.", "“{law}”? The shouting was much longer.",
      "We did that long before it was “{law}.”", "Does “{law}” count for my brother, too?", "And who was asked? Not my side of the well.", "First “{law},” and what comes after that?"],
    late: ["I was for “{law}” until it was about me.", "Fine, “{law}.” From now, or after lunch?", "Even the clerk had to look up “{law}.”", "“{law}”? There's a form. It's green.", "Page nine of “{law}” is about me, surely.",
      "Who checks? That's all I'm asking. Who checks?", "“{law}.” My neighbor is writing a letter.", "They asked everyone, it says. You, too?", "“{law}” looked better on the poster."]
  });
  G.chat('old_law', {
    old: ["The reason for “{law}” had horns, I hear.", "“{law}.” I never asked why. Should I?", "Father cursed “{law}.” Now I teach it.", "I have only broken “{law}” in the dark.", "The stone says “{law}.” Moss disagrees.",
      "Strangers laugh at “{law}” until winter.", "Without “{law}” we would still shout.", "They say my great-uncle broke that one first."],
    late: ["“{law}.” Somebody had a bad year once.", "A child asked, why “{law}”? I made tea.", "Grandpa framed his fine for “{law}.”", "Is “{law}” still on? I've been so good.", "We all keep “{law}.” We say so, anyway.",
      "You only miss “{law}” when you're abroad.", "Grandma once marched to keep “{law}.”", "I looked up “{law}.” It was longer once."]
  });
  G.chat('no_laws', {
    early: ["Both want fish. Fish slip.", "My spot. Me sat. See mark?", "Who say no? No one. Hm.", "You look mad. Me give back."],
    old: ["We have no laws here. We have my aunt.", "So far we have managed with looks.", "What if one of us simply says no?", "It works as long as people can blush.", "Whose turn is it at the well? You see.",
      "If two want one pear, the tree decides.", "My geese have more rules than we do.", "My fence stands where I say, so far."],
    late: ["No rules here. Just a long list of hints.", "It all runs on trust and one locked shed.", "No one's in charge of the gutter. It shows.", "I stopped at the corner. Nobody told me to.", "Who do you even complain to? I'm asking.",
      "Someday someone will ask to see a permit.", "We all just know. Except those who don't."]
  });
  G.chat('vote', {
    old: ["White bean for yes. Who ate the white beans?", "Both of them came to admire my cabbages.", "Count again. And this time with open hands.", "I have carried this pebble around all day.",
      "My neighbor says yes, I say no. Every time.", "It is a secret. I have only told four people.", "One of them promised shade, the other one sun.", "How many were we? And how many pebbles?",
      "I put mine in early, before I could think."],
    late: ["Our side lost by nine. I have nine cousins.", "Two leaflets, same teeth.", "I know who I'm not voting for. That's half.", "The pencil's on a string. As if I'd take it.", "I stood in the booth and forgot both names.",
      "Folded it four times. It still felt small.", "The line goes twice around the school.", "The old men put on good suits for this."]
  });
  G.chat('my_group', {
    early: ["We all nod. Neck hurt.", "Who bring meat for {group}?", "{group}. Good name. Me in.", "Me say thing. They listen."],
    old: ["There were four of us and one good bench.", "Say {group} at the well. Watch the faces.", "I came for beans and stayed for {group}.", "What {group} wants? Ask me after supper.", "Eleven of us last night, and I own two stools.",
      "I nodded once, and now I carry the banner.", "With {group} I can finally say it out loud.", "At home I do not mention {group}."],
    late: ["I'm only in {group} for the arguing.", "We have a name, a stamp, and no plan.", "Who put me down for the cake again?", "New at {group}. I clapped too early.", "We lost again, and nobody went home.",
      "I wear the pin on the inside. For now.", "{group} says what I think, only in order.", "{group} meets at eight. I bring the key."]
  });
  G.chat('other_group', {
    early: ["{group} whisper. About me?", "Nut from one of them. Good.", "They say left. Me go right.", "{group} fire warm too. Hm."],
    old: ["{group} can sing. That is the trouble.", "My friend joined {group}. We still fish.", "What does {group} do in there all evening?", "If {group} says rain, I look up myself.", "{group} helped my cow out of the mud. Hm.",
      "In spring they had one bench. Now it is three.", "I would listen, if one of them sat down first.", "{group} waved. I waved. Was that wrong?"],
    late: ["My dentist is with {group}. I nod a lot.", "I crossed the street. So did {group}.", "Same bakery, different tables.", "I read their leaflet. One sentence was right.", "My cousin brought home one of {group}.",
      "They think we're strange. We meet in a shed.", "If {group} is for it, I need a minute.", "Nicer posters than ours. I'll give them that."]
  });

  /* ---------------------------------------------------------------- the others over there */
  G.chat('town_near', {
    early: ["Smoke there. {town} smoke.", "What {town} eat? Our fish?", "At {town} baby cry too.", "{town} folk. Two ears too.", "Wave at {town}. Too far."],
    old: ["In {town} they put onions in everything.", "The bride walks first in {town}. Imagine.", "What do they call us in {town}, I wonder.", "{town} got the river. We got the view.", "On cold nights I hear the dogs of {town}.",
      "Their smoke goes up straight. Ours never does.", "A boy went to {town} for rope and stayed.", "Half a day to {town}, if nobody talks.", "They say good night before dark in {town}."],
    late: ["Two bakeries now, in {town}. We're fine.", "The paper in {town} called us quaint.", "My ex is in {town}. That's why I'm here.", "Somebody turned the sign to {town} around.", "All my life here. Never been to {town}.",
      "{town} is where our lost umbrellas go.", "{town} has a theater. We have my uncle.", "From here you see {town} light its lamps."]
  });
  G.chat('friends_town', {
    early: ["{town} come. Bring fish.", "{town} sing our song bad.", "Big dance with {town}. Ow.", "Me like {town}. Big laugh."],
    old: ["The children learned to swear in {town}.", "{town} still has our ladder. It is fine.", "When our store burned, {town} sent sacks.", "What did {town} do to deserve my cousin?", "I have a cup of my own in {town}.",
      "We laugh at {town}, but only we may.", "If {town} is hungry, we are not full.", "No grass grows on the path to {town}."],
    late: ["{town} sent us a card with a cow on it.", "Two keys on my ring. One's for {town}.", "We lent {town} our brass band in May.", "When is {town}'s day? They sent us a cake.", "We lost to {town} and stayed for supper.",
      "The mayor of {town} dances like my father.", "In {town} they save me the window seat.", "I root for {town} when we're not playing."]
  });
  G.chat('foe_town', {
    early: ["{town} mad. Me forget why.", "{town} take my good stick.", "No go. {town} throw stone.", "{town} growl. We growl."],
    old: ["It began with a fence. Or was it a pig?", "They tell their children that we eat owls.", "My cousin married into {town}. We wave.", "What if one of them fell into our well?", "They say we began it. The old ones look away.",
      "No more salt from {town}. The stew knows.", "Even so, their smoke smells of good bread.", "{town} moved the stone. We say so, anyway."],
    late: ["I still have a library book from {town}.", "They booed our choir. It was a bad choir.", "The train doesn't stop in {town} anymore.", "Nobody knows what {town} did. It was bad.", "My grandmother's grave is in {town}.",
      "We don't talk to {town}. We talk about it.", "Somebody rubbed {town} off the school map.", "Met someone from {town}. We talked knees."]
  });
  G.chat('war_near', {
    early: ["{town} make many spear.", "Many feet far. Not deer.", "Hide nut. Hide small ones.", "Belly cold. Not hunger.", "Me sharp stick. Me not want."],
    old: ["The smith has stopped making hoes.", "If it comes, who milks the cows?", "I know a family in {town}. With twins.", "Suddenly everybody is kind to each other.", "Has anybody gone to {town} and asked?",
      "They are burying the good pots by the wall.", "Let them have that field. It is all thistles.", "We are baking the kind of bread that keeps.", "Stay a hoe, will you. Do not become a spear.", "The boy asked which spear is his."],
    late: ["The maps are sold out.", "Somebody must be talking to {town}. Right?", "We used to go to {town} for the swimming.", "I keep ironing shirts. It helps.", "They've started taping up the windows.",
      "The young ones think it's an outing.", "My pen pal in {town} stopped writing.", "The band only plays marches now."]
  });
  G.chat('war_on', {
    early: ["Small fire tonight. They see.", "Where all bird go?", "Spear by bed. Eye open.", "Me not eat. Me listen."],
    old: ["When the dog barks I count the children.", "The hens know nothing. They lay.", "Is that a storm, or is that them?", "I sewed my name into his coat.", "The loom is quiet. We used to sing there.",
      "Over there somebody is waiting at a gate too.", "Rain, please. They do not fight in the rain.", "The old men are carrying the wood again."],
    late: ["When somebody knocks, I sit down first.", "No letter. That's good. Is that good?", "They read the names slower today.", "Our side, they say. I only know our street.", "There are cabbages in the park now.",
      "The clock's so loud since he left.", "I've learned to sleep in my shoes.", "The kids count between the flash and the bang."]
  });
  G.chat('war_won', {
    early: ["They run. We sit. Nobody sing.", "We have their spear. And now?", "We win. Arm still hurt.", "Won. Why me cry?"],
    old: ["I took home a spoon. It has a name on it.", "We have the field now. It needs weeding.", "I cheered until I saw how young they were.", "They gave me a shield. I keep eggs in it.", "He is home again, and he eats standing up.",
      "The drums went by. Next door nobody came out.", "What is their word for sorry, I wonder.", "The song about it is longer than the fight."],
    late: ["There's a parade. I only came out for milk.", "I hugged a man I can't stand.", "Victory cake. It's mostly carrots.", "Flags on every house. Ours is a tablecloth.", "The other side had the same songs, he says.",
      "He's home. He checks the door four times.", "The bridge is gone on both sides. We won.", "I danced in the square and felt odd about it."]
  });
  G.chat('war_lost', {
    early: ["Head down. Feet home.", "Nobody talk. Me pick up stick.", "They take fire. Cold now.", "Small one ask. Me chew long."],
    old: ["They took the bell and left the rope.", "We sweep. It is something.", "The children play it. Nobody wants to be us.", "Lost or not, the cows want to be milked.", "They were polite about it. That was the worst.",
      "Their drummer is a boy. He has a cold.", "I hid the good seed. That much I managed.", "So now we bow. My back is old for that."],
    late: ["There's a new anthem. I move my lips.", "One of their soldiers held the door for me.", "The shops opened an hour late. That was all.", "Nobody says lost. They say since then.", "They sell the paper face down today.",
      "New street names. I got lost going home.", "The trains run again, just not our way.", "They left the statue. It was too heavy."]
  });
  G.chat('peace', {
    early: ["No fight today. Fish today.", "They wave. Me look. Me wave.", "Sleep. All night. All of it.", "Spear get fruit now. High one."],
    old: ["Now we can quarrel about the ditch again.", "The gate stood open all night. A hen left.", "I had forgotten how loud the owls are.", "We bowed, they bowed, and then it rained.", "They came to market, and I sold them eggs.",
      "Who goes over the bridge first? Both, I say.", "We say the word softly, as if it might wake.", "My hand still looks for the spear at night.", "They make good bean poles, the spears."],
    late: ["I slept through a thunderstorm last night.", "Took the tape off the windows. So much sky.", "The paper had room for a recipe today.", "We didn't cheer. We just left the lights on.", "The kids asked what the cellar was for.",
      "His boots are in the attic. Way in the back.", "They signed it with a borrowed pen.", "I learned their word for thank you today."]
  });

  /* ---------------------------------------------------------------- who watches, who takes, who talks */
  G.chat('guard', {
    early: ["Me look at dark. Dark look.", "What that? Owl. Good. Owl.", "Cold foot. Other cold foot.", "All snore. Me count snore.", "Bush move. Bush not move.", "Me not sleep. Me rest eye."],
    old: ["Who goes there? A hedgehog. Go on, then.", "I know every snore in this town by now.", "What do I do if somebody really comes?", "This helmet was made for somebody braver.", "Three shadows. No. Two shadows and a bush.",
      "The watch before me left a warm stone here.", "Nothing happened again. I am good at this.", "My feet went to sleep before the town did.", "From up here one sees who goes home late."],
    late: ["Halt, who goes there, I said. To my mother.", "Four hours, and the big event was a fox.", "They gave me a whistle. I've tried it once.", "It's not a brave job. It's mostly socks.", "I've named all the moths at this lamp.",
      "You may pass. I just like saying it.", "The statue and I share the pigeons.", "If I hum, the night has somebody to talk to."]
  });
  G.chat('thief', {
    early: ["Nut gone. You smell of nut.", "Fish not walk. Who walk?", "Small foot in mud. Hungry one.", "Meat gone. All look at sky.", "My stone here. Now not here."],
    old: ["Whoever has my knife: it pulls to the left.", "I saw who it was. I also saw how thin.", "It was somebody our dog knows.", "Why the old pot? The new one stood beside it.", "They took the ham and shut the door nicely.",
      "A fox, my uncle says. A fox with a sack.", "If they had asked, I would have given half.", "Look at everybody's feet. I miss two shoes.", "Since yesterday we all count our spoons."],
    late: ["My wheelbarrow's gone. Somewhere it squeaks.", "The police asked what it's worth. To whom?", "I've started saying good evening to shadows.", "We all looked at the new family. Shame on us.",
      "The thief wiped his feet. I think about that.", "One sock, gone from the line. Who needs one?", "The lock cost more than what's behind it.", "They broke the window and took the slow clock."]
  });
  G.chat('gossip', {
    early: ["{x} wash face. Why?", "What {x} do up there?", "{x} have new shell. Hm.", "Who {x} wave at? Tree?", "{x} smile at river.", "Where fish? {x} chew.", "{x} make face in water.", "{x} hum. All day. Hum.", "{x} talk to fish. Fish?",
      "{x} hide thing. Round.", "{x} tell tree thing.", "{x} smell of honey. Ha.", "{x} think. Or sleep.", "{x} dance. Think alone."],
    old: ["There were two bowls drying at {x}'s.", "{x} counted the steps to the mill. Why?", "Since when does {x} whistle?", "{x} feeds pigs in the good shirt now.", "I say nothing. But {x} bought ribbon.",
      "Ask {x} where that cheese came from.", "The miller no longer greets {x}.", "{x} took the long way home again.", "I have it from the well, so it must be true."],
    late: ["{x} has a trumpet now. We all know.", "Don't ask {x} about the boat.", "Who sends {x} all those blue letters?", "{x} bought two tickets. I was near.", "I've never once seen {x} eat lunch.",
      "Heard something about {x}. It was nice.", "{x} dances in the kitchen on Mondays.", "{x} said no yesterday. Everybody heard.", "{x} came out of the bank whistling."]
  });

  /* ---------------------------------------------------------------- the big days */
  G.chat('wedding', {
    early: ["Still hold hand. Eat how?", "Flower on head. Bee too.", "Two go in. One fire now.", "All eat. All cry. Good day.", "She ask him. He fall down."],
    old: ["One mother cries, the other counts the bowls.", "I danced with a post. It led.", "Who put the two uncles next to each other?", "I have never seen those ears so clean.", "They practiced the words. Then came hiccups.",
      "The gift was a goat. It ate the wreath.", "Throw the grain up, not at them.", "One place is empty. We all know whose.", "He said yes so loudly that the geese left."],
    late: ["They said yes before the question was over.", "I loved one of them once. Good cake, though.", "The cake leaned, and everybody looked away.", "His side brought a choir. We brought a cousin.",
      "That's the third clock they've unwrapped.", "I only came for the neighbor. Now I'm crying.", "Somebody take the baby, this is my song.", "My shoes are under a table. Let them stay."]
  });
  G.chat('funeral', {
    early: ["{x} cold. Put hide on.", "{x} like this stone.", "Dig more. {x} tall.", "{x} not wake. We wait.", "Not sit there. {x} sit."],
    old: ["Too many flowers, {x} would have said.", "Sleep, {x}. We will see to the beans.", "{x} was so light on our shoulders.", "Who goes home first? It will not be me.", "Give me the shovel once. I knew {x}.",
      "Hard ground. {x} never made it easy.", "If it rains now, {x} was right again.", "Somebody laughed, and then all of us could.", "Even those who disliked {x} are here.", "We put the good spoon in with {x}."],
    late: ["All this black, and {x} loved yellow.", "I owed {x} a letter. I put it in.", "What do you do with somebody's good coat?", "I keep looking at the door for {x}.", "More chairs, please. {x} would blush.",
      "Told {x}'s joke and forgot the ending.", "There's cake after. {x} insisted."]
  });
  G.chat('feast', {
    early: ["My foot dance. Not ask me.", "More? More. More? Mm. More.", "Belly round. Belly sing.", "Big fire. Big meat. Big nap.", "Sing louder. Bear stay away."],
    old: ["I will just sit here beside the dumplings.", "Who taught my grandfather that dance?", "The one who cooked all this has not sat down.", "Tomorrow we are poor again. Pass the honey.",
      "The drum is louder than what I wanted to say.", "…and then she ate it, bones and all.", "Save something for the watch on the wall.", "That was my last piece. That was, too.", "Somebody is asleep in the barley again.",
      "My belt has given up."],
    late: ["Who invited the accordion?", "I hold a plate so nobody makes me dance.", "Nobody touches the fish. Everyone praises it.", "Somebody's uncle is explaining the fireworks.", "One more song, they said, four songs ago.",
      "That's my aunt on the table. She does that.", "I'm full, but I've been full before.", "…and that's how we lost the second boat.", "The children have found the punch. Run."]
  });

  /* ---------------------------------------------------------------- what things cost */
  G.chat('price', {
    early: ["Want {thing}. Have stick.", "Two fish for {thing}? One.", "All my nut for {thing}.", "Look at {thing}. Look free.", "Much. Too much. Give."],
    old: ["Would they take my brother for the {thing}?", "Say a price, and I will act surprised.", "Make the {thing} myself? I have tried.", "Everything costs a goat this year.", "Two geese, they say, and do not even blush.",
      "I blinked, and the {thing} cost more.", "I put the {thing} back as if it bored me.", "Beans until spring, and then the {thing}."],
    late: ["I priced it high so nobody would take it.", "The {thing} went up. I stayed the same.", "I read the tag upside down and got happy.", "Does it come in cheaper?", "I'm only visiting the {thing}. Every day.",
      "It was cheaper before I needed it.", "Who pays that much for the {thing}? I did.", "It's the {thing} or eating. I'm thinking."]
  });
  G.chat('coins', {
    old: ["The face on it looks worried.", "Stay in there. I mean it. Both of you.", "It is small and cold, and it gets you a pig.", "The miller bites each one. He has two teeth.", "With a goat you at least knew what you had.",
      "Who decided that this is worth a cow?", "The little one got a coin and planted it.", "I had four. Now I have three and a hole.", "A coin never comes when you call it."],
    late: ["Payday. For about an hour I'm generous.", "Found one in my winter coat. I'm rich again.", "My savings fit in a child's sock.", "One of them is for luck. I've spent it twice.", "Where does it go? I only buy string.",
      "I keep counting it. Maybe it's shy.", "Exact change. The whole line sighed for me.", "I lent him ten. We don't talk about the ten."]
  });
  G.chat('deal', {
    early: ["Good swap. Me miss stick.", "My stone for your song. Sing.", "You nut. Me fish. Good.", "Give. Now you. Slow. Good.", "Me say no. Hand say yes."],
    old: ["I sold it, and walked past it three times.", "We shook on it. My hand still smells of fish.", "A hen now, a hen in spring, and no hard words.", "Was that fair? Everybody was smiling.", "Next time I look under the top layer.",
      "I got the pot, the lid, and a long story.", "Somebody say something before I shake on it.", "I gave a ram and got a very big promise.", "Two days in the beans for one good door."],
    late: ["We both think we won. That's a good one.", "It's in writing. Small writing.", "Let me think about it, I said, already sure.", "I sold the piano. The room still hums.", "They threw in a free pencil. I was moved.",
      "Signed, stamped, and already a little sorry.", "Never bargain hungry. I own nine melons.", "We shook hands. Then he counted his fingers."]
  });

  /* ---------------------------------------------------------------- what somebody does all day */
  G.chat('my_job', {
    early: ["Me {job}. Ask any tree.", "They call {job}. Me turn.", "Good {job}. Me say so.", "Hand know. Head come along.", "Same work. Other sore.", "Small one watch me work. Ha."],
    old: ["Nobody uses my name now. I am the {job}.", "Another one who wants it by tomorrow.", "Every {job} says it gets harder. It does.", "I do it in my sleep. I wake up tired.", "They thank the {job} only when it snows.",
      "It is not done yet. Now it is. No, wait.", "What would I be if I were not the {job}?", "My father did this, and swore at it too.", "Somebody stopped to watch me do it.", "You can tell the {job} by the back."],
    late: ["A kid drew me at work. I'm mostly a table.", "All these years, and I still look it up.", "One day somebody will clap. Just one person.", "I'm good at this. There, I said it.", "Say {job} at a party and you're working.",
      "So much of it is waiting. They never say that.", "Ask my back what {job} means.", "I explained my work to Mom. She gave me soup.", "Some days the {job} in me stays in bed.", "Ten to five. The longest ten of the day."]
  });
  G.chat('no_job', {
    early: ["All busy. Me hold stick.", "Me help? Me in way. Hm.", "Cook cook. Fisher fish. Me me.", "What me do best? Sit. Hm.", "Me hold baby. That work."],
    old: ["The potter has pots. I have opinions.", "My family tells people that I am thinking.", "What is the word for one who carries things?", "I tried the forge. Ask my thumb.", "My door has no sign, so I painted it blue.",
      "A bit of fishing, a bit of fence, much sky.", "They have stopped asking. That is worse.", "Something will find me. I am easy to find."],
    late: ["They'll let me know. They always let me know.", "My best shirt has been to six interviews.", "I'm good at mornings. Does anyone need one?", "I've alphabetized the spices. All four.", "Between things, I say. It's a long between.",
      "I walk past the factory slowly, in case.", "The clerk and I are on first names now."]
  });
  G.chat('master', {
    early: ["{x} look long at stone.", "Me ten hit. {x} one.", "{x} make with eye shut.", "{x} work. We not chew.", "{x} hum. Work go good."],
    old: ["{x} looks at wood until it says yes.", "Even {x} swears. I heard it. It helped.", "{x} sighed once, and I began again.", "That one is from {x}. You can hear it.", "What {x} throws away, I would sell.",
      "I asked {x} how. Slowly, it seems.", "{x} stops one stroke before I would.", "They wait in line for {x}. With stools."],
    late: ["{x} said not bad. I'm telling everyone.", "Who does {x} ask when it goes wrong?", "{x} keeps every failure on a shelf.", "{x} did that without looking. I looked.", "People get quiet around {x}'s bench.",
      "{x} fixed it with string and a pencil.", "The secret is starting over, says {x}.", "{x}'s worst is the best thing I own."]
  });

  /* ---------------------------------------------------------------- who comes, who goes, and what it is all called now */
  G.chat('new_here', {
    early: ["{x} new. Show water.", "Where {x} sleep? By me.", "Slow, {x}. Food stay.", "{x}? Good name. Round.", "{x} say funny. Me like."],
    old: ["{x} still knocks. We shall cure that.", "Has anybody warned {x} about my uncle?", "{x} says good evening to the hens.", "{x} salted my stew. It is better now.", "In the evening {x} looks past the hill.",
      "Give {x} the seat that does not wobble.", "We all say it wrong, and {x} lets us.", "{x} brought seeds nobody here knows."],
    late: ["Two weeks, and {x} knows every dog.", "{x} waves at people. It's spreading.", "I told {x} which stair bites.", "Did anybody tell {x} about Thursdays?", "{x} still laughs a second after us.",
      "I was {x} once. New coat, wrong shoes.", "Half of {x}'s life is still in boxes.", "Where do people go here, {x} asked. Hm."]
  });
  G.chat('gone_away', {
    early: ["{x} foot still in mud.", "No {x}. Hole by fire.", "Keep bed of {x}? Keep.", "{x} say soon. Not soon.", "Wind smell of {x}. No."],
    old: ["{x}'s door is shut. I still slow down.", "{x} left a ladder here. Is that a sign?", "The hens looked for {x} for three days.", "{x} did not turn around. I stood there.", "The low note was {x}. Now we have none.",
      "{x} took one bag. What was in it?", "Somebody should sweep at {x}'s. I will.", "They say {x} is well. Who says?"],
    late: ["I keep saving up jokes for {x}.", "We said we'd write. One of us will.", "{x}'s name is still on the mailbox.", "A card from {x}. The sea looks fake.", "We still deal {x} in by mistake.",
      "The train was late. We ran out of goodbyes.", "{x} left, and so did the good recipe.", "Somebody hung green curtains at {x}'s."]
  });
  G.chat('my_country', {
    old: ["They say I live in {country}. Since when?", "Same mud as before, and now it has a name.", "The grain goes to {country}. The mice stay.", "Nobody told the river where {country} ends.", "Does {country} know about our ditch?",
      "We, the miller says now. He means {country}.", "I would like to see the other end of it once.", "From here first, and then from {country}."],
    late: ["{country}, it says on my papers. Misspelled.", "On the map, {country} looks like a sock.", "There's a stamp now. With our mill on it.", "What do we have in common? Potholes, mainly.", "I learned all its rivers for a test once.",
      "The anthem has one high note. We wait for it.", "Someone in {country} decides about my roof.", "Abroad I defend {country}. At home I moan."]
  });
  G.chat('border', {
    early: ["Bird not know. Bird fly.", "One foot here. One there.", "Big rock. Then {town}.", "Their bush. Our bush. Same."],
    old: ["The border runs through my uncle's pond.", "One step, and I am in {town}. And back.", "My cows graze in {town} and sleep here.", "I sneezed. {town} wished me well.", "The guard from {town} and I share a fire.",
      "This stone stood farther over. I would swear.", "A crow has crossed nine times today.", "Their thistles look exactly like ours."],
    late: ["Anything to declare? Cheese, and some doubt.", "Two guards, two flags, one teapot.", "I always feel guilty here. It's only jam.", "On the map it's a red line. Here it's a ditch.", "Half my vegetable patch is in {town}.",
      "Same rain on both sides. I checked.", "They wave me through. I'm a bit offended.", "My watch is wrong on the other side.", "The barrier's up. It's been stuck for years."]
  });

  /* ---------------------------------------------------------------- new things, old things, and sitting still to learn about them */
  G.chat('news_thing', {
    early: ["{thing}. New. Me touch?", "All go see {thing}. Me too.", "Who think of {thing}? Who?", "{thing} not bite. Me check.", "{thing}. Why not me think?"],
    old: ["Somebody has made {athing}. On purpose.", "I did not need {athing} until this morning.", "How did we live without {athing}? Slowly.", "The old ones say {athing} will not last.", "I laughed at the {thing}. Then I asked.",
      "They let me touch the {thing} once.", "What will they do with all the time they save?", "No word about rain. Only about {athing}."],
    late: ["They made {athing}, and my roof still leaks.", "I give {athing} two years. Three at most.", "Somebody lay awake and thought of {athing}.", "Will it take my job or just my evenings?", "A child had to explain the {thing} to me.",
      "Nobody needs {athing}. Where's the line?", "So much fuss about {athing}. Show me again.", "I saw {athing} today and felt old."]
  });
  G.chat('first_use', {
    early: ["Wrong end. Other end. Ah.", "Hello, {thing}. Me friend.", "Careful. Careful. Oh. Ha.", "{thing} work. Me step back.", "Me hold far. Eye shut. Now."],
    old: ["The {thing} and I are being polite so far.", "It did what it should. I was not ready.", "And my mother did this with her teeth.", "I thanked the {thing}. One never knows.", "Stand back. Farther. No, behind the tree.",
      "If this works, I was never against it.", "And where do I put my other hand?", "My hands still want to do it the old way."],
    late: ["Day one with the {thing}. All fingers here.", "The booklet congratulates me. On what?", "I keep getting up to look at the {thing}.", "It says easy on the box. Easy for whom?", "I pressed it. Nothing. I pressed it. Oh.",
      "Grandma got used to the {thing} before me.", "Don't touch that. What did you touch?", "Ten minutes, and I've forgotten the old way."]
  });
  G.chat('old_thing', {
    early: ["Old {thing}. Good friend.", "Who want {thing}? Me.", "New one fast. Old one mine.", "{thing} tired. Let sleep."],
    old: ["The new ones are better. I said it quietly.", "My father had blisters from the {thing}.", "Somebody should still know how. I do.", "The hens sleep on the old {thing} now.", "I visited the {thing}. It was quiet there.",
      "Once they envied us for the {thing}.", "What did you do with the {thing}, they ask.", "My mother's thumb wore that dent into it."],
    late: ["The {thing} went to the museum. I'm next.", "Thirty years, and it never got a thank-you.", "I still use the {thing}. When I'm alone.", "The kids think I made up the {thing}.", "Some collector wants the {thing}. No.",
      "The man who fixed those has retired.", "I told the {thing} things I never told Mom.", "The drawer for things like that is full."]
  });
  G.chat('school', {
    old: ["The children can read the gate. I can open it.", "They sit so still. What did you do to them?", "I learned to count with sheep. I still yawn.", "Through the wall I learned half of it too.",
      "What is it good for? Ask me in ten winters.", "The letters look like bird feet. Clever birds.", "Nine children, ten reasons for being late.", "Seven times eight. Why is it always that one?",
      "A child corrected me at supper. Rightly.", "Somebody has carved a very good cow in here.", "She asked, and all of us studied our feet.", "They learned to count by counting my sighs."],
    late: ["I did his homework. We got a C.", "The bell rings, and the whole street ducks.", "My teacher gave me commas. I, use, them.", "I still get nervous when I smell chalk.", "How did we ever fit on those little chairs?",
      "Somebody's mother is correcting the teacher.", "He learned nothing today, he says. Since May.", "Twenty-six coats on the hooks, and one glove.", "Homework ate my evening. The dog is innocent.",
      "I knew it yesterday. Yesterday nobody asked.", "They ask why, and I say good question.", "Somebody passed me a note. It says hello."]
  });

  /* ---------------------------------------------------------------- what some believe, and some do not */
  G.chat('rite', {
    early: ["We hum. Tree hum back.", "Sit close. Eyes shut. Good.", "Tonight {faith}. Wash hand.", "Nobody talk. Nobody sad.", "Old one talk. Fire listen."],
    old: ["For a while nobody wanted anything from me.", "I came late. Somebody moved over for me.", "With {faith} even my brother is quiet.", "Somebody's stomach joined in. We sang on.", "It smelled of smoke and apples and old wool.",
      "My knees complain. The rest of me does not.", "I forgot the words and hummed. It was enough.", "The little ones fell asleep. That counts too.", "Bring a blanket to {faith}. It goes on."],
    late: ["Somebody lit their candle from mine.", "Same bench since I was six. My feet reach now.", "The stove went out, and we all stayed.", "They read Grandpa's name. I looked up.", "Everyone was singing. I was near it.",
      "My neighbor in the row smelled of rain.", "I don't know what I believe. I like the quiet.", "I go to {faith} tired. I come back less so."]
  });
  G.chat('faith', {
    early: ["Dark big. Me not alone.", "Me thank tree. Tree busy.", "Somebody up there. Me wave.", "{faith} say wait. Me wait.", "Old ones gone. Still warm.", "Sun come back. Each time."],
    old: ["My mother gave me her nose and {faith}.", "I do not ask for much. I ask often.", "It is not that I know. It is that I lean.", "I give thanks for rain and mend the roof.", "The first spoonful is not for me. Never was.",
      "You may laugh. I still touch the doorpost.", "When I was ill, {faith} sat up with me.", "I believe it most when I carry something.", "My father's words, my mother's tune."],
    late: ["Does it help? It sits next to me. So, yes.", "It's the light in the hall. I leave it on.", "Some mornings it's faith. Some it's habit.", "I put in a word for you last night.", "I'm late for {faith} again. They'll wait.",
      "My science teacher is with {faith}, too.", "I can't explain {faith}. Or music.", "I say my thank-yous on the stairs."]
  });
  G.chat('doubt', {
    early: ["Thunder angry? Or just loud?", "Me sing. Rain not come. Hm.", "Dead one hear me? Me talk on.", "Me ask big. Answer small.", "Big hum up there? Or bee."],
    old: ["I sang along. I would like to mean it.", "If nobody is up there, who am I angry at?", "I still talk to the old stones. In case.", "They call it a sign. It was my cousin.", "What if the sky is only the sky? Good too.",
      "I do not say it at home.", "My father was sure. I only got his hands.", "I asked. An owl answered. That is no answer."],
    late: ["What if it's true, and I've just been rude?", "I miss it like a house we sold.", "Proof, I said. Then the baby laughed.", "I'd sign it, if there were a box for maybe.", "I stopped believing on a Tuesday. Nice day.",
      "Some nights the stars just look like distance.", "I still whisper thanks. To whom, no idea.", "Both of them sounded so sure. I envied that."]
  });
  G.chat('omen', {
    early: ["Bird fly left. Me stay home.", "Two egg in one. Good? Bad?", "Toe itch. No dig today.", "Feather on my foot. Who sent?", "Owl ask who. Me not tell.", "Leaf turn over. Guest come."],
    old: ["A crow walked in as if it had been asked.", "The milk turned, and then the wind. I stay in.", "Why are the ants moving out, all at once?", "The flame leaned toward the empty seat.", "Three knots in my rope. I tied two.",
      "An owl at noon. We move the wedding, then.", "Not there. I cannot say why. Walk around.", "It means luck or flood. My aunt mixes them up."],
    late: ["I knocked on wood. The wood knocked back.", "The hall clock stopped. I called everybody.", "Both shoes on the wrong feet. Is that a sign?", "I don't believe in that. I walked around it.",
      "A key in my pocket that fits nothing. Well.", "Tea leaves like a staircase. Up or down?", "Seventeen again. All day long, seventeen.", "The dog got up a minute before the knock."]
  });
  G.chat('idol', {
    early: ["Me give nut. Face not chew.", "Rain on face. Stone cry?", "We make big one. Now we small.", "Big face. Look at me. Only me.", "Me say sorry. Stone hear all."],
    old: ["The nose has been rubbed away by asking.", "It is me again. It is about the well again.", "At night I think it puts its arms down.", "I washed its face today. It held still.", "Somebody gave it a better coat than mine.",
      "I brought plums. The onions did not help.", "From the side it looks like the miller.", "I helped carry the left foot up. It knows me.", "The birds show no respect. Or a great deal."],
    late: ["Others come to stare. I say good morning.", "It was painted once. Can you imagine? Blue.", "There's moss on one knee. Who would dare?", "My grandmother cried here. I eat my lunch.", "Somebody left a wedding ring up there.",
      "They want to move it. Did anyone ask it?", "I touched the foot, like everybody. It's warm.", "They put up a fence. Now it looks lonely."]
  });

  /* ---------------------------------------------------------------- back then, down there, out there */
  G.chat('history', {
    early: ["Grandpa fight bear. Bear grow.", "Grandma say once no fire. Brr.", "First two. Then many. Now you.", "Old ones eat bark. Good bark.", "Me small once. Tree too.", "Grandma one tooth. Strong one."],
    old: ["The old ones still duck where the branch was.", "She was the first to say no. We have her chin.", "My grandfather slept where the well is now.", "What did they laugh about back then?", "Two people and a tree. That was the town.",
      "They had one pot, and they lent it out.", "The river ran over there once. It got bored.", "In the hungry winter they boiled the belts.", "There is a name under this moss."],
    late: ["Her name's in the ledger. Owed: one hen.", "My family lost this hill in a card game.", "It was all worse, the old man says, and grins.", "The date's in the book. The smell isn't.", "Great-grandma came here with one shoe.",
      "What will they say about us? Mostly hats.", "In the old portrait only the dog is smiling.", "Every house here used to be another house."]
  });
  G.chat('mine_talk', {
    old: ["Half of us are down there. I walk softly.", "They are fighting over who owns a hole.", "One knock is hello. What are three?", "He comes up gray and asks if it has rained.", "You do not whistle down there. Do not ask.",
      "We dig for copper and mostly find the dark.", "How far down does the town go by now?", "The hill gives less each year and sighs more.", "There was a light down there. Not one of ours."],
    late: ["Two shifts, one bed. It never gets cold.", "When the whistle goes early, doors open.", "Grandpa dug it. Dad dug it. I do the books.", "The beam is fine, says the office upstairs.", "They say ten more years. They said that then.",
      "Half this hill is wires by now.", "You never quite get your hands back.", "At night the hill settles, like an old dog."]
  });
  G.chat('ship', {
    old: ["If it comes back, I marry somebody on it.", "It leans. Is it supposed to lean?", "Somebody on board is waving at nobody.", "That plank is mine. Third from the left.", "Bring them back, do you hear? All of them.",
      "My stomach is still at the last wave.", "They bring back pepper and new words.", "Half of that sail used to be our blankets.", "There is no path out there, and still they go."],
    late: ["I waved until it was a dot. Then at the dot.", "The horn went, and half the harbor cried.", "All that iron, and it floats. I still stare.", "I've packed for three climates and no waves.",
      "My cabin has a window. It's full of sea.", "The captain reads the weather in the paper.", "Is that land, or do I just want it to be?", "Everyone aboard is suddenly an old friend."]
  });
  G.chat('traveler', {
    early: ["Big world. Small sandal.", "That hill again? Other hill.", "Foot say {town} far.", "Same moon here. Good moon.", "Me bring far stone. See? Far.", "Me tell of sea. None believe."],
    old: ["Every inn has the same flea. It travels too.", "It is always one more hill to {town}.", "In the bag: bread, salt, a stone from home.", "I carry a letter that I cannot read.", "The donkey knows {town}. I just follow.",
      "My shoes have seen more than my mother.", "In {town} the whole place sleeps at noon.", "Somebody gave me soup and asked nothing."],
    late: ["My suitcase is still in {town}. I'm not.", "It's nine cows and a bridge to {town}.", "I miss my pillow. I'm not proud of it.", "Ask me about {town}. Please. Somebody ask.", "I write postcards and deliver them myself.",
      "One bag. I've worn everything in it twice.", "After {town} I fell asleep on a stranger.", "The map and I are no longer speaking."]
  });

  /* ---------------------------------------------------------------- few people, many people, the one next door */
  G.chat('small_town', {
    early: ["Me know every cough here.", "Count all. Fingers left.", "All fit under one tree.", "Who make noise? Me. Good.", "You again. Always you. Good.", "Who here? Me. You. Crow.", "One sneeze. All wake.", "Somebody missing. Oh. Me.",
      "Old joke again. Me laugh.", "Same face each day. Good face.", "Me tell news. No news. Hm.", "Big land. Few nose.", "No one cough. Me worry.", "Me talk. Hill talk back."],
    old: ["The news was at my house before I was.", "You cannot get lost here. I have tried.", "If I drop a bowl, three doors open.", "One of us sings too loudly. We need the voice.", "When I am sad, everybody brings turnips.",
      "Somebody has moved my bucket. I know who.", "So few of us, and two are not speaking.", "We are all somebody's cousin here. Be careful.", "Half of them held me when I was a baby.", "There is no room to stay angry here."],
    late: ["Nothing happens here. Oh, did you hear?", "I moved away twice. It didn't take.", "One shop, and it closes when she's tired.", "Traffic here is one cow. She's in no hurry.", "My teacher, my doctor, my ex. One bakery.",
      "If I buy wine, the whole street knows by noon.", "The train slows down here. It doesn't stop.", "The paper printed my birthday. And my age.", "The mayor also cuts hair. Be polite."]
  });
  G.chat('big_town', {
    early: ["Too many name. Head full.", "Who that? And that? And that?", "Fish small. Mouth many.", "Me shout. Ten head turn."],
    old: ["I said good morning until my voice gave out.", "Two bakers now. I have to hide one loaf.", "I asked the way home in my own town.", "When did we stop knowing all the babies?", "Someone was buried last week. I had to ask.",
      "You hear us before you see us now.", "They called me by the wrong name. I answered.", "Behind that wall there used to be a pond.", "So many roofs, and a supper under each."],
    late: ["I know half of them. The rest is weather.", "I've never met upstairs. Upstairs tap-dances.", "I got lost and found a better bakery.", "All those windows. In one, somebody's ironing.",
      "Nobody looked up when I sang. It was great.", "They're digging up the street again, for luck.", "That bench has regulars. I'm on the list.", "Everyone's in a hurry to wait over there.", "You can be alone here with everybody."]
  });
  G.chat('neighbor', {
    early: ["{x} snore. Good tune.", "My stick at {x} again.", "{x} laugh. At what?", "Shout. {x} come. Good.", "{x} smoke come my side.", "{x} cook. Me sit near.", "{x} cold. Take my fire."],
    old: ["If {x}'s smoke is late, I go and knock.", "An egg went to {x}. A cake came back.", "Not a word from {x} since the ditch.", "What does {x} hammer at every night?", "{x} got a rooster. I got no sleep.",
      "{x}'s plum tree leans my way. Slowly.", "{x} sweeps exactly to the line.", "We share a wall. {x} has the warm side.", "{x} fries onions. I am out of salt."],
    late: ["I sleep better when {x}'s light is on.", "{x} knows one song. I know it too now.", "I know {x}'s whole week by the laundry.", "Why does {x} move the piano at night?", "{x} talks to my plants when I'm out.",
      "I took a parcel for {x}. It rattles.", "{x} and the violin are at it again.", "{x} and I have got as far as hello.", "{x}'s hedge leans in to listen."]
  });
  G.chat('dog_goat', {
    early: ["Four legs. No work. Smart.", "Whose this? It eat my leaf.", "Who scratch who now?", "You not mine. Come anyway.", "It look at me. It know.", "It sit on foot. Me stay."],
    old: ["That one belongs to nobody who can catch it.", "Somebody is calling you. I would pretend, too.", "Give me back my sleeve.", "You have your owner's walk. Did you know?", "Whatever I tell you, you chew on it first.",
      "Somebody has tied a ribbon on you. Poor thing.", "It inspects my pots every day, like an aunt.", "You are not thin. Stop looking thin."],
    late: ["You've had lunch. I was there.", "We meet every morning. I don't know the owner.", "That's not a pet, that's a rug with plans.", "I'm not allowed to pet you. Quick, then.", "Good boy. Girl. Good whatever you are.",
      "It waits outside the shop like a small statue.", "There's a name on the collar. It ignores it.", "You can't come in. Fine. Five minutes."]
  });

  /* ---------------------------------------------------------------- two in passing: what one says, what the other answers */
  G.chat('x_greet', {
    early: [["You.", "You."], ["Rock.", "Mm. Rock. Good talk."], ["Bird live in your hair?", "Bird gone. Nest stay."], ["You big today.", "Much fish."], ["Your mouth blue.", "Berry. Not say where."], ["You sleep?", "Eyes sleep. Ears not."],
      ["Where go?", "There. You?"], ["You walk funny.", "Foot find stone."], ["Hoo.", "Hoo hoo."], ["You awake?", "Half. This half."], ["Me wave first.", "Me saw first."], ["What in hand?", "Other hand."],
      ["You fall?", "Ground jump up."], ["Big yawn.", "Now you yawn. Ha."], ["Race to tree?", "Tree win."], ["You hear that?", "My belly. Sorry."], ["Good stick.", "Not stick. My arm."], ["Say word. Any word.", "Elbow."],
      ["You smile. Why?", "Not know. Face do it."], ["Me lost.", "No. Me found you."], ["Hungry?", "When not?"], ["You find berry?", "Berry find belly."], ["Boo.", "Me saw foot."], ["Me forget word.", "Which word?"],
      ["What you chew?", "Not know. Good."], ["You wet.", "River wet. Me only in it."], ["Where other leg?", "Up. Me stand like bird."], ["You hum.", "Song stuck. Help."], ["You sing?", "Foot hurt. Sound same."],
      ["Me have idea.", "Last idea hurt."], ["You dance?", "Ant. Ant. Ant."], ["Stone look like you.", "Good nose, that stone."], ["You talk to me?", "To stone. But you stay."], ["Me count toe. Ten.", "Me too. Good day."],
      ["Same path again.", "Path like us."], ["Back itch.", "Turn. Me too."], ["You look at me long.", "Eyes rest there."], ["Slow, slow.", "Me slow. Ground fast."], ["Give hand.", "Want back after."],
      ["Big ears today.", "Same ears. Small hair."], ["Me tired.", "Sit. Ground free."], ["Me here all time.", "Me know. Me hear you chew."]],
    old: [["How is the knee?", "It is going to rain."], ["I was just going to visit you.", "I was just going to hide."], ["Did you sleep?", "In pieces."], ["Is it far?", "Only since you asked."], ["After you.", "We did this yesterday."],
      ["Good to see you.", "What do you need?"], ["How many hens do you have now?", "Ask the fox."], ["You are limping.", "I am dancing. Slowly."], ["Was that you singing?", "Was it singing?"],
      ["Where are you off to?", "I am deciding it with my feet."], ["It is a good year.", "You have not seen my field."], ["Come by tomorrow.", "Is there cheese?"], ["Does your aunt still ask about me?", "Only whether you eat."],
      ["You look well.", "That is only the light."], ["Is that my basket?", "And a good day to you, too."], ["You have flour in your ears.", "Speak up, then."], ["Did we wake you last night?", "No. The roof did."],
      ["You are early.", "I am from yesterday."], ["How is your uncle?", "He is winning."], ["You have straw in your hair.", "It was a good nap."], ["Are you waiting for somebody?", "For my breath."], ["Nice pot.", "It is a hat."],
      ["Did the fish bite?", "No, but they know me by now."], ["You are thinner.", "You are standing farther away."], ["What are you looking for?", "I will know when I step on it."],
      ["I thought that you were angry with me.", "I forgot. Thank you."], ["How is the tooth?", "It has moved out."], ["You walk like your grandfather.", "He left me his shoes."],
      ["Do I know you from somewhere?", "I am your neighbor."], ["You smell of onions.", "I was crying anyway."], ["Where does this path go?", "It stays here. We go."], ["We are getting old.", "You go ahead. I will watch."],
      ["What did I want to tell you?", "That I am right, probably."], ["Carry this a moment.", "That is how I got the last one."], ["Are we late?", "I am only walking."], ["Say something nice.", "Your goat looks well."],
      ["Still working on the roof?", "It is working on me."], ["You were not at the well today.", "The well will get over it."], ["My feet hurt.", "Mine have stopped telling me."]],
    late: [["Cheer up.", "Don't start."], ["I didn't recognize you.", "I combed it."], ["Busy?", "I'm holding a folder, aren't I?"], ["Is it Thursday?", "It was."], ["You're walking fast.", "My coffee is. I'm just holding on."],
      ["How are you?", "Sitting down, mostly."], ["I was just talking about you.", "How did I do?"], ["Haven't seen you in ages.", "I live across from you."], ["Long day?", "Long Tuesday. It's Friday."],
      ["Did you get my letter?", "Did you send one?"], ["Goodbye, then.", "I'm going that way, too."], ["Is that a new coat?", "It's the old one, washed."], ["Haircut?", "Several."],
      ["Can't stop, I'm late.", "You're walking the wrong way."], ["What's new?", "My left shoe."], ["Coming to the thing on Friday?", "There's a thing?"], ["Say hi to your brother.", "When he pays me back."],
      ["Shortcut?", "I've been on it for an hour."], ["Walk with me.", "How far is your problem?"], ["We really should have lunch.", "We've said that since the flood."], ["Where's your coat?", "On somebody, I hope."],
      ["I dreamed about you.", "Was I on time?"], ["You haven't changed at all.", "I've changed my coat four times."], ["Can you hold this?", "I'm already holding this."], ["Careful, wet paint.", "Is that why you're green?"],
      ["Nice hat.", "It's a bandage."], ["Got a minute?", "I've got eleven till the train."], ["How's the diet?", "It's resting."], ["You look awake.", "Thank you. It's the tea."], ["What are you whistling?", "The part I know."],
      ["You look relaxed.", "I've lost my list."], ["Haven't we met today?", "Twice. You were nicer."], ["I owe you a coffee.", "You owe me a pot by now."], ["New shoes?", "Old feet, though."],
      ["Beautiful baby.", "It's a cabbage, but thanks."], ["Is that today's paper?", "Last week's. I'm catching up."], ["I'd shake hands, but I've been gardening.", "I've been fishing."],
      ["You still have my ladder.", "It's holding up the shed."], ["You missed a button.", "It missed me."], ["Don't tell me it's Monday.", "Then I'll say nothing."]]
  });
  G.chat('x_rivals', {
    early: [["Me mad.", "Me too. Why?"], ["Nice fish. Small.", "Nice mouth. Big."], ["Me faster.", "You louder."], ["You look at me?", "At bird. Behind you."], ["Me see deer first.", "Deer see you first."],
      ["Give stick back.", "This stick? What stick?"], ["Me not talk to you.", "You talk now."], ["Take it back.", "What me say? Me say much."], ["Me bigger.", "Stand up. Oh."], ["You step on my foot.", "You put foot there."],
      ["Your fire smoke.", "Your face smoke."], ["My side.", "Your side move."], ["Go away.", "You go. Me sit."], ["You smell.", "Wind come from you."], ["Me here first.", "Rock here first."],
      ["This line. You there.", "Line move. Look."], ["You look like toad.", "Toad my friend."], ["Me push you.", "Me already sit."]],
    old: [["Your fence leans.", "It is bowing to my field."], ["I dreamed that you were nice.", "What had you eaten?"], ["We used to be friends.", "You used to share."], ["I have nothing to say to you.", "Then why so loudly?"],
      ["You scared my hens.", "I only smiled at them."], ["I shall never forgive you.", "What was it this time?"], ["My hedge is taller than yours.", "It is trying to get away."], ["You go first.", "So that you can talk behind me?"],
      ["I have been here longer.", "We have all noticed."], ["You owe me a goat.", "You owe me a better goat."], ["That is my bucket.", "It came over by itself."], ["I won that race.", "You started when I sneezed."],
      ["One of us should say sorry.", "I was about to say that."], ["I know what you did.", "Then you know more than I do."], ["You are on my side of the bench.", "It was cold on mine."],
      ["Your rooster crows too early.", "You get up too late."], ["You put your cart in my way.", "My cart was there before the way."], ["Even my dog dislikes you.", "He ate at my house yesterday."],
      ["You are as stubborn as my mule.", "The mule and I have talked about you."], ["I saw you move the stone.", "I saw you watching. All night."]],
    late: [["I'm not angry.", "You're buttering the table."], ["We should bury it.", "You dig."], ["I forgave you in April.", "Nobody told me. What for?"], ["That's my chair.", "It never mentioned you."],
      ["May I finish?", "I was hoping you would."], ["Let's be adults about this.", "You first."], ["I sent you a letter.", "I corrected it."], ["Did you just roll your eyes?", "I was looking for help up there."],
      ["I'm the bigger person here.", "It's the shoes."], ["See you Thursday?", "I'm afraid so."], ["You copied my hedge.", "Mine has had lessons."], ["Nice speech. Who wrote it?", "Somebody who can spell."],
      ["I was going to apologize.", "Don't let me stop you."], ["Can't we just forget it?", "I've written it down."], ["You again.", "I was here the whole time."], ["I never said that.", "You said it in capitals."],
      ["I'm taking this to the committee.", "I am the committee."], ["You're late.", "I was avoiding you."], ["I've nothing against you.", "You're standing on my foot."], ["Your music's too loud.", "It has to get over your hedge."],
      ["It's not personal.", "You used my name. And a drum."]]
  });
  G.chat('x_gossip', {
    early: [["Two feet go to river.", "Four feet come back."], ["Why you whisper?", "Me not know."], ["Me see nothing.", "Me too. What you see?"], ["She like him.", "All know. Not him."], ["Who eat honey?", "Big one. Look. Bees."],
      ["New one sing at night.", "That song? Me get spear."], ["Me not say who.", "You look at who."], ["Baby look like who?", "Like baby. Like frog."], ["He talk to tree.", "What tree say?"], ["They fight. Loud.", "Now share fish."],
      ["You know thing?", "Me know thing. Sit."], ["Old one comb hair.", "Old one? For who?"], ["Me hear kiss.", "That frog. Me think."], ["Who snore like bear?", "Bear."], ["He wash.", "All of him?"],
      ["They two walk far.", "Long way for water."], ["Who talk at night?", "You."], ["He bring her round stone.", "She eat it?"], ["Big one cry at night.", "Big one small inside."], ["He put feather in beard.", "Bird know?"],
      ["She laugh at his joke.", "His joke? Oh. Love."], ["Me say nothing.", "Say it slow."], ["She not speak to him.", "He notice?"], ["He say he see giant fish.", "How big today?"], ["She have two spear now.", "He have none. Hm."],
      ["You like new one?", "What? No. Hair good."], ["They share one fish.", "Head for who?"], ["Old one forget my name.", "Say it again. Each day."], ["Baby say word.", "Bad word? Me not teach."]],
    old: [["I heard it at the well.", "So did I. From you."], ["He shaved.", "No."], ["I saw nothing.", "From where?"], ["It is none of our business.", "Sit down, then."], ["Somebody was in the hay last night.", "Two somebodies."],
      ["I would never say that about anybody.", "What would you never say?"], ["They are building a cradle.", "For turnips, she told me."], ["Did you hear about the miller?", "Which of the three stories?"],
      ["She has a new comb.", "And who here carves combs?"], ["I promised not to tell.", "Then tell it slowly."], ["Somebody left firewood at her door.", "Dry wood?"], ["He paid back the sack of flour.", "Is he ill?"],
      ["They sold the cow.", "But not the bell. Think about it."], ["He has learned to cook.", "For whom?"], ["They were seen holding one bucket.", "With both hands?"], ["Everybody knows it already.", "I do not. Begin again."],
      ["They sat on the same side of the table.", "At breakfast?"], ["He has named the calf after her.", "Is that a compliment?"], ["They say he talks in his sleep.", "They say you listen."], ["The smith is humming.", "At his age?"],
      ["They moved the bed to the other wall.", "So it is serious."], ["Nobody has seen him since the feast.", "Has anybody looked under the table?"], ["She has cut her hair.", "He has not noticed. We are all waiting."],
      ["It was dark, but I know those feet.", "Which way were they going?"], ["He goes fishing every evening.", "And the rod is still in the shed."], ["I have sworn to keep it.", "How long is that, with you?"],
      ["People are talking.", "About us, I hope."], ["He asked me what she likes.", "And you told him turnips?"], ["She bought the smaller pot.", "So he is not coming back."],
      ["I only tell you because you are quiet.", "I am quiet so that you tell me."], ["She says that she fell into the pond.", "And he fell after her, I suppose."], ["I know something you do not.", "You told me yesterday."],
      ["They quarrel so politely now.", "Then it is bad."], ["She looks happy.", "Somebody should find out why."], ["I heard you have news.", "I was hoping to hear it from you."]],
    late: [["You can't tell anyone.", "I'll tell them that, too."], ["He's bought a second chair.", "And who sits in it?"], ["Is it true?", "It's better than true."], ["Don't look now.", "I've been looking since ten."],
      ["He's selling the house.", "With or without his mother?"], ["Her hair's lighter. The sun, she says.", "In December?"], ["Something's going on next door.", "It's called a dinner. We weren't asked."],
      ["They were seen at the station.", "Arriving or leaving?"], ["He's started jogging.", "From whom?"], ["I read it in the paper.", "I told the paper."], ["They share an umbrella now.", "A big one or a small one?"],
      ["He's been seen in a tie.", "Voluntarily?"], ["They're just friends.", "So are my parents."], ["She came home at six.", "In the evening?"], ["Did you see who she sat with?", "I saw who she didn't sit with."],
      ["Guess who's back.", "Please let it be the piano tuner."], ["He's writing a book.", "Are we in it?"], ["I'm not one to talk.", "Take your time."], ["They say the twins aren't speaking.", "How can they tell?"],
      ["You didn't hear it from me.", "I never do."], ["I heard it through the wall.", "What else does the wall say?"], ["The whole street knows.", "I live in the next one. Go on."], ["Someone sent her roses.", "How many? It matters."],
      ["I promised I'd be discreet.", "You've brought a chair."], ["She sold the piano and bought a boat.", "Does he know he can't swim?"], ["They bought matching hats.", "It won't last."],
      ["Apparently he can dance.", "Who started that?"], ["They've stopped holding hands.", "He's carrying the groceries."], ["He signs his letters with a heart.", "To the tax office?"],
      ["I shouldn't say this.", "I'll stand closer, then."], ["They repainted the bedroom.", "What color? That tells you everything."], ["There's something in her voice.", "It's a cold."],
      ["He's dating the librarian.", "Quietly, I hope."], ["She's kept his number.", "And his sweater."]]
  });
  G.chat('x_trade', {
    early: [["Hide have hole.", "For look out."], ["Me give stone. You give?", "Me give thanks."], ["You like?", "No. What you want for it?"], ["Good stick. Long.", "Me have tree."], ["We swap. Good?", "Wait. Me hold both."],
      ["What this do?", "This? Look good."], ["You cheat me.", "Me cheat small."], ["Me bring much. You?", "Me bring me."], ["How many nut?", "All nut."], ["Fresh fish.", "Nose say no."], ["You want back?", "No. Yes. No."],
      ["One more nut.", "That my last. Take."], ["You make this?", "Rock make. Me help."], ["Two.", "Two and smile."], ["Shell for meat.", "Me not eat shell."], ["This sharp.", "Show. Ow. Good."], ["Me want that.", "That my foot."],
      ["Give big one.", "Big one love me."]],
    old: [["You are robbing me.", "Wait, I am not finished."], ["Fresh this morning.", "Which morning?"], ["Shall we say six?", "Say it as often as you like."], ["It was my grandmother's.", "I sold it to you in spring."],
      ["My children have to eat.", "So do mine. Shall they meet?"], ["Done?", "Done. What did I buy?"], ["The handle is loose.", "It is waving at you."], ["What is it for?", "Take it home. It will tell you."],
      ["Smell this.", "What was it?"], ["Three hens.", "Two, and no word about your cousin."], ["Is the cow calm?", "She is asleep, as you see."], ["I would sell it to my own mother.", "What did she say?"],
      ["Feel that wool.", "I feel the thistle in it."], ["Why is it so cheap?", "It has met my children."], ["I will pay after the harvest.", "Which one? You said that last time."],
      ["It is a little crooked.", "So is your house. It will feel at home."], ["What do you want for the stool?", "Somebody who sits well."], ["I cannot go any lower.", "Then sit down and try again."],
      ["Is the honey pure?", "Ask the bee. She is still in it."], ["I was only looking.", "So was I. At your ring."], ["Does the ram kick?", "Only people who ask."], ["I will come back tomorrow.", "The pot will not."],
      ["Just between us, what does it cost?", "Between us, a little more."], ["I give you my word.", "I have a shelf full of those."], ["Take two.", "I came for none."], ["That is too much for a blanket.", "Come back when it snows."],
      ["It was made by my own hands.", "I can see the thumb."], ["You will not find a better one.", "I found it yesterday. With a lid."], ["Your scales are tired.", "They have carried your apples all day."]],
    late: [["We're closing.", "I'm deciding."], ["How would you like to pay?", "Slowly."], ["It's the last one.", "There are six behind you."], ["Would you take half?", "Which half?"],
      ["Just this one button?", "I lost the rest of the coat."], ["I saw it cheaper across the street.", "I know. I sold it to them."], ["What's it made of?", "Weekends."], ["Can you do any better?", "I can do much worse."],
      ["That's a lot for a chair.", "Sit down. Now say that again."], ["Do you need a bag?", "I need a cart."], ["It's an antique.", "My aunt cooks in hers."], ["Can I bring it back?", "They all come back."],
      ["The sign says fresh.", "The sign is fresh."], ["Does it work?", "It has never complained."], ["I saw you raise the price.", "I saw you fall in love with it."], ["Is this real silver?", "It's really a spoon."],
      ["It doesn't fit.", "It will. It's very patient."], ["Can I try it on?", "It's a teapot."], ["I only have a big bill.", "Then you need a big thing."], ["Does it come in blue?", "It came in blue. It went in blue."],
      ["I'd like to complain.", "Take a number. It's a nice number."], ["Do you deliver?", "We hand it to you and wave."], ["I'll need a receipt.", "I'll need a pen."], ["Is there a guarantee?", "It's guaranteed to be yours."],
      ["Does it make a noise?", "Only when you're asleep."]]
  });
  G.chat('x_strangers', {
    early: [["You eat people?", "No. You?"], ["What in bag?", "My home. Small now."], ["Not run. Me not bite.", "Me run little."], ["You laugh like my brother.", "Where brother?"], ["Me sit here?", "Ground not mine."],
      ["Your feet bleed.", "Far. Very far."], ["Who you?", "Me. Who you?"], ["That your word for fire?", "Mm. Burn same."], ["You tall.", "You low. Rain come late."], ["Say friend.", "Fren. Frent."], ["Water?", "Mm. Water. Mm."],
      ["Your fish look odd.", "Your face odd. Fish good."], ["You from where?", "Behind hill. Other hill."], ["You lost?", "No. Here new."], ["Good fire. Yours?", "Now ours. Sit."], ["What you want?", "Sit. Only sit."],
      ["You many?", "Me one. Shadow two."], ["You come far?", "Moon big, small, big."]],
    old: [["You are not from here.", "Is it the shoes?"], ["Are you lost?", "No. Only far away."], ["We have had bad luck with strangers.", "So have I."], ["Is it true that you have no winter?", "Is it true that you have one?"],
      ["Do you have a name?", "A long one. Take the front part."], ["You look like my brother.", "Is that good?"], ["My uncle lives in the next valley. Know him?", "Does he owe me a cow?"],
      ["What do they eat where you come from?", "Later than you do."], ["You speak strangely.", "At home you would be the one."], ["What do you call this at home?", "Supper."], ["Why did you leave?", "The hill moved."],
      ["You can sleep in the hay.", "Who else sleeps there?"], ["We do not bow here.", "My back will be glad."], ["And in the bag?", "News, onions, and a cough."],
      ["Say something in your tongue.", "I just did. It was about your soup."], ["Is this the road to the river?", "It is the road to my aunt."], ["You may drink from the well.", "I have brought my own cup."],
      ["How long will you stay?", "Until the rain or the beans stop."], ["What is your trade?", "At home I was a smith. Here I am tall."], ["Is somebody following you?", "Only my goat."]],
    late: [["Are you from around here?", "Since Tuesday."], ["Sorry, I thought you were someone else.", "I get that at home, too."], ["Is it always this loud?", "Is what?"], ["Were you in line?", "I thought you were the line."],
      ["Your shoe's untied.", "It's been a long year."], ["You must be new. You said hello.", "Is that not done?"], ["Excuse me, the station?", "Follow the running people."], ["You dropped this.", "I was hoping nobody saw."],
      ["Waiting for someone?", "Not anymore."], ["Is this seat taken?", "By my hat. It can move."], ["That bench is wet.", "I know that now."], ["Do I know you?", "Not yet. Is it worth it?"],
      ["You're lost too, aren't you?", "I live here."], ["Lovely day.", "You're the first to mention it."], ["Can you take our picture?", "Where would I put it?"], ["Which floor?", "Surprise me."],
      ["Are you from the agency?", "I'm from the second floor."], ["You're standing on my scarf.", "I wondered why we were so close."], ["Is this the end of the line?", "It's the start, if you turn around."],
      ["Sorry, is this yours?", "It is now. Thank you."], ["Do you speak my language?", "Slowly, with my hands."]]
  });
  G.chat('x_news', {
    early: [["New foot in mud.", "How many toe?"], ["Big tree fall.", "Me know. Me near."], ["Bear gone.", "Gone where?"], ["Hill say my name.", "How it know?"], ["Fish back in river.", "Me back in river."],
      ["Water taste new.", "Fish wash."], ["Me find honey tree.", "Where? Say low."], ["Something eat my nut.", "Me. Good nut."], ["Big bird take fish.", "My fish?"], ["Duck walk in row. Nine.", "Nine? Who count?"],
      ["Thing happen. Me there.", "Thing always find you."], ["Stone roll down hill.", "Who push?"], ["River eat path.", "River full now?"], ["Me make new thing.", "Me stand back."], ["Big noise behind hill.", "Hill hungry."],
      ["New smell by rock.", "Good smell or run smell?"], ["Old tree make noise.", "Old me make noise."], ["Bird move home.", "Bird ask tree?"], ["Me have news.", "Good one first."], ["Me find cave.", "Who in it?"],
      ["Deer jump over me.", "You look like log."], ["Me see track. Big.", "It go other way? Good."], ["Tree have face.", "Same face as you."], ["Me have new word.", "Say it. Hm. No."], ["Moon look at me.", "Moon look at all."],
      ["Me dream big fish.", "That not news. That hunger."], ["Crow say something.", "Crow always say."], ["Frog come back.", "Frog never go. Frog wait."]],
    old: [["Somebody has borrowed the ladder.", "Then somebody is still on the roof."], ["I have good news and bad news.", "Which one is about my goat?"], ["Have you heard?", "I have. Tell me anyway."],
      ["They say the river will rise.", "It always says that."], ["Somebody heard wolves last night.", "Did they ask for anybody?"], ["A trader is on the way, they say.", "Hide the good cheese."],
      ["Somebody wants to dig a ditch to the sea.", "Has the sea asked for one?"], ["The old oak came down.", "My name was in it."], ["Your cow is in the pond.", "Is she swimming or sulking?"],
      ["My uncle says he smells rain.", "That is the goat."], ["The children have chosen a leader.", "Does this one listen?"], ["They are going to count us.", "Then I will wash."],
      ["The miller's cow had her calf.", "And whose ears does it have?"], ["They say there is copper in the hill.", "Then it will get loud."], ["Somebody saw a fish as long as a door.", "How long was the evening?"],
      ["There is a new rooster.", "I know. We all know."], ["They want to paint the gate.", "Which color will we fight about?"], ["A goose has learned to open the gate.", "Then it will teach the others."],
      ["They have moved market day.", "And who tells my feet?"], ["Nothing has happened for three days.", "Do not say that so loudly."], ["The oldest one fell asleep at the meeting.", "For or against?"],
      ["They have caught the fox.", "Or a fox."], ["There is a new song going around.", "Does it have a second part?"], ["The mill roof has a second hole.", "The first one was lonely."],
      ["They want to build higher.", "Has anybody asked the wind?"], ["The old well has water again.", "It was only thinking."], ["They have found a stone with writing on it.", "What does it want?"],
      ["The new bread is out.", "That is news. The rest can wait."], ["My hen has laid an egg with two yolks.", "Does she know?"], ["They say the next winter will be hard.", "They said that about the bread."],
      ["Somebody dug up a ring.", "Does it fit anybody?"], ["Salt costs two sacks now.", "Then I will weep into the pot."], ["Somebody has stolen the scarecrow's coat.", "What is he wearing now?"],
      ["They are looking for somebody brave.", "Tell them that I have a cold."], ["There was a quarrel at the mill.", "Who ground whom?"]],
    late: [["They're naming a street after Grandma.", "Is it a steep one?"], ["The bakery's closing.", "For lunch. Say for lunch."], ["Nothing in the news today.", "Finally."],
      ["They want to tear down the old mill.", "Where will the owls go?"], ["He won the lottery.", "That explains the hat."], ["Did you see the paper?", "The dog saw it first."],
      ["Somebody walked to the coast in slippers.", "And came back?"], ["Prices are up again.", "So is my uncle. He's on the roof."], ["The statue's getting a new nose.", "Whose?"],
      ["They're putting in a new clock.", "What was wrong with the time?"], ["The library's open on Sundays now.", "There goes my excuse."], ["They've invented a quieter drum.", "What for?"],
      ["They found a cure.", "For what? I'll take one."], ["They're asking for volunteers.", "I heard you. I'm behind the tree."], ["The new bridge is nearly done.", "And the road to it?"],
      ["You'll never guess.", "Good. I hate guessing."], ["It says here we're happier than ever.", "Who did they ask?"], ["The clocks go forward tonight.", "Mine does that by itself."],
      ["There's a new word in the dictionary.", "Which one did they take out?"], ["The museum wants our old stove.", "We're still cooking on it."], ["I'm in the paper.", "Front or back?"],
      ["They've changed the timetable.", "My feet still know the old one."], ["Scientists say we sleep too little.", "Do they say when?"], ["They're closing the road for a week.", "The frogs will be pleased."],
      ["They've moved the meeting.", "Is that why I'm alone?"], ["They're counting the birds again.", "The birds are counting us."], ["The mayor fell off the stage.", "Was it in the program?"],
      ["The orchestra's short one violin.", "Don't look at me like that."], ["They found my wallet.", "How was it?"], ["Somebody swam across the whole bay.", "Was the boat broken?"],
      ["Page three is about our street.", "What did we do?"], ["My cousin's going into politics.", "What's he selling?"], ["Somebody paid a fortune for a chair.", "Can one sit on it?"],
      ["They want to plant trees downtown.", "Who's going to tell the pigeons?"], ["The crossword was wrong today.", "Was it, or were you?"]]
  });
})();
