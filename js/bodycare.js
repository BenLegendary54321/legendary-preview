/* Unwritten Collection hand creams.
   Price RM188 is the figure shown in the proposal. Confirm it before launch.
   notes and ingredients: only The First Note is given in the proposal. Fill in the others
   (same format) and their NOTES section and scent profile will appear by themselves. */
window.LG = window.LG || {};
(function () {
  var copy = 'Part of our Unwritten Collection, this rich hand cream is made for the little moments in your day. Formulated with Manuka and French Black Bee Honey, this caring cream helps nourish and soothe dry hands, while niacinamide helps them look brighter over time. Scented by our perfume house, it\'s a small note of care you can carry anywhere.';
  function cream(id, name, scent, best, extra) {
    return Object.assign({ id: id, name: name, scent: scent, type: 'bodycare', collection: 'unwritten', price: 188, size: '30 ml Hand Cream', pdpSize: '30 ml Hand Cream',
      image: 'img/products/' + id + '.jpg', bestseller: best, soldOut: false, description: copy }, extra || {});
  }
  LG.bodycare = [
    cream('the-first-note', 'The First Note', 'Orchid', true, {
      ingredients: 'Water, Mineral Oil, Glycerin, Ethylhexyl Palmitate, Fragrance, Cetearyl Alcohol, Glyceryl Stearate, Sorbitol, Niacinamide, Phenoxyethanol, Petrolatum, Lauric/Myristic/Palmitic/Stearic Glycerides, PEG-100 Stearate, Hydroxyacetophenone, Polysorbate 20, Carbomer, Triethanolamine, C13-14 Isoparaffin, Trehalose, Betaine, Polyacrylamide, Allantoin, Mel, Squalane, Hydroxyethylcellulose, Disodium EDTA, Dimethiconol, Isododecane, Isohexadecane, Laureth-7, Coffea Arabica (Coffee) Seed Oil, Lactic Acid, Butylene Glycol, CI 19140, Citrus Reticulata (Tangerine) Peel Extract, CI 16255, Sericin, Honey Extract',
      notes: { top: ['Bergamot', 'Green Accord', 'Pear', 'Apple'], heart: ['Raspberry', 'Jasmine', 'Lily of the Valley', 'Ylang-Ylang', 'Rose'], base: ['Musk', 'Cedar', 'Patchouli', 'Vanilla', 'Amber'] },
      accords: [7, 7, 8, 3, 3, 3, 5, 3], hours: 6, sillage: 3, gender: 50, occasion: ['Everyday', 'Work'], time: ['Day'], season: ['Spring', 'Summer']
    }),
    cream('a-personal-note', 'A Personal Note', 'White Musk', true),
    cream('just-a-little-note', 'Just A Little Note', 'Tea Leaves', true),
    cream('note-to-self', 'Note To Self', 'Bergamot', false),
    cream('a-heartfelt-note', 'A Heartfelt Note', '', false)
  ];
})();
