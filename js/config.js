/* Site settings. This is the file to edit for day-to-day changes. */
window.LG = window.LG || {};
LG.config = {
  /* Scrolling announcement bar, on every page */
  announcements: ['Try our products for free', 'Pre-order our handcream now and get amazing gifts', 'Free Shipping Across Malaysia'],

  /* Body Care launch stage:
     'teaser'   "Coming to you in March 2027" page, hand creams cannot be bought
     'preorder' hand creams show a single PRE-ORDER button
     'live'     hand creams are on normal sale (the main layout in the proposal)
     'auto'     teaser until preorderDate, then preorder
     To preview a stage without changing this, add ?stage=teaser (or preorder, live, auto) to any page address. */
  bodyCareStage: 'live',
  preorderDate: '2027-03-01',
  launchLabel: 'March 2027',

  whatsapp: '60193836633',
  whatsappLabel: '+60 19-383 6633',
  instagram: { label: '@legendaryofficial.my', url: 'https://www.instagram.com/legendaryofficial.my/' },
  facebook: { label: 'LegendaryPerfumeMY', url: 'https://www.facebook.com/LegendaryPerfumeMY' },
  tiktok: 'https://www.tiktok.com/@legendary.my',
  shopee: 'https://shopee.com.my/legendaryperfume',
  office: {
    name: 'Legendary Distribution Sdn Bhd',
    address: '12E, Pusat Teknologi Sunsuria, Jalan Teknologi, Taman Sains Selangor, PJU 5, Kota Damansara, 47810 Petaling Jaya, Selangor',
    mapQuery: 'Legendary Distribution Sdn Bhd, Pusat Teknologi Sunsuria, Jalan Teknologi, Kota Damansara, 47810 Petaling Jaya, Selangor'
  },

  /* Membership */
  tiers: [
    { name: 'Tier 1', from: 0, title: 'Every member starts here', perks: [], birthday: 1 },
    { name: 'Tier 2', from: 200, gift: 'Free handcream', title: 'From RM 200 spend and above', perks: ['Free handcream (automatically rewarded once you reach Tier 2)', '1.5 x point on your birthday month'], birthday: 1.5 },
    { name: 'Tier 3', from: 800, gift: 'Free shower oil', title: 'From RM 800 spend and above', perks: ['Free shower oil (automatically rewarded once you reach Tier 3)', '2 x point on your birthday month'], birthday: 2 }
  ],
  vouchers: [
    { id: 'welcome20', name: 'RM20 welcome voucher', off: 20, points: 0, minSpend: 100, once: true, art: 'img/banners/voucher-1.jpg' },
    { id: 'rm5', name: 'RM5 voucher', off: 5, points: 200, minSpend: 0, art: 'img/banners/voucher-2.jpg' },
    { id: 'rm15', name: 'RM15 voucher', off: 15, points: 400, minSpend: 0, art: 'img/banners/voucher-2.jpg' }
  ]
};
