/**
 * Home "3D digital twin" (early access). A volumetric body built from one photo:
 * 01 scan → 02 measure → 03 try on → 04 turn. Pinned and scroll-driven on desktop; on phones it
 * plays on its own. The visitor can drag to turn it and pick an outfit at any time.
 * Reduced motion / no WebGL: the still twin illustration.
 */
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { gsap, ScrollTrigger } from '../lib/gsap'
import { hasWebGL, isTouch, prefersReducedMotion, QA } from '../lib/scene'
import { featureById, lookBySlug } from '../data/content'
import { StatusPill } from '../components/Ui'
import { Pill } from './Flow'
import { twin as T } from '../data/home'
import type { Twin } from '../three/twinVolume'

const LOOKS = T.looks.map((l) => ({ ...l, look: lookBySlug(l.slug) }))

const STEPS = T.steps
const LABELS = T.labels

type Mode = 'poster' | 'live' | 'static'
const clamp01 = (v: number) => Math.min(1, Math.max(0, v))
const seg = (p: number, a: number, b: number) => clamp01((p - a) / (b - a))
const ease = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2)

export default function TwinSection() {
  const root = useRef<HTMLElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const frame = useRef<HTMLDivElement>(null)
  const labels = useRef<(HTMLSpanElement | null)[]>([])
  const engine = useRef<Twin | null>(null)
  const [mode, setMode] = useState<Mode>('poster')
  const [step, setStep] = useState(0)
  const [look, setLook] = useState(0)
  const pinned = useRef(false)
  // scroll sets the outfit while it moves through stage 3; a click overrides until scroll moves it again
  const lookTween = useRef({ v: 0 })
  const f = featureById('digital-twin')!

  useEffect(() => { if (prefersReducedMotion() || !hasWebGL()) setMode('static') }, [])

  // load the engine as the section approaches
  useEffect(() => {
    if (mode !== 'poster') return
    const el = root.current!
    let off = false
    let vis: IntersectionObserver | undefined
    const near = new IntersectionObserver(async ([e]) => {
      if (!e.isIntersecting) return
      near.disconnect()
      try {
        const { createTwin } = await import('../three/twinVolume')
        if (off || !canvas.current || !frame.current) return
        const low = isTouch() || innerWidth < 820 || (navigator.hardwareConcurrency || 8) <= 4 || QA
        const t = await createTwin({
          canvas: canvas.current, frame: frame.current, looks: LOOKS.map((l) => l.look.tryonHd), quality: low ? 'low' : 'high',
          onLabels: (pts) => pts.forEach((p, i) => {
            const n = labels.current[i]
            if (n) n.style.transform = `translate3d(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px, 0)`
          }),
          onLost: () => setMode('static'),
        })
        if (off) return t.dispose()
        engine.current = t
        vis = new IntersectionObserver(([v]) => t.setRunning(v.isIntersecting))
        vis.observe(el)
        setMode('live')
      } catch {
        if (!off) setMode('static')
      }
    }, { rootMargin: '120% 0px' })
    near.observe(el)
    return () => { off = true; near.disconnect(); vis?.disconnect(); engine.current?.dispose(); engine.current = null }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode === 'static'])

  // desktop: pinned, scroll drives the four stages. Phones: plays on its own once in view.
  useLayoutEffect(() => {
    const el = root.current
    if (!el || mode === 'static') return
    const mm = gsap.matchMedia()
    const apply = (form: number, measure: number, lookV: number, turn: number) => {
      engine.current?.set({ form, measure, look: lookV, turn })
      el.style.setProperty('--measure', String(measure))
    }
    mm.add('(min-width: 820px)', () => {
      pinned.current = true
      let lastScrollLook = -1
      const st = ScrollTrigger.create({
        trigger: el, start: 'top top', end: 'bottom bottom',
        onUpdate: (s) => {
          const p = s.progress
          const form = ease(seg(p, 0.02, 0.24))
          const measure = seg(p, 0.27, 0.36) * (1 - seg(p, 0.5, 0.56))
          const scrollLook = ease(seg(p, 0.5, 0.78)) * (LOOKS.length - 1)
          if (Math.abs(scrollLook - lastScrollLook) > 0.001) { lookTween.current.v = scrollLook; lastScrollLook = scrollLook }
          const turn = ease(seg(p, 0.8, 1))
          apply(form, measure, lookTween.current.v, turn)
          setStep(p < 0.26 ? 0 : p < 0.5 ? 1 : p < 0.79 ? 2 : 3)
          setLook(Math.round(lookTween.current.v))
        },
      })
      st.update()
      return () => { st.kill(); pinned.current = false }
    })
    mm.add('(max-width: 819px)', () => {
      const s = { form: 0, measure: 0, turn: 0 }
      const tl = gsap.timeline({ paused: true, onUpdate: () => apply(s.form, s.measure, lookTween.current.v, s.turn) })
      tl.to(s, { form: 1, duration: 2.4, ease: 'power2.inOut', onStart: () => setStep(0) })
        .to(s, { measure: 1, duration: 0.8, onStart: () => setStep(1) }, '+=0.2')
        .to(s, { measure: 0, duration: 0.6 }, '+=1.6')
        .add(() => setStep(2))
        .to(lookTween.current, { v: 1, duration: 1.4, ease: 'power2.inOut', onComplete: () => setLook(1) }, '+=0.1')
        .to(lookTween.current, { v: 2, duration: 1.4, ease: 'power2.inOut', onComplete: () => setLook(2) }, '+=1')
        .add(() => setStep(3), '+=0.6')
        .to(s, { turn: 1, duration: 2.6, ease: 'power1.inOut' })
      const st = ScrollTrigger.create({ trigger: el, start: 'top 70%', once: true, onEnter: () => tl.play() })
      return () => { st.kill(); tl.kill() }
    })
    return () => mm.revert()
  }, [mode])

  // outfit chips: tween the twin to that outfit
  const pick = (i: number) => {
    setLook(i)
    gsap.to(lookTween.current, {
      v: i, duration: 1.3, ease: 'power2.inOut',
      onUpdate: () => engine.current?.set({ look: lookTween.current.v }),
    })
  }

  useEffect(() => {
    if (mode !== 'live') return
    const r = () => engine.current?.resize()
    window.addEventListener('resize', r)
    ScrollTrigger.addEventListener('refresh', r)
    return () => { window.removeEventListener('resize', r); ScrollTrigger.removeEventListener('refresh', r) }
  }, [mode])

  return (
    <section ref={root} id="digital-twin" className={`tw dark-solid tw--${mode}`} aria-labelledby="twin-h">
      <div className="tw__stage">
        <p className="tw__word tw__word--a" aria-hidden="true">{T.words[0]}</p>
        <p className="tw__word tw__word--b" aria-hidden="true">{T.words[1]}</p>

        <div className="tw__fig" ref={frame} aria-hidden="true">
          <img className="tw__poster" src="/assets/img/solutions/digital-twin.webp" alt="" loading="lazy" width={1000} height={1250} />
        </div>
        <canvas className="tw__canvas" ref={canvas} aria-label={T.canvasLabel} role="img" />
        <div className="tw__labels" aria-hidden="true">
          {LABELS.map(([k, v], i) => (
            <span key={k} ref={(n) => { labels.current[i] = n }} className="tw__label"><i /><b>{k}</b> {v}</span>
          ))}
        </div>

        <div className="tw__head">
          <p className="tw__kicker"><StatusPill status={f.status} /></p>
          <h2 id="twin-h" className="tw__title">{T.title.pre} <em>{T.title.em}</em></h2>
          <ol className="tw__steps">
            {STEPS.map((s, i) => (
              <li key={s.k} className={i === step ? 'is-on' : ''}>
                <span className="tw__n">0{i + 1}</span>
                <span><b>{s.k}</b><em>{s.t}</em></span>
              </li>
            ))}
          </ol>
          <Pill to="/solutions#digital-twin" light>{T.explore}</Pill>
        </div>

        <div className="tw__side">
          <p className="tw__side-k">{T.side}</p>
          <div className="tw__chips" role="group" aria-label={T.chipsLabel}>
            {LOOKS.map((l, i) => (
              <button key={l.slug} type="button" className={`tw__chip ${look === i ? 'is-on' : ''}`} aria-pressed={look === i} onClick={() => pick(i)} disabled={mode !== 'live'}>
                <img src={l.look.tryonCut} alt="" width={424} height={632} loading="lazy" />
                <span>{l.name}</span>
              </button>
            ))}
          </div>
          <p className="tw__hint"><span aria-hidden="true">⟲</span> {T.hint}</p>
          <p className="tw__note">{T.note}</p>
        </div>
      </div>
    </section>
  )
}
