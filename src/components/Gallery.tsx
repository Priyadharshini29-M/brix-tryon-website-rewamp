import { useRef, useState } from 'react'
import Compare from './Compare'
import { looks, categories } from '../data/content'
import { liveExamples as LX } from '../data/solutions'

/** Filterable garment / shopper / result gallery (was the Examples page). */
export default function Gallery() {
  const [cat, setCat] = useState('All')
  const [open, setOpen] = useState<string | null>(null)
  const list = looks.filter((l) => cat === 'All' || l.category === cat)
  const row = useRef<HTMLDivElement>(null)
  const go = (d: 1 | -1) => { const el = row.current; if (el) el.scrollBy({ left: d * el.clientWidth * 0.8, behavior: 'smooth' }) }
  return (
    <>
      <div className="ex__filters" role="group" aria-label="Filter by category">
        {categories.map((c) => (<button key={c} className={c === cat ? 'is-on' : ''} aria-pressed={c === cat} onClick={() => { setCat(c); row.current?.scrollTo({ left: 0 }) }}>{c}</button>))}
        <span className="ex__nav">
          <button type="button" onClick={() => go(-1)} aria-label="Previous looks">←</button>
          <button type="button" onClick={() => go(1)} aria-label="Next looks">→</button>
        </span>
      </div>
      <div className="ex__grid" ref={row}>
        {list.map((l) => (
          <article key={l.slug} className="ex__card">
            {open === l.slug ? <Compare before={l.garment} after={l.tryon} /> : (
              <button className="ex__thumb" onClick={() => setOpen(l.slug)} aria-label={`Compare ${l.title}`} data-hover>
                <img src={l.tryon} alt={`${l.title} try-on result`} loading="lazy" />
                <span className="mono">Compare</span>
              </button>
            )}
            <div className="ex__meta"><div><h3 className="h3">{l.title}</h3><p className="mono muted">{l.category}</p></div><span className="catalogue__size mono">{LX.size(l.size)}</span></div>
          </article>
        ))}
      </div>
      <p className="mono muted" style={{ marginTop: 28 }}>{LX.photoNote}</p>
    </>
  )
}
