/** Home page copy (spec §6.1, §8). Product facts come from content.ts; button labels from common.ts. */

export const hero = {
  logoAlt: 'Brix Try On',
  headline: ['Turn every try-on into a lead,', 'and every lead into a sale.'] as const,
  sub: 'Most visitors leave without buying, and without a trace. Brix shows them your product on themselves, keeps their WhatsApp or email, and brings them back.',
  hint: 'Scroll to watch one try-on',
  wearing: 'Wearing',
  lookA: { slug: 'crop-top', name: 'Crop top & jeans' },
  lookB: { slug: 'jumpsuit', name: 'Jumpsuit' },
  chapters: [
    { n: '01', kicker: 'Your visitor', title: 'One photo.', text: 'A shopper from your ads or search adds one photo, right on your product page.' },
    { n: '02', kicker: 'Brix AI', title: 'Read to the pixel.', text: 'Body, pose and light are mapped. The old outfit lets go.' },
    { n: '03', kicker: 'The try-on', title: 'Re-dressed.', text: 'Your product on the same shopper. To keep the full look, they leave their WhatsApp or email.' },
  ],
  rail: ['Photo', 'Dissolve', 'Rebuild', 'Reveal'],
  final: {
    pre: 'They tried it on.',
    em: 'Now you can reach them.',
    text: 'Every try-on can end in a WhatsApp or email lead, and a reminder 30 minutes later.',
  },
}

/** The 3D phone section (PhoneStage). The product card mimics a store's own page. */
export const phone = {
  kicker: 'On the shopper\'s phone',
  title: { pre: 'One visit, one try-on,', em: 'one new lead.' },
  steps: [
    { k: 'Try it on', t: 'One tap on the product page, and they see the cargo pants on themselves.' },
    { k: 'Find the size', t: 'The right size sits beside the look, so fewer orders come back.' },
    { k: 'Complete the look', t: 'Matching pieces on the same shopper, so the order grows.' },
    { k: 'Keep the look', t: 'They leave their WhatsApp number to unlock it. If they don’t buy, Brix reminds them 30 minutes later.' },
  ],
  store: 'yourstore',
  product: { kicker: 'Men · Casual', name: 'Utility Cargo Pants', price: '$59.00', button: '✦ Try On This Look' },
  tryonAlt: 'The shopper wearing the cargo pants',
  youAlt: 'The shopper\'s own photo',
  you: 'You',
  tryon: { kicker: 'Your try-on', title: 'Ready in seconds' },
  size: { kicker: 'Recommended size', note: 'From the size chart · illustrative' },
  more: 'Complete the look',
  toast: 'Look unlocked · reminder in 30 min',
}

/** Section headings on Home: a plain phrase plus one highlighted phrase (rendered by <Title>). */
export const sections = {
  products: { pre: 'Sell more from', em: 'the traffic you have', more: 'See all solutions' },
  voices: { pre: 'Loved by', em: 'fashion brands' },
  mix: { pre: 'AI for', em: 'mix & match', line: 'Sell the outfit, not just the item.' },
  merchants: { pre: 'From try-on to', em: 'your marketing tools', more: 'See merchant tools' },
  trust: {
    pre: 'Why brands', em: 'trust Brix?',
    text: 'Shopper photos are processed in India, deleted once the look is made, and never sold or used for ads.',
    link: 'Read the privacy policy →',
  },
  journey: { pre: 'Start your', em: 'Brix journey' },
}

/** The 3D try-on ring in the trust band: the shopper's photo, then her looks; labels follow the photo's journey. */
export const trustRing = {
  shopperPhoto: 'Shopper photo',
  uploaded: 'Uploaded · encrypted',
  ready: 'Look ready · processed in India',
  deletedCard: 'Photo deleted',
  deletedStep: 'Deleted after try-on · never sold',
}

/** Measurements on the fit visual (Solutions). Illustrative. */
export const fitLines = [
  { y: 27, k: 'Chest', v: '98 cm' },
  { y: 41, k: 'Waist', v: '84 cm' },
  { y: 50, k: 'Hips', v: '100 cm' },
]

/** Dashboard in a floating window (FloatWindow). Screenshots are sample data (spec §8.4). */
export const dashboard = {
  title: { pre: 'Every try-on and lead,', em: 'in one dashboard' },
  tabsLabel: 'Dashboard',
  url: 'admin.shopify.com/apps/brix-tryon',
  note: 'Sample dashboard · Brix Try-On admin',
  roiLink: 'Estimate what Brix would return for your store →',
  shots: [
    { id: 'tryon', name: 'Try-on analytics', alt: 'Brix Try-On dashboard: total try-ons, shoppers who tried on, add to carts after try-on, orders from try-on, try-ons per day and the try-on to cart funnel' },
    { id: 'leads', name: 'Leads', alt: 'Brix Try-On leads dashboard: shoppers who shared their email or phone after a try-on' },
  ],
}

