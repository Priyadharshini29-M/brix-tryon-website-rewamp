/**
 * Sections carried over from tryon.thebrix.io (the live site), restyled in the revamp's light/dark bands.
 * All words come from src/data (home.ts, pricing.ts, solutions.ts); nothing here is new copy.
 */
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Title, Pill } from './Flow'
import { useReveals } from '../lib/useReveals'
import { prefersReducedMotion } from '../lib/scene'
import { useAccess } from '../lib/useAccess'
import { pickPlan, type RoiPlan } from '../lib/roi'
import { lookBySlug, plans, enterprise, faq, creditsPerTryOn, SHOPIFY_URL, type GarmentMix } from '../data/content'
import { why, howItWorks, dayOne, shopperSteps, guides, planTeaser } from '../data/home'
import { creditsWallet as CW, creditsHow as CH, creditsEstimate as CE, creditsWhy as CY } from '../data/pricing'
import { experienceCenter as EC, knowSize as KS } from '../data/solutions'
import { FaqList } from './Faq'

type Tone = 'light' | 'white' | 'dark' | 'night'

/** A band like PageShell's, with its own reveal hook and an optional small kicker above the title. */
export function LiveBand({ id, tone = 'light', kicker, title, intro, className = '', children }: {
  id?: string; tone?: Tone; kicker?: string; title?: { pre: string; em: string }; intro?: ReactNode; className?: string; children?: ReactNode
}) {
  const root = useRef<HTMLElement>(null)
  useReveals(root)
  const dark = tone === 'dark' || tone === 'night'
  return (
    <section id={id} ref={root} className={`pt-band pt-band--${tone} ${dark ? 'dark-solid' : 'light'} lv ${className}`} aria-labelledby={title && id ? `${id}-h` : undefined}>
      <div className="wrap">
        {kicker && <p className="lv-kicker mono reveal">{kicker}</p>}
        {title && <Title id={id ? `${id}-h` : undefined} pre={title.pre} em={title.em} />}
        {intro && <p className="pt-band__intro reveal">{intro}</p>}
        {children}
      </div>
    </section>
  )
}

/* ================= Home ================= */

const PICKS = ['bridal-gown', 'partywear', 'kurta-set', 'jumpsuit', 'skirt'].map(lookBySlug)

/** "Why Brix Try-On?": the live hero copy with its garment picker (Garment + Shopper = Try on). */
export function WhyBand() {
  const { show } = useAccess()
  const [sel, setSel] = useState(PICKS[0].slug)
  const [fitting, setFitting] = useState(false)
  const t = useRef<number | undefined>(undefined)
  const look = lookBySlug(sel)
  const pick = (s: string) => {
    if (s === sel) return
    setSel(s); setFitting(true)
    window.clearTimeout(t.current)
    t.current = window.setTimeout(() => setFitting(false), 700)
  }
  useEffect(() => () => window.clearTimeout(t.current), [])
  return (
    <LiveBand id="why" tone="white" className="lv-why">
      <div className="lv-why__grid">
        <div className="lv-why__copy">
          <p className="lv-kicker mono reveal">{why.kicker}</p>
          <Title id="why-h" pre={why.title.pre} em={why.title.em} left />
          <p className="reveal">{why.text}</p>
          <p className="lv-why__rating mono reveal"><span aria-hidden="true">★★★★★</span> {why.rating}</p>
          <div className="pt-sol__cta reveal"><Pill href={SHOPIFY_URL}>{why.install}</Pill><Pill light onClick={() => show()}>{why.demo}</Pill></div>
        </div>
        <div className="lv-why__demo reveal">
          <p className="mono lv-why__live">Live on · {look.title}</p>
          <div className="lv-why__eq">
            <figure><img src={look.garment} alt="" width={424} height={636} loading="lazy" /><figcaption className="mono">{why.garment}</figcaption></figure>
            <span className="lv-why__op" aria-hidden="true">+</span>
            <figure><img src={look.shopper} alt="" width={424} height={636} loading="lazy" /><figcaption className="mono">{why.shopper}</figcaption></figure>
            <span className="lv-why__op" aria-hidden="true">=</span>
            <figure className={`lv-why__out ${fitting ? 'is-fitting' : ''}`} aria-live="polite">
              <img key={look.slug} src={look.tryon} alt={`${look.title}: ${why.preview}`} width={424} height={632} loading="lazy" />
              {fitting && <span className="lv-why__fit mono">{why.fitting}</span>}
              <figcaption className="mono">{why.tryOn} · Size {look.size}</figcaption>
            </figure>
          </div>
          <p className="mono lv-why__pick">{why.pick}</p>
          <div className="lv-why__picks" role="radiogroup" aria-label={why.pick}>
            {PICKS.map((l) => (
              <button key={l.slug} type="button" role="radio" aria-checked={l.slug === sel} aria-label={l.title} className={l.slug === sel ? 'is-on' : ''} onClick={() => pick(l.slug)}>
                <img src={l.garmentCut} alt="" width={424} height={636} loading="lazy" />
              </button>
            ))}
          </div>
          <p className="mono lv-note">{why.note}</p>
        </div>
      </div>
    </LiveBand>
  )
}

