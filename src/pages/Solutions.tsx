/**
 * Solutions in the layout of pointai.com's product page: 3D ring of looks under a centred italic title,
 * then one full-width band per feature (visual on one side, centred copy on the other, tones alternating),
 * merchant controls, examples, and a numbered "go live" process. Copy and imagery are Brix's own.
 */
import { Link } from 'react-router-dom'
import { useLayoutEffect, useState, type ReactNode } from 'react'
import PageShell, { Band, type Tone } from '../components/PageShell'
import { StatusPill } from '../components/Ui'
import PageScene from '../components/PageScene'
import Compare from '../components/Compare'
import Gallery from '../components/Gallery'
import { Title, Pill, FitVisual } from '../sections/Flow'
import { lookBySlug, SHOPIFY_URL } from '../data/content'
import { useAccess } from '../lib/useAccess'
import { ScrollTrigger } from '../lib/gsap'
import { scrollToTarget } from '../lib/smooth'
import { cta } from '../data/common'
import { solutionsPage as P, liveExamples as LX, liveControls as LC } from '../data/solutions'
import { ExperienceCenter, KnowSize } from '../sections/LiveBlocks'

const tryOnLook = lookBySlug('partywear')
// a GIF of the steps; people who turn motion off get the finished picture
const gif = (name: string, alt: string) => (
  <figure className="pt-sol__art">
    <picture>
      <source media="(prefers-reduced-motion: reduce)" srcSet={`/assets/img/solutions/${name}.png`} />
      <img src={`/assets/img/solutions/${name}.gif`} alt={alt} width={720} height={864} loading="lazy" />
    </picture>
  </figure>
)
const visuals: Record<string, ReactNode> = {
  'virtual-try-on': <div className="pt-sol__compare"><Compare before={tryOnLook.garment} after={tryOnLook.tryon} /></div>,
  'size-recommendation': <FitVisual />,
  'ai-catalogue': gif('ai-catalogue-flow', P.art.catalogueAlt),
  'mix-and-match': gif('mix-and-match-flow', P.art.mixAlt),
}

const TONE: Record<string, Tone> = {
  'virtual-try-on': 'white', 'size-recommendation': 'light', 'ai-catalogue': 'night',
  'mix-and-match': 'white',
}

function FeatureBand({ f, i }: { f: (typeof P.sections)[number]; i: number }) {
  const { show } = useAccess()
  const [pre, em] = f.title
  // where each section's button leads
  const act = f.id === 'size-recommendation' ? () => scrollToTarget('#size-chart') : () => show(f.id)
  const copy = (
    <div className="pt-sol__copy">
      <p className="mono pt-muted reveal">0{i + 1} · {f.kicker} <StatusPill status={f.status} /></p>
      <Title id={`${f.id}-h`} pre={pre} em={em} />
      <p className="pt-sol__lede reveal">{f.lede}</p>
      {f.points.length > 0 && (
        <ul className="pt-sol__list">
          {f.points.map(([t, d]) => <li key={t} className="reveal"><b>{t}</b>{d}</li>)}
        </ul>
      )}
      {f.id === 'size-recommendation' && <div className="pt-fitcard"><FitVisual /></div>}
          <div className="pt-sol__cta reveal">
        {f.cta ? <Pill onClick={act}>{f.cta}</Pill>
          : (<><Pill href={SHOPIFY_URL}>{cta.installShort}</Pill><button type="button" className="pt-link" onClick={() => show(f.id)}>{P.demoArrow}</button></>)}
      </div>
    </div>
  )
  return (
    <Band id={f.id} tone={TONE[f.id]} className={`pt-sol ${i % 2 ? 'pt-sol--flip' : ''}`}>
      <div className="pt-sol__grid">
        <div className="pt-sol__visual reveal">{visuals[f.id]}</div>{copy}
      </div>
    </Band>
  )
}

const ICONS: ReactNode[] = [
  <path d="M12 3v12M7 10l5 5 5-5M5 21h14" />,
  <path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6" />,
  <><path d="M5 15c-1.5 1.5-2 5-2 5s3.5-.5 5-2" /><path d="M14 4c3-1 6-1 6-1s0 3-1 6l-7 7-5-5 7-7z" /><path d="M9 11 5 10l3-3h4M13 15l1 4 3-3v-4" /></>,
]
const goLive: [string, string, ReactNode][] = P.goLive.steps.map(([t, d], n) => [t, d, ICONS[n]])

