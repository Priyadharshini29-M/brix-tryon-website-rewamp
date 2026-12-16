/**
 * Home hero: a pinned, scroll-driven try-on. The shopper (look A) dissolves into particles, they
 * drift through 3D, and rebuild as the same shopper in look B. Scroll back and it plays backwards.
 *
 * - The first paint is the look A photo (prerendered HTML). The particle engine loads after the page
 *   is idle and fades in over the photo at exactly the same place, so the swap can't be seen.
 * - The story plays by itself and moves on to the second section (auto scroll). Scrolling, a tap or a key takes over;
 *   shortly after the visitor lets go, it carries on from there.
 * - The particles spread away from the mouse and flow back.
 * - Reduced motion, no WebGL or a lost WebGL context: a still layout with both looks side by side.
 */
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ScrollTrigger } from '../lib/gsap'
import { hasWebGL, isTouch, prefersReducedMotion, QA } from '../lib/scene'
import { autoScrollTo, isScrollStopped } from '../lib/smooth'
import { lookBySlug, SHOPIFY_URL } from '../data/content'
import { Pill } from './Flow'
import { hero } from '../data/home'
import { cta } from '../data/common'
import type { HeroMorph } from '../three/heroMorph'

const LOOK_A = hero.lookA
const LOOK_B = hero.lookB
const CHAPTERS = hero.chapters

/** auto scroll: wait on the first view, then time for the hero story; the move on to the second section keeps that speed (seconds) */
const AUTO_DELAY = 0
const AUTO_DURATION = 6
/** wait before it carries on after the visitor scrolled down or clicked; longer when they went back up */
const AUTO_RESUME_DELAY = 0.4
const AUTO_REPLAY_DELAY = 1.5
let autoPlayed = false

type Mode = 'poster' | 'live' | 'static'

const clamp01 = (v: number) => Math.min(1, Math.max(0, v))
const seg = (p: number, a: number, b: number) => clamp01((p - a) / (b - a))
/** fades in over [a, b], holds, fades out over [c, d] */
const band = (p: number, a: number, b: number, c: number, d: number) => Math.min(seg(p, a, b), 1 - seg(p, c, d))

