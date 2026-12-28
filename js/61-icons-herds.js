/* Item pictures for life with animals: halter, bridle, saddle, horse collar, wagon, shears, churn, butter, stable and hay barn (design/HERDS.md, js/14-herd-items.js).
   How they are drawn is in design/ART.md. */
(function () {
  'use strict';
  const F = G._.film, TAU = Math.PI * 2;
  /* The outermost pixels belong to the line around the picture. */
  const inside = px => { for (let i = 0; i < 16; i++) px.d[i] = px.d[240 + i] = px.d[i * 16] = px.d[i * 16 + 15] = '.'; return px; };
  /* A picture that is drawn anew for every moment: draw(px, f), and f 0 is the still one. */
  const live = (id, n, ms, draw, over) => G.defIcon(id, () => inside(draw(new G.Px(16, 16), 0)), { n, ms, film: (px, f) => { px.d = inside(draw(px.clear(), f)).d; }, over });
  /* One part in front of another: its dark line is seen only where it crosses what is behind it. */
  function before(px, q) { const l = q.clone().contour(); for (let i = 0; i < l.d.length; i++) if (l.d[i] !== '.' && (q.d[i] !== '.' || px.d[i] !== '.')) px.d[i] = l.d[i]; return px; }

  /* ---- one loop around the nose, one behind the ears; the horse blinks and flicks an ear */
  live('halter', 18, 110, function (px, f) {
    px.stamp(0, 0, [
      '................',
      '.......E..E.....',
      '......EeE.EdE...',
      '......eEEEeded..',
      '.....EEEEEEuded.',
      '....EEEEEEeudec.',
      '....EEkEEEeuedc.',
      '...EEEEEEEuEedc.',
      '..uEEEEEEueEedc.',
      '..EuuEEuueEeddc.',
      '.EEEEuueEEeeddc.',
      '.SESEEuEeeeddc..',
      '.SkSEEueeddcc...',
      '..SSee.udcc.....',
      '.......u........',
      '........uu......'
    ]);
    if (f === 5 || f === 6) px.set(6, 6, 'c'); if (f > 9 && f < 13) px.set(10, 1, '.').set(10, 2, 'e').set(11, 2, 'E').set(12, 1, 'E').set(12, 2, 'd'); const s = [0, 0, 1, 1, 1, 0, 0, -1, -1, 0, 0, 1, 0, 0, 0, 0, 0, 0][f]; px.rect(6, 14, 6, 2, '.').set(7 + (s > 0 ? 1 : 0), 14, 'u'); return px;
  });

  /* ---- straps, a ring at the corner of the mouth, and two reins; it chews on the bit and shakes its mane */
  live('bridle', 16, 120, function (px, f) {
    const j = f > 2 && f < 11 && f % 4 < 2 ? 1 : 0; px.stamp(0, 0, [
      '................',
      '.......c..b.....',
      '......cScbbkK...',
      '......dccccrkK..',
      '.....dcccccrkkK.',
      '....dcccccrckkK.',
      '....dckcccrcbkk.',
      '...dcccccrccbkK.',
      '..rdccccrcccbkk.',
      '..crrccrrccbbkK.',
      '.dcccrvrccbbbkk.',
      '.dcccxXvccbbkk..',
      '.dkcccvrbbbak...',
      '..bccb..rr.a....',
      '..........rr....',
      '................'
    ]);
    if (j) px.set(2, 13, '.').set(3, 13, 'b').rect(2, 13, 4, 1, 'a').rect(3, 14, 3, 1, 'b').set(3, 14, 'c'); if (f > 11) [[13, 3], [14, 5], [14, 7]].forEach(([x, y]) => px.set(x, y, 'k')); return px;
  }, (px, f) => px.star(6, 11, f - 12));

  /* ---- a seat of leather on a red blanket, and a stirrup that swings */
  live('saddle', 14, 120, function (px, f) {
    const s = [0, 0, 1, 1, 1, 0, 0, -1, -1, 0, 0, 1, 0, 0][f]; px.stamp(0, 0, [
      '................',
      '...ed.......dd..',
      '..eddc.....edcb.',
      '..eddcc..ddddcb.',
      '..cddddddddddcb.',
      '.srcddddddddcbq.',
      '.srrccccccccbrq.',
      '.srredddddcbrrq.',
      '.vxvedddddcbvvt.',
      '.srredddddcbrrq.',
      '.srrrcccccbrrqp.',
      '..qqqqqcbqqqqp..'
    ]);
    return px.rect(7, 7, 1, 5, 'b').rect(6, 7, 1, 5, 'e').set(6 + (s > 0 ? 1 : 0), 11, 'c').set(6 + s, 12, 'c').rect(5 + s, 13, 1, 2, 'x').rect(8 + s, 13, 1, 2, 't').rect(5 + s, 14, 4, 1, 'v').set(5 + s, 14, 'x').set(6 + s, 13, 'v').set(7 + s, 13, 'v');
  });

  /* ---- a padded ring that rests on the shoulders and not on the throat; the small bells on it ring */
  live('horse_collar', 14, 120, function (px, f) {
    px.stamp(0, 0, [
      '................',
      '....vt...xv.....',
      '....xvd.dvt.....',
      '.....ddcddc.....',
      '....eddccccb....',
      '...edc.a.cccb...',
      '..rdcb...accbp..',
      '..rdc.....acbp..',
      '..rdc.....acbp..',
      '.xrdc.....acbpt.',
      '.vrdcb...accbpt.',
      '..rrdc...ccbqp..',
      '...rrdcccccqp...',
      '....rrdcccqp....',
      '.....qqqqpp.....',
      '................'
    ]); const s = f > 1 && f < 10 ? (f >> 1) % 2 : 0; return px.set(4 + s, 1, 'v').set(9 + s, 1, 'x');
  }, (px, f) => { px.star(1, 9, f - 2); px.star(14, 9, f - 7); });

  /* ---- a heavy load of hay on four wheels */
  live('wagon', 8, 130, function (px, f) {
    const up = f === 3 ? 1 : 0; px.stamp(0, 1 - up, ['.....xExv.......', '...xExxvxvv.....', '..xxvxExxvxvv...', '.xExxvxvxxvxvt..', '.vxvxxvxvxvvtt..', '.dddddddddddddc.', '.eddedddeddddcb.', '.cccbccccbcccbb.', '..bbbbbbbbbbbb..']);
    return [4, 11].reduce((p, cx, i) => { const w = new G.Px(16, 16).stamp(cx - 3, 8, ['..eed..', '.eaaac.', 'eaaaaab', 'eaaxaac', 'daaaaab', '.caaab.', '..cbb..']); for (let k = 1; k < 3; k++) [[1, 0], [0, 1], [-1, 0], [0, -1]].forEach(([a, b]) => (f + i) % 2 ? w.set(cx + (a + b) * (k > 1 ? 1.4 : 1), 11 + (b - a) * (k > 1 ? 1.4 : 1), 'c') : w.set(cx + a * k, 11 + b * k, 'd')); return before(p, w.set(cx, 11, 'x')); }, px);
  }, (px, f) => { const t = f - 3; if (t > 0 && t < 5) px.set(13 + (t > 2 ? 1 : 0), 3 + t * 2, 'x'); });

  /* ---- two blades and a springy bow, so that one hand can close them */
  live('shears', 14, 110, function (px, f) {
    const s = [1, 1, 1, 0.6, 0.2, 0.6, 1, 0.6, 0.2, 0.6, 1, 1, 1, 1][f], half = side => { const q = new G.Px(16, 16); for (let y = 1; y < 10; y++) { const t = (9 - y) / 8, w = y > 8 ? 1.6 : 0.6 + 2.6 * (1 - t), a = 7.5 + side * (0.4 + t * 5 * s); for (let k = 0; k < w; k++) q.set(Math.round(a + side * k - (side < 0 ? 0.01 : 0)), y, side < 0 ? (k > w - 1.3 ? 'w' : k < 1 ? '2' : '1') : k > w - 1.3 ? '4' : k < 1 ? '1' : '2'); } return q; };
    px.stamp(4, 10, ['.13..34.', '13....34', '12....45', '.12..345', '..33345.']); return before(before(px, half(1)), half(-1)).rect(7, 9, 2, 1, 'v').set(7, 9, 'x');
  }, (px, f) => { if (f === 4 || f === 8) px.set(7, 0, 'w').set(5, 0, 'x').set(10, 0, 'x'); });

  /* ---- a pot like a barrel, hung from a branch and rocked */
  live('churn', 12, 120, function (px, f) {
    const s = Math.round(Math.sin((f + 0.5) / 12 * TAU) * 1.4); px.rect(1, 1, 14, 1, 'd').rect(1, 2, 14, 1, 'b').set(1, 1, 'e').set(5, 1, 'c').set(10, 1, 'c').set(12, 2, 'a'); px.line(4, 3, 4 + s, 6, 'E').line(11, 3, 11 + s, 6, 'e');
    return px.stamp(1 + s, 6, ['..JJJUwJJtt...', '.JJttttttttWW.', '.JttttttttWWV.', '.EVEVEVEVEVEV.', '.ttttttttWWWV.', '.tttttttWWWWV.', '..WWWWWWWVVV..', '....VVVVVV....']);
  }, (px, f) => { if (f === 3) px.set(9, 4, 'w'); if (f === 4) px.set(10, 4, 'w').set(8, 5, 'w'); if (f === 9) px.set(5, 4, 'w'); if (f === 10) px.set(4, 5, 'w').set(6, 5, 'w'); });

  /* ---- a curl is shaved off */
  live('butter', 16, 110, function (px, f) {
    const k = f < 2 ? 0 : f < 8 ? f - 1 : f < 13 ? 6 : 0; px.stamp(0, 0, [
      '................',
      '................',
      '................',
      '................',
      '......XXXXXXX...',
      '....XXXXXXXXXv..',
      '..XXXXXXXXXxvv..',
      '..xxxxxxxxxvvv..',
      '..xXxxxxxxxvvt..',
      '..xxxxxxxxxvvt..',
      '..xxxxxxxxxvt...',
      '..vvvvvvvvvt....',
      '.OwwwwwwwwwwwwO.',
      '..noooooooooon..',
      '...nnnnnnnnnn...',
      '................'
    ]); if (k) { px.rect(12 - k, 4, Math.min(k, 5), 1, '.').set(6, 4, k > 5 ? '.' : px.get(6, 4)); const x = 10 - k; px.stamp(x, 1, k > 3 ? ['.Xx.', 'XvxX', 'xXXx', '.vv.'] : k > 1 ? ['....', '.Xx.', 'XvX.', '.xx.'] : ['....', '....', '.XX.', '.xv.']); } return px;
  });

  /* ---- somebody is looking out, and chews */
  live('stable', 16, 120, function (px, f) {
    const c = f > 2 && f < 12 ? (f >> 1) % 2 : 0; px.stamp(0, 0, [
      '................',
      '......eedd......',
      '....eedcddcc....',
      '..eedcddcddccb..',
      '.eddcddcddcddcb.',
      '.dcbcbbcbbcbbba.',
      '.dcaaaaaaaaaacb.',
      '.dcaaaaaaaaaacb.',
      '.dcaaaaaaaaaacb.',
      '.dcaaaaaaaaaacb.',
      '.dceedeedeedecb.',
      '.dcdcbdcbdcbdcb.',
      '.dcdcbdcbdcbdcb.',
      '.dceedeedeedecb.',
      '.xvxvvxvvxvxvtv.',
      '................'
    ]);
    px.stamp(3, 4, ['...1..2.', '...w1w2.', '..www123', '.wwkw124', 'www11124', 'S1w.1123', '....1122']); if (c) px.set(4, 10, '1').set(5, 10, '1').set(3, 10, 'S').set(2, 9, 'x').set(2, 10, 'v'); else px.set(2, 9, 'v').set(2, 10, 'x'); if (f === 13) px.set(6, 7, '1'); return px;
  });

  /* ---- full to the roof; dust dances in the light */
  G.defIcon('hay_barn', [
    '................',
    '.......qq.......',
    '.....srrrrq.....',
    '...srrUwwUrrq...',
    '..srrrUxvUrrrq..',
    '.srrrrUUUUrrrrq.',
    '.cbbbbbbbbbbbba.',
    '.cbaaaaxxaaaaba.',
    '.cbaaxxExvaaaba.',
    '.cbaxExxvxvaaba.',
    '.cbxxvxExxvvaba.',
    '.cbxExxvxvxvvba.',
    '.cxxvxxExxvxvva.',
    '.xxExvxxvxxvxvt.',
    '.vvxvvtvvtvvtvt.',
    '................'
  ], { n: 16, ms: 120, over(px, f) { [[5, 9, 0], [10, 10, 5], [7, 8, 10], [4, 12, 8]].forEach(([x, y, k]) => { const t = (f + k) % 16; if (t < 8) { const X = Math.round(x + Math.sin(t) * 0.8), Y = y - (t >> 1); if (Y > 6) px.set(X, Y, t < 2 || t > 6 ? 'v' : 'X'); } }); } });
})();
