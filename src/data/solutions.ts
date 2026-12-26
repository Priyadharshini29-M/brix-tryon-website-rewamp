/**
 * Copy for the Solutions page (pages/Solutions.tsx).
 * Feature facts (names, one-liners, bullets, status) live in content.ts; calls to action in common.ts.
 */

export const solutionsPage = {
  pill: 'Solutions',
  meta: 'Solutions | Brix Try-On',
  hero: {
    kicker: 'Solutions',
    pre: 'Make Every Look Worth', em: 'Adding to Cart.',
    lede: 'Let shoppers try on their favorite pieces, find their size and style complete outfits. Showcase your collection with AI-generated catalogue images and reconnect with shoppers through the looks they loved.',
    wearing: 'Now showing',
    drag: 'Drag to turn',
    sceneLabel: '3D ring of shoppers wearing their try-on looks. It turns by itself; drag to turn it.',
  },

  /** The numbered sections, in page order. */
  sections: [
    { id: 'virtual-try-on', kicker: 'One photo. A whole new look.', status: 'live', title: ['Virtual', 'Try-On'],
      lede: 'Let shoppers see themselves in your collection with just one photo. Turn every try-on into a chance to connect.',
      points: [
        ['True to Every Detail', 'From fabric textures to tiny buttons, your designs stay true to the original while keeping each shopper’s natural shape.'],
        ['Unlock the Look', 'Shoppers share their WhatsApp number or email to reveal their full-size look, helping you capture interested leads.'],
        ['From Selfie to Shopping Bag', 'No downloads. No sign-ups. Just snap a photo, try it on and add to cart.'],
      ], cta: '' },
    { id: 'size-recommendation', kicker: 'Less guesswork. Better fit.', status: 'live', title: ['Size', 'Recommendation'],
      lede: 'Help shoppers find their perfect fit, shop with confidence and give your brand fewer returns.',
      points: [
        ['Your Size Chart, Made Simple', 'Import your size charts in a few clicks and switch size recommendation on.'],
        ['A Fit That Feels Personal', 'A few quick questions help shoppers discover their recommended size, right beneath their virtual try-on.'],
        ['Bring Smart Fitting In-Store', 'Our Experience Center captures key body measurements through a photo and automatically deletes it once the session ends.'],
      ], cta: 'Explore Smart Sizing' },
    { id: 'ai-catalogue', kicker: 'Your collection. Your AI studio.', status: 'live', title: ['AI', 'Catalogue Images'],
      lede: 'Turn everyday product photos into stunning on-model visuals, without the cost or hassle of a photoshoot.',
      points: [
        ['Every Detail in Frame', 'Upload front, back and close-up shots to showcase the finer details of your designs.'],
        ['Your Models, Your Aesthetic', 'Use your saved model references to create on-brand visuals that bring your collection to life.'],
        ['Ready for the Spotlight', 'Keep every image in your Asset Library, ready for your online store, social media and ad campaigns.'],
      ], cta: 'Explore AI Studio' },
    { id: 'mix-and-match', kicker: 'More pieces. More possibilities.', status: 'live', title: ['Mix & Match', 'Outfits'],
      lede: 'Let shoppers play stylist, pair their favourite pieces and try on the complete look. Turn a single product discovery into a multi-item purchase.',
      points: [], cta: 'Style the Look' },
  ] as { id: string; kicker: string; status: 'live' | 'early-access' | 'coming-soon'; title: [string, string]; lede: string; points: [string, string][]; cta: string }[],
  demoArrow: 'Book a demo →',
  art: {
    catalogueAlt: 'Five steps in AI Studio: upload a photo of a jumpsuit, choose a model, AI Studio dresses the model in it, the catalogue image is saved to the Asset Library, and it becomes a product infographic with close-ups of the round neckline, tab-front belt, front pleats and wide leg, exported as a 1080 by 1350 image',
    mixAlt: 'Mix and match in four steps: a shopper wearing a tee and skirt swaps the top for a crop top, then the skirt for trousers, and adds both pieces to the cart',
  },

  goLive: {
    kicker: 'Ready to bring try-on to your store?',
    pre: 'Three Steps to Your', em: 'Virtual Fitting Room.',
    body: 'Make virtual try-on a part of your shopping experience. Set it up your way and start capturing leads from day one.',
    steps: [
      ['Install', 'Add BRIX to your store directly from the Shopify App Store. WooCommerce and standalone versions are coming soon.'],
      ['Make It Yours', 'Match the try-on button to your brand, select your products and create your size charts.'],
      ['Go Live', 'Let shoppers try on their favourite styles while you capture leads, send reminders and track performance.'],
    ] as [string, string][],
    install: 'Install Free on Shopify',
    demo: 'Book a 15-Minute Demo',
    pricing: 'Explore Pricing',
  },
}

