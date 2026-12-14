/**
 * "The journey of a photo": a shopper's photo travels along a track through four stops
 * (consent → encrypted → try-on → wiped) and fades out at the end. Words come from data/home.ts.
 */
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { prefersReducedMotion } from '../lib/scene'
import { photos as PH } from '../data/home'
import { lookBySlug } from '../data/content'

const ICONS: ReactNode[] = [
  <path key="0" d="M5 12.5l4.5 4.5L19 7.5" />,
  <><rect x="5" y="11" width="14" height="9" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></>,
  <path d="M12 3l1.8 4.6L18.5 9l-4.7 1.6L12 15l-1.8-4.4L5.5 9l4.7-1.4zM18 15l.8 2.2L21 18l-2.2.8L18 21l-.8-2.2L15 18l2.2-.8z" />,
  <><path d="M4 7h16M9 7V4h6v3M6.5 7l1 13h9l1-13" /><path d="M10 11v6M14 11v6" /></>,
]

export default function PhotoJourney() {
  const steps = PH.journey.steps
  const [cur, setCur] = useState(0)
  const [run, setRun] = useState(false)
  const box = useRef<HTMLDivElement>(null)
  const shopper = lookBySlug('crop-top').shopper

  useEffect(() => {
    const el = box.current
    if (!el || prefersReducedMotion()) { setCur(steps.length - 1); return }
    const io = new IntersectionObserver(([e]) => setRun(e.isIntersecting), { threshold: 0.3 })
    io.observe(el)
    return () => io.disconnect()
  }, [steps.length])
  useEffect(() => {
    if (!run) return
    const t = window.setTimeout(() => setCur((c) => (c + 1) % (steps.length + 1)), cur === steps.length ? 1200 : 2200)
    return () => window.clearTimeout(t)
  }, [cur, run, steps.length])

  const at = Math.min(cur, steps.length - 1)
  const gone = cur >= steps.length - 1
  return (
    <div className="pj" ref={box}>
      <div className="pj-head">
        <h3 className="h3">{PH.journey.title}</h3>
        <p>{PH.journey.text}</p>
      </div>
      <div className="pj-track" style={{ ['--at' as string]: at / (steps.length - 1) }}>
        <i className="pj-rail" aria-hidden="true"><b /></i>
        <span className={`pj-photo ${gone ? 'is-gone' : ''} ${cur === 2 ? 'is-try' : ''}`} aria-hidden="true">
          <img src={shopper} alt="" width={424} height={636} loading="lazy" />
        </span>
        <ol className="pj-stops">
          {steps.map(([t, d], i) => (
            <li key={t} className={`${i <= at ? 'is-done' : ''} ${i === at ? 'is-on' : ''}`}>
              <button type="button" onClick={() => setCur(i)} aria-current={i === at ? 'step' : undefined}>
                <span className="pj-node"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{ICONS[i]}</svg></span>
                <span className="pj-k mono">0{i + 1}</span>
                <b>{t}</b>
              </button>
              <p>{d}</p>
            </li>
          ))}
        </ol>
      </div>
      <p className="lv-center"><Link to="/privacy-policy" className="link-arrow">{PH.policy} →</Link></p>
    </div>
  )
}
