/* Garden of Two — what can be seen of somebody, before anybody draws it: the tones of skin, hair and cloth, who wears what, and the shelf on which finished pictures wait.
   js/62-heads.js draws the heads and the portraits, js/62-people-art.js the rest of the body and everything it does. The agreement between them is in design/ART.md, "People". */
(function () {
  'use strict';
  /* Tones the paint box does not have. Every skin has a lit side, a plain tone and one in the shade, and its own line. */
  var MORE = {
    à: '#fff0e2', á: '#ffd8bf', â: '#e3a287', è: '#ffe2c0', é: '#f4bc8e', ê: '#d18c60', ì: '#f3c793', í: '#d99c69', î: '#ab6e49',
    ò: '#d39a67', ó: '#b07449', ô: '#7e4c35', ù: '#ad7350', ú: '#8a573d', û: '#5d372c', À: '#875643', Á: '#683f34', Â: '#432624',
    ä: '#a9441f', ö: '#cf6424', ü: '#f5964a', Ä: '#c58f3c', Ö: '#efc15c'
  };
  Object.assign(G.PAL, MORE); G._.rgb = {};
  G._.SKINS = ['àáâ', 'èéê', 'ìíî', 'òóô', 'ùúû', 'ÀÁÂ'];                                        // light, plain, shade
  G._.HAIRS = ['5Kk', 'cba', 'dcb', 'tWV', 'üöä', 'xÖÄ', '234', 'w13'];                         // light, plain, shade: black, dark brown, brown, chestnut, ginger, blond, gray, white
  G._.DYES = ['Ssrqp', 'Oonml', 'Xxvut', 'wBAzy', 'wBCqp', 'OHFDf', 'xvutV', 'wOHFD'];           // light to deep, five tones
  G._.EYES = ['a', 'b', 'g', 'l'];
  var B = G._.brush, L = B.LINE, S = B.SHADE, U = B.LIT;
  G._.SKINS.forEach(function (s, i) { L[s[0]] = '.' + s[2]; L[s[1]] = [s[2] + '0', s[2] + '0', s[2] + '0', s[2] + 'a', '0a', 'ak'][i]; L[s[2]] = ['90', '90', '0a', '0a', 'ak', 'kk'][i]; S[s[0]] = s[1]; S[s[1]] = s[2]; S[s[2]] = ['9', '9', '0', '0', 'a', 'a'][i]; U[s[2]] = s[1]; U[s[1]] = s[0]; });
  L['ä'] = 'pk'; L['ö'] = 'Vp'; L['ü'] = '.V'; L['Ä'] = 'Vb'; L['Ö'] = '.b'; S['ö'] = 'ä'; S['ü'] = 'ö'; S['Ö'] = 'Ä'; S['Ä'] = 'c'; S['ä'] = 'V'; U['ä'] = 'ö'; U['ö'] = 'ü'; U['Ä'] = 'Ö'; U['Ö'] = 'x';

  /* ---- who wears what ---- */
  var OWN = { leaf: 1, reed_cape: 1, hide_coat: 1, woven_clothes: 1, dyed_clothes: 1, wool_cloak: 1, modern_clothes: 1 };                                          // garments with a cut of their own; everything else is a tunic in its two colors
  /* A few things to wear for sheets without a world to take them from. */
  var SAMPLES = { 'straw hat': { form: 'hat', paint: 'ed' }, 'leather hat': { form: 'hat', paint: 'cb' }, 'wool cap': { form: 'cap', paint: 'zy' }, 'hide cap': { form: 'cap', paint: 'db' }, 'tunic one': { paint: 'rv' }, 'tunic two': { paint: 'oh' }, 'tunic three': { paint: 'Az' }, 'tunic four': { paint: 'dq' } };
  var HELMET = { form: 'helmet', paint: 'vc' };
  function itemOf(id) { return SAMPLES[id] || (G.item && G.item(id)) || null; }
  function good(paint, plain) { return typeof paint === 'string' && G.PAL[paint[0]] && G.PAL[paint[1]] ? paint : plain; }
  function num(x, n) { x = Math.floor(+x) || 0; return x < 0 ? 0 : x >= n ? n - 1 : x; }
  function glassy(p) { return !!(p.gear && p.gear.face && G.useOfGear && G.useOfGear(p.gear.face) === 'read'); }                                                   // spectacles: js/43-gear.js
  function scarfOf(p) { var it = p.gear && p.gear.wrap && G.item(p.gear.wrap); return it && it.form === 'scarf' ? { wool: 'pq', cloth: 'Az', hide: 'ed' }[it.mat] || 'vx' : ''; }
  /* Everything one sees of a person. Whoever draws people draws from this and from nothing else. */
  G._.seen = function (p, stage) {
    var l = p.look || {}, wear = (p.wear && p.wear.id) || 'leaf', it = OWN[wear] ? null : itemOf(wear), hat = p.armed && p.armed.h ? HELMET : p.head ? itemOf(p.head) : null, i, sum = 0, v;
    v = {
      stage: stage || (G.stage ? G.stage(p) : 'adult'), sex: p.sex === 'f' ? 'f' : 'm', skin: num(l.skin, 6), hair: num(l.hair, 8), style: num(l.style, 6), eyes: num(l.eyes, 4), dye: num(l.dye, 8),
      wear: wear, paint: null, pattern: 0, hat: null, hatPaint: null, feet: p.feet || null, glasses: glassy(p), scarf: scarfOf(p), umbrella: !!p.umbrella && !p.carry, preg: !!p.preg
    };
    if (!/^(baby|child|teen|adult|elder)$/.test(v.stage)) v.stage = 'adult'; if (v.stage === 'elder' && v.hair < 6) v.hair = v.hair < 3 ? 6 : 7;
    v.beard = v.sex === 'm' && !!l.beard && (v.stage === 'adult' || v.stage === 'elder');
    if (!OWN[wear]) { for (i = 0; i < wear.length; i++) sum += wear.charCodeAt(i) * (i + 1); v.paint = good(it && it.paint, 'cd'); v.pattern = sum % 4; }
    if (hat && v.stage !== 'baby') { v.hat = hat.form === 'cap' || hat.form === 'helmet' ? hat.form : 'hat'; v.hatPaint = good(hat.paint, 'ed'); }
    return v;
  };
  /* What they are like, as far as a face shows it: the strongest of their traits. */
  G._.moodOf = function (p) { var t = p.trait || {}, best = 'kind', k; ['curious', 'hardy', 'kind', 'playful', 'careful'].forEach(function (x) { if (t[x] > (t[best] || 0)) best = x; }); return best; };

  /* ---- the shelf ----
     A canvas is remembered by what can be seen in it, as one number, so that two people who look the same share it and a new coat needs no clearing up.
     Two layers: when the young one is full it becomes the old one, and whatever is still in use moves up again. */
  var LIMIT = 3000, fresh = new Map(), stale = new Map(), books = { garments: { n: 0 }, hats: { n: 0 }, things: { n: 0 } }, STAGE = { baby: 0, child: 1, teen: 2, adult: 3, elder: 4 };
  /* A small number for every garment, hat and thing met so far. */
  function numberOf(book, id, paint) { var b = books[book], e = b['.' + id]; if (!e || e.paint !== paint) e = b['.' + id] = { paint: paint, n: ++b.n }; return e.n % 1024; }
  G._.thingNumber = function (id) { return id ? numberOf('things', id, '') : 0; };
  G._.lookNumber = function (p, stage) {
    var v = G._.seen(p, stage), n = STAGE[v.stage]; n = ((n * 2 + (v.sex === 'f' ? 1 : 0)) * 6 + v.skin) * 8 + v.hair; n = (((n * 6 + v.style) * 4 + v.eyes) * 2 + (v.beard ? 1 : 0)) * 8 + v.dye;
    n = (n * 4 + (v.feet === 'ice_skates' ? 3 : v.feet === 'shoes' ? 2 : v.feet ? 1 : 0)) * 256 + numberOf('garments', v.wear, v.paint || '') % 256; n = n * 128 + (v.hat ? numberOf('hats', v.hat, v.hatPaint) % 128 : 0);
    return n * 16 + (v.glasses ? 1 : 0) + 2 * Math.max(0, ['', 'pq', 'Az', 'vx'].indexOf(v.scarf === 'ed' ? 'vx' : v.scarf)) + (v.umbrella ? 8 : 0);
  };
  G._.remembered = function (key, make) { var c = fresh.get(key); if (c) return c; c = stale.get(key) || make(); if (fresh.size >= LIMIT) { stale = fresh; fresh = new Map(); } fresh.set(key, c); return c; };
  if (G.on) G.on('loaded', function () { fresh.clear(); stale.clear(); });
})();
