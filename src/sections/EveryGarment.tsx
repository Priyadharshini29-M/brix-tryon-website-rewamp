/**
 * Home, "Every garment": a woman and a man in the centre being dressed, look after look (owner's reference,
 * 2026-12-15: a product page where the next jacket flies onto the model and becomes the worn one).
 * Her garments wait on the left and his on the right. The next one flies in, grows to life size and melts into
 * the try-on photo, the name rolls over, and the queue moves up. Any waiting garment can be clicked.
 * img/garments/*.png are cut from the product photos and share the 848×1264 frame of img/cutouts-hd, so a garment
 * at "scale 1, no offset" lies exactly on the model. Plays while in view; reduced motion: no autoplay, no flight.
 */
import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { Link } from 'react-router-dom'
import { prefersReducedMotion } from '../lib/scene'
import { useReveals } from '../lib/useReveals'
import { lookBySlug, type Look } from '../data/content'
import { everyGarment as E } from '../data/home'
import { Title } from './Flow'

const SIDES = [
  ['jumpsuit', 'partywear', 'crop-top', 'sharara', 'bridal-gown'].map(lookBySlug),
  ['cargo-pants', 'casualwear', 'sportswear', 'veshti', 'suit'].map(lookBySlug),
]
const SECONDS = 2.5
const TILES = 72
type Turn = { on: number; last: number }

function Side({ looks, who, turn, pick }: { looks: Look[]; who: 0 | 1; turn: Turn; pick: (i: number) => void }) {
  const { on, last } = turn
  return (
    <div className={`eg__side eg__side--${who}`}>
      <div className="eg__model">
        {looks.map((l, i) => (
          <img key={l.slug} loading="lazy" className={i === on ? 'is-on' : i === last ? 'is-last' : ''} src={l.tryonHd} alt={i === on ? E.alt(l.title) : ''} aria-hidden={i !== on} width={848} height={1264} decoding="async" draggable={false} />
        ))}
      </div>
      {looks.map((l, i) => {
        const pos = (i - on + looks.length) % looks.length // 0 = being worn, 1 and 2 = waiting, the rest are out of sight
        const waiting = pos === 1 || pos === 2
        return (
          <button key={l.slug} type="button" className={`eg__garment eg__garment--${pos}`} aria-label={E.try(l.title)} aria-hidden={!waiting} tabIndex={waiting ? 0 : -1} onClick={() => pick(i)}>
            <img loading="lazy" src={`/assets/img/garments/${l.slug}.png`} alt="" width={848} height={1264} decoding="async" draggable={false} />
          </button>
        )
      })}
      <p className="eg__name"><small>{E.who[who]}</small><span key={on}><b>{looks[on].title.replace(/^Men's /, '')}</b></span><em key={`s${on}`}>{E.size(looks[on].size)}</em></p>
    </div>
  )
}

export default function EveryGarment() {
  const root = useRef<HTMLElement>(null)
  useReveals(root)
  const [turns, setTurns] = useState<Turn[]>([{ on: 0, last: -1 }, { on: 0, last: -1 }])
  const [auto, setAuto] = useState(true)
  const [view, setView] = useState<'static' | 'covered' | 'open'>('static') // static: prerendered or reduced motion
  const [seen, setSeen] = useState(false)
  const go = (side: number, to: (t: Turn) => number) => setTurns((ts) => ts.map((t, k) => { const i = to(t); return k !== side || i === t.on ? t : { on: i, last: t.on } }))

  useEffect(() => {
    if (prefersReducedMotion()) { setAuto(false); return }
    setView('covered')
    const io = new IntersectionObserver(([e]) => { setSeen(e.isIntersecting); if (e.isIntersecting) setView('open') }, { threshold: 0.35 })
    io.observe(root.current!)
    return () => io.disconnect()
  }, [])

  const playing = auto && seen
  useEffect(() => {
    if (!playing) return
    // she changes first, he follows
    let him = 0
    const next = (side: number) => (t: Turn) => (t.on + 1) % SIDES[side].length
    const t = setInterval(() => { go(0, next(0)); him = window.setTimeout(() => go(1, next(1)), 550) }, SECONDS * 1000)
    return () => { clearInterval(t); clearTimeout(him) }
  }, [playing])

  return (
    <section id="every-garment" ref={root} className="eg light" aria-labelledby="every-garment-h">
      <header className="eg__head">
        <p className="lv-kicker mono reveal">{E.kicker}</p>
        <Title id="every-garment-h" pre={E.title.pre} em={E.title.em} />
      </header>
      <div className="eg__scene">
        {SIDES.map((looks, k) => <Side key={k} looks={looks} who={k as 0 | 1} turn={turns[k]} pick={(i) => { setAuto(false); go(k, () => i) }} />)}
        {view !== 'static' && (
          <div className={`eg__tiles ${view === 'open' ? 'is-open' : ''}`} aria-hidden="true">
            {Array.from({ length: TILES }, (_, i) => <i key={i} style={{ ['--d']: `${((i * 41) % TILES) / TILES}s` } as CSSProperties} />)}
          </div>
        )}
      </div>
      <footer className="eg__foot">
        <p>{E.text}</p>
        <button type="button" aria-label={auto ? E.pause : E.play} onClick={() => setAuto(!auto)}>
          <svg viewBox="0 0 24 24" aria-hidden="true">{auto ? <path d="M8 6v12M16 6v12" /> : <path d="M8 5.5v13l11-6.5z" />}</svg>
        </button>
        <div><Link className="link-arrow" to="/solutions#gallery">{E.more} →</Link><small>{E.note}</small></div>
      </footer>
    </section>
  )
}
