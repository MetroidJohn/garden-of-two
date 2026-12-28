# Forms: the raw stuff of their own imagination

Everybody in Garden of Two has a small neural network of their own. When something has worn on them long enough, it looks at what bothers them and
what they have on hand and thinks of something. Often that is one of the 159 inventions in js/10-catalog.js. But they also think of things nobody wrote down:
a *form* (a hat, a whistle, a ladder) made of a *material* they happen to have (reeds, bone, clay, bronze). "Reed hat", "Bone whistle", "Clay cup". Each
combination is a new invention with its own name, recipe, picture and date. This file describes the forms; the choosing is done by their minds.

You write a set of forms: data, words and picture together.

    G.FORMS.hat = {
      name: 'hat',                         // lower case; the full name becomes "Reed hat"
      want: 'warmth',                      // what it answers: carry food warmth rest gather craft joy health learn store travel
      kind: 'wear', slot: 'head',          // kind: tool (a working tool, kept), goods (a thing for the home or for play), wear (only hat and cap, slot 'head'), place (stands outdoors)
      mats: ['reed', 'hide', 'cloth'],     // 2 to 6 materials it could really be made of, from the table below, simplest first
      uses: { '*': 2, cord: 1 },           // what is used up; '*' is the chosen material. At most 3 different things, 1 to 5 units in all (places up to 10)
      with: ['bone_needle'],               // the tool that shapes it, 0 to 2
      withFor: { reed: ['rock_knife'] },   // optional: a different tool for a certain material (metals: with 'stone' at the forge or smelter, see atFor)
      at: null, atFor: { clay: 'campfire' },  // where it is made: clay must be fired (campfire or kiln), metal and glass at the smelter or forge
      needs: [],                           // know-how that must be there, 0 to 1
      fx: { warmth: 1 },                   // 1 point in one domain; 2 only for something really useful
      warm: 1,                             // wear only
      w: 2, h: 1, look: 'monument',        // places only: size in tiles, and one of hut house tower dome shed stall monument garden machine pool
      sparks: ['The sun sits on my head all day like a hot stone.', 'Rain runs down my neck no matter how I stand.'],
      does: 'Keeps sun and rain off.',
      how: 'Reeds are plaited in a spiral from the crown outward, then the brim is bound with cord.',
      art: [16 strings of 16 letters]      // the material is drawn with 6 (a glint), 9 (light), 8 (middle), 7 (dark) and 0 (its darkest tone); everything else in normal palette letters
    };

Rules
- Every form must need at least one earlier invention (a tool, cord, a place), whatever the material. That is a firm rule.
- Ids used in uses, with, at and needs must exist in js/10-catalog.js. Something made early (reed, bone, clay) must not need late tools.
- `sparks`: two or three, each the thought in the person's own words when the idea strikes, first person, at most 110 characters, starting from something felt or noticed. No knowledge they could not have. Do not name the material, since it varies.
- `does`: at most 55 characters. `how`: one true sentence of at most 165 characters about how such things are made. American spelling, no exclamation marks, no emoji, no dashes as punctuation.
- The picture follows design/ART.md exactly (read it): 14 x 14 inside, light from the top left, outline added for you. It must be recognisable in every one of its materials; test at least three on the sheet.
- Friendly and peaceful things only.

Materials (light, middle, dark, a glint, the darkest tone): js/12-forms.js defines `G.MATS` with the look and the adjective of each. Inside of a surface the middle tone gets a weave, a grain or specks by itself (`G.formArt`), so do not draw any. The materials: reed, leaf, fiber (Grass), stick (Wooden), plank (Wooden), bark, hide, leather, bone, shell, feather, stone, clay, wool, cloth, wax, paper, copper, bronze, iron,
glass, steel, plastic, rubber. Do not offer both stick and plank for the same form, since they make the same name.

Tools lie on the diagonal, the handle at the lower left and the head at the upper right, because people hold them that way.

**Movement.** Every form moves: `MOVES` in js/61-icons-forms.js has one entry for each, a film as in design/MOVING.md. A form without one stands still.

**Outdoors.** A form of the kind `place` is not shown in the town by its small picture but by a large one, in js/65-builds-own.js: as big as the thing would be beside a person of 30 pixels, on one tile, in all materials, with moving parts. One without a large picture stands there as its small one.

Pictures are made anew from form and material whenever a world is opened; what an old world has saved in `art` is only used when nobody knows the form anymore.

See your work: `node tools/forms-sheet.js <out.png> hat,cap,...` draws each form in all its materials, checks the data against these rules and lists what is wrong.
