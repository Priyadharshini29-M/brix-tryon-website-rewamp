/**
 * Solutions "3D Digital Twin": the real 3D twin (three/twinVolume.ts) playing by itself in a card:
 * scan → measure → change outfits → turn. Drag to turn it. Without WebGL or with reduced motion the illustration stays.
 */
import { useEffect, useRef, useState } from 'react'
import { gsap } from '../lib/gsap'
import { hasWebGL, isTouch, prefersReducedMotion, QA } from '../lib/scene'
import { lookBySlug } from '../data/content'
import { twin as T } from '../data/home'
import type { Twin } from '../three/twinVolume'

export default function TwinCard({ still, alt, note }: { still: string; alt: string; note: string }) {
  const root = useRef<HTMLElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const frame = useRef<HTMLDivElement>(null)
  const labels = useRef<(HTMLSpanElement | null)[]>([])
  const [mode, setMode] = useState<'wait' | 'live' | 'still'>('wait')

  useEffect(() => {
    if (prefersReducedMotion() || !hasWebGL()) { setMode('still'); return }
    const el = root.current!
    let off = false
    let engine: Twin | undefined
    const clean: (() => void)[] = []
    const near = new IntersectionObserver(async ([e]) => {
      if (!e.isIntersecting) return
      near.disconnect()
      try {
        const { createTwin } = await import('../three/twinVolume')
        if (off || !canvas.current || !frame.current) return
        const low = isTouch() || innerWidth < 820 || (navigator.hardwareConcurrency || 8) <= 4 || QA
        const t = await createTwin({
          canvas: canvas.current, frame: frame.current, looks: T.looks.map((l) => lookBySlug(l.slug).tryonHd), quality: low ? 'low' : 'high',
          onLabels: (pts) => pts.forEach((p, i) => {
            const n = labels.current[i]
            if (n) n.style.transform = `translate3d(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px, 0)`
          }),
          onLost: () => setMode('still'),
        })
        if (off) return t.dispose()
        engine = t
        const s = { form: 0, measure: 0, look: 0, turn: 0 }
        const tl = gsap.timeline({ repeat: -1, paused: true, onUpdate: () => { t.set(s); el.style.setProperty('--measure', s.measure.toFixed(3)) } })
        tl.to(s, { form: 1, duration: 2.4, ease: 'power2.inOut' })
          .to(s, { measure: 1, duration: 0.8 }, '+=0.2')
          .to(s, { measure: 0, duration: 0.6 }, '+=2')
          .to(s, { look: 1, duration: 1.4, ease: 'power2.inOut' })
          .to(s, { look: 2, duration: 1.4, ease: 'power2.inOut' }, '+=1.4')
          .to(s, { turn: 1, duration: 4, ease: 'power1.inOut' }, '+=0.6')
          .to(s, { form: 0, duration: 1.4, ease: 'power2.in' }, '+=0.6')
        const vis = new IntersectionObserver(([v]) => { t.setRunning(v.isIntersecting); tl.paused(!v.isIntersecting) })
        vis.observe(el)
        const size = new ResizeObserver(() => t.resize())
        size.observe(el)
        clean.push(() => tl.kill(), () => vis.disconnect(), () => size.disconnect())
        setMode('live')
      } catch (err) {
        console.error(err)
        if (!off) setMode('still')
      }
    }, { rootMargin: '80% 0px' })
    near.observe(el)
    return () => { off = true; near.disconnect(); clean.forEach((f) => f()); engine?.dispose() }
  }, [])

  return (
    <figure className={`pt-sol__art tc tc--${mode}`} ref={root}>
      <img src={still} alt={mode === 'live' ? '' : alt} width={1000} height={1250} loading="lazy" />
      {mode !== 'still' && (
        <div className="tc__live">
          <div className="tc__frame" ref={frame} />
          <canvas ref={canvas} role="img" aria-label={T.canvasLabel} />
          <div className="tc__labels" aria-hidden="true">
            {T.labels.map(([k, v], i) => <span key={k} ref={(n) => { labels.current[i] = n }}><i /><b>{k}</b> {v}</span>)}
          </div>
        </div>
      )}
      <figcaption className="mono">{note}</figcaption>
    </figure>
  )
}
