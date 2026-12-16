/** Home page copy (spec §6.1, §8). Product facts come from content.ts; button labels from common.ts. */

export const hero = {
  logoAlt: 'Brix Try On',
  headline: ['Turn every try-on into a lead,', 'and every lead into a sale.'] as const,
  sub: 'Most visitors leave without buying, and without a trace. Brix shows them your product on themselves, keeps their WhatsApp or email, and brings them back.',
  wearing: 'Wearing',
  lookA: { slug: 'crop-top', name: 'Crop top & jeans' },
  lookB: { slug: 'jumpsuit', name: 'Jumpsuit' },
  chapters: [
    { n: '01', kicker: 'Your visitor', title: 'One photo.', text: 'A shopper from your ads or search adds one photo, right on your product page.' },
    { n: '02', kicker: 'Brix AI', title: 'Read to the pixel.', text: 'Body, pose and light are mapped. The old outfit lets go.' },
    { n: '03', kicker: 'The try-on', title: 'Re-dressed.', text: 'Your product on the same shopper. To keep the full look, they leave their WhatsApp or email.' },
  ],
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
  merchants: { pre: 'From try-on to', em: 'your marketing tools', more: 'See merchant tools' },
  trust: {
    pre: 'Why brands', em: 'trust Brix?',
    text: 'Shopper photos are processed in India, deleted once the look is made, and never sold or used for ads.',
    link: 'Read the privacy policy →',
  },
  journey: { pre: 'Start your', em: 'Brix journey' },
}

/** Measurements on the fit visual (Solutions). Illustrative. */
export const fitLines = [
  { y: 27, k: 'Chest', v: '98 cm' },
  { y: 41, k: 'Waist', v: '84 cm' },
  { y: 50, k: 'Hips', v: '100 cm' },
]

/**
 * The Brix app in a floating window (FloatWindow, screens in components/AppScreens.tsx), told as the merchant's story.
 * The screens follow the real app; every figure, shopper and collection is sample data (spec §8.4).
 * The figures add up: 28 try-ons (8 ethnic at 3 credits, 20 Western at 2) use 64 of 150 credits; 18 left a contact, 6 bought.
 */
