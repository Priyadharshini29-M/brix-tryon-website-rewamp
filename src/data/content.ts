const EX = '/assets/img/examples'
const CUT = '/assets/img/cutouts'

export type Look = {
  slug: string
  title: string
  category: string
  size: string
  /** product photo (model wearing the garment) */
  garment: string
  /** Brix result: the shopper wearing it */
  tryon: string
  garmentCut: string
  tryonCut: string
  /** 848×1264 cutout (2× tryonCut) for figures shown large */
  tryonHd: string
  shopper: string
}

type Row = [title: string, cat: string, size: string, slug: string, tryonFile: string, shopper: 'women' | 'men']
const rows: Row[] = [
  ['Crop Top & Jeans', 'Casual', 'M', 'crop-top', 'brix-try-on-crop-top', 'women'],
  ['Party Wear', 'Evening and bridal', 'M', 'partywear', 'brix-try-on-partywear', 'women'],
  ['Jumpsuit', 'Casual', 'M', 'jumpsuit', 'brix-try-on-jumpsuit', 'women'],
  ['Pleated Skirt', 'Casual', 'S', 'skirt', 'brix-try-on-skirt', 'women'],
  ['Sharara', 'Ethnic wear', 'L', 'sharara', 'brix-try-on-sharara', 'women'],
  ['Bridal Gown', 'Evening and bridal', 'M', 'bridal-gown', 'brix-try-on-bridal-gown', 'women'],
  ['Kurta Set', 'Ethnic wear', 'S', 'kurta-set', 'brix-tryon-kurta-set', 'women'],
  ['Casual Wear', 'Casual', 'M', 'casual-wear', 'brix-try-on-casual-wear', 'women'],
  ['Sports Wear', 'Casual', 'S', 'sports-wear', 'brix-try-on-sports-wear', 'women'],
  ['Suit', 'Tailoring', 'M', 'suit', 'brix-tryon-suit', 'men'],
  ['Sherwani', 'Ethnic wear', 'L', 'sherwani', 'brix-tryon-sherwani', 'men'],
  ['Veshti', 'Ethnic wear', 'M', 'veshti', 'brix-tryon-veshti', 'men'],
  ["Men's Casual Wear", 'Casual', 'L', 'casualwear', 'brix-tryon-casualwear', 'men'],
  ["Men's Sports Wear", 'Casual', 'M', 'sportswear', 'brix-tryon-sportswear', 'men'],
  ['Cargo Pants', 'Casual', 'L', 'cargo-pants', 'brix-try-on-cargo-pants', 'men'],
  ['Hoodie', 'Casual', 'L', 'hoodie', 'brix-try-on-hoodie', 'men'],
  ['Baggy Jeans', 'Casual', 'L', 'baggy-jeans', 'brix-try-on-baggy-jeans', 'men'],
]

export const looks: Look[] = rows.map(([title, category, size, slug, tf, who]) => ({
  slug, title, category, size,
  garment: `${EX}/${slug}.png`,
  tryon: `${EX}/${tf}.png`,
  garmentCut: `${CUT}/${slug}.png`,
  tryonCut: `${CUT}/${tf}.png`,
  tryonHd: `${CUT}-hd/${tf}.png`,
  shopper: `${EX}/${who === 'women' ? 'women' : 'mens'}-shopper.png`,
}))

export const lookBySlug = (s: string) => looks.find((l) => l.slug === s)!
export const categories = ['All', 'Tailoring', 'Evening and bridal', 'Ethnic wear', 'Casual']

/** Looks used in the 3D scenes (clean cutouts only; sherwani's pale trousers do not segment). */
export const sceneLooks = ['bridal-gown', 'suit', 'kurta-set', 'jumpsuit', 'hoodie', 'partywear'].map(lookBySlug)

/** h: logo height in the brand strip (px on desktop), so wide and tall logos carry the same visual weight */
export const brands = [
  { name: 'Elther', src: '/assets/img/brands/elther.png', h: 36 },
  { name: 'House of KO', src: '/assets/img/brands/house-of-ko.png', h: 76 },
  { name: 'Jifit', src: '/assets/img/brands/jifit-black.png', h: 98 },
  { name: 'Naanal', src: '/assets/img/brands/naanal.png', h: 98 },
  { name: 'Seedtot', src: '/assets/img/brands/seedtot.png', h: 64 },
  { name: 'Tirls', src: '/assets/img/brands/tirls.png', h: 76 },
]