/** Plays a short muted clip only while it is on screen. */
function Clip({ src }: { src: string }) {
  const v = useRef<HTMLVideoElement>(null)
  useEffect(() => {
    const el = v.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { if (!el.src) el.src = src; el.play().catch(() => {}) } else el.pause()
    }, { rootMargin: '200px' })
    io.observe(el)
    return () => io.disconnect()
  }, [src])
  return <video ref={v} muted loop playsInline preload="none" aria-hidden="true" />
}

/** "How it works: See it, track it, connect it." */
export function HowItWorks() {
  return (
    <LiveBand id="how-it-works" tone="light" kicker={howItWorks.kicker} title={howItWorks.title} intro={howItWorks.text}>
      <div className="lv-how">
        {howItWorks.items.map((i) => (
          <article key={i.k} className="lv-how__card reveal">
            <div className="lv-how__media"><Clip src={i.media} /></div>
            <p className="mono lv-tag">{i.k}</p>
            <h3>{i.t}</h3>
            <p>{i.d}</p>
          </article>
        ))}
      </div>
    </LiveBand>
  )
}

/** Adds .is-in once the element scrolls into view (once). */
function useInView<T extends HTMLElement>() {
  const ref = useRef<T>(null)
  const [inView, setInView] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (prefersReducedMotion()) { setInView(true); return }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setInView(true); io.disconnect() } }, { threshold: 0.35 })
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return [ref, inView] as const
}

/** a different garment in every card; names and prices are illustrative */
const SCENES = [
  { slug: 'suit', name: 'Charcoal suit', price: '₹4,999' },
  { slug: 'bridal-gown', name: 'Bridal gown', price: '₹8,999' },
  { slug: 'partywear', name: 'Party wear', price: '₹3,799' },
  { slug: 'hoodie', name: 'Grey hoodie', price: '₹1,999' },
]
/** card 2 browses three products; the last look it opens is the one in its pop-up */
const BROWSED = ['sharara', 'jumpsuit', 'bridal-gown']
const SCENE_TIMES = ['0:05', '0:25', '0:50']

