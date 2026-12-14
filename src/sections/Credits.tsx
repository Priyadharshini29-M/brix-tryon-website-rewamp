/**
 * Pricing page credit sections, redesigned: a credit "rate card" with a top-up wallet card,
 * an animated credit meter beside the three steps, a receipt-style estimator, and a credit coin
 * with the four things it does for shoppers. All words come from src/data/pricing.ts.
 */
import { useEffect, useMemo, useRef, useState } from 'react'
import { Pill } from './Flow'
import { LiveBand } from './LiveBlocks'
import { prefersReducedMotion } from '../lib/scene'
import { useAccess } from '../lib/useAccess'
import { pickPlan, type RoiPlan } from '../lib/roi'
import { plans, enterprise, creditsPerTryOn, SHOPIFY_URL, type GarmentMix } from '../data/content'
import { creditsWallet as CW, creditsHow as CH, creditsEstimate as CE, creditsWhy as CY } from '../data/pricing'

const MIXES: GarmentMix[] = ['western', 'ethnic', 'saree']
const roiPlans: RoiPlan[] = plans.map(({ id, name, monthly, credits, topUp, walletCap }) => ({ id, name, monthly, credits, topUp, walletCap }))
const money = (n: number, d = 2) => '$' + n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d })
const rate = (n: number) => money(n, 3).replace(/0$/, '')

/** True once the element has scrolled into view (and stays true). */
function useInView<T extends HTMLElement>(threshold = 0.3) {
  const ref = useRef<T>(null)
  const [inView, setInView] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (prefersReducedMotion()) { setInView(true); return }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setInView(true); io.disconnect() } }, { threshold })
    io.observe(el)
    return () => io.disconnect()
  }, [threshold])
  return [ref, inView] as const
}