/** The Brix chain, in the order every page tells it (copy brief, decision 1). */
export const steps = [
  { n: '01', title: 'They tap Try On This Look', body: 'A button on your product page. No app and no account for the shopper.' },
  { n: '02', title: 'They see it on themselves', body: 'One photo, and Brix shows them wearing your product, with the right size beside it.' },
  { n: '03', title: 'They leave their WhatsApp or email', body: 'To unlock the full-size look. Now you can reach them, even if they don’t buy today.' },
  { n: '04', title: 'Brix brings them back', body: 'Thirty minutes later, a WhatsApp or email reminder with their own try-on photo and a link back to the product.' },
]

export const faq: { q: string; a: string }[] = [
  { q: 'How does Brix-Tryon work?', a: 'Shoppers click Try On This Look on your product page, accept the privacy notice and upload or take a photo. Brix-Tryon generates a photo of them wearing the product. They enter an email and phone number to unlock the full-size result, then add to cart, buy now, save the image or share it on WhatsApp.' },
  { q: 'Do shoppers need an account or an app?', a: 'No. Shoppers click Try On This Look on your product page, accept the privacy notice and upload or take a photo. There is nothing to install and no account to create.' },
  { q: 'How does Brix capture leads?', a: 'After the try-on, the shopper enters their email and phone number to unlock the full-size result. Each lead is saved with the product they tried. Free collects emails; phone numbers come with Growth and Pro. On the Pro plan, leads go straight to Klaviyo, Brevo, Interakt, WATI, AiSensy, Zapier, Make or your own webhook.' },
  { q: 'What is the 30-minute reminder?', a: 'If a shopper tries something on and leaves without buying, Brix sends them a WhatsApp or email message about 30 minutes later, with their own try-on photo and a link back to the product.' },
  { q: 'How much does Brix-Tryon cost?', a: 'Free is free to install with 10 credits a month. Growth is $9 a month (or $90 a year and save 17%) with 50 credits a month. Pro is $29 a month (or $290 a year and save 17%) with 170 credits a month. Enterprise has custom credit packages for high-volume stores and brands with several stores. All charges are billed in USD through Shopify.' },
  { q: 'What does the free plan include?', a: 'The Free plan is free to install with 10 credits a month, the try-on button on your product and collection pages, a customisable try-on experience, shareable try-on results, shopper email collection (copy only), basic try-on analytics and guided setup. You can add unlimited extra credits at $0.09 each. Shopper phone numbers and size recommendation start on Growth.' },
  { q: 'What happens if I run out of credits?', a: 'Add as many credits as you need, on any plan: $0.09 each on Free, $0.07 on Growth and $0.058 on Pro. A try-on image uses 2 credits for Western wear, 5 for sarees and 3 for other ethnic wear. Enterprise volume is sized to your store.' },
  { q: 'Will try-on use up my credits on every visitor?', a: 'Not if you don’t want it to. On Growth and Pro you can show the try-on button only to engaged shoppers, for example those who have stayed on the page for a while, so your credits go to visitors who are likely to buy.' },
  { q: "Is the shopper's photo stored?", a: 'A consent notice appears before upload, and the photo is not stored after processing. It is processed in India and never sold or used for ads.' },
  { q: 'Which products does Brix-Tryon support?', a: 'Brix-Tryon is built for fashion and apparel: dresses, tops, jackets, suits and more. You can enable try-on by collection or by product.' },
]

export type Plan = {
  id: 'free' | 'growth' | 'pro'
  name: string
  kicker?: string
  tagline: string
  monthly: number
  yearly: number | null
  credits: number
  /** USD per extra credit */
  topUp: number
  /** most bought credits the wallet can hold; null = unlimited */
  walletCap: number | null
  badge?: string
  /** card heading when it differs from the name (live site: "Free Plan") */
  title?: string
  /** shown instead of a price */
  price?: string
  /** one-line description under the plan name */
  intro?: string
  best: string
  inherits?: string
  /** small print under the features */
  extra?: string
  features: { t: string; d?: string }[]
  cta: string
}

