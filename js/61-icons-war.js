/* Item pictures: what people make when they are afraid of each other, and the white cloth that ends it. How they are drawn is in design/ART.md. */
(function () {
  'use strict';
  const { art, drawn, sway } = G._.small, { rows } = G._.brush, film = G._.film;

  G.defIcon('sword', art(`
    ............xX
    ...........xXv
    ..........xXvu
    .........xXvu.
    ........xXvu..
    .......xXvu...
    ......xXvu....
    .xt..xXvu.....
    .vxtxXvu......
    ..vxxvu.......
    ...vxt........
    ..dbvxt.......
    .dcb.vxt......
    xvb...tt......`), film.shine({ star: [13, 2, 7], n: 18, ms: 110, long: 11 }));

  /* A round of wood and hide, painted, with a rim and an iron boss. */
  G.defIcon('shield', art(`
    ....deeeed....
    ..deEUUrrrdc..
    .dEUUUUsrrrqc.
    .eUUUUUrrrrqc.
    dEUUUUYrrrrrqb
    eUUUU2112rrrqb
    eUUUY1w133rrqb
    drrrr2133UUUYb
    drsrrq334UUUYb
    drrrrrrUUUUUYb
    .drrrrqUUUUYb.
    .crrrqqUUUYYb.
    ..ccqqqUYYbb..
    ....cbbbbb....`), { n: 20, ms: 110, over(px, f) { px.glint(f, 14, { on: 'eEdcb123', star: [6, 7, 7] }); } });

  /* The crest stirs. */
  const HELM = rows(`
    ....xXxxvv....
    ..xxXXxvvvvu..
    .xXXXxxvvvvuu.
    .xXXxxxvvvvut.
    xXXxxxvvvvvuut
    xXxxxxvvvvvuut
    txvxvxvxvxvxut
    tttttttttttttt
    .xvkkkvukkkut.
    .xvkkkvukkkut.
    .xvvkkvukkvut.
    ..vvukvukuvt..
    ...tt.kk.tt...`);
  drawn('helmet', 24, 120, (px, f) => { const d = f < 16 ? Math.round(sway(f, 16) * 0.9) : 0; px.stamp(1, 2, HELM); for (let y = 0; y < 7; y++) { const x = 6 + (y < 2 ? d : 0); px.rect(x, y + 1, 1, 1, 's').rect(x + 1, y + 1, 2, 1, 'r').set(x + 3, y + 1, 'q'); } px.set(7 + d, 1, 's'); }, (px, f) => px.glint(f - 10, 12, { on: 'xvut' }));

  /* Pointed trunks side by side, tied to two rails. The wind goes through the grass in front of them. */
  G.defIcon('palisade', art(`
    .e......e.....
    .ec.e...ec..e.
    decbec.decbeec
    dcbdecbdcbadcb
    dcbdcbbdcbadcb
    EeddEedddEeddb
    cEeccEecccEecb
    dcbdcbbdcbadcb
    ddbdcbbddbadcb
    dcbdcbbdcbadca
    dEeddEeddeEedb
    ccEeccEeccEecb
    dcbdcbbdcbadcb
    .hbdhbb.cbhdc.`), { n: 16, ms: 140, over(px, f) { [2, 5, 9, 12].forEach((x, i) => { const s = Math.round(sway(f - i, 16) * 0.8); px.set(x, 14, 'i').set(x + s, 13, i % 2 ? 'i' : 'j').set(x + 1, 14, 'g').set(x - 1, 14, 'h'); }); } });

  /* Somebody up there looks to the left, then to the right. */
  const TOWER = rows(`
    .....eEd......
    ...eEEedddc...
    .eEedcddcddcb.
    ...ca....ba...
    ...ca....ba...
    ..eEeeeeeedb..
    ..cbcbcbcbcb..
    ..bbbbbbbbbb..
    ...dc.EaE.cb..
    ...dcdeeedcb..
    ..dc.cEaEc.cb.
    ..dccdeeedccb.
    .dcc..EaE..ccb
    .dcd..eae..dcb`);
  drawn('watchtower', 28, 130, (px, f) => { const d = f > 3 && f < 9 ? -1 : f > 15 && f < 22 ? 1 : 0; px.stamp(1, 1, TOWER).stamp(6 + d, 4, ['FHFD', 'FSSD']).set(7 + d + (d > 0 ? 1 : 0), 5, 'k'); });

  /* The cord at the lock glows. */
  G.defIcon('musket', art(`
    ............25
    ...........134
    ..........134.
    .........1345.
    ........1345b.
    .......1345b..
    ....v.1345b...
    ...uv3345b....
    ...dcv45b.....
    ..ddccvb......
    .dddccbv......
    edddcb........
    eddcb.........
    .ddb..........`), { n: 18, ms: 120, over(px, f) { px.set(4, 7, f % 6 < 3 ? 'x' : 'u').set(5, 7, f % 6 < 3 ? 'v' : 'q'); [2, 5].forEach(k => { const t = f - k; if (t >= 0 && t < 8) px.set(4 - (t % 4 > 1 ? 1 : 0), 6 - Math.floor(t * 0.7), t < 3 ? '1' : t < 6 ? '2' : '3'); }); } });

  /* A keg, a heap of black powder, and a match that is much too close. */
  G.defIcon('gunpowder', art(`
    ..............
    ...eeddcb.....
    .eedKKKKccb...
    .cbKKKKKKba...
    .eddcddccba...
    2332334445455.
    eddcddcddcbba.
    eddcddcddcbba.
    eddcddcddcbba.
    2332334445455.
    .eddcdcddcba..
    .edcd45dcc4...
    ..dc45545I54..
    ...454I45545I.`), { n: 16, ms: 90, over(px, f) { px.set(10, 4, 'c').set(11, 3, 'b').set(12, 2, 'c').set(13, 2, f % 2 ? 'w' : 'X'); [[12, 3], [13, 1], [14, 3], [13, 3], [12, 1], [14, 1], [14, 2], [11, 2]].forEach((s, i) => { if ((f * 5 + i * 3) % 8 < 3) px.set(s[0], s[1], 'xvuXv'[(f + i) % 5]); }); } });

  /* The barrel gleams from end to end. */
  drawn('cannon', 20, 110, px => px.limb([[7, 10], [2, 13]], 2, 'dcb').rect(1, 13, 3, 1, 'b').stamp(1, 1, rows(`
    ...........vXt
    ........xXXXxt
    ....XXXXxxxvvt
    .txXXxxxvvvuut
    t.xxxvvvvuuttt
    ..vvvvuutt....
    ..ttutt.......`)).set(5, 3, 'u').wheel(8, 10.5, 3.9, 0, { iron: true, spokes: 6 }).stamp(12, 12, ['.2.', '123', '345']).stamp(11, 13, ['1', '3']), (px, f) => { px.glint(f, 13, { on: 'xXvut', star: [13, 2, 9] }); });

  /* Two spears that strike each other. */
  const SPEAR = rows(`
    w1............
    1w2...........
    122s..........
    ..rrs.........
    ...rrd........
    .....dc.......
    ......dc......
    .......dc.....
    ........dc....
    .........dc...
    ..........dc..
    ...........dc.
    ............db`);
  const clash = (px, f) => { const d = [0, 0, 1, 1, 2, 0, 0, 1, 0][f] || 0, a = new G.Px(16, 16).stamp(1 - d, 2, SPEAR), b = a.flip().swap({ w: '1', 1: '2', 2: '3', d: 'c', c: 'b', b: 'a' }); px.blit(b.outline(), 0, 0).blit(a.outline(), 0, 0); if (f === 5) px.star(7, 9, 2); if (f === 6) px.set(4, 7, 'x').set(11, 6, 'x').set(7, 5, 'v'); return px; };
  G.defIcon('ui_war', () => clash(new G.Px(16, 16), 0), { line: false, n: 26, ms: 110, film: (px, f) => { clash(px.clear(), f); } });
  /* A white cloth on a stick, and a green twig. */
  drawn('ui_peace', 14, 150, (px, f) => {
    px.rect(2, 1, 1, 14, 'd').rect(3, 1, 1, 14, 'b').set(2, 1, 'E').set(3, 1, 'd');
    for (let x = 0; x < 11; x++) { const t = (x * 0.75 - f / 14 * Math.PI * 2), d = Math.round(Math.sin(t) * Math.min(1, x / 3) * 1.1), up = Math.cos(t); for (let y = 0; y < 8 - (x > 8 ? 1 : 0); y++) px.set(4 + x, 2 + y + d, y === 7 ? '2' : up > 0.55 ? '1' : up < -0.75 && x > 2 ? '2' : 'w'); }
    px.stamp(4, 11, ['...hi', '.hij.', 'gh.hi', 'g.hh.']);
  }, px => { for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) if (px.get(x, y) === '.' && ['w', '1'].includes(px.get(x, y + 1)) && x > 3) px.set(x, y, '4'); });
})();
