/**
 * Home, second section: AI Studio as one 3D scene (owner, 2026-12-15, after a reference video: a glass phone with
 * products floating around it). The model stands inside the phone; clicking any product puts it on them.
 * Drawn in three/studioScene.ts; a real button with the product's name lies over each floating product.
 * Plays on its own while in view. Choosing a product stops the autoplay but not the floating; pause stops both.
 * Reduced motion: no autoplay, no movement. Without WebGL: the model's photo, and the names as plain buttons.
 * The sunglasses are a real product photo (CC0; source in public/assets/img/ai-studio/CREDITS.md).
 */
import { useEffect, useRef, useState } from 'react'
import { hasWebGL, isTouch, prefersReducedMotion, QA } from '../lib/scene'
import { aiStudio as A } from '../data/home'
import { SHOPIFY_URL } from '../data/content'
import { labels } from '../data/common'
import { useReveals } from '../lib/useReveals'
import { Pill } from './Flow'
import type { StudioScene } from '../three/studioScene'

const DIR = '/assets/img/ai-studio'
const SECONDS = 8
const LOOKS = ['w-crop-top', 'w-jumpsuit', 'w-casual-wear', 'w-skirt']
const N = LOOKS.length

export default function AiStudio() {
  const root = useRef<HTMLElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const cards = useRef<(HTMLButtonElement | null)[]>([])
  const engine = useRef<StudioScene | null>(null)
  useReveals(root)
  // `take` counts the choices, so choosing the same card again plays it again
  const [{ on, take }, setPick] = useState({ on: 0, take: 0 })
  const [auto, setAuto] = useState(true)
  const [moving, setMoving] = useState(true)
  const [seen, setSeen] = useState(false)
  const [mode, setMode] = useState<'wait' | 'live' | 'photo'>('wait')

  // load the 3D as the section approaches
  useEffect(() => {
    const el = root.current!
    const still = prefersReducedMotion()
    if (still) { setAuto(false); setMoving(false) }
    const view = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold: 0.45 })
    view.observe(el)
    if (!hasWebGL()) { setMode('photo'); return () => view.disconnect() }
    let off = false
    let run: IntersectionObserver | undefined
    const onResize = () => engine.current?.resize()
    const near = new IntersectionObserver(async ([e]) => {
      if (!e.isIntersecting) return
      near.disconnect()
      try {
        const { createStudioScene } = await import('../three/studioScene')
        if (off || !canvas.current) return
        const s = await createStudioScene({
          canvas: canvas.current, dir: DIR, still, names: A.flows.map((f) => f.k), notes: A.flows.map((f) => f.rows[0]), app: A.app, posters: A.posters,
          low: isTouch() || innerWidth < 820 || (navigator.hardwareConcurrency || 8) <= 4 || QA,
          onCards: (c) => c.forEach((q, i) => {
            const n = cards.current[i]
            if (!n) return
            n.style.width = `${q.w.toFixed(0)}px`
            n.style.height = `${q.h.toFixed(0)}px`
            n.style.setProperty('--o', q.o.toFixed(2))
            n.style.transform = `translate3d(${(q.x - q.w / 2).toFixed(1)}px, ${(q.y - q.h / 2).toFixed(1)}px, 0)`
          }),
          onLost: () => setMode('photo'),
        })
        if (off) return s.dispose()
        engine.current = s
        run = new IntersectionObserver(([v]) => s.setRunning(v.isIntersecting))
        run.observe(el)
        window.addEventListener('resize', onResize)
        setMode('live')
      } catch (err) {
        console.error(err)
        if (!off) setMode('photo')
      }
    }, { rootMargin: '100% 0px' })
    near.observe(el)
    return () => {
      off = true
      view.disconnect()
      near.disconnect()
      run?.disconnect()
      window.removeEventListener('resize', onResize)
      engine.current?.dispose()
      engine.current = null
    }
  }, [])

  // the first card waits until the section is on screen
  const shown = useRef(-1)
  useEffect(() => {
    if (mode !== 'live' || (!seen && shown.current < 0) || shown.current === take) return
    shown.current = take
    engine.current?.show(on)
  }, [mode, seen, on, take])
  useEffect(() => { engine.current?.setFloating(moving) }, [mode, moving])

  const playing = auto && seen && mode !== 'wait'
  useEffect(() => {
    if (!playing) return
    const t = setTimeout(() => setPick((p) => ({ on: (p.on + 1) % N, take: p.take + 1 })), SECONDS * 1000)
    return () => clearTimeout(t)
  }, [playing, take])

  const pick = (i: number) => { setAuto(false); setPick((p) => ({ on: i, take: p.take + 1 })) }
  const toggle = () => { setAuto(!moving); setMoving(!moving) }

  return (
    <section id="ai-studio" ref={root} className={`st light st--${mode} ${playing ? 'is-playing' : ''}`} style={{ ['--secs' as string]: `${SECONDS}s` }} aria-labelledby="st-h">
      <h2 id="st-h" className="pt-title st__title reveal"><span>{A.title.pre}</span> <em>{A.title.em}</em></h2>

      <div className="st__scene">
        {mode === 'photo' ? <img className="st__photo" src={`${DIR}/look-${LOOKS[on]}.png`} alt="" /> : <canvas ref={canvas} aria-hidden="true" />}
        <div className="st__cards">
          {A.flows.map((f, i) => (
            <button
              key={f.k} type="button" ref={(n) => { cards.current[i] = n }} aria-pressed={on === i} onClick={() => pick(i)}
              onPointerEnter={(e) => { if (e.pointerType === 'mouse') engine.current?.hover(i) }} onPointerLeave={() => engine.current?.hover(-1)}
            ><span>{f.k}</span></button>
          ))}
        </div>
      </div>

      <div className="st__dock">
        <button type="button" className="st__play" aria-label={moving ? A.pause : A.play} onClick={toggle}>
          <svg viewBox="0 0 48 48" aria-hidden="true">
            <circle cx="24" cy="24" r="22" /><circle key={`${take}${playing}`} className="st__time" cx="24" cy="24" r="22" pathLength={1} />
            {moving ? <path d="M20 17v14M28 17v14" /> : <path d="M20 16.5v15l12-7.5z" />}
          </svg>
        </button>
        <p key={on}><b>{A.flows[on].k}</b><span>{A.flows[on].rows[1]}</span></p>
        <Pill href={SHOPIFY_URL}>{A.more}</Pill>
      </div>
      <small className="st__note">{labels.illustrative}</small>
    </section>
  )
}