export const plans: Plan[] = [
  {
    id: 'free', name: 'Free', title: 'Free Plan', kicker: 'Explore Brix', price: 'Free to install', tagline: 'Experience AI Try-On', monthly: 0, yearly: null, credits: 10, topUp: 0.09, walletCap: null,
    intro: 'Give shoppers the freedom to experience your products virtually and discover the power of AI try-on.',
    best: 'New stores exploring virtual try-on.',
    features: [
      { t: 'AI virtual try-on on product and collection pages' }, { t: 'Customisable try-on experience' },
      { t: 'Enable, disable try-on buttons per product' }, { t: 'Basic try-on analytics' },
      { t: 'Shareable try-on results' }, { t: 'Shopper email collection (copy only)' },
      { t: 'Guided setup and support' }, { t: 'Need more? Add unlimited extra credits at $0.09 each' },
    ],
    cta: 'Get started free',
  },
  {
    id: 'growth', name: 'Growth', tagline: 'Intent-Based Try-On', monthly: 9, yearly: 90, credits: 50, topUp: 0.07, walletCap: null, badge: '↑ Recommended upgrade',
    best: 'Brands looking to maximise try-on engagement while managing AI usage costs.', inherits: 'Everything in Free',
    features: [
      { t: 'Shopper phone numbers', d: 'Collect phone numbers with leads, for WhatsApp and calls.' },
      { t: 'Size recommendation', d: 'Recommend the right size to each shopper from your size chart.' },
      { t: 'Advanced engagement insights', d: 'Understand try-on engagement and shopper behaviour.' },
      { t: 'Flexible Credit Top-Ups', d: 'Purchase additional credits as needed.' },
      { t: 'Credit-Efficient Engagement', d: 'Prioritise interested shoppers instead of serving try-on to every visitor.' },
      { t: 'Engaged Shopper Targeting', d: 'Configure activation based on average session duration.' },
      { t: 'Smart Try-On Activation', d: 'Trigger try-on only for shoppers who demonstrate buying intent.' },
      { t: 'Extra credits at $0.07 each' },
    ],
    extra: 'Need more? Contact us for custom credit packages and pricing.',
    cta: 'Choose Growth',
  },
  {
    id: 'pro', name: 'Pro', tagline: 'Turn Abandoned Interest Into Sales', monthly: 29, yearly: 290, credits: 170, topUp: 0.058, walletCap: null, badge: '★ Most popular',
    best: 'Established D2C brands looking to recover lost purchase intent and drive conversions.', inherits: 'Everything in Growth',
    features: [
      { t: 'Size recommendation', d: 'Recommend the right size to each shopper from your size chart.' },
      { t: 'Priority engagement capabilities', d: 'Convert interested visitors into actionable remarketing audiences.' },
      { t: 'Automated Lead Delivery', d: 'Send newly captured shopper leads directly to your marketing and communication tools.' },
      { t: 'Marketing Integrations', d: 'Zapier, webhooks, Interakt, WATI, AiSensy, Klaviyo and Brevo.' },
      { t: 'Bring Shoppers Back', d: 'Re-engage interested customers with a personalised try-on experience.' },
      { t: 'Abandoned Shopper Try-On Links', d: 'Generate personalised try-on links for shoppers who leave without completing their purchase.' },
      { t: 'Advanced Warm-Audience Targeting', d: 'Activate try-on based on shopper engagement and session duration.' },
      { t: 'Extra credits at $0.058 each' },
    ],
    extra: 'Need more? Contact us for custom credit packages and pricing.',
    cta: 'Choose Pro',
  },
]

export const enterprise = {
  name: 'Enterprise', kicker: 'Custom', tagline: 'Scale Personalised Shopping', best: 'High-volume fashion brands and multi-store businesses.',
  credits: ['Tailored', 'credit packages'] as [string, string],
  features: ['Priority support', 'Dedicated onboarding', 'Tailored integrations', 'Multi-store support', 'All Brix TryOn features', 'Custom credit volume based on store traffic'],
  cta: 'Contact sales',
}

/** Billing small print under the plans (live site). */
export const billing = {
  note: 'All charges are billed in USD through Shopify. Recurring and usage-based charges are billed every 30 days.',
  points: ['Shopify 2.0 native integration', 'No hidden fees', 'Cancel anytime'],
  yearly: (price: number) => `or $${price}/year and save 17%`,
}

/** Top-level links after the Solutions mega-menu. */
export const nav = [
  { label: 'Pricing & ROI', to: '/pricing' },
  { label: 'Integrations', to: '/integrations' },
]