/** Size scan (FitFinder). Measurements and the size are illustrative. */
export const fitScan = {
  title: { pre: 'AI for', em: 'perfect fit' },
  rings: [
    { k: 'Chest', v: 96, y: 27, w: 34, f: 0.62 },
    { k: 'Waist', v: 83, y: 41, w: 30, f: 0.5 },
    { k: 'Hips', v: 99, y: 50, w: 32, f: 0.66 },
  ],
  readLabel: 'Measurements (illustrative)',
  readTitle: 'Body read-out',
  unit: ' cm',
  source: 'From 1 photo · no tape',
  scanning: (pct: number) => `Scanning ${pct}%`,
  done: 'Scan complete',
  best: 'Best fit',
  fitNote: 'Regular fit · from your size chart',
}

/** 3D twin (TwinSection). */
export const twin = {
  looks: [
    { slug: 'sharara', name: 'Sharara' },
    { slug: 'sports-wear', name: 'Sports wear' },
    { slug: 'casual-wear', name: 'Casual dress' },
  ],
  steps: [
    { k: 'Scan', t: 'One photo becomes a 3D body.' },
    { k: 'Measure', t: 'Chest, waist and hip, read from the body.' },
    { k: 'Try on', t: 'Change the outfit, keep the shopper.' },
    { k: 'Turn', t: 'See how it sits as she turns.' },
  ],
  labels: [['Chest', '86 cm'], ['Waist', '70 cm'], ['Hip', '94 cm']] as [string, string][],
  words: ['3D', 'Twin'],
  canvasLabel: '3D twin of a shopper. Drag to turn it.',
  title: { pre: 'Meet the shopper’s', em: '3D twin' },
  explore: 'Explore the 3D twin',
  side: 'Try an outfit',
  chipsLabel: 'Outfit on the 3D twin',
  hint: 'Drag the twin to turn it',
  note: 'Measurements are illustrative.',
}

/* ------------------------------------------------------------------
 * Content carried over from tryon.thebrix.io (the live site), word for word.
 * ------------------------------------------------------------------ */

/** "Why Brix Try-On?": the live hero, with its garment picker. */
export const why = {
  kicker: 'Why Brix Try-On?',
  title: { pre: 'AI virtual try-on', em: 'for Shopify fashion stores.' },
  text: 'Convert your traffic into smart leads. Shoppers upload one photo and see your clothes on themselves, right on the product page, with no account or install. Browsers turn into confident buyers: fewer doubts at the cart, fewer returns, more orders.',
  rating: '5.0 on the Shopify App Store',
  install: 'Install Now',
  demo: 'Book your demo',
  pick: 'Pick a garment · tap to try on',
  garment: 'Garment',
  shopper: 'Shopper',
  fitting: 'Fitting…',
  preview: 'AI preview',
  tryOn: 'Try on',
  note: 'Sample garments and shopper. Representational.',
  brandsLine: 'Fashion brands trying it on with Brix Try-On',
}

/** "How it works: See it, track it, connect it." */
export const howItWorks = {
  kicker: 'How it works',
  title: { pre: 'See it, track it,', em: 'connect it.' },
  text: 'A photo of a model can\'t answer the questions a shopper has. Brix-Tryon shows the look on them, tells you how it performs, and plugs into the tools you already use.',
  items: [
    { k: 'Try-on', t: 'Decide in one look', d: 'Shoppers upload one photo and see your real garment on themselves, right on the product page, with no account or install. The look and the size are answered in one place, so the decision is quick and the doubts at the cart are fewer.', media: '/assets/img/motion/v1.mp4' },
    { k: 'Analytics', t: 'See how far it goes', d: 'Track how many shoppers tried on, which products they tried, and who added to cart or left their details. You see how far each shopper came, from the first try-on to the purchase, and how much your customers actually use it.', media: '/assets/img/motion/v2.mp4' },
    { k: 'Integrations', t: 'Connect in minutes', d: 'Install the Shopify app and the try-on is live on your product pages in about five minutes. Then send every confirmed lead to your WhatsApp, email and automation tools such as Klaviyo, Interakt or Zapier.', media: '/assets/img/motion/v3.mp4' },
  ],
}

/** "Brix-Tryon in numbers: What you get on day one". Product facts, not merchant results. */
export const dayOne = {
  kicker: 'Brix-Tryon in numbers',
  title: { pre: 'What you get', em: 'on day one' },
  text: 'The facts about the app. We will publish merchant results here once we have real ones to share.',
  stats: [
    ['1', 'photo is all a shopper needs to try on a look'],
    ['10', 'free credits every month'],
    ['5', 'minutes to install and go live'],
    ['4', 'plans: Free, Growth, Pro and Enterprise'],
  ] as [string, string][],
}

