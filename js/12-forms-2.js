/* Garden of Two — the homely, playful and clever half of the forms: things to wear and sleep on, toys, washing, telling the time.
   The fields are explained in design/FORMS.md. In the pictures 9, 8 and 7 are the material: light, middle, dark. */

/* The page loads 12-forms.js first. Node's tests and tools load files in alphabetical order, where "12-forms-2.js" comes before
   "12-forms.js", so there the list these forms go into has to be fetched first. */
if (!G.formItem && typeof require === 'function') require('./12-forms.js');

/* ------------------------------------------------------------------ warmth */
G.FORMS.hat = {
  name: 'hat', want: 'warmth', kind: 'wear', slot: 'head', warm: 1, fx: { warmth: 1 },
  mats: ['leaf', 'reed', 'bark', 'wool', 'leather', 'cloth'],
  uses: { '*': 2, cord: 1 }, with: ['bone_needle'], withFor: { leaf: ['rock_knife'], reed: ['rock_knife'], bark: ['rock_knife'], wool: ['pot'] },
  sparks: ['My nose has burned, peeled and burned again. It needs a little roof.', 'I work all day with one hand over my eyes. That leaves one hand for everything else.', 'Every drop that lands on my head knows the way down my back.'],
  does: 'Keeps sun and rain off the face.',
  how: 'The crown is shaped to the head first, then a wide brim is worked outward from it and its edge is bound so that it keeps its curve.',
  art: [
    '................',
    '................',
    '......9988......',
    '.....998888.....',
    '....99888887....',
    '....98888887....',
    '....98888w77....',
    '..99rrrqwxwp88..',
    '.999qqqqqwqp887.',
    '.99977777777887.',
    '.99888888888877.',
    '..988888888877..',
    '....77777777....',
    '................',
    '................',
    '................'
  ]
};
G.FORMS.cap = {
  name: 'cap', want: 'warmth', kind: 'wear', slot: 'head', warm: 1, fx: { warmth: 1 },
  mats: ['fiber', 'hide', 'feather', 'leather', 'wool', 'cloth'],
  uses: { '*': 2, cord: 1 }, with: ['bone_needle'], withFor: { fiber: ['rock_knife'] },
  sparks: ['The wind goes in at one ear, looks around, and comes out at the other.', 'I am warm right up to the eyebrows. Above that it is still winter.', 'My ears are so cold that they feel like somebody else\u2019s.'],
  does: 'Keeps the ears and the top of the head warm.',
  how: 'The dome is built up from the crown to fit the skull closely, and two flaps are sewn on to cover the ears and tie under the chin.',
  art: [
    '................',
    '.......HF.......',
    '.......FD.......',
    '.....999888.....',
    '...9998888887...',
    '..999888888877..',
    '..988888888877..',
    '.HFHFFHFFHFFDFD.',
    '.FHFFHFFHFFDFDD.',
    '.9988KKKKKK8877.',
    '.9888......8877.',
    '.9887......8877.',
    '..977......777..',
    '...b........b...',
    '...b........b...',
    '................'
  ]
};
G.FORMS.mittens = {
  name: 'mittens', want: 'warmth', kind: 'goods', fx: { warmth: 1 },
  mats: ['fiber', 'hide', 'leather', 'wool', 'cloth', 'rubber'],
  uses: { '*': 2, cord: 1 }, with: ['bone_needle'], withFor: { fiber: ['rock_knife'], rubber: ['pot'] }, atFor: { rubber: 'campfire' },
  sparks: ['My hands live in my armpits now. It is warm in there, but they get no work done.', 'Fingers are like people. Put them all together and they keep each other warm.', 'I did not drop it. My hands were so cold that they forgot they were holding it.'],
  does: 'Warm hands that can still hold a load.',
  how: 'A hand is traced twice, the two halves are joined together around the edge, and only the thumb gets a room of its own.',
  art: [
    '................',
    '..........99....',
    '.........9988...',
    '....998..9887...',
    '...99887K9887...',
    '...98887K9887.8.',
    '.9.98887K988788.',
    '.9998887K988887.',
    '.9988887K98877..',
    '..988887K9887...',
    '...88877Krrqp...',
    '...88877KwEwe...',
    '...rrqqpKrrqp...',
    '...wEwEe........',
    '...rrqqp........',
    '................'
  ]
};
G.FORMS.blanket = {
  name: 'blanket', want: 'warmth', kind: 'goods', fx: { warmth: 2 },
  mats: ['leaf', 'bark', 'hide', 'feather', 'wool', 'cloth'],
  uses: { '*': 3, cord: 1 }, with: ['bone_needle'], withFor: { bark: ['rock_knife'], wool: ['spindle'] }, atFor: { wool: 'loom' },
  sparks: ['I sleep curled up in a ball, and in the morning I am still shaped like one.', 'The side I lie on is warm. The side facing the sky would like to be warm too.', 'All night I tug at something warm that is not there.'],
  does: 'Warm from chin to toes, all night long.',
  how: 'Narrow strips are joined side by side until they cover a sleeper from chin to toes, and the edge is stitched over so it cannot fray.',
  art: [
    '................',
    '................',
    '................',
    '..bbb...........',
    '.bbbbb.9998..98.',
    '.bbSSSw98888898.',
    '.bSSbbw98888888.',
    '.bSSSSwqrrqqrqp.',
    '.wsSSswE8888888.',
    '.wwEEEwEqrrqqrp.',
    '.EEEeeeE8888877.',
    '.eeeeee77777777.',
    '.......7.7.7.7..',
    '................',
    '................',
    '................'
  ]
};
G.FORMS.scarf = {
  name: 'scarf', want: 'warmth', kind: 'goods', fx: { warmth: 1 },
  mats: ['hide', 'feather', 'wool', 'cloth'],
  uses: { '*': 2, cord: 1 }, with: ['bone_needle'], withFor: { wool: ['spindle'] }, atFor: { wool: 'loom' },
  sparks: ['There is a gap between my chin and my clothes, and the winter knows about it.', 'I walk with my shoulders up around my ears, and people ask me what is wrong.', 'I swallowed a piece of the wind this morning and I can still feel it going down.'],
  does: 'Closes the cold gap under the chin.',
  how: 'A narrow strip is made about as long as its owner is tall, so that it goes around the neck twice, and its ends are left as a fringe.',
  art: [
    '................',
    '................',
    '...9999888887...',
    '..997777777887..',
    '.998KKKKKKKK887.',
    '.9988KKKKKK8877.',
    '.99998888888877.',
    '..999988888777..',
    '...K99887KK.....',
    '...899887K87....',
    '...rrrqqpKrqp...',
    '...wwEEeeKwEe...',
    '...rrrqqpKrqp...',
    '...998877K8.7...',
    '...9.8.7........',
    '................'
  ]
};
G.FORMS.foot_warmer = {
  name: 'foot warmer', want: 'warmth', kind: 'goods', fx: { warmth: 1 },
  mats: ['clay', 'plank', 'copper', 'bronze', 'iron'],
  uses: { '*': 2, clay: 1, ash: 1 }, with: ['rock_knife'], withFor: { plank: ['saw'], copper: ['stone'], bronze: ['crucible'], iron: ['iron_tools'] },
  atFor: { clay: 'campfire', copper: 'smelter', bronze: 'smelter', iron: 'forge' }, needs: ['campfire'],
  sparks: ['By the fire my knees are roasting, and my toes have not heard the news yet.', 'Why does the fire never come to me? I always have to go to the fire.', 'I put my feet closer and closer until I smelled something. It was me.'],
  does: 'Toes thaw over a small box of embers.',
  how: 'A box with holes in its lid holds a clay dish of embers bedded in ash, and the heat rises through the holes to the feet resting on top.',
  art: [
    '................',
    '.....SS..SS.....',
    '...S.SS..SS.S...',
    '.S.SsSS..SSsS.S.',
    '.SsSsSs..SSsSsS.',
    '.SSSSSs..SSSSSs.',
    '..SSSs....SSSs..',
    '..SSss....SSss..',
    '.99999999988888.',
    '.77777777777777.',
    '.98888888888887.',
    '.98xv8xv8xv8xv7.',
    '.98vu8vu8vu8vu7.',
    '.98888888888877.',
    '..777777777777..',
    '................'
  ]
};
G.FORMS.curtain = {
  name: 'curtain', want: 'warmth', kind: 'goods', fx: { warmth: 1 },
  mats: ['fiber', 'reed', 'hide', 'wool', 'cloth', 'plastic'],
  uses: { '*': 3, stick: 1 }, with: ['bone_needle'], withFor: { fiber: ['rock_knife'], reed: ['rock_knife'], wool: ['spindle'], plastic: ['sewing_machine'] }, atFor: { wool: 'loom' }, needs: ['lean_to'],
  sparks: ['The sun walks in every morning and sits down right on my eyelids.', 'Anybody who goes by can watch me sleep with my mouth open.', 'The wind comes in, goes through all my things and leaves again without a word.'],
  does: 'Keeps wind, sun and curious eyes outside.',
  how: 'Lengths wider than the opening are hung from a pole above it, so that they fall in folds and leave no gap for the wind.',
  art: [
    '................',
    '.eddddddddddddc.',
    '..987987987987..',
    '..987987987987..',
    '..987987.87987..',
    '..98798...7987..',
    '..9879....9877..',
    '..987......987..',
    '..rqq......rqp..',
    '..987......987..',
    '..9887....9887..',
    '..9877....9877..',
    '..9877....9877..',
    '..9877....9877..',
    '................',
    '................'
  ]
};