export const SHOPIFY_URL = 'https://apps.shopify.com/brix-tryon'

/* ---------------- Features (spec §3) ---------------- */
export type Status = 'live' | 'early-access' | 'coming-soon'
export const statusLabel: Record<Status, string> = { live: 'Live', 'early-access': 'Early access', 'coming-soon': 'Coming soon' }

export type Feature = {
  id: string
  name: string
  kicker: string
  oneLiner: string
  headline: [string, string]
  bullets: string[]
  status: Status
  image?: string
  imageAlt?: string
}

export const features: Feature[] = [
  {
    id: 'virtual-try-on', name: 'Virtual Try-On', kicker: 'One photo', status: 'live',
    oneLiner: 'Shoppers see your product on themselves from one photo, then leave their WhatsApp or email to unlock the look.',
    headline: ['They see it on.', 'You get the lead.'],
    bullets: ['Print, texture, seams and buttons come from your real product photo; the shopper’s height and shape stay the same.', 'The full-size look unlocks with an email and phone number, so interested shoppers become contacts.', 'No app and no account: tap, take a photo, see the look, add to cart.'],
    image: '/assets/img/examples/brix-try-on-partywear.png', imageAlt: 'A shopper wearing a party dress, generated by Brix Try-On',
  },
  {
    id: 'size-recommendation', name: 'Size Recommendation', kicker: 'Fit', status: 'live',
    oneLiner: 'The right size beside the look, so shoppers buy with confidence and send less back.',
    headline: ['The right size,', 'first time.'],
    bullets: ['Build your size chart in minutes, with the AI assistant or by hand.', 'Shoppers answer a few quick questions and see the suggested size under the try-on.', 'Experience Center: an in-store screen measures chest, waist, hips, shoulders, sleeve and inseam. The photo is deleted when the session ends.'],
    image: '/assets/img/uploads/feature-3.png', imageAlt: 'Size chart builder preview',
  },
  {
    id: 'ai-catalogue', name: 'AI Catalogue Images', kicker: 'AI Studio', status: 'live',
    oneLiner: 'Turn product photos into on-model catalogue images, without booking a photoshoot.',
    headline: ['On-model images,', 'without the shoot.'],
    bullets: ['Upload front, back and detail photos of a garment.', 'Generate on-model images with your saved model references.', 'Keep every result in your Asset Library, ready for your store and your ads.'],
    image: '/assets/img/examples/kurta-set.png', imageAlt: 'On-model catalogue image of a kurta set',
  },
  {
    id: 'mix-and-match', name: 'Mix & Match', kicker: 'Outfits', status: 'live',
    oneLiner: 'Shoppers build a full outfit from your catalogue and see it on themselves, so they add more than one piece.',
    headline: ['Sell the outfit,', 'not just the item.'],
    bullets: ['Pair tops and bottoms from your catalogue on the same shopper.', 'See the complete look before adding several items to the cart.', 'More pieces in each order, chosen with confidence.'],
  },
  {
    id: 'digital-twin', name: '3D Digital Twin', kicker: '3D', status: 'early-access',
    oneLiner: 'A 3D model of the shopper’s body, so they can check the fit from more than one angle.',
    headline: ['Your shopper,', 'in three dimensions.'],
    bullets: ['A 3D body built from the shopper’s photo and measurements.', 'Turn the look to check how it sits.', 'Available to selected merchants in early access.'],
  },
  {
    id: 'accessories', name: 'Accessories Try-On', kicker: 'Next', status: 'coming-soon',
    oneLiner: 'Glasses, jewellery and watches on the shopper, coming to Brix soon.',
    headline: ['Accessories,', 'coming soon.'],
    bullets: ['Try-on beyond clothing: eyewear, jewellery, watches and bags.', 'Join the waitlist to hear first when it launches.'],
  },
]
export const featureById = (id: string) => features.find((f) => f.id === id)

/* ---------------- Platforms ---------------- */
export const platforms: { id: string; name: string; status: Status; body: string }[] = [
  { id: 'shopify', name: 'Shopify app', status: 'live', body: 'Install from the Shopify App Store, choose your products and go live in about five minutes. Free to start.' },
  { id: 'woocommerce', name: 'WooCommerce plugin', status: 'coming-soon', body: 'The same try-on, size and lead capture for WooCommerce stores.' },
  { id: 'standalone', name: 'Standalone app', status: 'coming-soon', body: 'Brix on any website or in your store, built around your brand.' },
]

