/**
 * Copy for the Pricing & ROI page and its ROI calculator.
 * Plan facts (prices, credits) live in content.ts; calls to action live in common.ts.
 */

const int = (n: number) => Math.round(n).toLocaleString('en-US')
const usd = (n: number, d = 0) => '$' + n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d })

type RoiValues = { visits: number; convRate: number; aov: number; returnRate: number; tryOnShare: number; lift: number; returnReduction: number }

/** ROI calculator (components/RoiCalculator.tsx). Functions build text from the visitor's numbers. */
export const roi = {
  formLabel: 'Your store',
  presets: {
    groupLabel: 'Start from an example store',
    title: 'Example store',
    names: { small: 'Small', mid: 'Mid-size', large: 'Large' },
    own: 'Your numbers',
    ownNote: 'Using your numbers. Pick an example size above to reset.',
  },
  groups: {
    store: { n: '01', title: 'Your store' },
    brix: { n: '02', title: 'With Brix', note: 'Your estimates' },
    mix: { n: '03', title: 'Mostly selling' },
  },
  fields: {
    visits: { label: 'Product page visits / month', hint: (v: RoiValues) => `${int(v.visits / 30)} a day` },
    convRate: { label: 'Conversion rate', hint: (v: RoiValues) => `${int((v.visits * v.convRate) / 100)} orders a month` },
    aov: { label: 'Average order value', hint: (v: RoiValues) => `${usd((v.visits * v.convRate * v.aov) / 100)} sales a month` },
    returnRate: { label: 'Return rate', hint: (v: RoiValues) => `${int((v.visits * v.convRate * v.returnRate) / 10000)} returns a month` },
    tryOnShare: { label: 'Visitors who try on', hint: (v: RoiValues) => `${int((v.visits * v.tryOnShare) / 100)} try-ons a month` },
    lift: { label: 'More orders from try-on shoppers', hint: () => 'Conversion lift' },
    returnReduction: { label: 'Fewer returns on try-on orders', hint: () => 'Seedtot reported 18%' },
  },
  decrease: (label: string) => `Decrease ${label}`,
  increase: (label: string) => `Increase ${label}`,
  creditsPerTryOn: (n: number) => `· ${n} credits per try-on`,

  out: {
    title: 'Estimated return',
    periodLabel: 'Show per',
    month: 'Month',
    year: 'Year',
    chain: {
      tryOns: 'Try-ons',
      tryOnsSub: (share: number, visits: string) => `${share}% of ${visits} visits`,
      orders: 'Extra orders',
      ordersSub: (lift: number) => `+${lift}% on try-on shoppers`,
      revenue: 'Extra revenue',
      returns: 'Returns avoided',
      returnsSub: (n: string) => `${n} fewer returns`,
    },
    bars: { cost: 'Brix cost', gain: 'Return' },
    stats: {
      roi: 'ROI', free: 'Free',
      payback: 'Payback', day1: 'Day 1', notCovered: 'Not covered', days: 'days',
      net: (per: 'month' | 'year') => `Net ${per === 'year' ? 'a year' : 'a month'}`,
    },
    plan: {
      title: (credits: string) => `Best-fit plan · ${credits} credits a month`,
      perMonth: ' / month',
      free: 'Free plan',
      paid: (price: string) => `${price} plan`,
      extra: (n: string, price: string) => ` + ${n} extra credits at ${price}`,
      included: ', credits included',
    },
    srSummary: (gain: string, per: string, cost: string, plan: string) => `Estimated return ${gain} a ${per} against a Brix cost of ${cost} on the ${plan} plan.`,
    noteExample: 'Example only, not a real store. ',
    noteOwn: 'Estimate only. ',
    note: "Not a guarantee of results. Conversion lift and return reduction are assumptions; the 18% return reduction is one merchant's reported result.",
  },

  /** "Email me my ROI estimate" (spec §7.1). */
  email: {
    lead: 'Not ready yet?',
    label: 'Get this estimate by email.',
    placeholder: 'you@yourbrand.com',
    badEmail: 'Enter a valid email address.',
    failed: 'Something went wrong. Please try again.',
    ok: 'Saved. We’ll email you this estimate, with the numbers you used, within one working day.',
  },
}

/** The Pricing & ROI page (pages/Pricing.tsx). */
export const pricingPage = {
  pill: 'Pricing & ROI',
  title: { pre: 'Start free.', em: 'See what it returns.' },
  meta: 'Pricing & ROI | Brix Try-On',
  intro: 'Start free with 10 credits a month. Move to Growth to spend credits on your most interested visitors, or Pro to send every lead to your marketing tools. Prices in USD, billed through Shopify.',
  scene: {
    label: 'A shopper stands in front of a giant shop screen. Each outfit tapped on the screen appears on them.',
    credits: (n: number) => `This try-on: ${n} credits`,
    hint: 'Tap any outfit on the screen',
    screen: {
      url: 'yourstore.com', bar: 'Virtual try-on on every look', store: 'Your Store', list: 'New in', size: 'Your size',
      tryOn: 'Try On This Look', busy: 'Dressing you…', done: 'That’s you', more: 'More looks', credits: (n: number) => `Uses ${n} credits`,
    },
  },
  plans: { pre: 'Plans that grow', em: 'with your traffic' },
  credits: {
    pre: 'Every try-on,', em: 'a few credits',
    intro: 'Bought credits stay in your wallet, with no limit on any plan. Buy between 1 and 10,000 at a time.',
    perTryOn: 'credits per try-on',
  },
  roi: {
    pre: 'Will it pay', em: 'for itself?',
    intro: 'Type in your store’s traffic and sales, or start from the example store. The calculator picks the cheapest plan for your try-on volume and compares its cost with the extra sales and the returns you avoid.',
  },
  compare: {
    pre: 'Plan by', em: 'plan',
    label: 'Plan comparison',
    feature: 'Feature',
    enterprise: 'Enterprise',
    custom: 'Custom',
    free: 'Free',
    unlimited: 'Unlimited',
    upTo: (n: number) => `Up to ${n}`,
    basic: 'Basic',
    copyOnly: 'Copy only',
    advanced: 'Advanced',
    rows: {
      monthly: 'Monthly price',
      yearly: 'Yearly price',
      credits: 'Credits each month',
      topUp: 'Extra credits',
      wallet: 'Bought credits held',
      tryOn: 'AI try-on on product & collection pages',
      emails: 'Shopper email collection',
      phones: 'Shopper phone numbers',
      size: 'Size recommendation',
      analytics: 'Try-on analytics',
      intent: 'Smart activation by buying intent',
      leads: 'Automated lead delivery',
      integrations: 'Marketing integrations',
      links: 'Abandoned-shopper try-on links',
    },
  },
  faq: { pre: 'Pricing', em: 'questions' },
}

