import type { KeyboardEvent, ReactNode } from 'react'

export type TabItem = { id: string; label: ReactNode; badge?: ReactNode }

/** Accessible tablist (roving tabindex + arrow keys). Caller renders role="tabpanel" with id `${idBase}-panel`. */
export default function Tabs({ idBase, label, items, value, onChange, className = '' }: { idBase: string; label: string; items: TabItem[]; value: string; onChange: (id: string) => void; className?: string }) {
  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const i = items.findIndex((t) => t.id === value)
    let n = i
    if (e.key === 'ArrowRight') n = (i + 1) % items.length
    else if (e.key === 'ArrowLeft') n = (i - 1 + items.length) % items.length
    else if (e.key === 'Home') n = 0
    else if (e.key === 'End') n = items.length - 1
    else return
    e.preventDefault()
    onChange(items[n].id)
    requestAnimationFrame(() => document.getElementById(`${idBase}-tab-${items[n].id}`)?.focus())
  }
  return (
    <div className={`tabs ${className}`} role="tablist" aria-label={label} onKeyDown={onKey}>
      {items.map((t) => (
        <button key={t.id} type="button" role="tab" id={`${idBase}-tab-${t.id}`} aria-selected={t.id === value} aria-controls={`${idBase}-panel`} tabIndex={t.id === value ? 0 : -1} className="tabs__tab" onClick={() => onChange(t.id)}>
          <span>{t.label}</span>{t.badge != null && <span className="tabs__badge mono">{t.badge}</span>}
        </button>
      ))}
    </div>
  )
}
