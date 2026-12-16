/**
 * Puts a 3D scene (three/pageScenes.ts) into a page hero. The canvas fills the hero, the scene stands on
 * the `className` frame, so the page's CSS decides its place and size.
 * Reduced motion, no WebGL or a lost context: `fallback` shows instead.
 */
import { useEffect, useRef, useState, type MouseEvent, type PointerEvent, type ReactNode } from 'react'
import { hasWebGL, isTouch, prefersReducedMotion, QA } from '../lib/scene'
import type { PageScene as Engine, PageSceneData, SceneKind, Tag } from '../three/pageScenes'
import type { WallData } from '../three/tryOnWall'

export default function PageScene({ kind, data, wall, label, className = '', tags, fallback = null, onFront }: {
  kind: SceneKind | 'wall'; data?: PageSceneData; /** for kind 'wall' */ wall?: WallData; label: string; className?: string
  /** small texts that follow the scene (wall: one over the shopper) */
  tags?: ReactNode[]; fallback?: ReactNode; onFront?: (i: number) => void
}) {
  const wrap = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const frame = useRef<HTMLDivElement>(null)
  const tagEls = useRef<(HTMLSpanElement | null)[]>([])
  const engine = useRef<(Engine & { pick?(x: number, y: number, press: boolean): boolean }) | null>(null)
  const drag = useRef<number | null>(null)
  const [mode, setMode] = useState<'wait' | 'live' | 'still'>('wait')

  useEffect(() => {
    if (prefersReducedMotion() || !hasWebGL()) { setMode('still'); return }
    const host = wrap.current!.parentElement!
    let off = false
    const clean: (() => void)[] = []
    ;(async () => {
      try {
        const make = kind === 'wall' ? (await import('../three/tryOnWall')).createTryOnWall : (await import('../three/pageScenes')).createPageScene
        if (off || !canvas.current || !frame.current) return
        const e = await (make as (o: object) => Promise<Engine>)({
          ...data, kind, wall, canvas: canvas.current, frame: frame.current,
          low: isTouch() || innerWidth < 820 || (navigator.hardwareConcurrency || 8) <= 4 || QA,
          onTags: (list: Tag[]) => list.forEach((t, i) => {
            const n = tagEls.current[i]
            if (!n) return
            n.style.transform = `translate3d(${t.x.toFixed(1)}px, ${t.y.toFixed(1)}px, 0)`
            n.style.opacity = t.show.toFixed(3)
          }),
          onFront,
          onLost: () => setMode('still'),
        })
        if (off) return e.dispose()
        engine.current = e
        const vis = new IntersectionObserver(([v]) => e.setRunning(v.isIntersecting))
        vis.observe(host)
        const size = new ResizeObserver(() => e.resize())
        size.observe(host)
        size.observe(frame.current)
        // a hero taller than the screen (phones) is first read to its end; only then the scene starts to leave
        const onScroll = () => {
          const b = host.getBoundingClientRect(), wait = Math.max(0, b.height - innerHeight)
          e.setScroll((-b.top - wait) / Math.max(1, b.height - wait))
        }
        const onMove = (ev: globalThis.PointerEvent) => {
          if (ev.pointerType === 'mouse') e.setPointer((ev.clientX / innerWidth) * 2 - 1, (ev.clientY / innerHeight) * 2 - 1)
        }
        window.addEventListener('scroll', onScroll, { passive: true })
        host.addEventListener('pointermove', onMove)
        onScroll()
        clean.push(() => vis.disconnect(), () => size.disconnect(), () => window.removeEventListener('scroll', onScroll), () => host.removeEventListener('pointermove', onMove))
        setMode('live')
      } catch (err) {
        console.error(err)
        if (!off) setMode('still')
      }
    })()
    return () => { off = true; clean.forEach((f) => f()); engine.current?.dispose(); engine.current = null }
    // the scene is built once, from the page's fixed data
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const down = (e: PointerEvent) => { drag.current = e.clientX; e.currentTarget.setPointerCapture(e.pointerId) }
  const move = (e: PointerEvent) => {
    if (drag.current === null) return
    engine.current?.drag(e.clientX - drag.current)
    drag.current = e.clientX
  }
  const up = () => { if (drag.current !== null) { drag.current = null; engine.current?.drag(0, true) } }

  if (mode === 'still') return <>{fallback}</>
  return (
    <>
      <div ref={wrap} className={`ps ps--${kind} ${mode === 'live' ? 'is-live' : ''}`} aria-hidden="true">
        <canvas ref={canvas} />
        {tags?.map((t, i) => <span key={i} className="ps__tag" ref={(n) => { tagEls.current[i] = n }}><b>{t}</b></span>)}
      </div>
      <div ref={frame} className={`ps-frame ${className}`} role="img" aria-label={label}
        {...(kind === 'runway' ? { onPointerDown: down, onPointerMove: move, onPointerUp: up, onPointerCancel: up } : {})}
        {...(kind === 'wall' ? {
          onClick: (e: MouseEvent) => { engine.current?.pick?.(e.clientX, e.clientY, true) },
          onPointerMove: (e: PointerEvent<HTMLElement>) => { e.currentTarget.style.cursor = engine.current?.pick?.(e.clientX, e.clientY, false) ? 'pointer' : '' },
        } : {})} />
    </>
  )
}