/** Small 3D store-page scene per trigger. All scenes loop 8s: three setup steps (2s each), then the pop-up flies out. Photos stay in colour. */
function Scene({ i, caps }: { i: number; caps: string[] }) {
  const all = [...caps, 'The try-on pop-up opens']
  const item = SCENES[i]
  const look = lookBySlug(item.slug)
  return (
    <div className={`d3 d3--${i}`}>
      <div className="d3-stage">
        <div className="d3-win">
          <div className="d3-bar">
            <i /><i /><i />
            <span className="d3-tab">yourstore.com <b>×</b></span>
          </div>
          <div className="d3-page">
            {i === 1 ? (
              <div className="d3-cards">
                {BROWSED.map((slug) => lookBySlug(slug).garmentCut).map((src, k) => (
                  <div key={k} className="d3-card" style={{ ['--k' as string]: k }}>
                    <img src={src} alt="" loading="lazy" />
                    <span className="d3-eye"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z" /><circle cx="12" cy="12" r="3" /></svg>Viewed</span>
                  </div>
                ))}
              </div>
            ) : (
              <>
                <div className="d3-img"><img src={look.garmentCut} alt="" loading="lazy" /></div>
                <div className="d3-info">
                  <span className="d3-name">{item.name}</span>
                  <span className="d3-price">{item.price}</span>
                  <span className="d3-sizes"><u>S</u><u>M</u><u>L</u></span>
                  <span className="d3-btn">Add to cart</span>
                </div>
              </>
            )}
            {i === 0 && <span className="d3-chip"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 4h3l2.4 11h9.2L20 7H7" /><circle cx="9.5" cy="19" r="1.4" /><circle cx="17" cy="19" r="1.4" /></svg>1 item</span>}
            {i === 0 && <span className="d3-back">Welcome back</span>}
            {i === 0 && <div className="d3-away"><span>Left the store…</span></div>}
            {i === 2 && (
              <span className="d3-timer">
                <svg viewBox="0 0 36 36" aria-hidden="true"><circle cx="18" cy="18" r="14" className="d3-timer__t" /><circle cx="18" cy="18" r="14" className="d3-timer__s" pathLength={100} /></svg>
                {SCENE_TIMES.map((t, k) => <b key={t} style={{ ['--k' as string]: k }}>{t}</b>)}
              </span>
            )}
          </div>
          <div className="d3-dim" />
          {i === 3 && <span className="d3-exit">Leaving?</span>}
          {i === 3 && <svg viewBox="0 0 24 24" className="d3-cur" aria-hidden="true"><path d="M5 3l14 8-6 1.5L10 19z" /></svg>}
          <div className="d3-pop">
            <img src={look.tryonCut} alt="" loading="lazy" />
            <div><b>See it on you</b><span>Upload one photo, see the look</span><i>Try on</i></div>
          </div>
        </div>
      </div>
      <div className="d3-rail mono" aria-hidden="true">
        <u />
        {all.map((c, k) => <em key={c} className={`d3-rail__${k}`}>{k + 1}</em>)}
      </div>
      <p className="d3-cap mono" aria-hidden="true">
        {all.map((c, k) => <span key={c} style={{ ['--k' as string]: k }}>{c}</span>)}
      </p>
    </div>
  )
}

/** "Warm audience": four looping 3D scenes, one per smart pop-up trigger. */
export function DayOne() {
  const [grid, inView] = useInView<HTMLDivElement>()
  return (
    <LiveBand id="day-one" tone="night" kicker={dayOne.kicker} title={dayOne.title} intro={dayOne.text} className="d1">
      <div ref={grid} className={`d1-grid ${inView ? 'is-in' : ''}`}>
        {dayOne.stats.map(([n, t, caps], i) => (
          <article key={n} className="d1-tile" style={{ ['--i' as string]: i }}>
            <Scene i={i} caps={caps} />
            <p className="d1-k mono">0{i + 1}</p>
            <h3 className="d1-h">{n}</h3>
            <p className="d1-t">{t}</p>
          </article>
        ))}
      </div>
    </LiveBand>
  )
}

/** "How shoppers use it": a phone plays the three steps; the step list beside it drives it. */
/** one line icon per point: garment, body shape, shopping bag */
const POINT_ICONS = [
  'M8 4 4 7l2 4 2-1v10h8V10l2 1 2-4-4-3c-1 3-7 3-8 0Z',
  'M12 3a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5ZM7 21c0-4 2-5 2-7s-2-2-2-4c2-1.5 8-1.5 10 0 0 2-2 2-2 4s2 3 2 7',
  'M5 8h14l-1 13H6L5 8Zm4 2V7a3 3 0 0 1 6 0v3',
]

/** "What makes it different": cards that take turns in the spotlight. Pointing at one holds it. */
function PointCards({ inView }: { inView: boolean }) {
  const points = shopperSteps.points
  const [on, setOn] = useState(0)
  const [held, setHeld] = useState(false)
  useEffect(() => {
    if (!inView || held || prefersReducedMotion()) return
    const t = window.setTimeout(() => setOn((c) => (c + 1) % points.length), 3200)
    return () => window.clearTimeout(t)
  }, [on, inView, held, points.length])
  return (
    <ul className="ss-cards" onMouseLeave={() => setHeld(false)}>
      {points.map(([n, t, d], i) => (
        <li key={n} className={on === i ? 'is-on' : ''} onMouseEnter={() => { setOn(i); setHeld(true) }}>
          <span className="ss-card__icon" aria-hidden="true">
            <svg viewBox="0 0 24 24"><path d={POINT_ICONS[i]} pathLength={1} /></svg>
          </span>
          <b>{t}</b>
          <span className="ss-card__text">{d}</span>
        </li>
      ))}
    </ul>
  )
}

export function ShopperSteps() {
  const steps = shopperSteps.steps
  const [box, inView] = useInView<HTMLDivElement>()
  return (
    <LiveBand id="shoppers" tone="white" className="ss">
      <div ref={box} className={`ss-grid ${inView ? 'is-in' : ''}`}>
        <div className="ss-copy">
          <p className="lv-kicker mono reveal">{shopperSteps.kicker}</p>
          <Title id="shoppers-h" pre={shopperSteps.title.pre} em={shopperSteps.title.em} left />
          <p className="ss-lede reveal">{shopperSteps.text}</p>
          <h3 className="lv-kicker mono ss-label">{shopperSteps.stepsLabel}</h3>
          <ol className="ss-steps">
            {steps.map((s) => (<li key={s.n}><span className="ss-n mono">{s.n}</span><span className="ss-t">{s.t}</span></li>))}
          </ol>
          <h3 className="lv-kicker mono ss-label">{shopperSteps.pointsLabel}</h3>
          <PointCards inView={inView} />
        </div>
        <figure className="ss-stage">
          <picture>
            <source media="(prefers-reduced-motion: reduce)" srcSet="/assets/img/solutions/shopper-flow.png" />
            <img src="/assets/img/solutions/shopper-flow.gif" alt={shopperSteps.alt} width={420} height={862} loading="lazy" />
          </picture>
        </figure>
      </div>
    </LiveBand>
  )
}

/** "Guides & resources". The live articles have no pages yet, so these are cards, not links. */
export function Guides() {
  return (
    <LiveBand id="guides" tone="white" title={guides.title}>
      <div className="lv-guides">
        {guides.items.map(([k, t, d, m]) => (
          <article key={t} className="reveal"><p className="mono lv-tag">{k}</p><h3>{t}</h3><p>{d}</p><p className="mono lv-note">{m}</p></article>
        ))}
      </div>
    </LiveBand>
  )
}

/** "Choose Your Plan" on Home, plus the FAQ ("Questions, answered"). */
export function PlanTeaser() {
  return (
    <>
      <LiveBand id="plans-teaser" tone="night" kicker={planTeaser.kicker} title={planTeaser.title} intro={planTeaser.text}>
        <div className="lv-plans">
          {plans.map((p) => (
            <article key={p.id} className={`reveal ${p.id === 'pro' ? 'is-hot' : ''}`}>
              {p.badge && <p className="mono lv-tag">{p.badge}</p>}
              <h3>{p.title ?? p.name}</h3>
              <p className="lv-plans__tag">{p.tagline}</p>
              <p className="lv-plans__price"><b>{p.monthly ? `$${p.monthly}` : 'Free'}</b>{p.monthly > 0 && <small> / month</small>}</p>
              <p className="mono">{p.credits} Credits /month</p>
              <p className="lv-plans__best">{p.best}</p>
            </article>
          ))}
          <article className="reveal">
            <p className="mono lv-tag">{enterprise.kicker}</p>
            <h3>{enterprise.name}</h3>
            <p className="lv-plans__tag">{enterprise.tagline}</p>
            <p className="lv-plans__price"><b>{enterprise.credits[0]}</b></p>
            <p className="mono">{enterprise.credits[1]}</p>
            <p className="lv-plans__best">{enterprise.best}</p>
          </article>
        </div>
        <div className="lv-center reveal"><Pill light to="/pricing">{planTeaser.more}</Pill></div>
      </LiveBand>
      <LiveBand id="faq-home" tone="light" title={planTeaser.faq} className="pt-faq">
        <FaqList items={faq.slice(0, 6)} />
      </LiveBand>
    </>
  )
}

/* ================= Pricing ================= */

const MIXES: GarmentMix[] = ['western', 'saree', 'ethnic']
const roiPlans: RoiPlan[] = plans.map(({ id, name, monthly, credits, topUp, walletCap }) => ({ id, name, monthly, credits, topUp, walletCap }))
const money = (n: number, d = 2) => '$' + n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d })

