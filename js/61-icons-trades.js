/* What hangs over the door of somebody who is known for something (js/49-trades.js), once there are planks: a small board on an iron arm, and on it a boot, a loaf, a hammer, a fish.
   The same pictures stand on the cards. A mark is 9 dots wide and 7 high; the board around it is always the same. Then two hands and a pot, and a purse. */
(function () {
  var MARKS = {
    builder: ['....q....', '...qqq...', '..qqqqq..', 'qqqqqqqqq', '.wwwwwww.', '.wnwbwnw.', '.wwwbwww.'],
    mason: ['tttt.tttt', 'tttt.tttt', '.........', 't.tttt.tt', 't.tttt.tt', '.........', 'tttt.tttt'],
    potter: ['..ttttt..', '...tut...', '..tuuut..', '.tuvuuut.', '.tuuuuut.', '..tuuut..', '...ttt...'],
    weaver: ['..bbbbb..', '.b.....b.', 'bcbcbcbcb', '.cbcbcbc.', '.bcbcbcb.', '.cbcbcbc.', '..bbbbb..'],
    tailor: ['..m...m..', '.mmmmmmm.', 'mmnnnnnmm', 'm.nnnnm.m', '..nnnnm..', '..nnnnm..', '..mmmmm..'],
    tanner: ['..bbbb...', '..bccb...', '..bccb...', '..bccb...', '..bcccbb.', '..bccccb.', '..aaaaaa.'],
    cook: ['..3..3...', '...3..3..', '.........', '555555555', '.4444444.', '.4344444.', '..55555..'],
    baker: ['.........', '..ttttt..', '.tuEuEut.', 'tuEuEuuut', 'tuuuuuuut', 'tuuuuuutt', '.ttttttt.'],
    farmer: ['....t....', '..t.t.t..', '..ttttt..', '..t.t.t..', '...ttt...', '....g....', '....g....'],
    herder: ['..www....', '.wwwwwaa.', 'wwwwwwaaa', '.wwwwwa..', '..wwww...', '..a..a...', '..a..a...'],
    hunter: ['..bb.....', '..4.b....', '..4..b...', '444444qqq', '..4..b...', '..4.b....', '..bb.....'],
    fisher: ['.........', '..mmm...m', '.mnnnm.mm', 'mknnnnmm.', '.mnnnm.mm', '..mmm...m', '.........'],
    forager: ['...qqq...', '..qqwqq..', '.qwqqqqq.', '.qqqqwqq.', '...www...', '...ww1...', '...ww1...'],
    healer: ['....g.gg.', '.gg.ghhg.', '.ghggg...', '..gg.g.g.', '....ghhg.', '....gg...', '....g....'],
    teacher: ['.........', '.www.www.', 'qwwwkwwwq', 'qw3wkw3wq', 'qwwwkwwwq', 'q33wkw33q', 'qqqqqqqqq'],
    toolmaker: ['.4444444.', '.4333334.', '...bcb...', '....c....', '....c....', '....c....', '....c....'],
    smith: ['....v....', '555555555', '.4444444.', '...444...', '...444...', '..44444..', '.5555555.'],
    miner: ['..55555..', '.5..c..5.', '5...c...5', '....c....', '....c....', '....c....', '....c....'],
    shipwright: ['....b....', '...wb....', '..wwbw...', '.wwwbww..', '....b....', 'bbbbbbbbb', '.ccccccc.'],
    trader: ['....5....', '.5555555.', '.5..5..5.', '5.5.5.5.5', 'ttt.5.ttt', '....5....', '..55555..'],
    singer: ['...kkkkk.', '...k...k.', '...k...k.', '...k...k.', '.kkk.kkk.', '.kkk.kkk.', '.........'],
    sculptor: ['...333...', '...3k3...', '...333...', '..33333..', '...333...', '..44444..', '.5555555.'],
    scribe: ['......ww.', '.....wwn.', '....wwn..', '...wwn...', '...wn....', '..k......', '.k.kkkkk.'],
    engineer: ['...444...', '.4444444.', '.44...44.', '444.5.444', '.44...44.', '.4444444.', '...444...']
  };
  function board(mark) {
    var rows = ['................', '.4444444444444..', '...3.......3....', '.ccccccccccccc..'], i;
    for (i = 0; i < 9; i++) rows.push('.c' + (i && i < 8 ? 'e' + mark[i - 1].replace(/\./g, 'e') + 'e' : 'eeeeeeeeeee') + 'b..');
    rows.push('.bbbbbbbbbbbbb..', '................', '................'); return rows;
  }
  Object.keys(MARKS).forEach(function (k) { G.defIcon('job_' + k, board(MARKS[k])); });
})();
/* Two hands, and between them what one gives the other. */
G.defIcon('ui_deal', [
  '................',
  '.....ttttt......',
  '......uuu.......',
  '.....uuuuu......',
  '....uvuuuut.....',
  '....uvuuuut.....',
  '....uuuuuut.....',
  '.....uuuut......',
  '..SSSSSSdddddd..',
  'mmSSSSSSddddddqq',
  'mmSsSsSsdcdcddqq',
  'mm.s.s.scdcdc.qq',
  'll.............p',
  '................',
  '................',
  '................'
]);
G.defIcon('ui_purse', [
  '................',
  '.....cc.cc......',
  '.....cdccc......',
  '......qqq.......',
  '.....cdccc......',
  '....cddcccc.....',
  '...cddcccccb....',
  '...cdcccccbb....',
  '...cdcccccbb....',
  '...ccccccccb....',
  '...cccccccbb.xx.',
  '....cccccbb.xXvv',
  '.....bbbbb..xvvu',
  '.............uu.',
  '................',
  '................'
]);
