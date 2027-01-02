/* Garden of Two — the people: bodies, characters, love, families, and what each of them is called.

   Two couples start it all (G.S.pairs, js/41-dawn.js), and nobody ever joins them from outside: their children marry each
   other, and so a garden slowly turns into a village of many families. In worlds from before there was one couple, and six men
   and six women found their way to them. G.peopleDaily() runs once a day
   at dawn and does all of that. The rest of this file is what it needs: names and looks, quick family lookups, callings, and
   the sentences of the story.

   Beyond the contract each person also carries, all plain data:
     drawn      'm' or 'f', whom they can fall in love with
     gift       the one skill that comes easily to them
     wish       how many children they would like, 2 to 6
     trade      the skill they are known for, looked at again every dawn
     firstHair  the color of their hair before it turned gray, which is what their children inherit
     arrived    the tick they joined the village (born, woke in the garden, or walked in)
   and G.S.met = { m, f, next } counts the first twelve newcomers and holds the tick the next one is due. */
(function () {
  'use strict';
  var C = G.C, ADULT = C.ADULT;
  var SKILLS = ['gather', 'craft', 'build', 'farm', 'hunt', 'fish', 'cook', 'care', 'art', 'study'];
  var TRAITS = ['curious', 'hardy', 'kind', 'playful', 'careful'];
  var LOVE = 60, FRIENDS = 40;             // the bond at which two people pair up, and the most a child has with anyone outside the family
  var CLOSE = 1 / 16;                      // relatives from here on never pair up: half cousins, or a cousin's child
  var LAST_CHILD = 43 - 0.75;              // a baby is born by 43, so it has to be on its way nine months earlier
  /* What a computer can carry, not what the planet could: this many towns and people at the most. Long before that births thin and fewer people leave to found something (js/49-yonder.js), so a world does
     not run into a wall, it fills up slowly. They are only read while the game runs, so whoever measures may set them to something else, and a computer with many cores gets a fuller planet: js/97-crew.js. */
  G.MOST_TOWNS = 26; G.CROWD = 420;
  /* How fast the village grows. tests/people-life.js shows what these lead to over hundreds of years. */
  var PACE = {
    first: 0.3, child: 0.07,               // the chance per day that a couple who wish for a child will have one when everything is right: the very first child in the garden, and any other
    turn: [2.4, 1.3, 0.7, 0.45, 0.35, 0.3],  // times this for a couple with none yet, with one, with two...
    young: 0.11, room: 0.06, pull: 2.5,    // the share of children a full village is content with, how much more when there is room, and how firmly it keeps to that
    fresh: 0.24, again: 0.13, first30: 32, // a town that has only just been founded would like so many more, and for so many years: there is a whole valley to fill
    twins: 0.1, alike: 0.35,               // one pregnancy in ten brings two, more than in our world, and a third of those look the same to the last hair
    visit: 0.06, more: 0.03, wait: 19      // the chance per day of a traveler when someone is lonely, more for each further one, and the age from which that counts
  };

  function known(id) { return !!(G.S.known && G.S.known[id]); }
  /* The same for the town where somebody lives, whichever one is being looked at. */
  function knownTo(p, id) { return G.knows && G.townOf && p.town !== undefined ? G.knows(G.townOf(p), id) : known(id); }
  function level(domain) { return G.level ? G.level(domain) || 0 : 0; }
  function round(v, places) { var k = Math.pow(10, places); return Math.round(v * k) / k; }
  function one(x) { return x && typeof x === 'object' ? x : G.person(x); }      // a person, or the id of one
  function low(s) { return s.charAt(0).toLowerCase() + s.slice(1); }
  function origin(p) { return p.from || 'born'; }                                // records of people born here leave it out
  function everyone() { return G.S.gone.concat(G.S.people); }
  /* Picks a key from {key: weight}. */
  function weighted(w) {
    var sum = 0, k, r;
    for (k in w) sum += w[k];
    r = G.rnd() * sum;
    for (k in w) if ((r -= w[k]) < 0) return k;
    return k;
  }

  /* ------------------------------------------------------------ names, and the looks that tend to come with them
     Every list is one corner of the world. The first is the garden's own. skin is a range, hair and eyes are one digit per
     chance. A child is named from the lists of its parents, so names run in families as faces do. */
  var FOLK = [
    { f: 'Wren Ivy Fern Willa Nell Tess Maeve Isla Orla Una Bryony Elowen Rhian Carys Marnie Briar',
      m: 'Ash Rowan Alder Finn Bram Emrys Rhys Jory Colm Owen Tam Ewan Linden Corin Ned Perran', skin: [0, 5], hair: '00112223345', eyes: '00112233' },
    { f: 'Freya Astrid Signe Liv Runa Tove Ylva Inga Embla Elin Aino Kaisa Hedda Silja Greta Maren',
      m: 'Leif Arvid Eskil Nils Aksel Ivar Jorn Viggo Birk Oskar Eero Timo Soren Halvar Lars Anders', skin: [0, 1], hair: '1223455555', eyes: '122333' },
    { f: 'Mila Vera Zora Anya Lada Nadia Vesna Katya Danica Ilka Zofia Jana Tereza Irena Daria Milena',
      m: 'Ivo Luka Pavel Miro Marek Janek Yuri Ilya Bogdan Anton Stefan Radek Kazimir Vasil Laszlo Andrei', skin: [0, 2], hair: '0112223555', eyes: '01122333' },
    { f: 'Pia Livia Chiara Ines Luz Paloma Elena Marisol Thea Ione Daphne Zoe Bianca Rosa Celeste Flora',
      m: 'Nico Marco Rafa Diego Mateo Ciro Elio Enzo Bruno Tiago Theo Yanni Leander Linus Hugo Remi', skin: [1, 3], hair: '0001111223', eyes: '0001122' },
    { f: 'Noa Tamar Yael Ayla Leila Dalia Farah Nura Shirin Roya Mina Yasmin Elif Defne Amira Soraya',
      m: 'Omar Tariq Samir Karim Idris Emre Kerem Cyrus Navid Farid Rami Zaki Eitan Amos Ezra Idir', skin: [1, 4], hair: '00000111123', eyes: '0001122' },
    { f: 'Lali Saule Aigul Sarnai Anahit Lusine Tamta Zere Altana Ketevan',
      m: 'Levan Arman Timur Batu Erlan Dastan Vardan Tigran Otar Nurlan', skin: [1, 3], hair: '0000011122', eyes: '000112' },
    { f: 'Asha Mira Priya Anjali Lila Kavya Tara Indira Nila Veda Rani Usha Padma Meena Sarita Divya',
      m: 'Arjun Rohan Kiran Ravi Dev Vikram Nikhil Anil Kavi Rishi Arun Tarun Mohan Sanjay Jatin Suresh', skin: [2, 5], hair: '000000011', eyes: '0000112' },
    { f: 'Mei Lan Yuki Hana Aiko Emi Jia Xiu Yuna Sumi Miyu Rin Ume Nari Ling Chiyo',
      m: 'Kenji Haru Akira Kazu Taro Jiro Wei Jun Tao Joon Jin Daichi Goro Hiro Kaito Dae', skin: [1, 2], hair: '000000001', eyes: '000001' },
    { f: 'Linh Mai Dewi Sari Ratna Intan Malai Anong Amihan Ligaya Kanya Melati Thuy Bopha Suda Tala',
      m: 'Minh Bao Budi Bayu Adi Wayan Niran Arif Jaya Anan Tuan Khoa Danilo Dara Somchai Rizal', skin: [2, 4], hair: '000000001', eyes: '000001' },
    { f: 'Amara Abena Efua Ama Ife Sade Yemi Fatou Awa Nkechi Aissa Esi Binta Adaeze Kemi Dede',
      m: 'Kofi Kwame Chidi Emeka Ayo Tunde Sekou Amadi Dayo Oba Kwesi Femi Ousmane Obi Yaw Modou', skin: [4, 5], hair: '0', eyes: '000001' },
    { f: 'Zola Nia Imani Zuri Adia Thandi Naledi Makena Lindiwe Amani Wambui Kesi Zawadi Rudo Selam Nomsa',
      m: 'Themba Sipho Jabari Bakari Kato Juma Mosi Thabo Tendai Tau Jelani Kamau Zuberi Dawit Lwazi Tesfa', skin: [3, 5], hair: '00000001', eyes: '000011' },
    { f: 'Leilani Aroha Mahina Kaia Malia Sina Keala Anahera Marama Tiare Nohea Ulani Mele Teuila Losa Hinemoa',
      m: 'Koa Kai Tama Manu Keoni Makoa Sione Nalu Wiremu Rua Tavita Kimo Hemi Ariki Afa Ikaika', skin: [2, 4], hair: '000000112', eyes: '000011' },
    { f: 'Nayeli Itzel Citlali Yara Nayra Illari Winona Yaretzi Ayelen Suyai Rayen Sisa Sayen Wayra',
      m: 'Amaru Nahuel Lautaro Inti Raoni Chaska Koda Ollin Sayri Antu Moacir Rumi Kuntur Tokala', skin: [2, 4], hair: '000000011', eyes: '000011' }
  ];
  var folkOf = {};                         // name -> which list it is from
  G.names = { f: [], m: [] };
  FOLK.forEach(function (folk, i) {
    ['f', 'm'].forEach(function (sex) {
      folk[sex] = folk[sex].split(' ');
      folk[sex].forEach(function (n) { G.names[sex].push(n); folkOf[n] = i; });
    });
  });
  function folk(p) { return p && folkOf[p.name] || 0; }

  /* A name no living person has: if possible one that is new to this world and not easily mixed up with a neighbor's. */
  function pickName(sex, folks) {
    var taken = {}, starts = {}, before = {}, best = [], least = 9;
    G.S.people.forEach(function (p) { var n = p.name.toLowerCase(); taken[n] = 1; starts[n.slice(0, 2)] = 1; });
    G.S.gone.forEach(function (p) { before[p.name.toLowerCase()] = 1; });
    function weigh(name) {
      var n = name.toLowerCase(), cost = taken[n] ? 9 : (before[n] ? 2 : 0) + (starts[n.slice(0, 2)] ? 1 : 0);
      if (cost < least) { least = cost; best = []; }
      if (cost === least) best.push(name);
    }
    folks.forEach(function (i) { FOLK[i][sex].forEach(weigh); });
    if (least > 1) G.names[sex].forEach(weigh);
    return least < 9 ? G.pick(best) : G.pick(G.names[sex]) + ' ' + G.pick(G.names[sex]);
  }
  /* Travelers come from the corner of the world the village knows least. */
  function farFolk() {
    var count = FOLK.map(function (f, i) { return i ? 0 : 99; }), least;
    G.S.people.forEach(function (p) { count[folk(p)] += p.from === 'garden' ? 99 : 1; });
    least = Math.min.apply(null, count);
    return G.pick(count.map(function (n, i) { return n === least ? i : -1; }).filter(function (i) { return i >= 0; }));
  }

  /* ------------------------------------------------------------ age */
  /* p.born is a moment that was lived; p.bc the same on the calendar, in days, because that is what ages are counted in. */
  function bornDay(p) { return p.bc !== undefined ? p.bc : (p.bc = Math.round(G.cal(p.born) / C.DAY * 1000) / 1000); }
  var nowAt = -1, nowOf = null, nowDay = 0;
  G.age = function (p) {
    if (p.died !== undefined) return (G.cal(p.died) / C.DAY - bornDay(p)) / C.YEAR;
    if (nowAt !== G.S.tick || nowOf !== G.S.cal) { nowAt = G.S.tick; nowOf = G.S.cal; nowDay = G.cal() / C.DAY; }
    return (nowDay - bornDay(p)) / C.YEAR;
  };
  G.stage = function (p) { var a = G.age(p); return a < 2 ? 'baby' : a < 12 ? 'child' : a < ADULT ? 'teen' : a < 60 ? 'adult' : 'elder'; };

  /* ------------------------------------------------------------ finding people, and who belongs to whom
     None of this is saved. by: everybody who ever lived, by id. kin: the family lists the panels show, thrown away whenever
     a family changes. blood: how much two people have in common; that is settled at birth, so it is only dropped with the world. */
  var book = null;
  function lookup() { return book && book.world === G.S ? book : (book = { world: G.S, by: {}, kin: {}, blood: new Map() }); }
  function familyChanged() { lookup().kin = {}; }
  G.familyChanged = function () { familyChanged(); };                      // two of them have parted: js/44-hints.js
  G.on('loaded', function () { book = null; }); G.on('patched', function () { if (book) { book.by = {}; book.kin = {}; } });

  G.person = function (id) {
    if (!id || !G.S) return null;
    var by = lookup().by;
    return by[id] || (by[id] = G.byId(G.S.people, +id) || G.byId(G.S.gone, +id));
  };
  G.alive = function (id) { var p = one(id); return !!p && p.died === undefined; };

  /* Family as people and records, oldest first. The lists are shared, so copy one before changing it.
     partner: whoever they are with; for someone widowed, the record of the one they lost, until they love again. */
  G.kin = function (who) {
    var p = one(who), all = lookup().kin, k;
    function people(ids) { return ids.map(function (id) { return G.person(id); }).filter(Boolean); }
    function gather(list, ids) { return people([].concat.apply([], list.map(ids)).filter(function (id, i, a) { return id && a.indexOf(id) === i; })); }
    if (!p) return { parents: [], partner: null, siblings: [], children: [], grandchildren: [], grandparents: [] };
    if (all[p.id]) return all[p.id];
    k = all[p.id] = { parents: people([p.mom, p.dad]), partner: G.person(p.mate) || lost(p), children: people(p.kids || []) };
    k.siblings = gather(k.parents, function (q) { return q.kids; }).filter(function (q) { return q.id !== p.id; }).sort(function (a, b) { return a.born - b.born; });
    k.grandparents = gather(k.parents, function (q) { return [q.mom, q.dad]; });
    k.grandchildren = gather(k.children, function (q) { return q.kids; }).sort(function (a, b) { return a.born - b.born; });
    return k;
  };
  /* The partner someone has lost, or null. */
  function lost(p) {
    if (p.died !== undefined) return null;
    for (var g = G.S.gone, i = g.length - 1; i >= 0; i--) if (g[i].mate === p.id) return g[i];
    return null;
  }

  /* How closely two people are related, by every path there is: 1/2 for parent and child or brother and sister, 1/8 for
     cousins, 1/32 for second cousins. In a small village people can be cousins of a kind three times over, so it adds up. */
  function related(a, b) { return 2 * common(a.id, b.id); }
  function common(x, y) {
    if (!x || !y) return 0;
    var blood = lookup().blood, key = x < y ? x * 1e7 + y : y * 1e7 + x, v = blood.get(key), a, b, young, old;
    if (v !== undefined) return v;
    a = G.person(x); b = G.person(y);
    if (!a || !b) return 0;
    if (x === y) v = (1 + common(a.mom, a.dad)) / 2;
    else {
      young = a.born > b.born || (a.born === b.born && x > y) ? a : b; old = young === a ? b : a;
      v = (common(old.id, young.mom) + common(old.id, young.dad)) / 2;
    }
    blood.set(key, v);
    return v;
  }
  function descends(p, from) {
    return !!p && p.born > from.born && (p.mom === from.id || p.dad === from.id || descends(G.person(p.mom), from) || descends(G.person(p.dad), from));
  }
  /* In a world that began with two couples everybody is related in some way, so it is the family that counts and not the blood: never forebears, brothers and sisters, or aunts and uncles. Cousins stay cousins,
     too, except for the grandchildren of the first four, who have nobody else, and in a place so small that there is no choice. */
  function parents(p) { return [p.mom, p.dad].filter(Boolean); }
  function shared(l, m) { return l.filter(function (id) { return m.indexOf(id) >= 0; }); }
  function above(l) { return [].concat.apply([], l.map(function (id) { var q = G.person(id); return q ? parents(q) : []; })); }
  function family(a, b) {
    var pa = parents(a), pb = parents(b), ga = above(pa), gb = above(pb), both, old;
    if (pa.concat(ga).indexOf(b.id) >= 0 || pb.concat(gb).indexOf(a.id) >= 0 || shared(pa, pb).length || shared(ga, pb).length || shared(pa, gb).length || descends(a, b) || descends(b, a)) return true;
    both = shared(ga, gb); if (!both.length) return false;
    old = both.every(function (id) { var q = G.person(id); return q && q.from === 'garden'; });
    return !old && !(few(0) > 0 || (a.town === b.town && G.S.people.filter(function (q) { return q.town === a.town; }).length < 24));
  }
  /* True for forebears, for anyone who shares a parent or a grandparent, and for whoever is as close as that some other way. */
  G.related = function (a, b) {
    a = one(a); b = one(b);
    if (!a || !b) return false;
    if (G.S.pairs) return a.id === b.id || family(a, b);
    return a.id === b.id || related(a, b) >= CLOSE || (Math.abs(bornDay(a) - bornDay(b)) > 85 * C.YEAR && (descends(a, b) || descends(b, a)));      // a forebear five generations up
  };

  /* ------------------------------------------------------------ closeness and love */
  function drawnTo(p) { return p.drawn || (p.sex === 'f' ? 'm' : 'f'); }
  /* Nobody mourning is asked to love again before two years have passed. */
  function single(p) {
    if (p.died !== undefined || p.mate) return false;
    var was = G.kin(p).partner;
    return !was || G.since(was.died) >= 2;
  }
  /* The first two were meant for each other, whoever else walks in before they have noticed. */
  function promised(p) {
    return p.from === 'garden' && !G.kin(p).partner && G.S.people.some(function (q) { return q !== p && q.from === 'garden'; });
  }
  /* 1..0: how few people there are, in the whole world or in this town (0: only the world), where nobody ever wanders in. Then families are large, births come closer together, and it evens out how many girls and boys there are.
     Over at 60 people in the world, and in a town at 36. What a computer can carry still counts. */
  function few(t) {
    var S = G.S, all = S.people.length, n, i; if (!S.pairs) return 0; n = G.clamp((60 - all) / 25, 0, 1); if (n >= 1 || t === 0) return n;
    if (t === undefined) t = G.hereTown && G.hereTown() ? G.hereTown().id : undefined; for (i = 0, all = 0; i < S.people.length; i++) if (S.people[i].town === t) all++;
    return Math.max(n, G.clamp((36 - all) / 14, 0, 1) * G.clamp((G.CROWD * 0.85 - S.people.length) / (G.CROWD * 0.2), 0, 1));
  }
  G._.few = few;
  /* Would these two suit each other, leaving aside whether they are grown and free? */
  function suited(a, b) {
    if (a === b || drawnTo(a) !== b.sex || drawnTo(b) !== a.sex || Math.abs(bornDay(a) - bornDay(b)) > (14 + 6 * few(0)) * C.YEAR) return false;
    if (a.from !== b.from && (promised(a) || promised(b))) return false;
    return !G.related(a, b);
  }
  /* The same for two from different towns: js/49-yonder.js. */
  G._.wouldPair = function (a, b) { return !a.mate && !b.mate && G.age(a) >= ADULT && G.age(b) >= ADULT && suited(a, b) && single(a) && single(b); };
  G.couldPair = function (a, b) {
    return a.town === b.town && !a.at && !b.at && !a.guest && !b.guest && !a.mate && !b.mate && G.age(a) >= ADULT && G.age(b) >= ADULT && suited(a, b) && single(a) && single(b);
  };

  G.bond = function (a, b, n) {
    a = one(a); b = one(b);
    if (!a || !b || a === b || !a.bond || !b.bond) return 0;
    if (Math.abs(n) < 8 && G.S.people.length > 6) n *= Math.max(0.15, Math.sqrt(G.share())) * (G.living > 1 ? 0.35 : 1);                  // small things add up over a year, not over a week. The first few have only each other
    if (n > 0 && G.law && G.S.towns && a.town !== undefined) { var at = G.town(a.town); if (at.rule) n *= G.law('common', at) ? 1.25 : G.law('own', at) ? 0.85 : 1; }
    var was = a.bond[b.id] || 0, now = G.clamp(was + n, 0, 100);
    if (now > FRIENDS && n > 0 && (G.age(a) < ADULT || G.age(b) < ADULT) && !G.related(a, b)) now = Math.max(was, FRIENDS);     // friends, nothing more, until both are grown
    a.bond[b.id] = b.bond[a.id] = round(now, 2);
    return now;
  };

  /* ------------------------------------------------------------ making a person */
  function mixTraits(mom, dad) {
    var t = {};
    dad = dad && dad.trait ? dad : mom;                                     // a father who has died left no character behind to look up
    TRAITS.forEach(function (k) { t[k] = round(G.clamp((mom.trait[k] + dad.trait[k]) / 2 + (G.rnd() - G.rnd()) * 0.38, 0.04, 0.98), 2); });
    return t;
  }
  /* A stranger has one trait that is strong in them, of a kind not many here have, and one they lack. */
  function strangerTraits() {
    var t = {}, w = {}, strong, weak;
    TRAITS.forEach(function (k) { w[k] = 1 / (1 + 2 * G.S.people.filter(function (q) { return q.trait[k] > 0.75; }).length); });
    strong = weighted(w); weak = G.pick(TRAITS.filter(function (k) { return k !== strong; }));
    TRAITS.forEach(function (k) { t[k] = round(k === strong ? G.range(0.8, 0.96) : k === weak ? G.range(0.08, 0.3) : G.range(0.28, 0.7), 2); });
    return t;
  }
  function natural(p) { return p.firstHair !== undefined ? p.firstHair : p.look.hair; }
  /* The dye fewest people here wear, so they are easy to tell apart. */
  function pickDye() {
    var n = [0, 0, 0, 0, 0, 0, 0, 0], least;
    G.S.people.forEach(function (p) { n[p.look.dye]++; });
    least = Math.min.apply(null, n);
    return G.pick([0, 1, 2, 3, 4, 5, 6, 7].filter(function (i) { return n[i] === least; }));
  }
  function digit(s) { return +s.charAt(Math.floor(G.rnd() * s.length)); }
  function strangerLook(sex, f) {
    return { skin: G.int(f.skin[0], f.skin[1]), hair: digit(f.hair), style: G.int(0, 5), eyes: digit(f.eyes), beard: sex === 'm' && G.chance(0.45) ? 1 : 0, dye: pickDye() };
  }
  /* The second of the first two should not look like the first one's brother or sister. */
  function unlike(look, other) {
    for (var i = 0; i < 12 && (look.hair === other.hair || look.skin === other.skin); i++) Object.assign(look, { hair: digit(FOLK[0].hair), skin: G.clamp(other.skin + G.pick([-2, -1, 1, 2]), 0, 5) });
    if (look.style === other.style) look.style = (look.style + G.int(1, 5)) % 6;
    return look;
  }
  function childLook(sex, mom, dad) {
    var a = mom.look, b = dad.look, from = Math.min(a.skin, b.skin), to = Math.max(a.skin, b.skin), hair = natural(G.chance(0.5) ? mom : dad), same = sex === 'f' ? a : b;
    if (hair > 5) hair = Math.min(natural(mom), natural(dad), 5);          // a father who died gray left no other color behind
    return { skin: G.int(from, to), hair: hair, style: G.chance(0.3) ? same.style : G.int(0, 5), eyes: G.chance(0.5) ? a.eyes : b.eyes, beard: 0, dye: pickDye() };
  }

  /* What a character leans toward. */
  var LEAN = {
    gather: { hardy: 2, careful: 1 }, craft: { careful: 2, curious: 1 }, build: { hardy: 2, careful: 1 }, farm: { careful: 1, hardy: 1, kind: 1 }, hunt: { hardy: 2, curious: 1 },
    fish: { careful: 1, playful: 1, hardy: 1 }, cook: { kind: 2, playful: 1 }, care: { kind: 3 }, art: { playful: 2, curious: 1 }, study: { curious: 2, careful: 1 }
  };
  /* How easily a skill comes to someone, about 0.6 to 1.8 with 1 in the middle: their character, and whether it is their gift. */
  G.lean = function (p, skill) {
    var w = LEAN[skill], sum = 0, n = 0, k;
    for (k in w) { sum += w[k] * p.trait[k]; n += w[k]; }
    return n ? 0.6 + 0.8 * sum / n + (p.gift === skill ? 0.4 : 0) : 1;
  };
  function pickGift(p, mom, dad) {
    var w = {}, r = G.rnd();
    if (mom && mom.gift && r < 0.22) return mom.gift;
    if (dad && dad.gift && r > 0.78) return dad.gift;
    SKILLS.forEach(function (k) { w[k] = Math.pow(G.lean(p, k), 3); });
    if (p.from !== 'born') G.S.people.forEach(function (q) { if (q.gift && G.age(q) >= ADULT) w[q.gift] *= 0.12; });       // someone who can do what nobody here can
    return weighted(w);
  }
  /* The first two know next to nothing. A traveler has lived a life already, and is clearly good at one thing. */
  function startSkills(p, age) {
    var s = {}, years = p.from === 'traveler' ? Math.min(1, Math.max(0, age - 8) / 24) : 0;
    SKILLS.forEach(function (k) {
      s[k] = p.from === 'born' && age < 1 ? 0 : p.from === 'traveler' && k === p.gift ? round(G.range(42, 52) + years * 14, 1) :
        round(G.lean(p, k) * (G.range(2, 5) + years * G.range(4, 12)) + (k === p.gift ? 4 : 0), 1);
    });
    return s;
  }
  /* A traveler wears something the village knows how to make, and good shoes for the road if there are any. */
  function strangerClothes() {
    var it, id, list = ['leaf'];
    for (id in G.S.known || {}) { it = G.item(id); if (it && it.kind === 'wear' && !it.slot) list.push(id); }
    return list.length > 1 ? G.pick(list.slice(1)) : 'leaf';
  }

  /* opt: {name, sex, age, mom, dad, x, y, from}, all optional; mom and dad may be people or ids. */
  G.newPerson = function (opt) {
    opt = opt || {};
    var S = G.S, now = S.tick, mom = one(opt.mom) || null, dad = one(opt.dad) || null, first = S.people.filter(function (q) { return q.from === 'garden'; })[0] || null;
    var from = opt.from || (mom || dad ? 'born' : S.people.length + S.gone.length < 2 ? 'garden' : 'traveler'), sex = opt.sex || (first && from === 'garden' ? (first.sex === 'f' ? 'm' : 'f') : G.chance(0.5) ? 'f' : 'm');
    var age = opt.age !== undefined ? opt.age : from === 'born' ? 0 : from === 'garden' ? G.range(19, 22) : G.range(19, 28), at = (S.map && S.map.camp) || { x: 0, y: 0 }, group, p;
    group = opt.name && folkOf[opt.name] !== undefined ? folkOf[opt.name] : from === 'traveler' ? farFolk() : from === 'born' && (mom || dad) ? folk(G.chance(0.5) ? mom || dad : dad || mom) : 0;
    p = G.cast('person', {
      id: G.id(), name: opt.name || pickName(sex, [group]), sex: sex, born: age ? G.back(age) : now, bc: Math.round((G.cal() / C.DAY - age * C.YEAR) * 1000) / 1000, from: from,
      mom: mom ? mom.id : null, dad: dad ? dad.id : null, kids: [], mate: null,
      x: opt.x !== undefined ? opt.x : at.x + 0.5, y: opt.y !== undefined ? opt.y : at.y + 0.5, px: 0, py: 0, dir: 0, pose: 'stand', tool: null, carry: null, say: null,
      look: mom && dad ? childLook(sex, mom, dad) : strangerLook(sex, FOLK[group]),
      trait: mom || dad ? mixTraits(mom && mom.trait ? mom : dad, dad) : strangerTraits(),
      need: from === 'traveler' ? { food: 46, water: 42, rest: 48, warm: 60, company: 30, joy: 50 } : { food: 85, water: 85, rest: 88, warm: 85, company: 80, joy: 80 },
      health: from === 'traveler' ? 82 : 100, sick: 0, helped: false, skill: {}, wear: { id: from === 'traveler' ? strangerClothes() : 'leaf', since: now },
      head: null, feet: from !== 'traveler' ? null : known('shoes') ? 'shoes' : known('sandals') ? 'sandals' : null,
      home: null, in: null, bond: {}, preg: null, lastBirth: null, dream: null, faith: null, wonder: 0, doubt: 0, made: [], bother: {}, day: { trips: {}, steps: 0 }, act: null,
      drawn: sex === 'f' ? 'm' : 'f', gift: '', wish: from === 'garden' ? G.int(5, 6) : +weighted({ 2: 20, 3: 32, 4: 26, 5: 14, 6: 8 }), trade: '', firstHair: 0, arrived: from === 'traveler' ? now : from === 'born' ? (age ? G.back(age) : now) : 0
    });
    p.px = p.x; p.py = p.y;
    if (from === 'garden') {
      p.trait.curious = Math.max(p.trait.curious, round(G.range(0.5, 0.8), 2));                      // the first two are the asking kind
      if (first) { unlike(p.look, (S.people.filter(function (q) { return q.from === 'garden' && q.sex === sex; }).pop() || first).look); p.bond[first.id] = first.bond[p.id] = 20; }
    } else if (G.chance(0.05 * (1 - few(0)))) p.drawn = sex;
    p.firstHair = p.look.hair;
    p.gift = pickGift(p, mom, dad); p.trade = p.gift; p.skill = startSkills(p, age);
    p.town = opt.town || (mom && mom.town) || (dad && dad.town) || (G.hereTown && G.hereTown() ? G.hereTown().id : undefined);
    S.people.push(p); lookup().by[p.id] = p;
    [mom, dad].forEach(function (q) { if (!q) return; q.kids.push(p.id); if (q.bond) p.bond[q.id] = q.bond[p.id] = 70; });
    familyChanged();
    if (mom || dad) G.kin(p).siblings.forEach(function (q) { if (q.bond) p.bond[q.id] = q.bond[p.id] = 45; });
    return p;
  };

  /* ------------------------------------------------------------ what people are called
     By the skill they are known for, how good they are, and what the village knows by now. Every row is one line of work as
     it grows through the ages: [what must be known, how skilled they must be, the word]. The last step that fits counts.
     Which line somebody follows depends on what they were first to make, and otherwise on the person. */
  var PLAIN = { gather: 'Forager', craft: 'Maker', build: 'Builder', farm: 'Gardener', hunt: 'Tracker', fish: 'Fisher', cook: 'Forager', care: 'Caretaker', art: 'Singer', study: 'Thinker' };
  var LINES = {
    gather: [
      [['basket', 8, 'Carrier'], ['cart', 20, 'Carter'], ['steam_train', 35, 'Train driver'], ['car', 42, 'Driver'], ['airplane', 60, 'Pilot']],
      [['stone_axe', 12, 'Woodcutter'], ['steel', 40, 'Forester']],
      [['stone_pick', 12, 'Miner'], ['engine', 45, 'Oil driller']],
      [['torch', 14, 'Honey gatherer'], ['candle', 20, 'Beekeeper']],
      [['herb_remedy', 12, 'Herb gatherer'], ['microscope', 38, 'Botanist']]
    ],
    craft: [
      [['rock_knife', 8, 'Toolmaker'], ['copper', 15, 'Smith'], ['iron', 25, 'Blacksmith'], ['steam_engine', 35, 'Mechanic'], ['engine', 45, 'Engineer'], ['robot', 60, 'Robot maker']],
      [['basket', 8, 'Basket maker'], ['loom', 14, 'Weaver'], ['wool_cloak', 25, 'Tailor'], ['modern_clothes', 45, 'Fashion designer']],
      [['pot', 10, 'Potter'], ['glass', 25, 'Glassmaker'], ['lens', 32, 'Lens maker'], ['plastic', 45, 'Chemist']],
      [['toy', 8, 'Carver'], ['plank', 15, 'Carpenter'], ['cart', 25, 'Wheelwright'], ['clock_tower', 35, 'Clockmaker'], ['light_bulb', 40, 'Electrician'], ['computer', 50, 'Computer maker']],
      [['hide_coat', 10, 'Coat maker'], ['leather', 16, 'Leather worker'], ['shoes', 22, 'Shoemaker']]
    ],
    build: [
      [['hut', 12, 'Hut builder'], ['brick', 18, 'Bricklayer'], ['timber_house', 28, 'House builder'], ['concrete', 45, 'Architect']],
      [['standing_stones', 12, 'Stonemason'], ['bridge', 26, 'Bridge builder'], ['steam_train', 38, 'Railroad builder'], ['road', 45, 'Road builder']],
      [['canoe', 14, 'Boat builder'], ['sailboat', 26, 'Shipbuilder'], ['airplane', 42, 'Airplane builder'], ['rocket', 60, 'Rocket builder']],
      [['plank', 15, 'Carpenter'], ['windmill', 28, 'Mill builder'], ['generator', 40, 'Engineer']]
    ],
    farm: [
      [['field', 6, 'Farmer']],
      [['field', 6, 'Farmer'], ['quern', 18, 'Miller']],
      [['pen', 8, 'Herder'], ['yarn', 16, 'Shepherd'], ['vaccine', 45, 'Vet']],
      [['field', 6, 'Farmer'], ['candle', 20, 'Beekeeper']],
      [['field', 6, 'Farmer'], ['pie', 22, 'Orchard keeper']]
    ],
    hunt: [
      [['wooden_spear', 0, 'Hunter']],
      [['wooden_spear', 0, 'Hunter'], ['bow', 22, 'Archer'], ['compass', 35, 'Ranger']],
      [['wooden_spear', 0, 'Hunter'], ['hide_map', 22, 'Scout'], ['compass', 30, 'Explorer'], ['airplane', 45, 'Pilot']]
    ],
    fish: [
      [['fish_hook', 0, 'Fisher']],
      [['canoe', 14, 'Boat keeper'], ['sailboat', 22, 'Sailor'], ['compass', 40, 'Captain']],
      [['shell_necklace', 20, 'Shell diver']]
    ],
    cook: [
      [['campfire', 0, 'Cook'], ['refrigerator', 45, 'Chef']],
      [['campfire', 0, 'Cook'], ['flatbread', 14, 'Baker']],
      [['campfire', 0, 'Cook'], ['cheese', 20, 'Cheese maker']],
      [['campfire', 0, 'Cook'], ['pie', 22, 'Pie maker'], ['refrigerator', 45, 'Pastry chef']]
    ],
    care: [
      [['herb_remedy', 8, 'Healer'], ['medicine_chest', 28, 'Nurse'], ['microscope', 40, 'Doctor'], ['hospital', 65, 'Surgeon']],
      [['leaf_bed', 8, 'Midwife'], ['vaccine', 38, 'Nurse'], ['hospital', 50, 'Children\u2019s doctor']],
      [['herb_remedy', 8, 'Healer'], ['soap', 20, 'Bath keeper'], ['penicillin', 40, 'Pharmacist']]
    ],
    art: [
      [['painted_rock', 6, 'Painter'], ['camera', 32, 'Photographer'], ['cinema', 42, 'Filmmaker']],
      [['toy', 6, 'Carver'], ['statue', 22, 'Sculptor']],
      [['bone_flute', 6, 'Flute player'], ['drum', 12, 'Drummer'], ['lyre', 18, 'Musician'], ['radio', 40, 'Radio singer']],
      [['story_circle', 6, 'Storyteller'], ['writing', 18, 'Poet'], ['book', 28, 'Writer'], ['television', 50, 'Actor']],
      [['shell_necklace', 6, 'Bead maker'], ['gold_ring', 22, 'Jeweler']]
    ],
    study: [
      [['tally_stick', 6, 'Record keeper'], ['writing', 14, 'Scribe'], ['printing_press', 26, 'Printer'], ['library', 36, 'Librarian'], ['computer', 45, 'Programmer']],
      [['standing_stones', 10, 'Sky watcher'], ['star_tower', 26, 'Astronomer'], ['rocket', 50, 'Astronaut']],
      [['story_circle', 10, 'Teacher'], ['library', 55, 'Professor']],
      [['writing', 14, 'Scholar'], ['microscope', 30, 'Scientist']],
      [['hide_map', 14, 'Map maker'], ['compass', 28, 'Explorer']]
    ]
  };
  /* The skill someone stands out for: good at it, and better than most here. usual: {skill: the village's average}. */
  function standsOut(p, usual) {
    var best = 'gather', top = -1e9;
    SKILLS.forEach(function (k) {
      var v = p.skill[k] || 0, score = v * 0.35 + (usual ? v - usual[k] : v * 0.65) + (p.gift === k ? 2 : 0) + (p.trade === k ? 3 : 0);      // a small pull toward what they are known for already, so it does not flicker
      if (score > top) { top = score; best = k; }
    });
    return best;
  }
  function title(p, skill, lvl) {
    var best = -1, word = PLAIN[skill];
    LINES[skill].forEach(function (line, i) {
      var name = '', step = 0, mine = 0;
      line.forEach(function (s, j) {
        if (knownTo(p, s[0]) && lvl >= s[1]) { name = s[2]; step = j; }
        if (p.made && p.made.indexOf(s[0]) >= 0) mine++;
      });
      var score = G.hash(p.id, i, 77) + step * 0.12 + Math.min(mine, 3);
      if (name && score > best) { best = score; word = name; }
    });
    return word;
  }
  G.calling = function (p) {
    if (p.calling) return p.calling;                                       // the dead keep the one they had
    var stage = G.stage(p), skill, lvl;
    if (stage === 'baby') return 'Baby';
    if (stage === 'child') return 'Child';
    if (G.ruleTitle && G.townOf && G.townOf(p) && G.townOf(p).rule && G.townOf(p).rule.head === p.id) return G.cap(G.ruleTitle(G.townOf(p)));
    if (stage === 'teen' && knownTo(p, 'school')) return 'Student';
    if (G.jobTitle && (skill = G.jobTitle(p))) return skill;
    skill = p.trade || standsOut(p); lvl = p.skill[skill] || 0;
    if (stage === 'teen') return lvl < 8 ? 'Helper' : 'Young ' + low(title(p, skill, Math.min(lvl, 15)));       // nobody is a doctor at sixteen
    return title(p, skill, lvl);
  };
  /* Every dawn: what is each of them known for by now? */
  function lookAtTrades() {
    var grown = G.S.people.filter(function (p) { return G.age(p) >= 12; }), usual = {};
    SKILLS.forEach(function (k) { usual[k] = grown.reduce(function (n, p) { return n + (p.skill[k] || 0); }, 0) / (grown.length || 1); });
    grown.forEach(function (p) { p.trade = standsOut(p, usual); });
    if (G.jobsHold) grown.forEach(G.jobsHold);                             // whoever has a job stands out in that: js/49-trades.js
  }

  /* ------------------------------------------------------------ the sentences the story is told in
     Each is a plain string with names in braces, or [string, when it is true]. */
  var NUMBER = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
  var NTH = ['', 'first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth'];
  var ROUND = { 10: 'ten', 20: 'twenty', 30: 'thirty', 40: 'forty', 50: 'fifty' };
  var SEASON = ['spring', 'summer', 'autumn', 'winter'];
  function count(n, thing, things) { return (NUMBER[n] || n) + ' ' + (n === 1 ? thing : things || thing + 's'); }
  function an(word) { return (/^[aeiou]/i.test(word) ? 'an ' : 'a ') + word; }
  function fill(s, d) { return s.replace(/\{(\w+)\}/g, function (all, k) { return d[k] === undefined ? all : d[k]; }); }
  /* The words for one person: {he}, {his}, {him}, {He}, {His}. */
  function words(p, d) {
    var f = p.sex === 'f';
    return Object.assign({ he: f ? 'she' : 'he', his: f ? 'her' : 'his', him: f ? 'her' : 'him', He: f ? 'She' : 'He', His: f ? 'Her' : 'His' }, d);
  }
  /* The longest piece of a sentence without a name in it, to recognize it by. */
  function mark(s) { return s.split(/\{\w+\}/).sort(function (a, b) { return b.length - a.length; })[0]; }
  /* A sentence that is true right now and has not been used lately. */
  function sentence(kind, lines, d) {
    var log = G.S.log || [], lately = [], fit, fresh, i;
    for (i = log.length - 1; i >= 0 && lately.length < 7; i--) if (log[i].kind === kind) lately.push(log[i].text);
    fit = lines.map(function (l) { return typeof l === 'string' ? l : l[1](d) ? l[0] : ''; }).filter(Boolean);
    fresh = fit.filter(function (s) { var m = mark(s); return !lately.some(function (t) { return t.indexOf(m) >= 0; }); });
    return fill(G.pick(fresh.length ? fresh : fit), d);
  }
  function tell(kind, text, who, big) { if (G.log) G.log(kind, text, { who: who, big: !!big }); }
  function hearts(p) { G.fx('heart', p.x, p.y - 1.1); }
  function say(p, icon) { if (p.died === undefined) p.say = { icon: icon, until: G.soon(70), kind: 'say' }; }
  function fire() { return known('campfire'); }

  var FIRST_LOVE = [
    '{a} and {b} woke in this garden as strangers. Now they are in love.',
    '{a} and {b} have a whole garden and each other. They have fallen in love.',
    '{a} knows only one other person in the world, and has fallen in love with {b}.'
  ];
  var LOVES = [
    '{a} and {b} have fallen in love.',
    '{a} and {b} have chosen each other.',
    '{a} asked {b} to stay close, and {b} said yes.',
    '{a} and {b} talked until the stars went out, and now they are a couple.',
    '{a} gave {b} a flower, and {b} gave {a} one back. They are together now.',
    '{a} and {b} laugh at the same things. From today they are a couple.',
    'It took {a} a long time to say it. {b} had known for weeks.',
    '{a} and {b} walked down to the river as friends and came back as a couple.',
    '{a} and {b} have promised to look after each other.',
    '{a} and {b} are together now, and both of them are humming.',
    ['{a} always saves the ripest fruit for {b}. Now everyone knows why.', function (d) { return d.people > 4; }],
    ['Nobody was surprised when {a} and {b} came to the fire hand in hand.', function (d) { return d.people > 5 && fire(); }],
    ['{b} only meant to stay for one night. Then {b} met {a}.', function (d) { return d.stranger; }],
    ['{b} came here a stranger, and now {a} and {b} are in love.', function (d) { return d.stranger; }],
    ['{b} followed the smoke and found {a}. They are a couple now.', function (d) { return d.stranger && fire(); }],
    ['It is cold out, and {a} and {b} have not noticed. They are in love.', function (d) { return d.season === 3; }],
    ['The garden is in flower, and {a} and {b} are in love.', function (d) { return d.season === 0; }]
  ];
  var LOVES_AGAIN = [
    '{a} did not expect to love again, and then there was {b}.',
    'After some quiet years, {a} has found love again with {b}.'
  ];
  var LATE_LOVES = [
    '{a} and {b} have decided to grow old side by side.',
    'With gray in their hair, {a} and {b} have fallen in love.',
    '{a} is {n} and in love, and so is {b}.'
  ];
  var FIRST_EXPECTING = [
    '{m} and {d} are expecting a child, the first this garden has known.',
    'Before long there will be three. {m} is expecting a child.'
  ];
  var PAIR_EXPECTING = [
    '{m} and {d} came back hand in hand. They are expecting a child.',
    '{m} and {d} had the first morning to themselves. {m} is expecting a child.',
    'Nobody asked where {m} and {d} had been. {m} is expecting a child.'
  ];
  var EXPECTING = [
    '{m} and {d} are expecting a child.',
    '{m} is expecting a child, and {d} keeps thinking of names.',
    '{m} is expecting a child. {d} carries the heavy things now.',
    '{m} is expecting a child. The baby should be here by {due}.',
    ['{m} is expecting a child, and {d} has told everyone twice.', function (d) { return d.people > 4; }],
    ['There will be one more at the fire before long. {m} is expecting a child.', fire],
    ['{s} will be a big {sibling} soon. {m} is expecting a child.', function (d) { return d.s; }]
  ];
  var FIRST_BIRTH = [
    'The first child of the garden is born. {m} and {d} named {him} {c}.',
    'There were two, and now there are three. {c} was born to {m} and {d}.'
  ];
  var BIRTHS = [
    '{c} was born to {m} and {d}.',
    '{m} and {d} have a {daughter}, {c}.',
    'A {girl} for {m} and {d}. They named {him} {c}.',
    '{c} was born to {m} and {d} at first light.',
    '{c} is here, small and loud. {m} and {d} are happy and very tired.',
    '{m} counted {c}\u2019s fingers and toes, and then {d} counted them again.',
    '{m} and {d} have not slept, and do not mind. Their {daughter} {c} is here.',
    ['{c} was born to {m} and {d}, with {theirs}.', function (d) { return d.theirs; }],
    ['{c} was born to {m} and {d}, with {theirs}.', function (d) { return d.theirs; }],
    ['{s} is a big {sibling} now. {c} was born to {m} and {d}.', function (d) { return d.s; }],
    ['{s} wants to know when {c} can come out to play. {m} and {d} said to wait a while.', function (d) { return d.s; }],
    ['{c} was born to {m} and {d}, their {nth} child.', function (d) { return d.nth; }],
    ['{c} was born to {m} and {d} with snow outside, and everyone kept {him} warm.', function (d) { return d.season === 3 && d.people > 4; }],
    ['{c} was born to {m} and {d} along with the first flowers.', function (d) { return d.season === 0; }],
    ['{c} was born to {m} and {d} on a warm morning.', function (d) { return d.season === 1; }],
    ['{c} was born to {m} and {d} as the leaves turned.', function (d) { return d.season === 2; }]
  ];
  var BIRTHS_GRAND = ['{g} is a {grand} now. {c} was born to {m} and {d}.', '{c} was born to {m} and {d}, and {g} held {him} first.'];
  var BIRTHS_ROUND = ['{c} was born to {m} and {d}. There are {round} people here now.'];
  var BIRTHS_NAMED = [
    '{m} and {d} named their {daughter} {c}, after {his} {grand}.',
    '{c} was born to {m} and {d}. {He} has {his} {grand}\u2019s name.',
    'There is {a_c} in the village again. {m} and {d} named their {daughter} after {his} {grand}.'
  ];
  var TWINS = [
    'Twins. {m} and {d} have {c} and {e}, and not enough arms.',
    '{c} and {e} were born to {m} and {d} on the same morning.',
    '{m} and {d} had one name ready and needed two. {c} and {e} are here.',
    'One came, and then another one. {m} and {d} have twins: {c} and {e}.',
    '{m} counted twice to be sure. {c} and {e} are both hers.',
    '{d} went out for water and came back to two children, {c} and {e}.',
    'The cradle is too small. {c} and {e} were born to {m} and {d}, minutes apart.'
  ];
  var TWINS_ALIKE = [
    'Twins, and nobody can tell them apart. {m} tied a red thread around the wrist of {c}. The other one is {e}.',
    '{c} and {e} were born to {m} and {d}. They have one face between them.',
    '{m} and {d} have twins. {c} is the one who cries first, {e} the one who cries louder. There is no other difference.'
  ];
  var FIRST_ARRIVAL = [
    'Someone walked out of the wild today. {His} name is {p}, and there are other people in the world after all.',
    ['{p} followed the smoke of the fire and found people. {He} is the first stranger anyone here has met.', fire],
    ['There is a third voice in the garden. It belongs to {p}, who walked here from very far away.', function (d) { return d.people === 3; }]
  ];
  var ARRIVALS = [
    '{p} walked in with sore feet and a good story, and stayed.',
    '{p} asked for a drink of water and was asked to stay.',
    '{p} came from far away with all {he} owns in one small bundle.',
    '{p} has been walking since {last}. Tonight {he} will eat in company.',
    'A stranger named {p} came over the hills, and somebody made room at supper.',
    '{p} was only passing through, and then somebody asked {him} to sit down.',
    '{p}, {a_job} from far away, has come to live here.',
    '{p} lost the way and found the village. {He} would like to stay.',
    ['{p} followed the smoke of the fire and stayed.', fire],
    ['{p} saw the smoke from three days away and came to see who made it.', fire],
    ['{p} came in out of the rain, and nobody wants {him} to leave.', function (d) { return d.sky === 'rain'; }],
    ['{p} came through the snow and sat down by the fire without a word.', function (d) { return d.season === 3 && fire(); }]
  ];
  var ARRIVES_WITH = {                                                      // what they are good at shows before they have sat down
    gather: ['{p} came out of the woods with both arms full of nuts and asked who was hungry.', '{p} had lived on roots and berries for a month, and knew every one of them by name.'],
    craft: ['{p} carved a spoon while telling where {he} came from, and then gave it away.', '{p} mended the first broken thing {he} saw, and had a place to sleep by evening.'],
    build: ['{p} had moved three heavy stones out of the way before anyone asked {his} name.', ['{p} walked once around the camp, shook {his} head at the roofs, and stayed to help.', function () { return known('lean_to') || known('hut'); }]],
    farm: ['{p} came with a handful of seeds {he} had carried through two winters.', '{p} stopped to pull the weeds from around a young tree before {he} said hello.'],
    hunt: ['{p} had followed deer tracks for days, and they led here.', '{p} walked in without a sound and made everybody jump.'],
    fish: ['{p} came along the river with wet feet and two fish, one to eat and one to share.', '{p} sat down by the water, was still for longer than any heron, and seems to live here now.'],
    cook: [['{p} smelled supper from the next valley and came to say it needed herbs.', fire], '{p} brought a bundle of dried mushrooms and would not say where {he} found them.'],
    care: ['{p} asked if anyone was hurt before {he} asked for water.', '{p} saw how tired {tired} was, and took over the work until dark.'],
    art: ['They heard {p} singing long before they saw {him}.', '{p} paid for supper with a song, and they asked for another.'],
    study: ['{p} had counted every day since {he} set out, and stopped counting here.', '{p} asked eleven questions before {he} sat down.']
  };
  var ARRIVES_AS = {                                                        // and so does the kind of person they are
    curious: ['{p} only wanted to see what was behind the next hill. It was this.'],
    hardy: ['{p} crossed the mountains alone and asked if there was any work to do.'],
    kind: ['{p} thanked everybody twice for the water, and they asked {him} to stay.', ['{p} gave the last of {his} berries to {child}, and has not been a stranger since.', function (d) { return d.child; }]],
    playful: ['{p} walked in backward for a joke. They laughed, and {he} stayed.'],
    careful: ['{p} watched the camp from the hill for two days before deciding to trust it.']
  };
  var ARRIVE_FRIENDS = [
    '{p} and {q} have been friends since they were small. They came over the hills together, and they like it here.',
    '{p} and {q}, two old friends, asked if there was room for both of them.',
    ['{p} and {q} came arguing about the way, as friends do, and went quiet when they saw the fire.', fire],
    '{p} and {q} set out together two winters ago, and tell the story of it in turns.'
  ];
  var ARRIVE_COUPLE = [
    '{p} and {q} came hand in hand and asked for one corner to share.',
    '{p} and {q} walked half the world together, and this is where they stopped.',
    ['{p} and {q} have been together for {n} winters and were looking for a place to stay. They have found it.', function (d) { return d.winters > 1; }],
    '{p} carried the water and {q} knew the way. They came as a couple, and they are staying.'
  ];
  var ILLS = [
    '{p} woke with a fever and is resting.',
    '{p} has a bad cough and is staying warm today.',
    '{p} is not well and needs a few quiet days.',
    '{p} feels weak and dizzy, and is lying down.',
    ['The cold has settled in {p}\u2019s chest. {He} needs rest.', function (d) { return d.season === 3; }]
  ];

  /* A farewell is two sentences: how old they were, then what they made and whom they leave. */
  var ENDS_LAST4 = ['{p}, the last of the first four, died at {n}.', '{p}, who remembered the garden when it was empty, died at {n}.'];
  var ENDS_LAST = ['{p}, the last of the first two, died at {n}.', '{p}, who remembered the garden when it was empty, died at {n}.'];
  var ENDS_FIRST = ['{p}, one of the two who woke in this garden, died at {n}.', '{p}, who was here before anyone else, died at {n}.'];
  var ENDS_ILL = ['{p} died of {why} at {n}.', '{p} was ill for some days and died at {n}.'];
  var ENDS_WAR = ['{p} did not come home from {why}, at {n}.', '{p} was {n} and died in {why}.', '{p} fell in {why} and was {n} years old.'];
  var ENDS_OLD = [
    '{p} died of old age at {n}.', '{p} died in {his} sleep at {n}.', '{p}, who was {n}, did not wake this morning.', '{p} lived to be {n} and died this morning.', '{p} died at {n}, early in the morning.'
  ];
  var LIFE_MADE = [
    '{He} made the first {things}, and leaves {left}.', '{He} gave everyone the first {things}, and leaves {left}.', 'The first {things} came from {his} hands, and {he} leaves {left}.',
    '{He} leaves {left}, and the first {things} anyone here ever made.'
  ];
  var LIFE_MADE_ALONE = ['{He} made the first {things}, and people here will go on making more.', 'The first {things} came from {his} hands, and the whole village came to say goodbye.'];
  var LIFE_TRAVELER = ['{He} came here as a stranger in Year {year}, and leaves {left}.', '{He} walked in from far away {stayed} years ago, and leaves {left}.', '{He} was {a_job}, and leaves {left}.'];
  var LIFE = [
    '{He} was {a_job}, and leaves {left}.', 'Everyone knew {him} as {a_job}. {He} leaves {left}.', '{He} leaves {left}, who learned a good deal from {him}.', '{He} was {a_job} for most of {his} life, and leaves {left}.'
  ];
  var LIFE_ALONE = ['{He} had no family here, and the whole village came to say goodbye.', '{He} was {a_job}, and there was always somebody at {his} side.', '{He} lived alone and never ate alone.'];

  /* ------------------------------------------------------------ births */
  function daughter(p) { return p.sex === 'f' ? 'daughter' : 'son'; }
  /* A brother or sister small enough to be excited about it. */
  function littleOne(mom, not) { return G.kin(mom).children.filter(function (q) { return not.indexOf(q) < 0 && q.died === undefined && G.age(q) >= 2.5 && G.age(q) < 12; }).pop(); }
  /* "Mina's hair and Ivo's eyes", when it is plain to see whose they are. */
  function whose(child, mom, dad) {
    var hair = natural(mom) === natural(dad) ? null : child.look.hair === natural(mom) ? mom : child.look.hair === natural(dad) ? dad : null;
    var eyes = mom.look.eyes === dad.look.eyes ? null : child.look.eyes === mom.look.eyes ? mom : dad;
    return !hair || !eyes ? '' : hair === eyes ? hair.name + '\u2019s hair and eyes' : hair.name + '\u2019s hair and ' + eyes.name + '\u2019s eyes';
  }
  /* Now and then a child gets the name of a grandparent who has died, the first two above all. */
  function forGrandparent(mom, dad, sex) {
    var list = [mom, dad].reduce(function (a, q) { return a.concat([G.person(q.mom), G.person(q.dad)]); }, []).filter(function (g) {
      return g && g.died !== undefined && g.sex === sex && !G.S.people.some(function (p) { return p.name.toLowerCase() === g.name.toLowerCase(); });
    });
    return list.length && G.chance(list[0].from === 'garden' ? 0.35 : 0.18) ? G.pick(list) : null;
  }
  function birthText(kids, mom, dad, namesake) {
    var S = G.S, c = kids[0], s = littleOne(mom, kids), ever = !everyone().some(function (p) { return origin(p) === 'born' && kids.indexOf(p) < 0; }), g, d;
    g = G.kin(c).grandparents.filter(function (q) { return q.died === undefined && G.kin(q).grandchildren.length === kids.length; })[0];
    d = words(c, {
      c: c.name, e: kids[1] && kids[1].name, m: mom.name, d: dad.name, daughter: daughter(c), girl: c.sex === 'f' ? 'girl' : 'boy', a_c: an(c.name), s: s && s.name, sibling: s && (s.sex === 'f' ? 'sister' : 'brother'),
      theirs: whose(c, mom, dad), nth: mom.kids.length > 2 && NTH[mom.kids.length], g: g && g.name, grand: (namesake || g || c).sex === 'f' ? 'grandmother' : 'grandfather', round: ROUND[S.people.length], season: G.date().season, people: S.people.length
    });
    if (kids.length > 1) return sentence('birth', kids[0].same ? TWINS_ALIKE : TWINS, d);
    if (ever) return sentence('birth', S.people.length === 3 ? FIRST_BIRTH : FIRST_BIRTH.slice(0, 1), d);
    return sentence('birth', namesake ? BIRTHS_NAMED : d.round ? BIRTHS_ROUND : g && G.chance(0.6) ? BIRTHS_GRAND : BIRTHS, d);
  }
  /* While there are few, they have nobody but each other: where girls or boys are short among the young in a family or in the town, more of them are born. */
  function missing(mom) {
    var n = few(mom.town), l, d, e; if (!n) return null; l = mom.kids.map(function (id) { return G.person(id); }).filter(Boolean);
    function more(a) { return a.reduce(function (s, q) { return s + (q.sex === 'f' ? 1 : -1); }, 0); }
    e = more(l); d = more(G.S.people.filter(function (q) { return q.town === mom.town && G.age(q) < 30 && q.from !== 'garden' && !q.mate; }));
    if (Math.abs(e) > 1 && l.length === Math.abs(e)) return e > 0 ? 'm' : 'f'; return d && G.chance(Math.min(0.85, Math.abs(d) * 0.35) * n) ? (d > 0 ? 'm' : 'f') : null;
  }
  /* The child is born where its mother is. Returns the child, the first of the two if they are twins, or null. */
  G.birth = function (mom) {
    mom = one(mom);
    var S = G.S, dad = mom && G.person(mom.preg ? mom.preg.dad : mom.mate), kids = [], namesake = null, n, i, sex, named, child, same;
    if (!mom || !dad || mom.died !== undefined || mom.sex !== 'f' || dad.sex !== 'm' || G.age(mom) < ADULT || G.age(dad) < ADULT) return null;
    n = mom.preg && mom.preg.n || (G.chance(PACE.twins) ? 2 : 1); same = n > 1 && G.chance(PACE.alike); mom.preg = null; mom.lastBirth = S.tick;
    for (i = 0; i < n; i++) {
      sex = same && i ? kids[0].sex : missing(mom) || (G.chance(0.5) ? 'f' : 'm'); named = forGrandparent(mom, dad, sex);
      child = G.newPerson({ name: named ? named.name : (G.oldName && G.oldName(G.townOf(mom), sex)) || undefined, sex: sex, age: 0, mom: mom, dad: dad, x: G.wrapX(mom.x + (i ? 0.4 : 0)), y: mom.y, from: 'born' });
      child.home = mom.home; child.in = mom.in || null; child.pose = mom.pose === 'sleep' ? 'sleep' : 'sit';
      kids.push(child); if (i === 0) namesake = named; else { if (same) { child.look = JSON.parse(JSON.stringify(kids[0].look)); child.same = kids[0].same = 1; } child.twin = kids[0].id; kids[0].twin = child.id; child.bond[kids[0].id] = kids[0].bond[child.id] = Math.max(74, child.bond[kids[0].id] || 0); }
    }
    tell('birth', birthText(kids, mom, dad, namesake), kids.concat(mom, dad).map(function (p) { return p.id; }), true);
    hearts(mom); G.fx('star', mom.x, mom.y - 1.6);
    say(mom, 'ui_baby'); say(dad, 'ui_baby');
    kids.forEach(function (c) { G.emit('birth', { p: c, mom: mom, dad: dad }); });
    return kids[0];
  };

  /* ------------------------------------------------------------ farewells */
  /* Children never die, the first two stay until their youngest is 16 and never go before 55, and somebody always remains. */
  function mayDie(p) {
    if (G.age(p) < ADULT || G.S.people.length < 2) return false;
    return p.from !== 'garden' || (G.age(p) >= 55 && !G.kin(p).children.some(function (c) { return c.died === undefined && G.age(c) < 16; }));
  }
  /* "rock knife, basket and hut", or the two that mattered most "and 11 other things". */
  function firsts(p) {
    var list = p.made.map(function (id, i) {
      var it = G.item(id), worth = 0, k;
      for (k in (it && it.fx) || {}) worth += it.fx[k];
      return it && { name: low(it.name.replace(/^The /, '')), worth: worth + (it.w ? 2 : 0) - i * 0.01 };
    }).filter(Boolean).sort(function (a, b) { return b.worth - a.worth; });
    return !list.length ? '' : G.list(list.slice(0, list.length > 3 ? 2 : 3).map(function (q) { return q.name; }).concat(list.length > 3 ? [count(list.length - 2, 'other thing')] : []));
  }
  /* "Ash, four children and nine grandchildren" */
  function leftBehind(p) {
    function living(list) { return list.filter(function (q) { return q.died === undefined; }); }
    var k = G.kin(p), mate = k.partner && k.partner.died === undefined && k.partner.mate === p.id ? [k.partner.name] : [], kids = living(k.children), grand = living(k.grandchildren), great, sibs = living(k.siblings), out = mate;
    great = living([].concat.apply([], k.grandchildren.map(function (q) { return G.kin(q).children; })).filter(function (q, i, a) { return a.indexOf(q) === i; }));
    if (kids.length === 1) out = out.concat((p.sex === 'f' ? 'her ' : 'his ') + daughter(kids[0]) + ' ' + kids[0].name); else if (kids.length) out = out.concat(count(kids.length, 'child', 'children'));
    if (grand.length) out = out.concat(count(grand.length, 'grandchild', 'grandchildren'));
    if (great.length) out = out.concat(count(great.length, 'great-grandchild', 'great-grandchildren'));
    if (!kids.length && !grand.length && sibs.length) out = out.concat((p.sex === 'f' ? 'her ' : 'his ') + (sibs[0].sex === 'f' ? 'sister ' : 'brother ') + sibs[0].name);
    return G.list(out);
  }
  function farewell(p, why) {
    var S = G.S, firstTwo = p.from === 'garden', alone = !S.people.some(function (q) { return q !== p && q.from === 'garden'; }), made = firsts(p), left = leftBehind(p), start, life;
    var job = low(G.calling(p)), d = words(p, { p: p.name, n: Math.floor(G.age(p)), why: why, things: made, left: left, a_job: an(job), year: G.date(p.arrived || 0).year, stayed: Math.floor(G.since(p.arrived || 0)) });
    start = firstTwo ? (alone ? (G.S.pairs ? ENDS_LAST4 : ENDS_LAST) : ENDS_FIRST) : why === 'old age' ? ENDS_OLD : /^the fighting/.test(why) ? ENDS_WAR : ENDS_ILL;
    if (G.woeEnds && !firstTwo && G.woeEnds(why)) start = G.woeEnds(why);        // js/23-disaster-words.js
    life = made ? (left ? LIFE_MADE : LIFE_MADE_ALONE) : !left ? LIFE_ALONE : p.from === 'traveler' && d.stayed > 4 ? LIFE_TRAVELER : LIFE;
    return sentence('death', start, d) + ' ' + sentence('death', life, d) + (G.goalBye ? G.goalBye(p) : '');
  }
  /* Where on the planet somebody is right now, on a journey and as a guest somewhere, too: [x, y]. */
  G._.placeOf = function (p) {
    var P = G.P, t = p.at && G.trip ? G.trip(p.at) : null, o; if (!P) return null;
    if (t && t.x !== undefined && !(t.st === 'stay' && t.to) && t.st !== 'gather') return [Math.round(P.wrap(t.x)), Math.round(t.y)];
    t = p.guest && G.trip ? G.trip(p.guest) : null; o = P.originOf(t && t.to && t.st === 'stay' ? t.to : p.town); return [Math.round(P.wrap(o.x + p.x) * 10) / 10, Math.round((o.y + p.y) * 10) / 10];
  };
  /* why: 'old age', 'a fever' and so on. Returns the short record that is kept forever, or null if it is not their time. */
  G.die = function (p, why) {
    p = one(p);
    if (!p || p.died !== undefined) return p || null;
    if (!mayDie(p)) return null;
    var S = G.S, late = lost(p), text = farewell(p, why = why || 'old age'), rec;
    rec = {
      id: p.id, name: p.name, sex: p.sex, born: p.born, bc: bornDay(p), died: S.tick, mom: p.mom, dad: p.dad, mate: p.mate || (late && late.id) || null, kids: p.kids.slice(),
      look: Object.assign({}, p.look), calling: G.calling(p), made: p.made.slice(), why: why, town: p.town
    };
    if ((late = G._.placeOf(p))) rec.spot = late;                            // so that one can go there: js/90-ui.js
    if (p.faith) rec.faith = p.faith.id;
    if (p.from !== 'born') rec.from = p.from;                              // the first two and travelers are remembered as such
    if (G.goalsKept) G.goalsKept(p, rec);                                  // what they wanted from life, and what became of it
    S.people.splice(S.people.indexOf(p), 1); S.gone.push(rec); lookup().by[p.id] = rec;
    S.people.forEach(function (q) { delete q.bond[p.id]; });
    familyChanged();
    tell('death', text, [p.id], true);
    G.fx('leaf', p.x, p.y - 0.8); G.fx('star', p.x, p.y - 1.6);
    G.emit('death', { rec: rec, p: p });                                   // whoever listens can still tell the widow by her mate
    S.people.forEach(function (q) { if (q.mate === p.id) q.mate = null; });
    familyChanged();
    return rec;
  };

  /* ------------------------------------------------------------ people from far away */
  /* Where a stranger first appears, in the middle of a tile. */
  function edge() {
    var c = G.S.map && G.S.map.camp, at = (G.entrySpot && G.entrySpot()) || (c ? { x: G.wrapX(c.x + 20), y: c.y } : { x: 0, y: 0 });
    return { x: at.x % 1 ? at.x : at.x + 0.5, y: at.y % 1 ? at.y : at.y + 0.5 };
  }
  function stranger(sex, age, at) { return G.newPerson({ sex: sex, age: age, from: 'traveler', x: at.x, y: at.y }); }
  /* The first twelve are counted in G.S.met, six men and six women; next is the tick when another one is due. */
  function met() {
    var S = G.S;
    if (!S.met) {
      S.met = { m: 0, f: 0, next: 0 };
      everyone().forEach(function (p) { if (p.from === 'traveler' && S.met[p.sex] < 6) S.met[p.sex]++; });
    }
    return S.met;
  }
  function arrivalText(p) {
    var S = G.S, others = S.people.filter(function (q) { return q !== p; }), tired = others.filter(function (q) { return G.age(q) >= ADULT; }).sort(function (a, b) { return a.need.rest - b.need.rest; })[0], child = others.filter(function (q) { return G.age(q) >= 2 && G.age(q) < 12; })[0];
    var strong = TRAITS.slice().sort(function (a, b) { return p.trait[b] - p.trait[a]; })[0], season = G.date().season, first = !everyone().some(function (q) { return q !== p && q.from === 'traveler'; });
    var lines = first ? FIRST_ARRIVAL : G.chance(0.7) ? ARRIVES_WITH[p.gift].concat(ARRIVES_AS[strong]) : ARRIVALS;
    if (!tired) lines = lines.filter(function (l) { return String(l).indexOf('{tired}') < 0; });
    return sentence('arrive', lines, words(p, { p: p.name, last: SEASON[(season + 3) % 4], a_job: an(low(G.calling(p))), sky: S.sky && S.sky.kind, season: season, people: S.people.length, tired: tired && tired.name, child: child && child.name }));
  }
  function welcome(list, text) {
    var m = met();
    list.forEach(function (p) { if (m[p.sex] < 6) m[p.sex]++; });
    tell('arrive', text, list.map(function (p) { return p.id; }), true);
    list.forEach(function (p) { G.fx('puff', p.x, p.y - 0.2); say(p, 'ui_traveler'); });
    list.forEach(function (p) { G.emit('arrive', { p: p }); });
  }
  function arriveAlone(sex, age, who) {
    var p = stranger(sex, age, edge());
    if (who && drawnTo(who) === sex) p.drawn = who.sex;
    welcome([p], arrivalText(p));
    return p;
  }
  /* sex and whom they might come to love are both optional. */
  G.arrive = function (sex, forWhom) {
    G.S.lastGuest = G.S.tick;
    var who = one(forWhom) || (sex ? null : lonely()[0]) || null;
    return arriveAlone(sex || (who ? drawnTo(who) : G.chance(0.5) ? 'f' : 'm'), who ? G.clamp(G.age(who) + G.range(-4, 5), ADULT + 0.2, 46) : G.range(19, 28), who);
  };
  /* Two who came the whole way together, as friends or as a couple. */
  function arriveTogether(sexes, couple) {
    var at = edge(), age = G.range(20.2, 31), a = stranger(sexes[0], age, at), b = stranger(sexes[1], G.clamp(age + G.range(-5, 5), 20.2, 32), { x: G.wrapX(at.x + 0.7), y: at.y }), winters;
    a.bond[b.id] = b.bond[a.id] = couple ? 88 : 50;
    if (couple) {
      a.mate = b.id; b.mate = a.id; a.drawn = b.sex; b.drawn = a.sex; familyChanged();
      winters = G.int(1, Math.floor(Math.min(G.age(a), G.age(b))) - ADULT);           // a couple only since both were grown
    }
    welcome([a, b], sentence('arrive', couple ? ARRIVE_COUPLE : ARRIVE_FRIENDS, { p: a.name, q: b.name, n: NUMBER[winters] || winters, winters: winters }));
  }
  /* The twelve: from half a year after the first fire, one every few months, now and then two together. True while some are still to come.
     m.due: when the next one comes, on the calendar. */
  function newcomers() {
    var S = G.S, m = met(), left = 12 - m.m - m.f, need, first, second;
    if (left <= 0) return false;
    if (!m.due) {
      if (!known('campfire') && G.date().year < 3) return true;                       // by the third year they come even without smoke to follow
      m.due = G.inYears(G.range(0.37, 0.63));
    }
    if (G.cal() < m.due) return true;
    need = { f: 6 - m.f, m: 6 - m.m };
    function draw() { var sex = G.rnd() * (need.f + need.m) < need.f ? 'f' : 'm'; need[sex]--; return sex; }
    first = draw();
    if (left > 1 && left < 12 && G.chance(0.2)) {
      if (G.chance(0.5)) arriveTogether([first, draw()], false);
      else { second = G.chance(0.05) || !need[first === 'f' ? 'm' : 'f'] ? first : first === 'f' ? 'm' : 'f'; if (need[second]) arriveTogether([first, second], true); else arriveTogether([first, draw()], false); }
    } else arriveAlone(first, G.range(18.3, 31.8));
    m.due = G.inYears(G.range(0.75, 1.5) + (G.chance(0.25) ? G.range(0.25, 0.75) : 0));
    return true;
  }
  /* Everybody at home in the town that is being looked at. */
  function here() { return G.ownFolk ? G.ownFolk() : G.folk ? G.folk() : G.S.people; }
  /* Grown people, or almost, who have nobody here they could love, oldest first. */
  function lonely(from) {
    var S = G.S, singles = here().filter(function (p) { return G.age(p) >= ADULT - 1 && single(p); }), grown = singles.filter(function (p) { return G.age(p) >= ADULT; });
    return singles.filter(function (p) { return G.age(p) >= (from || 0) && G.age(p) < 46 && p.from !== 'garden' && !grown.some(function (q) { return suited(p, q); }); }).sort(function (a, b) { return a.born - b.born; });
  }
  /* Will there be a next generation without help from outside? */
  function hopeful() {
    var S = G.S, women = here().filter(function (p) { return p.sex === 'f' && G.age(p) >= ADULT && G.age(p) < LAST_CHILD; });
    return here().some(function (p) { return G.age(p) < ADULT || p.preg; }) || women.some(function (w) {
      var m = G.person(w.mate);
      return m ? m.sex === 'm' : here().some(function (q) { return G.age(q) >= ADULT && suited(w, q) && q.sex === 'm' && !q.mate; });
    });
  }
  /* Nobody stays where there is not enough to eat. */
  function hungry() { var c = G.comfort && G.comfort(); return !!c && c.food < 35; }
  function travelers() {
    if (G.S.pairs) return;                                                       // nobody comes from nowhere
    var S = G.S, last = -1e9, grownHere = false, space, waiting;
    if (S.people.length >= G.CROWD || hungry() || ((!G.hereTown || G.hereTown() === S.towns[0]) && newcomers())) return;
    here().forEach(function (p) {
      if (p.from === 'traveler') last = Math.max(last, p.arrived || 0);
      if (p.from === 'born' && G.age(p) >= ADULT - 1) grownHere = true;
    });
    if ((last > -1e9 && G.since(last) < 0.75) || (S.lastGuest && G.since(S.lastGuest) < 0.37) || S.people.length > G.CROWD * 0.78) return;       // the road is not that busy
    var first = !G.hereTown || G.hereTown() === S.towns[0]; if (!first && !here().length) return;          // nobody stops where there is no light in any window
    if (!hopeful()) {                                                      // the village would die out. The garden never does; elsewhere it is up to chance, and to those who might follow from home (js/49-yonder.js)
      if (first || S.towns.length < 2 ? G.chance(0.3) : G.rare(0.06)) { waiting = lonely().filter(function (p) { return G.age(p) < 42 && drawnTo(p) !== p.sex; }); G.arrive(waiting.length ? undefined : 'f', waiting[0]); }
      return;
    }
    space = room();
    if (!grownHere || !space || (G.law && G.law('shut'))) return;                // a law against strangers
    waiting = lonely(here().length < 15 ? 0 : PACE.wait);                // in a bigger village somebody may still grow up in time
    if (waiting.length && G.rare((G.law && G.law('open') ? 1.9 : 1) * (PACE.visit + PACE.more * Math.min(3, waiting.length - 1)) * Math.max(space, here().length < 26 ? Math.min(0.5, 9 / Math.max(1, here().length)) : 0))) G.arrive(undefined, waiting[0]);
  }

  /* ------------------------------------------------------------ one day in the life of the village, at dawn */
  /* 0..1, how much space, food and beds allow another person. The garden always has a little room for the first few. */
  function room() {
    var n = here().length, r = G.roomToGrow ? +G.roomToGrow() : 1;
    return G.S.people.length >= G.CROWD ? 0 : G.clamp(Math.max(isFinite(r) ? r : 1, (9 - n) / 12), 0, 1);
  }

  /* Children watch their parents, hair turns gray, beards come and go. */
  function birthday(p) {
    var a = G.age(p), look = p.look, S = G.S;
    if (Math.floor(a) === Math.floor(a - G.today().passed / C.YEAR)) return;
    if (a >= 5 && a < ADULT) {
      SKILLS.forEach(function (k) { p.skill[k] = round(Math.min(100, (p.skill[k] || 0) + G.lean(p, k) * (k === p.gift ? 1.1 : 0.35) * (G.law && G.townOf && G.law('school', G.townOf(p)) ? 1.4 : 1) * (G.custom && G.custom('ask', G.townOf(p)) ? 1.2 : 1)), 1); });
      [p.mom, p.dad].forEach(function (id) { var q = G.person(id); if (q && q.trade) p.skill[q.trade] = round(Math.min(100, (p.skill[q.trade] || 0) + 0.8), 1); });
    }
    if (p.sex === 'm' && a >= 20 && a < 60) { if (!look.beard && G.chance(0.05)) look.beard = 1; else if (look.beard && G.chance(0.03)) look.beard = 0; }
    if (look.hair < 6 && (a >= 60 || (a >= 42 && G.chance((a - 42) * 0.022)))) look.hair = 6;
    else if (look.hair === 6 && a >= 64 && G.chance((a - 62) * 0.03)) look.hair = 7;
    if (Math.floor(a) === ADULT && p.from === 'born' && !everyone().some(function (q) { return q !== p && origin(q) === 'born' && q.born <= p.born; })) {
      tell('note', p.name + ' is grown now, the first to grow up in this garden.', [p.id]);
    }
  }
  /* Every eight days old friendships thin out a little unless somebody tends them. Families and couples stay close. */
  function thinFriendships() {
    var people = G.S.people, f = people.length > 6 ? Math.max(0.15, Math.sqrt(G.share())) : 1;                // as slowly as they grow: see G.bond
    people.forEach(function (a, i) {
      people.slice(i + 1).forEach(function (b) {
        var v = a.bond[b.id];
        if (!v || a.mate === b.id || (a.from === 'garden' && b.from === 'garden') || G.related(a, b)) return;
        v = round(v * (1 - 0.1 * f) - 0.5 * f, 2);
        if (v > 1) a.bond[b.id] = b.bond[a.id] = v; else { delete a.bond[b.id]; delete b.bond[a.id]; }
      });
    });
  }

  function fallIll(p) {
    var S = G.S;
    p.sick = S.tick + G.int(2, 4) * C.DAY; p.helped = false;
    p.health = Math.max(12, Math.round(p.health - G.range(12, 26)));
    if (G.age(p) >= 60 || S.people.length < 12) tell('note', sentence('note', ILLS, words(p, { p: p.name, season: G.date().season })), [p.id]);
  }
  function sickness() {
    var S = G.S, season = G.date().season, weather = G.unhealthy ? G.unhealthy(season) : [1, 0.6, 1.4, 3][season], help = (1 + 0.06 * level('health')) * (G.law ? (G.law('water') ? 1.2 : 1) * (G.law('healers') ? 1.2 : 1) * (G.law('smoke') ? 1.1 : 1) : 1);
    here().slice().forEach(function (p) {
      var a = G.age(p);
      if (p.sick && p.sick <= S.tick) { p.sick = 0; p.helped = false; return; }
      if (p.sick) { if (a >= 62 && G.chance((0.025 + (a - 62) * 0.004) * (p.helped ? 0.4 : 1) / help)) G.die(p, season === 3 ? 'a winter cough' : 'a fever'); return; }
      if (G.rare(0.004 * weather * (a >= 60 ? 1.6 : a < 5 ? 1.3 : 1) * (1.3 - 0.6 * p.trait.hardy) * (p.health < 35 ? 1.6 : 1) / help)) fallIll(p);
    });
  }
  function oldAge() {
    var help = 1 + 0.06 * level('health');
    here().slice().forEach(function (p) {
      var a = G.age(p), year;
      if (a < 58) return;
      year = Math.min(0.97, 0.012 * Math.exp((a - 58) * 0.115) / help);
      if (G.chance(1 - Math.pow(1 - year, G.today().passed / C.YEAR))) G.die(p, 'old age');
    });
  }

  /* How well two characters go together, 0..1. */
  function harmony(a, b) { return 1 - TRAITS.reduce(function (n, k) { return n + Math.abs(a.trait[k] - b.trait[k]); }, 0) / TRAITS.length; }
  /* Everybody who is free notices one person more than the others, and when it is mutual they see a little more of each other. */
  function courting(singles) {
    var eye = singles.map(function (a) {
      var best = null, top = -1;
      singles.forEach(function (b) { var s; if (G.couldPair(a, b) && (s = (a.bond[b.id] || 0) + harmony(a, b) * 25) > top) { top = s; best = b; } });
      return best;
    });
    singles.forEach(function (a, i) { var b = eye[i]; if (b && a.id < b.id && eye[singles.indexOf(b)] === a) G.bond(a, b, 1.6 * (1 + few())); });
  }
  /* One couple a day at most, the closest two first: each gets a morning of its own. */
  function love() {
    var singles = here().filter(function (p) { return G.age(p) >= ADULT && single(p); }), top = LOVE, pair = null;
    courting(singles);
    singles.forEach(function (a, i) {
      singles.slice(i + 1).forEach(function (b) { var v = a.bond[b.id] || 0; if ((v > top || (v === top && !pair)) && G.couldPair(a, b)) { top = v; pair = [a, b]; } });
    });
    if (pair) become(pair[0], pair[1]);
  }
  function become(a, b) {
    var S = G.S, two, old = G.age(a) >= 50 && G.age(b) >= 50, again = [a, b].filter(function (p) { return G.kin(p).partner; }), d;
    function fresh(p) { return p.from === 'traveler' && G.since(p.arrived || 0) < 5; }
    a.mate = b.id; b.mate = a.id;
    a.bond[b.id] = b.bond[a.id] = Math.max(70, a.bond[b.id] || 0);
    familyChanged();
    two = again.length === 1 ? [again[0], again[0] === a ? b : a] : fresh(a) && !fresh(b) ? [b, a] : fresh(b) && !fresh(a) ? [a, b] : G.shuffle([a, b]);     // who the sentence starts with
    d = { a: two[0].name, b: two[1].name, n: Math.floor(G.age(two[0])), people: S.people.length, season: G.date().season, stranger: fresh(two[1]) && !fresh(two[0]) };
    tell('love', sentence('love', a.from === 'garden' && b.from === 'garden' ? FIRST_LOVE : again.length ? LOVES_AGAIN : old ? LATE_LOVES : LOVES, d), [a.id, b.id], true);
    [a, b].forEach(function (p) { hearts(p); say(p, 'ui_heart'); });
    G.fx('heart', G.wrapX(a.x + G.dx(a.x, b.x) / 2), (a.y + b.y) / 2 - 1.5);
    G.emit('love', { a: a, b: b });
  }

  /* 0..1: fed, rested and in fair spirits. */
  function content(p) {
    var n = p.need, sum = 0, k;
    for (k in n) sum += n[k];
    return p.sick || p.health < 35 ? 0 : G.clamp((sum / 6 - 30) / 25, 0, 1);
  }
  /* A village with few children wishes for more, and one with many has its hands full. This keeps the generations even: growth is
     slow, and when space runs out births thin instead of stopping for thirty years and leaving a village of old people. */
  function wishes(space) {
    var n = here().length, young = 0, pull;
    here().forEach(function (p) { if (G.age(p) < ADULT) young++; if (p.preg) { young++; n++; } });
    pull = G.clamp(Math.pow(n * (PACE.young + PACE.room * space + fresh(n) * Math.min(1, space * 1.5)) / Math.max(young, 1), PACE.pull), 0.05, 6);
    return 1 + (pull - 1) * G.clamp((n - 7) / 7, 0, 1);                                // the first few families are left to themselves
  }
  /* A young town has many children. It passes when the town has grown up. And where a table has half emptied because some have left to found another town, they want to hear children again: js/49-yonder.js */
  function fresh(n) { var t = G.hereTown && G.hereTown(), S = G.S, left; if (!t || !S.towns.length) return 0; left = t.sent === undefined ? 0 : PACE.again * G.clamp(1.6 - (G.cal() - t.sent) / C.DAY / C.YEAR / 14, 0, 1) * G.clamp((24 - n) / 8, 0, 1); if (t === S.towns[0]) return left; return Math.max(left, PACE.fresh * G.clamp((PACE.first30 + 20 - G.since(t.founded || 0)) / 20, 0, 1) * G.clamp((26 - n) / 8, 0, 1)); }
  /* Couples who might have a child: she is 18 to 43, the last birth is far enough back, and they still wish for one. */
  function expecting() {
    var S = G.S, n = few(), space = Math.max(room(), (hungry() ? 0.3 : 0.5) * n), village = Math.max(wishes(space), n) * (!G.law ? 1 : G.law('many') ? 1.35 : G.law('few') ? 0.45 : 1);
    here().forEach(function (w) {
      var m = w.sex === 'f' && w.mate && !w.preg ? G.person(w.mate) : null, a = G.age(w), kids, chance;
      if (!m || m.sex !== 'm' || a < ADULT || a > LAST_CHILD || G.age(m) < ADULT) return;
      if (typeof w.lastBirth === 'number' && G.since(w.lastBirth) < 1.75 - 0.6 * n) return;
      kids = Math.max(w.kids.length, m.kids.length);
      if (kids >= Math.max(Math.round(((w.wish || 4) + (m.wish || 4)) / 2), Math.round(8 * n))) return;
      chance = w.from !== 'garden' ? 1.08 * PACE.child * (PACE.turn[kids] || 0.3) * G.clamp((a - 16) / 7, 0.3, 1) :      // most young couples take their time
        kids ? PACE.first / 2 : PACE.first;                                            // the garden was waiting for this one
      if (n) chance = Math.max(chance, 0.15 * n);                                                                          // so much room, and so few voices in it
      if (w.hope > G.cal() || m.hope > G.cal()) { chance *= 5; space = Math.max(space, 0.7); }                             // they have talked about it: js/44-hints.js
      if (G.rare(Math.min(0.3, chance * space * village * content(w) * content(m)))) begin(w, m);
    });
  }
  function begin(w, m) {
    var S = G.S, s = littleOne(w, []), due = G.inYears(0.75), ever = !everyone().some(function (p) { return origin(p) === 'born'; });
    w.preg = { due: due, dad: m.id }; if (G.chance(PACE.twins)) w.preg.n = 2; else w.preg.n = 1;
    tell('note', sentence('note', ever && S.people.length === 2 ? FIRST_EXPECTING : ever && S.pairs ? PAIR_EXPECTING : EXPECTING, { m: w.name, d: m.name, s: s && s.name, sibling: s && (s.sex === 'f' ? 'sister' : 'brother'), due: SEASON[G.dateAt(due).season], people: S.people.length }), [w.id, m.id]);
    hearts(w); say(w, 'ui_heart');
  }

  G._.begin = begin;                                                        // js/41-dawn.js
  G._.people = { pace: PACE, related: related, folk: folk };                // for tests and tuning

  G.peopleDaily = function () {
    var S = G.S;
    S.people.slice().forEach(birthday);
    if (G.date().days % 8 === 0) thinFriendships();
    S.people.slice().forEach(function (p) { if (p.preg && p.preg.due <= G.cal() && !p.at) { if (G.enterTown && G.townOf) G.enterTown(G.townOf(p)); G.birth(p); } });
    (G.enterTown ? S.towns.slice() : [null]).forEach(function (t) {
      if (t) G.enterTown(t);
      sickness(); oldAge(); love(); expecting(); travelers();
    });
    if (G.enterTown) G.enterTown(S.towns[0]);
    lookAtTrades();
  };
})();