/** Eases a number towards `target` whenever it changes. */
function useTween(target: number, run = true, dur = 700) {
  const [v, setV] = useState(prefersReducedMotion() ? target : 0)
  const from = useRef(v)
  useEffect(() => {
    if (!run) return
    if (prefersReducedMotion()) { setV(target); from.current = target; return }
    let raf = 0
    const a = from.current, t0 = performance.now()
    const tick = (t: number) => {
      const k = Math.min(1, (t - t0) / dur), x = a + (target - a) * (1 - Math.pow(1 - k, 3))
      setV(x); from.current = x
      if (k < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [target, run, dur])
  return v
}

/** Cycles 0..n-1 every `ms` while `run`, pausing while `paused`. */
function useCycle(n: number, run: boolean, paused: boolean, ms = 2800) {
  const [i, setI] = useState(0)
  useEffect(() => {
    if (!run || paused || prefersReducedMotion()) return
    const t = setInterval(() => setI((k) => (k + 1) % n), ms)
    return () => clearInterval(t)
  }, [n, run, paused, ms])
  return [i, setI] as const
}

/* ---------------- Credits wallet: rate card + top-up card ---------------- */

export function CreditsWallet() {
  const [planId, setPlanId] = useState<'free' | 'growth' | 'pro'>('growth')
  const [pack, setPack] = useState(100)
  const [ref, inView] = useInView<HTMLDivElement>()
  const p = plans.find((x) => x.id === planId)!
  const packs = CW.topUp.packs.filter((n) => p.walletCap === null || n <= p.walletCap)
  const n = packs.includes(pack) ? pack : packs[packs.length - 1]
  const total = useTween(n * p.topUp, inView)
  return (
    <LiveBand id="credits" tone="light" kicker={CW.kicker} title={CW.title} intro={CW.text}>
      <div ref={ref} className={`cr-wallet ${inView ? 'is-in' : ''}`}>
        <div className="cr-rates">
          <p className="mono cr-label">{CW.buys}</p>
          {MIXES.map((m, i) => {
            const c = creditsPerTryOn[m]
            return (
              <div key={m} className="cr-rate" style={{ ['--i' as string]: i }}>
                <div className="cr-rate__coins" aria-hidden="true">
                  {Array.from({ length: 5 }, (_, k) => <i key={k} className={k < c ? 'on' : ''} style={{ ['--k' as string]: k }} />)}
                </div>
                <div className="cr-rate__txt"><h3>{CW.mixNames[m]}</h3><p className="mono">{CW.perImage(c)}</p></div>
                <b className="cr-rate__n">{c}</b>
              </div>
            )
          })}
        </div>

        <div className="cr-card">
          <span className="cr-card__shine" aria-hidden="true" />
          <div className="cr-card__head">
            <p className="mono">{CW.topUp.kicker}</p>
            <span className="cr-card__chip" aria-hidden="true" />
          </div>
          <h3>{CW.topUp.title}</h3>
          <p className="cr-card__text">{CW.topUp.text(rate(p.topUp), p.name)}</p>
          <div className="cr-tabs" role="radiogroup" aria-label={CW.topUp.planLabel}>
            {plans.map((x) => (
              <label key={x.id} className={planId === x.id ? 'is-on' : ''}>
                <input type="radio" name="topup-plan" checked={planId === x.id} onChange={() => setPlanId(x.id)} />
                {x.name} <small>{rate(x.topUp)}</small>
              </label>
            ))}
          </div>
          <div className="cr-packs" role="radiogroup" aria-label={CW.topUp.packLabel}>
            {CW.topUp.packs.map((k) => (
              <button key={k} type="button" role="radio" aria-checked={n === k} className={n === k ? 'is-on' : ''} disabled={!packs.includes(k)} onClick={() => setPack(k)}>{k.toLocaleString('en-US')}</button>
            ))}
          </div>
          <div className="cr-card__foot">
            <p className="cr-total"><span className="mono">{CW.topUp.total}</span><b aria-live="polite">{money(total)}</b></p>
            <Pill light href={SHOPIFY_URL}>{CW.topUp.get(n.toLocaleString('en-US'))}</Pill>
          </div>
          <p className="mono cr-note">{CW.topUp.wallet}</p>
          <p className="mono cr-note">{CW.topUp.note}</p>
        </div>
      </div>
    </LiveBand>
  )
}

/* ---------------- How credits work: steps + live meter, then the estimator ---------------- */

export function CreditsHow() {
  const { show } = useAccess()
  const [ref, inView] = useInView<HTMLDivElement>()
  const [hover, setHover] = useState(false)
  const [step, setStep] = useCycle(CH.steps.length, inView, hover)
  const w = CH.wallet
  const left = useTween(inView ? w.left : w.of, inView, 1800)
  const R = 62, C = 2 * Math.PI * R

  const [tryOns, setTryOns] = useState(40)
  const [mix, setMix] = useState<GarmentMix>('western')
  const est = useMemo(() => {
    const need = tryOns * creditsPerTryOn[mix]
    try { return { need, ...pickPlan(need, roiPlans) } } catch { return null }
  }, [tryOns, mix])
  const cost = useTween(est ? est.cost : 0, inView)

  return (
    <LiveBand id="credits-how" tone="white" kicker={CH.kicker} title={CH.title} intro={CH.text}>
      <div ref={ref} className={`cr-how ${inView ? 'is-in' : ''}`}>
        <ol className="cr-steps" onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}>
          {CH.steps.map((s, i) => (
            <li key={s.k} className={i === step ? 'is-on' : i < step ? 'is-done' : ''}>
              <button type="button" onClick={() => setStep(i)} aria-expanded={i === step}>
                <span className="cr-steps__n">{i + 1}</span>
                <span className="cr-steps__t">{s.t}</span>
                {s.tag && <span className="mono cr-steps__tag">{s.tag}</span>}
              </button>
              <p>{s.d}</p>
              <i className="cr-steps__bar" aria-hidden="true" />
            </li>
          ))}
        </ol>

        <aside className="cr-meter" aria-label={w.title}>
          <p className="mono">{w.title} · {w.plan}</p>
          <div className="cr-meter__ring">
            <svg viewBox="0 0 150 150" aria-hidden="true">
              <circle cx="75" cy="75" r={R} className="cr-meter__track" />
              <circle cx="75" cy="75" r={R} className="cr-meter__fill" strokeDasharray={C} strokeDashoffset={C * (1 - left / w.of)} />
            </svg>
            <p><b>{Math.round(left)}</b><span>/ {w.of}</span></p>
          </div>
          <p className="cr-meter__label">{w.leftLabel}</p>
          <ul className="mono">
            <li>{w.made}</li>
            <li>{w.extra}</li>
          </ul>
          <p className="mono cr-note">{w.note}</p>
        </aside>
      </div>

      <div className="cr-est reveal" id="credits-estimate">
        <div className="cr-est__in">
          <h3 className="h3">{CE.title}</h3>
          <label className="cr-est__ask">
            <span>{CE.ask}</span>
            <span className="cr-num">
              <button type="button" aria-label="Fewer try-ons" onClick={() => setTryOns((x) => Math.max(0, x - 10))}>−</button>
              <input type="text" inputMode="numeric" value={tryOns.toLocaleString('en-US')} aria-label={CE.unit}
                onChange={(e) => { const v = parseInt(e.target.value.replace(/\D/g, ''), 10); setTryOns(Number.isFinite(v) ? Math.min(v, 100000) : 0) }} />
              <button type="button" aria-label="More try-ons" onClick={() => setTryOns((x) => Math.min(100000, x + 10))}>+</button>
            </span>
            <span className="mono cr-est__unit">{CE.unit}</span>
          </label>
          <fieldset className="cr-mix">
            <legend className="mono">{CE.mostly}</legend>
            {MIXES.map((m) => (
              <label key={m} className={mix === m ? 'is-on' : ''}>
                <input type="radio" name="est-mix" checked={mix === m} onChange={() => setMix(m)} />
                <span className="cr-mix__coins" aria-hidden="true">{Array.from({ length: creditsPerTryOn[m] }, (_, k) => <i key={k} />)}</span>
                <span>{CE.options[m]}</span>
              </label>
            ))}
          </fieldset>
          <p className="cr-note cr-est__text">{CE.text}</p>
        </div>

        <div className="cr-receipt" aria-live="polite">
          <p className="mono">{CE.cost}</p>
          <p className="cr-receipt__cost">{est ? money(cost) : '—'}</p>
          <dl>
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

/* ---------------- Why credits pay off: one coin, four outcomes ---------------- */

export function CreditsWhy() {
  const [ref, inView] = useInView<HTMLDivElement>()
  const [hover, setHover] = useState(false)
  const [on, setOn] = useCycle(CY.items.length, inView, hover, 2600)
  const card = (i: number) => {
    const [t, d] = CY.items[i]
    return (
      <button key={t} type="button" className={`cr-out ${i === on ? 'is-on' : ''}`} style={{ ['--i' as string]: i }}
        onMouseEnter={() => setOn(i)} onFocus={() => setOn(i)}>
        <span className="mono">0{i + 1}</span>
        <h3>{t}</h3>
        <p>{d}</p>
      </button>
    )
  }
  return (
    <LiveBand id="credits-why" tone="night" kicker={CY.kicker} title={CY.title}>
      <div ref={ref} className={`cr-why ${inView ? 'is-in' : ''}`} style={{ ['--on' as string]: on }}
        onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}>
        <div className="cr-why__col">{card(0)}{card(1)}</div>
        <div className="cr-coin" aria-hidden="true">
          <span className="cr-coin__orbit"><i /></span>
          <span className="cr-coin__face"><b>{CY.coin}</b></span>
        </div>
        <div className="cr-why__col">{card(2)}{card(3)}</div>
      </div>
    </LiveBand>
  )
}
