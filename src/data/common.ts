/**
 * Copy shared across pages: call-to-action labels (spec §8.3), menu, footer, forms and the demo pop-up.
 * Page copy lives in one file per page next to this one; product facts live in content.ts.
 */

/** Calls to action, by visitor readiness (spec §8.3). Define once, reuse everywhere. */
export const cta = {
  install: 'Install free on Shopify',
  installShort: 'Install for Free',
  demo: 'Book a 15-minute demo',
  demoShort: 'Book a demo',
  demoArrow: 'Book a 15-minute demo →',
  installArrow: 'Install free on Shopify →',
  roiEmail: 'Email me my ROI estimate',
}

/** Small labels reused across sections. */
export const labels = {
  live: 'Live',
  installFreeArrow: 'Install free →',
  waitlistArrow: 'Join the waitlist →',
  merchant: 'Brix merchant',
  recommendedSize: 'Recommended size',
  illustrative: 'Illustrative',
  explore: 'Explore',
}

export const brandAlt = 'Brix Try On'

/** Top menu, mega-menu and mobile menu. Desktop buttons use the short labels for space (spec §5). */
export const menu = {
  homeLabel: 'Brix Try-On home',
  primaryLabel: 'Primary',
  mobileLabel: 'Mobile',
  solutions: 'Solutions',
  open: 'Open menu',
  close: 'Close menu',
  megaLinks: { all: 'All solutions →', controls: 'Merchant controls →', examples: 'Our AI Models →' },
}

/** Footer: link columns, brand strip, contact form and base line. */
export const footer = {
  company: { title: 'Company', links: [['Pricing & ROI', '/pricing'], ['Integrations', '/integrations'], ['Examples', '/solutions#gallery'], [cta.demo, '/demo']] as [string, string][] },
  legal: { title: 'Legal', links: [['Privacy Policy', '/privacy-policy'], ['Terms of Use', '/terms-of-service']] as [string, string][] },
  solutionsTitle: 'Solutions',
  brandsLabel: 'Fashion brands using Brix Try-On',
  brandsTitle: ['Trusted by', 'fashion brands'] as const,
  contactTitle: { pre: 'Questions?', em: 'We reply within a day.' },
  tagline: 'Virtual try-on that turns your product-page visitors into leads, and leads into sales.',
  copyright: (year: number) => `© ${year} Brix-Tryon · Digifyce`,
  madeIn: 'Made in India',
}

/** Footer contact form ("Questions? We reply within a day."). */
export const contactForm = {
  name: { label: 'Your name', placeholder: 'Enter your full name' },
  phone: { label: 'Your phone', placeholder: 'Enter your phone number' },
  email: { label: 'Your email', placeholder: 'Enter your email address' },
  message: { label: 'Message', placeholder: 'Tell us about your store' },
  submit: 'Submit message',
  ok: 'Thanks. We’ll reply within one working day.',
}

/** Form messages shared by every form. */
export const formText = {
  required: 'Required',
  badPhone: 'Enter a valid phone number',
  badEmail: 'Enter a valid email',
  failed: 'Something went wrong.',
  sending: 'Sending…',
}

/** Demo pop-up. */
export const demoModal = {
  label: 'Book a demo',
  close: 'Close',
  kicker: '15-minute demo',
  title: { pre: 'See the leads Brix could bring', em: 'your', post: 'store.' },
}

/* ---------- carried over from tryon.thebrix.io, word for word ---------- */

/** Footer: live tagline, link groups and the "Try-On Insights" newsletter. */
export const liveFooter = {
  tagline: 'AI virtual try-on for Shopify fashion stores. Shoppers upload one photo and see your clothes on themselves.',
  explore: { title: 'Explore', links: [['Fit & size chart', '/solutions#size-chart'], ['Pricing', '/pricing'], ['Examples', '/solutions#gallery'], ['Merchant controls', '/solutions#merchant-controls']] as [string, string][] },
  resources: { title: 'Resources', links: [['Guides & resources', '/#guides'], ['Integrations', '/integrations'], ['FAQ', '/pricing#faq']] as [string, string][] },
  newsletter: {
    title: 'Try-On Insights',
    text: 'Get tips on conversion, returns and try-on analytics.',
    placeholder: 'jane@yourstore.com',
    submit: 'Subscribe',
    ok: 'Thanks for subscribing.',
    failed: 'That did not go through. Please check the email and try again.',
  },
  copyright: (year: number) => `© ${year} The BRIX-TRYON. DIGIFYCE.`,
}

/** Demo pop-up: the live site's pitch beside the form. */
export const liveDemo = {
  title: 'Book your Brix-Tryon demo',
  text: 'Share your details and our team will contact you to set up a demo for your store.',
  pitch: 'Let shoppers try it on, before they buy.',
  points: ['Free plan with 10 credits a month', 'Live on your Shopify store in minutes', 'No app for shoppers, no account', 'Leads captured on every try-on'],
  received: 'Demo request received',
  receivedText: 'Thanks. Our team will contact you shortly to schedule your demo.',
}
