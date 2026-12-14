/**
 * Accessories try-on preview (coming soon): a real try-on photo with 3D accessories the visitor can
 * put on and take off. The 3D engine loads as the card nears the screen; without WebGL the photo stays.
 */
import { useEffect, useRef, useState, type ReactNode, type PointerEvent } from 'react'
import { hasWebGL, prefersReducedMotion } from '../lib/scene'
import type { Accessories, AccessoryId } from '../three/accessories'

const ITEMS: { id: AccessoryId; name: string; icon: ReactNode }[] = [
  { id: 'sunglasses', name: 'Aviators', icon: <><ellipse cx="7" cy="12" rx="4" ry="3.2" /><ellipse cx="17" cy="12" rx="4" ry="3.2" /><path d="M11 11.5c.6-.6 1.4-.6 2 0" /></> },
  { id: 'earrings', name: 'Gold hoops', icon: <><circle cx="12" cy="12" r="5" /><path d="M12 4v3" /></> },
  { id: 'necklace', name: 'Emerald pendant', icon: <><path d="M5 4c1 7 4 10 7 10s6-3 7-10" /><path d="m12 14 2.2 3-2.2 3-2.2-3z" /></> },
  { id: 'watch', name: 'Steel watch', icon: <><circle cx="12" cy="12" r="5" /><path d="M9 7 10 3h4l1 4M9 17l1 4h4l1-4M12 10v2l1.4 1" /></> },
]
const PHOTO = '/assets/img/examples/brix-try-on-skirt.webp'
// the card shows this part of the 848×1264 photo
const CROP = { x: 130, y: 80, w: 624, h: 780 }

export default function AccessoryStudio() {
  const root = useRef<HTMLElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const engine = useRef<Accessories | null>(null)
  const touched = useRef(false)
  const [live, setLive] = useState(false)
  const [on, setOn] = useState<Record<AccessoryId, boolean>>({ sunglasses: false, earrings: false, necklace: false, watch: false })

  useEffect(() => { engine.current?.set(on) }, [on])

  useEffect(() => {
    const el = root.current!
    if (!hasWebGL()) return
    let off = false
    let vis: IntersectionObserver | undefined
    const timers: number[] = []
    const near = new IntersectionObserver(async ([e]) => {
      if (!e.isIntersecting) return
      near.disconnect()
      try {
        const { createAccessories } = await import('../three/accessories')
        if (off || !canvas.current) return
        const a = await createAccessories({ canvas: canvas.current, onLost: () => setLive(false) })
        if (off) return a.dispose()
        engine.current = a
        setLive(true)
        vis = new IntersectionObserver(([v]) => {
          a.setRunning(v.isIntersecting)
          // first time in view: put the pieces on one by one
          if (v.isIntersecting && !touched.current && !timers.length) {
            if (prefersReducedMotion()) { setOn({ sunglasses: true, earrings: true, necklace: true, watch: true }); return }
            ITEMS.forEach((it, i) => timers.push(window.setTimeout(() => {
              if (!touched.current) setOn((o) => ({ ...o, [it.id]: true }))
            }, 500 + i * 650)))
          }
        }, { threshold: 0.35 })
        vis.observe(el)
      } catch { /* the photo stays */ }
    }, { rootMargin: '60% 0px' })
    near.observe(el)
    const r = () => engine.current?.resize()
    window.addEventListener('resize', r)
    return () => {
      off = true
      near.disconnect(); vis?.disconnect(); timers.forEach(clearTimeout)
      window.removeEventListener('resize', r)
      engine.current?.dispose(); engine.current = null
    }
  }, [])

  const move = (e: PointerEvent) => {
    const b = e.currentTarget.getBoundingClientRect()
    engine.current?.pointer(((e.clientX - b.left) / b.width) * 2 - 1, ((e.clientY - b.top) / b.height) * 2 - 1)
  }
  const toggle = (id: AccessoryId) => { touched.current = true; setOn((o) => ({ ...o, [id]: !o[id] })) }
  const count = Object.values(on).filter(Boolean).length

  return (
    <figure ref={root} className={`acc ${live ? 'is-live' : ''}`}>
      <div className="acc__stage" onPointerMove={move} onPointerLeave={() => engine.current?.pointer(0, 0)}>
        <img
          className="acc__photo" src={PHOTO} alt="A shopper in a cream top and pleated skirt" loading="lazy" width={848} height={1264}
          style={{ width: `${(848 / CROP.w) * 100}%`, left: `${(-CROP.x / CROP.w) * 100}%`, top: `${(-CROP.y / CROP.h) * 100}%` }}
        />
        <canvas ref={canvas} className="acc__canvas" aria-hidden="true" />
        <p className="acc__count mono" aria-live="polite">{live ? `${count} of ${ITEMS.length} on` : 'Accessories try-on'}</p>
      </div>
      <div className="acc__chips" role="group" aria-label="Accessories to try on">
        {ITEMS.map((it) => (
          <button key={it.id} type="button" className={`acc__chip ${on[it.id] ? 'is-on' : ''}`} aria-pressed={on[it.id]} disabled={!live} onClick={() => toggle(it.id)}>
            <svg viewBox="0 0 24 24" aria-hidden="true">{it.icon}</svg>
            <span>{it.name}</span>
          </button>
        ))}
      </div>
      <figcaption className="mono">Coming soon · 3D preview, illustrative</figcaption>
    </figure>
  )
}
