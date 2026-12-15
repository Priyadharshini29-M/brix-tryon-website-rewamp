import { useEffect, useRef } from 'react'
import { gsap } from '../lib/gsap'
import { isTouch } from '../lib/scene'

/** Dot cursor + magnetic buttons. Disabled on touch devices. */
export default function Cursor() {
  const el = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (isTouch()) return
    const dot = el.current!
    const x = gsap.quickTo(dot, 'x', { duration: 0.25, ease: 'power3' })
    const y = gsap.quickTo(dot, 'y', { duration: 0.25, ease: 'power3' })
    let magnet: HTMLElement | null = null
    const move = (e: PointerEvent) => {
      dot.classList.add('is-on')
      x(e.clientX); y(e.clientY)
      const t = e.target as HTMLElement
      const link = t.closest?.('a,button,[data-hover]')
      dot.classList.toggle('is-link', !!link && !link.matches('.st__cards button')) // stays small over the AI Studio products
      dot.classList.toggle('is-grab', document.body.dataset.cursor === 'grab')
      const m = t.closest?.('[data-magnetic]') as HTMLElement | null
      if (m) {
        const r = m.getBoundingClientRect()
        gsap.to(m, { x: (e.clientX - (r.left + r.width / 2)) * 0.22, y: (e.clientY - (r.top + r.height / 2)) * 0.3, duration: 0.4, ease: 'power3' })
      }
      if (magnet && magnet !== m) gsap.to(magnet, { x: 0, y: 0, duration: 0.7, ease: 'elastic.out(1,.5)' })
      magnet = m
    }
    const leave = () => dot.classList.remove('is-on')
    window.addEventListener('pointermove', move, { passive: true })
    document.addEventListener('pointerleave', leave)
    return () => { window.removeEventListener('pointermove', move); document.removeEventListener('pointerleave', leave) }
  }, [])
  return <div ref={el} className="cursor" aria-hidden="true" />
}
