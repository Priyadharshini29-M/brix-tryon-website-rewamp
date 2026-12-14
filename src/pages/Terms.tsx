import PageShell, { Band } from '../components/PageShell'
import LegalDoc, { Callout, LegalContact, type LegalSection } from '../components/LegalDoc'

const sections: LegalSection[] = [
  { title: 'Overview', body: <p>Brix-Tryon provides AI-powered virtual try-on functionality for Shopify merchants, including storefront widgets, analytics, variant mapping, and related services.</p> },
  { title: 'Eligibility', body: <><p>You must:</p><ul><li>Be legally capable of entering into agreements</li><li>Have a valid Shopify store</li><li>Comply with Shopify’s policies and applicable laws</li></ul></> },
  { title: 'Merchant Responsibilities', body: <><p>Merchants are responsible for:</p><ul><li>Ensuring lawful operation of their stores</li><li>Providing accurate product information</li><li>Obtaining necessary customer consents</li><li>Maintaining compliance with privacy regulations</li><li>Properly configuring Brix-Tryon features</li></ul><Callout label="Important">Merchants must not use Brix-Tryon for unlawful, deceptive, harmful, or abusive purposes.</Callout></> },
  { title: 'AI Try-On Results', body: <><p>Brix-Tryon generates AI-enhanced virtual try-on images for visualization purposes only.</p><h3>Disclaimer</h3><ul><li>Results may vary depending on uploaded photos and product imagery.</li><li>Brix-Tryon does not guarantee exact real-world fit, sizing accuracy, or appearance.</li><li>AI-generated outputs are intended for customer experience enhancement only.</li></ul></> },
  { title: 'Subscription & Billing', body: <><p>Brix-Tryon offers subscription-based pricing plans.</p><h3>Billing Terms</h3><ul><li>Subscription fees are billed through Shopify.</li><li>Fees are non-refundable unless required by law.</li><li>Additional try-on usage may incur extra charges based on plan limits.</li><li>Pricing may change with prior notice.</li><li>Failure to pay may result in service suspension.</li></ul></> },
  { title: 'Usage Limits', body: <><p>Each pricing plan includes monthly try-on limits. Excessive abuse, automated misuse, or fraudulent activity may result in:</p><ul><li>Rate limiting</li><li>Temporary suspension</li><li>Permanent account termination</li></ul></> },
  { title: 'Intellectual Property', body: <div className="lg-split"><div><h3>Brix-Tryon retains</h3><ul><li>Software</li><li>Branding</li><li>AI systems</li><li>Widgets</li><li>Dashboard interfaces</li><li>Technology infrastructure</li></ul></div><div><h3>Merchants retain</h3><ul><li>Products</li><li>Branding</li><li>Store content</li></ul></div></div> },
  { title: 'Customer Uploaded Content', body: <><p>Customers and merchants are responsible for ensuring uploaded images:</p><ul><li>Do not infringe third-party rights</li><li>Are lawful and appropriate</li><li>Do not contain harmful or illegal material</li></ul><p>Brix-Tryon reserves the right to block abusive or prohibited content.</p></> },
  { title: 'Availability of Service', body: <><p>We strive to maintain reliable service but do not guarantee uninterrupted availability. Service interruptions may occur due to:</p><ul><li>Maintenance</li><li>Third-party failures</li><li>Network issues</li><li>Infrastructure outages</li></ul></> },
  { title: 'Limitation of Liability', body: <><p>To the maximum extent permitted by law, Brix-Tryon shall not be liable for:</p><ul><li>Lost profits</li><li>Business interruption</li><li>Data loss</li><li>Indirect or consequential damages</li><li>Customer disputes related to try-on results</li></ul><p>Use of Brix-Tryon is at the merchant’s own risk.</p></> },
  { title: 'Indemnification', body: <><p>You agree to indemnify and hold Brix-Tryon harmless from claims arising from:</p><ul><li>Your store operations</li><li>Violation of laws</li><li>Customer disputes</li><li>Misuse of the app</li><li>Uploaded content</li></ul></> },
  { title: 'Termination', body: <><p>We may suspend or terminate access if:</p><ul><li>These Terms are violated</li><li>Fraudulent activity is detected</li><li>Shopify access is revoked</li><li>Required payments are not made</li></ul><p>Merchants may uninstall the app at any time.</p></> },
  { title: 'Modifications', body: <p>We may update these Terms periodically. Continued use of Brix-Tryon after updates constitutes acceptance of the revised Terms.</p> },
  { title: 'Governing Law', body: <p>These Terms are governed by the laws of India. The courts at Coimbatore, India have jurisdiction, without limiting any right you have under applicable law.</p> },
  { title: 'Contact Information', body: <LegalContact /> },
]

export default function Terms() {
  return (
    <PageShell pill="Legal" pre="Terms of" em="Service" meta="Terms of Service | Brix Try-On"
      intro="The terms for installing and using the Brix-Tryon app and services.">
      <Band tone="white" className="pt-legal">
        <LegalDoc updated="May 19, 2026" lead="These Terms of Service (“Terms”) govern your access to and use of the Brix-Tryon application and services. By installing or using Brix-Tryon, you agree to these Terms." sections={sections} other={{ to: '/privacy-policy', label: 'Also read the Privacy Policy' }} />
      </Band>
    </PageShell>
  )
}
