import { useRef, useState } from 'react'
import { plans, enterprise, billing, SHOPIFY_URL } from '../data/content'
import { Button, Line } from '../components/Ui'
import { useAccess } from '../lib/useAccess'
import { useReveals } from '../lib/useReveals'

const Tick = () => (<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>)

export function PricingCards({ standalone = false, highlight }: { standalone?: boolean; highlight?: string }) {
  const [yearly, setYearly] = useState(false)
  const [more, setMore] = useState(false)
  const SHOW = 4
  const { show } = useAccess()
  const tilt = (e: React.PointerEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    e.currentTarget.style.setProperty('--rx', `${(-((e.clientY - r.top) / r.height - 0.5) * 5).toFixed(2)}deg`)
    e.currentTarget.style.setProperty('--ry', `${(((e.clientX - r.left) / r.width - 0.5) * 6).toFixed(2)}deg`)
  }
  const reset = (e: React.PointerEvent<HTMLElement>) => { e.currentTarget.style.setProperty('--rx', '0deg'); e.currentTarget.style.setProperty('--ry', '0deg') }
  return (
    <>
      <div className="toggle" role="group" aria-label="Billing period">
        <button className={!yearly ? 'is-on' : ''} aria-pressed={!yearly} onClick={() => setYearly(false)}>Monthly</button>
        <button className={yearly ? 'is-on' : ''} aria-pressed={yearly} onClick={() => setYearly(true)}>Yearly <span>2 months free</span></button>
      </div>
      <div className={`plans ${standalone ? "plans--page" : ""} ${more ? "is-more" : ""}`}>
        {plans.map((p) => {
          const price = p.monthly === 0 ? p.price ?? 'Free' : yearly && p.yearly ? `$${p.yearly}` : `$${p.monthly}`
          return (
            <article key={p.id} className={`plan ${p.id === 'pro' ? 'plan--hot' : ''} ${highlight === p.id ? 'plan--fit' : ''}`} onPointerMove={tilt} onPointerLeave={reset}>
              {highlight === p.id ? <span className="plan__badge plan__badge--fit mono">Best fit for your store</span> : p.badge && <span className="plan__badge mono">{p.badge}</span>}
              <header>
                {p.kicker && <p className="mono muted">{p.kicker}</p>}
                <h3 className="h3">{p.title ?? p.name}</h3>
                <p className="plan__tagline">{p.tagline}</p>
                <p className={`plan__price ${p.price ? 'plan__price--words' : ''}`}><b>{price}</b>{p.monthly > 0 && <small>{yearly ? '/ year' : '/ month'}</small>}</p>
                {p.monthly > 0 && <p className="muted plan__alt">{yearly ? `or $${p.monthly}/month` : billing.yearly(p.yearly!)}</p>}
                {p.intro && <p className="muted plan__alt">{p.intro}</p>}
              </header>
              <p className="plan__credits"><b>{p.credits}</b> credits <span className="muted">/ month</span></p>
              <p className="plan__best"><b>Best for:</b> {p.best}</p>
              {p.inherits && <p className="plan__inherits"><Tick />{p.inherits}</p>}
              <ul>
                {(more ? p.features : p.features.slice(0, SHOW)).map((f) => (
                  <li key={f.t}><Tick /><span><b>{f.t}</b>{f.d && <em>{f.d}</em>}</span></li>
                ))}
              </ul>
              {p.features.length > SHOW && (
                <button type="button" className="plan__more" aria-expanded={more} onClick={() => setMore(!more)}>
                  {more ? 'Show fewer features' : `All ${p.features.length} features`} <span aria-hidden="true">{more ? '−' : '+'}</span>
                </button>
              )}
              {p.extra && <p className="muted plan__extra">{p.extra}</p>}
              <Button variant={p.id === 'pro' ? 'solid' : 'ghost'} href={SHOPIFY_URL} arrow>{p.cta}</Button>
            </article>
          )
        })}
      </div>
      <div className="enterprise">
        <div><p className="mono muted">{enterprise.kicker}</p><h3 className="h3">{enterprise.name}</h3><p className="plan__tagline">{enterprise.tagline}</p><p className="plan__best"><b>Best for:</b> {enterprise.best}</p><p className="plan__credits"><b>{enterprise.credits[0]}</b> {enterprise.credits[1]}</p></div>
        <ul>{enterprise.features.map((f) => (<li key={f}><Tick />{f}</li>))}</ul>
        <Button variant="ghost" onClick={show} arrow>{enterprise.cta}</Button>
      </div>
      <p className="muted plan__billing">{billing.note}</p>
      <p className="mono muted plan__points">{billing.points.join(' · ')}</p>
    </>
  )
}

export default function Pricing() {
  const root = useRef<HTMLElement>(null)
  useReveals(root)
  return (
    <section id="pricing" className="section pricing dark-solid" ref={root}>
      <div className="wrap">
        <p className="eyebrow reveal"><span className="dot" />Pricing</p>
        <h2 className="h2" data-split><Line>Start free.</Line><Line><em>Scale when it works.</em></Line></h2>
        <p className="lede reveal" style={{ margin: '24px 0 48px' }}>Start with 10 credits a month, move to Growth or Pro as your traffic grows, or talk to us about Enterprise for high-volume stores. A try-on uses 2 to 5 credits depending on the garment.</p>
        <PricingCards />
      </div>
    </section>
  )
}