/** "Credits wallet": what a credit buys, plus the top-up carousel: one slide for each plan, moving on by itself. */
export function CreditsWallet() {
  const [at, setAt] = useState(0)
  const [held, setHeld] = useState(false) // the pointer or the keyboard is on it
  useEffect(() => {
    if (held || prefersReducedMotion()) return
    const t = window.setTimeout(() => setAt((n) => (n + 1) % plans.length), 3500)
    return () => window.clearTimeout(t)
  }, [at, held])
  return (
    <LiveBand id="credits" tone="light" kicker={CW.kicker} title={CW.title} intro={CW.text}>
      <p className="mono lv-sub reveal">{CW.buys}</p>
      <div className="pt-credits__grid">
        {MIXES.map((m) => (
          <div key={m} className="pt-credits__card reveal">
            <p className="pt-credits__n">{creditsPerTryOn[m]}</p>
            <p className="mono pt-muted">{CW.perImage}</p>
            <h3>{CW.mixNames[m]}</h3>
          </div>
        ))}
      </div>
      <div className="lv-topup reveal" onMouseEnter={() => setHeld(true)} onMouseLeave={() => setHeld(false)} onFocus={() => setHeld(true)} onBlur={() => setHeld(false)}>
        <div className="lv-topup__head">
          <div>
            <p className="mono lv-tag">{CW.topUp.kicker}</p>
            <h3>{CW.topUp.title}</h3>
            <p>{CW.topUp.text(money(plans[at].topUp, 3).replace(/0$/, ''), plans[at].name)}</p>
          </div>
          <div className="lv-topup__plans" role="group" aria-label={CW.topUp.planLabel}>
            {plans.map((x, i) => (
              <button key={x.id} type="button" aria-pressed={at === i} onClick={() => setAt(i)}>
                <b>{x.name}</b><span>{money(x.topUp, 3).replace(/0$/, '')} / credit</span>
              </button>
            ))}
          </div>
        </div>
        <ul className="lv-packcards">
          {CW.topUp.packs.filter((k) => plans[at].walletCap === null || k <= plans[at].walletCap!).map((k) => (
            <li key={k}>
              <p className="lv-packcards__n"><b>{k.toLocaleString('en-US')}</b> credits</p>
              <p className="lv-packcards__price" key={plans[at].id}>{money(k * plans[at].topUp)}</p>
              <dl>
                {MIXES.map((m) => (<div key={m}><dt>{CW.mixNames[m]}</dt><dd>{Math.floor(k / creditsPerTryOn[m]).toLocaleString('en-US')} looks</dd></div>))}
              </dl>
            </li>
          ))}
        </ul>
        <div className="lv-topup__foot">
          <p className="mono lv-note">{CW.topUp.wallet}<br />{CW.topUp.note}</p>
          <Pill href={SHOPIFY_URL}>{CW.topUp.getAny}</Pill>
        </div>
      </div>
    </LiveBand>
  )
}

