import { useRef, useState } from 'react'
import { faq } from '../data/content'
import { Line } from '../components/Ui'
import { useReveals } from '../lib/useReveals'

export function FaqList({ items = faq }: { items?: typeof faq } = {}) {
  const [open, setOpen] = useState<number | null>(0)
  return (
    <div className="faq__list">
      {items.map((f, i) => (
        <div key={f.q} className={`faq__item ${open === i ? 'is-open' : ''}`}>
          <h3>
            <button id={`faq-b-${i}`} aria-expanded={open === i} aria-controls={`faq-p-${i}`} onClick={() => setOpen(open === i ? null : i)}>
              <span>{f.q}</span><i aria-hidden="true" />
            </button>
          </h3>
          <div id={`faq-p-${i}`} role="region" aria-labelledby={`faq-b-${i}`} className="faq__panel"><div><p>{f.a}</p></div></div>
        </div>
      ))}
    </div>
  )
}

export default function Faq() {
  const root = useRef<HTMLElement>(null)
  useReveals(root)
  return (
    <section id="faq" className="section faq light band-top band-bottom" ref={root}>
      <div className="wrap faq__grid">
        <div>
          <p className="eyebrow reveal"><span className="dot" />FAQ</p>
          <h2 className="h2" data-split><Line>Questions,</Line><Line><em>answered.</em></Line></h2>
        </div>
        <FaqList />
      </div>
    </section>
  )
}
