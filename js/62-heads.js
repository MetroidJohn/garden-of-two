/* Garden of Two — the heads of the people and their portraits. js/62-figure.js says what can be seen of somebody, js/62-people-art.js hangs the head on the body.

   The heads of the figures: G._.head(v, view, o) and G._.headBack(v, view, o), as design/ART.md has it under "People". Both are {ox, oy, r: rows} in letters of the palette, without a line; the joint
   (ox, oy) is the middle of the neck on the first row of the trunk. headBack is what falls behind the trunk, or null, with the same joint.
     v      G._.seen(p, stage)
     view   0 toward us, 1 away, 2 to the left, 3 to the right
     o      eyes 'open', 'shut', 'happy' · mouth 0, 1 · nod -1 down, 0, 1 up · ribbon: the sign of a group or its three tones
            swing: where loose hair, beards and the ends of ribbons and scarves hang, -1 to the left of the picture, 0 straight down, 1 to the right
   Layers from back to front: what falls behind, face, beard, hair, eyes, spectacles, hat, ribbon, scarf.

   The portraits: G._.portraitArt(p), 48 x 48 for somebody's card, G._.faceArt(p), 20 x 20 for lists; both carry a film (js/60-art.js) and blink, breathe, look aside and smile. G._.portraitPx(p, s) and
   G._.facePx(p, s) are single pictures as G.Px. Besides what can be seen of them everywhere a portrait shows what they are like (G._.moodOf) and how they are right now: asleep, ill, wounded, in mourning, dancing, talking.
   Sheets to look at: node tools/sheet.js heads out.png, node tools/sheet.js faces out.png scale=3 seed=2.

   The heads first. Every layer is rows of letters, three views side by side: toward us, away, to the left. The view to the right is the one to the left turned around and lit anew, because the light stays where it is.
     hair   h plain · i in the light, H in the shade · j and G the same, but only when they look to the right · X in the shade both ways · D deep · T what ties it together, t the same where it only shows in the colors of a group
     skin   l light · s plain · d in the shade · b the cheek · m the mouth
   All of them are 15 wide with the joint in column 7. The rows count from the top of a head without hair. */
