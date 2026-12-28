/* Item pictures: shrine and temple, and the ten signs the people give their own faiths. None of them belongs to any faith outside this garden.
   What each stands for is in js/47-faith.js: a tree with roots as wide as its crown, a bowl of fire, a hand on a rock, and so on. How they are drawn is in design/ART.md. */
(function () {
  'use strict';
  const { art, drawn, sway, once, lean, tint } = G._.small, { rows, TAU, LIT } = G._.brush;
  /* Light that wanders over a part of the picture from left to right: the letters in `on`, between the columns x0 and x1 and the rows y0 and y1. */
  const wander = (px, f, on, x0, y0, x1, y1) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const c = px.get(x, y), d = x - x0 + (y - y0) * 0.5 - f * 1.6; if (d > -3 && d <= 0 && on.includes(c)) px.set(x, y, LIT[c] || c); } return px; };

  /* Three stones, a sign painted on the tall one, flowers at their feet. Light goes over the sign. */
  G.defIcon('shrine', art(`
    ......112.....
    .....w1123....
    .....w1223....
    .12..1HH23..2.
    1123.H22H3.123
    1123.1HH23.123
    1F23.H22H3.1v3
    1123.1HH23.123
    1F23.12223.1v3
    1223.12233.223
    2233.22233.234
    hrh.h2333ghxhg
    ihBihg34ghihrh
    .hg.gh..h.gh.g`), { n: 26, ms: 130, film(px, f) { for (let y = 4; y < 9; y++) { const k = f - 3 - (y - 4); if (k >= 0 && k < 6) for (let x = 6; x < 10; x++) if (px.get(x, y) === 'H') px.set(x, y, k === 0 || k === 5 ? 'O' : 'w'); } if (f > 12 && f < 19) px.set(2, 12, 'h').set(3, 12, 'r').set(12, 12, 'h').set(13, 12, 'x'); } });

  /* Two bowls of fire on the roof. */
  const TEMPLE = rows(`
    ..............
    ....eeeeeed...
    ...eEEEEEEdd..
    ...Ecdcdcdcd..
    ttWEEEEEEEEttW
    .eEEEEEEEEEEd.
    .FvFvFvFvFvFv.
    .eddddddddddc.
    .EeHEeaaEeHEd.
    .EeFEeakEeFEd.
    .EeFEeakEeFEd.
    .EeDEeakEeDEd.
    .111111111112.
    22233333333334`), BOWL = [['.u.', 'uvu', 'uxu', 'vXv'], ['u..', 'uu.', 'uxv', 'vXv'], ['...', '.uu', 'uvu', 'vXx'], ['..u', '.vu', 'uxu', 'xXv']];
  drawn('temple', 8, 130, (px, f) => px.stamp(1, 1, TEMPLE), (px, f) => px.stamp(1, 1, BOWL[f % 4]).stamp(12, 1, BOWL[(f * 3 + 1) % 4]));

  /* The roots reach as far as the branches. Light goes through the leaves. */
  G.defIcon('sy_tree', art(`
    ....iiihh.....
    ..iijiihhhhg..
    .ijjiihhihhgg.
    iijihhiihhhhgg
    iihhiijhhghhgg
    ihhhihhhhhgggg
    .hhhhhdchhggg.
    ..ggh.dc.hgg..
    ......dcb.....
    .....ddcb.....
    ...ddcdcbcb...
    .dcc.dc.b.bbb.
    dc..dc..cb..bb
    ...dc....cb...`), { n: 24, ms: 120, film(px, f) { wander(px, f - 2, 'ghi', 1, 1, 14, 8); } });

  /* First its straight rays reach out, then the others. */
  const STAR = rows(`
    ......Xv......
    ......Xv......
    .X....Xv....v.
    ..X..XXvv..v..
    ...XxXXvvxv...
    ...xXwXvwvu...
    XXXXXwwwwvxxxx
    vvvvvwwwwvuuuu
    ...vuvXuxuu...
    ...vuxXuuuu...
    ..v..xxuu..u..
    .v....xu....u.
    ......xu......
    ......xu......`);
  drawn('sy_star', 26, 130, (px, f) => { px.stamp(1, 1, STAR); if (f > 2 && f < 8) px.rect(7, 1, 2, 1, '.').rect(7, 14, 2, 1, '.').rect(1, 7, 1, 2, '.').rect(14, 7, 1, 2, '.'); if (f > 6 && f < 12) px.set(2, 3, '.').set(13, 3, '.').set(2, 12, '.').set(13, 12, '.'); });

  /* A thin moon over water. */
  G.defIcon('sy_moon', art(`
    .....llll.....
    ...llmmmmll...
    ..lmmmmmmXml..
    .lmmmmmmmXXml.
    .mXmmmmmmXwXm.
    lmXmmmmmmXwXml
    lmXXmmmmXwwXml
    lmXwXXXXwwXmml
    lmmXwwwwwXmmml
    lmmmxXXXxmmmml
    .mmmmmmmmmmmm.
    .loOOommoOOol.
    ..lmmoOOomml..
    ....llllll....`), { n: 16, ms: 170, film(px, f) { const d = [0, 0, 1, 1, 2, 2, 1, 1, 0, 0, -1, -1, -2, -2, -1, -1][f]; for (let x = 3; x < 13; x++) { px.set(x, 12, 'moOOo'[Math.max(0, (x - d + 27) % 6 - 1)]); if (x > 4 && x < 11) px.set(x, 13, 'mmoOOo'[(x + (d >> 1) + 24) % 6]); } } });

  /* It comes up over the edge of the land. */
  const SUN = rows(`
    .....xXXx.....
    ....xXXXXx....
    ...xXwwXXxv...
    ...xXwXXxxv...
    ...xXXXxxxv...
    ...xxxxxxvv...
    ...xxxxxvvu...`);
  drawn('sy_sun', 26, 130, (px, f) => { const up = f > 5 && f < 17 ? 1 : 0, on = f < 4 || f > 7; px.stamp(1, 5 - up, SUN).rect(1, 11, 14, 4, '.'); if (on) px.stamp(1, 1, rows(`
    ......xx......
    ......vv......
    .x....vv....x.
    .vx........xv.
    ..vu......uv..
    ..............
    ..............
    xv..........vx
    vu..........uv`)); px.rect(1, 11, 14, 1, 'r').rect(1, 11, 3, 1, 's').rect(12, 11, 3, 1, 'q').rect(3, 13, 10, 1, 'r').rect(3, 13, 2, 1, 's').rect(11, 13, 2, 1, 'q'); });

  /* The waves run on. */
  const RIPPLE = ['nOOnnn', 'OmmOnn', 'mnnmOO', 'nnnnmm'];
  drawn('sy_river', 12, 170, (px, f) => { for (let y = 1; y < 15; y++) for (let x = 1; x < 15; x++) { const u = x - 7.5, v = y - 7.5, d = u * u + v * v; if (d > 49.5) continue; let c = RIPPLE[(y - 1) % 4][((x + (y - 1 >> 2) * 3 - Math.floor(f / 2)) % 6 + 6) % 6]; if (d > 38) c = u + v > 3 ? 'l' : u + v < -3 ? 'n' : 'm'; else if (u + v > 5) c = { n: 'm', O: 'o', m: 'l' }[c]; px.set(x, y, c); } });

  /* A bowl of fire. */
  const FIRE = [`
    ......r.......
    ......rr......
    .....rur......
    .....ruur.r...
    ..r.ruuvrrr...
    ..rrruvvuur...
    ..ruuvvxvuur..
    ..ruvxxxxvur..
    .rruvxXXxvurr.`, `
    .......r......
    .....r.rr.....
    .....rrur.....
    ..r..ruvur....
    ..rr.ruvvur...
    ..rurruvxur.r.
    ..ruuvvxxvurr.
    ..ruvxxXxvur..
    .rruvxXXxvurr.`, `
    ..............
    .....r..r.....
    .....rr.rr....
    ...r.rurur....
    ...rrruvur.r..
    ..rruuvvuurr..
    ..ruvvxxvvur..
    ..ruvxXxxvur..
    .rruvxXXxvurr.`].map(rows), BOWL2 = rows(`
    JJJJJJJttttttW
    tJvtvJvtvtvtWW
    .JttttttttWWW.
    ..ttttttWWWW..
    ....WWWWVV....`);
  drawn('sy_flame', 6, 160, (px, f) => px.stamp(1, 1, FIRE[[0, 1, 2, 0, 2, 1][f]]).stamp(1, 10, BOWL2));

  /* A hand on a rock, and color blown around it. A torch goes past. */
  G.defIcon('sy_hand', art(`
    ...2112233....
    ..2tttJttt33..
    .2tJtUtUttt33.
    .ttUtUtUtUtt3.
    2tJUtUtUtUJtt3
    2ttUtUtUtUttt4
    tUtUUUUUUUtJt4
    tUUUUUUUUUttt4
    ttUUUUUUUUttt4
    2ttUUUUUUtJtt4
    2tJtUUUUUttt44
    .3ttUUUUttt44.
    ..3tJUUUtt44..
    ...33344444...`), { n: 28, ms: 120, film(px, f) { const cx = f * 1.3 - 6; for (let y = 1; y < 15; y++) for (let x = 1; x < 15; x++) { const c = px.get(x, y); if (Math.hypot(x - cx, (y - 6) * 0.8) < 4 && 't234W'.includes(c)) px.set(x, y, { t: 'J', J: 'e', 2: '1', 3: '2', 4: '3' }[c]); } } });

  /* A dream drifts over somebody, with a star in it. */
  const DREAM = rows(`
    .....BBBA.....
    ..BBBBBBBBAA..
    .BwwBBBBBBBAA.
    BwBBBBxxBBBBAz
    BBBBBBXxBBBAAz
    .BBxxXwXxvvAz.
    BBBBxXXxvBAAAz
    BBBBxXxxvBAAzz
    .BBxxBAxvAAzz.
    ..AAAAAAAAzz..
    ....zzAAzz....`);
  drawn('sy_dream', 26, 140, (px, f) => { px.stamp(1, 1, DREAM); if (f > 14 && f < 20) tint(px, { x: 'X', v: 'x' }, 4, 4, 10, 10); if (f < 3 || f > 5) px.stamp(3, 11, ['.BA', 'BAz', '.z.']); if (f < 1 || f > 3) px.stamp(2, 14, ['A']); });

  /* A sheaf, bound with red. */
  G.defIcon('sy_grain', art(`
    ..xv.xXv.xv...
    .xXvxXXvxXvu..
    xXvuxXvuxXvuxv
    xvuxXvuxXvuXvu
    .vxXvuxXvuxvu.
    ..vxvuvxvuvu..
    ...vxvvxvuu...
    ....srrrrq....
    ....rqqqqp....
    ...vvxvuvuu...
    ..vuvvxuvuvu..
    .vu.vuvvu.uvu.
    vu..vu.vu..uvu
    u...u..v....uu`), { n: 26, ms: 130, film(px, f) { const s = once(f, 16); lean(px, 1, 7, y => s * (8 - y) / 7 * 1.3); if (f > 10) lean(px, 1, 4, () => 0); } });

  /* It beats its wings twice and stays where it is. */
  const BODY = rows(`
    ..............
    ..............
    ..............
    ..............
    .HHH..........
    HHkHH.........
    vHHHHHHHFFF...
    .OHHHHHHFFFDD.
    .OOHHHHHFFFFDD
    ..OOHHHHHFFFFD
    ...OOHHHFFF.DD
    .....HHFF.....
    ......u.u.....`), WINGS = [`
    ........HHF...
    .......HHFFD..
    ......HHHFFD..
    ......HHHFFD..
    ......HHHFFD..
    ......HHHFFD..
    .......HHFFD..`, `
    ..............
    ..............
    ..............
    ..........HHFD
    .......HHHHFFD
    ......HHHHFFD.
    ......HHHFFD..`, `
    ..............
    ..............
    ..............
    ..............
    ..............
    ..............
    ......HHHFF...
    ......HOHHFFD.
    .......HOHFFD.
    ........HHFFD.
    .........HFFD.
    ..........FD..`].map(rows);
  drawn('sy_bird', 24, 110, (px, f) => { const w = [0, 0, 1, 2, 2, 1, 0, 0, 1, 2, 2, 1][f] || 0; px.stamp(1, 1, BODY).stamp(1, 1, WINGS[w]); });
})();
