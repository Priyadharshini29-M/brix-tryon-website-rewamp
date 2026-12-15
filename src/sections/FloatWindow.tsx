/**
 * Home: the merchant's dashboard in a floating browser window. The window starts tilted in 3D over a soft glowing
 * shape and settles flat as the visitor scrolls. While it turns to the centre every number counts up from 0 and the
 * bars grow (owner, 2026-12-15); then the analytics page scrolls inside the window and its charts fill in.
 * The dashboard is drawn here, not a screenshot, so the numbers are live text. All figures are sample data.
 * Tabs switch between analytics and a short sample of leads (contact details masked).
 * Phones: flat, not pinned, counts once when it comes into view. Reduced motion: final numbers, no movement.
 */
import { useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import { Link } from 'react-router-dom'
import { gsap, ScrollTrigger } from '../lib/gsap'
import { prefersReducedMotion } from '../lib/scene'
import { useNarrow } from '../lib/useNarrow'
import { lookBySlug } from '../data/content'
import { dashboard as D } from '../data/home'

const clamp01 = (v: number) => Math.min(1, Math.max(0, v))
const seg = (p: number, a: number, b: number) => clamp01((p - a) / (b - a))
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3)

const format = (n: number, dec = 0) => n.toLocaleString('en-IN', { minimumFractionDigits: dec, maximumFractionDigits: dec })
/** A number that counts. `late`: it sits in the lower half of the page and counts when that half scrolls in. */
const Num = ({ n, pre = '', suf = '', late }: { n: number; pre?: string; suf?: string; late?: boolean }) => {
  const dec = Number.isInteger(n) ? 0 : 1
  return <span className="db__num" data-n={n} data-dec={dec} data-pre={pre} data-suf={suf} data-late={late || undefined}>{pre}{format(n, dec)}{suf}</span>
}
const w = (pct: number) => ({ ['--w']: pct / 100 }) as CSSProperties

function Analytics() {
  const a = D.analytics
  const top = Math.max(...a.days)
  return (
    <div className="db">
      <div className="db__plan"><b>{a.plan}</b><span className="db__bar"><i style={w((a.used / a.quota) * 100)} /></span><p><Num n={a.used} /> / {a.quota} {a.usedUnit}</p></div>
      <div className="db__cards">
        {a.stats.map((s) => <div key={s.k} className="db__card"><p>{s.k}</p><strong><Num n={s.n} /></strong><small>{s.d}</small></div>)}
      </div>
      <div className="db__cards">
        {a.rates.map((s) => <div key={s.k} className="db__card db__card--s"><p>{s.k}</p><strong><Num n={s.n} suf={s.suf} /></strong><small>{s.rev ? <><Num n={s.rev} pre="₹" /> {s.d}</> : s.d}</small></div>)}
      </div>
      <div className="db__split">
        <div className="db__card">
          <h3>{a.daysTitle}<small>{a.daysNote}</small></h3>
          <div className="db__days">{a.days.map((n, i) => <span key={i}><Num n={n} late /><i style={w((n / top) * 100)} /></span>)}</div>
        </div>
        <div className="db__card">
          <h3>{a.funnelTitle}</h3>
          {a.funnel.map((f) => (
            <div key={f.k} className="db__step"><p>{f.k}<b><Num n={f.n} late /></b><small><Num n={f.pct} suf="%" late /></small></p><span className="db__bar db__bar--late"><i style={w(f.pct)} /></span></div>
          ))}
        </div>
      </div>
    </div>
  )
}

function Leads() {
  const l = D.leads
  return (
    <div className="db db--leads">
      <div className="db__sum">
        <p>{l.totalLabel}</p>
        <strong><Num n={l.total} /></strong>
        <ul>{l.stats.map((s) => <li key={s.k}><span>{s.k}</span><b><Num n={s.n} /></b><span className="db__bar"><i style={w((s.n / l.total) * 100)} /></span></li>)}</ul>
      </div>
      <div className="db__people">
        {l.people.map((p, i) => (
          <article key={p.name} style={{ ['--d']: `${0.15 + i * 0.14}s` } as CSSProperties}>
            <div className="db__look"><img src={lookBySlug(p.look).tryon} alt="" width={424} height={632} loading="lazy" /><span className={`db__tag ${p.hot ? 'is-hot' : ''}`}>{p.status}</span></div>
            <h3>{p.name}</h3>
            <p>{p.contact}</p>
            <dl><div><dt>{l.tried}</dt><dd>{lookBySlug(p.look).title}</dd></div><div><dt>{l.sent}</dt><dd>{p.to}</dd></div></dl>
          </article>
        ))}
      </div>
    </div>
  )
}