/* ------------------------------------------------------------------ rest */
G.FORMS.pillow = {
  name: 'pillow', want: 'rest', kind: 'goods', fx: { rest: 1 },
  mats: ['fiber', 'hide', 'feather', 'wool', 'cloth', 'rubber'],
  uses: { '*': 3, cord: 1 }, with: ['bone_needle'], withFor: { fiber: ['rock_knife'], rubber: ['pot'] }, atFor: { rubber: 'campfire' },
  sparks: ['My arm always falls asleep before the rest of me does.', 'All night I turn my head from side to side, looking for the soft part of the ground.', 'I woke up with twigs printed on my cheek, and nobody said a word about it.'],
  does: 'Gives the arm the night off.',
  how: 'A cover is sewn shut on three sides, stuffed until it is plump and springy, and then closed along the last side.',
  art: [
    '................',
    '................',
    '................',
    '.99..999988..87.',
    '.99999999888887.',
    '..999o998o88n7..',
    '..999o988o88n7..',
    '.999o988o888n87.',
    '.998o888o888n87.',
    '.988n888n88n877.',
    '..88n888n88n77..',
    '..888888888777..',
    '.88888777777777.',
    '.77..777777..77.',
    '................',
    '................'
  ]
};
G.FORMS.hammock = {
  name: 'hammock', want: 'rest', kind: 'goods', fx: { rest: 1 },
  mats: ['fiber', 'bark', 'hide', 'cloth', 'plastic'],
  uses: { '*': 3, cord: 2 }, with: ['rock_knife'], withFor: { hide: ['bone_needle'], cloth: ['bone_needle'], plastic: ['iron_tools'] },
  sparks: ['There is a root under my back. I move over, and there is its brother.', 'The spider sleeps in the air, and no ant ever walks across her face.', 'I slept in a tree and it was wonderful, up to the moment when it was not.'],
  does: 'A swaying bed, out of reach of ants and damp.',
  how: 'A long net or sheet is gathered at both ends onto strong cords, which are tied to two trees so that the middle hangs free.',
  art: [
    '................',
    '.hih........ihh.',
    '.ihg........hhg.',
    '.d............c.',
    '.d...bbb......c.',
    '.dE.bbSSs....Ec.',
    '.d99bSbbS...88c.',
    '.d.999SSs..888c.',
    '.d.9999888888.c.',
    '.d..99888888..c.',
    '.d..88888887..c.',
    '.d...888877...c.',
    '.d...7.7.7....c.',
    '.d............c.',
    '.hh..........gg.',
    '................'
  ]
};
G.FORMS.stool = {
  name: 'stool', want: 'rest', kind: 'goods', fx: { rest: 1 },
  mats: ['stick', 'reed', 'hide', 'leather', 'plastic'],
  uses: { '*': 1, stick: 3, cord: 1 }, with: ['hand_axe'], withFor: { plastic: ['iron_tools'] }, atFor: { plastic: 'forge' },
  sparks: ['When I stand up from my work, my knees crack so loudly that the birds fly off.', 'I sat on the wet ground, and now I have to walk home backward.', 'The ground is a long way down, and by evening it is farther still.'],
  does: 'A dry seat that goes where the work goes.',
  how: 'Three legs are fitted under a small round seat, because three feet always stand steady, even where the ground is not level.',
  art: [
    '................',
    '................',
    '....99999888....',
    '..999998888888..',
    '..999888888887..',
    '..788888888877..',
    '...7777777777...',
    '...dc..dc..cb...',
    '...dc..dc..cb...',
    '..dcb..dc..dcb..',
    '..dc...dc...cb..',
    '..dc...dc...cb..',
    '.dcb...dc...dcb.',
    '.dc....dc....cb.',
    '.......dc.......',
    '................'
  ]
};
G.FORMS.bench = {
  name: 'bench', want: 'rest', kind: 'place', w: 2, h: 1, look: 'garden', fx: { rest: 1 },
  mats: ['stone', 'plank', 'iron', 'steel', 'plastic'],
  uses: { '*': 5 }, with: ['digging_stick'], withFor: { plank: ['saw'], iron: ['iron_tools'], steel: ['iron_tools'], plastic: ['iron_tools'] }, atFor: { iron: 'forge', steel: 'forge', plastic: 'forge' },
  sparks: ['The finest view of all is exactly where there is nothing to sit on.', 'We meant to say good night, and we are still standing here talking.', 'It is easier to say a hard thing side by side than face to face.'],
  does: 'Room for three to sit and watch the day.',
  how: 'A long seat is laid across sturdy supports near each end, and a back is added so that people can lean there and talk.',
  art: [
    '................',
    '................',
    '................',
    '.........oon....',
    '..98....vlnnm...',
    '..999999wonm88..',
    '..988888888887..',
    '..98.98..87.87..',
    '..98.98..87.87..',
    '.99999999999988.',
    '.99988888888887.',
    '.77777777777777.',
    '.98..........87.',
    '.98..........87.',
    '.98..........87.',
    '................'
  ]
};
G.FORMS.rug = {
  name: 'rug', want: 'rest', kind: 'goods', fx: { rest: 1 },
  mats: ['fiber', 'reed', 'bark', 'wool', 'cloth', 'plastic'],
  uses: { '*': 4 }, with: ['rock_knife'], withFor: { wool: ['spindle'], cloth: ['bone_needle'], plastic: ['iron_tools'] }, atFor: { wool: 'loom', plastic: 'loom' }, needs: ['lean_to'],
  sparks: ['Whoever gets up first finds out how cold the floor is. It is always me.', 'I swept out the dirt, and underneath it there was more dirt.', 'My feet and the floor have not been on good terms since autumn.'],
  does: 'A soft, warm floor for bare feet.',
  how: 'Strands are passed over and under each other in tight rows, beaten close together, and tied off at the ends as a fringe.',
  art: [
    '................',
    '................',
    '................',
    '..E.E.E.E.E.E...',
    '..999999999988..',
    '..9rrrrrrrrqq8..',
    '..9r888xx888q8..',
    '.98r88xmmx88q87.',
    '.98r8xmrrmx8q87.',
    '.98r88xmmx88q87.',
    '.98r888xx888q87.',
    '.98qqqqqqqqqq77.',
    '.98888888888877.',
    '.E.E.E.E.E.E.E..',
    '................',
    '................'
  ]
};
G.FORMS.cradle = {
  name: 'cradle', want: 'rest', kind: 'goods', fx: { rest: 1 },
  mats: ['reed', 'bark', 'hide', 'stick', 'iron', 'plastic'],
  uses: { '*': 3, cord: 1 }, with: ['rock_knife'], withFor: { hide: ['bone_needle'], stick: ['hand_axe'], iron: ['iron_tools'], plastic: ['iron_tools'] }, atFor: { iron: 'forge', plastic: 'forge' },
  sparks: ['Nobody small has ever fallen asleep because they were told to.', 'The branch rocks in the wind, and the little birds on it sleep right through.', 'When somebody small comes along, they will want rocking, and I will want sleep.'],
  does: 'Rocks a little one to sleep at the push of a foot.',
  how: 'A small bed is fixed across two curved runners, so that a light push sets it rocking and it always settles level again.',
  art: [
    '................',
    '................',
    '...9999.........',
    '..998888........',
    '.998888KK.......',
    '.98888KSSS......',
    '.9888KSbbSwo....',
    '.9888KSSSswooo..',
    '.99999999999998.',
    '.98888888888887.',
    '.98878878878877.',
    '..888888888877..',
    '.c..77777777..b.',
    '.dc..dc..cb..cb.',
    '..dccccccccccb..',
    '................'
  ]
};
G.FORMS.chair = {
  name: 'chair', want: 'rest', kind: 'goods', fx: { rest: 1 },
  mats: ['stick', 'reed', 'iron', 'steel', 'plastic'],
  uses: { '*': 4 }, with: ['hand_axe'], withFor: { reed: ['rock_knife'], iron: ['iron_tools'], steel: ['iron_tools'], plastic: ['iron_tools'] }, atFor: { iron: 'forge', steel: 'forge', plastic: 'forge' },
  sparks: ['Leaning back is the best part of sitting, right up until I fall over.', 'I hold my back up all day. In the evening I want something to hold it up for me.', 'The old tree is wonderful to lean on, but nobody will help me carry it home.'],
  does: 'Holds up a tired back at the end of the day.',
  how: 'The two back legs run on up past the seat to carry a backrest, which leans a little so that a tired back can sink into it.',
  art: [
    '................',
    '.....999988.....',
    '....98888887....',
    '....98.87.87....',
    '....98.87.87....',
    '....98.87.87....',
    '....98.87.87....',
    '....98888887....',
    '...9999999988...',
    '..999988888887..',
    '..988888888877..',
    '..777777777777..',
    '..98.7....7.87..',
    '..98.7....7.87..',
    '..98........87..',
    '................'
  ]
};
G.FORMS.table = {
  name: 'table', want: 'rest', kind: 'goods', fx: { rest: 1 },
  mats: ['stone', 'plank', 'bronze', 'glass', 'steel', 'plastic'],
  uses: { '*': 4 }, with: ['hand_axe'], withFor: { plank: ['saw'], bronze: ['crucible'], glass: ['crucible'], steel: ['iron_tools'], plastic: ['iron_tools'] }, atFor: { bronze: 'smelter', glass: 'forge', steel: 'forge', plastic: 'forge' },
  sparks: ['I put my supper down for one moment, and the ants were quicker than I was.', 'My food is down there and my mouth is up here, and my back has to do the rest.', 'Where did I put it? I put it down. Down is a very big place.'],
  does: 'Lifts meals and work up out of the dirt.',
  how: 'A flat top is laid over legs of equal length, and braces between the legs keep it from swaying when somebody leans on it.',
  art: [
    '................',
    '......hh........',
    '.....rrgxxv.....',
    '.....rqqxvv.....',
    '....cddddccb....',
    '..99bccccccb88..',
    '.99999bbbb88888.',
    '.99999888888887.',
    '.88888888888877.',
    '.77777777777777.',
    '..98.7....7.87..',
    '..98.7....7.87..',
    '..98.7....7.87..',
    '..98........87..',
    '..98........87..',
    '................'
  ]
};

