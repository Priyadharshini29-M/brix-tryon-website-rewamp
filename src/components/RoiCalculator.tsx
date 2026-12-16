import { useEffect, useMemo, useRef, useState } from 'react'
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
type Key = 'visits' | 'convRate' | 'aov' | 'returnRate' | 'tryOnShare' | 'lift' | 'returnReduction'
type Field = { k: Key; label: string; step: number; max: number; unit: 'n' | '%' | '$'; hint: (v: Values) => string }

const int = (n: number) => Math.round(n).toLocaleString('en-US')
const usd = (n: number, d = 0) => '$' + n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d })

const F = (k: Key, step: number, max: number, unit: Field['unit']): Field => ({ k, step, max, unit, ...T.fields[k] })
const GROUPS: { n: string; title: string; note?: string; fields: Field[] }[] = [
  { ...T.groups.store, fields: [F('visits', 1000, 5_000_000, 'n'), F('convRate', 0.1, 100, '%'), F('aov', 5, 100_000, '$'), F('returnRate', 1, 100, '%')] },
  { ...T.groups.brix, fields: [F('tryOnShare', 0.5, 100, '%'), F('lift', 1, 300, '%'), F('returnReduction', 1, 100, '%')] },
]

/** Example store sizes. Mid-size is the default example; all are labelled as examples. */
const PRESETS: { id: string; name: string; v: Partial<Values> }[] = [
  { id: 'small', name: T.presets.names.small, v: { visits: 8000, convRate: 2, aov: 45, returnRate: 20, tryOnShare: 5 } },
  { id: 'mid', name: T.presets.names.mid, v: {} },
  { id: 'large', name: T.presets.names.large, v: { visits: 120000, convRate: 2.8, aov: 75, returnRate: 28, tryOnShare: 4 } },
]
const presetValues = (id: string): Values => ({ ...roiDefaults, ...PRESETS.find((p) => p.id === id)!.v })

/** Tweens a number shown in a span whenever `value` changes. */
function Counter({ value, format }: { value: number; format: (n: number) => string }) {
  const el = useRef<HTMLSpanElement>(null)
  const cur = useRef({ v: value })
  useEffect(() => {
    if (!el.current) return
    if (prefersReducedMotion()) { cur.current.v = value; el.current.textContent = format(value); return }
    const t = gsap.to(cur.current, { v: value, duration: 0.6, ease: 'power3.out', onUpdate: () => { if (el.current) el.current.textContent = format(cur.current.v) } })
    return () => { t.kill() }
  }, [value, format])
  return <span ref={el}>{format(value)}</span>
}

