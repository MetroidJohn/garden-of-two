/* Garden of Two — what people have with them, small but clear: the basket on the arm, empty on the way out and full on the way back, the backpack, the yoke with two buckets, the axe over the shoulder,
   the sledge on its rope, the cart pushed ahead, a lantern that gives light, a walking stick. js/43-gear.js says who has what (p.gear), js/70-view.js asks twice for everybody it draws: once for what
   is behind them and once for what is before them. Spectacles and scarves are part of the face: js/62-people-art.js. */
(function () {
  'use strict';
  var V = G.view, K = V && V.kit; if (!K || !V.more || !G.gearOf) return;                  // no display here
  /* 9, 8 and 7 are the light, middle and dark of the material, L and M what lies in it. Everything looks to the left and is mirrored for the other way. */
  var ART = {
    basket: ['..8888..', '.8....8.', '9LMLLML9', '98989898', '89898987', '.888877.'],
    bucket: ['.4444.', '4....4', '9LLMLL', '988887', '.98877', '.88877'],
    tray: ['..LMLLML..', '9999999999', '.77777777.'],
    cart: ['...LLMLLLML......', '..LLLMLLMLLLL....', '.99999999999999..', '.88888888888888..', '.7777777777777deee', '....44447777.....', '...4deed4........', '..4deddde4.......', '..4ed44de4.......', '..4deddde4.......', '...4deed4........', '....4444.........'],
    cart0: ['...LLMLLLM...', '..LMLLLLLML..', '.99999999999.', '.98989898989.', '.88888888888.', '4877777777784', '4d.........d4', '4d.........d4', '.4.........4.'],
    wheelbarrow: ['...LLMLLML.....', '.99999999999...', '..888888888eeee', '...77777777....', '.44...d....d...', '4ed4..d........', '4de4...........', '.44............'],
    wheelbarrow0: ['..LLMLL..', '999999999', '.8888888.', '..77777..', 'd...4...d', '....4....', '....4....'],
    sledge: ['....LLMLLLML..', '...LLLLMLLLLL.', '.d.eeeeeeeeeee', 'd..d....d...d.', '.ddddddddddddd'],
    sledge0: ['..LMLLML..', '.LLLLMLLL.', 'eeeeeeeeee', 'd........d', 'd........d'],
    yoke: ['.eeeeeeeeeeeeeeeeee.', 'd4................4d', '.4................4.', '.4................4.', '9LL..............9LL', '988..............988', '877..............877'],
    backpack: ['..9999..', '.999998.', '98888887', '97777778', '98899887', '98888887', '.888877.', '..7777..'],
    backpack2: ['.99..', '9988.', '98887', '77777', '98887', '98887', '.887.'],
    shoulder_bag: ['99999', '98887', '98987', '88877'],
    medicine_chest: ['..444...', 'wwwwwww1', 'www5ww11', 'ww555w11', 'www5ww11', '1111111.'],
    lantern: ['..4..', '.4.4.', '.444.', '4wxw4', '4xvx4', '4wxw4', '.444.'],
    pouch: ['77', '98', '87'], skin: ['.d', '9e', 'ed', 'dc'], tool: ['2.', '24', 'd.', 'd.'], round: ['xv', 'vc']
  };
  var WOOD = ['e', 'd', 'c'], MADE = { basket: ['E', 'e', 'd'], cart: WOOD, sledge: WOOD, medicine_chest: WOOD }, pics = {}, tints = {}, LONG = { chop: 1, mine: 1, dig: 1, farm: 1, reap: 1, hunt: 1 }, GRIP = { x: 0, y: 0 };
  function shape(id) { var it = G.item(id) || {}; return it.form || id; }
  function colors(id) { var it = G.item(id) || {}, m = it.mat && G.MATS[it.mat]; return m ? [m[1], m[2], m[3]] : MADE[shape(id)] || (it.paint ? [it.paint[0], it.paint[0], it.paint[1] || it.paint[0]] : WOOD); }
  /* The two colors one sees most of in something, for a heap of it. */
  function tint(id) {
    var n, k, l; if (tints[id]) return tints[id]; n = {}; try { G._.iconPx(id).d.forEach(function (c) { if (c !== '.' && c !== 'k' && c !== 'K') n[c] = (n[c] || 0) + 1; }); } catch (e) { n = { d: 1 }; } l = Object.keys(n).sort(function (a, b) { return n[b] - n[a]; }); k = l[0] || 'd'; return (tints[id] = [k, l[1] || k]);
  }
  /* One of the pictures above, in its material and with what lies in it, as a canvas. */
  function pic(name, id, load, flip) {
    var key = name + '|' + id + '|' + (load || '') + (flip ? '<' : ''), c, t, a, p; if (pics[key]) return pics[key]; a = ART[name]; c = colors(id); t = load ? tint(load) : null;
    p = G.Px.rows(a.map(function (r) { return '.' + r.replace(/9/g, c[0]).replace(/8/g, c[1]).replace(/7/g, c[2]).replace(/L/g, t ? t[0] : /0$|cart|wheel|sledge|tray/.test(name) ? '.' : c[2]).replace(/M/g, t ? t[1] : /0$|cart|wheel|sledge|tray/.test(name) ? '.' : c[2]) + '.'; }));
    var q = new G.Px(p.w, p.h + 2).blit(p, 0, 1).outline(); return (pics[key] = (flip ? q.flip() : q).canvas());
  }
  function dot(x, y, c) { K.ctx().fillStyle = G.PAL[c]; K.dot(x, y, 1, 1); }
  function rope(x0, y0, x1, y1) { var i, n = Math.max(Math.abs(x1 - x0), 1); for (i = 0; i <= n; i++) dot(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n + Math.sin(i / n * 3.14) * 1.2), 'd'); }
  function grip(r, pose, dir, frame) { var s = G._.handSpot && G._.handSpot(r.p, { dir: dir, pose: pose === 3 ? 'work' : pose === 1 ? 'walk' : 'stand', frame: frame, stage: r.stage }); GRIP.x = s ? s.x : dir === 2 ? 5 : dir === 3 ? 19 : 17; GRIP.y = s ? s.y : 15; return GRIP; }
  function use(id) { return G.useOfGear(id); }
  function wide(id) { var k = shape(id); return k === 'cart' || k === 'wheelbarrow'; }
  /* What they gathered lies in the basket or on the cart, and not on their head. js/70-view.js asks before it draws a load. */
  V.more.bears = function (p) { var g = p.gear; return !!(g && p.carry && p.carry.id && !p.carry.parts && G.stage(p) !== 'baby' && ((g.hand && G.carries(g.hand)) || (g.back && G.carries(g.back)))); };
  function carrier(g, load) { return !load ? null : g.hand && wide(g.hand) ? 'hand' : g.back && /sledge|yoke/.test(shape(g.back)) && G.carries(g.back) ? 'back' : g.hand && G.carries(g.hand) ? 'hand' : g.back && G.carries(g.back) ? 'back' : null; }
  /* The axe over the shoulder: the head behind them, the handle in the hand. */
  function shoulder(id, dir, x, y, r) { var img = K.held(id), low = r.tall < 17 ? 3 : 0; if (dir === 3) K.put(K.mirror(img), x - 11, y - 20 + low); else if (dir === 2) K.put(img, x, y - 20 + low); else if (dir === 0) K.put(img, x + 1, y - 21 + low); else K.put(K.mirror(img), x - 12, y - 21 + low); }
  function isTool(id) { return !!(G.INV[id] && G.INV[id].tool); }
  function longOne(id) { var t = G.INV[id] && G.INV[id].tool, k; if (!t || /knife|hook/.test(id)) return false; for (k in t) if (LONG[k]) return true; return !!t.fight; }
  V.more.gear = function (r, pose, dir, frame, x, y, before) {
    var p = r.p, g = p.gear, load, has, k, h, n, moves = pose === 1 || pose === 2, side = dir > 1, right = dir === 3, bob; if (pose === 5 || r.stage === 'baby') return; load = p.carry && p.carry.id && !p.carry.parts ? p.carry.id : null; has = carrier(g, load); bob = moves && frame % 2 ? 1 : 0;
    /* ---- on the back ---- */
    if (g.back) {
      k = shape(g.back); n = has === 'back' ? load : null;
      if (k === 'sledge') {
        if (side && !before) { K.put(pic('sledge', g.back, n, right), right ? x - 23 : x + 7, y - 5); rope(right ? x - 2 : x + 2, y - 8, right ? x - 8 : x + 8, y - 3); }
        else if (!side && before === (dir === 0)) { K.put(pic('sledge0', g.back, n), x - 6, dir === 0 ? y - 14 : y - 1); if (dir === 1) { rope(x - 2, y - 7, x - 3, y + 1); rope(x + 1, y - 7, x + 2, y + 1); } }
      } else if (k === 'yoke') { if (before === (dir !== 1)) K.put(pic('yoke', g.back, n), x - 11, y - 9 - bob); }
      else if (k === 'shoulder_bag') { if (!before) { K.put(pic('shoulder_bag', g.back, n), dir === 0 ? x - 9 : dir === 1 ? x + 2 : right ? x - 5 : x - 2, y - 7 - bob); if (!side) for (h = 0; h < 6; h++) dot(x + (dir === 0 ? 2 - h : h - 3), y - 8 - bob + (h >> 1), colors(g.back)[2]); } }
      else if (k !== 'shield' && G.carries(g.back)) {                          // a backpack, or something like it
        if (side) { if (before) K.put(pic('backpack2', g.back, n, right), right ? x - 9 : x + 2, y - 11 - bob); }
        else if (dir === 1) { if (!before) K.put(pic('backpack', g.back, n), x - 5, y - 11 - bob); }
        else if (!before) for (h = 0; h < 3; h++) { dot(x - 4, y - 7 - bob + h, colors(g.back)[2]); dot(x + 3, y - 7 - bob + h, colors(g.back)[2]); }
      }
    }
    /* ---- on the belt ---- */
    if (g.belt && !before && dir !== 1) { k = shape(g.belt); n = use(g.belt); h = dir === 0 ? x + 2 : right ? x - 2 : x - 1; K.put(pic(isTool(g.belt) && n !== 'thirst' ? 'tool' : n === 'thirst' ? 'skin' : n === 'way' ? 'round' : 'pouch', g.belt), h, y - 6 - bob); }
    /* ---- in the hand ---- */
    if (g.hand && !p.tool || g.hand && wide(g.hand)) {
      k = shape(g.hand); n = has === 'hand' ? load : null;
      if (wide(g.hand)) {
        h = moves || pose === 0 || pose === 6;                                // pushed ahead, and beside them when they stop to work
        if (side) { if (!before) { if (h) K.put(pic(k, g.hand, n, right), right ? x + 4 : x - (k === 'cart' ? 24 : 21), y - (k === 'cart' ? 13 : 9)); else K.put(pic(k, g.hand, n, !right), right ? x - (k === 'cart' ? 24 : 21) : x + 4, y - (k === 'cart' ? 13 : 9)); } }
        else if (before === (dir === 1)) K.put(pic(k + '0', g.hand, n), x - 7, dir === 1 ? y - 18 : y - 5);
      } else if (k === 'tray') { if (before === (dir === 1)) K.put(pic('tray', g.hand, n), side ? (right ? x + 1 : x - 13) : x - 6, y - 12 - bob); }
      else if (k === 'basket' || k === 'bucket' || (G.carries(g.hand) && !isTool(g.hand))) { if (before === (dir === 1)) { h = grip(r, pose, dir, frame); K.put(pic(k === 'bucket' ? 'bucket' : 'basket', g.hand, n), x - 12 + h.x - 5, y - 22 + h.y - 2); } }
      else if (use(g.hand) === 'stick') { if (before === (dir === 1)) { h = grip(r, pose, dir, frame); n = x - 12 + h.x + (dir === 2 ? -1 : dir === 3 ? 1 : 0); for (k = y - 22 + h.y - 4; k < y; k++) { dot(n, k, k < y - 22 + h.y - 2 ? 'E' : 'e'); dot(n + 1, k, 'b'); } } }
      else if (k === 'medicine_chest') { if (before === (dir === 1)) { h = grip(r, pose, dir, frame); K.put(pic('medicine_chest', g.hand), x - 12 + h.x - 5, y - 22 + h.y - 1); } }
      else if (use(g.hand) === 'light' && k !== 'torch') { if (before === (dir === 1)) { h = grip(r, pose, dir, frame); K.put(pic('lantern', g.hand), x - 12 + h.x + (dir === 2 ? -4 : -2), y - 22 + h.y - 1); } }
      else if (longOne(g.hand) || use(g.hand) === 'build') { if (before === (dir !== 1) && !(load && !has)) shoulder(g.hand, dir, x, y - bob, r); }
      else if (!before && dir !== 1 && !(load && !has) && pose !== 4) { h = grip(r, pose, dir, frame); n = K.held(g.hand); K.put(dir === 2 ? K.mirror(n) : n, x - 12 + h.x + (dir === 2 ? -10 : -1), y - 22 + h.y - 9); }
    }
    /* ---- under the feet ---- */
    if (g.feet && use(g.feet) === 'snow' && before) { n = colors(g.feet)[1]; if (shape(g.feet) === 'skis') { if (side) for (h = -8; h < 9; h++) dot(x + h, y + (h === (right ? 8 : -8) ? -1 : 0), n); else for (h = -3; h < 5; h++) { dot(x - 3, y + h - 1, n); dot(x + 2, y + h - 1, n); } } else for (h = -5; h < 5; h++) if (h !== 0 && h !== -1) { dot(x + h, y, n); if (h > -5 && h < 4) dot(x + h, y + 1, n); } }
  };
  /* A lantern in somebody's hand: js/70-view.js does the same for a torch that is held up. */
  var lights = V.more.lights; V.more.lights = function () {
    var l = K.all, i, r, g; lights(); for (i = 0; i < l.length; i++) { r = l[i]; g = r.p.gear; if (g && r.out && g.hand && r.p.pose !== 'sleep' && use(g.hand) === 'light' && !/^(torch|oil_lamp|candle|lantern)$/.test(r.p.tool)) K.glow(r.x + (r.p.dir === 2 ? -6 : 6), r.y - 8, 44, false, true, r.id); }
  };
  G.on('loaded', function () { pics = {}; });
})();
