/**
 * Home: size recommendation as one full-screen 3D scene with three stops: one scroll, one stop (owner, 2026-12-15).
 * What happens at a stop (form, camera, scan, size) plays on its own. The stage never changes: one dark
 * background, one stone, the same pieces drifting around it. The object on the stone (phone → camera → shopper)
 * and the giant headline behind it change in place (owner's request, 2026-12-15: one component, not three).
 * One transparent canvas (three/sizeStory.ts) floats above the headlines.
 * Reduced motion, no WebGL or a lost context: the step cards (SizeFlow.tsx) are shown instead.
 */
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { gsap, ScrollTrigger } from '../lib/gsap'
import { scrollToTarget } from '../lib/smooth'
import { hasWebGL, isTouch, prefersReducedMotion, QA } from '../lib/scene'
import { lookBySlug } from '../data/content'
import { sizeFlow as S, sizeStory as T } from '../data/home'
import { labels } from '../data/common'
import { Pill } from './Flow'
import { SizeCards } from './SizeFlow'
import type { SizeStory as Engine, SizeStoryState } from '../three/sizeStory'

const LOOK = lookBySlug(S.look)
const clamp01 = (v: number) => Math.min(1, Math.max(0, v))
const seg = (p: number, a: number, b: number) => clamp01((p - a) / (b - a))

/** seconds each stop plays, and the change to the next one */
const PLAY = [4.5, 4, 3.6], CUT = 1.1
/** share of the last stop at which the size appears */
const ANSWER = 0.74

