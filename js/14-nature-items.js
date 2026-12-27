/* Garden of Two — a home for bees. Bees live in hollow trees (js/26-nature.js); this is the first one that people made for them. In the same shape as js/10-catalog.js and js/11-recipes.js. */
(function () {
  G.INV.skep = {
    id: 'skep', name: 'Beehive', kind: 'place', era: 3, want: 'food', uses: { reed: 4, fiber: 2, cord: 1 }, with: ['rock_knife', 'torch'], at: null, needs: ['basket', 'torch'], makes: 1, w: 1, h: 1, multi: true, fx: { food: 1, joy: 1 },
    spark: 'Every time I want honey I climb a tree and get stung. What if the bees lived in a basket, down here, next to the beans?',
    does: 'Bees live beside the fields and the orchard. Honey and wax without climbing, and more of everything that flowers.',
    how: 'Reed and straw were coiled into a basket, or clay into a tube, and closed but for one small hole. A swarm was shaken into it, and smoke kept the bees calm while somebody took a part of the comb.',
    when: 'honey from wild nests at least 8,000 years ago; hives in rows in Egypt about 4,400 years ago and at Tel Rehov about 900 BC'
  };
})();
