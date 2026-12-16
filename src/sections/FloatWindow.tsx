/**
 * Home: the Brix app in a floating browser window, told as a story in four steps: turn on the products, style the
 * button, watch the results, bring shoppers back (owner, 2026-12-16; screens in components/AppScreens.tsx).
 * The four screens stand in a curved 3D ring that turns to the next screen at every step (owner, 2026-12-16); the open
 * one faces the visitor, big and straight. The ring starts tilted and settles as the visitor scrolls in. Then the section stays
 * pinned and the scroll plays the story: the position picks the step and scrubs its animation (owner, 2026-12-16: "make it scroll
 * animation"). Phones and reduced motion: flat, and the story plays by itself. The bar under
 * each step fills while it plays; a click on a step jumps there. It only runs while the window is in sight.
 * Phones: flat and not pinned. Reduced motion: the finished screens, changed by hand.
 */
import { useEffect, useLayoutEffect, useRef, useState, type PointerEvent } from 'react'
import { Link } from 'react-router-dom'
import { gsap, ScrollTrigger } from '../lib/gsap'
import { prefersReducedMotion } from '../lib/scene'
import { autoScrollTo } from '../lib/smooth'
import { useNarrow } from '../lib/useNarrow'
import { SCREENS, scripts } from '../components/AppScreens'
import { PROPS } from '../components/AppProps'
import { dashboard as D } from '../data/home'

const clamp01 = (v: number) => Math.min(1, Math.max(0, v))
const easeOut = (t: number) => 1 - Math.pow(1 - clamp01(t), 3)

/** layers that give the window its thickness */
const SLAB = [1, 2, 3, 4, 5, 6, 7]

