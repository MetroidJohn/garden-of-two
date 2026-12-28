/* Garden of Two — what people wear: a few cuts, laid over the figure of js/62-people-art.js, in the tones of whoever wears them.
   A trunk is a template for each view (front, back, and the side facing right); its joint is the belt. The signs in it are explained in js/62-people-art.js, under "light". What hangs from the belt or the
   shoulders is worked out for every picture, because it follows the legs: B.bell for cloth, B.fringe for leaves, reeds and fur. */
(function () {
  'use strict';
  var B = G._.body, BR = G._.brush, CUT = B.CUT = {}, five = function (s) { return s.split(''); };
  var WHITE = five('ww123'), GOLD = five('XxvtV'), CORD = five('Eedcb'), DARK = five('dcbak'), LINEN = five('wwUYZ'), LEAF = five('jihgf'), REED = five('XEedc'), HIDE = five('edcba'), FUR = five('wEedc'), DENIM = five('onmlk'), SNEAKER = five('www13'), SHOE = five('edcba'), BLACK = five('cbakk'), IRON = five('w1234');
  /* What goes with each of the eight dyes: a bodice, trousers. */
  var WITH = ['onmlk', 'tWVak', 'HFDfk', 'AzyIk', 'rqpak', 'dcbak', 'tWVak', 'nmlIk'].map(five), HOSE = ['345Ik', 'Eedcb', 'onmlk', '345Ik', 'nmlIk', 'edcba', 'HFDfk', 'edcba'].map(five);

  /* ---- trunks ---- */
  function t(ox, oy, s) { var q = BR.part(ox, oy, s.split('/')); q.mid = oy > 6 ? 5 : 3; return q; }
  function grown(front, back, side) { return { front: t(5, 8, front), back: t(5, 8, back), side: t(4, 8, side) }; }
  function small(front, back, side) { return { front: t(4, 5, front), back: t(4, 5, back), side: t(3, 5, side) }; }
  CUT.leaf = {
    f: grown('....tst..../....sst..../..sssssss../..s1sss2s../..1221212../...23132.../...sssss.../...sstss.../...mlmnm...', '....ttt..../....stt..../..sssssss../..sssssss../..1212312../...ssmss.../...sstss.../...sstss.../...mlmnm...', '....tt.../....st.../..sssss../.sssss1../.sss1212./.ssm2132./..sssss../..sssss../..mlmmn..'),
    m: grown('....tst..../...sssss.../.sssssssss./.sssssssss./.sstssstss./..sttstss../..sssssss../..ssstsss../..mmlmmnm..', '....ttt..../...ssstt.../.sssssssss./.ssstsstss./.ssssstsss./..ssststs../..ssstsss../..ssstsss../..mmlmmnm..', '....tt.../...sstt../.ssssss../.sssssss./.ssssstt./.ssssss../..sssss../..sssss../..mmlmn..'),
    k: small('...tst.../.sssssss./.s1sss2s./..12121../..sssss../..mlmnm..', '...ttt.../.sssssss./.s1sss2s./..12121../..sstss../..mlmnm..', '...tt../.ssss../.sss12./.s1212./.ssss../.mlmn..')
  };
  CUT.hide_coat = {
    f: grown('....tst..../...FffFf.../..2FffFf2../..221f122../..222f222../...22f22.../...23f32.../...22f23.../...nnonn...', '....fff..../...FfffF.../..2222222../..2222222../..2222222../...22322.../...22322.../...23232.../...nnnnn...', '....ff.../...Fffg../..22fff../.22222fg./.22222f2./.222222f./..22232f./..22223f./..nnnnon.'),
    m: grown('....tst..../...FffFf.../.22FffFf22./.2221f1222./.2222f2222./..222f222../..223f322../..222f232../..nnnonnn..', '....fff..../...FfffF.../.22fffff22./.222222222./.222222222./..2223222../..2223222../..2322232../..nnnnnnn..', '....ff.../...Fffg../.22fffff./.222222fg/.2222222f/.2222222f/.2223222f/..222322f/..nnnnnon'),
    k: small('...tst.../.2FffFf2./.22fFf22./.222f222./.223f322./.nnnonnn.', '...fff.../.2FfffF2./.2222222./.2222222./.2232322./.nnnnnnn.', '...ff../.22fff./.2222fg/.22222f/.22322f/.nnnnon')
  };
  CUT.woven_clothes = {
    f: grown('....tst..../....sst..../..2ystsy2../..22yyy22../..2222222../...22222.../...23232.../...23232.../...xyyyz...', '....ttt..../....stt..../..2yyyyy2../..2222222../..2222222../...22222.../...23232.../...23232.../...xyyyz...', '....tt.../....st.../..22yyt../.2222yy../.222222../.2222222./..23222../..23232../..xyyyz..'),
    m: grown('....tst..../...2sts2.../.222ysy222./.2222y2222./.222222222./..2222222../..2232322../..2322232../..xyyyyyz..', '....ttt..../...22222.../.222222222./.222222222./.222222222./..2223222../..2232322../..2322232../..xyyyyyz..', '....tt.../...2st2../.2222yt../.222222y./.2222222./.2222222./.2223222./..232232./..xyyyyz.'),
    k: small('...tst.../.22yty22./.222y222./.2222222./.2232322./.xyyyyyz.', '...ttt.../.2222222./.2222222./.2222222./.2232322./.xyyyyyz.', '...tt../.222t../.2222y./.22222./.22322./.xyyyz.')
  };
  CUT.dyed_clothes = {
    f: grown('....tst..../....sst..../..bbcstbb../..bbsssbb../..b2asa2b../...22a22.../...21y12.../...23y32.../...xyxyz...', '....ttt..../....stt..../..bbbbbbb../..bbbbbbb../..b2bbb2b../...22222.../...22322.../...23232.../...xyyyz...', '....tt.../....st.../..bbctc../.bbcbssc./.bc33bc2./.c322332./..32122../..32123../..xyxyy..'),
    m: grown('....tst..../...bstsb.../.bb2btb2bb./.b22bbb22b./.b222b222b./..222b222../..222b222../..223b322../..mmmxmmm..', '....ttt..../...bbtbb.../.bb22222bb./.b2222222b./.b2222222b./..2222222../..2232322../..2232322../..mmmmmmm..', '....tt.../...bstb../.bb22btb./.b2222b2./.b2222b2./.22222b2./.22232b2./..2232b2./..mmmmxm.'),
    k: small('...tst.../.b2btb2b./.b22b22b./.222b222./.223b322./.mmmxmmm.', '...ttt.../.b22222b./.b22222b./.2222222./.2232322./.mmmmmmm.', '...tt../.b2bt../.b222b./.2222b./.2232b./.mmmxm.')
  };
  CUT.wool_cloak = {
    f: grown('....tst..../....sst..../..bbbsbbb../..bbbbbbb../..bbbbbbb../...bbbbb.../...bcbcb.../...bcbcb.../...nmmmn...', '....ttt..../....stt..../..bbbbbbb../..bbbbbbb../..bbbbbbb../...bbbbb.../...bcbcb.../...bcbcb.../...nmmmn...', '....tt.../....st.../..bbbbt../.bbbbbb../.bbbbbb../.bbbbbbb./..bcbbb../..bcbcb../..nmmmn..'),
    m: grown('....tst..../...bbtbb.../.bbbbbbbbb./.bbbbbbbbb./.bbbbbbbbb./..bbbbbbb../..bbcbcbb../..bcbbbcb../..mmmlmmm..', '....ttt..../...bbbbb.../.bbbbbbbbb./.bbbbbbbbb./.bbbbbbbbb./..bbbcbbb../..bbcbcbb../..bcbbbcb../..mmmmmmm..', '....tt.../...bbtb../.bbbbbb../.bbbbbbb./.bbbbbbb./.bbbbbbb./.bbbcbbb./..bcbbcb./..mmmmlm.'),
    k: small('...tst.../.bbbtbbb./.bbbbbbb./.bbbbbbb./.bbcbcbb./.mmmlmmm.', '...ttt.../.bbbbbbb./.bbbbbbb./.bbbbbbb./.bbcbcbb./.mmmmmmm.', '...tt../.bbbt../.bbbbb./.bbbbb./.bbcbb./.mmmlm.')
  };
  CUT.modern_clothes = {
    f: grown('....tst..../...2sst2.../..22sts22../..2222222../..2bbbbb2../...22222.../...22222.../...22322.../...22222...', '....ttt..../...2stt2.../..2222222../..2222222../..2222222../...22222.../...22322.../...22322.../...22222...', '....tt.../...2st.../..2222t../.2222222./.222bbbb./.2222222./..22222../..22322../..22222..'),
    m: grown('....tst..../...22t22.../.222222222./.222222222./.22bbbbb22./..2222222../..2222222../..2232322../..2222222..', '....ttt..../...22222.../.222222222./.222222222./.222222222./..2222222../..2223222../..2232322../..2222222..', '....tt.../...22t2../.222222../.2222222./.2222bbb./.2222222./.2222222./..223222./..222222.'),
    k: small('...tst.../.222t222./.2222222./.2bbbbb2./.2222222./.2222222.', '...ttt.../.2222222./.2222222./.2222222./.2222222./.2222222.', '...tt../.222t../.22222./.22bbb./.22222./.22222.')
  };
  CUT.tunic = {
    f: grown('....tst..../....sst..../..2yysyy2../..222y222../..2222222../...22222.../...22322.../...23232.../...xyyyz...', '....ttt..../....stt..../..2yyyyy2../..2222222../..2222222../...22222.../...22322.../...23232.../...xyyyz...', '....tt.../....st.../..22yyt../.2222yy../.2222222./.2222222./..22322../..23232../..xyyyz..'),
    m: grown('....tst..../...yysyy.../.2222y2222./.222222222./.222222222./..2222222../..2232322../..2322232../..xyyyyyz..', '....ttt..../...yyyyy.../.222222222./.222222222./.222222222./..2222222../..2232322../..2322232../..xyyyyyz..', '....tt.../...yyty../.22222y../.2222222./.2222222./.2222222./.2223222./..232232./..xyyyyz.'),
    k: small('...tst.../.2yyyyy2./.2222222./.2222222./.2232322./.xyyyyyz.', '...ttt.../.2yyyyy2./.2222222./.2222222./.2232322./.xyyyyyz.', '...tt../.2yyy../.22222./.22222./.22322./.xyyyz.')
  };
  CUT.reed_cape = CUT.leaf;

  B.skinTones = function (v) { var s = G._.SKINS[v.skin], S = BR.SHADE; return [s[0], s[0], s[1], s[2], S[s[2]] || s[2]]; };
  function feetTones(v) { return v.wear === 'modern_clothes' ? SNEAKER : v.feet === 'shoes' || v.feet === 'ice_skates' ? SHOE : null; }

  /* ---- everything about the clothes of one person: tones, trunk, arms, legs, and what hangs from belt and shoulders ----
     arm: up and low the tones of sleeve and forearm (S skin), short a sleeve that ends above the elbow, wide how loose it is, cuff; leg the same; shoe tones or null for bare feet; before, below, above, over: functions (P, g) that
     draw what lies behind everything, what hangs from the belt, what lies on the trunk, and what lies over the arms. */
  var OUTFIT = {
    leaf: function (v, w, f) { w.tones.M = LEAF; w.tones.L = CORD; w.arm.up = 'S'; w.below = leafy(f ? 6 : 5, f ? 4.6 : 4.8, LEAF, 3, 2); },
    reed_cape: function (v, w, f) { w.tones.M = LEAF; w.tones.L = CORD; w.arm.up = 'S'; w.tones.R = REED; w.below = leafy(f ? 8 : 7, f ? 4.8 : 5, REED, 2, 2); w.above = cape; },
    hide_coat: function (v, w, f, z) { w.tones.M = HIDE; w.tones.F = FUR; w.tones.L = DARK; w.arm.up = w.arm.low = 'M'; w.arm.cuff = 'F'; w.leg.up = 'L'; w.shoe = w.shoe || DARK; w.below = coat(f ? 8 : 7, z.trunk === 'm' ? 5.4 : 5); },
    woven_clothes: function (v, w, f) { w.tones.M = LINEN; w.tones.T = G._.DYES[v.dye].split(''); w.arm.up = 'M'; w.arm.short = f; w.arm.low = f ? null : 'M'; if (f) w.below = skirt({ h: 10, l: 4.6, sag: 2, deep: 1, folds: [[0.34, 1], [0.54, 1], [0.76, 1]], hem: 1 }); else { w.tones.H = CORD; w.leg.up = 'H'; w.leg.low = 'S'; w.below = skirt({ h: 4, l: 4.8, sag: 1, folds: [[0.4, 1], [0.7, 1]], hem: 0 }); } },
    dyed_clothes: function (v, w, f) { w.tones.N = WHITE; w.arm.up = 'N'; if (f) { w.tones.M = WITH[v.dye]; w.tones.K = five(G._.DYES[v.dye]); w.arm.wide = 0.4; w.below = skirt({ sign: 'K', h: 10, l: 5.6, folds: [[0.4, 1], [0.6, 2]], hem: 1 }); } else { w.tones.M = five(G._.DYES[v.dye]); w.tones.H = HOSE[v.dye]; w.tones.L = DARK; w.leg.up = 'H'; w.arm.low = 'N'; } },
    wool_cloak: function (v, w, f) { w.tones.N = LINEN; w.tones.K = five(G._.DYES[v.dye]); w.tones.L = HIDE; w.arm.up = w.arm.low = 'N'; if (f) w.below = skirt({ sign: 'N', h: 10, l: 4.6, sag: 2, deep: 1, folds: [[0.4, 1], [0.64, 1]], hem: 0 }); else { w.tones.H = DARK; w.leg.up = 'H'; w.below = skirt({ sign: 'N', h: 4, l: 4.6, sag: 1, folds: [[0.5, 1]] }); } w.before = cloakBehind; w.above = cloak; },
    modern_clothes: function (v, w, f) { w.tones.M = five(G._.DYES[v.dye]); w.tones.N = WHITE; w.tones.H = DENIM; w.arm.up = 'M'; w.arm.short = true; w.leg.up = 'H'; w.shoe = SNEAKER; }
  };
  function tunic(v, w, f) {
    var a = B.ramp(v.paint[0]), b = B.ramp(v.paint[1]); w.tones.M = a; w.tones.T = b; w.arm.up = w.arm.low = 'M'; w.arm.cuff = 'T'; w.dots = v.pattern; if (!f) { w.tones.H = v.paint[1] === 'k' || v.paint[1] === 'b' ? HIDE : DARK; w.leg.up = 'H'; }
    w.below = skirt(f ? { h: 9, l: 5, folds: [[0.4, 1], [0.64, 2]], hem: 1 } : { h: 5, l: 5, sag: 1, folds: [[0.38, 1], [0.68, 1]], hem: 1 });
  }
  /* Nobody wears quite what everybody else wears: v.own is a small choice of theirs, 0 to 3, always the same for the same person. */
  var SHAWLS = [five('ww123'), five('Ssrqp'), five('Oonml'), five('jihgf'), five('wBAzy'), five('w1234'), five('xvutV'), five('OHFDf')], TWEAK = {
    leaf: function (v, w, f, k) { if (k === 1) w.tones.M = five('ihgfk'); if (k === 2) w.tones.M = five('Xjihg'); if (k === 3) w.front = blossom; w.below = leafy(f ? 6 : 5, f ? 4.6 : 4.8, w.tones.M, 3, 2); },
    reed_cape: function (v, w, f, k) { if (k & 1) w.tones.R = five('Eedcb'); w.below = leafy(f ? 8 : 7, f ? 4.8 : 5, w.tones.R, 2, 2); },
    hide_coat: function (v, w, f, k) { if (k === 1) w.tones.M = five('Eedcb'); if (k === 2) w.tones.M = five('dcbak'); if (k === 3) { w.leg.up = 'S'; w.tones.F = five('ww123'); } },
    woven_clothes: function (v, w, f, k) { if (k === 1) { if (f) w.front = apron('T', 0.8); else w.leg.low = 'H'; } if (k === 2) { if (f) w.above = shawl('T'); else { w.tones.M = five('XEedc'); w.tones.H = DARK; w.leg.low = 'H'; } } if (k === 3) { if (f) w.tones.M = five('XEedc'); else { w.arm.short = true; w.arm.low = null; } } },
    dyed_clothes: function (v, w, f, k) { if (f) { if (k === 1) { w.arm.short = true; w.arm.wide = 0.2; } if (k === 2) w.front = apron('N', 0.76); if (k === 3) { w.tones.W = SHAWLS[(v.dye + 5) % 8]; w.above = shawl('W'); } } else { if (k === 1) w.tones.N = w.tones.M; if (k === 2) { w.tones.W = HIDE; w.front = apron('W', 0.7, true); } if (k === 3) { w.arm.short = true; w.arm.low = null; } } },
    wool_cloak: function (v, w, f, k) { w.length = k === 2 ? 0.62 : 1; w.trim = k === 1; if (k === 2) { w.tones.N = five('Eedcb'); if (!f) w.tones.H = five('345Ik'); } if (k === 3) { w.tones.N = five('w1234'); if (!f) w.tones.H = HIDE; } },
    modern_clothes: function (v, w, f, k) { if (k) { w.trunk = CUT.modern_clothes.plain || (CUT.modern_clothes.plain = plainly(CUT.modern_clothes)); w.trunk = w.trunk[w.z]; } if (k === 1) { w.arm.short = false; w.arm.low = 'M'; } if (k === 2) w.front = bib; if (k === 3) { w.leg.low = 'S'; if (f) { w.leg.up = 'S'; w.below = skirt({ sign: 'H', h: 6, l: 4, sag: 1, folds: [[0.5, 1]] }); } } },
    tunic: function (v, w, f, k) { if (k === 1) { w.arm.short = true; w.arm.low = null; w.arm.cuff = null; } if (k === 2 && f) w.front = apron('T', 0.7); if (k === 3 && !f) w.tones.H = five('Eedcb'); }
  };
  function plainly(c) { var o = {}; ['f', 'm', 'k'].forEach(function (k) { o[k] = {}; ['front', 'back', 'side'].forEach(function (d) { var q = c[k][d]; o[k][d] = { ox: q.ox, oy: q.oy, mid: q.mid, r: q.r.map(function (l) { return l.replace(/b/g, '2'); }) }; }); }); return o; }
  B.dress = function (v, z) {
    var f = v.sex === 'f', id = CUT[v.wear] ? v.wear : 'tunic', w = { id: id, z: z.trunk, tones: { M: LINEN, N: WHITE, T: GOLD, L: HIDE, F: FUR, S: B.skinTones(v), H: DARK, B: feetTones(v) || B.skinTones(v) }, trunk: CUT[id][z.trunk], arm: { up: 'N', wide: 0 }, leg: { up: 'S' }, shoe: feetTones(v), length: 1 };
    (OUTFIT[id] || tunic)(v, w, f, z); if (v.own) TWEAK[id](v, w, f, v.own); if (w.shoe) w.tones.B = w.shoe; return w;
  };
  /* A flower on the belt. */
  function blossom(P, g) { var a = g.at(g.hip); if (g.back) return; P.stamp(a[0] + (g.side ? 0 : -3), a[1] - 1, ['.B.', 'BxC', '.C.']); }
  /* The bib of dungarees, with two buckles. */
  function bib(P, g) { var a = g.at(g.hip), n = g.at(g.neck), z = g.z, t = g.tones.H, k = z.trunk === 'k' ? 2 : 3, h = z.trunk === 'k' ? 2 : 4, i, j, m = g.m; if (g.J.turn) return; if (g.side) { for (j = 0; j < h; j++) for (i = 0; i < 3; i++) P.set(a[0] + m * (3 - i) + Math.round((n[0] - a[0]) * j / 8), a[1] - j, t[m > 0 ? (i ? 2 : 3) : (i ? 2 : 1)]); return; } for (j = 0; j <= h; j++) for (i = -k; i <= k; i++) if (!g.back || Math.abs(i) < 2 || j < 1) P.set(a[0] + i, a[1] - j, t[i < -1 ? 1 : i > 1 ? 3 : 2]); for (j = h + 1; j < n[1] * -1 + a[1]; j++) P.set(a[0] - (g.back ? 1 : k - 1), a[1] - j, t[1]).set(a[0] + (g.back ? 1 : k - 1), a[1] - j, t[3]); if (!g.back) P.set(a[0] - k + 1, a[1] - h, 'x').set(a[0] + k - 1, a[1] - h, 'v'); }
  /* An apron over the skirt or the trousers; high: with a bib over the chest, for whoever works at a fire. */
  function apron(sign, part, high) {
    return function (P, g) {
      if (g.back || g.sits) { if (g.back && !g.sits) { var b = g.at(g.hip); P.set(b[0], b[1], g.tones[sign][1]).set(b[0] - 1, b[1] + 1, g.tones[sign][2]).set(b[0] + 1, b[1] + 1, g.tones[sign][3]).set(b[0] - 1, b[1] + 2, g.tones[sign][2]); } return; } var a = g.at(g.hip), z = g.z, h = Math.max(3, Math.round(10 * z.low * part)), q = g.J.hem || [0, 0, 0], t = {}, l, r, s, i, j, n = g.at(g.neck); t.M = g.tones[sign]; t.T = g.tones[sign];
      if (g.side) { l = 1.4 + q[1] * 0.6; r = 4.4 + q[1] * 0.9; if (g.m < 0) { s = l; l = -r; r = -s; } B.bell(P, a[0], a[1], t, { w: g.m > 0 ? -1 : 3, w2: g.m > 0 ? 3 : -1, l: l, r: r, h: h, sag: 1, folds: [] }); if (high) for (j = 0; j < z.neck - z.hip - 3; j++) for (i = 1; i < 4; i++) P.set(a[0] + g.m * i + Math.round((n[0] - a[0]) * j / 8), a[1] - j, t.M[i > 2 && g.m > 0 ? 3 : 2]); }
      else { B.bell(P, a[0], a[1], t, { w: z.waist - 0.4, l: -z.waist - 0.8 + q[2] * 0.3, r: z.waist + 0.8 + q[2] * 0.3, h: h, sag: 1, folds: [[0.6, 1]] }); if (high) for (j = 0; j < z.neck - z.hip - 3; j++) for (i = -2; i <= 2; i++) P.set(a[0] + i, a[1] - j, t.M[i < -1 ? 1 : i > 1 ? 3 : 2]); }
    };
  }
  /* A shawl around the shoulders, its ends crossed before the chest. */
  function shawl(sign) { return function (P, g) { var a = g.at(g.hip), n = g.at(g.neck), z = g.z, t = { M: g.tones[sign] }, w = z.wide + (g.side ? -0.2 : 1.2), h = Math.round((z.neck - z.hip) * 0.6), top = n[0] - a[0]; B.bell(P, a[0] + Math.round(top * 0.6), n[1] + 1, t, { w: g.side ? 2 : 3, l: -w, r: w, h: h, sag: 2, curve: 0.45, first: 1, folds: g.back ? [[0.5, 2]] : g.side ? [[0.5, 1]] : [[0.36, 1], [0.64, 1]] }); if (g.back) return; if (g.side) P.set(n[0] + g.m * 2, n[1] + h, t.M[2]).set(n[0] + g.m * 2, n[1] + h + 1, t.M[3]); else P.set(n[0], n[1] + 2, g.tones.S[2]).set(n[0], n[1] + h, t.M[3]).set(n[0] - 1, n[1] + h + 1, t.M[1]).set(n[0] + 1, n[1] + h + 1, t.M[3]); }; }

  /* ---- what hangs ---- */
  /* How far the hem reaches to the left and right on the screen: J.hem is [back, front, how it swings], late behind the legs. wide: how far it stands out when nobody moves. */
  function reach(g, wide, much) { var q = g.J.hem || [0, 0, 0], l, r, s; much = much === undefined ? 1 : much; if (g.side) wide *= 0.9; l = -wide + q[0] * much; r = wide + q[1] * much; if (g.side ? g.m < 0 : g.view === 1) { s = l; l = -r; r = -s; } return [l, r]; }
  function skirt(o) {
    return kind({ sign: o.sign || 'M', long: o.h > 6, hem: o.hem }, function (P, g) {
      var a = g.at(g.hip), z = g.z, q = g.J.hem || [0, 0, 0], open = (q[1] - q[0]) / 6, e, folds = o.folds, h = Math.max(2, Math.round(o.h * z.low)), wide = o.l * z.k * (h > 6 ? 1 : 0.96); e = reach(g, wide, Math.min(1, h / 8));
      folds = folds.map(function (x) { var u = x[0] + q[2] * 0.03; if (g.side && g.m < 0) u = 1 - u; return [u, x[1]]; }); if (g.side && open > 0.5 && h > 6) { folds = [[0.5 + (g.m < 0 ? -1 : 1) * q[2] * 0.05, o.deep || 3], [g.m < 0 ? 0.32 : 0.7, 1]]; }
      B.bell(P, a[0], a[1] + 1, g.tones, { sign: o.sign, trim: o.trim, w: z.waist, l: e[0], r: e[1], h: h, sag: Math.min(o.sag === undefined ? 3 : o.sag, h > 6 ? 3 : 1), hem: o.hem, first: o.first, folds: folds, ridges: [0.82], dots: g.wear.dots, mid: g.side ? g.m * 3 : 0 });
    });
  }
  function kind(o, fn) { fn.lap = o; return fn; }
  function coat(rows, wide) {
    return kind({ sign: 'M', fur: true }, function (P, g) { var a = g.at(g.hip), z = g.z, h = Math.max(3, Math.round(rows * z.low)), e = reach(g, wide * z.k, 0.7); B.bell(P, a[0], a[1] + 1, g.tones, { w: z.waist + 0.3, l: e[0], r: e[1], h: h - 1, sag: 1, folds: g.view === 1 ? [[0.5, 1]] : [[g.side ? (g.m < 0 ? 0.24 : 0.76) : 0.5, 2]] }); B.fringe(P, a[0], a[1] + h - 1, g.tones, { sign: 'F', w: -e[0], w2: e[1], l: e[0], r: e[1], h: 2, size: 2, jag: 1, seed: 5 }); });
  }
  function leafy(rows, wide, ramp, size, jag) {
    return kind({ sign: 'R', strips: true, ramp: ramp }, function (P, g) { var a = g.at(g.hip), z = g.z, h = Math.max(3, Math.round(rows * z.low)), e = reach(g, wide * z.k, 0.75); g.tones.R = ramp; B.fringe(P, a[0], a[1] + 1, g.tones, { sign: 'R', w: z.waist + 0.3, l: e[0], r: e[1], h: h, size: size, jag: jag, seed: 3 }); });
  }
  /* What hangs from the belt when the legs are folded, stretched out or kneeling: a long skirt lies over them down to the ground, a short one over the thighs. */
  var TOP = new Float32Array(120), LOW = new Float32Array(120);
  B.lap = function (P, g) {
    var o = g.wear.below && g.wear.below.lap, z = g.z, long, t, trim = g.tones.T, x0 = 999, x1 = -1, i, j, k, c, u, h, d, s, edge, n, ground = g.Y - 1 + (g.side || g.back ? 0 : 1), knees = [], bare = !!g.J.bare; if (!o) return; if (o.ramp) g.tones.R = o.ramp; t = g.tones[o.sign]; long = o.long && !bare;
    for (i = 0; i < 120; i++) { TOP[i] = 999; LOW[i] = -1; }
    function flesh(a, b, r0, r1, part) { var p = g.at(a), q = g.at(b), n = Math.max(4, Math.abs(q[0] - p[0]) * 2, Math.abs(q[1] - p[1]) * 2), k, x, y, r, i, w; for (k = 0; k <= n * part; k++) { x = p[0] + (q[0] - p[0]) * k / n; y = p[1] + (q[1] - p[1]) * k / n; r = r0 + (r1 - r0) * k / n; for (i = Math.ceil(x - r); i <= x + r; i++) { if (i < 1 || i > 118) continue; w = Math.sqrt(Math.max(0, r * r - (i - x) * (i - x))); if (y - w < TOP[i]) TOP[i] = y - w; if (y + w > LOW[i]) LOW[i] = y + w; if (i < x0) x0 = i; if (i > x1) x1 = i; } } }
    [g.lF, g.lN].forEach(function (l) { var h = [g.hip[0], g.hip[1], g.hip[2]]; flesh(h, l.knee, z.waist + 0.2, z.calf * 0.5 + 0.9, long ? 1 : 0.6); if (long) flesh(l.knee, [l.ankle[0], l.ankle[1], l.ankle[2] + 0.6], z.calf * 0.5 + 0.9, z.calf * 0.5 + 0.7, 0.9); knees.push(g.at(l.knee)); });
    n = x1 - x0 + 1;
    for (i = x0; i <= x1; i++) {
      edge = Math.min(i - x0, x1 - i); j = Math.round(TOP[i]) + (edge ? 0 : 1); k = long ? ground - (edge ? 0 : 1) : Math.min(ground, Math.round(LOW[i])); h = k - j + 1; u = (i - x0 + 0.5) / n; s = (i < x1 ? TOP[i + 1] : TOP[i]) - (i > x0 ? TOP[i - 1] : TOP[i]); if (s > 8 || s < -8) s = 0;
      for (d = 0; d < h; d++) {
        c = 2; if (d === 0) c = s > 1.4 ? 2 : 1; else if (d === 1 && s < 0.4 && u < 0.72) c = 1; else if (d > 2 && d > h * 0.62) c = 3; if (u > 0.86) c++; if (!edge && c < 3) c++;
        if (o.strips) c = ((i * 2 + d) % 5 < 2 ? 1 : (i + (d >> 1)) % 3 === 0 ? 3 : 2) + (d > h * 0.6 ? 1 : 0);
        else if (long && d && d < h - 2) for (s = 0; s < 2; s++) { k = (g.side ? (g.m > 0 ? x0 : x1) + (g.m * n * (s ? 0.62 : 0.36)) : (x0 + x1) / 2 + (s ? 1 : -1) * n * (0.3 - 0.2 * d / h)) + (g.side ? g.m * d * 0.3 : 0); if (Math.abs(i - k) < 0.55) c = Math.max(c + 1, 3); else if (Math.abs(i - k - 1) < 0.55 && c === 2 && u < 0.8) c = 1; }
        if (o.hem && long && d === h - 1) P.set(i, j + d, trim[u < 0.45 ? 1 : u < 0.86 ? 2 : 3]); else if (o.fur && d === h - 1) P.set(i, j + d, g.tones.F[1 + i % 3]); else P.set(i, j + d, t[Math.min(4, c)]);
      }
    }
  };
  /* Strips side by side, each with a tip of its own: leaves, reeds, fur. size: how wide one is, jag: how uneven their ends are. */
  B.fringe = function (P, x, y, tones, o) {
    var h = o.h, T = tones[o.sign || 'M'], n = Math.max(2, Math.round((o.r - o.l) / o.size)), w1 = o.w2 === undefined ? o.w : o.w2, i, j, t, a, b, u, k, v, end, c, top = o.top || 0;
    for (j = 0; j < h; j++) {
      t = h < 2 ? 1 : j / (h - 1); a = top - o.w + (o.l + o.w - top) * Math.pow(t, 0.85); b = top + w1 + (o.r - w1 - top) * Math.pow(t, 0.85);
      for (i = Math.round(a); i <= Math.round(b); i++) {
        u = (i - Math.round(a) + 0.5) / (Math.round(b) - Math.round(a) + 1); k = Math.min(n - 1, Math.floor(u * n)); v = u * n - k; end = h - Math.round(G.hash(k, 3, o.seed || 1) * o.jag); if (j >= end || (j === end - 1 && o.size > 2 && (v < 0.3 || v > 0.72))) continue;
        c = (v < 0.4 ? 1 : v > 0.72 ? 3 : 2) + (k % 2 ? 1 : 0) + (u > 0.8 ? 1 : 0) - (u < 0.25 && k % 2 ? 1 : 0); if (o.bind && o.bind.indexOf(j) >= 0) { P.set(x + i, y + j, tones.L[u < 0.4 ? 1 : u < 0.8 ? 2 : 3]); continue; } P.set(x + i, y + j, T[Math.min(4, c)]);
      }
    }
  };
  /* A cape of reeds from the neck over the shoulders and the upper arms. */
  function cape(P, g) { var a = g.at(g.hip), n = g.at(g.neck), z = g.z, w = z.wide * 1.2 + 1.4, h = Math.round((z.neck - z.hip) * 1.05), top = n[0] - a[0]; B.fringe(P, a[0], n[1], g.tones, { sign: 'R', w: 1.8, l: (g.side ? -w * 0.86 : -w) + top * 0.4, r: (g.side ? w * 0.78 : w) + top * 0.4, h: h, size: 2, jag: 2, seed: 8, top: top, bind: [2, Math.round(h * 0.62)] }); }
  /* The cloak: a long cloth from the shoulders to the calves, behind the body, and a second one that lies around the shoulders and the upper arms, with the hood on it. Seen from the front one looks into the long one. */
  function cloakBehind(P, g) {
    if (g.view) return; var a = g.at(g.hip), n = g.at(g.neck), z = g.z, q = g.J.hem || [0, 0, 0], h = Math.round((z.neck - 1) * (z.trunk === 'k' ? 0.78 : 0.84) * (g.wear.length || 1)), w = z.wide * 1.1 + 2.2; B.bell(P, a[0], n[1] + 1, { M: B.deeper(B.deeper(g.tones.K, 1), 1) }, { w: z.wide, l: -w + q[0] * 0.6, r: w + q[1] * 0.6, h: h, sag: 2, folds: [[0.12, 1], [0.88, 1]], curve: 0.6 });
  }
  function cloak(P, g) {
    var a = g.at(g.hip), n = g.at(g.neck), z = g.z, q = g.J.hem || [0, 0, 0], h = Math.round((z.neck - 1) * (z.trunk === 'k' ? 0.78 : 0.84)), w = z.wide * 1.1 + 2, top = n[0] - a[0], K = { M: g.tones.K, T: GOLD }, m = g.m, l, r, i, y = n[1], k = z.trunk === 'k' ? 1 : 0; h = Math.round(h * (g.wear.length || 1)); if (g.sits) h = Math.min(h, g.Y - y - 2); var hem = g.wear.trim ? 1 : 0;
    if (g.side) { l = -5.4 * (k ? 0.7 : 1) + q[0] * 1.2 - 0.6; r = 0.6; if (m < 0) { i = l; l = -r; r = -i; } B.bell(P, a[0], y + 1, K, { w: m > 0 ? 3 - top : 1 + top, w2: m > 0 ? 1 + top : 3 - top, l: l, r: r, h: h, sag: 1, hem: hem, folds: [[m > 0 ? 0.66 : 0.34, 2], [m > 0 ? 0.34 : 0.7, 1]], first: 6 }); }
    else if (g.view === 1) B.bell(P, a[0], y + 1, K, { w: z.wide + 0.4, l: -w - q[1] * 0.6, r: w - q[0] * 0.6, h: h, sag: 2, hem: hem, folds: [[0.3, 1], [0.52 + q[2] * 0.04, 2], [0.76, 1]], ridges: [0.42, 0.86], first: 6, curve: 0.7 });
    h = Math.round((z.neck - z.hip) * 0.86); w = z.wide + (g.side ? 0.4 : 2); B.bell(P, a[0] + Math.round(top * 0.5), y, K, { w: g.side ? 2.4 : 3, l: -w + (g.side && m > 0 ? -0.6 : 0), r: w + (g.side && m < 0 ? 0.6 : 0), h: h, sag: 2, hem: hem, folds: g.side ? [[m > 0 ? 0.62 : 0.4, 1]] : [[0.3, 1], [0.7, 1]], first: 3, curve: 0.42 });
    /* the hood, and the pin that holds it */
    if (g.view === 1) { l = k ? 2 : 3; for (i = -l; i <= l; i++) P.set(n[0] + i, y, g.tones.K[1]).set(n[0] + i, y + 1, g.tones.K[Math.abs(i) < l - 1 ? 3 : 2]).set(n[0] + i, y + 2, g.tones.K[Math.abs(i) < l - 1 ? 4 : 2]); for (i = 1 - l; i < l; i++) P.set(n[0] + i, y + 3, g.tones.K[2]); for (i = 2 - l; i < l - 1; i++) P.set(n[0] + i, y + 4, g.tones.K[3]); }
    else if (g.side) { P.stamp(n[0] - (m > 0 ? 4 : 0), y - 1, m > 0 ? [g.tones.K[1] + g.tones.K[1] + '...', g.tones.K[1] + g.tones.K[2] + g.tones.K[2] + '..', g.tones.K[2] + g.tones.K[3] + g.tones.K[3] + '..'] : ['...' + g.tones.K[1] + g.tones.K[2], '..' + g.tones.K[1] + g.tones.K[2] + g.tones.K[3], '..' + g.tones.K[2] + g.tones.K[3] + g.tones.K[3]]); P.set(n[0] + m * 2, y + 1, 'x').set(n[0] + m * 2, y + 2, 'v'); }
    else { for (i = -3; i <= 3; i++) if (Math.abs(i) > 1) P.set(n[0] + i, y - (Math.abs(i) > 2 ? 1 : 0), g.tones.K[i < 0 ? 1 : 2]); P.set(n[0], y + 1, 'x').set(n[0], y + 2, 'v'); for (i = y + 3; i < y + h; i++) P.set(n[0], i, g.tones.K[4]); }
  }
})();