export const dashboard = {
  title: { pre: 'From switched on to sold,', em: 'in one dashboard' },
  tabsLabel: 'How a store runs Brix',
  url: 'admin.shopify.com/apps/brix-tryon',
  note: 'Sample data · Brix Try-On admin',
  roiLink: 'Estimate what Brix would return for your store →',
  pause: 'Pause the tour', play: 'Play the tour',
  steps: [
    { id: 'products', name: 'Turn on your products', text: 'One click puts try-on on every collection.' },
    { id: 'button', name: 'Make the button yours', text: 'Pick the words and colour, and see it live.' },
    { id: 'results', name: 'Watch the results', text: 'See who tries on, adds to cart and buys.' },
    { id: 'leads', name: 'Bring shoppers back', text: 'Send their look to the ones who left.' },
  ],
  products: {
    title: 'Products', text: 'Switch try-on on for what you’d like shoppers to try. Everything is set up automatically.',
    actions: ['View store', 'Sync products'], all: 'Turn on everything',
    views: ['By collection', 'By product', 'By page'], search: 'Search collections',
    filters: { all: 'All', on: 'On', link: 'Link only', off: 'Off' },
    cols: ['Collection', 'Status', 'Products', 'Actions', 'Try-on'],
    view: 'View products', row: ['Copy link', 'Preview', 'Edit'],
    store: 'yourstore.com/collections/',
    list: [['Party Dresses', 'partywear', 24], ['Jumpsuits', 'jumpsuit', 12], ['Kurta Sets', 'kurta-set', 31], ['Pleated Skirts', 'skirt', 16], ['Suits', 'suit', 20], ['Bridal Gowns', 'bridal-gown', 9], ['Shararas', 'sharara', 14], ['Hoodies', 'hoodie', 18], ['Cargo Pants', 'cargo-pants', 11]] as [string, string, number][],
  },
  button: {
    title: 'Try-on settings', text: 'How the button looks, who sees it, and how you collect leads.',
    saved: 'Everything is saved', unsaved: 'Unsaved changes', discard: 'Discard', save: 'Save',
    tabs: ['Button', 'Who sees it', 'Lead capture'],
    where: 'Where shoppers try on', rules: 'Rules', on: 'On',
    spots: [['Product page', 'Button under Add to cart'], ['Collection page', 'Badge top right'], ['Try-on window', 'WhatsApp share, Save image']],
    sub: ['Button style', 'Where it sits', 'Animation', 'Advanced'],
    limits: [['Try-on limit', '3 per shopper'], ['Try-on reminder', 'Scrolls down']],
    page: 'Product page', pageText: 'The try-on button on your product pages. Every change shows in the preview instantly.',
    parts: [['Words', 'What the button says to shoppers.'], ['Colors', 'Match the button to your brand.'], ['Shape & size', 'Corner style and how big the button is.'], ['Icon', 'A small picture next to the button text.'], ['Position', 'How the button sits within its row.'], ['Hover', 'What happens when a shopper points at it.']],
    before: 'Try On This Look', after: 'Check how it fits you',
    colours: ['#101010', '#1d4ed8', '#b4693f', '#15803d', '#7a1f36'], pick: 2,
    preview: 'Live preview', devices: ['Desktop', 'Mobile'],
    url: 'yourstore.com/products/kurta-set', store: 'Your Store', look: 'kurta-set', product: 'Marigold Kurta Set', price: '₹2,499', cart: 'Add to cart', buy: 'Buy it now', sub2: 'See it on yourself before you buy',
  },
  results: {
    title: 'Welcome back', text: 'Here’s how shoppers are using try-on.', live: 'Live on store',
    credits: { t: 'Credits', tag: 'On track', left: 86, of: 150, text: 'left · Growth plan, 50 a month + 100 bought' },
    top: { t: 'Top up instantly', n: '+100', d: 'credits', btn: 'Add 100 credits' },
    pro: { t: 'Pro: 170 credits a month for $29', d: 'Plus automatic lead delivery and abandoned-shopper links.', btn: 'Upgrade to Pro →' },
    perf: 'Performance', range: 'Last 30 days',
    stats: [
      { k: 'Try-ons', n: 28, d: '▲ 12% vs previous', bars: [3, 4, 3, 5, 6, 4, 7, 6, 8, 9] },
      { k: 'Try-on rate', n: 14, suf: '%', d: 'of 200 product views', bars: [4, 4, 5, 4, 6, 5, 6, 7, 7, 8] },
      { k: 'Added to cart after try-on', n: 36, suf: '%', d: '10 of 28 try-ons', bars: [2, 3, 3, 4, 3, 5, 6, 5, 7, 8] },
      { k: 'Sales after try-on', n: 14390, pre: '₹', d: '6 orders', bars: [1, 2, 2, 3, 3, 4, 4, 6, 6, 9] },
    ] as { k: string; n: number; pre?: string; suf?: string; d: string; bars: number[] }[],
    growth: 'Growth features',
    feats: [
      { t: 'Lead capture', n: 18, d: 'contacts collected', box: '12 of these shoppers haven’t bought yet. Send them their look.', btn: 'View leads' },
      { t: 'Warm-traffic targeting', n: 9, d: 'credits saved on casual browsers', box: 'Only shoppers who stay and engage see try-on.', btn: 'Edit activation rules' },
      { t: 'Auto follow-up', n: 12, d: 'leads ready for a message', box: 'On Pro, new leads go to WhatsApp, Klaviyo or Brevo instantly.', btn: 'Connect an app' },
    ],
    on: 'On', funnelTitle: 'Try-on funnel', funnelNote: 'Where shoppers drop off',
    funnel: [['Viewed a try-on product', 200, 100, ''], ['Opened try-on', 45, 45, '23% of viewers'], ['Uploaded a photo', 28, 28, '62% of openers'], ['Added to cart', 10, 10, '36% of try-ons'], ['Purchased', 6, 6, '60% of carts']] as [string, number, number, string][],
    daysTitle: 'Try-ons per day', daysNote: 'Last 14 days', days: [1, 1, 2, 1, 2, 3, 2, 1, 2, 2, 1, 3, 3, 4],
  },
  leads: {
    title: 'Customers', text: 'Every shopper who used try-on, and what they did next.', range: 'Last 30 days', export: 'Export 18 leads (CSV)',
    doTitle: 'What you can do with your shopper data',
    ways: [['Copy', 'Copy shopper emails one by one into your own tools.', 'Included'], ['Export', 'Download every lead with email, WhatsApp number and product tried.', 'Included'], ['Automate', 'Send new leads to WhatsApp, Klaviyo or Brevo instantly.', 'Pro']],
    connect: 'Connect WhatsApp', connected: 'WhatsApp connected ✓',
    stats: [{ k: 'Shoppers who tried on', n: 22, d: '28 try-ons in total' }, { k: 'Leads captured', n: 18, d: '14 emails · 12 WhatsApp' }, { k: 'Bought after try-on', n: 6, d: '27% of try-on shoppers' }, { k: 'Revenue from try-on', n: 14390, pre: '₹', d: '6 orders' }] as { k: string; n: number; pre?: string; d: string }[],
    db: 'Shopper database', filters: ['All · 18', 'Bought · 6', 'Didn’t buy · 12'],
    cols: ['Shopper', 'Contact', 'Tried on', 'Status', 'Last seen', 'Follow-up'],
    no: 'Didn’t buy', yes: 'Bought', wait: 'In export', sent: 'Look sent ✓',
    people: [['Anita S.', '+91 98••• ••210', 'kurta-set', 0, '2h ago'], ['Arjun P.', 'ar•••@gmail.com', 'suit', 1, '5h ago'], ['Meera N.', '+91 90••• ••122', 'partywear', 0, '1d ago'], ['Divya R.', 'di•••@gmail.com', 'jumpsuit', 0, '1d ago'], ['Kiran V.', '+91 97••• ••845', 'sherwani', 1, '2d ago'], ['Sara K.', '+91 99••• ••301', 'skirt', 0, '3d ago'], ['Rahul M.', 'ra•••@gmail.com', 'hoodie', 0, '4d ago']] as [string, string, string, 0 | 1, string][],
    toast: ['12 looks sent on WhatsApp', 'Each with the shopper’s own try-on photo and a link to the product.'],
  },
  /** the 3D pieces around the window (components/AppProps.tsx); columns: label, number, height in % */
  fx: {
    cards: ['partywear', 'jumpsuit', 'sharara', 'suit'], off: 'Product photo', on: 'Try-on live',
    columns: [['Try-ons', 28, 100], ['Added to cart', 10, 46], ['Orders', 6, 28]] as [string, number, number][],
    flying: ['partywear', 'jumpsuit', 'skirt', 'hoodie'],
    chat: { look: 'kurta-set', store: 'Your Store', state: 'WhatsApp business chat', text: 'Hi Anita, your Kurta Set look is saved. Want another look?', open: 'See it on you', reply: 'Love it! Ordering now' },
  },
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

/** AI Studio (AiStudio): the four kinds of product photo. rows: what the photo is, and what happens on the model; details name what the close-ups show; app is the shop on the phone. */
export const aiStudio = {
  title: { pre: 'From product photo', em: 'to model' },
  flows: [
    { k: 'Flat lay', rows: ['Laid flat, shot from above.', 'The flat pieces, worn by her and by him.'] },
    { k: 'Ghost mannequin', rows: ['Keeps its worn shape, nobody inside.', 'The same clothes, at the same size, on people.'] },
    { k: 'Accessories', rows: ['Cut out and shown on its own.', 'Fitted to the eyes, at the right size.'] },
    { k: 'Infographic', rows: ['Every feature named, ready to post.', 'Product posters made from the same photos.'] },
  ],
  /** the infographic posters, hers and his: only what the photo shows */
  posters: [
    { title: 'Pleated skirt', labels: ['High waist', 'Fine pleats', 'Midi length'] },
    { title: 'Hoodie', labels: ['Drawstring hood', 'Front pocket', 'Ribbed hem'] },
  ],
  app: { kicker: 'New in', title: 'Casuals', cards: ['Overshirt & jeans', 'Jumpsuit', 'White tee', 'Sunglasses'] },
  pause: 'Pause',
  play: 'Play',
  more: 'Start free on Shopify',
}

/** "Find my size" walkthrough (SizeFlow). The person, the measurements and the size are illustrative. */
export const sizeFlow = {
  title: { pre: 'Their exact size,', em: 'in one scan' },
  text: 'Shoppers tap one button, answer a few quick questions and stand in front of their camera. Brix scans their body and shows the size to buy.',
  look: 'sports-wear',
  steps: [
    { k: 'Tap “Find my size”', t: 'The button sits on your product page, next to the sizes.' },
    { k: 'Add a few details', t: 'Height, weight, age, gender, body shape and the fit they like.' },
    { k: 'Allow the camera', t: 'The browser asks first. Nothing starts until they say yes.' },
    { k: 'Stand straight', t: 'On-screen guides help them line up, head to toe.' },
    { k: 'Full-body scan', t: 'The scan moves from head to toe and measures chest, waist and hip.' },
    { k: 'Get the exact size', t: 'Their measurements and fit choice become one recommended size.' },
  ],
  /** the three Home cards: each plays the steps from…to (indexes into steps) */
  cards: [
    { from: 0, to: 1, k: 'Answer a few questions', t: 'Shoppers tap “Find my size” on your product page, then add their height, weight, age, gender, body shape and the fit they like.' },
    { from: 2, to: 3, k: 'Stand in front of the camera', t: 'They allow the camera and stand straight. On-screen guides help them line up, head to toe.' },
    { from: 4, to: 5, k: 'Get the exact size', t: 'Brix scans the full body, measures chest, waist and hip, and shows the one size to buy.' },
  ],
  more: 'See size recommendation',
  /** label, value, unit, how full its slider is */
  fields: [['Height', '165', 'cm', 0.52], ['Weight', '58', 'kg', 0.4], ['Age', '27', '', 0.3], ['Gender', 'Female', '', 1]] as [string, string, string, number][],
  shapes: ['Hourglass', 'Pear', 'Straight', 'Round'],
  shape: 'Hourglass',
  fits: ['Slim', 'Regular', 'Relaxed'],
  fit: 'Regular',
  measures: [['Chest', '86 cm'], ['Waist', '70 cm'], ['Hip', '94 cm']] as [string, string][],
  sizes: ['XS', 'S', 'M', 'L'],
  size: 'S',
  ui: {
    store: 'yourstore',
    find: 'Find my size',
    add: 'Add to cart',
    details: 'About you',
    shape: 'Body shape',
    fit: 'Preferred fit',
    next: 'Continue',
    ask: 'Allow “yourstore” to use your camera?',
    askWhy: 'It is used to scan your body and find your size.',
    deny: 'Don’t allow',
    allow: 'Allow',
    stand: 'Stand straight',
    hold: 'Perfect, hold still',
    scanning: (n: number) => `Scanning ${n}%`,
    scanned: 'Scan complete',
    yours: 'Your recommended size',
    addSize: (s: string) => `Add size ${s} to cart`,
    best: 'Recommended size',
    why: 'Matches the body scan and a regular fit.',
    pause: 'Pause the animation',
    play: 'Play the animation',
  },
}

/** The full-screen size scene (SizeStory): its three headlines, shown one after another in the same place. Steps, details and the size come from sizeFlow. */
export const sizeStory = {
  label: 'How size recommendation works',
  scenes: [
    { kicker: 'It starts on your product page', lines: ['No more', 'guessing'] },
    { kicker: 'Then the camera takes a look', lines: ['Stand', 'straight'] },
    { kicker: 'One scan, head to toe', lines: ['The exact', 'size'] },
  ],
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
    { n: '1', t: 'Tap Try on', img: '/assets/img/uploads/feature-1.png', alt: 'A shopper about to tap Try on on a product page on her phone' },
    { n: '2', t: 'Capture live', img: '/assets/img/uploads/feature-2.png', alt: 'A phone camera capturing a full-length live photo of a shopper' },
    { n: '3', t: 'See the look', img: '/assets/img/uploads/feature-3.png', alt: 'A phone showing the shopper wearing a blush pink blazer and trousers' },
  ],
  points: [
    ['04', 'Your real garment', 'Print, texture, seams and buttons come straight from your product photo, placed on the shopper.'],
    ['05', 'Their body, unchanged', 'Same height, same shape. Only the clothes change.'],
    ['06', 'Size, then buy', 'The look comes with the size that fits. Shoppers can add to cart, buy now, save it or share it on WhatsApp.'],
  ] as [string, string, string][],
}

/** "Every garment" (EveryGarment): a woman and a man being dressed. */
export const everyGarment = {
  kicker: 'Every garment',
  title: { pre: 'Trained on every kind of garment,', em: 'so every look fits right.' },
  text: 'Brix Try-On’s AI is trained on a wide range of garments, so it understands the hemline, the drape and the fit. The preview on the shopper’s own photo shows how the garment really sits.',
  who: ['For her', 'For him'],
  size: (s: string) => `Size ${s}`,
  try: (title: string) => `Try on: ${title}`,
  pause: 'Pause',
  play: 'Play',
  alt: (title: string) => `${title} try on example`,
  more: 'See all examples',
  note: 'Representational AI previews.',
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