/* ---------- carried over from tryon.thebrix.io/pricing, word for word ---------- */

/** "Credits wallet: Credits power every try-on". */
export const creditsWallet = {
  kicker: 'Credits wallet',
  title: { pre: 'Credits power', em: 'every try-on' },
  text: '1 try-on image = 2 credits for Western wear, 5 credits for sarees and 3 credits for other ethnic wear. Start free with 10 credits a month, or pick Growth and buy extra credits anytime.',
  buys: 'What a credit buys',
  perImage: (n: number) => `${n} credits · per try-on image`,
  mixNames: { western: 'Western wear', saree: 'Sarees', ethnic: 'Other ethnic wear' },
  topUp: {
    kicker: 'Top up anytime',
    wallet: 'Bought credits stay in your wallet · no limit on any plan',
    title: 'Extra try-ons',
    text: (price: string, plan: string) => `Need more than your monthly credits? Add credits in the Brix TryOn app at ${price} each on ${plan}.`,
    planLabel: 'Plan',
    packLabel: 'Credits',
    packs: [100, 250, 500, 1000, 5000],
    total: 'Total',
    get: (n: string) => `Get ${n} credits`,
    note: 'Between 1 and 10,000 credits per purchase. Charged in USD through Shopify.',
  },
}

/** "How credits work: Every try-on, a few credits." */
export const creditsHow = {
  kicker: 'How credits work',
  title: { pre: 'Every try-on,', em: 'a few credits.' },
  text: 'A credit is how Brix counts try-ons. Every month your plan gives you a balance of credits. Each try-on image a shopper creates uses 2 credits for Western wear, 5 for sarees and 3 for other ethnic wear.',
  steps: [
    { k: 'Step 1', t: 'Shopper uploads a photo', d: 'On your product page they tap Try on and add one photo. No account, no app install.' },
    { k: 'Step 2', tag: 'uses 2 to 5 credits', t: 'Brix creates the try-on', d: 'The AI dresses the shopper in your garment. That try-on image uses 2 credits for Western wear, 5 for sarees or 3 for other ethnic wear from your monthly balance.' },
    { k: 'Step 3', t: 'Shopper decides with confidence', d: 'They see the garment on themselves, then add to cart or leave their details with you.' },
  ],
  wallet: { title: 'Monthly credits', plan: 'Growth plan', left: 8, of: 50, leftLabel: 'credits left this month', made: '21 Western try-ons created', extra: 'Extra credits $0.07 each', note: 'Illustrative example.' },
}

/** "Estimate your credits" (number box, no slider). */
export const creditsEstimate = {
  title: 'Estimate your credits',
  ask: 'How many try-ons a month?',
  unit: 'try-ons / month',
  mostly: 'Mostly',
  options: { western: 'Western wear (2 credits a try-on)', ethnic: 'Ethnic wear (3 credits a try-on)', saree: 'Sarees (5 credits a try-on)' },
  text: 'Free includes 10 credits a month (extra $0.09 each), Growth 50 for $9 (extra $0.07 each) and Pro 170 for $29 (extra $0.058 each). Need more volume? Enterprise is sized to your store.',
  cost: 'Estimated monthly cost',
  plan: 'Best-fit plan',
  included: 'Credits included',
  extra: 'Extra credits',
  demo: 'Book your demo',
}

/** "Why credits pay off". */
export const creditsWhy = {
  kicker: 'Why credits pay off',
  coin: '1 credit',
  title: { pre: 'What every credit does', em: 'for your shoppers.' },
  items: [
    ['They see it on themselves', 'Each credit turns one product photo into a preview on the shopper\'s own photo, so they stop guessing.'],
    ['They pick the right size', 'On Growth and Pro, Brix suggests a size from your size chart, so the look and the fit are answered in one place.'],
    ['They buy with fewer doubts', 'Confident shoppers add to cart faster, which means fewer doubts at checkout and fewer returns.'],
    ['They come back to their look', 'If a shopper leaves, a WhatsApp reminder can bring their saved try-on back to them 30 minutes later.'],
  ] as [string, string][],
}

/** Live pricing intro, used under the plans heading. */
export const plansIntro = 'Start free with 10 credits a month, move to Growth when your traffic grows, or talk to us about Enterprise for high volume.'
