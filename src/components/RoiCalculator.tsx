import { useEffect, useMemo, useRef, useState } from 'react'
import '../styles/roi.css'
import { gsap } from '../lib/gsap'
import { prefersReducedMotion } from '../lib/scene'
import { calculateRoi, type RoiPlan } from '../lib/roi'
import { plans, roiDefaults, roiExampleLabel, creditsPerTryOn, garmentMixLabel, SHOPIFY_URL, type GarmentMix } from '../data/content'
import { Button } from './Ui'
import { useAccess, postLead } from '../lib/useAccess'
import { cta, formText } from '../data/common'
import { roi as T } from '../data/pricing'

const roiPlans: RoiPlan[] = plans.map(({ id, name, monthly, credits, topUp, walletCap }) => ({ id, name, monthly, credits, topUp, walletCap }))

type Values = typeof roiDefaults
type Key = 'visits' | 'convRate' | 'tryOnShare' | 'sizeShare' | 'emailShare' | 'reminderRate' | 'lift' | 'returnReduction'
type Field = { k: Key; label: string; step: number; max: number; unit: 'n' | '%' | '$'; hint: (v: Values) => string }

const int = (n: number) => Math.round(n).toLocaleString('en-US')
const usd = (n: number, d = 0) => '$' + n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d })

const F = (k: Key, step: number, max: number, unit: Field['unit']): Field => ({ k, step, max, unit, ...T.fields[k] })
const FIELDS: Field[] = [
  F('visits', 1000, 5_000_000, 'n'), F('tryOnShare', 0.5, 100, '%'), F('convRate', 0.1, 100, '%'), F('lift', 1, 300, '%'),
  F('sizeShare', 5, 100, '%'), F('returnReduction', 1, 100, '%'), F('emailShare', 5, 100, '%'), F('reminderRate', 0.5, 100, '%'),
]

/** An example store for each range of monthly orders. The mid range is the default; all are labelled as examples. */
const PRESETS: { id: string; name: string; v: Partial<Values> }[] = [
  { id: 'small', name: T.presets.names.small, v: { visits: 8000, convRate: 3, aov: 45, returnRate: 20, tryOnShare: 9 } },
  { id: 'mid', name: T.presets.names.mid, v: {} },
  { id: 'large', name: T.presets.names.large, v: { visits: 120000, convRate: 3.8, aov: 75, returnRate: 28, tryOnShare: 8 } },
]
const presetValues = (id: string): Values => ({ ...roiDefaults, ...PRESETS.find((p) => p.id === id)!.v })

/** Tweens a number shown in a span whenever `value` changes. */
function Counter({ value, format }: { value: number; format: (n: number) => string }) {
  const el = useRef<HTMLSpanElement>(null)
  const cur = useRef({ v: value })
  useEffect(() => {
    if (!el.current) return
    if (!Number.isFinite(cur.current.v)) cur.current.v = 0
    if (prefersReducedMotion()) { cur.current.v = value; el.current.textContent = format(value); return }
    const t = gsap.to(cur.current, { v: value, duration: 0.6, ease: 'power3.out', onUpdate: () => { if (el.current) el.current.textContent = format(cur.current.v) } })
    return () => { t.kill() }
  }, [value, format])
  return <span ref={el}>{format(value)}</span>
}

/** One input: its name and number, typed in or nudged with − / +. */
function NumberBox({ f, value, onChange }: { f: Field; value: number; onChange: (n: number) => void }) {
  const [text, setText] = useState<string | null>(null) // null = not editing
  const id = `roi-${f.k}`
  const shown = text ?? (f.unit === 'n' ? int(value) : String(value))
  const clamp = (n: number) => Math.min(f.max, Math.max(0, Math.round(n * 100) / 100))
  const nudge = (dir: 1 | -1) => { setText(null); onChange(clamp(value + dir * f.step)) }
  return (
    <div className="rc-field">
      <label htmlFor={id}>{f.label}</label>
      <span className="rc-field__value">
        <input id={id} type="text" inputMode="decimal" autoComplete="off" value={shown} size={Math.max(2, shown.length)}
          onFocus={(e) => { setText(String(value)); requestAnimationFrame(() => e.target.select()) }}
          onChange={(e) => { setText(e.target.value); const n = parseFloat(e.target.value.replace(/[^0-9.]/g, '')); onChange(clamp(Number.isFinite(n) ? n : 0)) }}
          onBlur={() => setText(null)}
          onKeyDown={(e) => {
            if (e.key === 'ArrowUp') { e.preventDefault(); nudge(1) }
            if (e.key === 'ArrowDown') { e.preventDefault(); nudge(-1) }
            if (e.key === 'Enter') (e.target as HTMLInputElement).blur()
          }}
        />
        {f.unit === '%' && '%'}
      </span>
      <span className="rc-field__step">
        <button type="button" onClick={() => nudge(-1)} aria-label={T.decrease(f.label)}>−</button>
        <button type="button" onClick={() => nudge(1)} aria-label={T.increase(f.label)}>+</button>
      </span>
    </div>
  )
}

