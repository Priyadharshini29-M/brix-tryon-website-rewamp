/**
 * Home: Brix on the shopper's phone. A 3D phone shows a store's product page; as the visitor
 * scrolls, glass layers float out of the screen: the try-on result, the recommended size,
 * "complete the look" picks and the bag. The phone turns with scroll and tilts with the pointer.
 * Phones and reduced motion: no pinning, every layer shown.
 */
import { useLayoutEffect, useRef, useState, type PointerEvent } from 'react'
import { ScrollTrigger } from '../lib/gsap'
import { prefersReducedMotion } from '../lib/scene'
import { useNarrow } from '../lib/useNarrow'
import { lookBySlug } from '../data/content'
import { phone as P } from '../data/home'

const MAIN = lookBySlug('cargo-pants')
const MORE = ['baggy-jeans', 'casualwear', 'sportswear'].map(lookBySlug)

const STEPS = P.steps

const clamp01 = (v: number) => Math.min(1, Math.max(0, v))
const seg = (p: number, a: number, b: number) => clamp01((p - a) / (b - a))

export default function PhoneStage() {
  const root = useRef<HTMLElement>(null)
  const scene = useRef<HTMLDivElement>(null)
  const [step, setStep] = useState(-1)
  const narrow = useNarrow()

  useLayoutEffect(() => {
    const el = root.current, sc = scene.current
    if (!el || !sc) return
    const still = prefersReducedMotion() || narrow
    if (still) {
      el.classList.add('ph--still')
      ;['--l0', '--l1', '--l2', '--l3', '--turn'].forEach((v) => sc.style.removeProperty(v)) // left over from the wide layout
      setStep(3)
      return () => el.classList.remove('ph--still')
    }
    // each layer comes out of the screen in turn, then the phone turns to face the visitor
    const st = ScrollTrigger.create({
      trigger: el, start: 'top top', end: 'bottom bottom',
      onUpdate: (s) => {
        const p = s.progress
        const k = [seg(p, 0.06, 0.24), seg(p, 0.26, 0.44), seg(p, 0.46, 0.64), seg(p, 0.66, 0.84)]
        k.forEach((v, i) => sc.style.setProperty(`--l${i}`, v.toFixed(3)))
        sc.style.setProperty('--turn', seg(p, 0, 1).toFixed(3))
        setStep(p < 0.06 ? -1 : p < 0.26 ? 0 : p < 0.46 ? 1 : p < 0.66 ? 2 : 3)
      },
    })
    st.update()
    return () => st.kill()
  }, [narrow])

  const tilt = (e: PointerEvent) => {
    const b = e.currentTarget.getBoundingClientRect()
    scene.current?.style.setProperty('--mx', (((e.clientX - b.left) / b.width) * 2 - 1).toFixed(3))
    scene.current?.style.setProperty('--my', (((e.clientY - b.top) / b.height) * 2 - 1).toFixed(3))
  }
  const untilt = () => { scene.current?.style.setProperty('--mx', '0'); scene.current?.style.setProperty('--my', '0') }

  return (
    <section ref={root} className="ph" aria-labelledby="ph-h">
      <div className="ph__stage">
        <div className="ph__copy">
          <p className="mono ph__kicker">{P.kicker}</p>
          <h2 id="ph-h" className="ph__title">{P.title.pre} <em>{P.title.em}</em></h2>
          <ol className="ph__steps">
            {STEPS.map((s, i) => (
              <li key={s.k} className={i <= step ? 'is-on' : ''} aria-current={i === step ? 'step' : undefined}>
                <span className="mono">0{i + 1}</span><span><b>{s.k}</b><em>{s.t}</em></span>
              </li>
            ))}
          </ol>
        </div>

        <div className="ph__view" onPointerMove={tilt} onPointerLeave={untilt}>
          <div className="ph__scene" ref={scene}>
            <div className="ph__phone" aria-hidden="true">
              <div className="ph__screen">
                <div className="ph__island" />
                <div className="ph__bar"><span>≡</span><b>{P.store}</b><span>♡ 🛍</span></div>
                <div className="ph__prod"><img src={MAIN.garment} alt="" loading="lazy" width={848} height={1264} /></div>
                <div className="ph__info">
                  <p className="mono">{P.product.kicker}</p>
                  <p className="ph__name">{P.product.name}</p>
                  <p className="ph__price">{P.product.price}</p>
                  <div className="ph__sizes">{['S', 'M', 'L', 'XL'].map((s) => <i key={s} className={s === 'L' ? 'is-on' : ''}>{s}</i>)}</div>
                  <span className="ph__try">{P.product.button}</span>
                </div>
              </div>
            </div>

            {/* layers that float out of the screen */}
            <figure className="ph__layer ph__l0">
              <img src={MAIN.tryon} alt={P.tryonAlt} loading="lazy" width={848} height={1264} />
              <span className="ph__you"><img src={MAIN.shopper} alt={P.youAlt} loading="lazy" width={848} height={1264} /><i>{P.you}</i></span>
              <figcaption><span className="mono">{P.tryon.kicker}</span><b>{P.tryon.title}</b></figcaption>
            </figure>
            <div className="ph__layer ph__l1">
              <p className="mono">{P.size.kicker}</p>
              <p className="ph__big">L</p>
              <div className="ph__sizes ph__sizes--glass">{['S', 'M', 'L', 'XL'].map((s) => <i key={s} className={s === 'L' ? 'is-on' : ''}>{s}</i>)}</div>
              <p className="ph__note">{P.size.note}</p>
            </div>
            <div className="ph__layer ph__l2">
              <p className="mono">{P.more}</p>
              <div className="ph__more">
                {MORE.map((l) => <img key={l.slug} src={l.tryonCut} alt={l.title} loading="lazy" width={424} height={632} />)}
              </div>
            </div>
            <div className="ph__layer ph__l3"><span className="ph__tick">✓</span> {P.toast}</div>
          </div>
        </div>
      </div>
    </section>
  )
}
