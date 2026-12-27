/* Only for tests while js/20-world.js still keeps whole-map arrays: the land functions of design/PLANET.md on top of them. */
(function () {
  if (G.tileAt) return;
  var at = function (x, y) { var m = G.S.map; return y < 0 || y >= m.h ? -1 : y * m.w + ((x % m.w) + m.w) % m.w; };
  G.tileAt = function (x, y) { var i = at(x, y); return i < 0 ? 10 : G.S.map.t[i]; };
  G.seenAt = function (x, y) { var i = at(x, y); return i >= 0 && !!G.S.map.seen[i]; };
  G.wearAt = function (x, y) { var i = at(x, y); return i < 0 ? 0 : G.S.map.wear[i]; };
  G.landAt = G.tileAt;
  var idx = null, n = -1; G.on('loaded', function () { idx = null; });
  G.nodeById = function (id) { var S = G.S; if (!idx || n !== S.nodes.length) { idx = new Map(S.nodes.map(function (q) { return [q.id, q]; })); n = S.nodes.length; } return idx.get(id) || null; };
  G.nodeAt = function (x, y) { return G.S.nodes.find(function (q) { return q.x === x && q.y === y; }) || null; };
  G.addNode = function (k, x, y, extra) { var g = G.NODE[k].gives, have = {}, id; for (id in g) have[id] = 0; var q = Object.assign({ id: G.id(), k: k, x: x, y: y, v: G.rnd(), have: have, cut: 0 }, extra); G.S.nodes.push(q); G.refreshGrid(); return q; };
  G.packLand = function () { var m = G.S.map; return { t: Array.from(m.t), seen: Array.from(m.seen), wear: Array.from(m.wear), nodes: G.S.nodes }; };
  G.unpackLand = function (o) { var m = G.S.map; m.t = Uint8Array.from(o.t); m.seen = Uint8Array.from(o.seen); m.wear = Uint8Array.from(o.wear); G.S.nodes = o.nodes; };
})();