/** "Email me my ROI estimate": the site's own lead capture for visitors who aren't ready to install or talk (copy brief, decision 4). */
function EmailEstimate({ summary }: { summary: string }) {
  const [email, setEmail] = useState('')
  const [state, setState] = useState<'idle' | 'sending' | 'ok'>('idle')
  const [err, setErr] = useState('')
  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) { setErr(T.email.badEmail); return }
    setErr(''); setState('sending')
    const res = await postLead({ type: 'roi', email: email.trim(), message: summary })
    if (res.ok) setState('ok')
    else { setState('idle'); setErr(res.error || T.email.failed) }
  }
  if (state === 'ok') return <p className="roi-mail roi-mail--ok" role="status">{T.email.ok}</p>
  return (
    <form className="roi-mail" onSubmit={submit} noValidate>
      <label htmlFor="roi-mail-in"><b>{T.email.lead}</b> {T.email.label}</label>
      <div className="roi-mail__row">
        <input id="roi-mail-in" type="email" inputMode="email" autoComplete="email" placeholder={T.email.placeholder} value={email}
          onChange={(e) => setEmail(e.target.value)} aria-invalid={err ? true : undefined} aria-describedby={err ? 'roi-mail-err' : undefined} />
        <button type="submit" disabled={state === 'sending'}>{state === 'sending' ? formText.sending : cta.roiEmail}</button>
      </div>
      {err && <p id="roi-mail-err" className="form-error" role="alert">{err}</p>}
    </form>
  )
}

