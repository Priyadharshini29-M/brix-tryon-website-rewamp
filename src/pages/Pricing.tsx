import { Fragment, useCallback, useEffect, useState } from 'react'
import PageShell, { Band } from '../components/PageShell'
import { PricingCards } from '../sections/Pricing'
import { FaqList } from '../sections/Faq'
import RoiCalculator from '../components/RoiCalculator'
import { Pill, Title } from '../sections/Flow'
import { lookBySlug, plans, proof, SHOPIFY_URL } from '../data/content'
import { useAccess } from '../lib/useAccess'
import { cta } from '../data/common'
import { pricingPage as P, plansIntro } from '../data/pricing'
import PageScene from '../components/PageScene'
import { autoScrollTo, isScrollStopped } from '../lib/smooth'
import { QA } from '../lib/scene'
import type { WallData } from '../three/tryOnWall'
import { CreditsWallet, CreditsHow, CreditsWhy } from '../sections/LiveBlocks'

const C = P.compare

/** the looks on the giant shop screen; a try-on uses 3 credits for ethnic wear and 2 for Western wear */
const WALL_LOOKS = ['partywear', 'jumpsuit', 'sharara', 'skirt', 'kurta-set', 'bridal-gown'].map(lookBySlug)
const WALL: WallData = {
  start: lookBySlug('crop-top').tryonHd,
  items: WALL_LOOKS.map((l) => ({ title: l.title, category: l.category, size: l.size, credits: l.category === 'Ethnic wear' ? 3 : 2, garment: l.garment, person: l.tryonHd })),
  text: P.scene.screen,
}

/** how long the first view stands before the page moves on to the comparison, and how long the move takes */
const AUTO_DELAY = 1500, AUTO_SECONDS = 1.6

const has = (id: string, ids: string[]) => (ids.includes(id) ? '✓' : '—')
const rows: [string, (id: string) => string][] = [
  [C.rows.monthly, (id) => { const p = plans.find((x) => x.id === id)!; return p.monthly ? `$${p.monthly}` : C.free }],
  [C.rows.yearly, (id) => { const p = plans.find((x) => x.id === id)!; return p.yearly ? `$${p.yearly}` : '—' }],
  [C.rows.credits, (id) => String(plans.find((x) => x.id === id)!.credits)],
  [C.rows.topUp, (id) => `$${plans.find((x) => x.id === id)!.topUp}`],
  [C.rows.wallet, (id) => { const c = plans.find((x) => x.id === id)!.walletCap; return c === null ? C.unlimited : C.upTo(c) }],
  [C.rows.tryOn, (id) => has(id, ['free', 'growth', 'pro'])],
  [C.rows.emails, (id) => (id === 'free' ? C.copyOnly : '✓')],
  [C.rows.phones, (id) => has(id, ['growth', 'pro'])],
  [C.rows.size, (id) => has(id, ['growth', 'pro'])],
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
  const [worn, setWorn] = useState(0)
  const quote = proof.confirmed ? proof.testimonials[0] : null

  // the first view scrolls on to the second section by itself, unless the visitor does anything first
  useEffect(() => {
    if (location.hash || QA) return
    const inputs = ['wheel', 'touchstart', 'pointerdown', 'keydown'] as const
    let cancel: (() => void) | undefined
    const timer = window.setTimeout(() => {
      const el = document.getElementById('compare')
      if (!el || window.scrollY > 4 || document.hidden || isScrollStopped()) return
      cancel = autoScrollTo(el.getBoundingClientRect().top + window.scrollY, AUTO_SECONDS)
    }, AUTO_DELAY)
    const stop = () => window.clearTimeout(timer)
    inputs.forEach((n) => window.addEventListener(n, stop, { passive: true }))
    return () => {
      stop()
      inputs.forEach((n) => window.removeEventListener(n, stop))
      cancel?.()
    }
  }, [])
  return (
    <PageShell pill={P.pill} pre={P.title.pre} em={P.title.em} meta={P.meta}
      intro={<>{P.intro}<span className="pt-billing">{P.billing}</span></>}
      actions={<><Pill href={SHOPIFY_URL}>{cta.install}</Pill><Pill light onClick={() => show()}>{cta.demo}</Pill></>}
      sceneName="wall"
      scene={<>
        <PageScene kind="wall" wall={WALL} label={P.scene.label} onFront={setWorn}
          tags={[<Fragment key="worn">{WALL.items[worn].title}<small>{P.scene.credits(WALL.items[worn].credits)}</small></Fragment>]}
          fallback={<img className="ps-still" src={WALL.items[0].person} alt={WALL.items[0].title} width={848} height={1264} />} />
        <p className="ps-hint">{P.scene.hint}</p>
      </>}>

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

      <Band id="plans" tone="dark" pre={P.plans.pre} em={P.plans.em} className="pt-plans" intro={plansIntro}>
        <PricingCards standalone highlight={fit} />
      </Band>

      <CreditsWallet />
      <CreditsHow />
      <CreditsWhy />

      <Band id="roi" tone="night" className="pt-roi">
        <p className="lv-kicker mono reveal">{P.roi.kicker}</p>
        <Title id="roi-h" pre={P.roi.pre} em={P.roi.em} />
        <p className="pt-band__intro reveal">{P.roi.intro}</p>
        <RoiCalculator onPlan={onPlan} />
        {quote && (
          <figure className="roi-quote"><blockquote>“{quote.quote}”</blockquote><figcaption className="mono muted">{quote.brand}</figcaption></figure>
        )}
      </Band>

      <Band id="faq" tone="light" pre={P.faq.pre} em={P.faq.em} className="pt-faq">
        <FaqList />
      </Band>
    </PageShell>
  )
}
