/* What people think up themselves, a form made of a material (js/12-forms.js): how each of these things moves. Their pictures come from G.formArt; this file gives them their films when somebody first looks at one.
   A world that was saved with older drawings shows the new ones as well, because the picture is made from the form and not from what was saved. How things move is described in design/MOVING.md. */
(function () {
  'use strict';
  const { sway, once, lean, bob } = G._.small, { TAU, mod } = G._.brush, F = G._.film;
  const SHINY = { copper: 1, bronze: 1, iron: 1, steel: 1, glass: 1, plastic: 1, shell: 1 };
  const film = (n, ms, draw, over) => ({ n, ms, film: draw || (over ? null : () => {}), over });
  /* What lies still: a shine runs over it if it shines, and otherwise it settles, as if somebody had just set it down. */
  const still = (y, star) => mat => SHINY[mat] ? F.shine({ n: 20, ms: 110, long: 13, on: G.MATS[mat].slice(1).join(''), star }) : F.settle(y, { n: 22, ms: 130 });
  /* A part of the picture, moved as a whole: the box [x, y, w, h] by u, v. */
  const move = (px, box, u, v) => { if (!u && !v) return px; const [x, y, w, h] = box, old = px.clone(); px.rect(x, y, w, h, '.'); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const c = old.get(x + i, y + j); if (c !== '.') px.set(x + i + u, y + j + v, c); } return px; };
  /* The whole thing turned a little around a point; the steps are at most as many pictures as there are different angles. */
  const tilt = (px, to, cx, cy) => { const q = to ? px.turned(to, cx, cy) : px; if (q !== px) px.clear().blit(q, 0, 0); return px; };
  const at = (l, f, other) => l[f] === undefined ? other || 0 : l[f];

  const MOVES = {
    /* carrying */
    pouch: still(6), shoulder_bag: still(5, [10, 9, 7]), backpack: still(6, [8, 10, 8]), crate: still(4), bowl: still(6, [4, 7, 5]), table: still(6), stool: still(4), shelf: still(4),
    yoke: () => film(24, 130, (px, f) => { lean(px, 3, 13, y => once(f, 12) * (y - 2) / 11 * 1.4, 1, 6); lean(px, 3, 13, y => once(Math.max(0, f - 5), 12) * (y - 2) / 11 * -1.4, 9, 14); }),
    tray: () => film(24, 140, null, (px, f) => px.steam(12, 3, 4, f, 24, 1)),
    wheelbarrow: () => film(22, 110, (px, f) => { const d = at([0, 0, 1, 0, 0, 1, 0], f); if (d) move(px, [1, 1, 15, 3], 0, -1).rect(1, 3, 14, 1, 'h'); if (f > 1 && f < 8 && f % 2) px.set(3, 12, 'e').set(4, 11, 'b'); }),
    bucket: mat => film(20, 130, (px, f) => { const k = f % 10; for (let x = 3; x < 12; x++) for (let y = 6; y < 8; y++) if ('oOnm'.includes(px.get(x, y))) px.set(x, y, 'OOoonnnmnn'[mod(x * 2 - y * 3 + k, 10)]); }),
    /* cooking and eating */
    ladle: () => F.drop(5, 14, 15, 'v', { n: 20, ms: 120 }),
    strainer: () => film(12, 100, (px, f) => { px.rect(1, 13, 14, 2, '.'); [[3, 0], [6, 5], [10, 2], [12, 8]].forEach(([x, k]) => { const t = (f + k) % 12; if (t < 6) px.set(x, 13 + (t > 2 ? 1 : 0), t < 3 ? 'o' : 'n'); }); }),
    cutting_board: () => film(24, 100, (px, f) => { const d = at([0, 0, 1, 2, 0, 1, 2, 0], f); if (!d) return; const old = px.clone(), c = px.get(10, 5); px.rect(11, 4, 3, 8, c === '.' ? '8' : c); for (let y = 4; y < 12; y++) for (let x = 11; x < 14; x++) { const q = old.get(x, y); if ('w12b7'.includes(q) || q === 'b') px.set(x - d, y, q); } }),
    cup: () => ({ n: 22, ms: 130, cut: [1, 1, 14, 3], over: (px, f) => px.steam(5, 4, 5, f, 22, 0).steam(8, 4, 5, f, 22, 2) }),
    jug: still(5, [6, 9, 6]), spoon: still(6, [11, 2, 5]), flask: () => F.swing(2, 1.2, { n: 22, ms: 130 }),
    plate: () => film(24, 120, (px, f) => { const d = at([0, 0, 1, 0, -1, 0, 1, 0], f), tail = []; if (!d) return; for (let y = 5; y < 11; y++) for (let x = 11; x < 13; x++) { const c = px.get(x, y); if ('nm'.includes(c)) { tail.push([x, y, c]); px.set(x, y, px.get(9, 11)); } } tail.forEach(([x, y, c]) => px.set(x, y + d, c)); }),
    churn: () => film(20, 110, (px, f) => { const d = at([0, 1, 2, 2, 1, 0, 1, 2, 2, 1, 0], f); if (d) px.rect(6, 1, 2, 3, '.').rect(6, 1 + d, 1, 3, 'e').rect(7, 1 + d, 1, 3, 'c').set(7, 1 + d, 'd').rect(6, 4, 1, 1, 'd').rect(7, 4, 1, 1, 'c'); }),
    press: () => film(22, 120, (px, f) => { const t = f - 2; if (t >= 0 && t < 10) px.set(5, 12 + Math.min(2, t >> 1), 'z'); if (f > 1 && f < 9) px.set(6, 2, f % 2 ? 'd' : 'e').set(9, 2, f % 2 ? 'e' : 'd'); }),
    /* keeping */
    chest: () => film(26, 120, (px, f) => { const d = at([0, 0, 0, 1, 1, 1, 1, 1], f); if (d) { move(px, [1, 1, 14, 5], 0, -1); for (let x = 2; x < 14; x++) if (px.get(x, 6) !== '.') px.set(x, 5, x % 3 ? 'x' : 'X'); } }),
    box: () => film(26, 120, (px, f) => { const d = at([0, 0, 0, 1, 2, 2, 2, 1], f); if (!d) return; const old = px.clone(); px.rect(1, 1, 14, 7, '.'); for (let y = 2; y < 9; y++) for (let x = 1; x < 15; x++) { const c = old.get(x, y), lid = y < 8 - Math.abs(x - 7.5) * 0.28; if (lid && c !== '.') px.set(x, y - d, c); else if (c !== '.') px.set(x, y, c); } for (let x = 2; x < 14; x++) for (let y = 3; y < 9; y++) if (px.get(x, y) === '.' && old.get(x, y) !== '.') px.set(x, y, 'k'); }),
    /* fetching and making */
    rake: still(9, [13, 6, 7]), shovel: still(9, [12, 2, 7]), ladder: still(9, [6, 1, 5]), workbench: still(5, [3, 2, 6]), walking_stick: () => film(22, 120, (px, f) => tilt(px, at([0, 0, 0.02, 0.035, 0.035, 0.02, 0, 0], f), 3, 14)),
    fruit_pole: () => film(24, 120, (px, f) => { const d = at([0, 0, 1, 1, 0, 0, 1, 0], f); if (d) for (let y = 7; y > 3; y--) for (let x = 7; x < 13; x++) { const c = px.get(x, y); if ('rsq'.includes(c)) { px.set(x, y + 1, c); if (!'rsq'.includes(px.get(x, y - 1))) px.set(x, y, 'h'); } } }),
    sieve: () => ({ n: 14, ms: 100, cut: [1, 13, 14, 2], film: (px, f) => { px.shift(at([0, 1, 1, 0, -1, -1, 0, 1, 1, 0, -1, -1, 0, 0], f), 0); }, over: (px, f) => { [[3, 0], [6, 6], [9, 3], [12, 9], [4, 10], [11, 5]].forEach(([x, k]) => { const t = (f + k) % 14; if (t < 4) px.set(x, 13 + (t >> 1), t < 2 ? 'E' : 'e'); }); } }),
    clamp: () => film(24, 120, (px, f) => { if (f > 1 && f < 11) for (let y = 11; y < 14; y++) for (let x = 6; x < 10; x++) { const c = px.get(x, y); if ('123'.includes(c)) px.set(x, y, '123'[(+c + (f >> 1)) % 3]); } }),
    awl: () => film(24, 100, (px, f) => { const d = at([0, 0, 1, 2, 2, 0, 1, 2, 2, 0], f); if (d) { const old = px.clone(); px.rect(1, 1, 14, 9, '.'); for (let y = 1; y < 10; y++) for (let x = 1; x < 15; x++) { const c = old.get(x, y); if (c !== '.' && y - d > 0) px.set(Math.min(14, x + (d >> 1)), y - d, c); } } }),
    hammer: () => film(22, 100, (px, f) => tilt(px, at([0, 0, -0.02, -0.035, -0.035, -0.035, 0.02, 0, -0.01, 0], f), 1, 14), (px, f) => { if (f === 6) px.set(13, 11, 'x').set(14, 9, 'X').set(12, 13, 'v'); }),
    chisel: () => film(22, 100, (px, f) => { const d = at([0, 0, 1, 1, 0, 0, 1, 1, 0], f); if (d) { const old = px.clone(); px.rect(1, 1, 14, 9, '.'); for (let y = 1; y < 11; y++) for (let x = 1; x < 15; x++) { const c = old.get(x, y); if (c === '.') continue; if (x + y < 17 + (y < 6 ? 3 : 0) && y < 10) px.set(Math.min(14, x + 1), Math.max(1, y - 1), c); else px.set(x, y, c); } } }),
    /* on foot */
    snowshoes: () => film(22, 120, (px, f) => { if (at([0, 0, 1, 1, 0, 0, 0, 0], f)) bob(px, 1, 8, () => -1, 2, 14); if (at([0, 0, 0, 0, 0, 1, 1, 0], f)) bob(px, 9, 14, () => -1, 3, 14); }),
    skis: () => F.twinkle([[3, 13, 3], [11, 14, 8], [7, 13, 13]], { n: 22, ms: 120 }),
    /* wearing */
    hat: () => film(24, 130, (px, f) => lean(px, 2, 7, y => sway(f, 16) * (8 - y) / 6 * 1.1)), cap: () => film(24, 130, (px, f) => { lean(px, 1, 3, () => Math.round(sway(f, 14))); lean(px, 11, 14, y => sway(f > 1 ? f - 2 : 0, 14) * (y - 10) / 4); }),
    mittens: () => film(24, 120, (px, f) => { lean(px, 3, 11, y => once(f, 14) * (12 - y) / 9 * 1.1, 9, 14); }), scarf: () => film(24, 130, (px, f) => { lean(px, 10, 14, y => sway(f, 18) * (y - 9) / 5 * 1.3); }),
    blanket: () => film(26, 150, (px, f) => { const s = once(f, 20); if (s > 0.35) bob(px, 7, 14, x => -Math.round(s * Math.sin((x - 6) / 9 * Math.PI)), 2, 4); }),
    /* at home */
    foot_warmer: () => film(16, 140, (px, f) => { for (let x = 4; x < 12; x++) for (let y = 10; y < 12; y++) if ('vuxX'.includes(px.get(x, y))) px.set(x, y, 'uvxvuvXv'[mod(x * 3 + y * 5 + (f >> 1) * (x % 2 ? 1 : 3), 8)]); if (f > 9 && f < 13) move(px, [2, 4, 3, 3], 0, f === 10 || f === 12 ? -1 : 0); }),
    curtain: () => film(24, 140, (px, f) => { const s = once(f, 18); lean(px, 4, 14, y => -s * (y - 3) / 11 * 1.2, 1, 7); lean(px, 4, 14, y => s * (y - 3) / 11 * 1.2, 9, 14); if (s > 0.6) px.rect(1, 2, 14, 1, px.get(3, 2)); }),
    pillow: () => F.settle(8, { n: 24, ms: 140 }), hammock: () => film(24, 140, (px, f) => { const s = sway(f, 24), old = px.clone(); for (let y = 3; y < 13; y++) for (let x = 4; x < 12; x++) if (!'cdhig'.includes(px.get(x, y))) px.set(x, y, '.'); for (let y = 3; y < 13; y++) { const d = Math.round(s * Math.min(1, (y - 2) / 6) * 1.1); for (let x = 4; x < 12; x++) { const c = old.get(x, y); if (c !== '.' && !'cdhig'.includes(c) && px.get(x + d, y) === '.') px.set(x + d, y, c); } } }),
    bench: still(6, [4, 3, 6]), rug: () => film(24, 130, (px, f) => { const s = Math.round(sway(f, 16)); if (s) { move(px, [1, 2, 14, 1], s, 0); move(px, [1, 14, 14, 1], -s, 0); } }), cradle: () => film(24, 130, (px, f) => tilt(px, sway(f, 24) * 0.035, 7.5, 14)), chair: still(6, [3, 1, 5]),
    /* playing */
    rattle: () => ({ n: 22, ms: 90, film: (px, f) => { if (f > 0 && f < 14) { px.rect(1, 3, 2, 6, '.').rect(12, 10, 3, 4, '.'); tilt(px, [0, -0.02, -0.03, 0, 0.025, 0, -0.03, 0, 0.025, 0, -0.02, 0, 0.015, 0][f], 2, 14); } } }),
    whistle: () => ({ n: 22, ms: 110, cut: [1, 1, 14, 3], over: (px, f) => { const k = f < 12 ? f % 6 : 6; if (k < 4) [[6, 3, 5, 2], [10, 3, 11, 2], [4, 4, 3, 3], [12, 4, 13, 3]].forEach(([x, y, u, v]) => { const far = k > 1 ? 1 : 0; px.set(x + (x < 8 ? -far : far), Math.max(1, y - far), 'x').set(u + (x < 8 ? -far : far), Math.max(0, v - far), 'v'); }); } }),
    spinning_top: mat => ({ n: 16, ms: 90, cut: [1, 13, 14, 2], film: (px, f) => { const t = G.MATS[mat]; for (let y = 5; y < 13; y++) for (let x = 2; x < 15; x++) { const c = px.get(x, y); if (c === '.') continue; const s = mod(x + f * 2, 8); if (y !== 7 && y !== 8) { if (s === 0) px.set(x, y, t[1]); else if (s === 1) px.set(x, y, t[4] || t[1]); else if (s === 4) px.set(x, y, t[3]); } else if (s < 2) px.set(x, y, y === 7 ? 's' : 'X'); } const d = Math.round(Math.sin(f / 16 * TAU) * 1.1); if (d) lean(px, 1, 14, y => d * (13 - y) / 12); }, over: (px, f) => { px.set(7, 13, G.MATS[mat][3]).set(7, 14, G.MATS[mat][5] || 'k'); const k = f % 4; if (k < 3) px.set(5 - k, 14, k ? '2' : '1').set(9 + k, 14, k ? '2' : '1'); } }),
    kite: () => film(24, 130, (px, f) => { const s = sway(f, 24); lean(px, 12, 14, y => -s * (y - 10) * 0.7, 5, 14); lean(px, 1, 11, y => s * (12 - y) / 11 * 1.2); }), mask: () => film(26, 130, (px, f) => tilt(px, sway(f, 18) * 0.02, 7.5, 14)),
    swing: () => film(20, 130, (px, f) => { const s = Math.sin(f / 20 * TAU), old = px.clone(); px.rect(4, 3, 8, 10, '.'); for (let y = 3; y < 13; y++) { const d = Math.round(s * (y - 2) / 10 * 1.5); for (let x = 4; x < 12; x++) { const c = old.get(x, y); if (c !== '.' && x + d > 3 && x + d < 12) px.set(x + d, y, c); } } }),
    puppet: () => film(20, 120, (px, f) => { const k = f < 16 ? f >> 1 & 3 : 0; if (k === 1) { bob(px, 2, 5, () => -1, 7, 9); bob(px, 9, 13, () => 1, 13, 14); } if (k === 3) { bob(px, 11, 13, () => 1, 7, 9); bob(px, 4, 7, () => 1, 13, 14); } if (k % 2) move(px, [5, 2, 7, 6], k === 1 ? -1 : 1, 0); }),
    ball: () => film(26, 110, (px, f) => tilt(px, sway(f, 18) * 0.07, 7.5, 7.5)), marbles: () => F.twinkle([[7, 3, 3], [4, 8, 8], [10, 8, 13]], { n: 24, ms: 110 }),
    /* looking good, keeping clean */
    bracelet: mat => SHINY[mat] ? F.shine({ n: 22, ms: 110, long: 13, on: G.MATS[mat].slice(1).join('') + 'nm', star: [6, 10, 8] }) : F.twinkle([[6, 10, 4], [10, 10, 10]], { n: 22, ms: 110 }), brooch: () => F.twinkle([[6, 6, 4]], { n: 24, ms: 110 }), comb: still(5, [4, 4, 6]),
    banner: () => film(18, 130, (px, f) => { for (let y = 3; y < 15; y++) { const d = Math.round(Math.sin(y * 0.55 - f / 18 * TAU) * Math.min(1, (y - 2) / 5) * 0.95); if (d) lean(px, y, y, () => d); } }),
    tub: () => film(24, 130, null, (px, f) => { [[4, 0], [10, 9], [7, 16]].forEach(([x, k]) => { const t = (f + k) % 24; if (t < 8) { const y = 4 - (t >> 1), u = x + (t > 3 ? 1 : 0); if (y > 0) px.set(u, y, 'w').set(u + 1, y, 'o').set(u, y + 1 > 4 ? 4 : y + 1, 'O'); } }); }),
    crutch: () => film(24, 130, (px, f) => { const d = at([0, 0, 1, 1, 0, 0, 1, 1, 0], f); if (d) move(px, [8, 10, 8, 3], 0, -1).rect(9, 12, 6, 1, 'w').rect(9, 9, 5, 1, 'E'); }),
    brush: () => film(20, 100, (px, f) => { const s = f < 16 ? Math.round(Math.sin(f / 8 * TAU)) : 0; if (s) move(px, [1, 3, 14, 8], s, 0); if (f % 4 > 1 && f < 16) px.set(3, 12, 'O').set(9, 12, 'w').set(13, 13, 'O'); }),
    /* time and thought */
    sundial: () => film(24, 170, (px, f) => { for (let y = 5; y < 11; y++) for (let x = 2; x < 14; x++) if (px.get(x, y) === '5' && y < 10) px.set(x, y, '2'); const a = (f < 12 ? f : 24 - f) / 12 * 0.9 - 0.25; for (let r = 2; r < 5.6; r += 0.5) px.set(8 + Math.cos(a) * r, 7.6 + Math.sin(a) * r * 0.62, '5'); }),
    counting_beads: () => film(26, 110, (px, f) => { const k = [0, 0, 1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 1][f] || 0; if (!k) return; const a = [px.get(11, 2), px.get(12, 2), px.get(11, 3), px.get(12, 3)]; px.rect(11, 2, 2, 1, '4').rect(11, 3, 2, 1, '.'); px.set(11 - k, 2, a[0]).set(12 - k, 2, a[1]).set(11 - k, 3, a[2]).set(12 - k, 3, a[3]); }),
    weather_vane: () => film(26, 120, (px, f) => { const s = Math.round(sway(f, 18) * 1.1); if (s) lean(px, 1, 12, () => s, 1, 14); }),
    hourglass: () => film(16, 110, (px, f) => { px.rect(7, 8, 2, 4, '.'); for (let i = 0; i < 3; i++) { const t = (f + i * 5) % 16; if (t < 8) px.set(7 + (i % 2), 8 + (t >> 1), t < 3 ? 'x' : 'v'); } }),
    slate: () => film(28, 120, (px, f) => { if (f < 3 || f > 20) return; const k = Math.floor((f - 3) / 2); for (let y = 6; y < 14; y++) for (let x = 2; x < 12; x++) if (px.get(x, y) === 'k' && x > 2 + k) px.set(x, y, px.get(2, 12)); })
  };

  /* The picture of such a thing, made when somebody first asks for it: from then on it is known like any other. */
  function learn(id) {
    if (typeof id !== 'string' || id.charCodeAt(1) !== 95 || G.art.icons[id]) return;
    const it = G.item && G.item(id), m = /^o_([a-z]+)_(\w+)$/.exec(id), key = (it && it.form) || (m && m[2]), mat = (it && it.mat) || (m && m[1]); if (!key || !G.FORMS || !G.FORMS[key] || !G.MATS[mat]) return;
    let rows = G.formArt(G.FORMS[key], mat); const q = MOVES[key] ? MOVES[key](mat) : null, c = q && q.cut;
    if (c) rows = rows.map((r, y) => y < c[1] || y >= c[1] + c[3] ? r : r.slice(0, c[0]) + '.'.repeat(c[2]) + r.slice(c[0] + c[2]));
    G.defIcon(id, rows, q);
  }
  const icon = G.icon, iconPx = G._.iconPx;
  G._.iconPx = (id, f) => { learn(id); return iconPx(id, f); };
  G.icon = id => { if (!G.art.icons[id]) learn(id); return icon(id); };
})();