export default function FloatWindow() {
  const root = useRef<HTMLElement>(null)
  const world = useRef<HTMLDivElement>(null)
  const view = useRef<HTMLDivElement>(null)
  const ap = useRef<HTMLDivElement>(null)
  const hand = useRef<HTMLSpanElement>(null)
  const toast = useRef<HTMLDivElement>(null)
  const fx = useRef<HTMLDivElement>(null)
  const story = useRef<gsap.core.Timeline | null>(null)
  const seen = useRef(false)
  const [step, setStep] = useState(0)
  const [round, setRound] = useState(0) // a click on the open step plays it again
  const [paused, setPaused] = useState(false)
  const hold = useRef(false)
  const narrow = useNarrow()
  const scrub = !narrow && !prefersReducedMotion() // the scroll plays the story
  const local = useRef(0) // how far the open step has played, from the scroll
  const stepNow = useRef(0)

  const run = () => { const tl = story.current; if (tl) tl.paused(scrub || !seen.current || hold.current) }

  // the window settles from its tilt
  useLayoutEffect(() => {
    const el = root.current
    if (!el) return
    if (narrow || prefersReducedMotion()) {
      el.classList.add('fw--still')
      return () => el.classList.remove('fw--still')
    }
    const set = (p: number) => el.style.setProperty('--settle', easeOut(p).toFixed(3))
    const st = ScrollTrigger.create({ trigger: el, start: 'top 85%', end: 'top top', onUpdate: ({ progress }) => set(progress) })
    set(st.progress)
    // the scroll through the pinned section picks the step and how far it has played
    const play = ScrollTrigger.create({
      trigger: el, start: 'top top', end: 'bottom bottom',
      onUpdate: ({ progress }) => {
        const x = clamp01(progress) * SCREENS.length, s = Math.min(SCREENS.length - 1, Math.floor(x))
        local.current = x - s
        story.current?.progress(local.current)
        if (s !== stepNow.current) { stepNow.current = s; setStep(s) }
      },
    })
    {
      const x = clamp01(play.progress) * SCREENS.length, s = Math.min(SCREENS.length - 1, Math.floor(x))
      local.current = x - s; stepNow.current = s; setStep(s)
    }
    return () => { st.kill(); play.kill(); el.style.removeProperty('--settle') }
  }, [narrow])

  useEffect(() => {
    const v = world.current
    if (!v) return
    const io = new IntersectionObserver(([e]) => { seen.current = e.isIntersecting; run() }, { threshold: 0.45 })
    io.observe(v)
    return () => io.disconnect()
  }, [])

  // one step of the story
  useLayoutEffect(() => {
    const el = root.current, a = ap.current, v = view.current, h = hand.current, t = toast.current, f = fx.current
    if (!el || !a || !v || !h || !t || !f || prefersReducedMotion()) return
    const nums = [...a.querySelectorAll<HTMLElement>('[data-n]'), ...f.querySelectorAll<HTMLElement>('[data-n]')]
    const count = (c: number, l: number) => {
      a.style.setProperty('--c', c.toFixed(4))
      a.style.setProperty('--cl', l.toFixed(4))
      nums.forEach((e) => {
        const { n, pre, suf, late } = e.dataset, s = pre + Math.round(Number(n) * (late ? l : c)).toLocaleString('en-IN') + suf
        if (e.textContent !== s) e.textContent = s
      })
    }
    t.classList.remove('is-on')
    gsap.set(h, { x: v.clientWidth * 0.5, y: v.clientHeight * 0.8, opacity: 0, scale: 1 })
    el.style.setProperty('--p', '0')
    const tl = gsap.timeline({ paused: true, onUpdate: () => el.style.setProperty('--p', tl.progress().toFixed(4)) })
    gsap.set(a, { y: 0 })
    tl.to({}, { duration: 0.9 }) // the ring turns to this screen
    const scope = gsap.context(() => scripts[step]({ ap: a, view: v, hand: h, toast: t, fx: f, count }, tl), f)
    tl.to(f, { opacity: 0, scale: 0.8, duration: 0.4, ease: 'power2.in' })
    if (!scrub) tl.call(() => setStep((step + 1) % SCREENS.length))
    story.current = tl
    if (scrub) tl.progress(local.current)
    else run()
    return () => { tl.kill(); scope.kill(); story.current = null }
  }, [step, round, narrow])

  const go = (i: number) => {
    const el = root.current
    if (scrub && el) { // scroll to the start of that step
      const room = el.offsetHeight - innerHeight
      autoScrollTo(el.offsetTop + (room * (i + 0.02)) / SCREENS.length, 0.9)
      return
    }
    setStep(i); setRound((r) => r + 1)
  }
  const toggle = () => { hold.current = !hold.current; setPaused(hold.current); run() }
  // the stage leans towards the mouse
  const lean = (e: PointerEvent<HTMLElement>) => {
    if (e.pointerType !== 'mouse') return
    e.currentTarget.style.setProperty('--mx', ((e.clientX / innerWidth) * 2 - 1).toFixed(3))
    e.currentTarget.style.setProperty('--my', ((e.clientY / innerHeight) * 2 - 1).toFixed(3))
  }
  const Props = PROPS[step], now = D.steps[step]
  return (
    <section ref={root} className="fw dark-solid" aria-labelledby="fw-h">
      <div className="fw__stage" data-step={step} onPointerMove={lean}>
        <div className="fw__light" aria-hidden="true" />
        <div className="fw__head">
          <h2 id="fw-h" className="pt-title">{D.title.pre} <em>{D.title.em}</em></h2>
          <div className="fw__steps" role="tablist" aria-label={D.tabsLabel}>
            {D.steps.map((s, i) => (
              <button key={s.id} id={`fw-t-${s.id}`} type="button" role="tab" aria-selected={step === i} aria-controls="fw-panel" className={step === i ? 'is-on' : i < step ? 'is-past' : ''} onClick={() => go(i)}>
                <b><i>{i + 1}</i><span>{s.name}</span></b><small>{s.text}</small><u />
              </button>
            ))}
          </div>
          <p className="fw__now" aria-hidden="true"><b>{now.name}</b>{now.text}</p>
        </div>
        <div className="fw__world" ref={world}><div className="fw__sway">
        <div className="fw__ring" style={{ ['--s' as string]: step }}>
        {SCREENS.map((Card, c) => {
          const on = c === step, d = D.steps[c]
          return (
        <div key={d.id} className={`fw__dev${on ? ' is-on' : ''}`} style={{ ['--i' as string]: c }} aria-hidden={on ? undefined : true}>
        {SLAB.map((i) => <i key={i} className="fw__slab" aria-hidden="true" style={{ ['--i' as string]: i }} />)}
        <div className="fw__win">
          <div className="fw__chrome"><i /><i /><i /><span className="mono" aria-hidden="true">{D.url}</span>
            {!scrub && <button type="button" className="fw__pause" tabIndex={on ? 0 : -1} aria-label={paused ? D.play : D.pause} onClick={toggle}><svg viewBox="0 0 16 16" aria-hidden="true"><path d={paused ? 'M5 3l8 5-8 5z' : 'M4 3h3v10H4zM9 3h3v10H9z'} /></svg></button>}
          </div>
          <div className="fw__view" id={on ? 'fw-panel' : undefined} role={on ? 'tabpanel' : undefined} aria-label={on ? `${d.name}. ${d.text}` : undefined} ref={on ? view : undefined}>
            <div className={`ap ap--${d.id}`} ref={on ? ap : undefined} key={on ? `${c}-${round}` : `rest${c}`} aria-hidden="true">
              <Card />
              {on && <span className="ap-hand" ref={hand}><svg viewBox="0 0 24 24"><path d="M5 2.5l14.5 9.2-6.4 1.3-3.2 6z" /></svg></span>}
            </div>
            {on && <div className="ap-toast" ref={toast} aria-hidden="true"><b>{D.leads.toast[0]}</b>{D.leads.toast[1]}</div>}
          </div>
        </div>
        </div>
          )
        })}
        </div>
        <div className={`fx fx--${now.id}`} data-side={step % 2 ? 'right' : 'left'} ref={fx} key={`fx${step}-${round}`} aria-hidden="true"><Props /></div>
        </div></div>
        <div className="fw__foot">
          <p className="fw__note mono">{D.note}</p>
          <Link className="fw__roi link-arrow" to="/pricing#roi">{D.roiLink}</Link>
        </div>
      </div>
    </section>
  )
}
