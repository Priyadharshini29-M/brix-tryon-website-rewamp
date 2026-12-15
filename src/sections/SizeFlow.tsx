/**
 * Home "Find my size": the real size-recommendation flow as a 3D walkthrough that plays on its own.
 * SizeCards (on Home) splits the six steps over three cards, two per card, each playing its own loop.
 * SizeFlow is the same walkthrough as one large section with a step list (not on a page at the moment).
 * A 3D phone shows the shopper's side (button → details → camera permission → stand straight → scan → size);
 * beside it the body is scanned and rebuilt in 3D (three/twinVolume). Steps can be clicked; it can be paused.
 * - Without WebGL, or until the engine has loaded, a masked photo plays the same scan.
 * - Reduced motion: nothing plays; the last step shows, and each step can still be opened.
 * The person, the measurements and the size are illustrative.
 */
import { useCallback, useEffect, useRef, useState } from 'react'
import { gsap, ScrollTrigger } from '../lib/gsap'
import { hasWebGL, isTouch, prefersReducedMotion, QA } from '../lib/scene'
import { useReveals } from '../lib/useReveals'
import { lookBySlug } from '../data/content'
import { sizeFlow as S } from '../data/home'
import { labels } from '../data/common'
import { Title, Pill } from './Flow'
import type { Twin } from '../three/twinVolume'

const LOOK = lookBySlug(S.look)
const BUTTON = 0, DETAILS = 1, CAMERA = 2, STAND = 3, SCAN = 4, SIZE = 5
/** seconds each step stays on */
const SECONDS = [3, 7, 3.2, 3.8, 7.5, 5.5]
/** when each detail gets filled in, as a share of the details step: 4 fields, shape, fit, continue */
const FILL_AT = [0.07, 0.19, 0.31, 0.43, 0.57, 0.72, 0.88]

const clamp01 = (v: number) => Math.min(1, Math.max(0, v))
const seg = (p: number, a: number, b: number) => clamp01((p - a) / (b - a))
const ease = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2)

/** small moments inside a step: how many details are filled, the button press, the pose locking in */
const subOf = (step: number, p: number) =>
  step === DETAILS ? FILL_AT.filter((a) => p >= a).length
    : step === BUTTON || step === CAMERA ? (p > 0.72 ? 1 : 0)
      : step === STAND ? (p > 0.5 ? 1 : 0)
        : 0

const SHAPES: Record<string, string> = {
  Hourglass: 'M6 3h12c0 6-4 8-4 13s5 7 5 13H5c0-6 5-8 5-13S6 9 6 3Z',
  Pear: 'M8 3h8c0 6-1 8 0 12s4 8 4 14H4c0-6 3-10 4-14s0-6 0-12Z',
  Straight: 'M7 3h10c-.6 9-.6 17 0 26H7c.6-9 .6-17 0-26Z',
  Round: 'M8 3h8c1 4 5 7 5 14s-3 9-4 12H7c-1-3-4-5-4-12S7 7 8 3Z',
}

/**
 * The player: clock, 3D body and controls. Loops over the steps from…to.
 * `body` loads the 3D body (only the scan needs it). `root` gets --sp, the progress inside the current step.
 */
