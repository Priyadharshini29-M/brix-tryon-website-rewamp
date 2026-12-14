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
import { looks, lookBySlug, plans, enterprise, faq, creditsPerTryOn, SHOPIFY_URL, type GarmentMix } from '../data/content'
import { why, howItWorks, dayOne, shopperSteps, everyGarment, guides, planTeaser } from '../data/home'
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

/** Counts from 0 to `to` once `run` turns true. */
function CountUp({ to, run }: { to: number; run: boolean }) {
  const [n, setN] = useState(run && prefersReducedMotion() ? to : 0)
  useEffect(() => {
    if (!run) return
    if (prefersReducedMotion()) { setN(to); return }
    let raf = 0
    const t0 = performance.now(), dur = 1400
    const tick = (t: number) => {
      const k = Math.min(1, (t - t0) / dur)
      setN(Math.round(to * (1 - Math.pow(1 - k, 3))))
      if (k < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [run, to])
  return <>{n}</>
}

/** One small animated picture per day-one fact: a scanned photo, a credit ring, a 5-minute dial, four plans. */
function DayOneArt({ i }: { i: number }) {
  if (i === 0) return (
    <svg viewBox="0 0 120 120" className="d1-art d1-art--photo" aria-hidden="true">
      <rect x="34" y="18" width="52" height="84" rx="8" className="d1-line" />
      <circle cx="60" cy="44" r="9" className="d1-line" />
      <path d="M44 92c2-18 8-28 16-28s14 10 16 28" className="d1-line" />
      <rect x="34" y="18" width="52" height="3" className="d1-scan" />
    </svg>
  )
  if (i === 1) return (
    <svg viewBox="0 0 120 120" className="d1-art d1-art--credits" aria-hidden="true">
      {Array.from({ length: 10 }, (_, k) => {
        const a = (k / 10) * Math.PI * 2 - Math.PI / 2
        return <circle key={k} cx={60 + Math.cos(a) * 38} cy={60 + Math.sin(a) * 38} r="7" className="d1-coin" style={{ ['--k' as string]: k }} />
      })}
    </svg>
  )
  if (i === 2) return (
    <svg viewBox="0 0 120 120" className="d1-art d1-art--dial" aria-hidden="true">
      <circle cx="60" cy="60" r="40" className="d1-track" />
      <circle cx="60" cy="60" r="40" className="d1-sweep" pathLength={100} />
      <line x1="60" y1="60" x2="60" y2="30" className="d1-hand" />
      <circle cx="60" cy="60" r="3.5" className="d1-dot" />
    </svg>
  )
  return (
    <svg viewBox="0 0 120 120" className="d1-art d1-art--plans" aria-hidden="true">
      {[34, 52, 70, 88].map((h, k) => <rect key={k} x={22 + k * 21} y={100 - h} width="14" height={h} rx="4" className="d1-bar" style={{ ['--k' as string]: k }} />)}
      <line x1="16" y1="100" x2="104" y2="100" className="d1-line" />
    </svg>
  )
}

/** "Brix-Tryon in numbers: What you get on day one": four animated tiles, numbers count up on arrival. */
export function DayOne() {
  const [grid, inView] = useInView<HTMLDivElement>()
  return (
    <LiveBand id="day-one" tone="night" kicker={dayOne.kicker} title={dayOne.title} intro={dayOne.text} className="d1">
      <div ref={grid} className={`d1-grid ${inView ? 'is-in' : ''}`}>
        {dayOne.stats.map(([n, t], i) => (
          <article key={t} className="d1-tile" style={{ ['--i' as string]: i }}>
            <DayOneArt i={i} />
            <p className="d1-n"><CountUp to={Number(n)} run={inView} /></p>
            <p className="d1-t">{t}</p>
          </article>
        ))}
      </div>
    </LiveBand>
  )
}

/** "How shoppers use it": a phone plays the three steps; the step list beside it drives it. */
export function ShopperSteps() {
  const steps = shopperSteps.steps
  const [cur, setCur] = useState(0)
  const [paused, setPaused] = useState(false)
  const [box, inView] = useInView<HTMLDivElement>()
  useEffect(() => {
    if (!inView || paused || prefersReducedMotion()) return
    const t = window.setTimeout(() => setCur((c) => (c + 1) % steps.length), 3600)
    return () => window.clearTimeout(t)
  }, [cur, inView, paused, steps.length])
  return (
    <LiveBand id="shoppers" tone="white" className="ss">
      <div ref={box} className={`ss-grid ${inView ? 'is-in' : ''}`} onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
        <div className="ss-copy">
          <p className="lv-kicker mono reveal">{shopperSteps.kicker}</p>
          <Title id="shoppers-h" pre={shopperSteps.title.pre} em={shopperSteps.title.em} left />
          <p className="ss-lede reveal">{shopperSteps.text}</p>
          <ol className="ss-steps" role="tablist" aria-label={shopperSteps.kicker}>
            {steps.map((s, i) => (
              <li key={s.n}>
                <button type="button" role="tab" aria-selected={cur === i} className={cur === i ? 'is-on' : ''} onClick={() => setCur(i)}>
                  <span className="ss-n mono">{s.n}</span>
                  <span className="ss-t">{s.t}</span>
                  <i className="ss-bar" aria-hidden="true"><b key={`${cur}-${paused}`} /></i>
                </button>
              </li>
            ))}
          </ol>
          <ul className="ss-points">
            {shopperSteps.points.map(([n, t, d]) => (<li key={n}><b>{t}</b><span>{d}</span></li>))}
          </ul>
        </div>
        <div className="ss-stage" aria-live="polite">
          <div className="ss-phone">
            <span className="ss-phone__cam" aria-hidden="true" />
            {steps.map((s, i) => (
              <img key={s.n} src={s.img} alt={i === cur ? s.alt : ''} aria-hidden={i !== cur} width={848} height={1264} loading="lazy" className={i === cur ? 'is-on' : ''} />
            ))}
            <span className="ss-phone__chip mono">{steps[cur].n} · {steps[cur].t}</span>
          </div>
          <div className="ss-glow" aria-hidden="true" />
        </div>
      </div>
    </LiveBand>
  )
}

/** "Every garment": every look, in a slow strip. */
export function EveryGarment() {
  return (
    <LiveBand id="every-garment" tone="light" kicker={everyGarment.kicker} title={everyGarment.title} intro={everyGarment.text} className="lv-garments">
      <div className="lv-strip" aria-label={everyGarment.kicker}>
        <div className="lv-strip__track">
          {[...looks, ...looks].map((l, i) => (
            <figure key={i} aria-hidden={i >= looks.length}>
              <img src={l.tryon} alt={i < looks.length ? everyGarment.alt(l.title) : ''} width={424} height={632} loading="lazy" />
              <figcaption><b>{l.title}</b><span className="mono">{everyGarment.size(l.size)}</span></figcaption>
            </figure>
          ))}
        </div>
      </div>
      <div className="lv-center reveal"><Link className="link-arrow" to="/solutions#gallery">{everyGarment.more} →</Link><p className="mono lv-note">{everyGarment.note}</p></div>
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

/** "Credits wallet": what a credit buys, plus the top-up calculator (plan × pack = total). */
export function CreditsWallet() {
  const [planId, setPlanId] = useState<'free' | 'growth' | 'pro'>('growth')
  const [pack, setPack] = useState(100)
  const p = plans.find((x) => x.id === planId)!
  const packs = CW.topUp.packs.filter((n) => p.walletCap === null || n <= p.walletCap)
  const n = packs.includes(pack) ? pack : packs[packs.length - 1]
  return (
    <LiveBand id="credits" tone="light" kicker={CW.kicker} title={CW.title} intro={CW.text}>
      <p className="mono lv-sub reveal">{CW.buys}</p>
      <div className="pt-credits__grid">
        {MIXES.map((m) => (
          <div key={m} className="pt-credits__card reveal">
            <p className="pt-credits__n">{creditsPerTryOn[m]}</p>
            <p className="mono pt-muted">{CW.perImage(creditsPerTryOn[m])}</p>
            <h3>{CW.mixNames[m]}</h3>
          </div>
        ))}
      </div>
      <div className="lv-topup reveal">
        <div>
          <p className="mono lv-tag">{CW.topUp.kicker}</p>
          <h3>{CW.topUp.title}</h3>
          <p>{CW.topUp.text(money(p.topUp, 3).replace(/0$/, ''), p.name)}</p>
          <p className="mono lv-note">{CW.topUp.wallet}</p>
        </div>
        <div className="lv-topup__calc">
          <div className="seg" role="radiogroup" aria-label={CW.topUp.planLabel}>
            {plans.map((x) => (
              <label key={x.id} className={`seg__opt ${planId === x.id ? 'is-on' : ''}`}>
                <input type="radio" name="topup-plan" checked={planId === x.id} onChange={() => setPlanId(x.id)} />{x.name} · {money(x.topUp, 3).replace(/0$/, '')}
              </label>
            ))}
          </div>
          <div className="lv-packs" role="radiogroup" aria-label={CW.topUp.packLabel}>
            {CW.topUp.packs.map((k) => (
              <button key={k} type="button" role="radio" aria-checked={n === k} className={n === k ? 'is-on' : ''} disabled={!packs.includes(k)} onClick={() => setPack(k)}>{k.toLocaleString('en-US')}</button>
            ))}
          </div>
          <p className="lv-topup__total"><span className="mono">{CW.topUp.total}</span><b>{money(n * p.topUp)}</b></p>
          <Pill href={SHOPIFY_URL}>{CW.topUp.get(n.toLocaleString('en-US'))}</Pill>
          <p className="mono lv-note">{CW.topUp.note}</p>
        </div>
      </div>
    </LiveBand>
  )
}

/** "How credits work" with the illustrative wallet card, then "Estimate your credits" (a number box, no slider). */
export function CreditsHow() {
  const { show } = useAccess()
  const [tryOns, setTryOns] = useState(40)
  const [mix, setMix] = useState<GarmentMix>('western')
  const est = useMemo(() => {
    const need = tryOns * creditsPerTryOn[mix]
    try { return { need, ...pickPlan(need, roiPlans) } } catch { return null }
  }, [tryOns, mix])
  const w = CH.wallet
  return (
    <LiveBand id="credits-how" tone="white" kicker={CH.kicker} title={CH.title} intro={CH.text}>
      <div className="lv-how2">
        <ol className="lv-how2__steps">
          {CH.steps.map((s) => (
            <li key={s.k} className="reveal"><p className="mono lv-tag">{s.k}{s.tag && <em> · {s.tag}</em>}</p><h3>{s.t}</h3><p>{s.d}</p></li>
          ))}
        </ol>
        <aside className="lv-wallet reveal" aria-label={w.title}>
          <p className="mono">{w.title} · {w.plan}</p>
          <p className="lv-wallet__n"><b>{w.left}</b> / {w.of}</p>
          <p>{w.leftLabel}</p>
          <i className="lv-wallet__bar"><span style={{ width: `${(w.left / w.of) * 100}%` }} /></i>
          <p className="mono">{w.made}</p>
          <p className="mono">{w.extra}</p>
          <p className="mono lv-note">{w.note}</p>
        </aside>
      </div>

      <div className="lv-est reveal" id="credits-estimate">
        <div>
          <h3 className="h3">{CE.title}</h3>
          <label className="lv-est__field">
            <span>{CE.ask}</span>
            <span className="lv-est__box">
              <button type="button" aria-label="Fewer try-ons" onClick={() => setTryOns((n) => Math.max(0, n - 10))}>−</button>
              <input type="text" inputMode="numeric" value={tryOns} aria-label={CE.unit}
                onChange={(e) => { const v = parseInt(e.target.value.replace(/\D/g, ''), 10); setTryOns(Number.isFinite(v) ? Math.min(v, 100000) : 0) }} />
              <button type="button" aria-label="More try-ons" onClick={() => setTryOns((n) => Math.min(100000, n + 10))}>+</button>
            </span>
            <span className="mono">{CE.unit}</span>
          </label>
          <fieldset className="lv-est__mix">
            <legend className="mono">{CE.mostly}</legend>
            <div className="seg">
              {(['western', 'ethnic', 'saree'] as GarmentMix[]).map((m) => (
                <label key={m} className={`seg__opt ${mix === m ? 'is-on' : ''}`}><input type="radio" name="est-mix" checked={mix === m} onChange={() => setMix(m)} />{CE.options[m]}</label>
              ))}
            </div>
          </fieldset>
          <p className="lv-note">{CE.text}</p>
        </div>
        <div className="lv-est__out" aria-live="polite">
          <p className="mono">{CE.cost}</p>
          <p className="lv-est__cost">{est ? money(est.cost) : '—'}</p>
          <dl>
            <div><dt>{CE.plan}</dt><dd>{est ? est.plan.name : enterprise.name}</dd></div>
            <div><dt>{CE.included}</dt><dd>{est ? est.plan.credits : '—'}</dd></div>
            <div><dt>{CE.extra}</dt><dd>{est ? est.overage.toLocaleString('en-US') : '—'}</dd></div>
          </dl>
          <Pill light onClick={() => show()}>{CE.demo}</Pill>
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
          <ul className="pt-sol__list">{EC.points.map((p) => <li key={p} className="reveal">{p}</li>)}</ul>
          <div className="pt-sol__cta reveal"><Pill light onClick={() => show('size-recommendation')}>{EC.cta}</Pill><button type="button" className="pt-link" onClick={() => show('size-recommendation')}>{EC.demo} →</button></div>
        </div>
      </div>
    </LiveBand>
  )
}

/** "Size chart · fit guidance: See it on you. Know your size." */
export function KnowSize() {
  const look = lookBySlug('skirt')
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
          <div className="pt-sol__cta reveal"><Pill to="/solutions#merchant-controls">{KS.cta}</Pill></div>
        </div>
        <aside className="lv-sizecard reveal">
          <p className="mono">{KS.card.title}</p>
          <img src={look.tryon} alt={`${look.title} try-on`} width={424} height={632} loading="lazy" />
          <p className="mono lv-tag">{KS.card.tryOn}</p>
          <p>{KS.card.from}</p>
          <div className="lv-sizecard__row">{KS.card.sizes.map((s) => <span key={s} className={s === KS.card.pick ? 'is-on' : ''}>{s}</span>)}</div>
          <p className="mono lv-note">{KS.card.note}</p>
        </aside>
      </div>
    </LiveBand>
  )
}