/** A number box: type freely (shown with separators when not focused), or nudge with − / +. */
function NumberTile({ f, value, values, onChange }: { f: Field; value: number; values: Values; onChange: (n: number) => void }) {
  const [text, setText] = useState<string | null>(null) // null = not editing
  const id = `roi-${f.k}`
  const shown = text ?? (f.unit === 'n' ? int(value) : String(value))
  const clamp = (n: number) => Math.min(f.max, Math.max(0, Math.round(n * 100) / 100))
  const commit = (s: string) => {
    const n = parseFloat(s.replace(/[^0-9.]/g, ''))
    onChange(clamp(Number.isFinite(n) ? n : 0))
  }
  const nudge = (dir: 1 | -1) => { setText(null); onChange(clamp(value + dir * f.step)) }
  return (
    <div className="roi-tile">
      <label htmlFor={id} className="roi-tile__label">{f.label}</label>
      <div className="roi-tile__box">
        {f.unit === '$' && <span className="roi-tile__unit">$</span>}
        <input
          id={id} type="text" inputMode="decimal" autoComplete="off" value={shown} size={Math.max(2, shown.length)}
          onFocus={(e) => { setText(String(value)); requestAnimationFrame(() => e.target.select()) }}
          onChange={(e) => { setText(e.target.value); commit(e.target.value) }}
          onBlur={() => setText(null)}
          onKeyDown={(e) => {
            if (e.key === 'ArrowUp') { e.preventDefault(); nudge(1) }
            if (e.key === 'ArrowDown') { e.preventDefault(); nudge(-1) }
            if (e.key === 'Enter') (e.target as HTMLInputElement).blur()
          }}
        />
        {f.unit === '%' && <span className="roi-tile__unit">%</span>}
        <span className="roi-tile__step">
          <button type="button" onClick={() => nudge(-1)} aria-label={T.decrease(f.label)}>−</button>
          <button type="button" onClick={() => nudge(1)} aria-label={T.increase(f.label)}>+</button>
        </span>
      </div>
      <p className="roi-tile__hint">{f.hint(values)}</p>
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
  const [v, setV] = useState<Values>({ ...roiDefaults })
  const [year, setYear] = useState(false)
  const { show } = useAccess()
  const r = useMemo(() => calculateRoi({ ...v, creditsPerTryOn: creditsPerTryOn[v.mix] }, roiPlans), [v])
  useEffect(() => { onPlan?.(r.plan.id) }, [r.plan.id, onPlan])

  const set = (k: Key, n: number) => setV((p) => ({ ...p, [k]: n }))
  const preset = PRESETS.find((p) => (Object.keys(roiDefaults) as (keyof Values)[]).every((k) => presetValues(p.id)[k] === v[k]))?.id
  const m = year ? 12 : 1
  const per = year ? 'year' : 'month'
  const fmt = useMemo(() => ({ money: (n: number) => usd(n), x: (n: number) => n.toFixed(1) + '×', int, one: (n: number) => n.toFixed(1) }), [])
  const net = r.monthlyGain - r.monthlyCost
  const max = Math.max(r.monthlyCost, r.monthlyGain, 1)

  // how the return adds up, in the order a shopper moves through it
  const chain: [string, number, (n: number) => string, string?][] = [
    [T.out.chain.tryOns, r.tryOns * m, int, T.out.chain.tryOnsSub(v.tryOnShare, int(v.visits * m))],
    [T.out.chain.orders, r.extraOrders * m, fmt.one, T.out.chain.ordersSub(v.lift)],
    [T.out.chain.revenue, r.extraRevenue * m, fmt.money],
    [T.out.chain.returns, r.returnSavings * m, fmt.money, T.out.chain.returnsSub(fmt.one(r.returnsAvoided * m))],
  ]

  return (
    <div className="roi roi--v2">
      <form className="roi__inputs" onSubmit={(e) => e.preventDefault()} aria-label={T.formLabel}>
        <div className="roi-presets" role="group" aria-label={T.presets.groupLabel}>
          <span className="mono">{T.presets.title}</span>
          {PRESETS.map((p) => (
            <button key={p.id} type="button" className={`roi-chip ${preset === p.id ? 'is-on' : ''}`} aria-pressed={preset === p.id} onClick={() => setV(presetValues(p.id))}>{p.name}</button>
          ))}
          <span className={`roi-chip roi-chip--own ${preset ? '' : 'is-on'}`} aria-hidden={!!preset}>{T.presets.own}</span>
        </div>
        <p className="roi-presets__note">{preset ? roiExampleLabel : T.presets.ownNote}</p>

        {GROUPS.map((g) => (
          <fieldset key={g.n} className="roi-group">
            <legend><span className="mono">{g.n}</span> {g.title}{g.note && <em className="pill">{g.note}</em>}</legend>
            <div className="roi-group__grid">
              {g.fields.map((f) => <NumberTile key={f.k} f={f} value={v[f.k]} values={v} onChange={(n) => set(f.k, n)} />)}
            </div>
          </fieldset>
        ))}

        <fieldset className="roi-group">
          <legend><span className="mono">{T.groups.mix.n}</span> {T.groups.mix.title}</legend>
          <div className="seg">
            {(Object.keys(creditsPerTryOn) as GarmentMix[]).map((mx) => (
              <label key={mx} className={`seg__opt ${v.mix === mx ? 'is-on' : ''}`}>
                <input type="radio" name="roi-mix" checked={v.mix === mx} onChange={() => setV((p) => ({ ...p, mix: mx }))} />
                {garmentMixLabel[mx]} <span className="muted">{T.creditsPerTryOn(creditsPerTryOn[mx])}</span>
              </label>
            ))}
          </div>
        </fieldset>
      </form>

      <div className="roi__out">
        <div className="roi-out__head">
          <p className="mono muted">{T.out.title}</p>
          <div className="roi-period" role="group" aria-label={T.out.periodLabel}>
            <button type="button" className={year ? '' : 'is-on'} aria-pressed={!year} onClick={() => setYear(false)}>{T.out.month}</button>
            <button type="button" className={year ? 'is-on' : ''} aria-pressed={year} onClick={() => setYear(true)}>{T.out.year}</button>
          </div>
        </div>
        <p className="roi__big"><Counter value={r.monthlyGain * m} format={fmt.money} /><small> / {per}</small></p>

        <ol className="roi-chain">
          {chain.map(([k, n, f, sub]) => (
            <li key={k}><span>{k}{sub && <small>{sub}</small>}</span><b><Counter value={n} format={f} /></b></li>
          ))}
        </ol>

        <div className="roi__bars" aria-hidden="true">
          <div><span className="mono">{T.out.bars.cost}</span><i style={{ transform: `scaleX(${r.monthlyCost / max})` }} /><b>{usd(r.monthlyCost * m, 2)}</b></div>
          <div><span className="mono">{T.out.bars.gain}</span><i className="is-gain" style={{ transform: `scaleX(${r.monthlyGain / max})` }} /><b>{usd(r.monthlyGain * m)}</b></div>
        </div>

        <dl className="roi__stats roi__stats--3">
          <div><dt>{T.out.stats.roi}</dt><dd>{r.roiMultiple === null ? (r.monthlyGain > 0 ? T.out.stats.free : '—') : <Counter value={r.roiMultiple} format={fmt.x} />}</dd></div>
          <div><dt>{T.out.stats.payback}</dt><dd>{r.paybackDays === null ? '—' : r.paybackDays === 0 ? T.out.stats.day1 : r.paybackDays > 30 ? T.out.stats.notCovered : <><Counter value={r.paybackDays} format={int} /> {T.out.stats.days}</>}</dd></div>
          <div><dt>{T.out.stats.net(per)}</dt><dd className={net < 0 ? 'is-neg' : ''}><Counter value={net * m} format={(n) => (n < 0 ? '−' : '') + usd(Math.abs(n))} /></dd></div>
        </dl>

        <div className="roi__plan">
          <div>
            <p className="mono muted">{T.out.plan.title(int(r.creditsNeeded))}</p>
            <p className="h3">{r.plan.name} · {usd(r.monthlyCost, 2)}<small className="muted">{T.out.plan.perMonth}</small></p>
            <p className="muted" style={{ fontSize: 'var(--fs-small)' }}>
              {r.plan.monthly === 0 ? T.out.plan.free : T.out.plan.paid(usd(r.plan.monthly))}
              {r.overageCredits > 0 ? T.out.plan.extra(r.overageCredits.toLocaleString('en-US'), usd(r.plan.topUp, 3).replace(/0$/, '')) : T.out.plan.included}
            </p>
          </div>
          <div className="roi__cta"><Button href={SHOPIFY_URL} arrow>{cta.install}</Button><Button variant="ghost" onClick={show}>{cta.demo}</Button></div>
        </div>

        <EmailEstimate summary={`Visits ${int(v.visits)}/mo, conversion ${v.convRate}%, AOV ${v.aov}, returns ${v.returnRate}%, try-on share ${v.tryOnShare}%, lift ${v.lift}%, fewer returns ${v.returnReduction}%, ${garmentMixLabel[v.mix]}. Estimate: ${usd(r.monthlyGain)}/mo return vs ${usd(r.monthlyCost, 2)}/mo on ${r.plan.name}.`} />

        <p className="roi__note" role="status" aria-live="polite">
          <span className="sr-only">{T.out.srSummary(usd(r.monthlyGain * m), per, usd(r.monthlyCost * m, 2), r.plan.name)}</span>
          {preset ? T.out.noteExample : T.out.noteOwn}{T.out.note}
        </p>
      </div>
    </div>
  )
}