(function () {
  'use strict';
  var B = G._.brush, W = 15, MID = 7;
  function cut(text) { return text.trim().split('\n').reduce(function (v, line) { line.trim().split(/\s+/).forEach(function (r, i) { (v[i] = v[i] || []).push(r); }); return v; }, []); }
  /* A layer: the row it begins with, its three views, and how many of its rows stay where they are when the rest swings. */
  function layer(y, text, firm) { return { y: y, v: cut(text), firm: firm === undefined ? 1 : firm }; }

  /* ================================================================ faces. Grown heads stand on row 8, children's on row 9, babies' on row 7 */
  var FACE = {
    grown: layer(1, `
      .....sssss..... .....sssss..... .....sssss.....
      ....lssssss.... ....lssssss.... ....lsssss.....
      ....lsssssd.... ....lsssssd.... ....lsssss.....
      ....ssssssd.... ....lsssssd.... ....ssssssd....
      ....sssssdd.... ....sssssdd.... ....lsssssd....
      ....dbsssbd.... .....ssssd..... ....sbsssd.....
      .....dsmsd..... .....ddddd..... .....smdd......
      ......sdd...... ......ddd...... ......ddd......`),
    young: layer(1, `
      .....ssss...... .....ssss...... .....ssss......
      ....ssssss..... ....ssssss..... ....sssss......
      ....lsssss..... ....lsssss..... ....lssss......
      ....lssssd..... ....lssssd..... ....lsssss.....
      ....sssssd..... ....lssssd..... ....sssssd.....
      ....sssssd..... ....sssssd..... ....lssssd.....
      ....sbssbd..... ....sssssd..... ....sbssbd.....
      .....smsd...... .....dddd...... .....smdd......
      ......dd....... ......dd....... ......dd.......`)
  };
  /* Where the eyes are, upper row: [columns toward us], [columns to the left], row. */
  var EYE = { grown: [[6, 8], [5, 7], 4], young: [[5, 8], [5, 7], 5], baby: [[5, 8], [5, 7], 3] };

  /* ================================================================ hair. on: over the face. front: loose, before the shoulders. back: loose, behind the trunk, one layer or three: blown to the left, straight down, to the right */
  var HAIR = { f: [], m: [], girl: [], boy: [] };
  function hair(who, on, more) { HAIR[who].push(Object.assign({ on: on }, more)); }

  /* her 0: a bob with a fringe */
  hair('f', layer(0, `
    .....hhhhh..... .....hhhhh..... .....hhhhh.....
    ....hiihhhh.... ....hiihhhh.... ....hiihhjH....
    ...hiihhhhhH... ...hiihhhhhH... ...hiihhhjhH...
    ...hihhhhHhH... ...hihhhhhhH... ...hhhHhhhhH...
    ...hh.....hH... ...hhhhhhhhH... ...H....hhhH...
    ...hh.....hH... ...hhhihhhhH... ........hhhH...
    ...hh.....hH... ...hhhhhhhhH... ........hhhH...`), {
    front: layer(7, `
      ...hhH...HhH... ...hhhHhhHhH... ........hhhH...
      ...HHH...HHH... ...HHHHHHHHH... ........HHH....`, 0) });
  /* her 1: long and loose, parted in the middle */
  hair('f', layer(0, `
    .....hhhhh..... .....hhhhh..... .....hhhhh.....
    ....hihHhhh.... ....hihHhhh.... ....hiihhjH....
    ...hiihHhhhH... ...hiihHhhhH... ...hiihhhjhH...
    ...hih...hhH... ...hihhHhhhH... ...hhhhhhhhH...
    ...hh.....hH... ...hhhhHhhhH... ...h....hhhH...
    ...hh.....hH... ...hhhhhhhhH... ........hhhH...
    ...hh.....hH... ...hihhhhhhH... ........hhhH...
    ...hh.....hH... ...hihhhhhhH... ........hhhH...`), {
    front: layer(8, `
      ...hih...hhH... ...hihhhhhhH... ........hhhH...
      ...hih...hhH... ...hihhhhhhH... ........Hhh....
      ...Hhh...hhH... ...hhhhhhhHH... .........hh....
      ....hH...hH.... ...HhhhHhhHH... .........H.....
      ....H.....H.... ....HhH.HHH.... ...............
      ............... .....H...H..... ...............`),
    back: layer(6, `
      ....DDDDDDD.... ............... ...............
      ....DDDDDDD.... ............... .........hhH...
      ....DDDDDDD.... ............... .........hhhH..
      ....DDDDDDD.... ............... .........hihH..
      ............... ............... .........hihH..
      ............... ............... .........hhhH..
      ............... ............... .........HhH...
      ............... ............... ..........H....`) });
  /* her 2: two braids */
  hair('f', layer(0, `
    .....hhhhh..... .....hhhhh..... .....hhhhh.....
    ....hihHhhh.... ....hihHhhh.... ....hiihhjH....
    ...hiihHhhhH... ...hiihHhhhH... ...hiihhhjhH...
    ...hih...hhH... ...hihhHhhhH... ...hhhhhhhhH...
    ...hh.....hH... ...hhhhHhhhH... ...h....hhhH...
    ...hH.....hH... ...hhhhHhhhH... ........hhhH...
    ...hH.....hH... ....hhH.hhH.... ........HhH....
    ...hiH...Hhi... ............... ........H......`), {
    front: layer(7, `
      ...hi.....hi... ....hi...hi.... .........hi....
      ...iH.....iH... ....iH...iH.... .........iH....
      ...hi.....hi... ....hi...hi.... .........hi....
      ...iH.....iH... ....iH...iH.... .........iH....
      ...TT.....TT... ....hi...hi.... .........TT....
      ...hH.....hH... ....iH...iH.... .........hH....
      ...H.......H... ....TT...TT.... .........H.....
      ............... ....hH...hH.... ...............
      ............... ....H.....H.... ...............`) });
  /* her 3: a high bun */
  hair('f', layer(-3, `
    ......hhh...... ......hhh...... ........hhh....
    .....hihhH..... .....hihhH..... .......hihhH...
    .....hhhHH..... .....hhhHH..... .......hhhHH...
    ......TTT...... ......TTT...... .....hhTThH....
    .....hihhh..... .....hihhh..... ....hiihjhH....
    ....hihihhh.... ....hihihhH.... ....ihhhhjhH...
    ....ihhhhhH.... ....ihhihhH.... ....H..hhhhH...
    ....H.....H.... ....hhhhhhH.... ........hhHH...
    ............... ....HhhhhHH.... .........HH....
    ............... .....HHHHH..... ...............`));
  /* her 4: a high ponytail */
  hair('f', layer(-1, `
    ......hhh...... ......hhh...... .....hhhh......
    .....hhhTTh.... .....hTTTh..... ....hiihhjTT...
    ....hiihhhh.... ....hihihhh.... ...hiihhhjhH...
    ...hiihhhhH.... ...hihHhiHhH... ...hihhhhhH....
    ...hhhhhH.H.... ...hhHhiihHH... ...hhH.hhhH....
    ...hhH....H.... ...hhHhihhHH... ...h....hhH....
    ...hH.......... ....hHhihhH.... .........hH....
    ............... .....HhihhH.... .........H.....`), {
    tail: true,
    front: layer(7, `
      ............... .....hihhH..... ...............
      ............... .....hihhH..... ...............
      ............... ......hihH..... ...............
      ............... ......hhH...... ...............
      ............... ......hH....... ...............
      ............... .......H....... ...............`),
    back: [layer(-2, `
      ...........h.... ............... ............hh...
      ..........hihH.. ............... ...........hihH..
      ...........hhH.. ............... ............hihH.
      ............hhH. ............... ............hihH.
      ............hhH. ............... ............hhhH.
      ............hhH. ............... ............hhH..
      ...........hhH.. ............... ...........hhhH..
      ...........hhH.. ............... ...........hhH...
      ...........hH... ............... ...........hH....
      ...........H.... ............... ...........H.....`), layer(-2, `
      ..........hh.... ............... ............hh...
      .........hiihH.. ............... ...........hiihH.
      ...........hihH. ............... .............hihH
      ............hihH ............... .............hihH
      ............hihH ............... .............hhhH
      ............hhhH ............... .............hhhH
      ............hhH. ............... .............hhH.
      ............hhH. ............... .............hH..
      ............hH.. ............... .............H...
      ............H... ............... ...............`), layer(-2, `
      ..........hhh... ............... ............hhhh.
      .........hiihhH. ............... ...........hiihhH
      .............hhH ............... ..............hihH
      ..............hhH ............... ...............hhH
      ..............hihH ............... ...............hhH
      ..............hhhH ............... ...............hhH
      ...............hhH ............... ...............hH.
      ...............hH. ............... ...............H..
      ...............H.. ............... ...............`)] });
  /* her 5: a big cloud of curls */
  hair('f', layer(-2, `
    ....hhh.hhh.... ....hhh.hhh.... ....hhh.hhh....
    ..hhihhhhhhhh.. ..hhihhhhhhhh.. ..hhihhhhjhhh..
    ..hiihhihhhhH.. ..hiihhihhhhH.. ..hiihhhjhhhH..
    .hihhihhhhhhhH. .hihhihhhhhhhH. .hihhihhhhjhhH.
    .hhihhhhhhhhhH. .hhihhhhihhhhH. .hhihhhhhhhjhH.
    .hhhhHhhHhhhHH. .hhhhhhhhhhhHH. ..hhhHhhhhhhHH.
    .hhH......HhHH. .hhihhhhhhhhHH. ..h.....hhhhHH.
    ..hh......hhH.. .hhhhhhhHhhhH.. ........HhhhH..
    ..hhH.....hHH.. ..hhhHhhhhHHH.. ........hhhHH..
    ..HHhH...HHH... ..HHhhhHhHHH... .........HhH...
    ............... ....HH.HHH..... ...............`));

  /* his 0: short and tousled */
  hair('m', layer(-1, `
    ......h..h..... ......h..h..... .......h.h.....
    ....hhhhhhh.... ....hhhhhhh.... ....hhhhhhh....
    ....iihhhhhH... ...hiihhhhhH... ...hiihhhjhH...
    ...hihhhhhhH... ...hihhhhhhH... ...hihhhhhjHH..
    ...hhH.hH.hH... ...hhhhhhhhH... ...h.HhHhhhH...
    ....H.....H.... ....hhhhhhH.... ........hhHH...
    ............... ....hhHhhHH.... ........HhH....
    ............... .....H.HH...... .........H.....`));
  /* his 1: a side parting, swept up into a wave */
  hair('m', layer(-1, `
    .......hhhh.... .....hhhh...... .....hhhh......
    .....hiiihhH... ....hiiihhh.... ....hiihhhh....
    ....hiihhhhhH.. ...hiihhhhhH... ...hiihhhjhH...
    ....hhhhhhhhH.. ...hhhhhhhhH... ...hhhhhhhjH...
    ....h.HHhhhH... ...hhhhhhhhH... ...HHHHhhhhH...
    ....H.....HH... ....hhhhhhH.... ........hhHH...
    ............... ....hhhhhHH.... ........HhH....
    ............... .....HHHHH..... .........H.....`));
  /* his 2: a loose mane down to the shoulders */
  hair('m', layer(0, `
    .....hhhhh..... .....hhhhh..... .....hhhhh.....
    ....hiihHhh.... ....hiihHhh.... ....hiihhjH....
    ...hiihhHhhH... ...hiihhHhhH... ...hiihhhjhH...
    ...hih...HhH... ...hihhhHhhH... ...hhhhhhhhH...
    ..hhhH....hhH.. ..hhhhhhHhhhH.. ...hH...hhhhH..
    ..hihH....hhH.. ..hhihhhhhhhH.. ........hhhhH..
    ..hhh.....hhH.. ..hhihhhhhhhH.. ........hhhhH..`), {
    front: layer(7, `
      ..hhhH...HhhH.. ..hhhhhhhhhHH.. ........hhhhH..
      ..HhhH...HhH... ..HhhhhhhhHH... .........hhHH..
      ...HH.....HH... ...HhhHhhHH.... .........hHH...
      ............... ....HH.HHH..... ...............`),
    back: layer(6, `
      ....DDDDDDD.... ............... .........hhhH..
      ....DDDDDDD.... ............... .........hhhH..
      ....DDDDDDD.... ............... .........hhHH..
      ............... ............... .........HHH...`) });
  /* his 3: a mop of curls */
  hair('m', layer(-1, `
    .....hh.hhh.... .....hh.hhh.... .....hh.hhh....
    ...hhihhhhhhh.. ...hhihhhhhhh.. ...hhihhhjhhh..
    ..hhiihhihhhhH. ..hhiihhihhhhH. ..hhiihhhhjhhH.
    ..hihhhhhhhhhH. ..hihhhhhhhhhH. ..hihhhhhhhjhH.
    ..hhHhhHhhHhHH. ..hhhhihhhhhHH. ..hhHhhHhhhhHH.
    ...hH.....HhH.. ...hhhhhhhhhH.. ........hhhHH..
    ............... ...hhhhhHhhH... ........HhhH...
    ............... ....HHhHHHH.... .........HH....`));
  /* his 4: a topknot over short sides */
  hair('m', layer(-3, `
    ......hhh...... ......hhh...... ........hhh....
    .....hihhH..... .....hihhH..... .......hihhH...
    ......hHH...... ......hHH...... ........hHH....
    ......TTT...... ......TTT...... ......hhTT.....
    .....hihih..... .....hihih..... ....hiihjhH....
    ....HihhhhX.... ....HihhhhX.... ....ihhhhhXH...
    ....XHHHHHX.... ....XXhhhXX.... ....HHHXXXXX...
    ....X.....X.... ....XXXhXXX.... ........XXXX...
    ............... ....XXXXXXX.... .........XX....
    ............... .....XXXXX..... ...............`));
  /* his 5: cropped close */
  hair('m', layer(0, `
    .....hhhhh..... .....hhhhh..... .....hhhhh.....
    ....hiihhhH.... ....hiihhhH.... ....hiihhjH....
    ....ihhhhhH.... ....ihhhhhH.... ....ihhhhhhH...
    ....H.....H.... ....hhhhhhH.... ....H...hhHH...
    ............... ....hhhhhHH.... .........HH....
    ............... ....HhhhHHH.... ...............
    ............... .....HHHHH..... ...............`));

  /* the girls. 0: a bob */
  hair('girl', layer(0, `
    .....hhhh...... .....hhhh...... .....hhhhh.....
    ....hiihhh..... ....hiihhh..... ....hiihhjH....
    ...hiihhhhH.... ...hiihhhhH.... ...hiihhhjH....
    ...hihhhhhH.... ...hihhhhhH.... ...hihhhhhH....
    ...hhHhhHhH.... ...hhhhhhhH.... ...hHhHhhhH....
    ...h......H.... ...hhhihhhH.... ........hhH....
    ...h......H.... ...hhhhhhhH.... ........hhH....`), {
    front: layer(7, `
      ...hhH..HhH.... ...hhhHhHhH.... .......hhhH....
      ...HHH..HHH.... ...HHHHHHHH.... .......HHH.....`, 0) });
  /* 1: long and loose */
  hair('girl', layer(0, `
    .....hhhh...... .....hhhh...... .....hhhhh.....
    ....hihhhh..... ....hihhhh..... ....hiihhjH....
    ...hiihHhhH.... ...hiihHhhH.... ...hiihhhjH....
    ...hihH.hhH.... ...hihhHhhH.... ...hhhhhhhH....
    ...hh....hH.... ...hhhhHhhH.... ...hH...hhH....
    ...h......H.... ...hhihhhhH.... ........hhH....
    ...h......H.... ...hhihhhhH.... ........hhH....
    ...hh....hH.... ...hhihhhhH.... ........hhH....`), {
    front: layer(8, `
      ...hh....hH.... ...hhihhhhH.... ........hhH....
      ...hhH..hhH.... ...hhhhhhHH.... ........Hh.....
      ...HhH..hHH.... ...HhhHhhHH.... ........H......
      ....H....H..... ....HH.HHH..... ...............`),
    back: layer(7, `
      ....DDDDDD..... ............... ........hhhH...
      ....DDDDDD..... ............... ........hhhH...
      ....DDDDDD..... ............... ........hhhH...
      ............... ............... .........hHH...
      ............... ............... ..........H....`) });
  /* 2: two short braids that stick out */
  hair('girl', layer(0, `
    .....hhhh...... .....hhhh...... .....hhhhh.....
    ....hihHhh..... ....hihHhh..... ....hiihhjH....
    ...hiihHhhH.... ...hiihHhhH.... ...hiihhhjH....
    ...hihH.hhH.... ...hihhHhhH.... ...hhhhhhhH....
    ...hh....hH.... ...hhhhHhhH.... ...hH...hhH....
    ...h......H.... ...hhhhHhhH.... ........hhH....
    ............... ....hhH.hH..... .........H.....`), {
    front: layer(6, `
      ..TT......TT... ..TT......TT... .........TT....
      .hih......hih.. .hih......hih.. .........hih...
      .Hh........hH.. .Hh........hH.. ..........hhH..
      .H..........H.. .H..........H.. ...........HH..`) });
  /* 3: two little buns */
  hair('girl', layer(-2, `
    ...hh....hh.... ...hh....hh.... .....hh..hh....
    ..hihH..hihH... ..hihH..hihH... ....hihHhihH...
    ..HhHhhhHhHH... ..HhHhhhHhHH... ....HhHhhhHH...
    ....tihHht..... ....tihHht..... ....hiihhtH....
    ...hiihHhhH.... ...hiihHhhH.... ...hiihhhhH....
    ...hhH..HhH.... ...hhhhHhhH.... ...hhhHhhhH....
    ...H......H.... ...hhhhHhhH.... ...H....hhH....
    ............... ....hhhHhH..... .........H.....
    ............... .....HHHH...... ...............`));
  /* 4: a bouncy ponytail */
  hair('girl', layer(-1, `
    ......hh....... ......hh....... .....hhh.......
    .....hhTTh..... .....hTTh...... ....hiihTT.....
    ....hiihhh..... ....hihihh..... ...hiihhjH.....
    ...hiihhhH..... ...hihHhiHH.... ...hihhhhhH....
    ...hhhhhhhH.... ...hhHhiihH.... ...hhhhhhhH....
    ...hhH...HH.... ...hhHhihhH.... ...hhH..hhH....
    ...h......H.... ...hhHhihhH.... ...h.....hH....
    ............... ....hHhhhH..... .........H.....
    ............... .....HhhH...... ...............`), {
    tail: true,
    front: layer(8, `
      ............... .....hhhH...... ...............
      ............... ......hhH...... ...............
      ............... ......hH....... ...............
      ............... ......H........ ...............`),
    back: [layer(-2, `
      .........h.... ............... ..........hh...
      ........hihH.. ............... .........hihH..
      ..........hhH. ............... ...........hhH.
      ...........hH. ............... ...........hhH.
      ...........hH. ............... ...........hhH.
      ..........hhH. ............... ...........hH..
      ..........hH.. ............... ..........hhH..
      ..........H... ............... ..........hH...`), layer(-2, `
      .........hh.... ............... ..........hh...
      ........hiihH.. ............... .........hiihH.
      ...........hhH. ............... ............hihH
      ...........hihH ............... ............hihH
      ...........hhhH ............... ............hhhH
      ...........hhH. ............... ............hhH.
      ...........hH.. ............... ............hH..
      ...........H... ............... ............H...`), layer(-2, `
      .........hhh... ............... ..........hhhh.
      ........hiihhH. ............... .........hiihhH
      ............hhH ............... .............hihH
      ............hihH ............... ..............hhH
      .............hhH ............... ..............hhH
      .............hhH ............... ..............hH.
      .............hH. ............... ..............H..`)] });
  /* 5: two puffs */
  hair('girl', layer(-3, `
    ..hhh....hhh... ..hhh....hhh... ........hhh....
    .hihhH..hihhH.. .hihhH..hihhH.. ...hhh.hihhH...
    .hhhhH..hhhhH.. .hhhhH..hhhhH.. ..hihhhhhhhhH..
    .HhhHhhhhhhHH.. .HhhHhhhhhhHH.. ..HhhHhhhhhHH..
    ..HHhihHhhHH... ..HHhihHhhHH... ...HHiihthHH...
    ....iihHhhh.... ....iihHhhh.... ....iihhhjH....
    ...hihhHhhH.... ...hihhHhhH.... ...hihhhhhH....
    ...hHHHHHhH.... ...hhhhHhhH.... ...hhHHhhhH....
    ...H......H.... ...hhhhHhhH.... ...H....hhH....
    ............... ....HhhHhH..... .........H.....
    ............... .....HHHH...... ...............`));

  /* the boys. 0: tousled */
  hair('boy', layer(-1, `
    ......h..h..... ......h..h..... ......h.h......
    ....hhhhhh..... ....hhhhhh..... ....hhhhhh.....
    ....iihhhhH.... ...hiihhhhH.... ...hiihhjhH....
    ...hihhhhhHH... ...hihhhhhHH... ...hihhhhjHH...
    ...hhhhhhhhH... ...hhhhhhhhH... ...hhhhhhhhH...
    ...hHhhHhHH.... ...hhhhhhhH.... ...hHhHhhhH....
    ....H.....H.... ...hhhhhhhH.... .........hH....
    ............... ....hHhhHH..... .........H.....
    ............... .....H.H....... ...............`));
  /* 1: a side parting */
  hair('boy', layer(-1, `
    .......hhh..... ....hhh........ .....hhh.......
    .....hiiihh.... ....hiihhh..... ....hiihhh.....
    ....hiihhhhH... ...hiihhhhH.... ...hiihhjhH....
    ...hhhhhhhhH... ...hhhhhhhH.... ...hhhhhhjH....
    ...hhHhhhhhH... ...hhhhhhhH.... ...hhhhhhhH....
    ...hH..HHhH.... ...hhhhhhhH.... ...HHH.hhhH....
    ...H......H.... ...hhhhhhHH.... .........HH....
    ............... ....hhhhHH..... .........H.....
    ............... .....HHHH...... ...............`));
  /* 2: shaggy */
  hair('boy', layer(0, `
    .....hhhh...... .....hhhh...... .....hhhhh.....
    ....hiihhh..... ....hiihhh..... ....hiihhjH....
    ...hiihhhhH.... ...hiihhhhH.... ...hiihhhjH....
    ..hhihhhhhHH... ..hhihhhhhHH... ..hhihhhhhHH...
    ..hhhHhHhhhH... ..hhhhhhhhhH... ..hhHhhhhhhH...
    ..hh......hH... ..hhihhhhhhH... ..h.....hhhH...
    ..hh......hH... ..hhihhhhhhH... ........hhhH...`), {
    front: layer(7, `
      ..hhH....HhH... ..hhhhhhhhHH... ........hhHH...
      ...HH....HH.... ..HhHhhHhHH.... ........hHH....
      ............... ...H.HH.HH..... .........H.....`) });
  /* 3: curls */
  hair('boy', layer(-1, `
    .....hh.hh..... .....hh.hh..... .....hh.hh.....
    ...hhihhhhhH... ...hhihhhhhH... ...hhihhhjhH...
    ..hhiihhihhhH.. ..hhiihhihhhH.. ..hhiihhhhjhH..
    ..hihhhhhhhhH.. ..hihhhhhhhhH.. ..hihhhhhhhhH..
    ..hhhhihhhhHH.. ..hhhhihhhhHH.. ..hhhhihhhhHH..
    ..HhHhhHhHhH... ..hhhhhhhhhH... ..HhHHhhhhhH...
    ...H......HH... ...hhhhhhhHH... ........hhHH...
    ............... ...HhhhhHhH.... ........HhH....
    ............... ....HHhHHH..... .........H.....`));
  /* 4: a tuft tied on top */
  hair('boy', layer(-3, `
    ......hhH...... ......hhH...... ........hhH....
    .....hihhH..... .....hihhH..... .......hihhH...
    ......hhH...... ......hhH...... ........hhH....
    .....hTTh...... .....hTTh...... .....hhhTT.....
    ....hihihh..... ....hihihh..... ....hiihhjH....
    ...hihhhhhX.... ...hihhhhhX.... ...hihhhhhX....
    ...hhHhhHhX.... ...hhhhhhhX.... ...hhHhhhXX....
    ...X......X.... ...XhhhhhXX.... ...X....XXX....
    ............... ...XXhhhXXX.... .........XX....
    ............... ....XXXXXX..... ...............
    ............... .....XXXX...... ...............`));
  /* 5: cropped close */
  hair('boy', layer(0, `
    .....hhhh...... .....hhhh...... .....hhhh......
    ....hiihhh..... ....hiihhh..... ....hiihjhH....
    ...hihhhhhH.... ...hihhhhhH.... ...hihhhhhH....
    ...hhhhhhhH.... ...hhhhhhhH.... ...hhhhhhhH....
    ...H.HHHH.H.... ...hhhhhhhH.... ...HHHH.hhH....
    ............... ...hhhhhhHH.... .........HH....
    ............... ....HhhHHH..... ...............
    ............... .....HHHH...... ...............`));
  /* An old man whose hair was cropped has a bare head by now, with a wreath of white around it. */
  var BARE = { on: layer(0, `
    .....sssss..... .....sssss..... .....sssss.....
    ....llsssss.... ....llsssss.... ....llsssss....
    ....lllsssd.... ....lllsssd.... ....llssssd....
    ............... ....hssssdH.... ....lsssssdh...
    ....h.....H.... ....hhhhhhH.... .........hhH...
    ....H.....H.... ....hhhhhHH.... ........hhhH...
    ............... ....HhhhHHH.... ........HhH....`) };
  /* The youngest have a wisp, whatever becomes of it later. */
  var WISP = layer(-1, `
    .......hh...... .......hh...... .......hh......
    ......hiH...... .....hihH...... .....hihH......
    ....hhihhh..... ....hhihhH..... ....hhihhH.....
    ............... ....hhhhhH..... .......hhH.....
    ............... .....hhHH...... ........H......`);
  FACE.baby = layer(0, `
    .....sssss..... .....sssss..... .....sssss.....
    ....lsssssd.... ....lsssssd.... ....lsssssd....
    ....lsssssd.... ....lsssssd.... ....lsssssd....
    ....lsssssd.... ....lsssssd.... ....lsssssd....
    ....sssssss.... ....ssssssd.... ....ssssssd....
    ....sbsmsbd.... ....ssssssd.... ....sbssbsd....
    .....sssdd..... .....ssddd..... .....smsdd.....`);

  /* ================================================================ beards. They hang over the trunk */
  var BEARD = {
    adult: layer(5, `
      ....h.....H.... ............... ........H......
      ....h.....H.... ............... .......hhH.....
      ....hhhhhHH.... ............... ....hhhhhH.....
      .....hhhHH..... ............... ....hhhHH......
      ......HHH...... ............... .....HHH.......`),
    elder: layer(5, `
      ....h.....H.... ............... ........H......
      ....h.....H.... ............... .......hhH.....
      ....hihhhhH.... ............... ....hihhhH.....
      ....hihhhHH.... ............... ....hihhHH.....
      .....hihhH..... ............... .....hhhH......
      .....hhhHH..... ............... .....hhHH......
      ......hHH...... ............... ......HH.......
      .......H....... ............... ......H........`)
  };

  /* ================================================================ hats: 1 light, 2 plain, 3 shade, 4 deep, 5 6 7 the band. Hair above row `cut` is under them */
  function hat(cut, y, text) { var l = layer(y, text); l.cut = cut; return l; }
  var HAT = {
    hat: {
      grown: hat(3, -2, `
        .....11222..... .....11222..... .....11222.....
        ....1122223.... ....1122223.... ....1122223....
        ....1222233.... ....1222233.... ....1222233....
        ....5666667.... ....5666667.... ....5666667....
        .1112222222223. .1112222222223. .1112222222223.
        ..34444444443.. ..33333333333.. ..34444444333..`),
      young: hat(4, -1, `
        .....1122...... .....1122...... .....1122......
        ....112223..... ....112223..... ....112223.....
        ....122233..... ....122233..... ....122233.....
        ....566667..... ....566667..... ....566667.....
        .111222222223.. .111222222223.. .111222222223..
        ..3444444443... ..3333333333... ..3444444333...`)
    },
    cap: {
      grown: hat(3, -2, `
        ......121...... ......121...... .......121.....
        .....11223..... .....11223..... .....112223....
        ....1122223.... ....1122223.... ....1122223....
        ...112222233... ...112222233... ...112222233...
        ...122222233... ...122222233... ...122222233...
        ...565656567... ...565656567... ...565656567...
        ...2.......3... ...2222222333.. ...3....2223...
        ...2.......3... ....22222233... ........2233...`),
      young: hat(4, -1, `
        ......12....... ......12....... .......12......
        .....1122...... .....1122...... .....11223.....
        ....112223..... ....112223..... ....112223.....
        ...11222233.... ...11222233.... ...11222233....
        ...12222233.... ...12222233.... ...12222233....
        ...56565657.... ...56565657.... ...56565657....
        ...2......3.... ...22222233.... ...3....223....
        ...2......3.... ....222233..... ........223....`)
    },
    helmet: {
      grown: hat(3, -3, `
        ......565...... ......565...... .....55666.....
        .....15627..... .....15627..... ....5566227....
        ....1125623.... ....1125623.... ....1122223....
        ...112222233... ...112222233... ...112222233...
        ...122222233... ...122222233... ...122222233...
        ...444144414... ...444144414... ...444144414...
        ...12.....33... ...122222333... ...3...12233...
        ...12.....33... ...122222333... ........2233...
        ....2.....3.... ....2222333.... ........223....`),
      young: hat(4, -2, `
        ......56....... ......56....... .....5566......
        .....1562...... .....1562...... ....155622.....
        ....112223..... ....112223..... ....112223.....
        ...11222233.... ...11222233.... ...11222233....
        ...12222233.... ...12222233.... ...12222233....
        ...44144144.... ...44144144.... ...44144144....
        ...12....33.... ...12222333.... ...3...1223....
        ....2....3..... ....222233..... ........223....`)
    }
  };

  /* ================================================================ putting a head together */
  var SKINS = G._.SKINS, HAIRS = G._.HAIRS, CHEEK = ['S', 'S', 't', 't', 'W', 'V'], LIPS = ['s', 's', 'W', 'W', 'W', 'W'], X0 = 4, Y0 = 6, WIDE = W + 2 * X0, TALL = 26;
  function sizeOf(v) { return v.stage === 'baby' ? 'baby' : v.stage === 'child' ? 'young' : 'grown'; }
  function neckOf(size) { return size === 'grown' ? 8 : size === 'young' ? 9 : 7; }                    // the row of the joint
  function styleOf(v) { return v.stage === 'elder' && v.sex === 'm' && v.style === 5 ? BARE : HAIR[v.stage === 'child' ? (v.sex === 'f' ? 'girl' : 'boy') : v.sex][v.style]; }
  /* The three inks of a group, from its sign or as they are. */
  function inksOf(r) { if (!r) return null; var t = typeof r === 'string' ? (G._.SIDE_INK && G._.SIDE_INK[r]) || (r.length === 3 ? r : null) : r; return t && G.PAL[t[0]] && G.PAL[t[1]] && G.PAL[t[2]] ? t : null; }
  /* What a braid or a bun is tied with: a blade of grass, a cord, later something in a color they like. */
  function tieOf(v) { return v.wear === 'leaf' || v.wear === 'reed_cape' ? 'j' : v.wear === 'hide_coat' || v.wear === 'woven_clothes' ? 'E' : v.paint ? v.paint[1] : G._.DYES[v.dye][1]; }

  function Head(v, view, o) { this.v = v; this.view = view; this.o = o || {}; this.right = view === 3; this.col = view === 3 ? 2 : view; this.size = sizeOf(v); this.neck = neckOf(this.size); this.P = new G.Px(WIDE, TALL); this.mid = this.size === 'young' ? 13 : 14; }
  /* A layer onto the picture. from: rows above it are left out. loose: how far the lower rows are blown to the side. low: how far all of it is moved down. */
  Head.prototype.lay = function (l, tone, from, loose, low) {
    var rows = l.v[this.col], P = this.P, right = this.right, m = this.mid, x, y, c, r, u, d, top = Y0 + l.y + (low || 0);
    for (y = 0; y < rows.length; y++) {
      if (from !== undefined && l.y + y < from) continue; r = rows[y]; d = loose && y >= l.firm ? loose : 0;
      for (x = 0; x < r.length; x++) { c = r[x]; if (c === '.') continue; u = right ? m - x : x; c = tone(c, x, y, rows); if (c) P.set(X0 + u + d, top + y, c); }
    }
  };
  /* The darkest skin catches a little more light in the face, or the eyes would be lost in it. */
  Head.prototype.tones = function () { var s = SKINS[this.v.skin]; return this.v.skin === 5 ? s[0] + s[0] + s[1] : s; };
  Head.prototype.skin = function () { var s = this.tones(), b = CHEEK[this.v.skin], right = this.right, m = this.v.sex === 'f' || this.size !== 'grown' ? LIPS[this.v.skin] : s[2]; return function (c) { return c === 's' ? s[1] : c === 'l' ? s[right ? 1 : 0] : c === 'd' ? s[2] : c === 'b' ? b : c === 'm' ? m : s[1]; }; };
  /* Hair: the light patch and the shade are written in the rows, for the view to the right the shade is found: whatever has no hair to its right or below it. */
  Head.prototype.hair = function () {
    var h = HAIRS[this.v.hair], bare = this.skin(), inks = inksOf(this.o.ribbon), tie = inks ? inks[1] : tieOf(this.v), right = this.right;
    return function (c, x, y, rows) {
      if (c === 's' || c === 'l' || c === 'd') return bare(c); if (c === 'T') return tie; if (c === 't') return inks ? tie : h[2]; if (c === 'X') return h[2]; if (c === 'D') return B.SHADE[h[2]] || h[2];
      if (!right) return c === 'i' ? h[0] : c === 'H' ? h[2] : h[1];
      if (c === 'j') return h[0]; if (c === 'G') return h[2]; var n = rows[y][x - 1], b = rows[y + 1] && rows[y + 1][x]; return !n || n === '.' || !b || b === '.' ? h[2] : h[1];
    };
  };
  Head.prototype.part = function () {
    var P = this.P, x0 = WIDE, x1 = -1, y0 = TALL, y1 = -1, x, y, r = [];
    for (y = 0; y < TALL; y++) for (x = 0; x < WIDE; x++) if (P.d[y * WIDE + x] !== '.') { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    if (x1 < 0) return null; for (y = y0; y <= y1; y++) r.push(P.d.slice(y * WIDE + x0, y * WIDE + x1 + 1).join('')); return { ox: X0 + MID - x0, oy: Y0 + this.neck - y0, r: r };
  };
  /* Looking down or up: one row of the crown more or less, one of the chin less or more. The chin comes to rest on the collar, or a little more of the neck shows. */
  Head.prototype.nod = function (n, from) {
    var P = this.P, low = Y0 + this.neck - 1, top = Y0 + from, y; function copy(a, b) { for (var x = 0; x < WIDE; x++) P.d[b * WIDE + x] = P.d[a * WIDE + x]; }
    if (n < 0) for (y = low; y > top; y--) copy(y - 1, y); else for (y = top; y <= low; y++) copy(y + 1, y);
  };
  Head.prototype.dots = function (list, c) { var h = this; list.forEach(function (q) { h.P.set(X0 + (h.right ? h.mid - q[0] : q[0]), Y0 + q[1], q[2] || c); }); return this; };
  /* The ribbon of a group: a band around the hair, tied behind, with two loose ends. */
  Head.prototype.band = function (t, row) {
    var P = this.P, y = Y0 + row, a = X0 + 3, b = X0 + (this.size === 'young' ? 10 : 11), x, first = 0, last = 0, sw = this.o.swing || 0, k, d;
    for (x = a; x <= b; x++) if (P.get(x, y) !== '.') { if (!first) first = x; last = x; } if (!first) return; for (x = first; x <= last; x++) P.set(x, y, x === last ? t[2] : x === first + 1 || x === first + 2 ? t[0] : t[1]);
    k = this.view === 1 ? 0 : this.right ? -1 : 1; x = k ? (k > 0 ? last + 1 : first - 1) : Math.round((first + last) / 2) + 1; d = k || 1;
    if (!k && styleOf(this.v).tail) return;
    if (!k) P.set(x - 1, y + 1, t[1]).set(x, y + 1, t[2]).set(x + sw, y + 2, t[0]).set(x + sw, y + 3, t[1]).set(x - 2 + sw, y + 2, t[1]).set(x - 2 + sw, y + 3, t[2]);
    else P.set(x, y, t[1]).set(x, y + 1, t[2]).set(x + d, y + (sw * d > 0 ? 0 : 1), t[1]).set(x + d + (sw * d > 0 ? d : 0), y + (sw * d > 0 ? 1 : 2), t[2]).set(x + (sw * d < 0 ? 0 : d), y + 2 + (sw * d < 0 ? 0 : 1), t[1]);
  };
  Head.prototype.wrap = function (two) {
    var t = { pq: 'rqp', Az: 'BAz', ed: 'Eed', vx: 'xvu' }[two] || two[0] + two[0] + two[1], y = this.neck, sw = this.o.swing || 0, kid = this.size !== 'grown', a = 5, b = kid ? 8 : 9, x, e = this.view === 1 ? a : this.right ? a : b, P = this.P;
    for (x = a - 1; x <= b + 1; x++) P.set(X0 + x, Y0 + y + 1, x < a + 1 ? t[1] : t[2]); for (x = a; x <= b; x++) P.set(X0 + x, Y0 + y, x < b ? t[0] : t[1]); if (this.view === 1) return;
    for (x = 0; x < (kid ? 3 : 4); x++) P.set(X0 + e - 1 + (x > 1 ? sw : 0), Y0 + y + 2 + x, x % 2 ? t[0] : t[1]).set(X0 + e + (x > 1 ? sw : 0), Y0 + y + 2 + x, x % 2 ? t[1] : t[2]);
  };
  G._.head = function (v, view, o) {
    var h = new Head(v, view, o), P = h.P, E = EYE[h.size], row = E[2], at = E[h.col ? 1 : 0], st = styleOf(v), hair = h.hair(), hat = v.hat && HAT[v.hat] && HAT[v.hat][h.size], from = hat ? hat.cut : undefined, eyes = h.o.eyes || 'open', skin = h.tones(), old = v.stage === 'elder', seen = view !== 1, inks = inksOf(h.o.ribbon), low = h.size === 'grown' ? 7 : h.size === 'young' ? 8 : 5, lip = h.col || h.size === 'young' ? 6 : 7, t, p;
    h.lay(FACE[h.size], h.skin());
    if (old && seen) h.dots(h.col ? [[4, 6], [8, 6]] : [[5, 6], [9, 6]], skin[2]);
    if (v.beard) h.lay(BEARD[old ? 'elder' : 'adult'], hair, undefined, h.o.swing && old ? h.o.swing : 0);
    if (h.size === 'baby') h.lay(WISP, hair); else { h.lay(st.on, hair, from); if (st.front) h.lay(st.front, hair, from, h.o.swing || 0); }
    if (seen) {
      at.forEach(function (x) { h.dots(eyes === 'open' ? [[x, row], [x, row + 1]] : eyes === 'shut' ? [[x, row, skin[0]], [x, row + 1]] : [[x, row], [x, row + 1, skin[0]]], 'k'); });
      if (h.o.mouth) h.dots([[lip, low]], v.skin > 3 ? 'k' : 'p'); else if (v.beard) h.dots([[lip, low]], skin[2]);
      if (v.glasses) at.forEach(function (x, i) { h.dots([[x - 1, row, 'O'], [x - 1, row + 1, '3'], [x + 1, row, '4'], [x + 1, row + 1, '4']]); });
    }
    if (hat) { p = v.hatPaint; t = inks || (v.hat === 'helmet' ? 'rqp' : [p[1], B.SHADE[p[1]] || p[1], B.SHADE[B.SHADE[p[1]]] || B.SHADE[p[1]] || p[1]]); t = { 1: B.LIT[p[0]] || p[0], 2: p[0], 3: p[1], 4: B.SHADE[p[1]] || p[1], 5: t[0], 6: t[1], 7: t[2] }; h.lay(hat, function (c) { return t[c]; }); }
    else if (inks && h.size !== 'baby') h.band(inks, h.size === 'young' ? 3 : 2);
    if (h.o.nod) h.nod(h.o.nod, hat ? hat.y + 1 : h.size === 'baby' ? 0 : 1);
    if (v.scarf && h.size !== 'baby') h.wrap(v.scarf);
    return h.part();
  };
  G._.headBack = function (v, view, o) {
    if (v.stage === 'baby') return null; var l = styleOf(v).back, h, sw = (o && o.swing) || 0; if (!l) return null; h = new Head(v, view, o);
    if (Array.isArray(l)) h.lay(l[1 + (view === 3 ? -sw : sw)], h.hair(), undefined, 0, v.hat ? 5 : 0); else          /* under a hat a ponytail sits lower */ h.lay(l, h.hair(), undefined, sw); return h.part();
  };

  /* ================================================================ portraits: head and shoulders, 48 x 48, for the card of a person
     Skin, hair and cloth are painted as light first (a number for every pixel, higher is brighter) and turned into five tones of a ramp at the end; eyes, brows, nose and mouth are set by hand.
     Everything of a head is written for a grown woman (skull from row 7 to 38, middle at 23.5) and moved to where it belongs on others. */
  var N = 48, NN = N * N, lum = new Float32Array(NN), has = new Uint8Array(NN), tone = new Int8Array(NN), side = new Float32Array(NN), mark = new Uint32Array(NN), marks = 0;
  var clamp = B.clamp, lerp = B.lerp, LIT = B.LIT, SHADE = B.SHADE;
  /* From deep to bright. */
  var SKIN5 = ['9âáàà', '9êéèà', '0îíìè', 'ûôóòì', 'Âûúùò', 'kÂÁÀù'], HAIR5 = ['kkK54', 'kabcd', 'abcde', 'aVWtJ', 'Väöüv', 'cÄÖxX', '54321', '431ww'];
  var LIP = ['WtsS', 'WtsS', 'VWts', 'VWtJ', 'aVWt', 'kVWt'], IRIS = ['ac', 'bd', 'gh', 'ln'];                 // the line between the lips, the upper, the lower, its shine · iris dark and light
  function five(c) { var a = SHADE[c] || c, b = LIT[c] || c; return [SHADE[a] || a, a, c, b, LIT[b] || b]; }
  function bump(x, y, cx, cy, rx, ry) { var a = (x - cx) / rx, b = (y - cy) / ry; a = a * a + b * b; return a > 6 ? 0 : Math.exp(-a); }
  function along(t, v) { for (var i = 1; i < t.length; i++) if (v <= t[i][0]) { var q = clamp((v - t[i - 1][0]) / (t[i][0] - t[i - 1][0]), 0, 1); return lerp(t[i - 1][1], t[i][1], q * (0.5 + q * (1.5 - q))); } return t[t.length - 1][1]; }
  function begin() { has.fill(0); }
  function put(x, y, l) { if (x < 0 || y < 0 || x >= N || y >= N) return; var i = y * N + x; lum[i] = l; has[i] = 1; }
  /* Light becomes tones; a pixel that is alone among others of one tone joins them. smooth: notches and crumbs along the edge go as well. from: rows above it are left out. */
  function develop(P, ramp, cuts, from, smooth) {
    var i, x, y, l, c, r; if (smooth) { for (y = 1; y < N - 1; y++) for (x = 1; x < N - 1; x++) { i = y * N + x; c = (has[i - 1] & 1) + (has[i + 1] & 1) + (has[i - N] & 1) + (has[i + N] & 1); if (!(has[i] & 1) ? c > 2 : c < 2) has[i] |= 2; } for (i = 0; i < NN; i++) if (has[i] & 2) { if (has[i] & 1) has[i] = 0; else { has[i] = 1; lum[i] = (has[i - 1] & 1 ? lum[i - 1] : lum[i + 1]) - 0.04; } } }
    for (i = 0; i < NN; i++) { l = lum[i]; tone[i] = !has[i] || i < (from || 0) * N ? -1 : l > cuts[3] ? 4 : l > cuts[2] ? 3 : l > cuts[1] ? 2 : l > cuts[0] ? 1 : 0; }
    for (r = 0; r < 2; r++) for (y = 1; y < N - 1; y++) for (x = 1; x < N - 1; x++) { i = y * N + x; c = tone[i]; if (c < 0 || tone[i - 1] === c || tone[i + 1] === c || tone[i - N] === c || tone[i + N] === c) continue; c = tone[i - 1] === tone[i + 1] ? tone[i - 1] : tone[i - N] === tone[i + N] ? tone[i - N] : tone[i - 1] === tone[i - N] ? tone[i - 1] : tone[i + 1]; if (c >= 0) tone[i] = c; }
    for (i = 0; i < NN; i++) if (tone[i] >= 0) P.d[i] = ramp[tone[i]]; return P;
  }

  /* ---- the measures of a face. top and chin: rows. w: how wide. fx: the middle of the face, a little to the left, because nobody looks straight ahead. eye, sep: the eyes, their row and how far from the middle */
  var OUTLINE = {
    f: [[0, 0.40], [0.05, 0.66], [0.12, 0.85], [0.22, 0.97], [0.36, 1], [0.54, 0.985], [0.65, 0.935], [0.75, 0.83], [0.84, 0.68], [0.92, 0.48], [1, 0.22]],
    m: [[0, 0.40], [0.05, 0.66], [0.12, 0.85], [0.22, 0.97], [0.36, 1], [0.54, 0.99], [0.66, 0.965], [0.76, 0.90], [0.85, 0.77], [0.93, 0.58], [1, 0.34]],
    young: [[0, 0.42], [0.05, 0.68], [0.12, 0.86], [0.22, 0.97], [0.36, 1], [0.54, 1.02], [0.67, 1.02], [0.77, 0.95], [0.86, 0.80], [0.94, 0.57], [1, 0.28]]
  };
  OUTLINE.baby = [[0, 0.46], [0.05, 0.7], [0.12, 0.87], [0.22, 0.97], [0.36, 1], [0.54, 1.04], [0.68, 1.06], [0.78, 1], [0.87, 0.85], [0.94, 0.63], [1, 0.36]];
  var MEASURE = {
    f: { out: 'f', top: 5.6, chin: 36, w: 23.4, eye: 22.4, sep: 5.6, nose: 28.2, mouth: 31.2 }, m: { out: 'm', top: 5.2, chin: 36.8, w: 24.4, eye: 21.8, sep: 5.7, nose: 28.4, mouth: 32 },
    girl: { out: 'f', top: 7, chin: 36, w: 23.6, eye: 23.4, sep: 5.7, nose: 28.6, mouth: 31.6 }, boy: { out: 'young', top: 6.6, chin: 36.4, w: 23.4, eye: 23.4, sep: 5.7, nose: 28.8, mouth: 32 },
    child: { out: 'young', top: 9, chin: 36.4, w: 24.8, eye: 25, sep: 6, nose: 29.8, mouth: 32 }, baby: { out: 'baby', top: 10, chin: 34, w: 24, eye: 24.4, sep: 5.8, nose: 28.6, mouth: 30.6 }
  };
  function modelFace(g, v) {
    var t = OUTLINE[g.out], k = g.w / 20, fx = g.fx, cx = 23.5, y, x, q, h, u, l, old = v.stage === 'elder', young = g.out === 'young' || g.out === 'baby', nose = g.nose, tall = g.chin - g.top; begin();
    for (y = Math.ceil(g.top); y <= g.chin; y++) {
      q = (y - g.top) / tall; h = along(t, q) * (q > 0.6 && q < 0.97 ? 1 + g.jaw : 1) * g.w / 2; if (old && q > 0.6 && q < 0.85) h -= 0.5;
      for (x = Math.ceil(cx - h); x <= cx + h; x++) {
        u = (x - cx) / h; l = 0.52 - 0.12 * u - 0.34 * Math.max(0, u - 0.42) - 0.3 * Math.max(0, -u - 0.8) - 0.26 * clamp((q - 0.84) / 0.16, 0, 1);                                  // round, lit from the left, turning under at the jaw
        l += 0.2 * bump(x, y, cx - 4.5 * k, g.top + tall * 0.3, 6.5 * k, 5.5 * k) - 0.12 * (bump(x, y, fx - g.sep + 1.6 * k, g.eye - 1.8 * k, 2.6 * k, 1.6 * k) + bump(x, y, fx + g.sep - 1.6 * k, g.eye - 1.8 * k, 2.6 * k, 1.6 * k));      // forehead, sockets
        l += (young ? 0.14 : 0.24) * bump(x, y, fx - 0.4, nose - 3.4 * k, 1, 3.6 * k) - (young ? 0.08 : 0.2) * bump(x, y, fx + 1.8 * k, nose - 1.8 * k, 1, 2.4 * k);             // the nose: its bridge, and the side away from the light
        l += 0.2 * bump(x, y, fx - 6.4 * k, nose - k, 2.6 * k, 2.2 * k) + 0.1 * bump(x, y, fx + 5.6 * k, nose - k, 2 * k, 1.6 * k);                                                 // the cheeks
        l += 0.2 * bump(x, y, fx - 1, g.chin - 2.4 * k, 2.2 * k, 1.1 * k) - 0.2 * bump(x, y, fx + 0.4, g.mouth + 3.4, 2.4 * k, 0.8);                                                // the chin, and the hollow over it
        if (old) l -= 0.12 * (bump(x, y, fx - 8, g.mouth - 1, 1.6, 3) + bump(x, y, fx + 8, g.mouth - 1, 1.6, 3)); put(x, y, l);
      }
    }
  }

  /* ---- hair out of strands. Points and widths in the measures above; `to` moves them onto the head at hand */
  function Hair(g, drop, sway) { this.kx = g.w / 24; this.ky = (g.chin - g.top) / 31; this.top = g.top + drop; this.hx = 23.5; this.hy = this.top + 12 * this.ky; this.R = 17 * this.kx; this.sway = sway || 0; begin(); }
  Hair.prototype = {
    X: function (x) { return 23.5 + (x - 23.5) * this.kx; }, Y: function (y) { return this.top + (y - 7) * this.ky; },
    /* The light that falls on all of it: from the top left, and one patch of shine. */
    glow: function (x, y) { var a = (x - this.hx) / this.R, b = (y - this.hy) / this.R, r = Math.sqrt(a * a + b * b) || 0.01, c = -(a * 0.6 + b * 0.8) / r; return -(a * 0.6 + b * 0.5) * 0.22 + (c > 0 ? 0.36 * c * c * c * c * Math.exp(-(r - 0.66) * (r - 0.66) / 0.02) : 0); },
    fill: function (f, base) { var p = [], i, m = new G.Px(N, N); for (i = 0; i < f.length; i += 2) p.push([this.X(f[i]), this.Y(f[i + 1])]); m.poly(p, 'k'); for (i = 0; i < NN; i++) if (m.d[i] === 'k') put(i % N, (i / N) | 0, (base === undefined ? 0.3 : base) + this.glow(i % N, (i / N) | 0) * 0.7); return this; },
    ball: function (cx, cy, rx, ry, base) { var x, y, a, b, r; cx = this.X(cx); cy = this.Y(cy); for (y = Math.floor(cy - ry); y <= cy + ry; y++) for (x = Math.floor(cx - rx); x <= cx + rx; x++) { a = (x - cx) / (rx + 0.2); b = (y - cy) / (ry + 0.2); r = a * a + b * b; if (r <= 1) put(x, y, (base === undefined ? 0.46 : base) - (a * 0.6 + b * 0.75) * 0.3 - (r > 0.62 && a + b > 0.5 ? 0.14 : 0) + this.glow(x, y) * 0.8); } return this; },
    /* One strand through the points x, y, x, y ...: w0 wide at its root, w1 in the middle, w2 at its tip. loose: how far the wind moves its tip. */
    lock: function (f, w0, w1, w2, base, loose) {
      var n = f.length / 2 - 1, P = [], i, s, T, g, t, a, b, c, d, x, y, dx, dy, m, w, e, X, Y, q, r, len = 0, steps, list = [], at = ++marks, sw = this.sway * (loose || 0), o = [0, 0, 0, 0];
      for (i = 0; i <= n; i++) P.push([this.X(f[i * 2]) + sw * Math.pow(i / n, 1.6), this.Y(f[i * 2 + 1])]); for (i = 0; i < n; i++) len += Math.hypot(P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1]); steps = Math.ceil(len * 1.5);
      function cr(k, t) { return 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t); }
      for (s = 0; s <= steps; s++) {
        T = s / steps; g = Math.min(n - 1, Math.floor(T * n)); t = T * n - g; a = P[Math.max(0, g - 1)]; b = P[g]; c = P[g + 1]; d = P[Math.min(n, g + 2)]; x = cr(0, t); y = cr(1, t); dx = cr(0, t + 0.05) - cr(0, t - 0.05); dy = cr(1, t + 0.05) - cr(1, t - 0.05); m = Math.hypot(dx, dy) || 1; dx /= m; dy /= m;
        w = (T < 0.5 ? lerp(w0, w1, T * 2) : lerp(w1, w2, Math.pow(T * 2 - 1, 1.3))) / 2;
        for (e = -w; e <= w + 0.001; e += 0.45) { X = Math.round(x - dy * e); Y = Math.round(y + dx * e); if (X < 0 || Y < 0 || X >= N || Y >= N) continue; q = Y * N + X; r = w > 0.3 ? e / w : 0; if (mark[q] !== at) { mark[q] = at; list.push(q); } else if (Math.abs(side[q]) <= Math.abs(r)) continue; side[q] = r; lum[q] = (base === undefined ? 0.46 : base) + (dy * 0.55 - dx * 0.75) * r * 0.26 - (T > 0.86 ? 0.1 : 0) - (T < 0.06 ? 0.08 : 0); }
      }
      for (i = 0; i < list.length; i++) { q = list[i]; lum[q] += this.glow(q % N, (q / N) | 0); has[q] = 1; [q + 1, q + N, q + N + 1].forEach(function (z) { if (z < NN && mark[z] !== at && has[z]) lum[z] -= 0.07; }); } return this;
    },
    /* The same on both sides of the head. */
    pair: function (f, w0, w1, w2, base, loose) { this.lock(f, w0, w1, w2, base, loose); return this.lock(f.map(function (a, i) { return i % 2 ? a : 47 - a; }), w0, w1, w2, base, loose); },
    /* Curls: balls with a groove that winds inward, each turned another way. */
    curls: function (list, r, base) {
      var i, x, y, cx, cy, a, b, d, t; for (i = 0; i < list.length; i += 2) { cx = this.X(list[i]); cy = this.Y(list[i + 1]); t = G.hash(i, Math.round(cx * 3), 7) * 6.28; for (y = Math.floor(cy - r); y <= cy + r; y++) for (x = Math.floor(cx - r); x <= cx + r; x++) { a = (x - cx) / (r + 0.2); b = (y - cy) / (r + 0.2); d = Math.sqrt(a * a + b * b); if (d <= 1) put(x, y, (base === undefined ? 0.46 : base) - (a * 0.6 + b * 0.8) * 0.26 + 0.15 * Math.sin(Math.atan2(b, a) + d * 6.6 + t) - (d > 0.8 && a + b > 0.2 ? 0.16 : 0) + this.glow(x, y) * 0.7); } } return this;
    },
    braid: function (x, y, dx, n, sw) { var i, u; for (i = 0; i < n; i++) { u = x + dx * i + this.sway * (sw || 0) * i / n; this.ball(u + (i % 2 ? 1.1 : -1.1), y + i * 2.6, 2.6, 2.2, 0.5); } return this; }
  };
  /* The styles, in the same order as on the figures. back: behind neck and shoulders. front: over the face. drop: how far the head moves down to make room for what stands on it. ties: [x, y, half width] */
  function ring(cx, cy, rx, ry, from, to, n) { var l = [], i, a; for (i = 0; i < n; i++) { a = (from + (to - from) * i / (n - 1)) * Math.PI / 180; l.push(cx + rx * Math.cos(a), cy - ry * Math.sin(a)); } return l; }
  function pulled(h) { h.pair([23.5, 8, 14, 9.5, 10.8, 15, 10.6, 23], 6, 6, 3).pair([23.5, 7, 17, 9, 13, 13, 12, 19], 5, 4, 2).pair([23.5, 7, 20, 9, 17, 11.5, 15, 14.5], 4, 4, 2).lock([23.5, 6, 23, 9, 23, 11, 22.5, 13.5], 4, 5, 2); }
  var LOOKS = { f: [
    { back: function (h) { h.fill([10, 14, 8, 34, 13, 38.5, 34, 38.5, 39, 34, 37, 14], 0.1); }, front: function (h) {
      h.pair([23.5, 6, 14.6, 8.8, 9.6, 18, 9.5, 29, 14, 37.5], 5, 8, 4, 0.46, 0.6).pair([22, 6, 14, 10, 12, 18, 12, 27, 14.5, 35], 4, 4, 2, 0.46, 0.4);
      h.lock([25, 5, 33, 8, 34.5, 13, 34.5, 18.5], 4, 5, 2).lock([25, 5, 14, 7, 12.5, 13, 12.5, 18.5], 4, 5, 2).lock([25, 5, 30, 8, 30.5, 12, 30.5, 17.5], 4, 5, 3).lock([25, 5, 17, 8, 16.5, 12, 16.5, 17], 4, 5, 3).lock([25, 5, 26, 9, 26, 13, 26, 17.6], 4, 5, 3).lock([25, 5, 21, 8, 21, 12, 21.5, 17.6], 4, 5, 3); } },
    { back: function (h) { h.fill([10, 14, 7.5, 30, 6, 48, 41, 48, 39.5, 30, 37, 14], 0.1); }, front: function (h) {
      h.pair([23.5, 6, 15.6, 9, 10.4, 18, 9, 30, 7.5, 47], 5, 8, 5, 0.46, 2).pair([23.5, 6, 17.6, 9.6, 12.8, 17, 12, 28, 11, 43], 4, 5, 2, 0.46, 1.4).pair([23.5, 5, 18.6, 7.4, 14.4, 12, 12.5, 20], 4, 4, 1); } },
    { back: function () {}, front: function (h) {
      h.braid(9.8, 34, -0.1, 6, 1.4).braid(37.2, 34, 0.1, 6, 1.4).pair([23.5, 6, 14, 8, 10.5, 17, 10.3, 26, 11, 33], 5, 8, 5).pair([23.5, 6, 17, 9, 13, 15, 12.6, 23, 12, 30], 4, 5, 2).pair([23.5, 5, 18, 7, 14, 12, 13, 18], 4, 4, 1); }, ties: [[9.3, 47, 2], [37.7, 47, 2]] },
    { drop: 3, back: function () {}, front: function (h) { h.ball(23.5, 2.6, 6, 4.4, 0.4).lock([18.5, 4, 20, 0, 25, -1, 29, 2], 2, 3.4, 1.5, 0.52).lock([18.5, 5, 22, 1.8, 26, 2, 28.5, 5], 2, 3, 1.5).lock([20, 6, 23, 4, 26, 4.5, 28, 6.5], 2, 2, 1); pulled(h); }, ties: [[23.5, 6.4, 4]], ears: true },
    { drop: 1, tail: true, back: function (h) { h.lock([28, 4, 36, 3, 41, 9, 42, 20, 40, 34], 4, 9, 2, 0.46, 3.4).lock([29, 4, 37, 5, 39.5, 12, 39.5, 22, 37.5, 31], 3, 5, 1, 0.46, 2.6).lock([30, 3, 39, 3, 43.5, 11, 44, 21, 43, 29], 2, 4, 1, 0.46, 3); }, front: function (h) {
      h.pair([24, 8, 14, 9.5, 10.6, 15, 10.6, 24], 6, 6, 3).lock([30, 6, 34, 10, 36, 15, 36, 22], 4, 4, 2).lock([31, 6, 26, 7, 19, 9, 14.5, 13, 12, 21], 4, 7, 1.5, 0.46, 0.4).lock([31, 6, 29, 8, 25, 11.5, 19, 14.5], 4, 6, 1.5).lock([31, 5, 31, 9, 31.5, 12, 33.5, 16], 4, 4, 1.5); }, ties: [[30, 4.6, 2.6]], ears: true },
    { drop: 2, back: function (h) { h.fill([8, 7, 4, 16, 6, 29, 12, 35, 35, 35, 41, 29, 43, 16, 39, 7], 0.2).curls(ring(23.5, 17, 16.6, 16.4, 206, 334, 9), 4.4, 0.34); }, front: function (h) {
      h.fill([10, 6, 5, 16, 8, 29, 12, 29, 12.4, 17, 23.5, 11, 34.6, 17, 35, 29, 39, 29, 42, 16, 37, 6, 23.5, 1], 0.24).curls(ring(23.5, 16.6, 16.6, 15.4, 218, -38, 15), 4.4, 0.42).curls(ring(23.5, 17.6, 11.8, 10.6, 188, -8, 9), 3.8, 0.45).curls([17, 7.6, 23.4, 5.6, 30, 7.4], 4, 0.5); } }
  ], m: [
    { back: function () {}, front: function (h) {
      h.pair([24, 8, 15, 8, 11, 14, 11, 23], 7, 7, 3); [[30, 8, 35, 6, 38, 8.4], [27, 7, 32, 4, 35, 4], [22, 8, 25, 4, 29, 3], [19, 8, 18, 5, 21, 3], [16, 10, 12, 7, 14, 5], [14, 12, 10, 11, 8.4, 8.6]].forEach(function (f, i) { h.lock(f, 6, 5, 1, 0.46, i % 2 ? 0.8 : 0.4); });
      [[28, 7, 33, 11, 34, 17.5], [25, 6, 30, 11, 30, 17], [23, 6, 25, 11, 25, 17.6], [21, 6, 20, 11, 20.5, 16.6], [20, 6, 16, 10, 15.5, 17.6], [18, 7, 13, 11, 12.5, 18]].forEach(function (f, i) { h.lock(f, 5, 5, 1.2, 0.46, i === 2 ? 0.8 : 0); }); } },
    { drop: 1, back: function () {}, front: function (h) { var i; h.lock([17, 8, 12, 11.6, 11, 17, 11.6, 24], 5, 5, 3).lock([31, 8, 36.4, 11.4, 37, 18, 36, 25], 6, 6, 3); for (i = 0; i < 8; i++) h.lock([15.4 - i * 0.1, 13 - i * 0.5, 20 + i * 0.5, 9 - i * 1.1, 28 + i * 0.6, 8 - i * 1.05, 36.4 - i * 0.2, 16.4 - i * 1.7], 2.4, 4, 1.2, 0.45 + (i % 2) * 0.03, i > 5 ? 0.8 : 0); }, ears: true },
    { back: function (h) { h.fill([9, 14, 6, 30, 8, 41, 39, 41, 41, 30, 38, 14], 0.1); }, front: function (h) {
      h.pair([23.5, 6, 14.6, 8.6, 9.4, 17, 7.6, 28, 8, 41], 5, 9, 4, 0.46, 1.6).pair([23.5, 6, 16, 9, 11.5, 17, 11.4, 27, 9.6, 37], 4, 6, 2, 0.46, 1).pair([23.5, 5, 17, 7, 13.4, 12, 11, 21], 4, 5, 1).pair([14, 12, 8.6, 18, 6.6, 25, 5.4, 31], 3, 4, 1, 0.42, 1); } },
    { drop: 1, back: function () {}, front: function (h) { h.fill([14, 8, 10.6, 14, 11, 20, 13, 15, 23.5, 12, 34, 15, 36, 20, 36.4, 14, 33, 8, 23.5, 5], 0.3).curls([11.4, 20.6, 35.8, 21, 11, 16.4, 36.2, 16.6], 2.9, 0.4).curls(ring(23.5, 11.4, 13.6, 8.6, 186, -6, 11), 3.7, 0.44).curls([14.4, 14.6, 18.4, 12.6, 22.6, 13.6, 27, 12.2, 31, 13.4, 34, 15], 3, 0.46).curls([17.6, 8.4, 23, 7.4, 28.6, 8.2], 3.8, 0.5); } },
    { drop: 3, back: function () {}, front: function (h) { h.fill([13, 11, 10.8, 17, 11, 26, 12.6, 25, 12.8, 20, 16, 15, 31, 15, 34.2, 20, 34.4, 25, 36, 26, 36.4, 17, 34, 11, 23.5, 7], 0.2); h.ball(23.5, 3, 4.6, 3.6, 0.42).lock([19.6, 4, 21, 0.6, 25, 0, 27.6, 3], 2, 3, 1.4, 0.52); h.pair([23.5, 7, 17, 8.6, 14, 11.6, 13, 15.6], 5, 5, 2).pair([23.5, 7, 20, 9, 17.6, 12, 16.6, 15.4], 4, 4, 2).lock([23.5, 6, 23, 9, 22.6, 12, 22, 15.4], 4, 5, 2); }, ties: [[23.5, 6.4, 3]], ears: true },
    { back: function () {}, front: function (h) { h.fill([15, 8, 11.4, 13, 11, 22, 12.4, 23, 13.4, 16.4, 17, 14.4, 24, 13.6, 30, 14.4, 33.8, 16.4, 34.6, 23, 36, 22, 35.6, 13, 32, 8, 27, 6, 20, 6], 0.4).pair([18, 8, 14, 10.6, 12.4, 14.6, 12, 21], 4, 4, 2, 0.36).lock([26, 7, 20, 8, 15, 11.4, 13.4, 15], 4, 5, 2, 0.42).lock([26, 7, 22, 9, 19.4, 11.4, 18.4, 14], 4, 4, 2, 0.42).lock([26, 7, 27, 9.4, 27.4, 12, 27, 14], 4, 4, 2, 0.42).lock([26, 7, 31, 9, 33, 12, 33.6, 15.6], 4, 4, 2, 0.4); }, ears: true }
  ] };
  /* What is different on the young: braids that stick out, two buns, two puffs, a tuft. */
  LOOKS.girl = LOOKS.f.slice(); LOOKS.boy = LOOKS.m.slice();
  LOOKS.girl[2] = { back: function (h) { h.pair([10.6, 27, 6, 28, 3.4, 32, 2, 38], 4, 5.6, 1.4, 0.44, 1.4).pair([10.6, 27, 7.6, 30, 6, 34, 6.4, 38.6], 3, 3.6, 1, 0.42, 1.2); }, front: function (h) { h.pair([23.5, 6, 14, 8, 10.4, 16, 10.4, 26], 5, 8, 4).pair([23.5, 6, 17, 9, 13, 15, 12.4, 22], 4, 5, 2).pair([23.5, 5, 18, 7, 14, 12, 13, 18], 4, 4, 1); }, ties: [[9.4, 27.6, 1.6], [37.6, 27.6, 1.6]] };
  LOOKS.girl[3] = { drop: 1, back: function (h) { h.pair([8, 7, 9, 2.6, 13.6, 1.6, 16, 5], 3, 4, 2, 0.5); }, front: function (h) { [11.4, 35.6].forEach(function (x) { h.ball(x, 5.6, 5, 4.6, 0.42).lock([x - 4, 6.4, x - 2.6, 2.4, x + 1.6, 1.8, x + 4, 5], 2, 3, 1.4, 0.5).lock([x - 2.4, 7, x - 0.6, 4.6, x + 1.6, 4.8, x + 2.6, 7], 1.6, 2, 1); }); pulled(h); }, ears: true };
  LOOKS.girl[5] = { drop: 1, back: function () {}, front: function (h) { pulled(h); [8.6, 38.4].forEach(function (x) { h.curls(ring(x, 8, 4.6, 4.6, 0, 324, 10), 3.4, 0.42).curls([x - 1.6, 7, x + 1.6, 6.6, x, 9.4], 3, 0.47); }); }, ears: true };
  LOOKS.boy[2] = { back: function (h) { h.fill([9, 14, 7.4, 28, 11, 35, 36, 35, 39.6, 28, 38, 14], 0.1); }, front: function (h) { h.pair([23.5, 6, 13, 7.6, 8.8, 16, 8, 25, 9.4, 34], 5, 9, 3, 0.46, 0.8).pair([14, 11, 8, 16, 6.4, 22, 5.6, 27], 3, 4, 1, 0.42, 0.8).lock([25, 5, 33, 8, 34, 13, 34.6, 20.6], 4, 5, 1.6).lock([25, 5, 15, 7, 12.6, 13, 12, 20.6], 4, 5, 1.6).lock([25, 5, 30, 8, 30, 13, 31, 19], 4, 5, 1.6).lock([25, 5, 18, 8, 17, 12, 16, 19], 4, 5, 1.6).lock([25, 5, 26, 9, 25, 13, 26, 19.4], 4, 5, 1.6).lock([25, 5, 22, 8, 21, 12, 20.6, 18.6], 4, 5, 1.6); } };
  LOOKS.boy[4] = { drop: 3, back: function () {}, front: function (h) { h.fill([13, 11, 10.8, 17, 11, 25, 12.4, 24, 12.8, 20, 16, 15, 31, 15, 34.2, 20, 34.6, 24, 36, 25, 36.4, 17, 34, 11, 23.5, 7], 0.26); pulled(h); [[24, 6.4, 28.6, 5, 31.6, 5.4, 33.6, 8.4], [23, 6.4, 18, 5, 15.4, 5, 13.6, 7.4], [24, 6.4, 28, 2.6, 32, 2.4], [23, 6.4, 19.4, 2.4, 15.6, 1.6], [23.6, 6.4, 25.4, 2, 27.4, -0.6], [23.4, 6.4, 22.6, 2, 20.6, -0.8]].forEach(function (f, i) { h.lock(f, 3, 3.8, 1, 0.5 - (i % 2) * 0.04, i > 1 ? 1.2 : 0.5); }); }, ties: [[23.5, 6.2, 2]], ears: true };
  /* The wreath that is left on a bald old head. */
  var WREATH = { back: function () {}, front: function (h) { h.pair([12.4, 17, 10, 19, 9.6, 23, 11, 28], 4, 5, 2).pair([11.6, 20, 8.6, 22, 8.4, 25, 9, 28], 3, 3, 1, 0.4); }, ears: true };

  /* ---- eyes, brows, nose, mouth. Set pixel by pixel; x and y are whole, out is -1 for the eye on the left of the picture (its outer corner is on the left), 1 for the other */
  function drawEye(P, x, y, out, tall, lash, lid, gaze, iris, sk) {
    var r, u, d, c, first = lid === 'half' ? 1 : 0, last = tall - 1, line = 'k'; y -= tall > 3 ? 2 : 1;
    if (lid === 'shut' || lid === 'glad') {
      for (r = 0; r < tall; r++) for (u = -2; u <= 2; u++) P.set(x + u, y + r, r < 2 ? sk[3] : sk[2]);
      if (lid === 'shut') { for (u = -2; u <= 2; u++) P.set(x + u, y + last - (Math.abs(u) > 1 ? 1 : 0), line); if (lash) P.set(x + out * 3, y + last - 1, line); }
      else { for (u = -2; u <= 2; u++) P.set(x + u, y + (Math.abs(u) > 1 ? 2 : 1), line); if (lash) P.set(x + out * 3, y + 2, line); } return;
    }
    for (r = first; r < tall; r++) for (u = -2; u <= 2; u++) {
      if (r === last && (u === -2 || u === 2) || r === last && lid === 'smile') { P.set(x + u, y + r, r === last && lid === 'smile' ? sk[3] : P.get(x + u, y + r)); continue; }
      d = u - gaze; c = Math.abs(d) > 1 ? (r === first ? '2' : u < 0 ? '1' : '2') : r === last && tall > 2 ? iris[1] : d === 0 ? 'k' : d < 0 && r === first ? 'w' : d > 0 && r > first ? iris[1] : iris[0]; P.set(x + u, y + r, c);
    }
    for (u = -2; u <= 2; u++) P.set(x + u, y + first - 1, line); if (lash) P.set(x + out * 3, y + first, line).set(x + out * 3, y + first - 1, line); if (first) for (u = -2; u <= 2; u++) P.set(x + u, y - 1, sk[u < 2 ? 3 : 2]);
    for (u = -1; u <= 1; u++) if (lid !== 'smile') P.set(x + u, y + tall, sk[1]);
  }
  /* Seven columns of a brow, from its outer end to its inner one: how far each is below the highest row. [the left brow, the right one] */
  var BROW = { kind: ['1000000', '1000000'], hardy: ['0000011', '0000011'], curious: ['1000000', '1000001'], playful: ['1000011', '2100000'], careful: ['0000000', '0000000'], sad: ['2211000', '2211000'] };
  function drawBrow(P, x, y, out, shape, thick, c) { for (var i = 0; i < (thick ? 7 : 6); i++) { var u = x + out * (3 - i), v = y + +shape[i]; P.set(u, v, c[0]); if (thick && i > 0 && (thick > 1 || i < 6)) P.set(u, v + 1, c[1]); } }
  /* Nine columns of a mouth: d the line between the lips, u the upper lip, l the lower one, h its shine, t teeth, o open, e a corner. At rest, and when a smile comes. Children have a small one. */
  var MOUTH = {
    kind: [['.........', '.e.uuu.e.', '..ddddd..', '...lhl...'], ['e.......e', '.duuuuud.', '..ddddd..', '...lhl...']],
    hardy: [['.........', '..uuuuue.', '..ddddd..', '...lhl...'], ['........e', '..uuuuue.', '.dddddd..', '...lhl...']],
    curious: [['.........', '...u.u...', '..ddddd..', '...lhl...'], ['.........', '.e.u.u.e.', '..dtttd..', '...lhl...']],
    playful: [['.........', '.euuuuue.', '..dtttd..', '...lhl...'], ['e.......e', '.duuuuud.', '..dtttd..', '...lhl...']],
    careful: [['.........', '..euuue..', '...ddd...', '...lh....'], ['.........', '.e.uuu.e.', '..ddddd..', '...lh....']],
    sad: [['.........', '...uuu...', '..ddddd..', '.e.lh..e.'], ['.........', '...uuu...', '..ddddd..', '.e.lh..e.']],
    talk: [['.........', '..uuuuu..', '..doood..', '...lhl...'], ['.........', '..uuuuu..', '..doood..', '...lhl...']]
  }, SMALL = {
    kind: [['.........', '..e...e..', '...ddd...', '....l....'], ['.e.....e.', '..dtttd..', '...ddd...', '.........']],
    hardy: [['.........', '......e..', '..dddd...', '...ll....'], ['.......e.', '..ddddd..', '...ll....', '.........']],
    curious: [['.........', '...ddd...', '...dod...', '....l....'], ['.........', '..e...e..', '...ddd...', '....l....']],
    playful: [['.........', '..e...e..', '..dtttd..', '...ddd...'], ['.e.....e.', '.dtttttd.', '..dtttd..', '...ddd...']],
    careful: [['.........', '......e..', '...ddd...', '....l....'], ['.........', '..e...e..', '...ddd...', '....l....']],
    sad: [['.........', '...ddd...', '..e...e..', '.........'], ['.........', '...ddd...', '..e...e..', '.........']],
    talk: [['.........', '...ddd...', '...ooo...', '....d....'], ['.........', '...ddd...', '...ooo...', '....d....']]
  };
  function drawMouth(P, x, y, rows, map) { rows.forEach(function (r, j) { for (var i = 0; i < 9; i++) if (r[i] !== '.' && map[r[i]]) P.set(x - 4 + i, y - 1 + j, map[r[i]]); }); }

  /* ---- neck, shoulders and what they wear. y: the row where the neck meets the shoulders, W: half the width of the shoulders, n: half the width of the neck */
  function slope(x, y, W, n) { var d = Math.abs(x - 23.5); return d <= n ? y : d > W ? 99 : y + 0.6 + Math.pow((d - n) / (W - n), 2.1) * 6 + (d > W - 1.6 ? 2 : 0); }
  function torso(y, W, n, neck, folds) {                                                          // neck(d): how far the cloth is cut out, in rows, at a distance d from the middle
    var x, r, top, d, u, l, i; begin();
    for (x = 0; x < N; x++) { top = slope(x, y, W, n); d = Math.abs(x - 23.5); if (neck) top = Math.max(top, y + neck(d)); u = (x - 23.5) / W; for (r = Math.ceil(top); r < N; r++) { l = 0.5 - 0.2 * u - 0.24 * Math.max(0, u - 0.45) + (r - top < 1.4 && u < 0.3 ? 0.18 : 0) - (d < 9 && r < y + 3.4 ? 0.16 : 0); for (i = 0; folds && i < folds.length; i += 4) { var t = (r - folds[i + 1]) / (folds[i + 3] - folds[i + 1]), fx = lerp(folds[i], folds[i + 2], t); if (t >= 0 && x - fx > -0.6 && x - fx < 1.6) l += x - fx < 0.6 ? -0.2 : 0.08; } put(x, r, l); } }
  }
  var CUTS = [0.14, 0.34, 0.6, 0.86], FOLDS = [11, 44, 13.4, 50, 34, 43, 32, 50, 18, 46, 19, 50];
  function round(n, deep) { return function (d) { return d > n ? 0 : deep * Math.sqrt(Math.max(0, 1 - d * d / (n * n))); }; }
  function vee(n, deep) { return function (d) { return d > n ? 0 : deep * (1 - d / n); }; }
  function edge(P, y, W, n, neck, c, wide) { for (var x = 0; x < N; x++) { var d = Math.abs(x - 23.5), k = neck(d); if (d > n + 0.6) continue; k = Math.ceil(Math.max(slope(x, y, W, n), y + k)); for (var i = 0; i < wide; i++) P.set(x, k + i, x < 18 ? c[0] : x < 30 ? c[1] : c[2]); } }
  function drawBust(P, v, g, sk, y) {
    var her = v.sex === 'f', small = v.stage === 'child', W = small ? 15 : v.stage === 'teen' ? 17.6 : her ? 18.4 : 21, n = small ? 4 : her || v.stage === 'teen' ? 4.6 : 6, dye = G._.DYES[v.dye].split('').reverse(), w = v.wear, x, r, cut, t, h, i;
    for (r = Math.floor(y - 12); r < y + 7 && r < N; r++) for (x = Math.ceil(23.5 - n); x <= 23.5 + n; x++) if (r > 0) P.set(x, r, r < y - 0.5 ? sk[1] : x < 21 ? sk[3] : x < 27 ? sk[2] : sk[1]);
    if (w === 'leaf') {
      torso(y, W, n); develop(P, sk, CUTS); P.set(17, y + 4, sk[1]).set(18, y + 4, sk[1]).set(19, y + 5, sk[1]).set(29, y + 4, sk[1]).set(28, y + 5, sk[1]);
      if (her || small) P.leaves([[8, y + 7, 5, 3.4, 0.1], [39, y + 7, 5, 3.4, -0.1], [15, y + 8, 5, 3, 0.05], [32, y + 8, 5, 3, -0.05], [23.5, y + 8.6, 5, 2.6, 0]], 5); else P.leaves([[7, y + 4.4, 4.4, 3, 0.14], [12, y + 6, 4.6, 3, 0.08], [18, y + 8, 4.6, 3, 0.04], [25, y + 9, 4.6, 2.4, 0], [33, y + 9.6, 4.6, 2, -0.1]], 3);
    } else if (w === 'reed_cape') {
      h = new Hair(MEASURE.f, y - 40); h.kx = h.ky = 1; h.top = 7; h.hx = 8; h.hy = y + 9; h.R = 30;
      for (i = 0; i < 19; i++) { t = (i % 2 ? i : 18 - i) / 9 - 1; r = 1 - Math.abs(t); h.lock([23.5 + t * (n + 2), y + r * 2, 23.5 + t * (W - 5), y + 3.4 + r * 3, 23.5 + t * (W + 2), y + 8 + r * 6], 2, 3, 2.2, 0.6 - (i % 3) * 0.05); }
      for (i = 0; i < 15; i++) { t = (i % 2 ? i : 14 - i) / 7 - 1; r = 1 - Math.abs(t); h.lock([23.5 + t * (n + 0.4), y - 0.6 + r * 2.4, 23.5 + t * (n + 5), y + 1.6 + r * 3.4, 23.5 + t * (n + 9), y + 4 + r * 4.4], 2, 2.8, 1.6, 0.72 - (i % 3) * 0.06); } develop(P, 'bcdeE', [0.1, 0.27, 0.45, 0.62]); edge(P, y, W, n, round(n, 2.4), 'hgf', 1);
    } else if (w === 'hide_coat') {
      torso(y, W, n, vee(n + 1, 6), FOLDS); develop(P, 'abcde', CUTS); P.set(23, y + 8, 'e').set(24, y + 8, 'E').set(22, y + 9, 'E').set(25, y + 9, 'e'); h = new Hair(MEASURE.f, y - 40); h.kx = h.ky = 1; h.top = 7; h.hx = 14; h.hy = y + 4; h.R = 22;
      for (r = 0; r < 2; r++) for (i = 0; i < 15; i++) { t = (i % 2 ? i : 14 - i) / 7 - 1; x = 1 - Math.abs(t); h.lock([23.5 + t * (n + 1.4 - r), y - 1.4 + r * 0.6 + x * 5, 23.5 + t * (n + 6.4 - r * 2.6), y + 1.6 - r * 0.4 + x * 6.4], 3, 3.6, 1, 0.5 + r * 0.1 - (i % 2) * 0.07); } develop(P, 'cdeEw', [0.12, 0.27, 0.42, 0.62]);
    } else if (w === 'woven_clothes') {
      cut = vee(n, 5); torso(y, W, n, cut, FOLDS); develop(P, 'cdeEw', CUTS); edge(P, y, W, n, cut, 'ddc', 1); P.set(22, y + 4, 'c').set(25, y + 4, 'b').set(23, y + 5, 'c').set(24, y + 5, 'c').set(23, y + 7, 'c').set(24, y + 7, 'b'); for (x = 9; x < 39; x += 3) if (x < 16 || x > 31) P.set(x, Math.ceil(slope(x, y, W, n)) + 3, 'd');
    } else if (w === 'wool_cloak') {
      torso(y, W, n, vee(n + 4, 9)); develop(P, 'cdeEw', CUTS); torso(y - 0.6, W + 1.6, n, vee(n + 5, 8), [9, 43, 12, 50, 36, 43, 33.6, 50, 15, 44, 17.6, 50, 30, 44, 28.6, 50]); develop(P, dye, CUTS);
      begin(); for (x = 8; x < 40; x++) for (r = Math.floor(y - 3); r < y + 5; r++) { t = Math.pow((x - 23.5) / (n + 6.4), 2) + Math.pow((r - y - 0.4) / 3.8, 2); if (t <= 1 && !(Math.abs(x - 23.5) < n && r < y + 1.2)) put(x, r, 0.56 - (x - 23.5) * 0.012 - Math.max(0, r - y - 1) * 0.1 + (r < y ? 0.12 : 0)); } develop(P, dye, CUTS); P.stamp(22, y + 3, ['.xv.', 'xXvu', 'vvut', '.ut.']);
    } else if (w === 'modern_clothes') {
      cut = vee(n, 5); torso(y, W, n, cut, FOLDS); develop(P, dye, CUTS); for (i = 0; i < 5; i++) for (x = 0; x < 6 - i; x++) P.set(23.5 - n - 1.5 + i * 0.8 + x, y + i, x === 5 - i ? '2' : i ? '1' : 'w').set(23.5 + n + 1.5 - i * 0.8 - x, y + i, x === 5 - i ? '3' : i ? '2' : '1'); for (r = y + 6; r < N; r++) P.set(23, r, dye[1]).set(24, r, r % 3 ? dye[2] : 'w');
    } else {
      t = v.paint ? five(v.paint[0]) : dye; h = v.paint ? five(v.paint[1]) : v.dye === 2 ? ['a', 'p', 'q', 'r', 's'] : ['c', 't', 'v', 'x', 'X']; cut = round(n, 2.6); torso(y, W, n, cut, FOLDS); develop(P, t, CUTS);
      if (v.paint && v.pattern) for (r = 0; r < N; r++) for (x = 0; x < N; x++) { i = t.indexOf(P.get(x, r)); if (i >= 0 && r > y && (v.pattern === 1 ? x > 20 && x < 27 : v.pattern === 2 ? (r - Math.floor(y)) % 4 === 3 : (x * 2 + r * 3) % 11 === 0) && slope(x, y, W, n) < r) P.set(x, r, h[i]); }
      edge(P, y, W, n, cut, [h[3], h[2], h[1]], 2);
    }
    if (v.scarf) {
      t = { pq: 'kpqrs', Az: 'yzABw', ed: 'cdeEw', vx: 'tuvxX' }[v.scarf] || five(v.scarf[0]); begin(); for (x = 8; x < 40; x++) for (r = Math.floor(y - 4); r < y + 6; r++) { i = Math.pow((x - 23.5) / (n + 6), 2) + Math.pow((r - y) / 4.6, 2); if (i <= 1) put(x, r, 0.6 - (x - 23.5) * 0.016 - Math.max(0, r - y) * 0.06 - ((r * 3 + x) % 9 < 2 ? 0.16 : 0) - (r < y - 1 && Math.abs(x - 23.5) < n + 2 ? 0.2 : 0)); } for (r = Math.floor(y + 2); r < N; r++) for (x = 27; x < 34; x++) put(x, r, (x < 29 ? 0.7 : x > 31 ? 0.3 : 0.5) - (r < y + 5 ? 0.12 : 0)); develop(P, t, CUTS);
    }
  }

  /* ---- beards, hats, spectacles */
  function beard(h, old) {
    var i, t, x, y, low = old ? 9.5 : 4.6; if (old) { h.hy += 12; h.R *= 1.3; }
    for (i = 0; i < 15; i++) { t = (i % 2 ? i : 14 - i) / 14 - 0.5; x = 23.5 + t * 2 * 10.4; y = 37 - Math.pow(Math.abs(t) * 2, 2) * 8.6; h.lock([x, y - 2.4, x - t * 3, y + low * 0.5 * (1.2 - Math.abs(t)), 23.5 + t * (old ? 9 : 15), y + low * (1.3 - Math.abs(t) * 1.2)], 3.4, 4.4, 1.2, 0.42, old ? 1 : 0); }
    h.pair([13.6, 23, 13.8, 26, 14, 30], 1.4, 2, 2.6, 0.4);
  }
  function moustache(h, g) { var x = g.fx, y = (g.nose - g.top) / (g.chin - g.top) * 31 + 7 + 2.2; h.lock([x + 0.4, y, x - 3, y + 0.2, x - 6.4, y + 3.2], 2, 2.6, 1, 0.5).lock([x + 0.6, y, x + 4, y + 0.2, x + 7.4, y + 3.2], 2, 2.6, 1, 0.44); }
  /* The youngest have a wisp of hair, and a cloth around the head and all the rest: what their garment is made of. */
  var DOWN = { back: function () {}, front: function (h) { h.lock([25, 4, 21, 6, 18.4, 10.6, 19.4, 13.6], 3, 4, 1.2, 0.5, 0.6).lock([24, 4, 27, 7, 27.4, 10.4, 25.4, 12.6], 3, 3.6, 1, 0.46, 0.6).lock([23, 4, 23, 8, 22.4, 11, 23.6, 14.4], 3, 3, 1, 0.48, 1); } };
  function wrapOf(v) { return { leaf: 'fghij', reed_cape: 'bcdeE', hide_coat: 'abcde', woven_clothes: 'cdeEw' }[v.wear] || (v.paint ? five(v.paint[0]) : G._.DYES[v.dye].split('').reverse()); }
  function cradle(P, v) {
    var x, y, a, b, r, i, t = wrapOf(v); begin(); for (y = 30; y < N; y++) for (x = 3; x < 45; x++) { a = (x - 23.5) / 19; b = (y - 46.6) / 14.4; if (a * a + b * b <= 1) put(x, y, 0.5 - a * 0.26 - b * 0.12 + (Math.abs(x + y * 0.9 - 62) < 0.7 || Math.abs(x + y * 0.9 - 73) < 0.7 || Math.abs(y * 0.9 - x + 19) < 0.7 && x < 26 ? -0.2 : 0) + (Math.abs(x + y * 0.9 - 60.6) < 0.7 || Math.abs(y * 0.9 - x + 17.6) < 0.7 && x < 25 ? 0.14 : 0) - (y < 37 && Math.abs(a) < 0.6 ? 0.2 : 0)); } develop(P, t, CUTS);
  }
  function hood(P, v) {
    var x, y, a, b, c, d, r, t = wrapOf(v), fur = v.wear === 'hide_coat'; begin();
    for (y = 1; y < 42; y++) for (x = 3; x < 45; x++) { a = (x - 23.5) / 17; b = (y - 21) / 18.6; if (y > 21) b = (y - 21) / 17; r = a * a + b * b; c = (x - 23.5) / 12; d = (y - 24) / 11.4; d = Math.sqrt(c * c + d * d); if (r <= 1 && d >= 1) put(x, y, 0.5 - a * 0.26 - b * 0.16 + (d < 1.17 ? 0.16 : d < 1.27 ? -0.18 : 0) + 0.07 * Math.sin(Math.atan2(b, a) * 9 + 1)); }
    develop(P, t, CUTS); if (fur) { begin(); for (y = 1; y < 42; y++) for (x = 3; x < 45; x++) { c = (x - 23.5) / 12; d = (y - 24) / 11.4; d = Math.sqrt(c * c + d * d) + 0.08 * Math.sin(Math.atan2(y - 24, x - 23.5) * 22); if (d >= 1 && d < 1.3) put(x, y, 0.66 - c * 0.16 - (d > 1.2 ? 0.16 : 0)); } develop(P, 'deEww', CUTS); }
  }
  /* The hair above row `cut` (from the top of the skull) is under them. y: the top of the skull, k: how wide the head is, compared with a grown woman's */
  var HATS = {
    hat: { cut: 8.4, drop: 1, draw: function (P, p, y, k) {
      var x, r, a, b, main = five(p[0]), low = five(p[1]), t = [low[1], low[2], main[2], main[3], main[4]]; begin();
      for (r = Math.floor(y + 5); r <= y + 12; r++) for (x = 1; x < 47; x++) { a = (x - 23.5) / (21 * Math.min(1.04, k)); b = (r - y - 8.2) / 3.1; if (a * a + b * b <= 1) put(x, r, 0.62 - a * 0.22 - (b > 0.34 ? 0.34 : 0) - (b > 0.1 ? 0.06 : 0) + (b < 0 && a < 0 ? 0.12 : 0) - ((x + r * 2) % 5 === 0 ? 0.07 : 0)); } develop(P, t, CUTS); begin();
      for (r = Math.floor(y - 6); r <= y + 6; r++) for (x = 8; x < 40; x++) { a = (x - 23.5) / (11.4 * k); b = (r - y - 6) / 11.6; if (Math.pow(Math.abs(a), 2.6) + Math.pow(Math.abs(b), 2.2) < 1 && b < 0.05) put(x, r, 0.56 - a * 0.26 - (b + 0.5) * 0.16 + 0.26 * bump(x, r, 18, y - 1.4, 5, 3) - bump(x, r, 24.6, y - 5.4, 4, 1.2) * 0.3 - ((x + r) % 4 === 0 ? 0.06 : 0)); } develop(P, t, CUTS);
      for (x = Math.ceil(23.5 - 11.2 * k); x <= 23.5 + 11.2 * k; x++) for (r = 0; r < 3; r++) P.set(x, y + 4 + r + (Math.abs(x - 23.5) < 7 * k ? 1 : 0), x < 19 ? low[1] : x < 30 && r < 2 ? low[1] : low[0]);
    } },
    cap: { cut: 9, drop: 2, draw: function (P, p, y, k) {
      var x, r, a, b, main = five(p[0]), low = five(p[1]), t = [low[1], low[2], main[2], main[3], main[4]]; begin();
      for (r = Math.floor(y - 7); r <= y + 8; r++) for (x = 7; x < 41; x++) { a = (x - 23.5) / (13.6 * k); b = (r - y - 6) / 12; if (Math.pow(Math.abs(a), 2.3) + b * b < 1) put(x, r, 0.54 - a * 0.24 - b * 0.14 + 0.24 * bump(x, r, 17.4, y - 0.6, 5, 3.4) - (Math.abs((Math.abs(a) * 3.4 + 0.5) % 1 - 0.5) < 0.09 ? 0.16 : 0)); }
      for (r = Math.floor(y + 9); r < y + 23; r++) [-1, 1].forEach(function (s) { for (x = 0; x < 5; x++) { a = 23.5 + s * (13 * k - x + 0.5); if (r - y < 22 - x * 1.4 && r - y < 21 - (4 - x) * 0.9) put(Math.round(a), r, (s < 0 ? 0.6 : 0.4) - x * 0.03 - (r > y + 19 ? 0.1 : 0)); } }); develop(P, t, CUTS); begin();
      for (r = Math.floor(y + 5); r <= y + 10; r++) for (x = 7; x < 41; x++) { a = (x - 23.5) / (14.4 * k); if (a * a <= 1) put(x, r + Math.round(1.2 - a * a * 1.4), 0.6 - a * 0.26 + (r < y + 6.5 ? 0.16 : r > y + 8.5 ? -0.2 : 0) - ((x + (r % 2) * 2) % 4 === 0 ? 0.18 : 0)); } develop(P, t, CUTS);
      for (r = 0; r < 4; r++) for (x = -2; x < 3; x++) if (Math.abs(x) + Math.abs(r - 1.5) < 3.4) P.set(23 + x, y - 9 + r, x + r < 0 ? main[4] : x + r > 3 ? low[2] : main[3]);
    } },
    helmet: { cut: 8, drop: 3, draw: function (P, p, y, k) {
      var x, r, a, b, t = 'bcuvx', d; t = p === 'vc' ? 'cuvxX' : five(p[0]); begin();
      for (r = Math.floor(y - 4); r <= y + 9; r++) for (x = 7; x < 41; x++) { a = (x - 23.5) / (13.2 * k); b = (r - y - 8) / 12.6; if (a * a + b * b < 1) put(x, r, 0.5 - a * 0.36 - b * 0.12 + 0.5 * bump(x, r, 17.6, y + 0.4, 2, 5) - 0.14 * bump(x, r, 27, y + 1, 1.4, 6)); }
      for (r = Math.floor(y + 9); r < y + 26; r++) [-1, 1].forEach(function (s) { d = 4.6 - Math.max(0, r - y - 19) * 0.6; for (x = 0; x < d; x++) put(Math.round(23.5 + s * (13.4 * k - x)), r, (s < 0 ? 0.66 : 0.34) - x * 0.05); }); develop(P, t, CUTS);
      for (x = Math.ceil(23.5 - 13 * k); x <= 23.5 + 13 * k; x++) { P.set(x, y + 7, x < 20 ? 'X' : 'x').set(x, y + 8, x % 5 === 2 ? 'x' : 'c').set(x, y + 9, x % 5 === 2 ? 'v' : 'b').set(x, y + 10, 'a'); }
      begin(); for (r = Math.floor(y - 8); r < y + 7; r++) for (x = 17; x < 31; x++) { a = (x - 23.4) / (3.4 + (r - y) * -0.12); b = (r - y) / 8.4; if (Math.abs(a) < 1 && b > -0.96) put(x, r, 0.56 - a * 0.3 - ((x * 3 + r) % 5 < 1 ? 0.2 : 0) + (r < y - 5 ? 0.16 : 0)); } develop(P, 'kpqrs', CUTS);
    } }
  };
  function spectacles(P, g) {
    [-1, 1].forEach(function (s) { var x = Math.round(g.fx + s * g.sep + (s < 0 ? -0.3 : 0.3)), y = Math.round(g.eye), i, c = '5'; for (i = -3; i <= 3; i++) P.set(x + i, y - 3, i < 0 ? '3' : c).set(x + i, y + 4, c); for (i = -2; i <= 3; i++) P.set(x - 4, y + i, i < 1 ? '3' : c).set(x + 4, y + i, c); P.set(x - 2, y - 2, 'w').set(x - 3, y - 1, 'w').set(x - 1, y - 2, 'O').set(x + 3, y + 2, 'O'); if (s < 0) P.set(x + 5, y - 1, '4').set(x + 6, y - 1, '4'); P.set(x + s * 5, y - 1, c).set(x + s * 6, y - 1, c); });
  }

  /* ---- a whole portrait. Its layers are painted once, and put together for every picture of the film */
  var SICK = ['9YUàw', '9PYUw', '0RPQY', 'ûTRPQ', 'Â@TRP', 'ka@TR'];
  /* What nobody chose, and what stays with them for life: the jaw, the nose, how far apart the eyes are, how strong the brows, freckles, a small mark. One number each, all of them in one. */
  function bornWith(id) { function d(n, k) { return Math.floor(G.hash(+id || 0, k, 83) * n); } return ((((d(3, 1) * 3 + d(3, 2)) * 2 + d(2, 3)) * 2 + d(2, 4)) * 3 + d(3, 5)) * 4 + d(4, 6); }
  function nowOf(p) { return p.died ? '' : p.pose === 'sleep' ? 'sleep' : p.sick ? (p.wound && G.S && G.S.tick - p.wound < G.C.DAY * 6 ? 'hurt' : 'ill') : p.grief && G.S && p.grief > G.S.tick ? 'sad' : p.pose === 'dance' ? 'glad' : p.pose === 'talk' ? 'talk' : ''; }
  function st0(v) { return LOOKS[v.stage === 'child' || v.stage === 'teen' ? (v.sex === 'f' ? 'girl' : 'boy') : v.sex][v.style]; }
  function Portrait(v, mood, now, born) {
    var baby = v.stage === 'baby', kid = v.stage === 'child', teen = v.stage === 'teen', old = v.stage === 'elder', her = v.sex === 'f', g = Object.assign({ fx: 22.5 }, MEASURE[baby ? 'baby' : kid ? 'child' : teen ? (her ? 'girl' : 'boy') : v.sex]), n = born, extra, hat, drop, st;
    extra = n % 4; n = (n - extra) / 4; this.freckles = n % 3 === 0 && v.skin < 3 && (v.hair === 4 || v.hair === 3 || v.skin === 0); n = Math.floor(n / 3); this.strong = n % 2; n >>= 1; g.sep += (n % 2) * 0.4 - 0.2; n >>= 1; this.nose = n % 3; n = Math.floor(n / 3); g.jaw = (n - 1) * 0.045; this.spot = extra === 3;
    this.ring = her && !kid && !baby && !!st0(v).ears && !/^(leaf|reed_cape|hide_coat|woven_clothes)$/.test(v.wear) && extra < 2; this.v = v; this.g = g; this.mood = mood; this.now = now; this.sk = (now === 'ill' ? SICK : SKIN5)[v.skin]; this.hr = HAIR5[v.hair]; this.kept = {}; this.bare = {}; this.old = old; this.young = kid || baby || teen; this.her = her; this.baby = baby; if (baby) { this.freckles = this.spot = false; g.jaw = 0; kid = true; } this.kid = kid;
    hat = this.hat = v.hat && HATS[v.hat]; st = this.st = baby ? DOWN : old && !her && v.style === 5 ? WREATH : st0(v); drop = hat ? hat.drop : st.drop || 0; ['top', 'chin', 'eye', 'nose', 'mouth'].forEach(function (k) { g[k] += drop; }); this.cut = hat ? Math.round(g.top + hat.cut) : 0; this.collar = Math.min(44, g.chin + (kid ? 3 : 2.4));
  }
  Portrait.prototype.layer = function (key, make) { if (!this.kept[key]) { this.kept[key] = new G.Px(N, N); make.call(this, this.kept[key]); } return this.kept[key]; };
  function shine(v) { return v.hair ? [0.16, 0.36, 0.6, 0.82] : [0.16, 0.36, 0.64, 0.96]; }
  /* Big hair does not begin at once below a cap: it is pressed flat there and comes out little by little. */
  Portrait.prototype.tuck = function (P) { if (!this.hat || this.v.hat === 'hat') return P; for (var y = this.cut, x; y < this.cut + 18; y++) for (x = 0; x < N; x++) if (Math.abs(x - 23.5) > this.g.w * 0.57 + Math.sqrt(Math.max(0, y - this.cut - 5)) * 2.2) P.d[y * N + x] = '.'; return P; };
  Portrait.prototype.backHair = function (sway) { return this.layer('back' + sway, function (P) { var h = new Hair(this.g, this.hat && this.st.tail ? 12 : 0, sway); this.st.back(h, this.v); develop(P, this.hr, shine(this.v), this.hat && !this.st.tail ? this.cut : 0, true); if (!this.st.tail) this.tuck(P); }); };
  Portrait.prototype.bust = function () { return this.layer('bust', function (P) { if (this.baby) cradle(P, this.v); else drawBust(P, this.v, this.g, this.sk, this.collar); }); };
  Portrait.prototype.face = function () {
    return this.layer('face', function (P) {
      var g = this.g, sk = this.sk, v = this.v, i, a = Math.round(23.5 - g.w / 2) - 1, b = Math.round(23.5 + g.w / 2) - 1, y = Math.round(g.eye) - 1, c = CHEEK[v.skin], q, x, r;
      if (!this.baby) P.stamp(a, y, ['.ll', 'lsl', 'lds', 'lds', '.ls', '.s.'].map(function (s) { return s.replace(/l/g, sk[3]).replace(/s/g, sk[2]).replace(/d/g, sk[1]); })).stamp(b, y, ['ss.', 'sds', 'dDs', 'dDs', 'ds.', '.d.'].map(function (s) { return s.replace(/s/g, sk[1]).replace(/d/g, sk[1]).replace(/D/g, sk[0]); }));
      modelFace(g, v); develop(P, sk, this.now === 'ill' ? [0.1, 0.3, 0.56, 0.95] : [0.2, 0.4, 0.64, 0.95]);
      if ((this.her || this.young) && this.now !== 'ill') [-1, 1].forEach(function (s) { x = Math.round(g.fx + s * (g.sep + 1.6)); r = Math.round(g.nose - 0.4); [[0, 0], [1, 0], [-1, 0], [0, 1], [1, 1]].forEach(function (q) { if (sk.indexOf(P.get(x + q[0], r + q[1])) > 1) P.set(x + q[0], r + q[1], c); }); });
      function dim(x, y) { x = Math.round(x); y = Math.round(y); var i = sk.indexOf(P.get(x, y)); if (i > 1) P.set(x, y, sk[i > 2 ? i - 1 : 1]); }
      if (this.old) { for (i = -4; i < 5; i++) if (i !== 2) dim(g.fx + i, g.top + 10); for (i = -2; i < 4; i++) dim(g.fx + i, g.top + 12); [-1, 1].forEach(function (s) { var x = g.fx + s * g.sep; dim(x + s * 4, g.eye + 1); dim(x + s * 5, g.eye + 2); for (i = 0; i < 4; i++) dim(g.fx + s * (3.4 + i * 0.8), g.nose + 0.6 + i); }); }
      if (this.freckles) [[-8, -1], [-6, -2], [-5, 0], [-9, -2.4], [4, -1], [6, -2], [7, 0], [-1, -2]].forEach(function (q) { dim(g.fx + q[0], g.nose + q[1]); });
      if (this.spot && !this.kid) P.set(Math.round(g.fx + 6), Math.round(g.mouth), sk[0]);
    });
  };
  /* What moves in a face. s: lid 'open', 'half', 'shut', 'smile' · gaze -1, 0, 1 · smile 0, 1 · say 0, 1 */
  Portrait.prototype.features = function (P, s) {
    var g = this.g, sk = this.sk, v = this.v, m = /^(sad|ill|hurt)$/.test(this.now) ? 'sad' : this.mood, i, kid = this.kid, her = this.her || kid, tall = kid ? 4 : her || this.young ? 3 : 2, y = Math.round(g.eye), xl = Math.round(g.fx - g.sep), xr = Math.round(g.fx + g.sep), iris = IRIS[v.eyes], lip = LIP[v.skin], b = this.hr, map, rows;
    drawEye(P, xl, y, -1, tall, her, s.lid, s.gaze, iris, sk); drawEye(P, xr, y, 1, tall, her, s.lid, s.gaze, iris, sk);
    i = v.hair > 5 ? [b[2], b[1]] : v.hair === 5 || v.hair === 4 ? [b[1], b[1]] : [b[v.hair ? 1 : 0], b[0]]; var top = y - (kid ? 6 : 5); drawBrow(P, xl, top, -1, BROW[m][0], her ? 0 : 1 + this.strong, i); drawBrow(P, xr, top - (m === 'curious' ? 1 : 0), 1, BROW[m][1], her ? 0 : 1 + this.strong, i);
    i = Math.round(g.fx); y = Math.round(g.nose); var dark = v.skin > 3 || her ? sk[1] : sk[0]; if (kid) P.set(i - 1, y, sk[1]).set(i, y, sk[1]).set(i + 1, y, sk[1]); else if (this.nose === 1) P.set(i - 1, y, dark).set(i + 1, y, dark).set(i, y + 1, sk[1]); else P.set(i - 2, y, dark).set(i + 1, y, dark).set(i - 1, y + 1, sk[1]).set(i, y + 1, sk[1]).set(i + 2, y - 1, this.nose ? sk[1] : P.get(i + 2, y - 1)); P.set(i - 1, y - 1, sk[3]);
    map = kid ? { d: lip[0], e: lip[0], l: sk[1], t: 'w', o: v.skin > 3 ? 'k' : 'a' } : her || this.young ? { d: lip[0], e: lip[0], u: lip[1], l: lip[2], h: lip[3], t: 'w', o: v.skin > 3 ? 'k' : 'a' } : { d: v.skin > 3 ? sk[0] : lip[0], e: sk[1], u: null, l: v.beard ? lip[2] : sk[1], h: v.beard ? lip[2] : sk[1], t: 'w', o: 'a' };
    rows = (kid ? SMALL : MOUTH)[this.now === 'sleep' ? 'careful' : this.now === 'talk' && s.say ? 'talk' : m][s.smile ? 1 : 0]; drawMouth(P, i, Math.round(g.mouth), rows, map);
  };
  Portrait.prototype.frontHair = function (sway) {
    return this.layer('front' + sway, function (P) {
      var g = this.g, h = new Hair(g, 0, sway), t, st = this.st; st.front(h, this.v); this.tuck(develop(P, this.hr, shine(this.v), this.cut, true)); t = five(tieOf(this.v));
      if (st.ties && !this.hat) st.ties.forEach(function (q) { var x = Math.round(h.X(q[0])), y = Math.round(h.Y(q[1])), w = Math.round(q[2]), i; for (i = -w; i < w; i++) P.set(x + i, y, t[i < 0 ? 4 : 2]).set(x + i, y + 1, t[i < 0 ? 2 : 1]); });
    });
  };
  Portrait.prototype.beard = function (sway) { return this.layer('beard' + (this.old ? sway : 0), function (P) { var h = new Hair(this.g, 0, sway); beard(h, this.old); moustache(h, this.g); develop(P, this.hr, shine(this.v), 0, true); }); };
  /* Everything but eyes, brows, nose and mouth, which `features` puts in between, if there is any. */
  function lift(P, layer, up) { P.blit(layer, 0, -up); if (up) for (var x = 0, i = NN - N * up; i + x < NN; x++) if (layer.d[i + x] !== '.') P.d[i + x] = layer.d[i + x]; return P; }                      // one row higher, and the lower edge stays where it is
  Portrait.prototype.whole = function (s, features) {
    var P = new G.Px(N, N), me = this, sk = this.sk, face = new G.Px(N, N), hair = this.frontHair(s.sway), i, x, y, c, b, g = this.g; lift(lift(P, this.backHair(s.sway), s.head), this.bust(), s.up); face.blit(this.face(), 0, 0); if (features) this.features(face, s);
    for (y = 2; y < N; y++) for (x = 1; x < N; x++) { i = y * N + x; if (hair.d[i] === '.' && (hair.d[i - N] !== '.' || hair.d[i - N - 1] !== '.')) { c = sk.indexOf(face.d[i]); if (c > 1) face.d[i] = sk[c - 1]; } }                      // the hair throws a little shadow
    if (this.v.beard) { b = this.beard(s.sway); for (i = 0; i < NN; i++) if (b.d[i] !== '.') { x = i % N; y = (i / N) | 0; c = y - Math.round(g.mouth); if (!features || !(c === 1 && Math.abs(x - g.fx) < 3.4 || c === 2 && Math.abs(x - g.fx) < 2.4)) face.d[i] = b.d[i]; } }
    face.blit(hair, 0, 0);
    if (this.hat) { for (y = this.cut; y < this.cut + 6; y++) for (x = 0; x < N; x++) { i = y * N + x; c = sk.indexOf(face.d[i]); if (c > 1) face.d[i] = sk[c - 1]; } face.blit(this.layer('hat', function (Q) { me.hat.draw(Q, me.v.hatPaint, Math.round(g.top), g.w / 24); }), 0, 0); }
    if (this.now === 'hurt' && !this.hat && !this.baby) {                                                                       /* a strip of linen around the head, knotted at the side */
      for (x = Math.ceil(23.5 - g.w / 2 - 2.6); x <= 23.5 + g.w / 2 + 2.6; x++) for (i = 0; i < 4; i++) { y = Math.round(g.top + 9.6 - (x - 23.5) * 0.09 - Math.pow((x - 23.5) / 15, 2) * 1.6) + i; if (face.get(x, y) !== '.') face.set(x, y, i === 3 ? (x < 18 ? 'Y' : 'Z') : (x + i * 4) % 9 < 2 ? 'Y' : x < 30 ? 'U' : i ? 'Y' : 'U'); }
      x = Math.round(23.5 + g.w / 2 + 1.6); y = Math.round(g.top + 7.6); face.stamp(x, y, ['UY.', 'YYU', '.ZYU', 'YU.Y', 'ZY..', '.Z..']);
    }
    if (this.ring) [-1, 1].forEach(function (d) { x = Math.round(23.5 + d * (g.w / 2 + 0.6)); y = Math.round(g.eye) + 5; if (face.get(x, y - 1) === '.') y--; face.set(x, y, 'x').set(x + s.sway, y + 1, 'X').set(x + s.sway, y + 2, 'v'); });
    if (this.baby) face.blit(this.layer('hood', function (Q) { hood(Q, me.v); }), 0, 0);
    if (this.v.glasses && features) spectacles(face, g); return lift(P, face, s.head);
  };
  Portrait.prototype.px = function (s) { return this.whole(s, true).contour(); };
  /* The same person small, 20 x 20, for lists: the large picture seen from farther away (of the pixels that fall together the most frequent one stays), and a face of its own. */
  var M = 20;
  function far(P, k, y0) {
    var Q = new G.Px(M, M), cols = [], rows = [], i, j, u, d = P.d, r = 0.33 / k, l = new Array(9), c, n, m, best, a, b; for (i = 0; i < M; i++) for (u = -1; u <= 1; u++) { a = Math.round((i - 9.5) / k + 23.5 + u * r); b = Math.round((i - 0.5) / k + y0 + u * r); cols.push(a < 0 || a >= N ? -1 : a); rows.push(b < 0 || b >= N ? -1 : b); }
    for (j = 0; j < M; j++) for (i = 0; i < M; i++) {
      n = 0; for (a = 0; a < 3; a++) for (b = 0; b < 3; b++) { c = rows[j * 3 + a] < 0 || cols[i * 3 + b] < 0 ? '.' : d[rows[j * 3 + a] * N + cols[i * 3 + b]]; l[a * 3 + b] = c; if (c === '.') n++; } if (n > 4) continue;
      best = l[4]; m = best === '.' ? 0 : 1.6; for (a = 0; a < 9; a++) if (a !== 4 && l[a] === best) m++; if (best === '.') m = 0; if (m < 4) for (a = 0; a < 9; a++) if (l[a] !== '.' && l[a] !== best) { n = 0; for (b = 0; b < 9; b++) if (l[b] === l[a]) n++; if (n > m) { m = n; best = l[a]; } } Q.d[j * M + i] = best;
    } return Q;
  }
  Portrait.prototype.smallPx = function (s) {
    var g = this.g, v = this.v, tall = this.hat || this.st.drop, k = tall ? 0.43 : 0.465, y0 = Math.max(0, g.top - (this.hat ? 9 : this.st.drop ? 9 : 4)), sk = this.sk, P, x, y, e, m = /^(sad|ill|hurt)$/.test(this.now) ? 'sad' : this.mood, lip = LIP[v.skin], iris = 'bchm'[v.eyes], brow = v.hair > 5 ? this.hr[1] : this.hr[v.hair ? 1 : 0], fx, me = this, kid = this.kid;
    P = s.up + '|' + s.sway; if (!this.bare[P]) { this.bare[P] = far(this.whole({ up: s.up * 2, head: 0, sway: s.sway }), k, y0); if (!s.up && !s.sway) this.kept = {}; } P = this.bare[P].clone();          /* most of a long list is never seen: no layers are kept for its first picture */
    fx = Math.round((g.fx - 23.5) * k + 9.5); y = Math.round((g.eye - y0) * k + 0.5) - (kid ? 0 : 1);
    function on(x, y, c) { if (sk.indexOf(P.get(x, y)) >= 0 || v.beard) P.set(x, y, c); }
    [-1, 1].forEach(function (d) {
      x = Math.round((g.fx + d * g.sep - 23.5) * k + 9.5) - (d < 0 ? 1 : 0); if (s.lid === 'shut' || s.lid === 'glad') { P.set(x, y, sk[2]).set(x + 1, y, sk[2]).set(x, y + 1, 'k').set(x + 1, y + 1, 'k').set(x, y + 2, sk[2]).set(x + 1, y + 2, sk[2]); }
      else { e = s.gaze > 0 ? 1 : 0; P.set(x, y, s.lid === 'half' ? sk[2] : 'k').set(x + 1, y, s.lid === 'half' ? sk[2] : 'k').set(x, y + 1, 'k').set(x + 1, y + 1, 'k').set(x + e, y + 1, 'w').set(x + e, y + 2, 'k').set(x + 1 - e, y + 2, iris); }
      e = y - 2 - (m === 'curious' && d > 0 || m === 'playful' && d > 0 ? 1 : 0); on(x, e + (d < 0 && (m === 'sad' || m === 'careful') || d > 0 && m === 'hardy' ? 1 : 0), brow); on(x + 1, e + (d > 0 && (m === 'sad' || m === 'careful') || d < 0 && m === 'hardy' ? 1 : 0), brow);
      if (v.glasses) { P.set(x - 1, y + 1, '4').set(x + 2, y + 1, '4').set(x - 1, y, '4').set(x + 2, y, '4').set(x, y + 3, '4').set(x + 1, y + 3, '4'); if (d < 0) P.set(x + 3, y, '4'); }
    });
    y = Math.round((g.mouth - y0) * k + 0.5); x = fx - 1; if (v.beard) P.set(x, y, lip[2]).set(x + 1, y, lip[2]); else { P.set(x, y, lip[0]).set(x + 1, y, lip[0]); if (s.say) P.set(x, y + 1, 'k').set(x + 1, y + 1, 'k'); e = s.smile || m === 'playful' || m === 'kind'; if (e) P.set(x - 1, y - 1, s.smile ? lip[0] : sk[1]).set(x + 2, y - 1, s.smile ? lip[0] : sk[1]); if (s.smile && m !== 'careful' && m !== 'hardy') P.set(x, y, 'w').set(x + 1, y, 'w').set(x, y + 1, lip[0]).set(x + 1, y + 1, lip[0]); }
    P.set(fx, Math.round((g.nose - y0) * k + 0.5) - 1, sk[1]); return P.contour();
  };

  /* ---- the films. A step is written as six letters: shoulders up, head up, lid (o open, h half, x shut, s a smile in the eyes, g laughing), gaze (l, -, r), mouth (- at rest, s smile, t talk), strands (l, -, r) */
  var STEPS = {
    kind: '00o--- 00o--- 10o--- 11o--- 11o--- 11x--- 11o--- 01o--- 00o--- 00s-s- 00s-s- 00s-sr 00s-sr 10s-s- 11o--- 11o--- 11ol-- 11ol-- 11x--- 01o--- 00o--l 00o--l 00o--- 00o---',
    hardy: '00o--- 00o--- 10o--- 11o--- 11o--- 11o--- 01x--- 00o--- 00or-- 00or-- 00or-- 00or-r 00o--r 10o--- 11o-s- 11o-s- 11o-s- 11o-s- 01o--- 00x--- 00o--l 00o--l 00o--- 00o---',
    curious: '00o--- 00o--- 10o--- 11ol-- 11ol-- 11ol-- 01x--- 00or-- 00or-- 00or-- 00o--r 00o--r 00o--- 10x--- 11o-s- 11o-s- 11o-s- 11o-s- 01o--- 00o--- 00o--l 00o--l 00o--- 00o---',
    playful: '00o--- 00s-s- 10s-s- 11s-s- 11s-s- 11o--- 01x--- 00o--- 00or-r 00or-r 00o-s- 00s-s- 00s-s- 10s-s- 11o--- 11o--- 11ol-- 11ol-- 01o--- 00o--l 00o--l 00x--- 00o--- 00o---',
    careful: '00o--- 00o--- 10o--- 11o--- 11x--- 11o--- 01ol-- 00ol-- 00ol-- 00ol-r 00o--r 00x--- 00o--- 10or-- 11or-- 11or-- 11o--- 11o-s- 01o-s- 00o-s- 00o--l 00x--l 00o--- 00o---',
    sad: '00o--- 00o--- 10o--- 11o--- 11h--- 11h--- 11o--- 01o--- 00x--- 00x--- 00h--r 00o--r 00o--- 10ol-- 11ol-- 11ol-- 11h--- 11o--- 01o--- 00o--- 00x--l 00h--l 00o--- 00o---',
    ill: '00h--- 00h--- 10h--- 11h--- 11h--- 01x--- 00x--- 00x--- 00h--- 10h--- 11h--- 11h--- 01h--- 00x--- 00x--- 00h--- 10h--- 11h--- 11h--- 01h--- 00x--- 00x--- 00x--- 00h---',
    sleep: '00x--- 00x--- 00x--- 10x--- 10x--- 11x--- 11x--- 11x--- 11x--- 11x--- 11x--r 11x--r 11x--- 11x--- 01x--- 01x--- 00x--- 00x--- 00x--- 00x--- 00x--- 00x--- 00x--- 00x---',
    talk: '00o-t- 00o--- 10o-t- 11o-t- 11o--- 11o-t- 11x--- 01o-t- 00o--- 00o-t- 00or-r 00or-r 00or-- 10o-t- 11o--- 11o-t- 11s-s- 11s-s- 11x-t- 01o--- 00o-t- 00o-tl 00o--l 00o---',
    glad: '00s-s- 00s-s- 10s-s- 11g-s- 11g-sr 11g-sr 11g-s- 01s-s- 00s-s- 00s-sl 00s-sl 00s-s- 10s-s- 11s-s- 11x-s- 11s-s- 11s-sr 11g-sr 01g-s- 00g-s- 00g-s- 00s-sl 00s-sl 00s-s-'
  }, LID = { o: 'open', h: 'half', x: 'shut', s: 'smile', g: 'glad' }, NOWS = ['', 'sleep', 'ill', 'sad', 'glad', 'talk', 'hurt'], MOODS = ['curious', 'hardy', 'kind', 'playful', 'careful'];
  STEPS.hurt = STEPS.sad; Object.keys(STEPS).forEach(function (k) { STEPS[k] = STEPS[k].split(' '); });
  function stateOf(q) { return { up: +q[0], head: +q[1], lid: LID[q[2]], gaze: q[3] === 'l' ? -1 : q[3] === 'r' ? 1 : 0, smile: q[4] === 's' ? 1 : 0, say: q[4] === 't' ? 1 : 0, sway: q[5] === 'l' ? -1 : q[5] === 'r' ? 1 : 0 }; }
  /* Which picture belongs to a step: the same canvas for the same picture. `small` leaves out what is too fine for lists. */
  function film(p, small) {
    var v = G._.seen(p), mood = G._.moodOf(p), now = nowOf(p), q = new Portrait(v, mood, now, bornWith(p.id)), steps = STEPS[now || mood], done = {}, c, left = steps.filter(function (s, i) { return steps.indexOf(s) === i; }).length;
    function at(f) { var s = steps[f % steps.length]; if (small) s = s[0] + '0' + (s[2] === 's' ? 'o' : s[2]) + (s[3] === 'l' ? '-' : s[3]) + s.slice(4); if (done[s]) return done[s]; done[s] = (small ? q.smallPx(stateOf(s)) : q.px(stateOf(s))).canvas(); if (!--left) q.kept = q.bare = {}; return done[s]; }
    c = at(0); c.film = { n: steps.length, ms: now === 'sleep' ? 260 : now === 'talk' ? 170 : 210, at: G.hash(+p.id || 1, 5, 9), all: [c], draw: at }; return c;
  }
  /* Everything that can be seen, in one key. */
  function faceKey(p, kind) { return kind + ((G._.lookNumber(p, G.stage ? G.stage(p) : 'adult') * 5 + MOODS.indexOf(G._.moodOf(p))) * 8 + NOWS.indexOf(nowOf(p))) + '|' + bornWith(p.id); }
  /* A person large, 48 x 48, for their card, and small, 20 x 20, for lists. Both move (G._.nowOf in js/60-art.js). */
  G._.portraitArt = function (p) { return G._.remembered(faceKey(p, 'P'), function () { return film(p); }); };
  G._.faceArt = function (p) { return G._.remembered(faceKey(p, 'F'), function () { return film(p, true); }); };
  function still(p, s) { return [new Portrait(G._.seen(p), G._.moodOf(p), nowOf(p), bornWith(p.id)), Object.assign({ up: 0, head: 0, lid: 'open', gaze: 0, smile: 0, say: 0, sway: 0 }, s)]; }
  G._.portraitPx = function (p, s) { s = still(p, s); return s[0].px(s[1]); };
  G._.facePx = function (p, s) { s = still(p, s); return s[0].smallPx(s[1]); };

  /* ---- the contact sheet: node tools/sheet.js heads out.png scale=6 ---- */
  /* The portraits: forty people of all ages, large and small. node tools/sheet.js faces out.png scale=3 seed=2 */
  G._.faceSheet = function (seed) {
    var AGES = ['adult', 'elder', 'child', 'adult', 'teen', 'adult', 'elder', 'baby', 'child', 'adult'], WEAR = ['leaf', 'reed_cape', 'hide_coat', 'woven_clothes', 'dyed_clothes', 'wool_cloak', 'modern_clothes', 'tunic one', 'tunic two', 'tunic three', 'tunic four'], HEADS = ['straw hat', 'leather hat', 'wool cap', 'hide cap'], cells = [], i;
    function one(i) {
      function d(k, n) { return Math.floor(G.hash(i * 7 + 3, k, (seed || 1) * 13 + 1) * n); } var p = { id: (seed || 1) * 100 + i, sex: d(1, 2) ? 'f' : 'm', look: { skin: d(4, 6), hair: d(5, 6), style: d(6, 6), eyes: d(7, 4), beard: d(8, 2), dye: d(9, 8) }, trait: {}, wear: { id: WEAR[d(3, 11)] }, head: d(10, 6) ? null : HEADS[d(11, 4)] }, v, s; p.trait[MOODS[d(2, 5)]] = 1;
      v = G._.seen(p, AGES[i % 10]); v.glasses = d(12, 9) === 0; s = { up: 0, head: 0, lid: 'open', gaze: 0, smile: i % 4 === 3 ? 1 : 0, say: 0, sway: 0 }; cells.push({ label: AGES[i % 10], px: [new Portrait(v, G._.moodOf(p), '', bornWith(p.id)).px(s), new Portrait(v, G._.moodOf(p), '', bornWith(p.id)).smallPx(s)] });
    }
    for (i = 0; i < 40; i++) one(i); return cells;
  };
  G._.headSheet = function () {
    var cells = [], six = [0, 1, 2, 3, 4, 5], AROUND = [0, 2, 1, 3], HAIRED = [1, 5, 3, 0, 4, 0], SKINNED = [2, 1, 0, 4, 3, 5];
    function who(sex, style, more) { return Object.assign({ stage: 'adult', sex: sex, skin: SKINNED[style], hair: HAIRED[style], style: style, eyes: 0, dye: style, wear: 'woven_clothes', paint: null, hat: null, hatPaint: null, glasses: false, scarf: '', beard: false }, more); }
    function one(v, view, o) {                                                          // on a collar, so that one sees where the neck is
      var small = v.stage === 'child' || v.stage === 'baby', p = new G.Px(21, 24), b = G._.headBack(v, view, o), x = 10, y = 16, i, w; if (b) p.hang(b, x, y);
      for (i = 0; i < 5; i++) { w = (small ? 5 : 7) + (i ? 2 : 0); p.rect(x - (w >> 1), y + i, w - (small ? 1 : 0), 1, i > 3 ? 'd' : 'e'); } return p.hang(G._.head(v, view, o), x, y).contour();
    }
    function cell(label, px) { cells.push({ label: label, px: px }); }
    [['f', 'adult', 'her'], ['m', 'adult', 'his'], ['f', 'child', 'a girl s'], ['m', 'child', 'a boy s']].forEach(function (s) { six.forEach(function (n) { cell(s[2] + ' ' + n, AROUND.map(function (d) { return one(who(s[0], n, { stage: s[1] }), d); })); }); });
    cell('a baby', AROUND.map(function (d) { return one(who('f', 1, { stage: 'baby' }), d); }));
    six.forEach(function (n) { cell('ages', ['child', 'teen', 'adult', 'elder'].map(function (a) { return one(who(n % 2 ? 'f' : 'm', n, { stage: a, hair: a === 'elder' ? 6 + (n >> 1) % 2 : HAIRED[n], beard: n % 2 === 0 && a !== 'child' && a !== 'teen' }), 0); })); });
    cell('skins', six.map(function (n) { return one(who(n % 2 ? 'm' : 'f', 4 - n % 2 * 4, { skin: n, hair: 1 }), 0); }));
    cell('hair colors', [0, 1, 2, 3, 4, 5, 6, 7].map(function (n) { return one(who(n % 2 ? 'm' : 'f', n % 6, { hair: n, skin: 1 }), 0); }));
    cell('beards', six.map(function (n) { return one(who('m', n, { beard: true, stage: n > 3 ? 'elder' : 'adult', hair: n > 3 ? 7 : HAIRED[n] }), n % 2 ? 2 : 0); }));
    cell('eyes open, shut, happy, mouth, down, up', [{}, { eyes: 'shut' }, { eyes: 'happy' }, { mouth: 1 }, { nod: -1 }, { nod: 1 }].reduce(function (a, o) { return a.concat([one(who('f', 4), 0, o), one(who('m', 0), 2, o)]); }, []));
    cell('swing', [-1, 0, 1].reduce(function (a, n) { return a.concat([one(who('f', 4), 2, { swing: n }), one(who('f', 1), 0, { swing: n }), one(who('f', 2, { stage: 'child' }), 1, { swing: n })]); }, []));
    [['hat', 'ed'], ['cap', 'BA'], ['helmet', 'vc']].forEach(function (h) { cell(h[0], AROUND.map(function (d, i) { return one(who(i % 2 ? 'm' : 'f', i + 1, { hat: h[0], hatPaint: h[1], stage: i === 3 ? 'child' : 'adult' }), d); })); });
    cell('ribbons', ['sd_own1', 'sd_free2', 'sd_open2', 'sd_sky1'].map(function (r, i) { return one(who(i % 2 ? 'm' : 'f', i + 1), AROUND[i], { ribbon: r, swing: i % 3 - 1 }); }));
    cell('spectacles, scarves', AROUND.map(function (d, i) { return one(who(i % 2 ? 'm' : 'f', i, { glasses: true, scarf: ['pq', 'Az', 'ed', 'vx'][i] }), d); }));
    return cells;
  };
})();
