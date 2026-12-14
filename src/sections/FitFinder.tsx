/**
 * Home "AI for perfect fit": a light, symmetrical body-scan read-out (owner chose a body scan, 2026-12-12, then asked
 * for it to look clearly different from the dark 3D-twin section just above it).
 * Centred title; left: measurement read-out that fills in as the scan passes; centre: the model in a camera viewfinder
 * with a scan line and 3D rings; right: a black best-fit card. Measurements and the size are illustrative.
 */
import { useLayoutEffect, useRef, useState } from 'react'
import { ScrollTrigger } from '../lib/gsap'
import { prefersReducedMotion } from '../lib/scene'
import { useReveals } from '../lib/useReveals'
import { featureById, lookBySlug } from '../data/content'
import { Title, Pill } from './Flow'
import { fitScan as F } from '../data/home'
import { labels } from '../data/common'

/** y = % from the top of the photo; w = ring width as % of the photo width; f = how full the read-out bar ends. */
const RINGS = F.rings
const SCAN_END = 0.62 // share of the scroll used by the sweep
const at = (y: number) => (y / 100) * SCAN_END

export default function FitFinder() {
  const root = useRef<HTMLElement>(null)
  useReveals(root)
  const f = featureById('size-recommendation')!
  const img = lookBySlug('suit').tryonHd
  const [pct, setPct] = useState(0)

  useLayoutEffect(() => {
    const el = root.current
    if (!el) return
    const apply = (p: number) => { el.style.setProperty('--p', p.toFixed(4)); setPct(Math.round(Math.min(1, p / SCAN_END) * 100)) }
    if (prefersReducedMotion()) { apply(1); return }
    const st = ScrollTrigger.create({ trigger: el, start: 'top 60%', end: 'bottom 90%', scrub: 0.6, onUpdate: (s) => apply(s.progress) })
    apply(st.progress)
    return () => st.kill()
  }, [])

  return (
    <section className="fs" ref={root} aria-labelledby="fs-title" style={{ ['--p' as string]: 0, ['--end' as string]: SCAN_END }}>
      <div className="wrap">
        <Title id="fs-title" pre={F.title.pre} em={F.title.em} />
        <p className="fs__lead reveal">{f.oneLiner}</p>

        <div className="fs__grid">
          <div className="fs__read" aria-label={F.readLabel}>
            <p className="mono">{F.readTitle}</p>
            <ul>
              {RINGS.map((r) => (
                <li key={r.k} style={{ ['--at' as string]: at(r.y), ['--f' as string]: r.f }}>
                  <span>{r.k}</span>
                  <b>{r.v}<small>{F.unit}</small></b>
                  <i aria-hidden="true"><em /></i>
                </li>
              ))}
            </ul>
            <p className="fs__src mono">{F.source}</p>
          </div>

          <div className="fs__frame" aria-hidden="true">
            <span className="fs__corner fs__corner--tl" /><span className="fs__corner fs__corner--tr" />
            <span className="fs__corner fs__corner--bl" /><span className="fs__corner fs__corner--br" />
            <span className="fs__status mono"><i />{pct < 100 ? F.scanning(pct) : F.done}</span>
            <div className="fs__figure">
              {RINGS.map((r) => <span key={`b${r.k}`} className="fs__ring fs__ring--back" style={{ top: `${r.y}%`, width: `${r.w}%`, ['--at' as string]: at(r.y) }} />)}
              <img className="fs__ghost" src={img} alt="" loading="lazy" width={848} height={1264} />
              <img className="fs__photo" src={img} alt="" loading="lazy" width={848} height={1264} />
              {RINGS.map((r) => <span key={`f${r.k}`} className="fs__ring fs__ring--front" style={{ top: `${r.y}%`, width: `${r.w}%`, ['--at' as string]: at(r.y) }} />)}
              <span className="fs__scan" />
            </div>
          </div>

          <div className="fs__size">
            <span className="mono">{F.best}</span>
            <strong>M</strong>
            <span className="fs__sizes">{['S', 'M', 'L', 'XL'].map((s) => <i key={s} className={s === 'M' ? 'is-on' : ''}>{s}</i>)}</span>
            <span className="fs__fitnote">{F.fitNote}</span>
            <Pill to="/solutions#size-recommendation" light>{labels.explore}</Pill>
            <span className="fs__note mono">{labels.illustrative}</span>
          </div>
        </div>
      </div>
    </section>
  )
}
