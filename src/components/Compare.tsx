import { useState } from 'react'

export default function Compare({ before, after, beforeLabel = 'Product photo', afterLabel = 'On you' }: { before: string; after: string; beforeLabel?: string; afterLabel?: string }) {
  const [pos, setPos] = useState(50)
  return (
    <div className="compare" style={{ ['--pos' as string]: `${pos}%` }} data-hover>
      <img src={after} alt={afterLabel} draggable={false} />
      <img className="compare__top" src={before} alt={beforeLabel} draggable={false} />
      <span className="compare__handle" />
      <span className="compare__tag compare__tag--l mono">{afterLabel}</span>
      <span className="compare__tag compare__tag--r mono">{beforeLabel}</span>
      <input type="range" min={0} max={100} value={pos} onChange={(e) => setPos(+e.target.value)} aria-label="Compare product photo and try-on result" />
    </div>
  )
}