/** "How credits work": heading and steps on the left, calculator on the right (number box, no slider). */
export function CreditsHow() {
  const { show } = useAccess()
  const [tryOns, setTryOns] = useState(40)
  const [mix, setMix] = useState<GarmentMix>('western')
  const est = useMemo(() => {
    const need = tryOns * creditsPerTryOn[mix]
    try { return { need, ...pickPlan(need, roiPlans) } } catch { return null }
  }, [tryOns, mix])
  return (
    <LiveBand id="credits-how" tone="white">
      <div className="cx-grid">
      <div className="cx-copy">
      <p className="lv-kicker mono">{CH.kicker}</p>
      <h2 id="credits-how-h" className="pt-title pt-title--left">{CH.title.pre} <em>{CH.title.em}</em></h2>
      <p className="cx-lede">{CH.text}</p>
      <ol className="cx-steps">
        {CH.steps.map((s, n) => (
          <li key={s.k}><span>{n + 1}</span><div><h3>{s.t}</h3><p>{s.d}</p></div></li>
        ))}
      </ol>
      <p className="cx-note">{CE.text}</p>
      </div>

      <div className="cx-calc" id="credits-estimate">
        <h3>{CE.title}</h3>
        <div className="cx-row">
          <label htmlFor="cx-tryons">{CE.ask}</label>
          <div className="cx-box">
            <button type="button" aria-label="Fewer try-ons" onClick={() => setTryOns((n) => Math.max(0, n - 10))}>−</button>
            <input id="cx-tryons" type="text" inputMode="numeric" value={tryOns}
              onChange={(e) => { const v = parseInt(e.target.value.replace(/\D/g, ''), 10); setTryOns(Number.isFinite(v) ? Math.min(v, 100000) : 0) }} />
            <button type="button" aria-label="More try-ons" onClick={() => setTryOns((n) => Math.min(100000, n + 10))}>+</button>
          </div>
        </div>
        <fieldset className="cx-mix">
          <legend className="sr-only">{CE.mostly}</legend>
          {(['western', 'ethnic', 'saree'] as GarmentMix[]).map((m) => (
            <label key={m} className={mix === m ? 'is-on' : ''}>
              <input type="radio" name="est-mix" checked={mix === m} onChange={() => setMix(m)} />
              <b>{CW.mixNames[m]}</b><small>{creditsPerTryOn[m]} credits</small>
            </label>
          ))}
        </fieldset>
        <div className="cx-out" aria-live="polite">
          <p>{CE.cost}</p>
          <b>{est ? money(est.cost) : '—'}</b>
        </div>
        <dl className="cx-facts">
          <div><dt>{CE.plan}</dt><dd>{est ? est.plan.name : enterprise.name}</dd></div>
          <div><dt>{CE.included}</dt><dd>{est ? est.plan.credits : '—'}</dd></div>
          <div><dt>{CE.extra}</dt><dd>{est ? est.overage.toLocaleString('en-US') : '—'}</dd></div>
        </dl>
        <Pill onClick={() => show()}>{CE.demo}</Pill>
      </div>
      </div>
    </LiveBand>
  )
}

