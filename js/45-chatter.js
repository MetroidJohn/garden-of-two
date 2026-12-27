/* Garden of Two — chatter: what people say to themselves and in passing. Only for whoever is watching: it reads the world and never changes it. Plan: design/CHATTER.md. The lines are in js/46-chatter-*.js. */
(function () {
  'use strict';
  G.CHATTER = {};
  G.chat = function (id, l) { var c = G.CHATTER[id] = G.CHATTER[id] || { early: [], old: [], late: [] }, k; for (k in c) if (l[k]) c[k] = c[k].concat(l[k]); };
})();
