/* Item pictures: the signs of the groups people form (sd_, one for each end of every ideal), of the ways a town can decide things (rule_), of what somebody
   holds to be right (mo_), and five more for what goes on between people. None of them stands for anything outside this garden. */
(function () {
  'use strict';
  var OWN = { line: false };                             // for pictures that draw their own outline, because steam, light and speed have none
  function pic(id, draw, opt) { var p = new G.Px(16, 16), rows = [], y; draw(p); for (y = 0; y < 16; y++) rows.push(p.d.slice(y * 16, y * 16 + 16).join('')); G.defIcon(id, rows, opt); }
  /* Something in front of what is there already, with a dark line of its own around it. */
  function over(p, x, y, rows, flip) { var q = new G.Px(16, 16).stamp(x, y, rows).outline(); return p.blit(flip ? q.flip() : q, 0, 0); }

  /* ================================================================ groups */
  /* What you make is yours; what we have, we share. */
  G.defIcon('sd_own1', [
    '................',
    '................',
    '...xvAAAAAAxv...',
    '..AxvAAzzzzxvz..',
    '.AAxvAzzzzzxvzy.',
    '.Azxvzzzzzzxvyy.',
    '.xxxxxXXxvvvvvu.',
    '.KKKKKXxvuKKKKK.',
    '.Azxvzxkkvzxvzy.',
    '.Azxvzxkkvzxvzy.',
    '.Azxvzvvuuzxvzy.',
    '.zzxvzzzzzzxvyy.',
    '.zzvuzyyyyyvuyy.',
    '.yyuuyyyyyyuuyy.',
    '................',
    '................'
  ]);
  G.defIcon('sd_own2', [
    '................',
    '.EE.....EE...Ee.',
    '.EEe...EEed.EEe.',
    '..Eed..EEed.eed.',
    '....d...ed..d...',
    '.....d..d..d....',
    '..jjjiiiiiiiih..',
    '..iKKKKKKKKKKh..',
    '..ghhhhhhhhhhg..',
    '.jjiiiiiiiiihhg.',
    '.jjwiwiwiwiwihg.',
    '.jiiwiwiwiwihhg.',
    '.iiiiiiiiiihhhg.',
    '..hiiiiiihhhgg..',
    '....gggggggg....',
    '................'
  ]);
  /* The door stays open; our own come first. */
  G.defIcon('sd_open1', [
    '................',
    '.............cb.',
    '..eedddddd.ddcb.',
    '..evvvvvvbdccbb.',
    '..dvxxxxvbdcccb.',
    '..dvxXXxvbdbbcb.',
    '..dvxXXxvbdcccb.',
    '..dvxXXxvbdcxcb.',
    '..dvxXXxvbdcccb.',
    '..dvxXXxvbdbbcb.',
    '..dvxXXxvbdcccb.',
    '..dvxXXxvbdcccb.',
    '..dxxXXXxbdcccb.',
    '..xxXXXXxxvdccb.',
    '.vxxXXXXXxxv.cb.',
    '................'
  ]);
  pic('sd_open2', function (p) {
    p.stamp(1, 1, ['.....HHFF.cb..', '....HHFFFFcb..', '...HHFFFFFFb..', '..HHFFFFFFFF..', '.HHFFFFFFFFFD.', 'HFDDDDDDDDDDDD', '..EEEaxvaEee..', '..EEEavuaEee..', '..EEeeeeeeed..', '..Eeeeeeeeed..']).outline();
    over(p, 1, 10, ['w..w..w..w..w.', 'w1.w1.w1.w1.w1', 'w12w12w12w12w1', 'w1.w1.w1.w1.w1', '12.12.12.12.12']).set(9, 12, 'v');
  }, OWN);
  /* Try it and see; keep what has always worked. */
  pic('sd_new1', function (p) {
    p.stamp(4, 4, ['...BBBCC...', '..BBCCCCq..', '.BBCkCkCCq.', 'BBCkkCkkCCq', 'BCCCxxvCCCq', 'BCkkxkvkkCq', 'CCCCvvuCCqq', 'CCCkkCkkCqq', '.CCCkCkCqq.', '..CCCqqqq..', '...qqqqq...']).outline();
    p.rect(2, 3, 3, 1, 'B').rect(1, 5, 4, 1, 'C').rect(1, 9, 2, 1, 'C').rect(1, 13, 4, 1, 'C');
  }, OWN);
  G.defIcon('sd_new2', [
    '................',
    '................',
    '.....eEEEEe.....',
    '...EEEeeeEEEe...',
    '..EEe333333eEe..',
    '..EE3EEEEee3Ee..',
    '..EE3Ee44ee3Ee..',
    '..EEe3eeee3eEe..',
    '..3eEE3333eee5..',
    '..223eeeeee345..',
    '..223344344445..',
    '..234334344345..',
    '.2233434344445..',
    '.223i434434445i.',
    '.22hi.445.44.5h.',
    '................'
  ]);
  /* Talk, and then talk again; nobody pushes us around. */
  pic('sd_peace1', function (p) {
    p.stamp(1, 6, ['.wwwww..wwwww.', '.wtuu1..wtuu1.', 'wwwww1..wwwwww', 'w.onnm..srrq.1', 'w.onnm..srrq.1', 'w.www1..www1.1', '.1www1..www11.', '..www1..www1..', '..1122..1122..']).outline();
    [5, 11].forEach(function (x) { p.set(x, 1, '2').set(x - 1, 2, '3').set(x - 1, 3, '2').set(x, 4, '3'); });
  }, OWN);
  G.defIcon('sd_peace2', [
    '................',
    '....11222233....',
    '..112uuuttt334..',
    '.112uutbttbtb34.',
    '.12uuttbttbttb4.',
    '.13344444444445.',
    '.24525552555255.',
    '.13uuttbttbttb4.',
    '.12uuttbtxxvtb4.',
    '.12uuttbtxavtb4.',
    '.23uuttbtvvutb4.',
    '.13344444444445.',
    '.24525552555255.',
    '.12uuttbttbttb4.',
    '.22tuttbttbtbb4.',
    '................'
  ]);
  /* Let people do as they like; somebody has to say how it is done. */
  pic('sd_free1', function (p) {
    p.stamp(1, 1, ['..oO...Oo.....', '..noO.Ooo.OO..', '...nooOonOOkO.', '.n.nnoooOOOOOv', '..nmnnnooOOO..', '....mmnnO.....']).outline();
    over(p, 2, 9, ['..S.S....', 'S.S.S.S..', 'S.S.S.S..', 'SSSSSSs.S', '.SSSSssSs', '..nnnm...']);
  }, OWN);
  /* A measuring rod with even marks and brass ends. It leans, so that the marks can stay upright and sharp. */
  pic('sd_free2', function (p) {
    var x, y, top;
    for (x = 1; x < 15; x++) {
      top = 8 - ((x - 1) >> 1);
      for (y = 0; y < 7; y++) p.set(x, top + y, x === 1 ? (y < 5 ? 'x' : 'v') : x === 14 ? (y < 2 ? 'v' : 'u') : 'srrrrqp'[y]);
      if (x % 2 && x > 1) p.rect(x, top, 1, x % 4 === 3 ? 4 : 2, 'w');
    }
  });
  /* The woods are not ours; there is so much to build. */
  G.defIcon('sd_earth1', [
    '................',
    '.....h..........',
    '....hgg.........',
    '....hgf....h....',
    '...hhggf..hgg...',
    '....hgf...hgf...',
    '...hhggf.hhggf..',
    '..hhgggff.hgf...',
    '...hggff.hhggf..',
    '..hhggggfkgggff.',
    '.hhggggffkhggf..',
    '.hggggfffkhggff.',
    '.ffffffff.fffff.',
    '....bca...bca...',
    '....bca...bca...',
    '................'
  ]);
  pic('sd_earth2', function (p) {
    p.stamp(1, 9, ['xxxxxxxxxxxxxE', 'vvuuuuuvuuutEd', 'uuutuuuuuuutde', 'uuuuuutttuutEd', 'tttttttttttbdc']).outline();
    over(p, 1, 1, ['.11122........', '.12233........', 'e12233eeeeeeee', 'c12234dddddddc', '.12234cccccccb', '.22334........', '.23345........']).rect(3, 9, 3, 1, 'a');
  }, OWN);
  /* There is more than we can see; show it to me. */
  G.defIcon('sd_sky1', [
    '................',
    '............x...',
    '.....dcb....X...',
    '....dc.cb.xXwXx.',
    '....onnmm...X...',
    '...oOnnnmm..x...',
    '...oOnnnmm......',
    '..ooOnnnmml.....',
    '..onOnnnmml.....',
    '..onOnnnmml.....',
    '..onOnnnmmll....',
    '.oonnnnnnmmll...',
    '.oOOonnnnmmml...',
    '.mmmmmmmlllll...',
    '.....xvvu.......',
    '................'
  ]);
  G.defIcon('sd_sky2', [
    '................',
    '....HHHFF.......',
    '...HOOOOHF......',
    '..HOwwOOHHF.....',
    '.HOwO112HHHF....',
    '.HOO112223HF....',
    '.FO11222333D....',
    '.FH12232334D....',
    '.FHH333444HD....',
    '..FHH444HHD.....',
    '...FHHHHDDvu....',
    '....FFDDDvuFF...',
    '..........FFDD..',
    '...........FDDD.',
    '............DD..',
    '................'
  ]);

  /* The ribbon that members wear: light, base, shadow. Each has the main colour of its sign, and the fourteen bases lie as far apart as the palette allows. */
  G._.SIDE_INK = {
    sd_own1: ['A', 'z', 'y'], sd_own2: ['j', 'i', 'h'],
    sd_open1: ['x', 'v', 'u'], sd_open2: ['H', 'F', 'D'],
    sd_new1: ['B', 'C', 'q'], sd_new2: ['2', '3', '4'],
    sd_peace1: ['w', '1', '2'], sd_peace2: ['u', 't', 'b'],
    sd_free1: ['O', 'o', 'n'], sd_free2: ['r', 'q', 'p'],
    sd_earth1: ['h', 'g', 'f'], sd_earth2: ['v', 'u', 't'],
    sd_sky1: ['n', 'm', 'l'], sd_sky2: ['O', 'H', 'F']
  };

  /* ================================================================ ways of deciding */
  pic('rule_elders', function (p) {
    over(p, 1, 1, ['..12..', '.1122.', '112222', '1SSSS2', '1KSKS3', '2SSSs3', '.SqSs.', '..Ss..']);
    over(p, 9, 1, ['.wddc.', 'wddddc', '1ddcc2', '1KcKc2', '1dccc2', 'w111b2', '.w112.', '..12..']);
    over(p, 5, 6, ['.1122.', '112222', '1eeed2', '1KeKd2', '1eedd2', 'wwww12', '.www1.', '.ww12.', '..12..']);
  }, OWN);
  /* Hair, face and collar of eight people around a fire; of the three nearest to us, only the backs of their heads. */
  pic('rule_circle', function (p) {
    p.disc(7.5, 7.5, 6.9, 'd').disc(7, 7, 5.6, 'e').disc(7.5, 7.5, 2.6, 'd').outline();
    [[7, 1, 'bb', 'dd', 'rq'], [11, 2, '12', 'SS', 'zy'], [3, 2, 'uu', 'SS', 'nm'], [13, 6, 'tt', 'SS', 'hg'], [1, 6, 'aa', 'cc', 'vu'], [11, 10, 'vv', 'vu', 'qp'], [3, 10, 'bb', 'ba', 'FD'], [7, 11, '33', '34', 'w1']].forEach(function (q) { over(p, q[0], q[1], q.slice(2)); });
    p.stamp(6, 6, ['.xv.', 'xXXv', 'uvvu']);
  }, OWN);
  pic('rule_leader', function (p) {
    over(p, 1, 7, ['.aaa.', 'aaaaK', 'accbK', 'aKcKb', '.ccb.', '44445', '34445', '34445']);
    over(p, 10, 8, ['.333.', '33334', '3ccb4', 'cKcKb', '.ccb.', '22334', '23334']);
    over(p, 4, 3, ['..bbb...', '.bbbba..', '.bdddd..', '.dKdKc..', '.dddcc..', '..dcc...', '.rrrqqd.', 'rrrrqqp.', 'drrrqp..', '.xxvvu..', '.bb.bb..', '.aa.aa..']);
    over(p, 10, 1, ['.44.', 'xXXv', 'xXxv', 'vvvu', '.d..', '.d..', 'dd..']);
  }, OWN);
  G.defIcon('rule_house', [
    '................',
    '......dddc......',
    '.....dEjhEc.....',
    '.xv..dEihEc..xv.',
    '.vu..dEEgEc..vu.',
    '.dcddddddddddcb.',
    '..dcrrrrqqqqcb..',
    '..dcrqqqqqqpcb..',
    '..dcrqqqqqqpcb..',
    '.eddcqqqqqpcddc.',
    '.dcsrrrrrrrqqcb.',
    '.dcrqqqqqqqpqcb.',
    '.dcccccccccccbb.',
    '.dc..........cb.',
    '.cb..........bb.',
    '................'
  ]);
  pic('rule_keepers', function (p) {
    p.stamp(6, 2, ['.xx.', 'xXXv', 'xXXv', '.vv.']).outline();
    over(p, 1, 6, ['..d...', '..d.d.', 'd.d.d.', 'd.d.d.', 'dddddd', 'dddddc', '.dddc.', '.zAzz.', 'zAzzzy']);
    over(p, 1, 6, ['..S...', '..S.S.', 'S.S.S.', 'S.S.S.', 'SSSSSS', 'SSSSSs', '.SSSs.', '.mnmm.', 'mnmmml'], true);
    p.set(3, 1, 'x').set(4, 2, 'x').rect(2, 4, 2, 1, 'x').set(12, 1, 'v').set(11, 2, 'v').rect(12, 4, 2, 1, 'v');
  }, OWN);
  /* Hammer, ear of grain and needle: the tops apart, the ends together. */
  pic('rule_crafts', function (p) {
    p.stamp(9, 1, ['...11', '..1k2', '..112', '..12.', '..12.', '.11..', '.12..', '.12..', '11...', '12...', '12...', '1....', '2....', '2....']).outline();
    over(p, 5, 1, ['..x..', '.xvv.', 'xXtvv', '.xvu.', 'xXtvv', '.xvu.', 'xvtvu', '..v..', '..i..', '..h..', '..h..', '..h..', '..g..']);
    over(p, 1, 2, ['..12....', '1122....', '12233...', '2233....', '.3d.....', '..dc....', '..dc....', '...dc...', '...dc...', '....dc..', '.....dc.', '.....dc.', '......db']);
  }, OWN);
  /* The table from above, a chair on every side. */
  pic('rule_council', function (p) {
    p.rect(4, 4, 8, 8, 'e').rect(4, 4, 8, 1, 'E').rect(4, 4, 1, 8, 'E').rect(11, 5, 1, 7, 'd').rect(4, 11, 8, 1, 'c').rect(5, 6, 6, 1, 'd').rect(5, 9, 6, 1, 'd').stamp(5, 7, ['ww', 'w2']).stamp(9, 5, ['q', 'q']);
    p.rect(5, 1, 6, 1, 'b').rect(6, 2, 4, 1, 'n').rect(1, 5, 1, 6, 'b').rect(2, 6, 1, 4, 'n').rect(6, 13, 4, 1, 'm').rect(5, 14, 6, 1, 'b').rect(13, 6, 1, 4, 'm').rect(14, 5, 1, 6, 'b');
  });
  G.defIcon('rule_votes', [
    '................',
    '.......sr.......',
    '.......rq.......',
    '................',
    '................',
    '....oOOOOOon....',
    '....nllllllm....',
    '...OwOHHHHHoo...',
    '..OwwOHHHHHHon..',
    '..OwO12HSdH3on..',
    '..O12233dc344n..',
    '..Oqr2c312Sddn..',
    '..Orq234q3c1cn..',
    '...n33dqr344m...',
    '....nnnnmmmm....',
    '................'
  ]);
  pic('rule_strong', function (p) {
    p.stamp(1, 1, ['..v........v..', '..4333333345..', '..4555555555..', '..4KKKKKKKK5..', '..4KKKKKKKK5..', '..4KKKKKKKK5..', '..4KKKKKKKK5..', '.34KKKKKKKK54.', '334KKKKKKKK544', '345KKKKKKKK554', '34.44444444.45', '34..........45', '34..........45', '45..........55']).outline();
    over(p, 4, 2, ['..aaaa..', '..aaaa..', '..dddc..', '..KddK..', '..dddc..', '.rrddqq.', 'rrrrqqqq', 'rdddddcq', 'cddddddc', '.rrrqqq.', '.555544.', '.55..44.', '.aa..aa.']);
  }, OWN);

  /* ================================================================ what goes on between people */
  pic('ui_grudge', function (p) {
    over(p, 1, 2, ['..bbbb.', '.bbbbbb', '.ddbbbb', '.aaddbb', '.dkddbb', 'dddddcb', '.ddddcb', '.aaddc.', '..dddc.', '...dc..', '.hhhhg.', 'hhhhggg']);
    over(p, 8, 2, ['.uuuu..', 'uuuuuu.', 'uuuuSS.', 'uuSSaa.', 'uuSSkS.', 'usSSSSS', 'usSSSS.', '.sSSaa.', '.sSSS..', '..sS...', '.nnnnm.', 'nnnnmmm']);
  }, OWN);
  pic('ui_fist', function (p) {
    over(p, 1, 6, ['..dddd.', 'rqddddc', 'rqdcccd', 'rqddddc', 'rqdcccd', 'rqddddc', '..cccc.']);
    over(p, 8, 6, ['.SSSS..', 'SSSSSnm', 'SsssSnm', 'SSSSSnm', 'SsssSnm', 'SSSSsnm', '.ssss..']);
    p.stamp(5, 1, ['x..xv..', '.x.xvu.', '..xXv..', '.vXXxu.', '...v...']);
  }, OWN);
  G.defIcon('ui_idol', [
    '................',
    '......xvvu......',
    '.....eeddcb.....',
    '.....eKddKb.....',
    '.....edddcb.....',
    '......bbbb......',
    '....eeddddcb....',
    '....edddddcb....',
    '....eEEEeedb....',
    '....bbbbbbaa....',
    '.....vvvvuu.....',
    '....eddddccb....',
    '...1111222233...',
    '..122222233334..',
    '.11111222223334.',
    '................'
  ]);
  G.defIcon('ui_ideal', [
    '................',
    '.....bbbbaa.....',
    '....bbbbbbaa....',
    '....bddddcca....',
    '....bdKddKca....',
    '.....dddddc.....',
    '......dqqc......',
    '......dccb......',
    '...AAzxxxvzzy...',
    '..AAzxXXXxvzzy..',
    '..AzzxXwXXvuzy..',
    '..AzzxXXXxvuzy..',
    '..Azzvxxxvuzyy..',
    '..zzzzvvuuzzyy..',
    '..zyzzzzzzzyyy..',
    '................'
  ]);
  pic('ui_speech', function (p) {
    p.stamp(1, 11, ['.eEEEEEEe..', '.edccccde..', '.bcbbcbba..', 'bbcbbcbbab.']).outline();
    over(p, 3, 1, ['.uuu..', 'uuuut.', 'uSSSS.', 'SKSKS.', '.SSSs.', 'nnnmm.', 'nnnmmS', 'Snnm..', '.nnm..', '.b.b..']);
    over(p, 9, 1, ['.wwww.', 'w333ww', 'wwwwww', 'w33ww1', '.wwww.', 'w.....']);
  }, OWN);

  /* ================================================================ what somebody holds to be right */
  /* Others first: a loaf, held out with both hands. */
  pic('mo_care', function (p) {
    var hand = ['S.....', 'S.....', 'SS....', 'SSS.SS', 'SSSSS.', 'sSSSSS', '.sSSS.', '..nnm.', '..nnm.'];
    p.stamp(3, 1, ['...eeee...', '.eEEeeeed.', 'eEeedEedec', 'eeedEedEdc', 'eddEedddcb', '.dccccccb.']).outline(); over(p, 1, 5, hand); over(p, 1, 5, hand, true);
  }, OWN);
  /* Everything belongs together: one ring of leaf, paw and person. */
  pic('mo_whole', function (p) {
    var x, y, d;
    for (y = 1; y < 15; y++) for (x = 1; x < 15; x++) { d = Math.hypot(x - 7.5, y - 7.8); if (d > 4.6 && d < 6.2) p.set(x, y, x + y < 13 ? 'x' : x + y < 19 ? 'v' : 'u'); }
    p.outline(); over(p, 5, 1, ['...jii', '.jiiih', 'jiihih', 'iihhh.', 'ihhg..', 'g.....']); over(p, 10, 8, ['.d.d.', 'd.d.c', '.ddc.', 'dddcc', 'ddccb', '.c.b.']); over(p, 1, 6, ['.uu.', '.SS.', '.SS.', 'nnnm', 'nnnm', 'Snms', '.nm.', '.b.b']);
  }, OWN);
  /* Something good watches over us: a dome of light above one small person. */
  pic('mo_divine', function (p) {
    p.disc(7.5, 8, 6.9, 'v').disc(7.5, 8, 5.1, 'x').disc(7.5, 8, 3.3, 'X').rect(1, 13, 14, 1, 'i').rect(1, 14, 14, 1, 'h').rect(7, 3, 2, 2, 'w').set(5, 5, 'w').set(10, 5, 'w').outline();
    over(p, 6, 7, ['.bb.', '.dd.', 'onnm', 'dnmd', '.nm.', '.nm.', '.bb.']);
  }, OWN);
  /* There are powers nobody talks about: a tooth, a bead and a feather on a string, under a thin moon. */
  pic('mo_hidden', function (p) {
    p.disc(7.5, 7.5, 6.9, 'y').disc(8, 8, 6, 'K').outline().stamp(2, 2, ['..xx', '.xX.', 'xX..', 'xX..', 'xx..', '.xx.', '..xv']);
    p.stamp(8, 1, ['..e..', '..d..', '..e..', '.ded.', 'e.A.e', '..z..', '..A..']).stamp(7, 6, ['ww1', 'ww1', '.w1', '.w2', '.1.']).stamp(11, 6, ['.o.', 'oOn', 'oOn', 'oOm', 'nOm', 'nm.', '.m.']);
  }, OWN);
  /* A word is a word: two hands, and one ribbon around both. */
  pic('mo_duty', function (p) {
    over(p, 1, 3, ['....SS........', 'ii.SSSS.......', 'iiSSSSSS......', 'iiSSSSSSS.....', 'ihSSSSSSS.....', 'ihsSSSSSSS....', 'hh..sSSSSSS...', '......SsSsS...']);
    over(p, 1, 3, ['.........dd...', '........ddd.mm', '.......dddddnm', '.....dddddddnm', '.......dddddnm', '.....dddddddnm', '.......ddddcmm', '......ddcc....']).rect(10, 4, 1, 7, 'r').rect(11, 4, 1, 7, 'q');
    over(p, 8, 11, ['.rrq.', 'rr.qq', 'r...q']);
  }, OWN);
  /* To each their share. */
  G.defIcon('mo_fair', [
    '................',
    '.......xv.......',
    '.......vu.......',
    '.eeddddcdddddcc.',
    '..c....dc....b..',
    '..c....dc....b..',
    '.c.c...dc...b.b.',
    '..dde..dc..dde..',
    '.edddc.dc.edddc.',
    '.vvvvu.dc.vvvvu.',
    '..vuu..dc..vuu..',
    '.......dc.......',
    '.......dc.......',
    '.....eeddcc.....',
    '....ddddcccb....',
    '................'
  ]);
  /* Everybody looks after themselves: one small roof, one person. */
  pic('mo_own', function (p) {
    p.stamp(1, 1, ['......Ee......', '....EEeeed....', '..EEeeedeedd..', 'EEeededeededdc', 'dccdccdccdccbb']).rect(2, 6, 1, 7, 'd').rect(13, 6, 1, 7, 'b').stamp(1, 13, ['hhihhihhhihhgg']).outline();
    over(p, 5, 6, ['.aaaa.', '.dddd.', '.KdKd.', '.dddc.', 'zAzzzy', 'zzzzzy', 'dzzyyc']).set(5, 13, 'h').set(10, 13, 'h');
  }, OWN);
})();
