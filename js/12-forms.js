/* Garden of Two — forms and materials: what people build their own ideas from.
   A form (hat) and a material (reed) make a thing nobody wrote down beforehand (Reed hat), with its own recipe and picture. */
G.FORMS = {};
G.MATS = {                                           // adjective, then light, middle and dark, a glint, and the darkest tone
  reed: ['Reed', 'E', 'e', 'd', 'X', 'c'], leaf: ['Leaf', 'j', 'i', 'h', 'X', 'g'], fiber: ['Grass', 'j', 'e', 'd', 'X', 'c'], stick: ['Wooden', 'e', 'd', 'c', 'E', 'b'], plank: ['Wooden', 'E', 'e', 'd', 'X', 'c'],
  bark: ['Bark', 'd', 'c', 'b', 'e', 'a'], hide: ['Hide', 'e', 'd', 'b', 'E', 'a'], leather: ['Leather', 't', 'W', 'V', 'J', 'p'], bone: ['Bone', 'w', 'U', 'Y', 'w', 'd'], shell: ['Shell', 'w', 'S', 's', 'w', 't'],
  feather: ['Feather', 'w', '1', '2', 'w', '3'], stone: ['Stone', '1', '2', '3', 'w', '4'], clay: ['Clay', 'J', 't', 'W', 'e', 'V'], wool: ['Wool', 'w', 'E', 'e', 'w', 'd'], cloth: ['Cloth', 'w', 'B', 'A', 'w', 'z'],
  wax: ['Wax', 'X', 'x', 'v', 'w', 'u'], paper: ['Paper', 'w', 'X', 'E', 'w', 'e'], copper: ['Copper', 'S', 's', 't', 'X', 'W'], bronze: ['Bronze', 'x', 'v', 'u', 'X', 't'], iron: ['Iron', '2', '3', '4', '1', '5'],
  glass: ['Glass', 'w', 'O', 'o', 'w', 'n'], steel: ['Steel', 'w', '2', '3', 'w', '5'], plastic: ['Plastic', 's', 'r', 'q', 'S', 'p'], rubber: ['Rubber', '4', '5', 'K', '3', 'k']
};
/* The picture of a form in one material. In the pictures 6 is a glint, 9 light, 8 middle, 7 dark and 0 the darkest tone of the material, and every other letter is itself.
   What is woven, grown or broken also looks like it: inside of a surface the middle tone gets a weave, a grain or specks, one tone lighter (1) or darker (-1) for the dot in column x and row y. */
G.formArt = (function () {
  var hash = G.hash, weave = function (x, y) { return (x + (y & 1) * 2) % 4 === 0 ? -1 : 0; }, grain = function (x, y) { return y & 1 && hash(x >> 2, y, 7) < 0.45 ? -1 : 0; }, specks = function (less, more, seed) { return function (x, y) { var h = hash(x, y, seed); return h < less ? -1 : h > 1 - more ? 1 : 0; }; };
  var LOOK = {
    reed: weave, fiber: function (x, y) { return (x + y) % 4 === 0 ? 1 : 0; }, stick: grain, plank: grain, bark: function (x, y) { return hash(x, y >> 1, 5) < 0.3 ? -1 : 0; }, hide: specks(0.08, 0.12, 3), wool: function (x, y) { return (x + (y & 1)) % 2 && y % 2 ? 1 : 0; },
    feather: function (x, y) { return (x + y) % 4 === 0 ? -1 : 0; }, leaf: function (x, y) { return (x - y + 20) % 5 === 0 ? 1 : 0; }, stone: specks(0.12, 0.08, 4), clay: specks(0, 0.07, 6)
  };
  return function (form, mat) {
    var m = G.MATS[mat], look = LOOK[mat], tone = { 6: m[4] || m[1], 9: m[1], 8: m[2], 7: m[3], 0: m[5] || m[3] }, art = form.art;
    function inside(x, y) { return art[y - 1] && art[y + 1] && tone[art[y - 1][x]] && tone[art[y + 1][x]] && tone[art[y][x - 1]] && tone[art[y][x + 1]]; }
    return art.map(function (row, y) { return row.replace(/[67890]/g, function (c, x) { var k = c === '8' && look && inside(x, y) ? look(x, y) : 0; return tone[k ? (k < 0 ? 7 : 9) : c]; }); });
  };
})();
/* The full invention for a form in a material, in the same shape as every other invention. */
G.formItem = function (key, mat) {
  var f = G.FORMS[key], m = G.MATS[mat], uses = {}, k, it, era;
  for (k in f.uses) uses[k === '*' ? mat : k] = (uses[k === '*' ? mat : k] || 0) + f.uses[k];
  it = {
    id: 'o_' + mat + '_' + key, name: m[0] + ' ' + f.name, kind: f.kind, want: f.want, form: key, mat: mat, from: 'them',
    uses: uses, with: ((f.withFor && f.withFor[mat]) || f.with || []).slice(), at: (f.atFor && f.atFor[mat]) || f.at || null, needs: (f.needs || []).slice(), makes: 1,
    fx: Object.assign({}, f.fx), spark: '', does: f.does, how: f.how, when: '', art: G.formArt(f, mat), paint: m[2] + m[3]
  };
  if (f.slot) it.slot = f.slot;
  if (f.warm) it.warm = f.warm;
  if (f.kind === 'place') { it.w = 1; it.h = 1; it.look = f.look || 'monument'; }       // stands in the world as its own picture, one tile wide
  era = 1;
  Object.keys(uses).concat(it.with, it.at ? [it.at] : [], it.needs).forEach(function (id) { if (G.INV[id]) era = Math.max(era, G.INV[id].era); });
  it.era = era;
  return it;
};
