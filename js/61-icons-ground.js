/* Item pictures: what people make when the stones on the grass run out and they go down after them, and what they bring up. */
(function () {
  'use strict';
  function pic(id, draw, opt) { var p = new G.Px(16, 16), rows = [], y; draw(p); for (y = 0; y < 16; y++) rows.push(p.d.slice(y * 16, y * 16 + 16).join('')); G.defIcon(id, rows, opt); }

  /* Three steps cut into the rock, a ladder, and a block that is ready to go. */
  G.defIcon('quarry', [
    '................',
    '.........i.hi...',
    '.........hihghg.',
    '.........w11122.',
    '.........233445.',
    '.........243455.',
    '.....wwww233445.',
    '.....111e.e4455.',
    '.....233ddd3455.',
    '.....243e.e4445.',
    '.www123.ddd3455.',
    '.1111233e.e4455.',
    '.23344wwwww3455.',
    '.24345112233455.',
    '.23344223344555.',
    '................'
  ]);
  /* The way into the hill: a frame of timber, the dark behind it, rails. */
  G.defIcon('mine', [
    '................',
    '......hi.hi.....',
    '....2221222h....',
    '...21122332233..',
    '..2edddddddcc34.',
    '.23eeeeeeeedd34.',
    '.23dckkkkkkcb44.',
    '.334dckkkkcb345.',
    '.224dckkKkcb345.',
    '.234dckkKkcb445.',
    '.334dckKk5cb455.',
    '.345dc2kk3cb455.',
    '.445dcbcba2b455.',
    '..45dc2bab3b55..',
    '....b2cbcba3....',
    '................'
  ]);
  pic('windlass', function (p) {
    p.rect(2, 2, 1, 12, 'e').rect(3, 2, 1, 12, 'c').rect(12, 2, 1, 12, 'd').rect(13, 2, 1, 12, 'b').set(2, 2, 'E').set(12, 2, 'e');
    p.rect(4, 4, 8, 1, 'e').rect(4, 5, 8, 1, 'd').rect(4, 6, 8, 1, 'c').rect(4, 7, 8, 1, 'b'); [5, 7, 9].forEach(function (x) { p.set(x, 4, 'w').set(x, 5, 'E').set(x, 6, 'E').set(x, 7, 'd'); });
    p.rect(14, 5, 1, 4, '3').set(14, 5, '1').set(14, 9, 'e').set(14, 10, 'c'); p.rect(9, 8, 1, 2, 'E');
    p.rect(7, 10, 5, 4, 'c').rect(7, 10, 1, 4, 'e').rect(8, 10, 1, 4, 'd').rect(11, 10, 1, 4, 'b').rect(7, 12, 5, 1, '4').set(7, 12, '2').set(7, 13, '.').set(11, 13, '.').set(8, 9, '3').set(10, 9, '3');
    p.rect(1, 14, 5, 1, 'b').rect(1, 14, 2, 1, 'c').rect(11, 14, 4, 1, 'a');
  });
  G.defIcon('mine_lamp', [
    '................',
    '......3224......',
    '.....3....4.....',
    '.....2....4.....',
    '.....xXxvvu.....',
    '......uuut......',
    '....xXxvvvut....',
    '....4OuXOo45....',
    '....2wuxvo35....',
    '....2OuXxu35....',
    '....2OvXxu35....',
    '....4nuvun45....',
    '....xXxvvvut....',
    '...xXxxvvvuut...',
    '...uvvvvuuutt...',
    '................'
  ]);
  G.defIcon('mine_cart', [
    '................',
    '................',
    '......1.........',
    '....1122.35.....',
    '...12233K5K2....',
    '..2223K3KKK233..',
    '.eEddddddddddcc.',
    '.dccccccccccccb.',
    '.3dcbcccbccccb5.',
    '..dcbcccbcccbb..',
    '..3dbcccbcccb5..',
    '...dcccccccbb...',
    '...4333333345...',
    '..3224...3224...',
    '..2w35...2w35...',
    '................'
  ]);
  /* A pump with its long handle, and what comes out of it. */
  G.defIcon('mine_pump', [
    '................',
    '..........eEe...',
    '.......eEEddcb..',
    '....x2dddcb.....',
    '....vXvb........',
    '....X24.........',
    '...xxvvt........',
    '...sSsut........',
    '...sSsuuuuu.....',
    '...sSsutttut....',
    '...xxvvt..ut....',
    '...sSsut..Oo....',
    '...sSsut..on....',
    '...sSsutoOwOoo..',
    '..xxxvvtnooOnnm.',
    '................'
  ]);
  /* A hole drilled into the rock, a fuse, and everybody has gone to stand somewhere else. */
  G.defIcon('blasting', [
    '................',
    '................',
    '..........x.x...',
    '...........X....',
    '.......eE.xwXx..',
    '......d..d.X....',
    '.....d....x.x...',
    '.....e..........',
    '...12d1122......',
    '..11dkK1x2233...',
    '.112Kkk2vx2334..',
    '.1222x223v33445.',
    '.222xv2333v3445.',
    '.233v333334x455.',
    '..3344444555v5..',
    '................'
  ]);
  pic('oil_well', function (p) {
    p.line(6, 2, 2, 13, 'e').line(7, 2, 3, 13, 'c').line(10, 2, 14, 13, 'c').line(9, 2, 13, 13, 'b'); p.rect(6, 1, 5, 2, 'd').rect(6, 1, 5, 1, 'E').set(10, 2, 'b');
    p.rect(6, 5, 5, 1, 'd').rect(5, 8, 7, 1, 'd').rect(4, 11, 9, 1, 'd'); p.rect(8, 3, 1, 10, '2').set(8, 7, '4').set(8, 10, '4'); [[6, 6], [10, 6], [5, 9], [11, 9], [6, 10], [10, 10], [7, 7], [9, 7], [7, 9], [9, 9], [6, 9], [10, 9], [6, 7], [10, 7], [9, 10], [7, 10], [9, 6], [7, 6]].forEach(function (q) { p.set(q[0], q[1], (q[0] + q[1]) % 3 ? 'k' : 'b'); });
    p.rect(2, 13, 13, 2, 'K').rect(4, 12, 9, 1, 'k').rect(1, 14, 14, 1, 'k').set(4, 13, 'n').set(5, 13, 'z').set(10, 13, 'H').set(11, 13, 'z').set(6, 14, 'z').set(12, 14, 'K');
  });
  /* It shakes one's teeth: a heavy yellow body, two handles, the long bit in the stone. */
  G.defIcon('rock_drill', [
    '................',
    '..43.....34.....',
    '..5K432234K5....',
    '.....XxvvK......',
    '.....xxvvu......',
    '.....xXvvuK5....',
    '.....xvkvu.5K...',
    '.....vvuut..K...',
    '......434...5...',
    '......2w4.......',
    '......235...x...',
    '.....12w42.X....',
    '...112135223....',
    '..11223k53334...',
    '..2233344445....',
    '................'
  ]);
  G.defIcon('salt', [
    '................',
    '................',
    '......ww........',
    '.....ww1S.......',
    '.....w11B.ww....',
    '...ww1SSBww1B...',
    '..ww1BwwSw1SB...',
    '..w11Sww1B1SA...',
    '..wSwww11SBwwB..',
    '.ww1Bw11SBww1SB.',
    '.w11Sw1SSBw11SA.',
    '.1wwS11SBAw1SBA.',
    '.1w1S1BBAA1SBAz.',
    '..SBBAAzzABBAz..',
    '................',
    '................'
  ]);
  G.defIcon('gem', [
    '................',
    '................',
    '................',
    '....wwwBBBAA....',
    '...wwBwBBAzAz...',
    '..wwBBwBBAzAAz..',
    '.wwwwwwBBAAAAzz.',
    '.wBBBBBAAAAAzzy.',
    '..BwBBBAAAzzzy..',
    '...BwBBAAAzzy...',
    '....BwBAAzzy....',
    '.....BBAAzy.....',
    '......BAzy......',
    '.......zy.......',
    '................',
    '................'
  ]);
  G.defIcon('ring', [
    '................',
    '......wOOo......',
    '.....wOoonm.....',
    '.....OOonnm.....',
    '......onnm......',
    '.....xXvvut.....',
    '...xXxxvvuutt...',
    '..xXxv....uutt..',
    '..Xxv......utt..',
    '..Xxv......vut..',
    '..xxv......vut..',
    '..xvvu....vXut..',
    '...vvvxxXXxut...',
    '....uuvvvvut....',
    '......tttt......',
    '................'
  ]);
  if (!G.art.icons.gem_ring) G.art.icons.gem_ring = G.art.icons.ring;          // js/41-digging.js calls it so
  /* Gray, stiff, and bedded in salt. */
  G.defIcon('salted_fish', [
    '................',
    '.......44.......',
    '.....443344.....',
    '....33w33334..4.',
    '..3333333w34.34.',
    '.32223433333443.',
    '.2wk3222w323233.',
    '.111222322123w4.',
    '..1112w1212.334.',
    '...w11111....4..',
    '..Sw..w14..w....',
    '.wwSw.wwS.wwSw..',
    '.wSwwwSwwwwwwSB.',
    '..1S1BS1wS1BSB..',
    '................',
    '................'
  ]);
  G.defIcon('salted_meat', [
    '................',
    '.....e..........',
    '....e.e.........',
    '....e.ew........',
    '.....ewwe.......',
    '.....wEe........',
    '....SeEst.......',
    '...Swsrrwt......',
    '..Swsrw1rqt.....',
    '..wsrrrrwrqt....',
    '..s1wrswr1qpt...',
    '..swrrrrrrwqt...',
    '..trrw1rwrqqt...',
    '...tqrrrqwqt....',
    '....ttqqqtt.....',
    '................'
  ]);
  /* The sign for everything about digging: a pick in broken ground. */
  G.defIcon('ui_dig', [
    '................',
    '................',
    '...ww1122.......',
    '..w1....233.....',
    '.w.......d33....',
    '........dcb3....',
    '.......dcb.33...',
    '......dcb...3...',
    '.....dcb........',
    '....dcb.........',
    '..1dcb.23.......',
    '.12cb1232b1.....',
    '.eddcdcb23cc....',
    '..ccbccbbcb.....',
    '................',
    '................'
  ]);
})();
