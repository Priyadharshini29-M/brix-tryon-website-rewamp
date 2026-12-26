/**
 * Copy for the Pricing & ROI page and its ROI calculator.
 * Plan facts (prices, credits) live in content.ts; calls to action live in common.ts.
 */

const int = (n: number) => Math.round(n).toLocaleString('en-US')
const usd = (n: number, d = 0) => '$' + n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d })

type RoiValues = { visits: number; convRate: number; aov: number; returnRate: number; tryOnShare: number; sizeShare: number; emailShare: number; reminderRate: number; lift: number; returnReduction: number }

/** ROI calculator (components/RoiCalculator.tsx). Functions build text from the visitor's numbers. */
export const roi = {
  formLabel: 'Your store',
  presets: {
    groupLabel: 'Orders a month',
    title: 'Orders a month',
    names: { small: 'Up to 500', mid: '500 – 2,000', large: 'More than 2,000' },
    own: 'Your numbers',
    ownNote: 'Using your numbers. Pick an order range above to reset.',
  },
  groups: {
    store: { n: '01', title: 'Your store' },
    brix: { n: '02', title: 'With Brix', note: 'Your estimates' },
    mix: { n: '03', title: 'Mostly selling' },
  },
  fields: {
    visits: { label: 'Product page visits / month', hint: (v: RoiValues) => `${int(v.visits / 30)} a day` },
    convRate: { label: 'Conversion rate', hint: (v: RoiValues) => `${int((v.visits * v.convRate) / 100)} orders a month` },
    tryOnShare: { label: 'Visitors who try on', hint: (v: RoiValues) => `${int((v.visits * v.tryOnShare) / 100)} try-ons a month` },
    lift: { label: 'More orders from try-on shoppers', hint: () => 'Conversion lift' },
    sizeShare: { label: 'Get a size recommendation', hint: (v: RoiValues) => `${int((v.visits * v.tryOnShare * v.sizeShare) / 10000)} shoppers a month` },
    emailShare: { label: 'Leave their email', hint: (v: RoiValues) => `${int((v.visits * v.tryOnShare * v.emailShare) / 10000)} reminder emails a month` },
    reminderRate: { label: 'Reminders that sell', hint: () => 'Orders from emails sent' },
    returnReduction: { label: 'Fewer returns with size advice', hint: () => 'Seedtot reported 18%' },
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
      sizes: 'Size recommendations',
      sizesSub: (share: number) => `${share}% of try-on shoppers`,
      emails: 'Reminder emails sent',
      emailsSub: (share: number) => `${share}% leave their email`,
      orders: 'Extra orders',
      ordersSub: (lift: number, rate: number) => `+${lift}% from try-on, ${rate}% of emails`,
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
    flow: { title: 'How it adds up', worth: (v: string) => `worth ${v}`, saved: (v: string) => `saves ${v}` },
    srSummary: (gain: string, per: string, cost: string, plan: string) => `Estimated return ${gain} a ${per} against a Brix cost of ${cost} on the ${plan} plan.`,
    noteExample: 'Example only, not a real store. ',
    noteOwn: 'Estimate only. ',
    assumes: (aov: number, returns: number) => `Money is worked out at ${usd(aov)} an order and a ${returns}% return rate. `,
    note: "Not a guarantee of results. Conversion lift, reminder sales and return reduction are assumptions; the 18% return reduction is one merchant's reported result.",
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
  title: { pre: 'Start Free.', em: 'Grow in Style.' },
  meta: 'Pricing & ROI | Brix Try-On',
  intro: 'Get 10 free credits every month. Upgrade to Growth to focus on high-intent shoppers or choose Pro to connect every lead with your marketing tools.',
  billing: 'Simple pricing in USD. Billed directly through Shopify.',
  scene: {
    label: 'A shopper stands in front of a giant shop screen. Each outfit tapped on the screen appears on them.',
    credits: (n: number) => `This try-on: ${n} credits`,
    hint: 'Tap any outfit on the screen',
    screen: {
      url: 'yourstore.com', bar: 'Virtual try-on on every look', store: 'Your Store', list: 'New in', size: 'Your size',
      tryOn: 'Try On This Look', busy: 'Dressing you…', done: 'That’s you', more: 'More looks', credits: (n: number) => `Uses ${n} credits`,
    },
  },
  plans: { pre: 'The Right Plan', em: 'for Every Stage.' },
  credits: {
    pre: 'Every try-on,', em: 'a few credits',
    intro: 'Bought credits stay in your wallet, with no limit on any plan. Buy between 1 and 10,000 at a time.',
    perTryOn: 'credits per try-on',
  },
  roi: {
    kicker: 'ROI calculator',
    pre: 'See What Try-On', em: 'Could Earn You.',
    intro: 'Enter your store’s traffic and sales or explore a sample store. Our calculator finds the most affordable plan for your try-on volume and estimates your potential extra sales, return savings and overall ROI.',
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
  title: { pre: 'Your Credits.', em: 'Their Next Look.' },
  text: 'Every virtual try-on uses credits based on the type of outfit. Start with 10 free credits every month or upgrade to Growth and top up whenever you need more.',
  buys: 'Credits per try-on',
  perImage: 'Credits per look',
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
    getAny: 'Get credits',
    note: 'Between 1 and 10,000 credits per purchase. Charged in USD through Shopify.',
  },
}

/** "How credits work: Every try-on, a few credits." */
export const creditsHow = {
  kicker: 'How credits work',
  title: { pre: 'A Few Credits.', em: 'A Whole New Look.' },
  text: 'Your plan comes with monthly credits that power every virtual try-on. Each look uses just 2 to 5 credits, depending on the outfit.',
  steps: [
    { k: 'Step 1', t: 'It Starts with a Photo', d: 'Shoppers tap Try-On and upload a single photo. No downloads. No sign-ups.' },
    { k: 'Step 2', tag: 'uses 2 to 5 credits', t: 'AI Brings the Look to Life', d: 'BRIX creates a personalised try-on image using 2 credits for Western wear, 5 for sarees or 3 for other ethnic wear.' },
    { k: 'Step 3', t: 'From Try-On to Checkout', d: 'Shoppers see themselves in your collection, feel more confident about their choice and can add to cart or share their contact details.' },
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
  title: { pre: 'Every Try-On Brings Shoppers', em: 'Closer to Checkout.' },
  items: [
    ['See the Look', 'Shoppers see themselves in your collection, taking the guesswork out of online shopping.'],
    ['Find the Fit', 'Personalised size recommendations help shoppers choose their best fit. Available on Growth and Pro.'],
    ['Shop with Confidence', 'Knowing how an outfit looks and fits helps shoppers buy with fewer doubts and can reduce returns.'],
    ['Revisit the Look', 'Still thinking it over? A personalised WhatsApp reminder brings their favourite look back to them in 30 minutes.'],
  ] as [string, string][],
}

/** Live pricing intro, used under the plans heading. */
export const plansIntro = 'Start with 10 free credits every month. Upgrade to Growth as your traffic increases or choose Enterprise for high-volume stores.'
