/* Garden of Two — a helper: another core of this computer that lives some of the towns. js/97-crew.js starts it and talks to it, js/50-together.js has everything it does, design/CORES.md says why.
   It loads the same logic as the page and nothing that draws or listens. {do: 'logic', files} comes first, then the world, and then one span after the other. */
(function (self) {
  'use strict';
  var hear = null;
  function say(m) { self.postMessage(m); }
  self.onmessage = function (e) {
    var m = e.data; try {
      if (m.do === 'logic') { self.importScripts.apply(self, m.files); self.G.strict = false; hear = self.G.helper(say, function () { return performance.now(); }); } else if (hear) hear(m);
    } catch (err) { hear = null; say({ is: 'broken', why: String(err && err.message || err) + ' ' + String(err && err.stack || '').split('\n').slice(1, 4).join(' ').replace(/\s+/g, ' ').slice(0, 300) }); }
  };
})(self);