/** "Why credits pay off". */
export function CreditsWhy() {
  return (
    <LiveBand id="credits-why" tone="night" kicker={CY.kicker} title={CY.title}>
      <div className="lv-why4">
        {CY.items.map(([t, d], i) => (<article key={t} className="reveal"><span className="mono">0{i + 1}</span><h3>{t}</h3><p>{d}</p></article>))}
      </div>
    </LiveBand>
  )
}

/* ================= Solutions ================= */

/** "Experience Center · in store". */
export function ExperienceCenter() {
  const { show } = useAccess()
  return (
    <LiveBand id="experience-center" tone="dark" className="lv-ec">
      <div className="lv-split">
        <figure className="lv-split__media reveal"><img src={EC.img} alt={EC.alt} width={848} height={1264} loading="lazy" /><figcaption className="mono">{EC.note}</figcaption></figure>
        <div>
          <p className="lv-kicker mono reveal">{EC.kicker}</p>
          <Title id="experience-center-h" pre={EC.title.pre} em={EC.title.em} left />
          <p className="reveal">{EC.text}</p>
          <ul className="pt-sol__list">{EC.points.map(([t, d]) => <li key={t} className="reveal"><b>{t}</b>{d}</li>)}</ul>
          <div className="pt-sol__cta reveal"><Pill light onClick={() => show('size-recommendation')}>{EC.cta}</Pill></div>
        </div>
      </div>
    </LiveBand>
  )
}

/** "Size chart · fit guidance: See it on you. Know your size." */
export function KnowSize() {
  const { show } = useAccess()
  return (
    <LiveBand id="size-chart" tone="white" className="lv-size">
      <div className="lv-split lv-split--flip">
        <div>
          <p className="lv-kicker mono reveal">{KS.kicker}</p>
          <Title id="size-chart-h" pre={KS.title.pre} em={KS.title.em} left />
          <p className="reveal">{KS.text}</p>
          <div className="lv-points lv-points--stack">
            {KS.points.map(([t, d]) => (<article key={t} className="reveal"><h3>{t}</h3><p>{d}</p></article>))}
          </div>
          <div className="pt-sol__cta reveal"><Pill onClick={() => show('size-recommendation')}>{KS.cta}</Pill></div>
        </div>
        <figure className="lv-sizeflow reveal">
          <picture>
            <source media="(prefers-reduced-motion: reduce)" srcSet="/assets/img/solutions/size-chart-flow.png" />
            <img src="/assets/img/solutions/size-chart-flow.gif" alt={KS.alt} width={720} height={864} loading="lazy" />
          </picture>
          <figcaption>{KS.note}</figcaption>
        </figure>
      </div>
    </LiveBand>
  )
}
