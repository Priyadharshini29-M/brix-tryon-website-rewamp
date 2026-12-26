/** Home page copy (spec §6.1, §8). Product facts come from content.ts; button labels from common.ts. */

export const hero = {
  headline: ['From “Will It Suit Me?”', 'to “I Want It.”'] as const,
  sub: 'Help shoppers visualise. Capture their interest. Bring them back.',
  body: 'One photo is all it takes for shoppers to see themselves in your collection. And if they leave without buying, BRIX helps you reconnect through WhatsApp or email with the very look they tried on.',
  wearing: 'Wearing',
  lookA: { slug: 'crop-top', name: 'Crop top & jeans' },
  lookB: { slug: 'jumpsuit', name: 'Jumpsuit' },
  chapters: [
    { n: '01', kicker: 'Your shopper', title: 'It Starts With One Photo.', text: 'An outfit catches their eye. Curiosity kicks in. With a single photo, your shopper takes the first step from imagining the look to seeing it on themselves.' },
    { n: '02', kicker: 'Brix AI', title: 'Styled by Intelligence.', text: 'BRIX AI reads their silhouette, pose and lighting, making way for your design to take centre stage.' },
    { n: '03', kicker: 'The try-on', title: 'Your Design. Their Moment.', text: 'The look they admired is now theirs to see. A quick email or WhatsApp number unlocks their personalised look, giving your brand a chance to reconnect.' },
  ],
  final: {
    pre: 'They tried it on.',
    em: 'Now you can reach them.',
    text: 'Every try-on can end in a WhatsApp or email lead, and a reminder 30 minutes later.',
    start: 'Start for free',
    demo: 'Book a demo →',
  },
}

