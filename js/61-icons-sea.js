/* Item pictures: the lever, everything that belongs to the sea, and the signs for towns and lands. */
(function () {
  'use strict';
  const { art, drawn, sway, once, lean, bob, tint } = G._.small, { mod } = G._.brush, film = G._.film;
  /* Water in rows of ripples that wander: row j of the picture, its ripples moved by so many pixels. */
  const RIPPLE = ['oOnnnonnnnooonnn', 'nnnoonnnnnnnoonn', 'nnnnnnoonnnnnnnn', 'moonnnnnmnnnnomn'], sea = (px, y0, y1, f, slow, only) => { for (let y = y0; y <= y1; y++) for (let x = 1; x < 15; x++) if (only ? only.includes(px.get(x, y)) : px.get(x, y) !== '.') px.set(x, y, y === y1 ? (mod(x + (f >> 2), 4) ? 'm' : 'n') : RIPPLE[(y - y0) % 4][mod(x + ((y - y0) % 2 ? -1 : 1) * Math.floor(f / (slow || 2)), 16)]); return px; };

  /* What one cannot lift, one can lift. */
  drawn('lever', 16, 130, function (px, f) {
    const k = [0, 0, 1, 1, 2, 2, 2, 2, 2, 1, 1, 0, 0, 0, 0, 0][f]; px.stamp(6, 10, ['.w22...', '.1223..', '122334.', '233344.', '344455.'].slice(0, 5));
    const y = x => 9.4 - (x - 7) * (0.45 + k * 0.17); for (let x = 1; x < 15; x++) { const v = Math.round(y(x)); px.set(x, v, 'E').set(x, v + 1, x % 4 === 1 ? 'c' : 'd').set(x, v + 2, 'b'); }
    px.stamp(8, 1 + (k === 0 ? 1 : k === 1 ? 1 : 0) - (k === 2 ? 0 : 0), ['..w11..', '.w11122', 'w111223', '1122233', '2222334'].map(r => r.slice(0, 7))); if (k === 0) px.stamp(8, 6, ['..23344']);
  });

  /* The boat waits. */
  drawn('harbor', 16, 130, function (px, f) {
    const k = Math.round(sway(f, 16) * 0.9); for (let y = 9; y < 15; y++) px.rect(y === 14 ? 2 : 1, y, y === 14 ? 12 : 14, 1, 'n'); sea(px, 9, 14, f);
    px.stamp(1, 1 + k, ['....w.........', '....ww........', '....wwU.......', '....wwUY......', '....wwwUY.....', '....d.........', '.bddddddcb....', '..bccccb......']); if (k < 1) px.rect(3, 9, 5, 1, k ? 'm' : 'n').set(3, 9, 'O').set(8, 9, 'O');
    px.stamp(9, 5, ['..ed..', '..dcb.', '..dcb.', 'eEEEEE', 'dcdcdc', 'ab.bab', 'cb.ncb', 'cb.ocb', 'ba.mba'].map(r => r.replace(/\./g, '.')));
  });

  /* Under full sail over the waves. */
  drawn('ship', 16, 120, function (px, f) {
    const k = sway(f, 16), up = Math.round(k * 0.8), lift = x => Math.round((x - 7.5) * k * 0.09), S = new G.Px(16, 16).stamp(1, 1, ['......q.......', '......E.......', '...wwwEwwU....', '..wwwUEwwwU...', '..wwUUEwwUU.w.', '..YUUYEYUUY.wU', '...wwwEwwwU.wU', '..wwwUEwwUU.b.', 'E..UUYEUUYY.bd', 'ddcccccccccccd', '.eddddddddddc.', '.drrrrrrrrrqb.', '..cccccccbb...']);
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { const c = S.get(x, y); if (c !== '.') px.set(x, y + lift(x) + (up > 0 ? 0 : 0), c); }
    const w = Math.floor(f / 2) % 2, y = 2 + lift(8); px.set(8, y, 'r').set(9, y + (w ? 0 : 1), 's').set(10, y + (w ? 1 : 0), 'r'); for (let x = 1; x < 15; x++) { const c = mod(x + f, 8); px.set(x, 13, c < 2 ? 'O' : c < 4 ? 'o' : px.get(x, 13) === '.' ? '.' : c < 6 ? 'n' : px.get(x, 13)); px.set(x, 14, mod(x - (f >> 1), 5) ? 'n' : 'o'); }
  });

  /* The light goes round. */
  G.defIcon('lighthouse', art(`
    ......qq......
    .....qrrq.....
    .....4334.....
    .....IXxI.....
    ....444444....
    .....wwU1.....
    .....wwU1.....
    .....rrqq.....
    ....srrrqq....
    ....wwwUU1....
    ....wwaUU1....
    ...srrarrqq...
    ..122k2334455.
    nO1223334455On`), { n: 16, ms: 130, film(px, f) { const w = Math.floor(f / 2) % 4; px.stamp(1, 14, [['nO'], ['On'], ['no'], ['on']][w]).stamp(13, 14, [['On'], ['no'], ['on'], ['nO']][w]); if (f > 6 && f < 10) px.rect(7, 4, 2, 1, 'w'); if (f > 11) px.set(7, 4, 'v').set(8, 4, 'u'); }, over(px, f) { const beam = (dir, wide, c) => { for (let i = 0; i < 6; i++) { const x = dir < 0 ? 5 - i : 10 + i, h = Math.floor(i * wide / 5); for (let v = -h; v <= h; v++) if (px.get(x, 4 + v) === '.') px.set(x, 4 + v, Math.abs(v) === h && h ? 'x' : c); } }; if (f > 1 && f < 5) beam(-1, f === 3 ? 2 : 1, f === 3 ? 'X' : 'x'); if (f > 4 && f < 7) beam(-1, 0, 'x'); if (f === 8) px.star(7, 4, 2); if (f > 9 && f < 12) beam(1, 0, 'x'); if (f > 11 && f < 15) beam(1, f === 13 ? 2 : 1, f === 13 ? 'X' : 'x'); } });

  /* Evening comes to the town under its flag. */
  G.defIcon('ui_town', art(`
    ......d.......
    ......drr.....
    ......ds......
    .....JttW.....
    ....JttttW.vu.
    .J.JttttttvuuW
    JttVwUwUUvuuuu
    ttttwOmUUYUYYW
    wUUYwmmUUUOmUY
    wOmYwUUcUUmmUY
    wUUYUUcbcUUUcY
    wUUYUUcbcUUUcY
    ihhiihhhihhhih
    .ghgghghghggh.`), { n: 18, ms: 120, film(px, f) { px.rect(8, 2, 3, 2, '.').stamp(8, 2, [['rr.', 's..'], ['.rs', 'r..'], ['rs.', '.r.']][Math.floor(f / 2) % 3]); const lit = (a, b, x) => { if (f >= a && f <= b) tint(px, { O: 'X', m: 'v' }, x, 8, x + 1, 10); }; lit(4, 14, 6); lit(6, 16, 2); lit(8, 13, 11); } });

  /* Three towns, three colors, one wind. */
  drawn('ui_realm', 12, 120, function (px, f) {
    px.stamp(1, 13, ['.hih..hihi.ih.', 'hgghgghghghggh']); [[1, 3, 'srq'], [6, 1, 'onm'], [11, 4, 'xvu']].forEach(([x, y, c], i) => { px.rect(x, y, 1, 13 - y, 'd').set(x, y, 'E').rect(x, 11, 1, 3, 'c'); for (let k = 0; k < 3; k++) { const w = Math.round(Math.sin((f / 12 - k * 0.22 - i * 0.3) * Math.PI * 2) * (k ? 0.75 : 0)); for (let v = 0; v < 5; v++) if (k < 2 || v !== 2) px.set(x + 1 + k, y + 1 + w + v, w < 0 || !v ? c[0] : v > 3 ? c[2] : c[1]); } });
  });

  G.defIcon('ui_anchor', art(`
    .....3223.....
    .....2..4.....
    .....2..4.....
    .....3444.....
    ..e...23...d..
    ..Eeddddddcc..
    ..c...23...b..
    ......23......
    .2....23....4.
    .12...23...34.
    122...23...234
    .123..23..234.
    ..1223223344..
    ....133445....`), film.swing(1, 1.8, { n: 14, ms: 140 }));

  /* Land, and somebody has already left a flag. */
  G.defIcon('ui_land', art(`
    ........d.....
    ........drs...
    ........drrs..
    ........dq.r..
    ...ih...d.....
    ..ijih..d.....
    .ihiihg.diih..
    .hghhgiiihhhg.
    ...c.hihhhhhhg
    .EEcEhhhhgghgE
    .eEEEEeeEEeeee
    oOnnoOnnnoOonn
    nnoonnnnnnnnoo
    .mnmmnnmmnmmm.`), { n: 16, ms: 120, film(px, f) { px.rect(10, 2, 4, 3, '.').stamp(10, 2, [['rs..', 'rrs.', 'q.r.'], ['r.r.', 'rrrs', 'qq..'], ['.rs.', 'rrr.', 'q.qr'], ['rs..', 'rrrs', 'qq.r']][Math.floor(f / 2) % 4]); sea(px, 12, 14, f, 2, 'oOnm'); if (f % 8 > 3) px.set(2, 11, 'O').set(8, 11, 'O').set(9, 11, 'O'); if (f % 8 > 5) px.set(12, 11, 'O'); } });

  /* It turns, and there is always another shore. */
  const EARTH = ['nnnnnnnnnnnnnnnnnnnnnnnnnnnn', 'nnnnhhnnnnnnnnnnnnnhhhnnnnnn', 'nnnhhhhinnnnnnnhnnhhhhhhnnnn', 'nnhhhghhinnnnnhhnnnhghhhhnnn', 'nnnhhgghnnnnnnnnnnnnhhghhhnn', 'nnnnhhhnnnnnnnnnnnnnnhhhgnnn', 'nnnnnhnnnhhnnnnnnnnnnnhhnnnn', 'nnnnnnnnhhhhnnnnnnhnnnnnnnnn', 'nnnnnnnnhghhhnnnnhhhnnnnnnnn', 'nnnnnnnnnhhgnnnnnnhhhnnnnnnn', 'nnnnnnnnnnhhnnnnnnnnhnnnnnnn', 'nnnnnnnnnnnnnnnnnnnnnnnnnnnn'];
  drawn('ui_globe', 28, 190, function (px, f) {
    for (let y = 1; y < 14; y++) for (let x = 1; x < 15; x++) { const u = (x - 7.5) / 7, v = (y - 7.3) / 6.7, d = u * u + v * v; if (d > 1) continue; const wide = Math.sqrt(1 - v * v), a = Math.asin(Math.max(-1, Math.min(1, u / (wide || 1)))) / Math.PI, l = -u * 0.6 - v * 0.8; let c = Math.abs(v) > 0.86 ? 'w' : EARTH[Math.min(11, Math.max(0, y - 1))][mod(Math.floor((a + 0.5) * 14) + f, 28)]; if (l > 0.52) c = { n: 'o', h: 'i', g: 'h', w: 'w' }[c] || c; if (l < -0.5) c = { n: 'm', h: 'g', i: 'h', g: 'f', w: '2' }[c] || c; if (l < -0.86) c = { m: 'l', g: 'f' }[c] || c; px.set(x, y, c); }
    px.set(4, 4, 'O').set(5, 3, 'O').set(4, 3, 'w');
  });
})();
