/* Garden of Two — which places in js/76-life-sounds*.js have real recordings. They lie next to the page in sounds/, one pack for each row of the table (tools/pack-sounds.js), and not in the repository: they come from a collection that may be used in a
   finished game, but not handed on as sounds. Without them, in every test and in the offline copy, one hears the calculated sound, and the menu can choose that as well.
   tools/recordings.py cuts them from the tapes and writes the table below: name:one letter for each take, m for mp3, w for wav; name/w and name/m are for the voice of a woman and of a man. */
(function () {
  'use strict';
  if (!G.sound || !G._.SOUNDS) return;
  var TABLE = [
    'step_grass:wwww step_earth:wwww step_paved:wwww step_snow:wwww step_wood:wwww step_water:wwww climb:wwww cart:mmm horse_walk:mmm bicycle:m chop:www treefall:mm saw:wwww',
    'split:wmmm pry:mm dig:www hoe:www watering:www knap:www pick:www scrape:wwww knead:wwwww wheel:www weave:ww stitch:www hammer:www chisel:www anvil:wwww bellows:mm',
    'grind:wwww fry:mmmm shear:ww cast:m bite:mm net:mm splash:mmm bowdraw:ww arrow:ww write:wwww print:mmm type:wwww telephone:mm camera:ww twist:wwww radio:mmm laugh/w:mmm',
    'laugh/m:mmm kids:mm cry/w:mm sigh/w:wm sigh/m:m yawn/m:mm snore:mmm cough/m:m cough/w:m babycry:mm babylaugh:mm whistle:m kiss:w shout/w:m shout/m:mmm eat:wwww sip:wm',
    'drink:ww door:wmwwm lid:ww setdown_soft:www setdown_stone:www coins:wwwm shake:ww cloth:mmw cowhorn:mm trumpets:mm siren:m answer:m friends:m march:m alarmbell:m',
    'lowdrum:mmmm peace:mm cheer:mmm free:m clash:mwmm whack:ww thud:wwww shot:mmm boom:mm horses_off:m horses_in:m coinfall:mm envoy:m treaty:m tear:wmm law:mm fanfare:m',
    'gong:m topple:m murmur:mm verdict:m town:m shipbell:m shiphorn:mm find:mm gush:m cavein:mm breakthrough:m oil:mm stones_fall:m hum:mm swarm:mm station_whistle:m',
    'beast_goat:ww beast_sheep:mm beast_pig:wm beast_boar:w beast_wolf:mm beast_horse:mmm beast_snort:www beast_cow:mmm beast_dog:mmm beast_rooster:mm thunder:m thunder_near:mm',
    'clock_strike:m clock:m knock_glass:ww pour:mm winch:mm steam:m steam_whistle:m motor:mm generator:m bulb:ww beep:ww television:m fridge:m siren_test:m quake:m volcano:m',
    'blast:mmm twister:m blizzard:mm flood:m bigfire:m rocks:mm battle:mmm applause:mm fire:w river:w sea:w trees:w rain:w crickets:w frogs:w waterwheel:w mill:w forge:w',
    'market:w factory:w street:w'
  ], R = G._.RECORDED = {}, S = G._.SOUNDS, NEWS = G._.EVENT_SOUNDS || {};
  /* Disasters and battles only had simple voices of their own: js/74-disaster-view.js. These have no calculated twin. */
  function only(id, group, len, o) { S[id] = Object.assign({ group: group, len: len, foreign: true, make: function (s) { s.add(0, 0.01, function () {}); } }, o); }
  only('quake', 'big', 4, { say: 'the ground itself', gap: 2700, max: 2, db: 2 }); only('volcano', 'big', 4, { say: 'a mountain that throws fire', gap: 3000, max: 2, db: 2 }); only('blast', 'big', 2.6, { say: 'an explosion', gap: 900, max: 2, db: 2 });
  only('twister', 'big', 4, { say: 'a wind that turns', gap: 2900, max: 2 }); only('blizzard', 'big', 4, { say: 'snow and wind against everything', gap: 3000, max: 2, db: -2 }); only('flood', 'big', 4, { say: 'more water than there is room for', gap: 2900, max: 2, db: -1 });
  only('bigfire', 'big', 3.9, { say: 'a house on fire', gap: 2900, max: 2, db: -3 }); only('rocks', 'big', 2.5, { say: 'a slope comes down', gap: 900, max: 2, db: -1 }); only('battle', 'big', 2.4, { say: 'many people who run and shout', gap: 1500, max: 2 }); only('applause', 'big', 2.7, { say: 'many hands', gap: 1500, max: 1, db: -4 });
  TABLE.forEach(function (row, n) { row.split(' ').forEach(function (q) {
    var a = q.split(':'), k = a[0].split('/'), l = a[1].split('').map(function (c, i) { return 'sounds/pack_' + (n + 1) + '.bin#' + a[0].replace('/', '-') + '_' + (i + 1); }); if (!S[k[0]]) return;
    if (k[1]) (R[k[0]] = R[k[0]] || {})[k[1]] = l; else R[k[0]] = l; S[k[0]].clean = true;          // as they were recorded
  }); });
  /* The voices of disasters: the recording if it lies ready, and until then the old one. */
  function going(k) { return !!(G.S && G.S.woe || []).filter(function (w) { return w.k === k && w.st === 'on' && (w.town === null || w.town === G.focus); }).length; }
  var WOE = {
    rumble: function () { return going('eruption') ? 'volcano' : 'quake'; }, gale: function () { return going('twister') ? 'twister' : 'blizzard'; }, slosh: function () { return 'flood'; }, surf: function () { return 'flood'; }, crackle: function () { return 'bigfire'; },
    tumble: function () { return 'rocks'; }, crash: function () { return 'rocks'; }, blast: function () { return 'blast'; }, thunder: function () { return 'thunder_near'; }, alarm: function () { return 'alarmbell'; }
  };
  ['play', 'near'].forEach(function (how) {
    var old = G.sound[how]; if (!old) return;
    G.sound[how] = function (name) { var id = WOE[name] && WOE[name](); if (id && G.sound.ready(id)) { G.sound.start(id, { news: true, g: how === 'near' ? 0.7 : 1 }); return; } return old.apply(this, arguments); };
  });
  /* A band that has come to fight shouts, and a new leader who was voted for gets a hand. */
  function also(k, f) { var old = NEWS[k]; NEWS[k] = function (e) { if (old) old(e); f(e); }; }
  also('war:fight', function (e) { if (e.trip && e.trip.to === G.focus && G.sound.ready('battle')) G.sound.tell('battle', { g: 0.9 }); });
  ['field:blows', 'field:round'].forEach(function (k) { var old = NEWS[k]; NEWS[k] = function (e) { var b = e.battle, near = b && G.view && G.view.where && !(G.far && G.far.on) && G.P.dist(G.view.where().x, G.view.where().y, b.x, b.y) < 30; if (near && G.sound.ready('battle')) G.sound.tell('battle', { g: 0.9 }); else if (old) old(e); }; });          // out on the road, if one stands beside it
  var rule = NEWS.rule; NEWS.rule = function (e) { if (e.how === 'vote' && e.town && (e.town.id || e.town) === G.focus && Math.random() < 0.5 && G.sound.ready('applause')) G.sound.tell('applause'); else if (rule) rule(e); };
  /* So that nobody has to wait for the first horn: what is loud and rare is sent for early. */
  G.sound.early = ['cowhorn', 'trumpets', 'horses_off', 'horses_in', 'alarmbell', 'peace', 'battle', 'quake'];
})();