/** The 3D phone section (PhoneStage). The product card mimics a store's own page. */
export const phone = {
  kicker: 'The pocket trial room.',
  title: { pre: 'Beyond Browsing.', em: 'Into Styling.' },
  steps: [
    { k: 'Try It On', t: 'One photo. Their favourite piece, on them.' },
    { k: 'Find Their Fit', t: 'Personalised size suggestions, less second-guessing.' },
    { k: 'Style the Look', t: 'Mix and match your collection, their way.' },
    { k: 'Save the Look', t: 'They save their look. You gain a lead.' },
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
  merchants: { pre: 'Turn Try-Ons Into', em: 'Marketing Opportunities.', more: 'See merchant tools' },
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
  title: { pre: 'One Powerful Dashboard.', em: 'Behind Every Try-On.' },
  tabsLabel: 'How a store runs Brix',
  url: 'admin.shopify.com/apps/brix-tryon',
  note: 'Sample data · Brix Try-On admin',
  roiLink: 'Estimate what Brix would return for your store →',
  pause: 'Pause the tour', play: 'Play the tour',
  steps: [
    { id: 'products', name: 'Pick Your Pieces', text: 'Enable virtual try-on for selected products or entire collections.' },
    { id: 'button', name: 'Make It On-Brand', text: 'Customise the button, colours and placement to match your store.' },
    { id: 'results', name: 'Track What Clicks', text: 'See which try-ons turn into cart additions and sales.' },
    { id: 'leads', name: 'Bring Them Back', text: 'Reconnect with interested shoppers through personalised try-on links.' },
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
      { k: 'Try-ons', n: 193, d: '▲ 12% vs previous', bars: [3, 4, 3, 5, 6, 4, 7, 6, 8, 9] },
      { k: 'Try-on rate', n: 14, suf: '%', d: 'of 1,340 product views', bars: [4, 4, 5, 4, 6, 5, 6, 7, 7, 8] },
      { k: 'Added to cart after try-on', n: 36, suf: '%', d: '70 of 193 try-ons', bars: [2, 3, 3, 4, 3, 5, 6, 5, 7, 8] },
      { k: 'Sales after try-on', n: 100758, pre: '₹', d: '42 orders', bars: [1, 2, 2, 3, 3, 4, 4, 6, 6, 9] },
    ] as { k: string; n: number; pre?: string; suf?: string; d: string; bars: number[] }[],
    growth: 'Growth features',
    feats: [
      { t: 'Lead capture', n: 148, d: 'contacts collected', box: '106 of these shoppers haven’t bought yet. Send them their look.', btn: 'View leads' },
      { t: 'Warm-traffic targeting', n: 96, d: 'credits saved on casual browsers', box: 'Only shoppers who stay and engage see try-on.', btn: 'Edit activation rules' },
      { t: 'Auto follow-up', n: 108, d: 'leads ready for a message', box: 'On Pro, new leads go to WhatsApp, Klaviyo or Brevo instantly.', btn: 'Connect an app' },
    ],
    on: 'On', funnelTitle: 'Try-on funnel', funnelNote: 'Where shoppers drop off',
    funnel: [['Viewed a try-on product', 1340, 100, ''], ['Opened try-on', 312, 45, '23% of viewers'], ['Uploaded a photo', 193, 28, '62% of openers'], ['Added to cart', 70, 10, '36% of try-ons'], ['Purchased', 42, 6, '60% of carts']] as [string, number, number, string][],
    daysTitle: 'Try-ons per day', daysNote: 'Last 14 days', days: [7, 7, 14, 7, 14, 21, 14, 7, 14, 14, 7, 21, 21, 25],
  },
  leads: {
    title: 'Customers', text: 'Every shopper who used try-on, and what they did next.', range: 'Last 30 days', export: 'Export 18 leads (CSV)',
    doTitle: 'What you can do with your shopper data',
    ways: [['Copy', 'Copy shopper emails one by one into your own tools.', 'Included'], ['Export', 'Download every lead with email, WhatsApp number and product tried.', 'Included'], ['Automate', 'Send new leads to WhatsApp, Klaviyo or Brevo instantly.', 'Pro']],
    connect: 'Connect WhatsApp', connected: 'WhatsApp connected ✓',
    stats: [{ k: 'Shoppers who tried on', n: 156, d: '193 try-ons in total' }, { k: 'Leads captured', n: 148, d: '121 emails · 104 WhatsApp' }, { k: 'Bought after try-on', n: 42, d: '27% of try-on shoppers' }, { k: 'Revenue from try-on', n: 100758, pre: '₹', d: '42 orders' }] as { k: string; n: number; pre?: string; d: string }[],
    db: 'Shopper database', filters: ['All · 18', 'Bought · 6', 'Didn’t buy · 12'],
    cols: ['Shopper', 'Contact', 'Tried on', 'Status', 'Last seen', 'Follow-up'],
    no: 'Didn’t buy', yes: 'Bought', wait: 'In export', sent: 'Look sent ✓',
    people: [['Anita S.', '+91 98••• ••210', 'kurta-set', 0, '2h ago'], ['Arjun P.', 'ar•••@gmail.com', 'suit', 1, '5h ago'], ['Meera N.', '+91 90••• ••122', 'partywear', 0, '1d ago'], ['Divya R.', 'di•••@gmail.com', 'jumpsuit', 0, '1d ago'], ['Kiran V.', '+91 97••• ••845', 'sherwani', 1, '2d ago'], ['Sara K.', '+91 99••• ••301', 'skirt', 0, '3d ago'], ['Rahul M.', 'ra•••@gmail.com', 'hoodie', 0, '4d ago']] as [string, string, string, 0 | 1, string][],
    toast: ['104 looks sent on WhatsApp', 'Each with the shopper’s own try-on photo and a link to the product.'],
  },
  /** the 3D pieces around the window (components/AppProps.tsx); columns: label, number, height in % */
  fx: {
    cards: ['partywear', 'jumpsuit', 'sharara', 'suit'], off: 'Product photo', on: 'Try-on live',
    columns: [['Try-ons', 193, 100], ['Added to cart', 70, 46], ['Orders', 42, 28]] as [string, number, number][],
    chat: { look: 'kurta-set', store: 'Your Store', online: 'online', typing: 'typing…', day: 'Today', input: 'Message', text: 'Hi Anita, your Kurta Set look is saved. Want another look?', open: 'See it on you', reply: 'Love it! Ordering now', time: '10:42', replyTime: '10:43' },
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

/** AI Studio (AiStudio): the three kinds of product photo. rows: what the photo is, and what happens on the model; details name what the close-ups show; app is the shop on the phone. */
export const aiStudio = {
  title: { pre: 'From “A PRODUCT”', em: 'to “A VIBE”' },
  flows: [
    { k: 'Flat lay', rows: ['Laid flat, shot from above.', 'The flat pieces, worn by her and by him.'] },
    { k: 'Ghost mannequin', rows: ['Keeps its worn shape, nobody inside.', 'The same clothes, at the same size, on people.'] },
    { k: 'Infographic', rows: ['Every feature named, ready to post.', 'Product posters made from the same photos.'] },
    { k: 'Traditional wear', rows: ['Festive pieces, ready to try on.', 'The sharara and the veshti, worn by her and by him.'] },
  ],
  /** the infographic posters, hers and his: only what the photo shows */
  posters: [
    { title: 'Pleated skirt', labels: ['High waist', 'Fine pleats', 'Midi length'] },
    { title: 'Hoodie', labels: ['Drawstring hood', 'Front pocket', 'Ribbed hem'] },
  ],
  app: { kicker: 'New in', title: 'Casuals', cards: ['Overshirt & jeans', 'Jumpsuit', 'White tee'] },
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
    { from: 0, to: 1, k: 'Few Questions Closer to the Right Fit.', t: 'Shoppers enter their height, weight and the designs they love.' },
    { from: 2, to: 3, k: 'Step Into the Frame.', t: 'Shoppers turn on their camera and follow simple on-screen guides to line up from head to toe.' },
    { from: 4, to: 5, k: 'Meet Their Size Match.', t: 'BRIX AI analyses their body measurements and recommends the best size based on your brand’s size chart.' },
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

/** "Warm audience": the smart pop-up triggers for interested and returning shoppers. */
export const dayOne = {
  kicker: 'Warm audience',
  title: { pre: 'The Right Shopper. The Right Moment.', em: 'The Right Nudge.' },
  text: 'BRIX TryOn recognises shoppers showing purchase intent and invites them to try on products at the right moment. A subtle, personalised prompt that appears only once per visit, without interrupting their shopping experience.',
  stats: [
    ['Back for Another Look', 'When shoppers return to a product they previously added to their cart or started checking out, invite them to try it on.', ['Adds to cart', 'Leaves the store', 'Comes back']],
    ['Exploring Their Options', 'When shoppers browse multiple products, introduce virtual try-on to help them narrow down their favourites.', ['Views a product', 'Views another', 'Views a third']],
    ['Still Deciding?', 'When shoppers spend more time on a product page and the Try On button is out of view, give them a timely reminder.', ['Reads the page', 'Time passes', 'Still there']],
    ['Before They Go', 'When shoppers are about to leave, give them one more reason to stay and try on the look. Available on desktop only for exit-intent prompts.', ['Browsing', 'Mouse heads up', 'Reaches the tabs']],
  ] as [string, string, string[]][],
}

/** "How shoppers use it". */
export const shopperSteps = {
  kicker: 'The virtual try-on experience',
  title: { pre: '“Love That Look”', em: 'to “Love It on Me.”' },
  text: 'One photo lets shoppers see themselves in your collection before it reaches their wardrobe.',
  alt: 'Animation on a phone in three steps: a shopper taps Try On, adds a full-length photo, and sees themselves in a blush pink blazer and trousers.',
  stepsLabel: 'How it works',
  pointsLabel: 'What makes it different',
  steps: [
    { n: '1', t: 'Tap to Try' },
    { n: '2', t: 'Snap or Upload' },
    { n: '3', t: 'Reveal the Look' },
  ],
  points: [
    ['04', 'Your Designs, Down to the Details.', 'From prints to patterns, BRIX AI captures the finer details of your collection.'],
    ['05', 'Their Shape. Their Style.', 'A personalised preview that reflects their natural body shape and pose.'],
    ['06', 'Like the Look? Shop It.', 'Get a size recommendation, add to cart, save the look or share it on WhatsApp.'],
  ] as [string, string, string][],
}

/** "Every garment" (EveryGarment): a woman and a man being dressed. */
export const everyGarment = {
  kicker: 'Across your collection',
  title: { pre: 'Different Cuts. Different Styles.', em: 'One Virtual Fitting Room.' },
  text: 'From the fall of a dress to the relaxed cut of cargo pants, BRIX TryOn AI brings the finer details of your designs to life, right on your shopper’s photo.',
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
  title: { pre: 'The Try-On', em: 'Playbook.' },
  all: 'View all articles',
  items: [
    ['Strategy', 'Fewer Returns Start Before Checkout', 'Discover how virtual try-on helps shoppers make more confident purchase decisions.', 'Oct 8, 2026 · 7 min'],
    ['Setup', 'Right Colour. Right Look.', 'Learn how to match product images with the right variants for more accurate virtual try-ons.', 'Oct 6, 2026 · 8 min'],
    ['Analytics', 'They Tried It On. What Happened Next?', 'Discover which products get tried, added to cart and purchased.', 'Oct 4, 2026 · 6 min'],
  ] as [string, string, string, string][],
}

/** "Choose Your Plan" teaser on Home. */
export const planTeaser = {
  kicker: 'Plans & pricing',
  title: { pre: 'Find Your', em: 'Perfect Fit.' },
  text: 'Start free with 10 credits every month. Upgrade to Growth or Pro as demand grows, or explore Enterprise for your brand’s custom needs.',
  more: 'Explore Brix',
  faq: { pre: 'Questions,', em: 'answered' },
}