/* ---------- carried over from tryon.thebrix.io, word for word ---------- */

/** "Experience Center · in store". */
export const experienceCenter = {
  kicker: 'Experience Center · in-store',
  title: { pre: 'Where Style Meets', em: 'the Right Fit.' },
  text: 'Bring a smarter fitting room to your store. With AI-powered body measurements, shoppers can see how an outfit looks, discover how it fits and find their recommended size.',
  points: [
    ['A Mirror with More', 'Let shoppers virtually try on your collection with lifelike visuals on a wall-mounted screen.'],
    ['Measured for a Better Fit', 'AI measures six key body areas and matches them with your size chart to recommend the right size.'],
    ['Privacy by Design', 'Every shopper’s photo is automatically deleted once their session ends.'],
  ] as [string, string][],
  cta: 'Book an In-Store Demo',
  img: '/assets/img/uploads/experience-center.png',
  alt: 'A shopper looking at a try-on on her phone',
  note: 'Representational',
}

/** "Size chart · fit guidance: See it on you. Know your size." */
export const knowSize = {
  kicker: 'Size chart · fit guidance',
  title: { pre: 'Love the Look.', em: 'Know Your Size.' },
  text: 'Take the guesswork out of sizing. Help shoppers find their best fit, buy with confidence and reduce size-related returns.',
  points: [
    ['Size Charts Made Simple', 'Import your existing size charts in a few clicks, with no need to start from scratch.'],
    ['Tailored to Your Collection', 'Give shoppers an easy-to-read size guide that reflects your garments and their measurements.'],
    ['The Right Size, Right Beside the Look', 'A few quick answers help BRIX recommend a size based on your chart, displayed alongside the virtual try-on.'],
  ] as [string, string][],
  cta: 'Explore Size Guidance',
  alt: 'Animation in four steps: import your size charts and switch size recommendation on, a shopper taps Find Your Size, enters height, weight and body type with an optional selfie scan, and gets a recommended size.',
  note: 'Representational example.',
}

/** Live examples page and merchant-controls page wording. */
export const liveExamples = {
  kicker: 'Virtual try-on · the lookbook',
  title: { pre: 'Real People. Real Fashion.', em: 'No Retouching.' },
  text: 'From the original garment to the final look, see how BRIX brings fashion to life. Explore the product photo, the shopper’s photo and the virtual try-on result, side by side.',
  size: (s: string) => `Try on · Size ${s}`,
  photoNote: 'The way a product photo is shot can affect results, so try-on is enabled only where results hold up.',
}
export const liveControls = {
  kicker: 'Dashboard · complete control',
  title: { pre: 'Your Try-On Studio.', em: 'All in One Place.' },
  text: 'Customise the look, choose your products, track shopper activity and create size charts. Manage every detail of your virtual try-on experience from one simple dashboard.',
  alt: 'Animation of the merchant dashboard: style the try-on button and publish it, switch try-on on for each product, then see try-ons, cart additions and sales (sample data).',
}