function useSizePlayer<T extends HTMLElement>(from = BUTTON, to = SIZE, body = true) {
  const root = useRef<T>(null)
  const stage = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const frame = useRef<HTMLDivElement>(null)
  const tags = useRef<(HTMLSpanElement | null)[]>([])
  const engine = useRef<Twin | null>(null)
  const clock = useRef({ step: from, t: 0, seen: false, playing: true })
  const [step, setStep] = useState(from)
  const [sub, setSub] = useState(0)
  const [pct, setPct] = useState(0)
  const [playing, setPlaying] = useState(true)
  const [live, setLive] = useState(false)

  /** paints the current moment of the clock */
  const paint = useCallback(() => {
    const { step: s, t } = clock.current
    const p = clamp01(t / SECONDS[s])
    const form = s < SCAN ? 0 : s > SCAN ? 1 : ease(seg(p, 0.04, 0.5))
    const measure = s === SCAN ? seg(p, 0.5, 0.64) : s > SCAN ? 1 - seg(p, 0, 0.08) : 0
    const turn = s === SCAN ? ease(seg(p, 0.58, 1)) : 0
    engine.current?.set({ form, measure, turn })
    stage.current?.style.setProperty('--form', form.toFixed(4))
    stage.current?.style.setProperty('--measure', measure.toFixed(3))
    root.current?.style.setProperty('--sp', p.toFixed(4))
    setPct(Math.round(form * 100))
    setStep(s)
    setSub(subOf(s, p))
  }, [])

  // the clock: runs only while the section is on screen
  useEffect(() => {
    const c = clock.current
    if (prefersReducedMotion()) {
      c.step = to
      c.t = SECONDS[to]
      c.playing = false
      setPlaying(false)
      paint()
      return
    }
    const tick = (_: number, delta: number) => {
      if (!c.seen || !c.playing) return
      c.t += Math.min(delta, 100) / 1000
      if (c.t >= SECONDS[c.step]) { c.step = c.step >= to ? from : c.step + 1; c.t = 0 }
      paint()
    }
    gsap.ticker.add(tick)
    const io = new IntersectionObserver(([e]) => { c.seen = e.isIntersecting }, { threshold: 0.35 })
    io.observe(stage.current!)
    return () => { gsap.ticker.remove(tick); io.disconnect() }
  }, [paint, from, to])

  // load the 3D body as the section approaches
  useEffect(() => {
    if (!body || prefersReducedMotion() || !hasWebGL()) return
    const el = root.current!
    let off = false
    let vis: IntersectionObserver | undefined
    const onResize = () => engine.current?.resize()
    const near = new IntersectionObserver(async ([e]) => {
      if (!e.isIntersecting) return
      near.disconnect()
      try {
        const { createTwin } = await import('../three/twinVolume')
        if (off || !canvas.current || !frame.current) return
        const low = isTouch() || innerWidth < 820 || (navigator.hardwareConcurrency || 8) <= 4 || QA
        const t = await createTwin({
          canvas: canvas.current, frame: frame.current, looks: [LOOK.tryonHd], quality: low ? 'low' : 'high',
          onLabels: (pts) => pts.forEach((q, i) => {
            const n = tags.current[i]
            if (n) n.style.transform = `translate3d(${q.x.toFixed(1)}px, ${q.y.toFixed(1)}px, 0)`
          }),
          onLost: () => setLive(false),
        })
        if (off) return t.dispose()
        engine.current = t
        vis = new IntersectionObserver(([v]) => t.setRunning(v.isIntersecting))
        vis.observe(el)
        window.addEventListener('resize', onResize)
        ScrollTrigger.addEventListener('refresh', onResize)
        paint()
        setLive(true)
      } catch { /* the masked photo keeps playing the scan */ }
    }, { rootMargin: '100% 0px' })
    near.observe(el)
    return () => {
      off = true
      near.disconnect()
      vis?.disconnect()
      window.removeEventListener('resize', onResize)
      ScrollTrigger.removeEventListener('refresh', onResize)
      engine.current?.dispose()
      engine.current = null
    }
  }, [paint, body])

  const go = (i: number) => {
    const c = clock.current
    c.step = i
    // paused (or reduced motion): show the step finished, as nothing will play it
    c.t = c.playing ? 0 : SECONDS[i] * (i === SCAN ? 0.66 : 0.99)
    paint()
  }
  const toggle = () => { clock.current.playing = !clock.current.playing; setPlaying(clock.current.playing) }

  return { root, stage, canvas, frame, tags, step, sub, pct, playing, live, body, go, toggle }
}

