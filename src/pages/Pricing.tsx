import { Fragment, useCallback, useState } from 'react'
import PageShell, { Band } from '../components/PageShell'
import { PricingCards } from '../sections/Pricing'
import { FaqList } from '../sections/Faq'
import RoiCalculator from '../components/RoiCalculator'
import { Pill } from '../sections/Flow'
import { plans, proof, SHOPIFY_URL } from '../data/content'
import { useAccess } from '../lib/useAccess'
import { cta } from '../data/common'
import { pricingPage as P, plansIntro } from '../data/pricing'
import { CreditsWallet, CreditsHow, CreditsWhy } from '../sections/LiveBlocks'

const C = P.compare

const has = (id: string, ids: string[]) => (ids.includes(id) ? '✓' : '—')
const rows: [string, (id: string) => string][] = [
  [C.rows.monthly, (id) => { const p = plans.find((x) => x.id === id)!; return p.monthly ? `$${p.monthly}` : C.free }],
  [C.rows.yearly, (id) => { const p = plans.find((x) => x.id === id)!; return p.yearly ? `$${p.yearly}` : '—' }],
  [C.rows.credits, (id) => String(plans.find((x) => x.id === id)!.credits)],
  [C.rows.topUp, (id) => `$${plans.find((x) => x.id === id)!.topUp}`],
  [C.rows.wallet, (id) => { const c = plans.find((x) => x.id === id)!.walletCap; return c === null ? C.unlimited : C.upTo(c) }],
  [C.rows.tryOn, (id) => has(id, ['free', 'growth', 'pro'])],
  [C.rows.size, (id) => has(id, ['free', 'growth', 'pro'])],
  [C.rows.analytics, (id) => (id === 'free' ? C.basic : C.advanced)],
  [C.rows.intent, (id) => has(id, ['growth', 'pro'])],
  [C.rows.leads, (id) => has(id, ['pro'])],
  [C.rows.integrations, (id) => has(id, ['pro'])],
  [C.rows.links, (id) => has(id, ['pro'])],
]

export default function PricingPage() {
  const [fit, setFit] = useState<string>()
  const onPlan = useCallback((id: string) => setFit(id), [])
  const { show } = useAccess()
  const quote = proof.confirmed ? proof.testimonials[0] : null
  return (
    <PageShell pill={P.pill} pre={P.title.pre} em={P.title.em} meta={P.meta}
      intro={P.intro}
      actions={<><Pill href={SHOPIFY_URL}>{cta.install}</Pill><Pill light onClick={() => show()}>{cta.demo}</Pill></>}>

      <Band id="plans" tone="dark" pre={P.plans.pre} em={P.plans.em} className="pt-plans" intro={plansIntro}>
        <PricingCards standalone highlight={fit} />
      </Band>

      <CreditsWallet />
      <CreditsHow />
      <CreditsWhy />

      <Band id="roi" tone="night" pre={P.roi.pre} em={P.roi.em} className="pt-roi"
        intro={P.roi.intro}>
        <RoiCalculator onPlan={onPlan} />
        {quote && (
          <figure className="roi-quote"><blockquote>“{quote.quote}”</blockquote><figcaption className="mono muted">{quote.brand}</figcaption></figure>
        )}
      </Band>

      <Band id="compare" tone="white" pre={C.pre} em={C.em} className="pt-cmp">
        <div className="cmp" role="region" aria-label={C.label} tabIndex={0}>
          <table>
            <thead><tr><th scope="col"><span className="sr-only">{C.feature}</span></th>{plans.map((p) => <th key={p.id} scope="col" className={fit === p.id ? 'is-fit' : ''}>{p.name}</th>)}<th scope="col">{C.enterprise}</th></tr></thead>
            <tbody>
              {rows.map(([label, cell]) => (
                <Fragment key={label}>
                  <tr><th scope="row">{label}</th>{plans.map((p) => <td key={p.id} className={fit === p.id ? 'is-fit' : ''}>{cell(p.id)}</td>)}<td>{C.custom}</td></tr>
                </Fragment>
              ))}
            </tbody>
          </table>
        </div>
      </Band>

      <Band id="faq" tone="light" pre={P.faq.pre} em={P.faq.em} className="pt-faq">
        <FaqList />
      </Band>
    </PageShell>
  )
}