/* ------------------------------------------------------------------ joy */
G.FORMS.rattle = {
  name: 'rattle', want: 'joy', kind: 'goods', fx: { joy: 1 },
  mats: ['hide', 'bark', 'reed', 'clay', 'bronze', 'plastic'],
  uses: { '*': 1, stone: 1, cord: 1 }, with: ['rock_knife'], withFor: { hide: ['bone_needle'], bronze: ['crucible'], plastic: ['iron_tools'] }, atFor: { clay: 'campfire', bronze: 'smelter', plastic: 'forge' },
  sparks: ['A dry seed pod shook by my ear, and my feet started without me.', 'Pebbles in my fist sound like small rain. I have been raining all morning.', 'When somebody is sad, we make foolish noises at them. I could make a better one.'],
  does: 'Keeps the beat and cheers up small criers.',
  how: 'A few pebbles are sealed inside a hollow head, and a handle is bound on tightly with cord so that it can be shaken hard.',
  art: [
    '................',
    '.......99998....',
    '..x...9998888...',
    '.x...999888888..',
    '.....998888887..',
    '.....xqxqxqxqx..',
    '.....888888887..',
    '.....888888877..',
    '......8888777...',
    '.....Ed7777...x.',
    '....Edb......x..',
    '...Edb..........',
    '.98db...........',
    '.9.7............',
    '.887............',
    '................'
  ]
};
G.FORMS.whistle = {
  name: 'whistle', want: 'joy', kind: 'goods', fx: { joy: 1 },
  mats: ['bone', 'reed', 'stick', 'clay', 'steel', 'plastic'],
  uses: { '*': 1, cord: 1 }, with: ['rock_knife'], withFor: { steel: ['iron_tools'], plastic: ['iron_tools'] }, atFor: { clay: 'campfire', steel: 'forge', plastic: 'forge' },
  sparks: ['The wind found a little hole and sang through it. I could be the wind.', 'I shout across the river, and my voice falls in halfway.', 'How does a bird no bigger than my thumb manage to wake the whole valley?'],
  does: 'One bright note that carries farther than a shout.',
  how: 'A narrow slit leads the breath onto a sharp edge cut in the side, where the air flutters so quickly that it sings.',
  art: [
    '................',
    '.........x......',
    '......x..x..x...',
    '.......x...x....',
    '................',
    '.9999999K99988..',
    '.98888887K88887.',
    '.98888888888887.',
    '.77777798888887.',
    '......988KK8887.',
    '......988KK8877.',
    '......888888877.',
    '.......8888777..',
    '........7777....',
    '................',
    '................'
  ]
};
G.FORMS.spinning_top = {
  name: 'spinning top', want: 'joy', kind: 'goods', fx: { joy: 1 },
  mats: ['stick', 'bone', 'clay', 'stone', 'steel', 'plastic'],
  uses: { '*': 1, cord: 1 }, with: ['rock_knife'], withFor: { stone: ['hand_axe'], steel: ['iron_tools'], plastic: ['iron_tools'] }, atFor: { clay: 'campfire', steel: 'forge', plastic: 'forge' },
  sparks: ['I twirled an acorn on its point and it danced. That was forty acorns ago.', 'That little thing stands up as long as it keeps busy. I know how it feels.', 'Something small went round and round on one toe, and nobody could look away.'],
  does: 'Dances on one toe until it gets dizzy.',
  how: 'The body is shaped evenly all the way around and given a hard, narrow tip, since any lopsided spot would make it wobble.',
  art: [
    '................',
    '.......98.......',
    '.......98.......',
    '......9887......',
    '....99888887....',
    '..999888888887..',
    '.rrrrrqqqqqqppp.',
    '.99888888888877.',
    '.xxxvvvvvvvvuuu.',
    '..988888888877..',
    '...9888888877...',
    '.....988877.....',
    '......9877......',
    '..ww...87...ww..',
    '.......7........',
    '................'
  ]
};
G.FORMS.kite = {
  name: 'kite', want: 'joy', kind: 'goods', fx: { joy: 1 },
  mats: ['leaf', 'cloth', 'paper', 'plastic'],
  uses: { '*': 2, stick: 1, cord: 1 }, with: ['rock_knife'], withFor: { cloth: ['bone_needle'] },
  sparks: ['The wind took something light out of my hand. I was not angry, I was jealous.', 'If I keep hold of one end, the wind may have the other.', 'My feet have never once left the ground for long. Something of mine ought to.'],
  does: 'Lets you hold the wind by a string.',
  how: 'Two light sticks are tied in a cross, the sail is stretched over them, and a long tail is added to keep it steady in the wind.',
  art: [
    '................',
    '.........9b.....',
    '........99b8....',
    '.......999b88...',
    '......9999b888..',
    '.....99999b8888.',
    '.....bbbbbbbbbb.',
    '......8888b777..',
    '......8888b777..',
    '.......888b77...',
    '.......888b77...',
    '........88b7....',
    '.rr.xx..88b7....',
    '..rr..x..8b.....',
    '.rr.rr.xxb......',
    '................'
  ]
};
G.FORMS.mask = {
  name: 'mask', want: 'joy', kind: 'goods', fx: { joy: 1 },
  mats: ['bark', 'stick', 'clay', 'leather', 'paper', 'plastic'],
  uses: { '*': 1, flower: 1, stick: 1 }, with: ['rock_knife'], withFor: { leather: ['pot'], paper: ['pot'], plastic: ['iron_tools'] }, atFor: { clay: 'campfire', plastic: 'forge' },
  sparks: ['If nobody knew it was me, I would dance so much better.', 'I pulled a face at the pool, and somebody much more interesting looked back.', 'When I tell the one about the deer, they all look at me instead of the deer.'],
  does: 'Lets a shy dancer be someone else for a song.',
  how: 'It is shaped to fit over a face, holes are cut where the eyes look out, and it is painted and fixed to a stick to hold it up.',
  art: [
    '................',
    '....999888......',
    '..9999988888....',
    '.99xx9888xx87...',
    '.9x99x88x88x7...',
    '.99..8998..87...',
    '.98..8997..87...',
    '.988889778887...',
    '.9CC888888CC7...',
    '..88K8888K87....',
    '..888KKKK887c...',
    '...88888877dcb..',
    '.....7777...dcb.',
    '.............dc.',
    '..............b.',
    '................'
  ]
};
G.FORMS.swing = {
  name: 'swing', want: 'joy', kind: 'place', w: 2, h: 1, look: 'garden', fx: { joy: 1 },
  mats: ['stick', 'hide', 'cloth', 'rubber', 'plastic'],
  uses: { '*': 1, log: 3, cord: 2 }, with: ['hand_axe'], withFor: { hide: ['bone_needle'], cloth: ['bone_needle'], rubber: ['pot'], plastic: ['iron_tools'] }, atFor: { rubber: 'campfire', plastic: 'forge' },
  sparks: ['I hung from a branch until my arms gave up. The rest of me wanted more.', 'Some days I want to go somewhere very fast and still be home.', 'I jumped off the bank, and for one moment I weighed nothing. Again, please.'],
  does: 'Flying, with a safe way back.',
  how: 'Two cords of exactly the same length hang from a beam on strong posts and carry a seat, high enough for feet to clear the grass.',
  art: [
    '................',
    '.eeddddddddddcc.',
    '.ccccccccccccbb.',
    '.dcb.E....E.dcb.',
    '.dcb.E....E.dcb.',
    '.dc..E....E..cb.',
    '.dc..E....E..cb.',
    '.dc..E....E..cb.',
    '.dc..E....E..cb.',
    '.dc.99999888.cb.',
    '.dc.88888887.cb.',
    '.dc.77777777.cb.',
    '.dc..........cb.',
    '.dcb........dcb.',
    '.hhg.i....h.hhg.',
    '................'
  ]
};
G.FORMS.puppet = {
  name: 'puppet', want: 'joy', kind: 'goods', fx: { joy: 1 },
  mats: ['stick', 'hide', 'clay', 'cloth', 'wool', 'plastic'],
  uses: { '*': 2, cord: 2 }, with: ['rock_knife'], withFor: { hide: ['bone_needle'], cloth: ['bone_needle'], wool: ['bone_needle'], plastic: ['iron_tools'] }, atFor: { clay: 'campfire', plastic: 'forge' },
  sparks: ['I made my hand talk, and everybody answered the hand.', 'Some things I would never say out loud. Somebody small and silly could say them.', 'My shadow does everything I do, and it gets all the laughs.'],
  does: 'Says what its owner is too polite to say.',
  how: 'Head, arms and legs are made as loose pieces, jointed so that they swing freely, and each hangs on its own string from a crossbar.',
  art: [
    '................',
    '..cddddddddddb..',
    '..E....cb....E..',
    '..E..99888...E..',
    '..E.9988888..E..',
    '..E.9K888K7..E..',
    '..E.988r887..E..',
    '..E..88887...E..',
    '..99..87...887..',
    '...98nnnnm887...',
    '....8onxnm7.....',
    '.....onnnm......',
    '.....E...E......',
    '.....98.87......',
    '....rrq.rrq.....',
    '................'
  ]
};
G.FORMS.ball = {
  name: 'ball', want: 'joy', kind: 'goods', fx: { joy: 1 },
  mats: ['reed', 'hide', 'leather', 'wool', 'rubber', 'plastic'],
  uses: { '*': 2, cord: 1 }, with: ['bone_needle'], withFor: { reed: ['rock_knife'], wool: ['pot'], rubber: ['pot'], plastic: ['iron_tools'] }, atFor: { rubber: 'campfire', plastic: 'forge' },
  sparks: ['We kicked a round fruit about until dark, and then nobody wanted to eat it.', 'Somebody threw it, I caught it, and I cannot explain why that felt so good.', 'It got away from me down the hill, and I have never run so fast in my life.'],
  does: 'Turns any patch of grass into a game.',
  how: 'Strips or panels are wrapped and fastened around a light core, and it is turned a little each time so that it comes out round.',
  art: [
    '................',
    '................',
    '.....9999rr.....',
    '...99999rrqq8...',
    '..99w99rrqqEE8..',
    '..99999rqqEE88..',
    '.99998rrqEE8887.',
    '.99988rrqEE8887.',
    '.99888rrqEE8877.',
    '.98888rrqEE8877.',
    '..88888rqqEE77..',
    '..88888rrqqEE7..',
    '...88888rrqq7...',
    '.....8887qq.....',
    '................',
    '................'
  ]
};
G.FORMS.marbles = {
  name: 'marbles', want: 'joy', kind: 'goods', fx: { joy: 1 },
  mats: ['clay', 'stone', 'glass', 'steel'],
  uses: { '*': 2 }, with: [], withFor: { stone: ['quern'], glass: ['crucible'], steel: ['iron_tools'] }, atFor: { clay: 'campfire', glass: 'forge', steel: 'forge' }, needs: ['toy'],
  sparks: ['One little round thing hit another and went click, and now I have to win.', 'I drew a ring in the dirt. Whatever rolls out of it is mine. Those are the rules.', 'I have carried this smooth little thing about for days, and I cannot say why.'],
  does: 'A whole game that fits in one hand.',
  how: 'Small lumps are rolled and ground between two flat surfaces, turning every which way, until no corner is left on them.',
  art: [
    '................',
    '......9998......',
    '.....9w8887.....',
    '.....98ii87.....',
    '.....8iih87.....',
    '.....8hh877.....',
    '......7777......',
    '...999..........',
    '..9w888...998...',
    '.9w8nn87.9w887..',
    '.988nnm7.98vv7..',
    '.88nmm87.8vuu7..',
    '..88877..88877..',
    '...777....777...',
    '................',
    '................'
  ]
};
G.FORMS.bracelet = {
  name: 'bracelet', want: 'joy', kind: 'goods', fx: { joy: 1 },
  mats: ['shell', 'bone', 'leather', 'copper', 'glass', 'plastic'],
  uses: { '*': 2 }, with: ['rock_knife'], withFor: { leather: ['bone_needle'], copper: ['stone'], glass: ['crucible'], plastic: ['iron_tools'] }, atFor: { copper: 'smelter', glass: 'forge', plastic: 'forge' },
  sparks: ['My hands do all the work, and nobody ever tells them they look nice.', 'I tied a flower round my wrist and worked twice as well. By noon it had wilted.', 'I want to give something that stays on, even when we are far apart.'],
  does: 'A bit of shine for hardworking hands.',
  how: 'A ring is made just wide enough to slip over a folded hand, and its inside is rubbed smooth so that it does not scratch the wrist.',
  art: [
    '................',
    '................',
    '....77777777....',
    '..777777777777..',
    '.977........787.',
    '.98..........87.',
    '.98..........87.',
    '.998........887.',
    '.99998....88887.',
    '.98x8999888x877.',
    '.9x8x8onn8x8x77.',
    '..98x8nnm8x877..',
    '...8888888877...',
    '.....777777.....',
    '................',
    '................'
  ]
};
G.FORMS.brooch = {
  name: 'brooch', want: 'joy', kind: 'goods', fx: { joy: 1 },
  mats: ['bone', 'shell', 'bronze', 'glass', 'plastic'],
  uses: { '*': 1, resin: 1 }, with: ['rock_knife'], withFor: { bronze: ['crucible'], glass: ['crucible'], plastic: ['iron_tools'] }, atFor: { bronze: 'smelter', glass: 'forge', plastic: 'forge' },
  sparks: ['My clothes slide off my shoulder exactly when both my hands are full.', 'A shiny beetle sat on my chest half the day. I was sorry when it left.', 'The thorn holds my clothes shut, and every so often it holds me too.'],
  does: 'Pins clothes shut and looks fine doing it.',
  how: 'A drop of resin is set in a decorated face, and a long pin on the back goes through two folds of clothing and catches in a hook.',
  art: [
    '................',
    '.onnn......nmmm.',
    '.nonnn....nnmml.',
    '.nnonnn99nnmmnl.',
    '.nnno999988mnnl.',
    '.nnn99x88x87nnl.',
    '.nnn9x8rs8x7nnl.',
    '.nnn988rq887nnl.',
    '.nnn988qq887nnl.',
    '.nnn8x8888x7nnl.',
    '.nnnm8x88x7mnnl.',
    '.nnmnn8877nnmnl.',
    '.nnmnnmnnmnnmnl.',
    '.nmnnnmnnmnnnml.',
    '..mmmmmmmmmmml..',
    '................'
  ]
};
G.FORMS.banner = {
  name: 'banner', want: 'joy', kind: 'goods', fx: { joy: 1 },
  mats: ['hide', 'feather', 'cloth', 'paper', 'plastic'],
  uses: { '*': 2, stick: 1, flower: 1 }, with: ['bone_needle'], withFor: { paper: ['rock_knife'], plastic: ['sewing_machine'] },
  sparks: ['It is a good day, and nothing here looks any different from yesterday. It should.', 'The wind has pushed me around all day. It may as well wave something.', 'I looked for home from the top of the hill and could not find it for the trees.'],
  does: 'Tells the whole valley that this is home.',
  how: 'The top edge is fastened along a crossbar, a sign is painted on, large enough to make out from far away, and the foot hangs free.',
  art: [
    '................',
    '.edddddddddddcb.',
    '..999998888887..',
    '..999888888887..',
    '..988v8vv8v887..',
    '..9888xxxx8887..',
    '..98vxxXXxxv87..',
    '..988xXXXXx887..',
    '..988xXXXXx887..',
    '..98vxxXXxxv87..',
    '..9888xxxx8887..',
    '..988v8vv8v877..',
    '..988888888877..',
    '..98887..88877..',
    '..987......877..',
    '................'
  ]
};

