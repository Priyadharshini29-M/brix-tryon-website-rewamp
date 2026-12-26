/**
 * Copy for the Integrations page (pages/Integrations.tsx).
 * Platform cards (Shopify, WooCommerce, Standalone app) live in content.ts; calls to action in common.ts.
 */

export type IntegrationItem = { name: string; tab: string; letter: string; text: string; recommended?: boolean; soon?: boolean }

/** Directory tabs. The first one shows every integration. */
export const integrationTabs = ['All', 'Automations', 'WhatsApp', 'Email & Marketing']

export const integrationItems: IntegrationItem[] = [
  { name: 'Zapier, Make & webhooks', tab: 'Automations', letter: 'Z', recommended: true, text: 'Send every lead to Zapier, Make, n8n, Pabbly or your own server.' },
  { name: 'Klaviyo', tab: 'Email & Marketing', letter: 'K', text: 'Stream try-on leads and events into your Klaviyo lists and flows.' },
  { name: 'Brevo', tab: 'Email & Marketing', letter: 'B', recommended: true, text: 'Add try-on shoppers to a Brevo list for email and WhatsApp campaigns.' },
  { name: 'Interakt', tab: 'WhatsApp', letter: 'I', recommended: true, text: 'Start WhatsApp journeys in Interakt the moment a shopper confirms.' },
  { name: 'WATI', tab: 'WhatsApp', letter: 'W', text: 'Add shoppers to WATI with the product and try-on image for broadcasts and flows.' },
  { name: 'AiSensy', tab: 'WhatsApp', letter: 'A', text: 'Send your approved WhatsApp template through a live AiSensy campaign.' },
]

export const integrationsPage = {
  pill: 'Integrations',
  title: { pre: 'From Try-On', em: 'to Follow-Up.' },
  meta: 'Integrations | Brix Try-On',
  sceneLabel: '3D animation: new leads leave Brix and arrive in Zapier, Klaviyo, Brevo, Interakt, WATI and AiSensy',
  intro: 'Turn shopper interest into conversations. Send your try-on leads directly to the WhatsApp, email and marketing automation tools you already use.',
  live: 'Live on Shopify. WooCommerce and a standalone app coming soon.',
  platforms: { pre: 'Shopify today.', em: 'More on the way' },

  card: { proTitle: 'Included in the Pro plan', pro: 'Pro', soon: 'Coming soon', recommended: 'Recommended' },

  reminders: {
    eyebrow: 'Customer journey · automated follow-ups',
    pre: 'They Tried It On.', em: 'Give Them a Reason to Come Back.',
    intro: 'Bring shoppers back with a personalised WhatsApp message or email featuring their virtual try-on photo and a direct link to shop the look. All on autopilot.',
    channelLabel: 'Reminder channel',
    channels: { whatsapp: 'WhatsApp', email: 'Email' },
    kicker: 'How the reminder works',
    title: 'Three steps, fully automatic.',
    body: 'No manual follow-up. Brix saves the look and brings the shopper back on its own.',
    steps: [
      ['Shopper tries a look', 'The try-on image is saved with the shopper’s session.'],
      ['30 minutes later', 'ZingBot checks if they still haven’t bought.'],
      ['Reminder goes out', null],
    ] as [string, string | null][],
    lastStep: { whatsapp: 'The try-on image is sent automatically on WhatsApp.', email: 'The try-on image is sent automatically by email.' },
    chips: ['30-min timer', 'Uses the shopper’s own photo', 'WhatsApp + Email'],
    bar: ['Try-on saved', '30 min later'],
    imgAlt: 'Try-on look sent in the reminder',
    whatsapp: {
      from: 'Brix Try-On', account: 'Business account',
      hello: 'Hi Sam!! Your next favourite look is waiting!',
      body: (title: string) => `Remember the ${title} you tried on? Your look is ready. Take another look and make it yours!`,
      nudge: 'Great looks don’t wait. Grab yours before it’s gone!',
      cta: 'Grab your Look',
      sent: 'Sent automatically',
    },
    email: {
      from: 'Inbox', account: 'Email',
      fresh: 'New message',
      subject: 'Your try-on is ready. Your look is waiting!',
      meta: 'From ZingBot · To: You',
      hello: 'Hey, your style is calling!',
      body: (title: string) => `Still thinking about the ${title}? Your virtual try-on is ready. See how it looks on you and find your perfect fit.`,
      cta: 'Grab your order',
      sent: 'Sent automatically by ZingBot',
    },
    caption: 'Illustrative preview. The reminder uses the shopper’s own try-on image.',
  },

  directory: {
    pre: 'Connect the tools', em: 'you already use',
    intro: 'Send every try-on lead to Klaviyo, Brevo, Interakt, WATI, AiSensy, Zapier, Make or a webhook (Pro plan), and see who tried what in the Leads dashboard.',
    windowTitle: 'Brix Try-On · Integrations',
    viewLabel: 'Dashboard view',
    views: { integrations: 'Integrations', leads: 'Leads' },
    leadsAlt: 'Brix Try-On leads dashboard: leads, conversion over time, acquisition channel, funnel and top tried-on products',
    leadsSample: 'Sample data. Representational.',
    leadsBody: 'Every shopper who left their details in the try-on, with the product they tried and their look.',
    sub: 'Connect the tools you already use, so no interested shopper is lost.',
    categoryLabel: 'Integration category',
    search: 'Search integrations',
    closeSearch: 'Close search',
    recommended: 'Recommended for you',
    more: 'More integrations',
    none: 'No integrations match your search.',
  },
}

/* ---------- carried over from tryon.thebrix.io/integrations, word for word ---------- */
export const liveIntegrations = {
  remindersKicker: 'Automatic reminders',
  remindersTitle: { pre: 'WhatsApp or email,', em: 'with a reminder after 30 minutes.' },
  sampleLook: 'crop-top',
  directoryText: 'Send every confirmed try-on lead to your WhatsApp and automation tools, and see exactly who tried what in the Leads dashboard.',
  directorySub: 'Connect the tools you already use to get more from your virtual try-on.',
  ready: 'Ready to connect your tools?',
  demo: 'Book your demo',
}
