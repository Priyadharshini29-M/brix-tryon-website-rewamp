/**
 * Home: the merchant's dashboard in a floating browser window. The window starts tilted in 3D over
 * a soft glowing shape and settles flat as the visitor scrolls; then the screenshot scrolls inside
 * it. Tabs switch between try-on analytics and leads. Phones and reduced motion: flat, not pinned.
 */
import { useLayoutEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ScrollTrigger } from '../lib/gsap'
import { prefersReducedMotion } from '../lib/scene'
import { dashboard as D } from '../data/home'

const FILES: Record<string, { src: string; w: number; h: number }> = {
  tryon: { src: '/assets/img/product/brix-tryon-dashboard.webp', w: 2272, h: 2474 },
  leads: { src: '/assets/img/product/brix-leads-dashboard.webp', w: 2360, h: 2582 },
}
const SHOTS = D.shots.map((x) => ({ ...x, ...FILES[x.id] }))

const clamp01 = (v: number) => Math.min(1, Math.max(0, v))
const seg = (p: number, a: number, b: number) => clamp01((p - a) / (b - a))

export default function FloatWindow() {
  const root = useRef<HTMLElement>(null)
  const win = useRef<HTMLDivElement>(null)
  const [tab, setTab] = useState(0)

  useLayoutEffect(() => {
    const el = root.current, w = win.current
    if (!el || !w) return
    if (prefersReducedMotion() || innerWidth < 900) { el.classList.add('fw--still'); return }
    const st = ScrollTrigger.create({
      trigger: el, start: 'top top', end: 'bottom bottom',
      onUpdate: (s) => {
        const p = s.progress
        w.style.setProperty('--settle', (1 - Math.pow(1 - seg(p, 0, 0.45), 3)).toFixed(3))
        w.style.setProperty('--pan', seg(p, 0.5, 0.95).toFixed(3))
      },
    })
    st.update()
    return () => st.kill()
  }, [])

  const s = SHOTS[tab]
  return (
    <section ref={root} className="fw" aria-labelledby="fw-h">
      <div className="fw__stage">
        <div className="fw__blob" aria-hidden="true" />
        <div className="fw__head">
          <h2 id="fw-h" className="pt-title">{D.title.pre} <em>{D.title.em}</em></h2>
          <div className="fw__tabs" role="tablist" aria-label={D.tabsLabel}>
            {SHOTS.map((x, i) => <button key={x.id} type="button" role="tab" aria-selected={tab === i} className={tab === i ? 'is-on' : ''} onClick={() => setTab(i)}>{x.name}</button>)}
          </div>
        </div>
        <div className="fw__win" ref={win}>
          <div className="fw__chrome" aria-hidden="true"><i /><i /><i /><span className="mono">{D.url}</span></div>
          <div className="fw__view">
            <img key={s.id} src={s.src} alt={s.alt} width={s.w} height={s.h} loading="lazy" />
          </div>
        </div>
        <p className="fw__note mono">{D.note}</p>
        <Link className="fw__roi link-arrow" to="/pricing#roi">{D.roiLink}</Link>
      </div>
    </section>
  )
}
