/* Garden of Two — forms, the practical half: things for carrying, eating, storing, gathering, making and walking.
   What every field means is in design/FORMS.md. In the pictures 9, 8 and 7 are the light, middle and dark of the material. */

/* The Node tools load js files by name, which puts this one before 12-forms.js. That one starts the list, so fetch it first. */
if (!G.FORMS && typeof require === 'function') require('./12-forms.js');

(function () {
  'use strict';
  /* Where each material is worked, and the tool that shapes it. Shared by every form below; a form names only its exceptions. */
  var AT = { clay: 'campfire', copper: 'smelter', bronze: 'smelter', iron: 'forge', steel: 'forge', glass: 'forge', plastic: 'forge' };
  var TOOL = {
    leaf: ['bone_needle'], hide: ['bone_needle'], leather: ['bone_needle'], wool: ['bone_needle'], cloth: ['bone_needle'],
    stone: ['hand_axe'], clay: ['stone'], plank: ['saw'], paper: ['bronze_knife'],
    copper: ['stone'], bronze: ['crucible'], iron: ['iron_tools'], steel: ['iron_tools'], glass: ['iron_tools'], plastic: ['iron_tools']
  };
  function tools(except) { return Object.assign({}, TOOL, except); }

  /* ------------------------------------------------------------ carrying */
  G.FORMS.pouch = {
    name: 'pouch', want: 'carry', kind: 'tool',
    mats: ['fiber', 'hide', 'leather', 'wool', 'cloth'],
    uses: { '*': 1, cord: 1 }, with: ['rock_knife'], withFor: tools(), atFor: { wool: 'loom' }, fx: { carry: 1 },
    sparks: [
      'I put the good flint somewhere safe. So safe that I have not seen it since.',
      'Something is sprouting all along my path. So that is where the seeds went.',
      'Two hands, nine shells and one itch on my nose. Something is about to fall.'
    ],
    does: 'Keeps small things together and out of the grass.',
    how: 'Holes are pricked all around the edge of a round piece, and a cord run through them pulls the whole thing shut.',
    art: [
      '................',
      '......6..87.....',
      '.....699887.....',
      '......9887......',
      '.....bEbEbE.....',
      '....b.9887.E....',
      '...E.699887.b...',
      '....69988887....',
      '...699888887....',
      '...9988888877...',
      '..698888888877..',
      '..998888888877..',
      '..988888888770..',
      '...88888887700..',
      '....7777777700..',
      '................'
    ]
  };
  G.FORMS.shoulder_bag = {
    name: 'shoulder bag', want: 'carry', kind: 'tool',
    mats: ['reed', 'hide', 'leather', 'cloth', 'plastic'],
    uses: { '*': 2, cord: 1 }, with: ['rock_knife'], withFor: tools({ plastic: ['sewing_machine'] }), fx: { carry: 1 },
    sparks: [
      'I can carry the berries or I can hold your hand. I would like to do both.',
      'When I climb, I have to choose between holding on and holding supper.',
      'My shoulder has done nothing all day. My hands have done everything.'
    ],
    does: 'Carries a day\u2019s finds and leaves both hands free.',
    how: 'One long piece is folded up for the front and over for the flap, the sides are closed, and a strap joins the two ends.',
    art: [
      '................',
      '.....dcccccb....',
      '....d.......b...',
      '...d.........b..',
      '..d..........b..',
      '.69999999999987.',
      '.99888888888877.',
      '.98888888888877.',
      '.98888888888870.',
      '.79888888888707.',
      '.80788888887078.',
      '.88800xxv000887.',
      '.98888xvu888877.',
      '.98888888888870.',
      '..777777777700..',
      '................'
    ]
  };
  G.FORMS.yoke = {
    name: 'carrying yoke', want: 'carry', kind: 'tool',
    mats: ['reed', 'bark', 'hide', 'iron', 'plastic'],
    uses: { '*': 2, stick: 1, cord: 1 }, with: ['rock_knife'], withFor: tools(), atFor: AT, needs: ['basket'], fx: { carry: 2 },
    sparks: [
      'One full basket pulls me crooked all the way home. Two would at least agree.',
      'I am fairly sure my left arm is longer than it was this morning.'
    ],
    does: 'Balances two full loads across the shoulders.',
    how: 'A springy pole is shaved thinner toward its ends, so it bends with every step and the loads hang easy on the shoulder.',
    art: [
      '................',
      '..deeedddddcccb.',
      '.dcccbccccbbbbb.',
      '...E.........E..',
      '..E.E.......E.E.',
      '..E.E.......E.E.',
      '.E...E.....E..E.',
      '.69998.....6998.',
      '.rsrrq.....oOnm.',
      '.98887.....9887.',
      '.98887.....9887.',
      '.98870.....9870.',
      '..770.......70..',
      '................',
      '................',
      '................'
    ]
  };
  G.FORMS.tray = {
    name: 'tray', want: 'carry', kind: 'tool',
    mats: ['bark', 'plank', 'copper', 'bronze', 'plastic'],
    uses: { '*': 2 }, with: ['rock_knife'], withFor: tools(), atFor: AT, needs: ['campfire'], fx: { carry: 1 },
    sparks: [
      'Six trips to the fire for one supper. Mine was cold when I finally sat down.',
      'I had it all balanced on one arm. Then you said something funny.',
      'Nobody warns you how far an egg can roll.'
    ],
    does: 'Brings a whole supper over in one trip.',
    how: 'A thin flat piece is cut or beaten out, its edge is turned up so nothing rolls off, and two grips are left at the ends.',
    art: [
      '................',
      '................',
      '......hg........',
      '.....rrhg.......',
      '....rsrrq.wwww..',
      '....rrrrq.wOo11.',
      '...hrrrqqhwnn1w.',
      '..6ihqqqihww11..',
      '.69iihhhiih1187.',
      '.98999999999877.',
      '.98888888888877.',
      '.78888888888770.',
      '..7777777777700.',
      '...0000000000...',
      '................',
      '................'
    ]
  };
  G.FORMS.backpack = {
    name: 'backpack', want: 'carry', kind: 'tool',
    mats: ['reed', 'hide', 'leather', 'cloth', 'plastic'],
    uses: { '*': 2, cord: 2 }, with: ['rock_knife'], withFor: tools({ plastic: ['sewing_machine'] }), needs: ['basket'], fx: { carry: 2 },
    sparks: [
      'My back is the strongest part of me, and every evening it comes home empty.',
      'I carried you over the stream, and you were the easiest load I had all day.',
      'A snail takes its whole house uphill and never once has to put it down.'
    ],
    does: 'Puts the load where the body is strongest.',
    how: 'Two straps run from the top of the bag to the bottom, short enough to hold the weight high and close against the back.',
    art: [
      '................',
      '......9887......',
      '.....7....0.....',
      '....6999987.....',
      '...699888877....',
      '...998888877....',
      '..89888888777...',
      '..8999999997700.',
      '.7889888887708..',
      '.7888999977708..',
      '.78798xv877708..',
      '.7879888887708..',
      '.7879888887700..',
      '..877777777700..',
      '...0000000000...',
      '................'
    ]
  };
  G.FORMS.wheelbarrow = {
    name: 'wheelbarrow', want: 'carry', kind: 'tool',
    mats: ['plank', 'iron', 'steel', 'plastic'],
    uses: { '*': 2, wheel: 1, stick: 2 }, with: ['saw'], withFor: tools(), atFor: AT, fx: { carry: 2 },
    sparks: [
      'Everything heavy in this garden lives at the wrong end of it.',
      'Those rocks have waited by the river since spring. They know I am avoiding them.',
      'My back says no before I have even bent down.'
    ],
    does: 'Lets one person move what used to take three.',
    how: 'One wheel goes in front of the load and two handles behind it, so the ground carries most of the weight.',
    art: [
      '................',
      '.....hj..ih.....',
      '...hihhijhhih...',
      '..hhhihhhihhhg..',
      '.69999999999987.',
      '..9888888888870.',
      '..9888888888870.',
      '...98888888870..',
      '...7888888770dd.',
      '..dddc77777cdcb.',
      '.dc.bbdcccccb...',
      '.d.eb.b...cb....',
      '.dcbebb...cb....',
      '..c.bb...ccb....',
      '...bb...........',
      '................'
    ]
  };
  G.FORMS.bucket = {
    name: 'bucket', want: 'carry', kind: 'tool',
    mats: ['bark', 'plank', 'copper', 'bronze', 'iron', 'plastic'],
    uses: { '*': 2, cord: 1 }, with: ['rock_knife'], withFor: tools({ bark: ['bone_needle'] }), atFor: AT, fx: { carry: 1 },
    sparks: [
      'I ran all the way from the stream to bring you two wet hands.',
      'It rained all night and I still woke up thirsty.',
      'The stream never comes to me. It is always me who goes to the stream.'
    ],
    does: 'Brings water home without losing it on the way.',
    how: 'Early buckets were folded from bark and sewn, later ones were built from narrow boards or beaten metal and given a handle.',
    art: [
      '................',
      '.....cddddb.....',
      '....c......b....',
      '...c........b...',
      '..c..........b..',
      '..699999999987..',
      '..9oOOooonnm87..',
      '..779oonnnm700..',
      '..984444444450..',
      '..988888888770..',
      '...98888888770..',
      '...98888888700..',
      '...94444444450..',
      '....988888770...',
      '....777777000...',
      '................'
    ]
  };

  /* ------------------------------------------------------------ eating and cooking */
  G.FORMS.ladle = {
    name: 'ladle', want: 'food', kind: 'tool',
    mats: ['stick', 'bone', 'copper', 'bronze', 'steel', 'plastic'],
    uses: { '*': 1 }, with: ['rock_knife'], withFor: tools(), atFor: AT, needs: ['pot'], fx: { food: 1 },
    sparks: [
      'I tipped the pot to serve you and served your feet.',
      'I burned my fingers on supper, licked them, and burned my tongue.',
      'The good bits always sink to where it is hottest.'
    ],
    does: 'Reaches the bottom of the pot and saves the fingers.',
    how: 'A deep bowl is cut or hammered at the end of a long handle, and the tip is bent into a hook to hang on the rim of the pot.',
    art: [
      '................',
      '............87..',
      '...........877..',
      '..........87....',
      '.........87.....',
      '.........87.....',
      '........87......',
      '........87......',
      '....69987.......',
      '...6xvvv887.....',
      '..69uvvu8887....',
      '..9988888877....',
      '..9888888877....',
      '...88888770.....',
      '....777700......',
      '................'
    ]
  };
  G.FORMS.strainer = {
    name: 'strainer', want: 'food', kind: 'tool',
    mats: ['reed', 'clay', 'copper', 'steel', 'plastic'],
    uses: { '*': 2 }, with: ['rock_knife'], withFor: tools({ clay: ['bone_needle'] }), atFor: AT, needs: ['pot'], fx: { food: 1 },
    sparks: [
      'I fished nine leaves out of my water. The tenth one had legs.',
      'I poured off the hot water and supper went with it.',
      'I drank my herbs, and then I chewed my herbs.'
    ],
    does: 'Keeps the food and lets the water go.',
    how: 'The bowl is made first, then many small holes are poked through it, or the weave is left open enough to let water out.',
    art: [
      '................',
      '.......j........',
      '.....jihh.i.....',
      '....ihhjihhg....',
      '...hhihhhihgg...',
      '.6999999999987..',
      '.98088088087787.',
      '..8808808807700.',
      '..908808808770..',
      '..880880880770..',
      '...8808808770...',
      '....88888770....',
      '.....777770.....',
      '...o..n...o.....',
      '...n....n.......',
      '................'
    ]
  };
  G.FORMS.cutting_board = {
    name: 'cutting board', want: 'food', kind: 'tool',
    mats: ['stone', 'plank', 'glass', 'plastic'],
    uses: { '*': 2 }, with: ['rock_knife'], withFor: tools(), atFor: AT, needs: ['rock_knife'], fx: { food: 1 },
    sparks: [
      'I cut the roots on my knee. Only once.',
      'Chasing a round root with a sharp knife is no way to make supper.',
      'The ants get the first taste of everything I chop.'
    ],
    does: 'Gives a knife a clean, steady place to work.',
    how: 'A flat slab is cut thick enough to lie still and rubbed smooth with sand, so that dirt finds no cracks to hide in.',
    art: [
      '................',
      '................',
      '..699999999987..',
      '.69888888888877.',
      '.98hi888888w127.',
      '.9hihuu8888w127.',
      '.98iuvvuu88w127.',
      '.988uvvvvu8w127.',
      '.9888uuvvu8w127.',
      '.98uu88uu888bb7.',
      '.9uvu8uvu888bb7.',
      '.9uuu8uuu888bb0.',
      '.78888888888870.',
      '..777777777700..',
      '...0000000000...',
      '................'
    ]
  };
  G.FORMS.cup = {
    name: 'cup', want: 'food', kind: 'goods',
    mats: ['shell', 'stick', 'clay', 'copper', 'glass', 'plastic'],
    uses: { '*': 1 }, with: ['rock_knife'], withFor: tools(), atFor: AT, fx: { food: 1 },
    sparks: [
      'The water is down there and the sunset is up here.',
      'I drink like a goat, on my knees with a wet nose.',
      'Every drink I have ever had, I shared with a duck.'
    ],
    does: 'Holds a drink, so nobody has to kneel for one.',
    how: 'The inside is hollowed, hammered or blown until the wall is thin, and then the lip is smoothed to be kind to the mouth.',
    art: [
      '................',
      '....w...w.......',
      '...w...w........',
      '....w...w.......',
      '..699999987.....',
      '.69bbbbbb877....',
      '.9abccccba7987..',
      '.9988888877.98..',
      '.9888888877..8..',
      '.9888888877..8..',
      '.9888888877.87..',
      '.9888888877870..',
      '.9888888877700..',
      '..888888770.....',
      '...7777700......',
      '................'
    ]
  };
  G.FORMS.bowl = {
    name: 'bowl', want: 'food', kind: 'goods',
    mats: ['stick', 'stone', 'clay', 'bronze', 'glass', 'plastic'],
    uses: { '*': 2 }, with: ['rock_knife'], withFor: tools(), atFor: Object.assign({ stick: 'campfire' }, AT), fx: { food: 1 },
    sparks: [
      'You got more berries than I did. I cannot prove it, but I know.',
      'Half my supper made it to my mouth. The rest made it to my elbows.',
      'I held out both hands for more and dropped what I already had.'
    ],
    does: 'Holds a fair share, runny or not.',
    how: 'The first wooden bowls were hollowed with glowing coals, scraping out the burned part, and clay ones were built up in rings.',
    art: [
      '................',
      '......h.........',
      '....rrhyz.......',
      '...rsrqyAzrr....',
      '..rsrrqzzyrsrq..',
      '.6rrrqqyyrrrrq7.',
      '.99999999999977.',
      '..988888888887..',
      '..998888888877..',
      '...9888888877...',
      '...9888888877...',
      '....98888877....',
      '.....777770.....',
      '....98888770....',
      '....77777700....',
      '................'
    ]
  };
  G.FORMS.jug = {
    name: 'jug', want: 'food', kind: 'goods',
    mats: ['leather', 'clay', 'copper', 'bronze', 'glass', 'plastic'],
    uses: { '*': 2 }, with: ['rock_knife'], withFor: tools(), atFor: AT, needs: ['pot'], fx: { food: 1 },
    sparks: [
      'I can pour water anywhere except where I am pointing it.',
      'Nobody wants to be the one who gets up for water. Tonight it was me again.',
      'I woke up thirsty in the dark and met two trees on the way to the water.'
    ],
    does: 'Keeps water close and pours it where it should go.',
    how: 'The body is shaped first, then the lip is pinched into a spout and a handle is joined on the opposite side.',
    art: [
      '................',
      '....69987.......',
      '...69..087......',
      '...98oOn877.....',
      '....98888.887...',
      '....6988...87...',
      '...69887....87..',
      '..6988887...87..',
      '..99888887.887..',
      '.6988888887870..',
      '.998888888877...',
      '.998888888877...',
      '..98888888870...',
      '..98888888700...',
      '....7777700.....',
      '................'
    ]
  };
  G.FORMS.plate = {
    name: 'plate', want: 'food', kind: 'goods',
    mats: ['leaf', 'stick', 'clay', 'bronze', 'glass', 'paper'],
    uses: { '*': 2 }, with: ['rock_knife'], withFor: tools(), atFor: AT, needs: ['roast'], fx: { food: 1 },
    sparks: [
      'I do not like it when the berries touch the fish.',
      'My supper slid into the fire while I was looking at yours.',
      'I have been holding this hot fish for a while now, and I have regrets.'
    ],
    does: 'Keeps supper clean, and each thing on its own side.',
    how: 'Big leaves were pinned together with splinters, wood was cut flat, and clay was pressed into a shallow round and fired.',
    art: [
      '................',
      '.....699998.....',
      '...6999999987...',
      '..699777778887..',
      '..697888888877..',
      '.69788nnn88n877.',
      '.6988nOonnnn877.',
      '.988noknnnn8877.',
      '.988mnnnnnnm877.',
      '.98888mmm88m877.',
      '.98v888888h8877.',
      '..9vv8888hh877..',
      '..988v88h88877..',
      '...7788888777...',
      '.....770000.....',
      '................'
    ]
  };
  G.FORMS.spoon = {
    name: 'spoon', want: 'food', kind: 'goods',
    mats: ['stick', 'bone', 'shell', 'copper', 'steel', 'plastic'],
    uses: { '*': 1 }, with: ['rock_knife'], withFor: tools(), atFor: AT, fx: { food: 1 },
    sparks: [
      'My fingers taste of everything I did today.',
      'Supper is too thin for fingers and too thick to drink.',
      'Egg on my chin, egg on my knee, and hardly any egg in me.'
    ],
    does: 'Scoops up what fingers cannot.',
    how: 'The bowl is scooped out while the piece is still thick, and the handle is thinned last so that it does not snap.',
    art: [
      '................',
      '..........6997..',
      '.........699887.',
      '.........988887.',
      '.........988870.',
      '.........78870..',
      '........987.....',
      '........87......',
      '.......98.......',
      '......98........',
      '.....98.........',
      '....987.........',
      '...987..........',
      '..987...........',
      '..770...........',
      '................'
    ]
  };
  G.FORMS.churn = {
    name: 'butter churn', want: 'food', kind: 'tool',
    mats: ['clay', 'plank', 'glass', 'steel'],
    uses: { '*': 3, stick: 1 }, with: ['saw'], withFor: tools(), atFor: Object.assign({}, AT, { clay: 'kiln' }), needs: ['pen'], fx: { food: 2 },
    sparks: [
      'I ran home with the milk and it arrived with lumps. The lumps are wonderful.',
      'Something golden is hiding in this milk. It only comes out when I lose my temper.',
      'I have shaken this milk since morning. So far only I have gone soft.'
    ],
    does: 'Turns cream into butter.',
    how: 'A tall tub gets a lid with a hole in it, and a pole with a flat end is worked up and down until the cream turns to butter.',
    art: [
      '................',
      '......ed........',
      '......dc........',
      '......dc........',
      '....69dc987.....',
      '...6999998877...',
      '...4444444455...',
      '..69888888877...',
      '..98888888877...',
      '..98888888877...',
      '..44444444455...',
      '..98888888xx....',
      '..9888888xXxv...',
      '...988888xxvvu..',
      '....77777vvuu...',
      '................'
    ]
  };
  G.FORMS.press = {
    name: 'fruit press', want: 'food', kind: 'tool',
    mats: ['stone', 'plank', 'iron', 'steel'],
    uses: { '*': 3, basket: 1 }, with: ['hand_axe'], withFor: tools(), atFor: AT, fx: { food: 2 },
    sparks: [
      'I stepped on the apples by mistake. I have never been so popular with bees.',
      'The figs at the bottom got squashed, and the squashed part was the best part.',
      'I squeezed one fig until my hand hurt and got one very good mouthful.'
    ],
    does: 'Gets every drop of juice out of the fruit.',
    how: 'Crushed fruit goes into a basket on a grooved bed, and a long lever, or later a big screw, squeezes out the juice.',
    art: [
      '................',
      '.......db.......',
      '....eeedcddd....',
      '.......db.......',
      '..699999999987..',
      '..98888db88870..',
      '..987.edcbc870..',
      '..98..edcbc.70..',
      '..98..rsqrq.70..',
      '..98.yzAzyzy70..',
      '..98.dcbdcbc70..',
      '..98.dcbdcbc70..',
      '..98.444444470..',
      '.69999999999887.',
      '.78877z7y777700.',
      '................'
    ]
  };

  /* ------------------------------------------------------------ keeping things */
  G.FORMS.chest = {
    name: 'chest', want: 'store', kind: 'goods',
    mats: ['stone', 'leather', 'plank', 'iron', 'plastic'],
    uses: { '*': 4 }, with: ['hand_axe'], withFor: tools(), atFor: AT, fx: { store: 1 },
    sparks: [
      'I know exactly what I own. I do not know where any of it is.',
      'Something with very small teeth has been through my things.',
      'The rain came in last night and tried on everything I own.'
    ],
    does: 'Keeps everything dry, and all in one place.',
    how: 'Flat panels are pegged or fitted into a box, and the heavy lid is hung along the back edge so it cannot be lost.',
    art: [
      '................',
      '................',
      '...699999998....',
      '..69988888887...',
      '.69888888888877.',
      '.98888888888877.',
      '.98888888888877.',
      '.44443xv4444455.',
      '.98888vu8888877.',
      '.98887888888777.',
      '.98888888888770.',
      '.98888888888770.',
      '.98888888888770.',
      '.77777777777700.',
      '................',
      '................'
    ]
  };
  G.FORMS.shelf = {
    name: 'shelf', want: 'store', kind: 'goods',
    mats: ['stick', 'stone', 'glass', 'iron', 'plastic'],
    uses: { '*': 3, cord: 1 }, with: ['rock_knife'], withFor: tools(), atFor: AT, fx: { store: 1 },
    sparks: [
      'The thing I want is always under the thing I do not want.',
      'The ground is full. The air just above it is empty.',
      'I stepped on the eggs again. They were exactly where I left them.'
    ],
    does: 'Lifts things off the ground and into sight.',
    how: 'Flat pieces are laid across two uprights and tied or wedged in place, so that each level stays flat under its load.',
    art: [
      '................',
      '....rr....hi....',
      '...rsrq..hihh...',
      '.69999999999987.',
      '.98777777777770.',
      '.98.JJt..ww1.70.',
      '.98.JttW.wo1.70.',
      '.98.tttW.nn1.70.',
      '.69999999999987.',
      '.98777777777770.',
      '.98.xv.B.nOo.70.',
      '.98xvvuCqonnm70.',
      '.98vvuuCqnnmm70.',
      '.69999999999987.',
      '.97.........70..',
      '................'
    ]
  };
  G.FORMS.flask = {
    name: 'flask', want: 'store', kind: 'goods',
    mats: ['clay', 'leather', 'copper', 'glass', 'steel', 'plastic'],
    uses: { '*': 1, cord: 1 }, with: ['rock_knife'], withFor: tools(), atFor: AT, fx: { store: 1 },
    sparks: [
      'I carried a mouthful of water up the hill for later. Then you said hello.',
      'The farther I walk from the water, the more interesting water becomes.',
      'The best water is up on the hill. I am only ever thirsty down here.'
    ],
    does: 'Takes a drink along on a long walk.',
    how: 'The belly is made round and the neck narrow, so that little can spill, and a stopper is cut to fit tight.',
    art: [
      '................',
      '......dcb.......',
      '......698.......',
      '...e..987..d....',
      '...e..987..c....',
      '..e..69887..c...',
      '..e.6988887.c...',
      '...698888887....',
      '..69887777887...',
      '..99879888787...',
      '..98878888077...',
      '..98878880077...',
      '..98887700877...',
      '...888888877....',
      '....7777770.....',
      '................'
    ]
  };
  G.FORMS.box = {
    name: 'box', want: 'store', kind: 'goods',
    mats: ['bark', 'bone', 'copper', 'plank', 'paper', 'plastic'],
    uses: { '*': 2 }, with: ['rock_knife'], withFor: tools(), atFor: AT, fx: { store: 1 },
    sparks: [
      'Some things I own are small and nobody\u2019s business.',
      'If I can see the nuts, I will eat the nuts.',
      'I found a blue feather today. It needs somewhere to live.'
    ],
    does: 'A small safe place with a lid on it.',
    how: 'The lid is made just a little wider than the box, so that it slides down over the rim and stays shut.',
    art: [
      '................',
      '................',
      '......6999......',
      '....699999999...',
      '..699999999998..',
      '.69999999999988.',
      '.79999999999880.',
      '.87799999988800.',
      '.98777998880087.',
      '.9888xv77008877.',
      '.9888vu87888877.',
      '.98888887888877.',
      '.78888887888870.',
      '...788887877....',
      '.....77770......',
      '................'
    ]
  };
  G.FORMS.crate = {
    name: 'crate', want: 'store', kind: 'goods',
    mats: ['stick', 'reed', 'steel', 'plastic'],
    uses: { '*': 3, cord: 1 }, with: ['rock_knife'], withFor: tools(), atFor: AT, fx: { store: 1 },
    sparks: [
      'Round things do not stack. I spent the whole morning making sure.',
      'The apples at the bottom are holding up all the others, and it shows.',
      'I carried the whole pile over there. Now it is a pile over there.'
    ],
    does: 'Stacks fruit high without bruising it.',
    how: 'Narrow strips are fixed with gaps between them, which saves weight and lets air through, so fruit keeps longer.',
    art: [
      '................',
      '.....hh..rr.ji..',
      '...rrh..rsrqhh..',
      '..rsrrqrrrrqihj.',
      '..rrrrqrrrqqhih.',
      '.69999999999987.',
      '.98888888888877.',
      '.0r0rqq0hq0hh00.',
      '.69999999999987.',
      '.98888888888877.',
      '.00rq0qq0hg0h00.',
      '.69999999999987.',
      '.98888888888877.',
      '.77777777777700.',
      '................',
      '................'
    ]
  };

  /* ------------------------------------------------------------ gathering */
  G.FORMS.rake = {
    name: 'rake', want: 'gather', kind: 'tool',
    mats: ['stick', 'bone', 'iron', 'steel', 'plastic'],
    uses: { '*': 1, stick: 1, cord: 1 }, with: ['rock_knife'], withFor: tools(), atFor: AT, fx: { gather: 1 },
    sparks: [
      'I picked up every nut under that tree. Then the wind blew.',
      'My fingers gather leaves nicely. I could use about thirty more of them.',
      'I have bent down so many times today that the beetles know me.'
    ],
    does: 'Gathers leaves, hay and nuts without bending.',
    how: 'A row of short teeth is set along a crossbar, and the bar is fixed to the end of a long handle with two braces.',
    art: [
      '................',
      '.......9........',
      '......9...9.....',
      '....66...9......',
      '.....98.9...8...',
      '......98...8....',
      '.......98.8...8.',
      '........98...8..',
      '.......dc88.8...',
      '......dcb.87....',
      '.....dcb...77...',
      '....dcb.....70..',
      '...dcb..........',
      '..dcb...........',
      '..cb............',
      '................'
    ]
  };
  G.FORMS.fruit_pole = {
    name: 'fruit picker', want: 'gather', kind: 'tool',
    mats: ['reed', 'hide', 'cloth', 'iron', 'plastic'],
    uses: { '*': 1, stick: 2, cord: 1 }, with: ['rock_knife'], withFor: tools(), atFor: AT, fx: { gather: 1 },
    sparks: [
      'A bird ate the top fig and looked at me the whole time.',
      'I shook the tree for one apple and got eleven, all of them on the head.',
      'The best fig is always just past the ends of my fingers.'
    ],
    does: 'Fetches the fruit no hand can reach.',
    how: 'A small basket with a toothed rim is tied to a long pole, and one twist parts the fruit from its stem.',
    art: [
      '................',
      '..........bbbbb.',
      '.......h.bbcba..',
      '......hihrrg....',
      '.......hrsrrq...',
      '..6...9rrrrrq...',
      '..99.98rrrrqq...',
      '..9898887qqq7...',
      '...98888888877..',
      '...98888888877..',
      '..dc888888870...',
      '.dcb.8888770....',
      '.cb...777.......',
      '.b..............',
      '................',
      '................'
    ]
  };
  G.FORMS.sieve = {
    name: 'sieve', want: 'gather', kind: 'tool',
    mats: ['reed', 'hide', 'cloth', 'bronze', 'steel', 'plastic'],
    uses: { '*': 2, cord: 1 }, with: ['rock_knife'], withFor: tools(), atFor: AT, needs: ['basket'], fx: { gather: 1 },
    sparks: [
      'My teeth found the pebble before my fingers did.',
      'I have sorted seeds from dirt since morning. The dirt is winning.',
      'There is a little bit of riverbank in everything we eat.'
    ],
    does: 'Parts the good grain from the grit.',
    how: 'A thin strip is bent into a hoop, and a net of woven strands or a sheet full of small holes is stretched across it.',
    art: [
      '................',
      '....e...E.......',
      '..E..eE..e..E...',
      '...69999999987..',
      '..698080808087..',
      '.69080808080877.',
      '.98808080808087.',
      '.98080808080877.',
      '.78888888888770.',
      '.97777777777770.',
      '.98888888888870.',
      '..888888888870..',
      '....777777700...',
      '...e..E..e..E...',
      '..E..e..E..e....',
      '................'
    ]
  };
  G.FORMS.ladder = {
    name: 'ladder', want: 'gather', kind: 'tool',
    mats: ['stick', 'iron', 'steel', 'plastic'],
    uses: { '*': 4, cord: 1 }, with: ['rock_knife'], withFor: tools(), atFor: AT, fx: { gather: 1 },
    sparks: [
      'I got up here very well. I have been thinking about the way down for some time.',
      'Standing on your shoulders I can almost reach it. You did not enjoy almost.',
      'The branch that held me yesterday has changed its mind.'
    ],
    does: 'Goes up safely, and also comes down again.',
    how: 'Rungs are set into holes or notches in two long rails, which are then tied so that they cannot spread apart.',
    art: [
      '................',
      '......69....98..',
      '......97....87..',
      '.....69999998...',
      '.....98888887...',
      '.....97....87...',
      '....69....98....',
      '....99999998....',
      '....98888887....',
      '...69....98.....',
      '...99999997.....',
      '...98888887.....',
      '..69....87......',
      '..97....87......',
      '..70....70......',
      '................'
    ]
  };
  G.FORMS.shovel = {
    name: 'shovel', want: 'gather', kind: 'tool',
    mats: ['bone', 'stick', 'bronze', 'iron', 'steel', 'plastic'],
    uses: { '*': 1, stick: 1, cord: 1 }, with: ['rock_knife'], withFor: tools(), atFor: AT, needs: ['digging_stick'], fx: { gather: 1 },
    sparks: [
      'A boar dug a better hole than mine, and all it used was its face.',
      'I dig, the dirt slides back in, and we both start over.',
      'I loosened a whole hill of dirt today and moved one handful of it.'
    ],
    does: 'Moves earth by the heap instead of the handful.',
    how: 'Stone Age miners used the shoulder blades of oxen, and later blades were cut or forged and fixed to a long handle.',
    art: [
      '................',
      '............697.',
      '.........699887.',
      '.......69988870.',
      '......699888870.',
      '......99888870..',
      '......98888870..',
      '.......8888770..',
      '......dc88770...',
      '.....edb.770....',
      '....edb.........',
      '.e..dcb.........',
      '.dedcb..........',
      '..dccb..........',
      '...cdb..........',
      '................'
    ]
  };

  /* ------------------------------------------------------------ making things */
  G.FORMS.workbench = {
    name: 'workbench', want: 'craft', kind: 'tool',
    mats: ['stone', 'plank', 'iron', 'steel'],
    uses: { '*': 4 }, with: ['hand_axe'], withFor: tools(), atFor: AT, fx: { craft: 2 },
    sparks: [
      'I put my tool down beside me and the grass ate it.',
      'Everything I make comes out a little crooked, because the ground is.',
      'I do all my work on my knees, and my knees have begun to say so.'
    ],
    does: 'A level, steady place to make things.',
    how: 'A thick, heavy top is set on legs that lean outward a little, so that it does not wobble when the work is struck.',
    art: [
      '................',
      '................',
      '..12....bb.eE...',
      '.1223...dbeEe...',
      '..33dddddceed...',
      '.69999999999987.',
      '.98888888888877.',
      '.78888888888870.',
      '.77777777777700.',
      '..98.9887..970..',
      '..98.9887..970..',
      '..98.9777..970..',
      '..98.7777..970..',
      '..97.......970..',
      '..70.......700..',
      '................'
    ]
  };
  G.FORMS.clamp = {
    name: 'clamp', want: 'craft', kind: 'tool',
    mats: ['stick', 'bronze', 'iron', 'steel', 'plastic'],
    uses: { '*': 2 }, with: ['rock_knife'], withFor: tools(), atFor: AT, fx: { craft: 1 },
    sparks: [
      'I need a third hand. Yours keeps wandering off to eat berries.',
      'I have been squeezing these two pieces together since noon, and now I must sneeze.',
      'My foot holds one end and my chin holds the other, and you want to talk.'
    ],
    does: 'Holds things tight while the hands do the work.',
    how: 'Two jaws are pulled together around the work, at first with wedges and cord, and much later with a turning screw.',
    art: [
      '................',
      '................',
      '..6999999987....',
      '.699888888877...',
      '.99887777777....',
      '.9887...........',
      '.988deeeeeeeeed.',
      '.988dddddddddcb.',
      '.988eeeeeeeeedc.',
      '.988ddcddcdddcb.',
      '.9887..1........',
      '.988877233......',
      '..988888877.....',
      '...77772377.....',
      '....12345.......',
      '................'
    ]
  };
  G.FORMS.awl = {
    name: 'awl', want: 'craft', kind: 'tool',
    mats: ['bone', 'stone', 'copper', 'bronze', 'iron', 'steel'],
    uses: { '*': 1, stick: 1, cord: 1 }, with: ['rock_knife'], withFor: tools(), atFor: AT, fx: { craft: 1 },
    sparks: [
      'A thorn went right into my heel. I am angry, but I am also interested.',
      'I bit a hole in it. It worked, and I do not want to talk about the taste.',
      'The cord goes through easily. It is the hole that takes all morning.'
    ],
    does: 'Pokes neat holes through thick hide and bark.',
    how: 'A long splinter is ground on wet stone to a round point, and the blunt end is set in a handle that fits the palm.',
    art: [
      '................',
      '..........eec...',
      '.........edccb..',
      '........edccbb..',
      '.......edccbba..',
      '.......dccbba...',
      '........bba.....',
      '......69........',
      '.....69.........',
      '....69..........',
      '.JJJ69JtttttWWW.',
      '.JttttttttttWWV.',
      '.tVtVtttVtVtVWV.',
      '.WWWWWWWWWVVVVV.',
      '................',
      '................'
    ]
  };
  G.FORMS.hammer = {
    name: 'hammer', want: 'craft', kind: 'tool',
    mats: ['stone', 'stick', 'copper', 'bronze', 'iron', 'steel'],
    uses: { '*': 1, stick: 1, cord: 1 }, with: ['rock_knife'], withFor: tools(), atFor: AT, fx: { craft: 1 },
    sparks: [
      'My thumb has turned purple and I have learned nothing.',
      'A longer arm would hit harder, and mine has finished growing.',
      'Every time I strike it, my knuckles get there first.'
    ],
    does: 'Hits hard and keeps the fingers out of the way.',
    how: 'A heavy head is tied or wedged onto a handle, because a long swing hits far harder than a fist around a rock.',
    art: [
      '................',
      '........6.......',
      '.......667......',
      '......99799.....',
      '.....9978899....',
      '......7788899...',
      '.......7788897..',
      '.......e7788700.',
      '......edb77700..',
      '.....edb..700...',
      '....edb....0....',
      '...edb..........',
      '..edb...........',
      '.edb............',
      '.db.............',
      '................'
    ]
  };
  G.FORMS.chisel = {
    name: 'chisel', want: 'craft', kind: 'tool',
    mats: ['stone', 'bone', 'copper', 'bronze', 'iron', 'steel'],
    uses: { '*': 1, stick: 1 }, with: ['rock_knife'], withFor: tools(), atFor: AT, needs: ['hand_axe'], fx: { craft: 1 },
    sparks: [
      'There is a face in this piece of wood, and nobody else can see it yet.',
      'I only want to take off this little bit here. The axe has other plans.',
      'I need a square hole, and everything I own makes a round one.'
    ],
    does: 'Cuts clean corners and small shapes.',
    how: 'The tip is ground to a wide, sloping edge, and a stout handle takes the blows that drive it into the work.',
    art: [
      '................',
      '...........ed...',
      '..........eddc..',
      '.........eddccb.',
      '........44dccb..',
      '.......3444cb...',
      '......69.4......',
      '.....6987.......',
      '....6987..eEe...',
      '...6987..eE.ce..',
      '..6987...Ec.ec..',
      '.E99ddeeeeedcc..',
      '.Eedddddeeedddc.',
      '.dccdcccdccdccb.',
      '.bbbbbbbbbbbbbb.',
      '................'
    ]
  };

  /* ------------------------------------------------------------ getting around */
  G.FORMS.walking_stick = {
    name: 'walking stick', want: 'travel', kind: 'goods',
    mats: ['stick', 'reed', 'bone', 'steel', 'plastic'],
    uses: { '*': 1, cord: 1 }, with: ['rock_knife'], withFor: tools(), atFor: AT, fx: { travel: 1 },
    sparks: [
      'The hill has grown since last year.',
      'My knee knows about the rain before the clouds do.',
      'A goat has four legs and never falls. I have two, and I am sitting in the stream.'
    ],
    does: 'A third leg for hills and streams.',
    how: 'A straight length is cut to hip height, smoothed so it will not blister the palm, and the top is bent or carved into a grip.',
    art: [
      '................',
      '........6997....',
      '.......698887...',
      '......69...87...',
      '......98....87..',
      '......97....87..',
      '.......7...870..',
      '..........870...',
      '.........870....',
      '........980.....',
      '.......98.......',
      '......rq........',
      '.....98.........',
      '....98..........',
      '....70..........',
      '................'
    ]
  };
  G.FORMS.snowshoes = {
    name: 'snowshoes', want: 'travel', kind: 'goods',
    mats: ['stick', 'reed', 'steel', 'plastic'],
    uses: { '*': 2, cord: 2 }, with: ['rock_knife'], withFor: tools(), atFor: AT, fx: { travel: 1 },
    sparks: [
      'The rabbit crossed the snow in four hops. I crossed it in four holes.',
      'With every step into this snow I get a little shorter.',
      'The duck walked over the snow. I walked through it.'
    ],
    does: 'Keeps feet on top of deep snow.',
    how: 'A long strip is softened in steam and bent into a loop, its ends are tied, and a web of cord is laced across it.',
    art: [
      '................',
      '...6998.........',
      '..69e.e87.698...',
      '.69e.e.e8698e7..',
      '.9.e.e.e79e.e87.',
      '.9e.e.e.79.e.e7.',
      '.98888888e.e.87.',
      '.9e.e.e.7888887.',
      '.9.e.e.e79.e.e7.',
      '.98.e.e.7e.e.e7.',
      '..9e.e.8798e.87.',
      '..98.e87..98e7..',
      '...9887...988...',
      '....98.....98...',
      '....70.....70...',
      '................'
    ]
  };
  G.FORMS.skis = {
    name: 'skis', want: 'travel', kind: 'goods',
    mats: ['stick', 'steel', 'plastic'],
    uses: { '*': 2, hide: 1, cord: 1 }, with: ['hand_axe'], withFor: tools(), atFor: AT, needs: ['sledge'], fx: { travel: 1 },
    sparks: [
      'I fell down the hill, and it was the fastest I have ever traveled.',
      'My feet left without me, and they looked so happy.',
      'Up the white hill took all morning. Down took one breath and most of my pride.'
    ],
    does: 'Glides over snow faster than anyone can run.',
    how: 'Long boards are shaved thin, and the tips are softened in steam or hot water and bent up so they ride over the snow.',
    art: [
      '................',
      '....69...69.....',
      '...69...69..E...',
      '...98...98..e...',
      '...988..988.e...',
      '....98...98.e...',
      '....98...98cec..',
      '....98...98.e...',
      '...rrq..rrq.e...',
      '....98...98.e...',
      '....98...98.e...',
      '....98...98.e...',
      '..wwwwwwwwwwwew.',
      '.wwwwwwwwwwwwww.',
      '.1OO111OOO1111O.',
      '................'
    ]
  };
})();
