/** Book a demo page and the shared demo form (spec §6.5, §8.3). */

export const demoPage = {
  pill: '15-minute demo',
  title: { pre: 'See the leads Brix could', em: 'bring your store' },
  meta: 'Book a 15-minute demo | Brix Try-On',
  intro: 'Pick what interests you, tell us about your store, and we’ll show try-on and lead capture on your own products in 15 minutes.',
  sceneLabel: '3D clock counting the 15 minutes of the demo, with product photos around it',
  expectLabel: 'What to expect',
  expect: [
    ['15 minutes', 'A live walkthrough on your own products, not a slide deck.'],
    ['Your catalogue', 'We prepare try-ons of a few of your bestsellers, so you see the lead form on real products.'],
    ['Clear next step', 'Plan, credits and set-up time for your store, in writing.'],
  ] as [string, string][],
  mail: 'Prefer email?',
}

export const demoForm = {
  interested: 'What are you interested in?',
  business: 'Your business',
  firstName: 'First name',
  lastName: 'Last name',
  email: { label: 'Work email', placeholder: 'you@store.com' },
  phone: 'Phone',
  phonePlaceholder: '+91 98765 43210',
  company: 'Company',
  companyPlaceholder: 'Your store name',
  shop: { label: 'Shop URL (optional)', placeholder: 'your-store.com' },
  message: 'Message (optional)',
  submit: 'Book my 15-minute demo',
  privacy: 'Your details are only used to contact you about Brix-Tryon.',
  ok: { title: 'Thanks, we’ll be in touch.', text: 'We’ll message you within one working day to pick a 15-minute slot.' },
  about: { pre: 'Tell us', em: 'about you', text: 'We’ll show the try-on and lead capture on your own products, in 15 minutes.' },
}