/* ------------------------------------------------------------------ health */
G.FORMS.comb = {
  name: 'comb', want: 'health', kind: 'goods', fx: { health: 1 },
  mats: ['bone', 'stick', 'shell', 'bronze', 'rubber', 'plastic'],
  uses: { '*': 1 }, with: ['rock_knife'], withFor: { bronze: ['crucible'], rubber: ['pot'], plastic: ['iron_tools'] }, atFor: { bronze: 'smelter', rubber: 'campfire', plastic: 'forge' },
  sparks: ['I found a twig in my hair today. I believe it has been there since spring.', 'I pulled the knots out with my fingers. Now I have knots, and less hair.', 'Something is taking a walk on my head, and it did not ask.'],
  does: 'Takes out knots, twigs and small guests.',
  how: 'A flat piece is cut into a row of narrow teeth, and each tooth is rubbed smooth so that it slides through hair without scratching.',
  art: [
    '................',
    '................',
    '....99999888....',
    '..999999888888..',
    '.99988888888887.',
    '.99n88n88n88n87.',
    '.98888888888887.',
    '.77777777777777.',
    '.98.8.8.8.8.8.7.',
    '.98.8.8.8.8.8.7.',
    '.98.8.8.8.8.8.7.',
    '.98.8.8.8.8.8.7.',
    '.98.8.8.8.8.8.7.',
    '.8..7.7.7.7.7.7.',
    '................',
    '................'
  ]
};
G.FORMS.tub = {
  name: 'tub', want: 'health', kind: 'place', w: 2, h: 1, look: 'pool', fx: { health: 2 },
  mats: ['clay', 'stone', 'plank', 'copper', 'iron', 'plastic'],
  uses: { '*': 6 }, with: ['digging_stick'], withFor: { stone: ['stone_pick'], plank: ['saw'], copper: ['stone'], iron: ['iron_tools'], plastic: ['iron_tools'] },
  atFor: { clay: 'kiln', copper: 'smelter', iron: 'forge', plastic: 'forge' }, needs: ['pot'],
  sparks: ['I would like to get clean just once without a fish watching.', 'The river washes me very well, but it has never once been warm.', 'The sun had warmed a puddle. I put one foot in, and I nearly moved in.'],
  does: 'A long, warm soak, far from the cold river.',
  how: 'The hollow is made as long as a person sitting down, its walls are smoothed inside, and every seam is closed tight to hold the water.',
  art: [
    '................',
    '................',
    '.....O....w.....',
    '....OwO.........',
    '.....O..ww.OO...',
    '...wwOwwwwwwO...',
    '..wwwwwOOwwwwO..',
    '.99OwwOoooOww88.',
    '.9999oonnno8888.',
    '.88999999888887.',
    '..988888888887..',
    '..988888888877..',
    '..988888888877..',
    '...8888888777...',
    '...77......77...',
    '................'
  ]
};
G.FORMS.crutch = {
  name: 'crutch', want: 'health', kind: 'goods', fx: { health: 1 },
  mats: ['stick', 'iron', 'steel', 'plastic'],
  uses: { '*': 2, hide: 1, cord: 1 }, with: ['hand_axe'], withFor: { iron: ['iron_tools'], steel: ['iron_tools'], plastic: ['iron_tools'] }, atFor: { iron: 'forge', steel: 'forge', plastic: 'forge' },
  sparks: ['I have one good foot and a very long way home.', 'My ankle has swollen up like a fig, and the berries will not come to me.', 'I leaned on a friend all the way back. Kind, but the wrong height.'],
  does: 'Carries the weight while a leg mends.',
  how: 'It is cut to reach from the armpit to the ground, with a padded rest on top and a grip set where the hand falls naturally.',
  art: [
    '................',
    '..wwwEEe..onnm..',
    '.wEEEEEEd.onnm..',
    '..98..87..nnmm..',
    '..98..87..SSss..',
    '..98..87..wwEE..',
    '..9ccc87..EEww..',
    '..9bbb87..wwEE..',
    '..98..87..EEwwE.',
    '..998887.wwEEww.',
    '...9887..EwwESS.',
    '....97...wEEwSs.',
    '....97..........',
    '....97..........',
    '....55..........',
    '................'
  ]
};
G.FORMS.brush = {
  name: 'brush', want: 'health', kind: 'goods', fx: { health: 1 },
  mats: ['stick', 'bone', 'reed', 'bronze', 'plastic'],
  uses: { '*': 1, fiber: 1, pitch: 1 }, with: ['rock_knife'], withFor: { bronze: ['crucible'], plastic: ['iron_tools'] }, atFor: { bronze: 'smelter', plastic: 'forge' },
  sparks: ['There is one spot in the middle of my back that has never been clean.', 'I scratched my back on the old tree like a boar. It was wonderful, and people saw.', 'I washed my hands, and the dirt under my nails did not even notice.'],
  does: 'Scrubs away what water leaves behind.',
  how: 'Stiff bristles are folded into small bundles, pushed into rows of holes in the back, and held there with pitch.',
  art: [
    '................',
    '................',
    '................',
    '..999999........',
    '.999888888......',
    '.98888888899998.',
    '.98888888888888.',
    '.77777777777777.',
    '.EdEdEdEd.......',
    '.EdEdEdEd..OO...',
    '.EdEdEdEd..On...',
    '.EdEdEdEd.......',
    '.e.e.e.e.O......',
    '................',
    '................',
    '................'
  ]
};