const RING = ['jumpsuit', 'suit', 'partywear', 'hoodie', 'sharara', 'cargo-pants', 'skirt', 'sherwani', 'bridal-gown', 'casualwear', 'kurta-set', 'baggy-jeans'].map((s) => lookBySlug(s))
const RING_DATA = { images: RING.map((l) => l.tryonCut), hd: RING.map((l) => l.tryonHd) }

function SolutionsHero() {
  const [front, setFront] = useState(-1)
  const strip = ['partywear', 'suit', 'jumpsuit', 'sherwani', 'kurta-set'].map((s) => lookBySlug(s))
  return (
    <section className="pt-phero pt-phero--photo pt-phero--runway dark-solid">
      <div className="wrap pt-phero__in">
        <p className="lv-kicker mono reveal">{P.hero.kicker}</p>
        <Title as="h1" pre={P.hero.pre} em={P.hero.em} />
        <p className="pt-phero__lede reveal">{P.hero.lede}</p>
      </div>
      <PageScene kind="runway" data={RING_DATA} label={P.hero.sceneLabel} onFront={setFront} fallback={
      <div className="pt-phero__strip" aria-hidden="true">
        {strip.map((l, n) => <img key={l.slug} src={l.tryon} alt="" width={424} height={632} fetchPriority={n === 1 ? 'high' : undefined} loading={n < 3 ? undefined : 'lazy'} />)}
      </div>
      } />
      {front >= 0 && <p className="pt-phero__look" aria-hidden="true"><small>{P.hero.wearing}</small><b key={front}>{RING[front].title}</b></p>}
      {front >= 0 && <p className="pt-phero__drag" aria-hidden="true">{P.hero.drag}</p>}
    </section>
  )
}

export default function Solutions() {
  // deep links (/solutions#mix-and-match): wait for the web fonts (their swap refreshes ScrollTrigger and would
  // cancel an in-flight smooth scroll), then jump straight to the section.
  useLayoutEffect(() => {
    if (!location.hash) return
    let live = true
    const t = setTimeout(() => {
      ;(document.fonts?.ready ?? Promise.resolve()).then(() => {
        if (!live) return
        ScrollTrigger.refresh()
        scrollToTarget(location.hash, true)
      })
    }, 300)
    return () => { live = false; clearTimeout(t) }
  }, [])

  return (
    <PageShell pill={P.pill} em={P.pill} meta={P.meta} hero={<SolutionsHero />}>
      {P.sections.map((f, i) => <FeatureBand key={f.id} f={f} i={i} />)}

      <ExperienceCenter />
      <KnowSize />

      <Band id="merchant-controls" tone="dark" className="pt-mc">
        <p className="lv-kicker mono reveal">{LC.kicker}</p>
        <Title id="merchant-controls-h" pre={LC.title.pre} em={LC.title.em} />
        <p className="pt-band__intro reveal">{LC.text}</p>
        <figure className="pt-mc__flow reveal">
          <picture>
            <source media="(prefers-reduced-motion: reduce)" srcSet="/assets/img/solutions/merchant-flow.png" />
            <img src="/assets/img/solutions/merchant-flow.gif" alt={LC.alt} width={1200} height={720} loading="lazy" />
          </picture>
        </figure>
      </Band>

      <Band id="gallery" tone="white" className="pt-gallery">
        <p className="lv-kicker mono reveal">{LX.kicker}</p>
        <Title id="gallery-h" pre={LX.title.pre} em={LX.title.em} />
        <p className="pt-band__intro reveal">{LX.text}</p>
        <Gallery />
      </Band>

      <Band tone="light" className="pt-steps">
        <div className="pt-steps__grid">
          <div className="pt-steps__copy">
            <p className="lv-kicker mono reveal" style={{ textAlign: 'left' }}>{P.goLive.kicker}</p>
            <Title pre={P.goLive.pre} em={P.goLive.em} />
            <p className="reveal">{P.goLive.body}</p>
            <div className="pt-sol__cta reveal"><Pill href={SHOPIFY_URL}>{P.goLive.install}</Pill><Pill light to="/demo">{P.goLive.demo}</Pill></div>
            <Link className="link-arrow reveal" to="/pricing">{P.goLive.pricing} →</Link>
          </div>
          <ol className="pt-steps__list">
            {goLive.map(([t, d, icon], n) => (
              <li key={t} className="pt-step reveal">
                <span className="pt-step__icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{icon}</svg></span>
                <h3>{t}</h3>
                <p>{d}</p>
                <span className="pt-step__n" aria-hidden="true">0{n + 1}/03</span>
              </li>
            ))}
          </ol>
        </div>
      </Band>
    </PageShell>
  )
}