/** "How shoppers use it". */
export const shopperSteps = {
  kicker: 'How shoppers use it',
  title: { pre: 'From the product page to the look,', em: 'in a few taps.' },
  text: 'Shoppers see how a garment really sits on them before they buy, using their own photo, uploaded or captured live.',
  steps: [
    { n: '1', t: 'Tap Try on', img: '/assets/img/uploads/feature-1.webp', alt: 'A shopper about to tap Try on on a product page on her phone' },
    { n: '2', t: 'Capture live', img: '/assets/img/uploads/feature-2.webp', alt: 'A phone camera capturing a full-length live photo of a shopper' },
    { n: '3', t: 'See the look', img: '/assets/img/uploads/feature-3.webp', alt: 'A phone showing the shopper wearing a blush pink blazer and trousers' },
  ],
  points: [
    ['04', 'Your real garment', 'Print, texture, seams and buttons come straight from your product photo, placed on the shopper.'],
    ['05', 'Their body, unchanged', 'Same height, same shape. Only the clothes change.'],
    ['06', 'Size, then buy', 'The look comes with the size that fits. Shoppers can add to cart, buy now, save it or share it on WhatsApp.'],
  ] as [string, string, string][],
}

/** "Every garment": the strip of every look. */
export const everyGarment = {
  kicker: 'Every garment',
  title: { pre: 'Trained on every kind of garment,', em: 'so every look fits right.' },
  text: 'Brix Try-On’s AI is trained on a wide range of garments, so it understands the hemline, the drape and the fit. The preview on the shopper’s own photo shows how the garment really sits.',
  size: (s: string) => `Try on · Size ${s}`,
  alt: (title: string) => `${title} try on example`,
  more: 'See all examples',
  note: 'Representational AI previews.',
}

/** "Shopper photos: Handled with care." (the trust band). */
export const photos = {
  kicker: 'Shopper photos',
  title: { pre: 'Handled', em: 'with care.' },
  text: 'A shopper trusts your store with a photo of themselves. Here is exactly what happens to it.',
  link: 'How Brix handles photos →',
  badges: ['Processed and stored in India', 'Encrypted connections (HTTPS)', 'Follows India’s DPDP Act, 2023', 'Never sold or used for ads'],
  means: { title: 'What this means for you', text: 'Choose who you are to see how your data is handled.' },
  tabs: { shoppers: 'For shoppers', merchants: 'For merchants' },
  shoppers: [
    ['Used only for your look', 'Your photo is used to create your try-on image. It is not sold or used for ads.'],
    ['See, fix or erase', 'Ask the store or Brix to show, correct or erase your data, and withdraw marketing consent whenever you like.'],
    ['Sharing is your choice', 'A look goes to WhatsApp only when you tap share.'],
    ['Parent’s consent under 18', 'Shoppers under 18 need a parent or guardian’s consent to use try-on.'],
  ] as [string, string][],
  merchants: [
    ['Leads, not photos', 'You see the email, phone number and consent choice a shopper enters, never their photo.'],
    ['Consent notice is yours', 'You can switch the consent notice on or off for your store. We recommend leaving it on.'],
    ['Marketing, with consent', 'Contact shoppers only as their consent allows and as marketing and telecom laws require.'],
    ['A clean exit', 'When you uninstall, Shopify access is revoked and your store’s data is deleted or anonymised within the retention periods in our Privacy Policy.'],
  ] as [string, string][],
  journey: {
    title: 'The journey of a photo',
    text: 'From the first tap to deletion, in four steps.',
    steps: [
      ['Shopper says yes', 'A consent notice appears before any photo is taken or uploaded.'],
      ['Sent securely', 'The photo travels over an encrypted connection to be processed.'],
      ['Try-on is created', 'A short-lived job renders the garment on the shopper’s photo.'],
      ['Working copies wiped', 'Temporary files are deleted when the job finishes. Shoppers can delete their photo and looks any time.'],
    ] as [string, string][],
  },
  policy: 'Privacy Policy',
}

/** Testimonials kicker above "Loved by fashion brands". */
export const voicesKicker = 'What Merchants Say'

/** "Guides & resources". The articles have no pages yet, so the cards don't link anywhere. */
export const guides = {
  title: { pre: 'Guides &', em: 'resources' },
  all: 'View all articles',
  items: [
    ['Strategy', 'Reduce fashion returns with virtual try-on', 'Explains how showing the fit before purchase can reduce size-related returns, and where to place the widget.', 'Oct 8, 2026 · 7 min'],
    ['Setup', 'Mapping variant images for accurate try-ons', 'A step-by-step guide to matching each colour and size with the correct product image.', 'Oct 6, 2026 · 8 min'],
    ['Analytics', 'Try-on analytics: what to track first', 'Covers which try-on signals predict add-to-cart and how to read them on the dashboard.', 'Oct 4, 2026 · 6 min'],
  ] as [string, string, string, string][],
}

/** "Choose Your Plan" teaser on Home. */
export const planTeaser = {
  kicker: 'Pricing',
  title: { pre: 'Choose Your', em: 'Plan' },
  text: 'Start free with 10 credits a month, upgrade to Growth or Pro as you scale, or talk to us about Enterprise for high-volume stores.',
  more: 'Explore Brix',
  faq: { pre: 'Questions,', em: 'answered' },
}
