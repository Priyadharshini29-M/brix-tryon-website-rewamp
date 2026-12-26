import { useEffect, useRef } from 'react'
import { useAccess } from '../lib/useAccess'
import LeadForm from './LeadForm'
import { stopScroll, startScroll } from '../lib/smooth'
import { demoModal as M } from '../data/common'

export default function AccessModal() {
  const { open, hide, preset } = useAccess()
  const card = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!open) return
    stopScroll()
    const prev = document.activeElement as HTMLElement | null
    card.current?.querySelector<HTMLElement>('input[name="firstName"]')?.focus()
    const key = (e: KeyboardEvent) => e.key === 'Escape' && hide()
    window.addEventListener('keydown', key)
    return () => { window.removeEventListener('keydown', key); startScroll(); prev?.focus?.() }
  }, [open, hide])
  return (
    <div className="modal" data-open={open} role="dialog" aria-modal="true" aria-label={M.label} aria-hidden={!open} onMouseDown={(e) => e.target === e.currentTarget && hide()}>
      <div className="modal__card" ref={card} style={{ position: 'relative' }} data-lenis-prevent>
        <button className="modal__close" onClick={hide} aria-label={M.close}>×</button>
        <h2 className="h3" style={{ margin: '0 0 22px' }}>{M.label}</h2>
        {open && <LeadForm id="modal" preset={preset} compact key={preset.join()} />}
      </div>
    </div>
  )
}
