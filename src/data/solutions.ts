/**
 * Copy for the Solutions page (pages/Solutions.tsx).
 * Feature facts (names, one-liners, bullets, status) live in content.ts; calls to action in common.ts.
 */

export const solutionsPage = {
  pill: 'Solutions',
  meta: 'Solutions | Brix Try-On',
  hero: {
    pre: 'More sales from', em: 'every visit',
    lede: 'Try-on brings shoppers closer to buying, size recommendation keeps the order, and lead capture brings back the ones who leave. Mix & match and AI catalogue images are live too; the 3D twin is in early access and accessories are next.',
    wearing: 'Now showing',
    drag: 'Drag to turn',
    sceneLabel: '3D ring of shoppers wearing their try-on looks. It turns by itself; drag to turn it.',
  },
  subnav: { label: 'Solutions', controls: 'Merchant controls', examples: 'Examples' },

  /** Title pairs in the reference's "Size <em>Recommendation</em>" style, by feature id. */
  titles: {
    'virtual-try-on': ['Virtual', 'Try-On'],
    'size-recommendation': ['Size', 'Recommendation'],
    'ai-catalogue': ['AI', 'Catalogue Images'],
    'mix-and-match': ['Mix & Match', 'outfits'],
    'digital-twin': ['3D', 'Digital Twin'],
    accessories: ['Accessories', 'Try-On'],
  } as Record<string, [string, string]>,
  feature: { demoArrow: 'Book a demo →', waitlist: 'Join the waitlist' },
  art: {
    catalogueAlt: 'Three casual product photos (sports wear, a hoodie and a casual dress) turned by AI Studio into on-model, studio and lifestyle catalogue images',
    twinAlt: '3D wireframe body of a shopper with chest, waist and hip measurements on a 360-degree turntable',
    twinNote: 'Early access · illustrative',
  },

  mix: {
    shopperLabel: 'Shopper',
    women: 'Women',
    men: 'Men',
    picksLabel: 'Pick a piece',
    preview: (title: string) => `Representational preview · ${title}`,
    onShopper: (title: string) => `${title} on the shopper`,
  },

  controls: {
    pre: 'Merchant', em: 'controls',
    intro: 'Style the button, choose which products show try-on, and build your size charts. Try the controls below.',
  },
  gallery: {
    pre: 'Every garment.', em: 'Every shopper.',
    intro: 'Product photo, shopper photo and the try-on result. Tap a look to compare.',
  },
  goLive: {
    pre: 'Go live in', em: 'three steps',
    body: 'Install the Shopify app, set it up your way, and start collecting try-ons and leads the same day.',
    steps: [
      ['Install', 'Add Brix from the Shopify App Store. WooCommerce and a standalone app are coming.'],
      ['Customise', 'Style the button, pick the products that show try-on and build your size chart.'],
      ['Go live', 'Try-on appears on your product pages. Leads, reminders and analytics start the same day.'],
    ] as [string, string][],
  },
}

/* ---------- carried over from tryon.thebrix.io, word for word ---------- */

/** "Experience Center · in store". */
export const experienceCenter = {
  kicker: 'Experience Center · in store',
  title: { pre: 'In your store,', em: 'try-on measures the body.' },
  text: 'Cameras and AI measure chest, waist, hips, shoulders, sleeve and inseam, then read the fit zone by zone. A generic try on shows how a garment looks. This shows how it fits.',
  points: ['Photoreal try on, on a wall-mounted screen', 'A size from the measured body and your size chart', 'The photo is deleted when the session ends'],
  cta: 'See Your Fit',
  demo: 'Book your demo',
  img: '/assets/img/uploads/experience-center.png',
  alt: 'A shopper looking at a try-on on her phone',
  note: 'Representational',
}

/** "Size chart · fit guidance: See it on you. Know your size." */
export const knowSize = {
  kicker: 'Size chart · fit guidance',
  title: { pre: 'See it on you.', em: 'Know your size.' },
  text: 'A clear size chart turns a good-looking try-on into a confident purchase, and fewer size-related returns.',
  points: [
    ['Build it in minutes', 'Draft a size chart with the AI assistant from one sentence, or create it by hand, row by row.'],
    ['Neat for every shopper', 'Shoppers get a clean, readable chart that matches your garments and measurements.'],
    ['Right size under the try-on', 'Brix Try-On matches a few quick answers to your chart and shows the suggested size beside the look.'],
  ] as [string, string][],
  cta: 'Create your size chart',
  card: { title: 'How sizes are suggested', tryOn: 'Try on · Size S', from: 'Suggested from your size chart', sizes: ['XS', 'S', 'M', 'L', 'XL'], pick: 'S', note: 'Representational example.' },
}

/** Live examples page and merchant-controls page wording. */
export const liveExamples = {
  title: { pre: 'Real garments. Real people.', em: 'Nothing retouched.' },
  text: 'Every card shows the same three things: the brand’s garment photo, the shopper’s own photo, and the try-on made from them.',
  size: (s: string) => `Try on · Size ${s}`,
  photoNote: 'The way a product photo is shot can affect results, so try-on is enabled only where results hold up.',
  own: { title: 'Want to see your own products?', text: 'Get a try-on portfolio of your bestsellers and new arrivals, or start free on Shopify.' },
}
export const liveControls = {
  title: { pre: 'Run the try-on', em: 'from one place.' },
  text: 'Style the widget, choose which products show try-on, track what shoppers do, and build neat size charts.',
  ready: 'Ready to set it up for your store?',
  pricing: 'See pricing',
}