/** The 3D stage: the phone, the body being scanned and the answer. */
function SizeStage({ player }: { player: ReturnType<typeof useSizePlayer<HTMLElement>> | ReturnType<typeof useSizePlayer<HTMLDivElement>> }) {
  const { stage, canvas, frame, tags, step, sub, pct, playing, live, body, toggle } = player
  const U = S.ui
  const filled = step > DETAILS ? FILL_AT.length : step === DETAILS ? sub : 0
  const straight = step === SCAN || (step === STAND && sub > 0)
  const screen = step === SCAN ? STAND : step // the camera stays open during the scan
  const ui = (i: number, extra = '') => `sz__ui ${extra} ${screen === i ? 'is-on' : ''}`

  return (
          <div className={`sz__stage ${live ? 'is-live' : ''}`} data-step={step} ref={stage}>
            <div className="sz__scene" aria-hidden="true">
              {body && <>
              <div className="sz__floor"><i /><i /><i /></div>
              <div className="sz__fig" ref={frame}>
                <img className="sz__ghost" src={LOOK.tryonHd} alt="" width={848} height={1264} loading="lazy" draggable={false} />
                <img className="sz__body" src={LOOK.tryonHd} alt="" width={848} height={1264} loading="lazy" draggable={false} />
              </div>
              <span className="sz__beam" />
              <canvas className="sz__canvas" ref={canvas} />
              <div className="sz__tags">
                {S.measures.map(([k, v], i) => (
                  <span key={k} ref={(n) => { tags.current[i] = n }} className="sz__tag"><i /><b>{k}</b> {v}</span>
                ))}
              </div>
              </>}

              <div className="sz__phone">
                <div className="sz__screen">
                  <span className="sz__island" />

                  {/* 1. product page */}
                  <div className={ui(BUTTON)}>
                    <p className="sz__store">{U.store}</p>
                    <div className="sz__prod"><img src={LOOK.garment} alt="" width={424} height={636} loading="lazy" draggable={false} /></div>
                    <p className="sz__name">{LOOK.title}</p>
                    <div className="sz__sizes">{S.sizes.map((z) => <i key={z}>{z}</i>)}</div>
                    <span className={`sz__btn sz__btn--find ${step === BUTTON && sub ? 'is-tap' : ''}`}>{U.find}<u className="sz__tap" /></span>
                    <span className="sz__btn sz__btn--ghost">{U.add}</span>
                  </div>

                  {/* 2. details */}
                  <div className={ui(DETAILS)}>
                    <p className="sz__h">{U.details}</p>
                    <div className="sz__fields">
                      {S.fields.map(([k, v, unit, f], i) => (
                        <div key={k} className={`sz__field ${filled > i ? 'is-in' : ''}`} style={{ ['--f' as string]: f }}>
                          <span>{k}</span><b>{v}<small>{unit}</small></b><i />
                        </div>
                      ))}
                    </div>
                    <p className="sz__k">{U.shape}</p>
                    <div className="sz__shapes">
                      {Object.entries(SHAPES).map(([k, d]) => (
                        <span key={k} className={filled > 4 && k === S.shape ? 'is-on' : ''}><svg viewBox="0 0 24 32"><path d={d} /></svg>{k}</span>
                      ))}
                    </div>
                    <p className="sz__k">{U.fit}</p>
                    <div className="sz__fits">{S.fits.map((k) => <span key={k} className={filled > 5 && k === S.fit ? 'is-on' : ''}>{k}</span>)}</div>
                    <span className={`sz__btn ${filled > 6 ? 'is-tap' : filled > 5 ? '' : 'is-off'}`}>{U.next}<u className="sz__tap" /></span>
                  </div>

                  {/* 3. camera permission */}
                  <div className={ui(CAMERA, 'sz__ui--cam')}>
                    <svg className="sz__camicon" viewBox="0 0 48 48"><path d="M6 15h8l4-6h12l4 6h8v24H6z" /><circle cx="24" cy="26" r="8" /></svg>
                    <div className="sz__ask">
                      <b>{U.ask}</b><p>{U.askWhy}</p>
                      <div><span>{U.deny}</span><span className={step === CAMERA && sub ? 'is-tap' : ''}>{U.allow}<u className="sz__tap" /></span></div>
                    </div>
                  </div>

                  {/* 4 + 5. live camera: line up, then the scan */}
                  <div className={ui(STAND, `sz__ui--view ${straight ? 'is-straight' : ''} ${step === SCAN ? 'is-scan' : ''}`)}>
                    <img src={LOOK.tryon} alt="" width={424} height={632} loading="lazy" draggable={false} />
                    <span className="sz__guide"><i /><i /><i /><i /></span>
                    <span className="sz__axis" />
                    <span className="sz__line" />
                    <span className="sz__chip">{step === SCAN ? (pct < 100 ? U.scanning(pct) : U.scanned) : straight ? U.hold : U.stand}</span>
                  </div>

                  {/* 6. the size */}
                  <div className={ui(SIZE, 'sz__ui--size')}>
                    <p className="sz__k">{U.yours}</p>
                    <strong>{S.size}</strong>
                    <div className="sz__sizes">{S.sizes.map((z) => <i key={z} className={z === S.size ? 'is-on' : ''}>{z}</i>)}</div>
                    <dl>{S.measures.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
                    <span className="sz__btn">{U.addSize(S.size)}</span>
                  </div>
                </div>
              </div>

              {body && <div className="sz__card">
                <span>{U.best}</span><strong>{S.size}</strong><p>{U.why}</p>
              </div>}
            </div>

            <p className="sz__note">{labels.illustrative}</p>
            <button type="button" className="sz__pause" onClick={toggle} aria-label={playing ? U.pause : U.play}>
              <svg viewBox="0 0 16 16" aria-hidden="true">{playing ? <path d="M4 3h3v10H4zM9 3h3v10H9z" /> : <path d="M5 3v10l8-5z" />}</svg>
            </button>
          </div>
  )
}

type CardCopy = (typeof S.cards)[number]

/** One card: plays its own steps, with the step name and progress on top. */
function SizeCard({ card }: { card: CardCopy }) {
  const body = card.to >= SCAN
  const player = useSizePlayer<HTMLDivElement>(card.from, card.to, body)
  const { step } = player
  const own = S.steps.slice(card.from, card.to + 1)
  return (
    <article className="pt-card reveal">
      <div className={`pt-card__img sz-card ${body ? '' : 'sz-card--phone'}`} ref={player.root}>
        <div className="sz-card__cap" aria-hidden="true">
          <p><span>{step + 1}</span>{S.steps[step].k}</p>
          <div>{own.map((s, i) => <i key={s.k} className={card.from + i < step ? 'is-done' : card.from + i === step ? 'is-on' : ''} />)}</div>
        </div>
        <SizeStage player={player} />
      </div>
      <h3>{card.k}</h3>
      <p>{card.t}</p>
    </article>
  )
}

/** Home: how size recommendation works, in three animated cards. */
export function SizeCards() {
  const root = useRef<HTMLElement>(null)
  useReveals(root)
  return (
    <section id="products" className="pt-cards" ref={root} aria-labelledby="size-cards-h">
      <div className="wrap">
        <Title id="size-cards-h" pre={S.title.pre} em={S.title.em} />
        <div className="pt-cards__grid">{S.cards.map((c) => <SizeCard key={c.k} card={c} />)}</div>
        <div className="pt-center reveal"><Pill to="/solutions#size-recommendation">{S.more}</Pill></div>
      </div>
    </section>
  )
}

export default function SizeFlow() {
  const player = useSizePlayer<HTMLElement>()
  const { root, step, go } = player
  useReveals(root)
  return (
    <section id="find-my-size" className="sz light" ref={root} aria-labelledby="sz-h">
      <div className="wrap">
        <Title id="sz-h" pre={S.title.pre} em={S.title.em} />
        <p className="sz__lead reveal">{S.text}</p>

        <div className="sz__grid">
          <ol className="sz__steps">
            {S.steps.map((s, i) => (
              <li key={s.k} className={i === step ? 'is-on' : ''}>
                <button type="button" onClick={() => go(i)} aria-current={i === step ? 'step' : undefined}>
                  <span className="sz__n" aria-hidden="true">{i < step ? '✓' : i + 1}</span>
                  <span><b>{s.k}</b><em>{s.t}</em></span>
                </button>
              </li>
            ))}
          </ol>
          <SizeStage player={player} />
        </div>

        <div className="pt-center reveal"><Pill to="/solutions#size-recommendation">{labels.explore}</Pill></div>
      </div>
    </section>
  )
}