/* ---------------- Credits & ROI (spec §7) ---------------- */
export type GarmentMix = 'western' | 'ethnic' | 'saree'
export const creditsPerTryOn: Record<GarmentMix, number> = { western: 2, ethnic: 3, saree: 5 }
export const garmentMixLabel: Record<GarmentMix, string> = { western: 'Western wear', ethnic: 'Ethnic wear', saree: 'Sarees' }

/**
 * Calculator starting values: an EXAMPLE mid-size fashion store (owner decision, 2026-12-10).
 * These are illustrative figures, not measured results, and the calculator labels them "Example store".
 * Only `returnReduction` (18%) is a real merchant figure: Seedtot, from the live site testimonial.
 */
export const roiDefaults = {
  visits: 30000, // monthly product page visits (example)
  convRate: 2.5, // % (example)
  aov: 60, // USD (example)
  returnRate: 25, // % (example)
  tryOnShare: 4, // % of product page visitors who try on (example) -> 1,200 try-ons a month
  mix: 'western' as GarmentMix,
  lift: 20, // % conversion lift for shoppers who try on (example estimate)
  returnReduction: 18, // % fewer returns (Seedtot, live site testimonial)
}

/** Shown above the calculator while the example figures are untouched. */
export const roiExampleLabel = 'Example: a mid-size fashion store on Shopify. Type in your own numbers.'

/* ---------------- Proof (spec §10): taken from the live site, confirmed by the owner ---------------- */
export const proof = {
  confirmed: true,
  shopifyRating: '5.0 on the Shopify App Store',
  shopifyReviews: 'https://apps.shopify.com/brix-tryon#adp-reviews',
  testimonials: [
    { brand: 'Seedtot', logo: '/assets/img/brands/seedtot.png', quote: 'Return rates dropped by 18%. This app paid for itself within the first week of installation.' },
    { brand: 'Elther', logo: '/assets/img/brands/elther.png', quote: 'This BRIX TryOn app brings something new to our online store. Customers can interact with clothing products instead of just looking at regular product images. It makes the overall experience good.' },
    { brand: 'House of Ko', logo: '/assets/img/brands/house-of-ko.png', quote: "The virtual try-on feature gives shoppers a more interactive way to explore our products. It's especially interesting for all outfits where visual presentation matters a lot." },
    { brand: 'Naanal', logo: '/assets/img/brands/naanal.png', quote: 'Loved trying on different outfits virtually! Makes shopping so much easier and fun.' },
    { brand: 'Tirls', logo: '/assets/img/brands/tirls.png', quote: 'The app works well overall and the virtual try-on results are quite good for most of our products. Would love to see faster processing in future updates.' },
    { brand: 'Jifit', logo: '/assets/img/brands/jifit-black.png', quote: 'A super convenient way to try different styles without actually changing outfits. Love it!' },
  ],
}

export const trust = [
  { k: 'India', t: 'Processed and stored in India', d: 'Shopper photos are handled on servers in India.' },
  { k: 'DPDP', t: 'Follows the DPDP Act, 2023', d: 'Built around India’s Digital Personal Data Protection Act.' },
  { k: 'Deleted', t: 'Photos deleted after processing', d: 'Working copies are wiped automatically once the look is made.' },
  { k: 'Private', t: 'Never sold or used for ads', d: 'Photos are used only to create the shopper’s own look.' },
]

/** Merchant tools, in funnel order: capture, follow up, measure, then set up. */
export const featureGrid = [
  { t: 'Lead capture', d: 'Shoppers leave their email and phone to unlock the full-size look.' },
  { t: '30-minute reminder', d: 'A WhatsApp or email follow-up with their own try-on photo.' },
  { t: 'Integrations', d: 'Leads go to Klaviyo, Brevo, Interakt, WATI, AiSensy, Zapier, Make or webhooks.' },
  { t: 'Analytics', d: 'Try-ons, products tried, add-to-cart and purchase rate.' },
  { t: 'Widget styling', d: 'Match the button to your store, with a live preview.' },
  { t: 'Size chart builder', d: 'Draft a chart with AI from one sentence, or build it row by row.' },
]

export const SUPPORT_EMAIL = 'support@tryon.thebrix.io'

export const heroLook = lookBySlug('partywear')
export const heroLook2 = lookBySlug('jumpsuit')