export default function RoiCalculator({ onPlan }: { onPlan?: (id: string) => void }) {
  const [saved, setV] = useState<Values>({ ...roiDefaults })
  // any value missing from the saved state (an open tab from before an input was added) takes the example one
  const v = useMemo<Values>(() => ({ ...roiDefaults, ...saved }), [saved])
  const [year, setYear] = useState(false)
  const { show } = useAccess()
  const r = useMemo(() => calculateRoi({ ...v, creditsPerTryOn: creditsPerTryOn[v.mix] }, roiPlans), [v])
  useEffect(() => { onPlan?.(r.plan.id) }, [r.plan.id, onPlan])

  const set = (k: Key, n: number) => setV((p) => ({ ...p, [k]: n }))
  const preset = PRESETS.find((p) => (Object.keys(roiDefaults) as (keyof Values)[]).every((k) => presetValues(p.id)[k] === v[k]))?.id
  // the highlighted range follows the orders these numbers add up to
  const orders = (v.visits * v.convRate) / 100
  const range = orders <= 500 ? 'small' : orders <= 2000 ? 'mid' : 'large'
  const m = year ? 12 : 1
  const per = year ? 'year' : 'month'
  const fmt = useMemo(() => ({ money: (n: number) => usd(n), x: (n: number) => n.toFixed(1) + '×', int, one: (n: number) => n.toFixed(1) }), [])
  const net = r.monthlyGain - r.monthlyCost

  // how the total adds up, in the order a shopper moves through it
  const flow: { label: string; n: number; f: (n: number) => string; sub: string }[] = [
    { label: T.out.chain.tryOns, n: r.tryOns * m, f: int, sub: T.out.chain.tryOnsSub(v.tryOnShare, int(v.visits * m)) },
    { label: T.out.chain.sizes, n: r.sizeRecommendations * m, f: int, sub: T.out.chain.sizesSub(v.sizeShare) },
    { label: T.out.chain.emails, n: r.emailsSent * m, f: int, sub: T.out.chain.emailsSub(v.emailShare) },
    { label: T.out.chain.orders, n: r.extraOrders * m, f: fmt.one, sub: T.out.flow.worth(usd(r.extraRevenue * m)) },
    { label: T.out.chain.returns, n: r.returnsAvoided * m, f: fmt.one, sub: T.out.flow.saved(usd(r.returnSavings * m)) },
  ]

  return (
    <div className="rc">
      <div className="rc-top">
        <div className="rc-presets" role="group" aria-label={T.presets.groupLabel}>
          <span>{T.presets.title}</span>
          {PRESETS.map((p) => (
            <button key={p.id} type="button" className={range === p.id ? 'is-on' : ''} aria-pressed={range === p.id} onClick={() => setV(presetValues(p.id))}>{p.name}</button>
          ))}
          {!preset && <em>{T.presets.own}</em>}
        </div>
        <div className="rc-presets" role="group" aria-label={T.out.periodLabel}>
          <button type="button" className={year ? '' : 'is-on'} aria-pressed={!year} onClick={() => setYear(false)}>{T.out.month}</button>
          <button type="button" className={year ? 'is-on' : ''} aria-pressed={year} onClick={() => setYear(true)}>{T.out.year}</button>
        </div>
      </div>

      <div className="rc-main">
        <form className="rc-inputs" onSubmit={(e) => e.preventDefault()} aria-label={T.formLabel}>
          {FIELDS.map((f) => <NumberBox key={f.k} f={f} value={v[f.k]} onChange={(n) => set(f.k, n)} />)}
          <div className="rc-mix" role="radiogroup" aria-label={T.groups.mix.title}>
            <span>{T.groups.mix.title}</span>
            {(Object.keys(creditsPerTryOn) as GarmentMix[]).map((mx) => (
              <label key={mx} className={v.mix === mx ? 'is-on' : ''}>
                <input type="radio" name="roi-mix" className="sr-only" checked={v.mix === mx} onChange={() => setV((p) => ({ ...p, mix: mx }))} />
                {garmentMixLabel[mx]}
              </label>
            ))}
          </div>
        </form>

        <div className="rc-result">
          <p className="rc-label">{T.out.title}</p>
          <p className="rc-big"><Counter value={r.monthlyGain * m} format={fmt.money} /><small> / {per}</small></p>
          <dl>
            <div><dt>{T.out.bars.cost}</dt><dd>{usd(r.monthlyCost * m, 2)}</dd></div>
            <div><dt>{T.out.stats.net(per)}</dt><dd><Counter value={net * m} format={(n) => (n < 0 ? '−' : '') + usd(Math.abs(n))} /></dd></div>
            <div><dt>{T.out.stats.roi}</dt><dd>{r.roiMultiple === null ? (r.monthlyGain > 0 ? T.out.stats.free : '—') : <Counter value={r.roiMultiple} format={fmt.x} />}</dd></div>
            <div><dt>{T.out.stats.payback}</dt><dd>{r.paybackDays === null ? '—' : r.paybackDays === 0 ? T.out.stats.day1 : r.paybackDays > 30 ? T.out.stats.notCovered : <><Counter value={r.paybackDays} format={int} /> {Math.round(r.paybackDays) === 1 ? T.out.stats.days.slice(0, -1) : T.out.stats.days}</>}</dd></div>
          </dl>
          <p className="rc-plan">{T.out.plan.title(int(r.creditsNeeded))}<b>{r.plan.name} · {usd(r.monthlyCost, 2)}{T.out.plan.perMonth}</b></p>
          <div className="rc-cta"><Button href={SHOPIFY_URL} arrow>{cta.install}</Button><Button variant="ghost" onClick={show}>{cta.demo}</Button></div>
        </div>
      </div>

      <ol className="rc-flow" aria-label={T.out.flow.title}>
        {flow.map((x) => (
          <li key={x.label}><span>{x.label}</span><b><Counter value={x.n} format={x.f} /></b><small>{x.sub}</small></li>
        ))}
      </ol>

      <EmailEstimate summary={`Visits ${int(v.visits)}/mo, conversion ${v.convRate}%, AOV ${v.aov}, returns ${v.returnRate}%, try-on share ${v.tryOnShare}%, size advice ${v.sizeShare}%, emails ${v.emailShare}%, reminders that sell ${v.reminderRate}%, lift ${v.lift}%, fewer returns ${v.returnReduction}%, ${garmentMixLabel[v.mix]}. Estimate: ${usd(r.monthlyGain)}/mo return vs ${usd(r.monthlyCost, 2)}/mo on ${r.plan.name}.`} />

      <p className="rc-note" role="status" aria-live="polite">
        <span className="sr-only">{T.out.srSummary(usd(r.monthlyGain * m), per, usd(r.monthlyCost * m, 2), r.plan.name)}</span>
        {preset ? T.out.noteExample : T.out.noteOwn}{T.out.assumes(v.aov, v.returnRate)}{T.out.note}
      </p>
    </div>
  )
}