export default function FloatWindow() {
  const root = useRef<HTMLElement>(null)
  const view = useRef<HTMLDivElement>(null)
  const count = useRef({ c: 1, l: 1, toC: 1, toL: 1 }) // shown and wanted progress of the early and late numbers
  const [tab, setTab] = useState(0)

  /** writes the current progress into the numbers and bars */
  const paint = () => {
    const el = root.current, { c, l } = count.current
    if (!el) return
    el.style.setProperty('--c', c.toFixed(4))
    el.style.setProperty('--cl', l.toFixed(4))
    el.querySelectorAll<HTMLElement>('[data-n]').forEach((e) => {
      const { n, dec, pre, suf, late } = e.dataset
      const t = pre + format(Number(n) * (late ? l : c), Number(dec)) + suf
      if (e.textContent !== t) e.textContent = t
    })
  }
  const aim = (c: number, l: number, duration = 0.5) => {
    const s = count.current
    if (s.toC === c && s.toL === l) return
    s.toC = c; s.toL = l
    gsap.to(s, { c, l, duration, ease: 'power2.out', overwrite: true, onUpdate: paint })
  }

  const narrow = useNarrow()
  useLayoutEffect(() => {
    const el = root.current, v = view.current
    if (!el || !v) return
    if (prefersReducedMotion()) { el.classList.add('fw--still'); return }
    const s = count.current
    Object.assign(s, { c: 0, l: 0, toC: 0, toL: 0 })
    paint()
    if (narrow) {
      el.classList.add('fw--still')
      const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { aim(1, 1, 1.8); io.disconnect() } }, { threshold: 0.3 })
      io.observe(v)
      return () => { io.disconnect(); gsap.killTweensOf(s); el.classList.remove('fw--still') }
    }
    // on tall screens the charts are in sight from the start, so they count together with the rest
    let lateFrom = 0.5
    const measure = () => {
      el.style.setProperty('--over', `${Math.max(0, v.scrollHeight - v.clientHeight)}px`)
      const charts = v.querySelector<HTMLElement>('.db__split')
      if (charts) lateFrom = charts.offsetTop < v.clientHeight - 70 ? 0.1 : 0.5
    }
    const ro = new ResizeObserver(measure)
    ro.observe(v)
    measure()
    const st = ScrollTrigger.create({
      trigger: el, start: 'top top', end: 'bottom bottom',
      onUpdate: ({ progress: p }) => {
        el.style.setProperty('--settle', easeOut(seg(p, 0, 0.45)).toFixed(3))
        el.style.setProperty('--pan', seg(p, 0.55, 0.92).toFixed(3))
        aim(easeOut(seg(p, 0.01, 0.42)), easeOut(seg(p, lateFrom, lateFrom + 0.32)))
      },
    })
    el.style.setProperty('--settle', easeOut(seg(st.progress, 0, 0.45)).toFixed(3))
    return () => { st.kill(); ro.disconnect(); gsap.killTweensOf(s) }
  }, [narrow])

  // a newly opened tab counts up again
  const first = useRef(true)
  useLayoutEffect(() => {
    if (first.current) { first.current = false; return }
    const v = view.current
    if (v) root.current?.style.setProperty('--over', `${Math.max(0, v.scrollHeight - v.clientHeight)}px`)
    if (innerWidth < 900) ScrollTrigger.refresh() // the tabs differ in height there, which moves everything below
    if (prefersReducedMotion()) return
    const s = count.current, { toC, toL } = s
    Object.assign(s, { c: 0, l: 0, toC: -1 })
    paint()
    aim(toC, toL, 1.2)
  }, [tab])

  const s = D.shots[tab]
  return (
    <section ref={root} className="fw dark-solid" aria-labelledby="fw-h">
      <div className="fw__stage">
        <div className="fw__blob" aria-hidden="true" />
        <div className="fw__head">
          <h2 id="fw-h" className="pt-title">{D.title.pre} <em>{D.title.em}</em></h2>
          <div className="fw__tabs" role="tablist" aria-label={D.tabsLabel}>
            {D.shots.map((x, i) => <button key={x.id} id={`fw-t-${x.id}`} type="button" role="tab" aria-selected={tab === i} aria-controls="fw-panel" className={tab === i ? 'is-on' : ''} onClick={() => setTab(i)}>{x.name}</button>)}
          </div>
        </div>
        <div className="fw__win">
          <div className="fw__chrome" aria-hidden="true"><i /><i /><i /><span className="mono">{D.url}</span></div>
          <div className="fw__view" id="fw-panel" role="tabpanel" aria-labelledby={`fw-t-${s.id}`} ref={view}>
            {s.id === 'tryon' ? <Analytics /> : <Leads />}
          </div>
        </div>
        <div className="fw__foot">
          <p className="fw__note mono">{D.note}</p>
          <Link className="fw__roi link-arrow" to="/pricing#roi">{D.roiLink}</Link>
        </div>
      </div>
    </section>
  )
}