export default function ParticleHero() {
  const root = useRef<HTMLElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const frame = useRef<HTMLDivElement>(null)
  const engine = useRef<HeroMorph | null>(null)
  const progress = useRef(0)
  const paintRef = useRef<(() => void) | null>(null)
  // decided after mount, so the prerendered HTML matches the first client render
  const [mode, setMode] = useState<Mode>('poster')
  const a = lookBySlug(LOOK_A.slug).tryonHd
  const b = lookBySlug(LOOK_B.slug).tryonHd

  // still layout for reduced motion / no WebGL
  useEffect(() => {
    if (prefersReducedMotion() || !hasWebGL()) setMode('static')
  }, [])

  // text and readout follow scroll progress, with or without the particle engine
  useLayoutEffect(() => {
    const el = root.current
    if (!el || mode === 'static') return
    const q = <T extends HTMLElement>(s: string) => Array.from(el.querySelectorAll<T>(s))
    const intro = q('.hm__intro')
    const chapters = q('.hm__ch')
    const fin = el.querySelector<HTMLElement>('.hm__final')!
    const wearA = el.querySelector<HTMLElement>('.hm__wear-a')!
    const wearB = el.querySelector<HTMLElement>('.hm__wear-b')!
    const posterA = el.querySelector<HTMLElement>('.hm__poster--a')!
    const posterB = el.querySelector<HTMLElement>('.hm__poster--b')!
    const cv = el.querySelector<HTMLElement>('.hm__canvas')!
    const touched = [...intro, ...chapters, fin, wearA, wearB, posterA, posterB, cv]
    const windows: [number, number, number, number][] = [[0.05, 0.12, 0.27, 0.33], [0.33, 0.39, 0.55, 0.61], [0.61, 0.67, 0.83, 0.88]]
    const show = (n: HTMLElement, o: number, dy = 18) => {
      n.style.opacity = String(o)
      n.style.transform = `translate3d(0, ${(1 - o) * dy}px, 0)`
      n.style.visibility = o < 0.01 ? 'hidden' : 'visible'
    }
    const paint = (p: number) => {
      progress.current = p
      engine.current?.setProgress(p)
      intro.forEach((n) => show(n, 1 - seg(p, 0.03, 0.1), -24))
      chapters.forEach((n, i) => show(n, band(p, ...windows[i])))
      const f = seg(p, 0.88, 0.95)
      show(fin, f, 28)
      fin.style.pointerEvents = f > 0.5 ? 'auto' : 'none'
      show(wearA, 1 - seg(p, 0.4, 0.47), -10)
      show(wearB, seg(p, 0.6, 0.67), 10)
      // at rest (start and end) the real photo shows; the particles take over only while they move
      if (engine.current) {
        const pa = 1 - seg(p, 0.004, 0.05), pb = seg(p, 0.9, 0.96)
        posterA.style.opacity = String(pa)
        posterB.style.opacity = String(pb)
        cv.style.opacity = String(1 - Math.max(pa, pb))
      }
    }
    paintRef.current = () => paint(progress.current)
    const st = ScrollTrigger.create({ trigger: el, start: 'top top', end: 'bottom bottom', onUpdate: (s) => paint(s.progress) })
    paint(st.progress)
    return () => {
      st.kill()
      paintRef.current = null
      // the still layout must not inherit scroll-driven inline styles
      touched.forEach((n) => n.removeAttribute('style'))
    }
  }, [mode])

  // load the particle engine once the page is idle
  useEffect(() => {
    if (mode !== 'poster') return
    let off = false
    let io: IntersectionObserver | undefined
    const idle = (cb: () => void) =>
      typeof requestIdleCallback === 'function' ? requestIdleCallback(cb, { timeout: 1500 }) : setTimeout(cb, 300)
    const lowPower = isTouch() || (navigator.hardwareConcurrency || 8) <= 4 || innerWidth < 820 || QA
    idle(async () => {
      try {
        const { createHeroMorph } = await import('../three/heroMorph')
        if (off || !canvas.current || !frame.current) return
        const e = await createHeroMorph({
          canvas: canvas.current, frame: frame.current, srcA: a, srcB: b, quality: lowPower ? 'low' : 'high',
          onLost: () => setMode('static'),
        })
        if (off) return e.dispose()
        engine.current = e
        e.setProgress(progress.current)
        io = new IntersectionObserver(([en]) => e.setRunning(en.isIntersecting))
        io.observe(root.current!)
        setMode('live')
        paintRef.current?.()
      } catch {
        if (!off) setMode('static')
      }
    })
    return () => {
      off = true
      io?.disconnect()
      engine.current?.dispose()
      engine.current = null
    }
    // the engine lives for the page; 'live' must not tear it down
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode === 'static'])

  // auto scroll through the story, from wherever the visitor leaves it
  useEffect(() => {
    if (mode !== 'live' || QA) return
    const inputs = ['wheel', 'touchstart', 'touchmove', 'pointerdown', 'keydown', 'scroll'] as const
    let timer: ReturnType<typeof setTimeout> | undefined
    let cancel: (() => void) | undefined
    let y = window.scrollY, up = false
    const places = () => {
      const el = root.current!
      return { story: el.offsetHeight - window.innerHeight, next: el.offsetTop + el.offsetHeight }
    }
    /** still in the hero; after going back up, only while it fills the screen */
    const inside = () => { const { story, next } = places(); return window.scrollY < (up ? story : next - 8) }
    // every input restarts the countdown, so it never starts under the visitor's hands
    const arm = () => {
      clearTimeout(timer)
      if (window.scrollY !== y) { up = window.scrollY < y; y = window.scrollY }
      if (!inside()) return
      const wait = up || (autoPlayed && y <= 4) ? AUTO_REPLAY_DELAY : autoPlayed ? AUTO_RESUME_DELAY : AUTO_DELAY
      timer = setTimeout(play, wait * 1000)
    }
    const play = () => {
      const el = root.current
      if (!el || !inside()) return
      // tab in the background, a menu / dialog open, or about to press a button: look again later
      if (document.hidden || isScrollStopped() || el.querySelector('a:hover')) return arm()
      autoPlayed = true
      up = false
      // on past the hero, at the same speed, until the second section fills the screen
      const { story, next } = places()
      cancel = autoScrollTo(next, (AUTO_DURATION * (next - window.scrollY)) / story)
    }
    inputs.forEach((n) => window.addEventListener(n, arm, { passive: true }))
    arm()
    return () => {
      clearTimeout(timer)
      inputs.forEach((n) => window.removeEventListener(n, arm))
      cancel?.()
    }
  }, [mode])

  // resize + pointer
  useEffect(() => {
    if (mode !== 'live') return
    const onResize = () => engine.current?.resize()
    const onMove = (ev: PointerEvent) => engine.current?.setPointer((ev.clientX / innerWidth) * 2 - 1, (ev.clientY / innerHeight) * 2 - 1)
    window.addEventListener('resize', onResize)
    const onLeave = () => engine.current?.setPointer(0, 0, false)
    if (!isTouch()) {
      window.addEventListener('pointermove', onMove, { passive: true })
      document.documentElement.addEventListener('pointerleave', onLeave)
    }
    ScrollTrigger.addEventListener('refresh', onResize)
    return () => {
      window.removeEventListener('resize', onResize)
      window.removeEventListener('pointermove', onMove)
      document.documentElement.removeEventListener('pointerleave', onLeave)
      ScrollTrigger.removeEventListener('refresh', onResize)
    }
  }, [mode])

  return (
    <section id="top" ref={root} className={`hm dark-solid hm--${mode}`} aria-labelledby="hm-title">
      <div className="hm__stage">
        <div className="hm__light" aria-hidden="true" />
        <div className="hm__fig" ref={frame} aria-hidden="true">
          <img className="hm__poster hm__poster--a" src={a} alt="" width={848} height={1264} fetchPriority="high" draggable={false} />
          <img className="hm__poster hm__poster--b" src={b} alt="" width={848} height={1264} draggable={false} />
        </div>
        <canvas className="hm__canvas" ref={canvas} aria-hidden="true" />

        <div className="hm__intro">
          <img className="hm__logo" src="/assets/img/logo/brix-tryon-wordmark.png" alt={hero.logoAlt} width={430} height={138} />
          <h1 id="hm-title" className="hm__tag"><em>{hero.headline[0]}</em> <em>{hero.headline[1]}</em></h1>
          <p className="hm__sub">{hero.sub}</p>
        </div>

        <p className="hm__wear" aria-hidden="true">
          <span className="hm__wear-k">{hero.wearing}</span>
          <span className="hm__wear-a">{LOOK_A.name}</span>
          <span className="hm__wear-b">{LOOK_B.name}</span>
        </p>

        <div className="hm__chapters">
          {CHAPTERS.map((c) => (
            <div className="hm__ch" key={c.n}>
              <p className="hm__ch-k"><span>{c.n}</span><i />{c.kicker}</p>
              <h2 className="hm__ch-t">{c.title}</h2>
              <p className="hm__ch-p">{c.text}</p>
            </div>
          ))}
        </div>

        <div className="hm__final">
          <h2 className="hm__final-t">{hero.final.pre} <em>{hero.final.em}</em></h2>
          <p>{hero.final.text}</p>
          <div className="hm__final-cta">
            <Pill href={SHOPIFY_URL} light>{cta.install}</Pill>
            <Link className="hm__link" to="/demo">{cta.demoArrow}</Link>
          </div>
        </div>
      </div>
    </section>
  )
}
