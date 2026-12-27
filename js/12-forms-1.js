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
      '.....98..87.....',
      '....99889877....',
      '.....998877.....',
      '....bEbEbEbE....',
      '.....9b88b7.....',
      '...998b88b877...',
      '..9988E888E877..',
      '..988888888877..',
      '.99888888888877.',
      '.98888888888877.',
      '.98888888888777.',
      '..888888887777..',
      '...7777777777...',
      '................',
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
      '.......88.......',
      '......8..7......',
      '.....8....7.....',
      '....8......7....',
      '...8........7...',
      '..8..........7..',
      '.99999999999987.',
      '.98888888888877.',
      '.98888888888877.',
      '.98888888888877.',
      '.97788888888777.',
      '.98877wE7777877.',
      '.98888be8888877.',
      '..777777777777..',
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
      '................',
      '.eeeeedddddddcb.',
      '.dccccccccccbbb.',
      '...E........E...',
      '...E........E...',
      '..E.E......E.E..',
      '..E.E......E.E..',
      '.ErzrE....EijhE.',
      '.99998....99998.',
      '.98887....98887.',
      '.98877....98877.',
      '..777......777..',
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
      '................',
      '....g...........',
      '...zz.....www...',
      '..zAzy.i.wnnnE..',
      '..zzzyijhwwwwE..',
      '..zzyyihgwwEEd..',
      '.9.yy.hgg.wEd.8.',
      '.89.........87..',
      '.99999999999987.',
      '.88888888888877.',
      '..777777777777..',
      '................',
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
      '......7777......',
      '.....7....7.....',
      '....99999987....',
      '...9988888877...',
      '..998888888877..',
      '..988888888877..',
      '..988888888877..',
      '..778888888777..',
      '.99777788777777.',
      '.98988xx8888787.',
      '.98999uu9998787.',
      '.98988888887787.',
      '.98988888887787.',
      '..777777777777..',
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
      '.......i........',
      '....dcihd.......',
      '..ddccdhdcb.....',
      '.99999999987....',
      '.98888888877....',
      '..9888888877....',
      '...988888877.ed.',
      '....77777777edb.',
      '..cccbedddddcb..',
      '.cddcb.bbbcbb...',
      '.cdadcb..cb.....',
      '.cddccb..cb.....',
      '..cccb..ccb.....',
      '................',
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
      '......eEEd......',
      '....eE....dd....',
      '...E........d...',
      '..E..........d..',
      '..999999999987..',
      '..9wOnnnnnnm87..',
      '..98onnnnnmm87..',
      '..998888888777..',
      '...9888888877...',
      '...9888888877...',
      '...8888888877...',
      '....98888877....',
      '....98888877....',
      '.....777777.....',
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
      '............998.',
      '...........98.7.',
      '...........98...',
      '..........98....',
      '..........98....',
      '.........98.....',
      '..99999998......',
      '.9uvvvvvu8......',
      '.9uvvvvvu87.....',
      '.98uuuuu887.....',
      '.9899999877.....',
      '.9888888877.....',
      '..98888877......',
      '....7777........',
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
      '...ij.ii.h......',
      '..jihijihhg.....',
      '.99999999988888.',
      '.98888888877777.',
      '.98a8a8a8a77....',
      '..98a8a8a877....',
      '..988a8a8877....',
      '...98888877.....',
      '....777777......',
      '................',
      '................',
      '......o.........',
      '..o...n...o.....',
      '..n.......n.....',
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
      '......9987......',
      '......9aa7......',
      '......9887......',
      '.99999999999987.',
      '.98888888888877.',
      '.98uut8888ig877.',
      '.9uvvut888ihg87.',
      '.9uvvut8uut8877.',
      '.98ttt8uvvut877.',
      '.9888888uvvut87.',
      '.98ih8888ttt877.',
      '.98ihg888888877.',
      '.98888888888877.',
      '.77777777777777.',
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
      '................',
      '..99999998......',
      '.9aammmmaa7.....',
      '.9onnnnnnm7.....',
      '.98999998777777.',
      '.9888888877..77.',
      '.9888888877...7.',
      '.9888888877...7.',
      '.9888888877..77.',
      '.98888888777777.',
      '.9888888877.....',
      '.9888888877.....',
      '..77777777......',
      '................',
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
      '................',
      '................',
      '.....zA.rs......',
      '...rszzrrrzA....',
      '..srrzyrrqzzy...',
      '.99999999999987.',
      '.98888888888877.',
      '.98888888888877.',
      '..988888888877..',
      '..988888888777..',
      '...8888888777...',
      '.....777777.....',
      '....88888877....',
      '................',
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
      '.998...9887.....',
      '.9899998888.....',
      '..98888888777...',
      '...988877...87..',
      '...988877....7..',
      '...988877....7..',
      '..99888877...7..',
      '.9988888877.87..',
      '.988888888777...',
      '.98888888877....',
      '.98888888877....',
      '.98888888877....',
      '..888888877.....',
      '...777777.......',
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
      '.....999988.....',
      '...9988888887...',
      '..998777777887..',
      '..987on8888987..',
      '.9878onnm8n8987.',
      '.987onknnnn8987.',
      '.9878nnnm8m8987.',
      '.987888m8888987.',
      '.98788888888987.',
      '.988Az8Az8Az987.',
      '..98zy8zy8zy87..',
      '..988899998877..',
      '...8888888777...',
      '.....777777.....',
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
      '...9998.........',
      '..977778........',
      '.97788889.......',
      '.977888889......',
      '.978888889......',
      '.978888899......',
      '..97888998......',
      '...999998.......',
      '.....77987......',
      '........987.....',
      '.........987....',
      '..........987...',
      '...........9887.',
      '............887.',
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
      '.....ed.........',
      '.....ed.........',
      '.....dc.........',
      '....wdcw........',
      '.999wwww877.....',
      '.8777777777.....',
      '..98888877......',
      '..cccccbbb......',
      '..98888877......',
      '.9888888877.....',
      '.988888887aXXx..',
      '.ccccccbbaXxxxv.',
      '.988888887axxxv.',
      '.777777777avvvu.',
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
      '..edddddddddcb..',
      '.......98.......',
      '.99999999999987.',
      '.98888888888877.',
      '..98...97...87..',
      '..98...78...87..',
      '..98.eddddc.87..',
      '..98.zAzzzy.87..',
      '..98.edbdcb.87..',
      '..98.edbdcb.87..',
      '..98.edbdcb.87..',
      '.99999999999987.',
      '.zz888888888877.',
      '..z.............',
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
      '...9999999988...',
      '..99b888888b87..',
      '.998b888888b777.',
      '.988b888888b877.',
      '.988b888888b877.',
      '.aaaaaaaaaaaaaa.',
      '.999b99xx99b987.',
      '.988b88vu88b877.',
      '.988b88uu88b877.',
      '.988b888888b877.',
      '.988b888888b877.',
      '.777b777777b777.',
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
      '...sst....ih....',
      '..ssttb..ihhg...',
      '..sttbb..utt....',
      '.99999999999987.',
      '.98aaaaaaaaaa87.',
      '.98asraaaEwaa87.',
      '.98srrqaeEEea87.',
      '.98rrqqaddeda87.',
      '.99999999999987.',
      '.98aaaaaaaaaa87.',
      '.98aonaazAaxv87.',
      '.98onnmazzyvu87.',
      '.99999999999987.',
      '.88..........77.',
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
      '......dccb......',
      '..EEe.9887.eEe..',
      '.E...e9887e...e.',
      '.E...b9887b...e.',
      '.E..99888877..e.',
      '..E998888877e...',
      '..998777777887..',
      '..987888889877..',
      '..987888889877..',
      '..987888889877..',
      '..988799998877..',
      '...8888888877...',
      '....88888777....',
      '.....777777.....',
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
      '.......99.......',
      '.....999999.....',
      '...9999889999...',
      '.99999987999999.',
      '.88999999999977.',
      '.88889999997777.',
      '..a8888997777a..',
      '..8aa888777aa7..',
      '..888aa87aa777..',
      '..88888aa77777..',
      '..888888777777..',
      '...8888877777...',
      '.....888777.....',
      '.......87.......',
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
      '................',
      '...ij..rs..ij...',
      '..ijihsrrqijih..',
      '..iihhrrrqiihh..',
      '.99999999999987.',
      '.98888888888877.',
      '.98a77aaaa77a87.',
      '.99999999999987.',
      '.98888888888877.',
      '.98a77aaaa77a87.',
      '.99999999999987.',
      '.98888888888877.',
      '.77777777777777.',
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
      '.......ed.......',
      '.......ed.......',
      '.......ed.......',
      '.......ed.......',
      '.......ed.......',
      '.......ed.......',
      '......dedc......',
      '.....d.ed.c.....',
      '....d..ed..c....',
      '.99999999999987.',
      '.98888888888877.',
      '.9.9.8.8.8.7.7..',
      '.9.8.8.8.8.7.7..',
      '................',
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
      '.ihgcccccccb....',
      '..h...b..ihg....',
      '....srrr..h.....',
      '....rrrrq.......',
      '..9.rrrqq.8.....',
      '..99.qqq.88.....',
      '..999999987.....',
      '..988888877.....',
      '...9888877......',
      '....7777dc......',
      '........edc.....',
      '.........edc....',
      '..........edc...',
      '...........dc...',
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
      '....99999998....',
      '..99aa7aa7aa88..',
      '.9aa7aa7aa7aa78.',
      '.97777777777778.',
      '.9aa7aa7aa7aa78.',
      '.97777777777778.',
      '.899aa7aa7aa887.',
      '.88899999998877.',
      '..888888888777..',
      '....88888777....',
      '................',
      '................',
      '...E...E...E....',
      '................',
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
      '......98....87..',
      '......99999987..',
      '.....98....87...',
      '.....98....87...',
      '.....99999987...',
      '....98....87....',
      '....98....87....',
      '....99999987....',
      '...98....87.....',
      '...98....87.....',
      '...99999987.....',
      '..98....87......',
      '..98....87......',
      '..77....77......',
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
      '.....dddddc.....',
      '.....d...cb.....',
      '.....dddccb.....',
      '.......dc.......',
      '.......dc.......',
      '.......dc.......',
      '...9999dc9998...',
      '...9888dc8887...',
      '...9888888877...',
      '...9888888877...',
      '...9888888877...',
      '....98888877....',
      '.....988877.....',
      '.......77.......',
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
      '..322...........',
      '..3222..........',
      '..433eeddc.Ee...',
      '...4......eEde..',
      '.99999999999987.',
      '.98888888888877.',
      '.77777777777777.',
      '..98........87..',
      '..98........87..',
      '..999999999987..',
      '..988888888877..',
      '..98........87..',
      '..98........87..',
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
      '..99999999......',
      '.9988888887.....',
      '.9887777887.....',
      '.987....887.....',
      '.987.eeeeeeeee..',
      '.987.dddddddddd.',
      '.987.EEEEEEEEE..',
      '.987.eeeeeeeeed.',
      '.987....23......',
      '.9887778238.....',
      '.9888888327.....',
      '..777777237.....',
      '........32......',
      '......222333....',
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
      '...........ddc..',
      '..........eddcb.',
      '.........edddcb.',
      '.........dddcbb.',
      '.........bccbb..',
      '........98bb....',
      '.......98.......',
      '......98........',
      '.....98.........',
      '.....9..........',
      '.stttKtttttttt..',
      '.ttttKttKttKttb.',
      '..bbbbbbbbbbbbb.',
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
      '....99999998....',
      '..9998888899887.',
      '.99888888898877.',
      '.98888888898877.',
      '..8888888897777.',
      '....7777dc77777.',
      '......bEbE......',
      '.......dc.......',
      '.......dc.......',
      '.......dc.......',
      '.......dc.......',
      '.......dc.......',
      '......eddc......',
      '......cccb......',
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
      '.........eddc...',
      '.........eddcb..',
      '........eddcb...',
      '........eddcb...',
      '.......bbbbb....',
      '.......9887.....',
      '......9887......',
      '......9887.EEe..',
      '.....9887.E..de.',
      '.....w887.E.Edd.',
      '....wwww...dd...',
      '.eeeeeeKKeeeeee.',
      '.dedddddddddddc.',
      '.cccccccccccccb.',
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
      '........9998....',
      '.......98888....',
      '.......98..98...',
      '........7..98...',
      '..........987...',
      '.........987....',
      '........bEb.....',
      '.......bEb......',
      '......987.......',
      '.....987........',
      '....987.........',
      '...987..........',
      '..987...........',
      '..77............',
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
      '..999888........',
      '.98aEaE87.......',
      '.9EEEEEE7998....',
      '.9aEaEaE7aE887..',
      '.9EEEEEE7EEEE87.',
      '.9aEaEaE7aEaEa7.',
      '.bbbbbbbbEEEEE7.',
      '.9aaaaaa7aEaEa7.',
      '.9EEEEEE7bbbbbb.',
      '.98aEaE87aaaaa7.',
      '..98EE87.EEEE87.',
      '...9887..8aE87..',
      '....87....987...',
      '....87.....87...',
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
      '.99..........99.',
      '.987........987.',
      '..987......987..',
      '...987....987...',
      '....987..987....',
      '.....987987.....',
      '......987a......',
      '......a987......',
      '.....987987.....',
      '....987..987....',
      '...987....987...',
      '.w987wwwwww987w.',
      '.wwwwwwwwwwwwOO.',
      '..OOOOOOOOOOOO..',
      '................'
    ]
  };
})();
