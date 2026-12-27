/* Garden of Two — forms and materials: what people build their own ideas from.
   A form (hat) and a material (reed) make a thing nobody wrote down beforehand (Reed hat), with its own recipe and picture. */
G.FORMS = {};
G.MATS = {                                           // adjective, then light, middle and dark
  reed: ['Reed', 'E', 'e', 'd'], leaf: ['Leaf', 'j', 'i', 'h'], fiber: ['Grass', 'j', 'e', 'd'], stick: ['Wooden', 'e', 'd', 'c'], plank: ['Wooden', 'E', 'e', 'd'],
  bark: ['Bark', 'd', 'c', 'b'], hide: ['Hide', 'e', 'd', 'b'], leather: ['Leather', 'd', 'c', 'b'], bone: ['Bone', 'w', '1', 'e'], shell: ['Shell', 'w', 'S', 's'],
  feather: ['Feather', 'w', '1', '2'], stone: ['Stone', '1', '2', '3'], clay: ['Clay', 's', 'r', 't'], wool: ['Wool', 'w', 'E', 'e'], cloth: ['Cloth', 'w', 'B', 'A'],
  wax: ['Wax', 'X', 'x', 'v'], paper: ['Paper', 'w', 'X', 'E'], copper: ['Copper', 'S', 's', 't'], bronze: ['Bronze', 'x', 'v', 'c'], iron: ['Iron', '2', '3', '4'],
  glass: ['Glass', 'w', 'O', 'o'], steel: ['Steel', 'w', '2', '3'], plastic: ['Plastic', 'x', 'r', 'q'], rubber: ['Rubber', '4', '5', 'K']
};
/* The picture of a form in one material. */
G.formArt = function (form, mat) {
  var m = G.MATS[mat];
  return form.art.map(function (row) { return row.replace(/9/g, m[1]).replace(/8/g, m[2]).replace(/7/g, m[3]); });
};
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