/* ------------------------------------------------------------------ learn */
G.FORMS.sundial = {
  name: 'sundial', want: 'learn', kind: 'place', w: 1, h: 1, look: 'monument', fx: { learn: 1 },
  mats: ['stick', 'stone', 'bronze', 'iron', 'steel'],
  uses: { '*': 1, stone: 4 }, with: ['hand_axe'], withFor: { bronze: ['crucible'], iron: ['iron_tools'], steel: ['iron_tools'] }, atFor: { bronze: 'smelter', iron: 'forge', steel: 'forge' }, needs: ['tally_stick'],
  sparks: ['My shadow is long at breakfast, short when I am hungry, and long again by supper.', 'We said we would meet when the shade reached the fig tree, and we both came.', 'I am only ever late on cloudy days. I wonder what that means.'],
  does: 'Tells the time of day by a moving shadow.',
  how: 'A pointer is set up in the middle of a flat round stone, and the place of its shadow is marked at even times through a sunny day.',
  art: [
    '................',
    '................',
    '....11151122....',
    '..111111112222..',
    '.15111119722252.',
    '.1111K998722222.',
    '.111K99887KK222.',
    '.51K998887KKK25.',
    '.11555555555K22.',
    '.12222222222223.',
    '..252222222253..',
    '...3332533333...',
    '....44444444....',
    '......3344......',
    '.....233444.....',
    '................'
  ]
};
G.FORMS.counting_beads = {
  name: 'counting beads', want: 'learn', kind: 'goods', fx: { learn: 1 },
  mats: ['shell', 'bone', 'clay', 'stick', 'glass', 'plastic'],
  uses: { '*': 2, stick: 2, cord: 1 }, with: ['rock_knife'], withFor: { glass: ['crucible'], plastic: ['iron_tools'] }, atFor: { clay: 'campfire', glass: 'forge', plastic: 'forge' }, needs: ['tally_stick'],
  sparks: ['I counted the nuts twice and got two answers. I like the second one better.', 'I was somewhere past forty when somebody said good morning to me.', 'After my fingers come my toes, and after my toes I have to borrow somebody.'],
  does: 'Keeps count when fingers run out.',
  how: 'Beads are pierced and strung in rows across a frame, and each row stands for ten times as much as the row below it.',
  art: [
    '................',
    '.eddddddddddddc.',
    '.dbbbbbbbbbbbbb.',
    '.d98.98.....98b.',
    '.d88e88eeeee88b.',
    '.d87.87.....87b.',
    '.d............b.',
    '.d98.....98.98b.',
    '.d88eeeee88e88b.',
    '.d87.....87.87b.',
    '.d............b.',
    '.d98.98.98..98b.',
    '.d88e88e88ee88b.',
    '.d87.87.87..87b.',
    '.cbbbbbbbbbbbbb.',
    '................'
  ]
};
G.FORMS.weather_vane = {
  name: 'weather vane', want: 'learn', kind: 'place', w: 1, h: 1, look: 'tower', fx: { learn: 1 },
  mats: ['feather', 'bark', 'stick', 'copper', 'bronze', 'iron'],
  uses: { '*': 2, stick: 2, stone: 2 }, with: ['rock_knife'], withFor: { copper: ['stone'], bronze: ['crucible'], iron: ['iron_tools'] }, atFor: { copper: 'smelter', bronze: 'smelter', iron: 'forge' }, needs: ['campfire'],
  sparks: ['I hold up a wet finger so often that people have started waving back.', 'The smoke always knows where the wind is going, but it makes my eyes water to ask.', 'The wind turned round yesterday, and soon after I was soaked. I think it told me.'],
  does: 'Shows where the wind is coming from.',
  how: 'A flat figure turns freely on top of a pole, and because its broad tail catches more of the wind, its head always points into it.',
  art: [
    '................',
    '...rr......99...',
    '...r98...99988..',
    '.xx9K8..998887..',
    '...r988998877...',
    '...r888888887...',
    '....88888877....',
    '.....888877.....',
    '..9...777....98.',
    '.99999999888887.',
    '.98888888888877.',
    '..7....98....87.',
    '.......98.......',
    '......9887......',
    '.....998877.....',
    '................'
  ]
};
G.FORMS.hourglass = {                                  // called a sand clock, or there would be a "Glass hourglass"
  name: 'sand clock', want: 'learn', kind: 'goods', fx: { learn: 1 },
  mats: ['clay', 'glass', 'paper', 'plastic'],
  uses: { '*': 2, sand: 1, stick: 1 }, with: ['rock_knife'], withFor: { clay: ['potters_wheel'], glass: ['crucible'], plastic: ['iron_tools'] }, atFor: { clay: 'kiln', glass: 'forge', plastic: 'forge' }, needs: ['tally_stick'],
  sparks: ['We both said soon, and it turns out we did not mean the same soon.', 'Sand leaves my fist at the same speed every time. I checked until supper.', 'My turn is always over quickly, and everybody else\u2019s turn goes on and on.'],
  does: 'Measures the same short while every time.',
  how: 'Two hollow cones are joined tip to tip with a tiny hole between them, and dry, sifted sand takes the same time to run through.',
  art: [
    '................',
    '..ddddddddddcc..',
    '..bbbbbbbbbbbb..',
    '...c9888887b....',
    '...c9xxxxv7b....',
    '...c98xxv87b....',
    '...c.98v87.b....',
    '...c..98...b....',
    '...c.98v87.b....',
    '...c988v887b....',
    '...c98xxv87b....',
    '...c9xxxxv7b....',
    '..ddddddddddcc..',
    '..bbbbbbbbbbbb..',
    '................',
    '................'
  ]
};
G.FORMS.slate = {                                      // called a scratch pad, or there would be a "Stone slate"
  name: 'scratch pad', want: 'learn', kind: 'goods', fx: { learn: 1 },
  mats: ['stone', 'wax', 'plank', 'plastic'],
  uses: { '*': 1, stick: 1 }, with: ['rock_knife'], withFor: { stone: ['hand_axe'], plank: ['saw'], plastic: ['iron_tools'] }, atFor: { wax: 'campfire', plastic: 'forge' }, needs: ['tally_stick'],
  sparks: ['It was my best drawing ever, and then somebody walked across it.', 'I told myself to remember it. I do remember telling myself.', 'The deer in my head is perfect. It only goes wrong on the way to my hand.'],
  does: 'Holds a thought until it is rubbed away.',
  how: 'The face is rubbed flat and smooth, so that a pointed stick leaves clear marks on it and the next rubbing wipes them away.',
  art: [
    '................',
    '............db..',
    '...........dcb..',
    '.999999999dcb88.',
    '.988888889cb887.',
    '.98K8K88Eb88887.',
    '.988KK8K8888887.',
    '.9888KKKKK88887.',
    '.9888KKKKKK8887.',
    '.9888K888K88887.',
    '.9888K888K88887.',
    '.98888888888887.',
    '.9KK8KKK8KK8877.',
    '.77777777777777.',
    '................',
    '................'
  ]
};