export default function SizeStory() {
  const root = useRef<HTMLElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const tags = useRef<(HTMLSpanElement | null)[]>([])
  const engine = useRef<Engine | null>(null)
  const state = useRef<SizeStoryState>({ cut: [0, 0], q: [0, 0, 0] })
  const [still, setStill] = useState(false)
  const [stop, setStop] = useState(0)
  const [answer, setAnswer] = useState(false)

  useEffect(() => { if (prefersReducedMotion() || !hasWebGL()) setStill(true) }, [])

  // scroll chooses the stop; the clock plays it
  useLayoutEffect(() => {
    const el = root.current
    if (!el || still) return
    const words = Array.from(el.querySelectorAll<HTMLElement>('.sy__words'))
    const last = PLAY.length - 1
    let at = 0, seen = false, touching = false, idle = 0
    const paint = () => {
      const { cut: [a, b], q } = state.current
      engine.current?.set(state.current)
      // one headline fades out, then the next is written letter by letter in the same place
      const into = [1, a, b], out = [a, b, 0]
      words.forEach((n, i) => {
        n.style.opacity = (seg(into[i], 0.45, 0.6) * (1 - seg(out[i], 0, 0.4))).toFixed(3)
        n.style.setProperty('--w', seg(into[i], 0.45, 1).toFixed(3))
      })
      setStop(b > 0.5 ? 2 : a > 0.5 ? 1 : 0)
      setAnswer(b > 0.5 && q[2] >= ANSWER)
    }
    const tick = (_: number, delta: number) => {
      if (!seen) return
      const dt = Math.min(delta, 100) / 1000, { cut: [a, b], q } = state.current
      const move = (v: number, to: number, seconds: number) => (v < to ? Math.min(to, v + dt / seconds) : Math.max(to, v - dt / seconds))
      // one change at a time, also when a stop is skipped
      const cut: SizeStoryState['cut'] = [at < 1 && b > 0 ? a : move(a, at >= 1 ? 1 : 0, CUT), at > 1 && a < 1 ? b : move(b, at > 1 ? 1 : 0, CUT)]
      const here = [1, cut[0], cut[1]]
      const next = q.map((v, i) => (i < at ? move(v, 1, 0.8) : i === at ? (here[i] > 0.8 ? move(v, 1, PLAY[i]) : v) : here[i] > 0 ? v : 0)) as SizeStoryState['q']
      if (cut[0] === a && cut[1] === b && next.every((v, i) => v === q[i])) return
      state.current = { cut, q: next }
      paint()
    }
    // when scrolling rests between two stops, go on to the one it was heading for
    const settle = (st: ScrollTrigger) => {
      clearTimeout(idle)
      idle = window.setTimeout(() => {
        const p = st.progress * last
        if (touching) return settle(st)
        if (!st.isActive || Math.abs(p - Math.round(p)) < 0.01) return
        const to = st.direction > 0 ? Math.ceil(p - 0.04) : Math.floor(p + 0.04)
        scrollToTarget(st.start + ((st.end - st.start) * to) / last)
      }, 130)
    }
    const st = ScrollTrigger.create({
      trigger: el, start: 'top top', end: 'bottom bottom',
      onUpdate: (t) => {
        const p = t.progress * last
        // changes early in the direction of travel, so the first scroll already answers
        at = Math.max(0, Math.min(last, t.direction > 0 ? Math.floor(p + 0.8) : Math.ceil(p - 0.8)))
        settle(t)
      },
    })
    at = Math.round(st.progress * last)
    paint()
    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting }, { threshold: 0.5 })
    io.observe(el.querySelector('.sy__stage')!)
    const down = () => { touching = true }, up = () => { touching = false }
    el.addEventListener('touchstart', down, { passive: true })
    window.addEventListener('touchend', up)
    window.addEventListener('touchcancel', up)
    gsap.ticker.add(tick)
    return () => {
      clearTimeout(idle)
      gsap.ticker.remove(tick)
      io.disconnect()
      el.removeEventListener('touchstart', down)
      window.removeEventListener('touchend', up)
      window.removeEventListener('touchcancel', up)
      st.kill()
    }
  }, [still])

  // load the 3D as the section approaches
  useEffect(() => {
    if (still || prefersReducedMotion() || !hasWebGL()) return
    const el = root.current!
    let off = false
    let vis: IntersectionObserver | undefined
    const onResize = () => engine.current?.resize()
    const near = new IntersectionObserver(async ([e]) => {
      if (!e.isIntersecting) return
      near.disconnect()
      try {
        const { createSizeStory } = await import('../three/sizeStory')
        if (off || !canvas.current) return
        const U = S.ui
        const t = await createSizeStory({
          canvas: canvas.current, garment: LOOK.garment, person: LOOK.tryon, personCut: LOOK.tryonHd,
          low: isTouch() || innerWidth < 820 || (navigator.hardwareConcurrency || 8) <= 4 || QA,
          copy: {
            store: U.store, product: LOOK.title, find: U.find, add: U.add, details: U.details, shapeLabel: U.shape, fitLabel: U.fit, next: U.next,
            ask: U.ask, askWhy: U.askWhy, deny: U.deny, allow: U.allow, stand: U.stand, hold: U.hold,
            fields: S.fields, shapes: S.shapes, shape: S.shape, fits: S.fits, fit: S.fit, sizes: S.sizes,
          },
          onLabels: (pts, show) => pts.forEach((q, i) => {
            const n = tags.current[i]
            if (!n) return
            n.style.transform = `translate3d(${q.x.toFixed(1)}px, ${q.y.toFixed(1)}px, 0)`
            n.style.opacity = String(show)
          }),
          onLost: () => setStill(true),
        })
        if (off) return t.dispose()
        engine.current = t
        t.set(state.current)
        vis = new IntersectionObserver(([v]) => t.setRunning(v.isIntersecting))
        vis.observe(el)
        window.addEventListener('resize', onResize)
        el.classList.add('is-live')
      } catch (err) {
        console.error(err)
        if (!off) setStill(true)
      }
    }, { rootMargin: '120% 0px' })
    near.observe(el)
    return () => {
      off = true
      near.disconnect()
      vis?.disconnect()
      window.removeEventListener('resize', onResize)
      engine.current?.dispose()
      engine.current = null
    }
  }, [still])

  if (still) return <SizeCards />

  return (
    <section id="products" className="sy dark-solid" ref={root} aria-label={T.label}>
      <div className="sy__stage">
        {T.scenes.map((s, i) => {
          let n = 0
          const total = s.lines.join('').length
          return (
            <div key={s.kicker} className="sy__words">
              <p className="sy__kicker">{s.kicker}</p>
              <h2 className="sy__head" aria-label={s.lines.join(' ')}>
                {s.lines.map((l) => (
                  <span key={l} aria-hidden="true">{[...l].map((c, k) => <i key={k} style={{ ['--i' as string]: (n++ / total).toFixed(3) }}>{c === ' ' ? ' ' : c}</i>)}</span>
                ))}
              </h2>
            </div>
          )
        })}

        <canvas className="sy__canvas" ref={canvas} aria-hidden="true" />

        <div className="sy__tags" aria-hidden="true">
          {S.measures.map(([k, v], i) => <span key={k} ref={(n) => { tags.current[i] = n }} className="sy__tag"><i /><b>{k}</b> {v}</span>)}
        </div>

        <ol className="sy__steps">
          {S.cards.map((s, i) => (
            <li key={s.k} className={i === stop ? 'is-on' : ''}>
              <span>{i + 1} / {S.cards.length}</span><b>{s.k}</b><p>{s.t}</p>
            </li>
          ))}
        </ol>

        <div className={`sy__answer ${answer ? 'is-on' : ''}`}>
          <span>{S.ui.best}</span><strong>{S.size}</strong>
          <Pill to="/solutions#size-recommendation">{S.more}</Pill>
        </div>
        <p className="sy__note">{labels.illustrative}</p>
      </div>
    </section>
  )
}
