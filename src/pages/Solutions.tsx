/**
 * Solutions in the layout of pointai.com's product page: 3D ring of looks under a centred italic title,
 * then one full-width band per feature (visual on one side, centred copy on the other, tones alternating),
 * merchant controls, examples, and a numbered "go live" process. Copy and imagery are Brix's own.
 */
import { Link } from 'react-router-dom'
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import PageShell, { Band, type Tone } from '../components/PageShell'
import { StatusPill } from '../components/Ui'
import PageScene from '../components/PageScene'
import TwinCard from '../components/TwinCard'
import Compare from '../components/Compare'
import Gallery from '../components/Gallery'
import { Customiser, SizeChart } from '../components/MerchantTools'
import { Title, Pill, FitVisual } from '../sections/Flow'
import { features, looks, lookBySlug, SHOPIFY_URL, type Feature } from '../data/content'
import { useAccess } from '../lib/useAccess'
import { ScrollTrigger } from '../lib/gsap'
import AccessoryStudio from '../sections/AccessoryStudio'
import { scrollToTarget } from '../lib/smooth'
import { cta } from '../data/common'
import { solutionsPage as P, liveExamples as LX, liveControls as LC } from '../data/solutions'
import { ExperienceCenter, KnowSize } from '../sections/LiveBlocks'

/* ---------- mix & match: toggle, garment picks and a phone preview ---------- */
const forWho = (w: 'women' | 'men') => looks.filter((l) => (w === 'men') === l.shopper.includes('mens'))

function MixMatch() {
  const [who, setWho] = useState<'women' | 'men'>('women')
  const list = forWho(who)
  const [sel, setSel] = useState(list[0].slug)
  const look = list.find((l) => l.slug === sel) ?? list[0]
  return (
    <div className="pt-mm">
      <div className="pt-mm__controls">
        <div className="pt-toggle" role="radiogroup" aria-label={P.mix.shopperLabel}>
          {(['women', 'men'] as const).map((w) => (
            <button key={w} type="button" role="radio" aria-checked={who === w} className={who === w ? 'is-on' : ''}
              onClick={() => { setWho(w); setSel(forWho(w)[0].slug) }}>
              {w === 'women' ? P.mix.women : P.mix.men}
            </button>
          ))}
        </div>
        <div className="pt-mm__picks" role="radiogroup" aria-label={P.mix.picksLabel}>
          {list.slice(0, 8).map((l) => (
            <button key={l.slug} type="button" role="radio" aria-checked={l.slug === look.slug} aria-label={l.title}
              className={l.slug === look.slug ? 'is-on' : ''} onClick={() => setSel(l.slug)}>
              <img src={l.garmentCut} alt="" loading="lazy" width={424} height={636} />
            </button>
          ))}
        </div>
        <p className="mono pt-muted">{P.mix.preview(look.title)}</p>
      </div>
      <div className="pt-phone" aria-live="polite">
        <span className="pt-phone__cam" aria-hidden="true" />
        <img key={look.slug} src={look.tryon} alt={P.mix.onShopper(look.title)} loading="lazy" width={424} height={632} />
      </div>
    </div>
  )
}

const tryOnLook = lookBySlug('partywear')
// the generated image carries its own labels
const art = (src: string, alt: string) => (
  <figure className="pt-sol__art"><img src={src} alt={alt} width={1000} height={1250} loading="lazy" /></figure>
)
const visuals: Record<string, ReactNode> = {
  'virtual-try-on': <div className="pt-sol__compare"><Compare before={tryOnLook.garment} after={tryOnLook.tryon} /></div>,
  'size-recommendation': <FitVisual />,
  'ai-catalogue': art('/assets/img/solutions/ai-catalogue-casual.png', P.art.catalogueAlt),
  'digital-twin': <TwinCard still="/assets/img/solutions/digital-twin.png" alt={P.art.twinAlt} note={P.art.twinNote} />,
  accessories: <AccessoryStudio />,
}

const TITLE = P.titles
const TONE: Record<string, Tone> = {
  'virtual-try-on': 'white', 'size-recommendation': 'light', 'ai-catalogue': 'night',
  'mix-and-match': 'white', 'digital-twin': 'dark', accessories: 'light',
}

function FeatureBand({ f, i }: { f: Feature; i: number }) {
  const { show } = useAccess()
  const live = f.status === 'live'
  const [pre, em] = TITLE[f.id]
  const copy = (
    <div className="pt-sol__copy">
      <p className="mono pt-muted reveal">0{i + 1} · {f.kicker} <StatusPill status={f.status} /></p>
      <Title id={`${f.id}-h`} pre={pre} em={em} />
      <p className="pt-sol__lede reveal">{f.oneLiner}</p>
      <ul className="pt-sol__list">
        {f.bullets.map((b) => <li key={b} className="reveal">{b}</li>)}
      </ul>
      <div className="pt-sol__cta reveal">
        {live ? (<><Pill href={SHOPIFY_URL}>{cta.installShort}</Pill><button type="button" className="pt-link" onClick={() => show(f.id)}>{P.feature.demoArrow}</button></>)
          : <Pill onClick={() => show(f.id)}>{P.feature.waitlist}</Pill>}
      </div>
    </div>
  )
  const mix = f.id === 'mix-and-match'
  return (
    <Band id={f.id} tone={TONE[f.id]} className={`pt-sol ${mix ? 'pt-sol--mix' : i % 2 ? 'pt-sol--flip' : ''}`}>
      <div className="pt-sol__grid">
        {mix ? <>{copy}<MixMatch /></> : <><div className="pt-sol__visual reveal">{visuals[f.id]}</div>{copy}</>}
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
  const [active, setActive] = useState(features[0].id)
  const sub = useRef<HTMLElement>(null)

  // highlight the section in view in the sticky sub-nav
  useLayoutEffect(() => {
    const ids = [...features.map((f) => f.id), 'merchant-controls', 'gallery']
    const sts = ids.map((id) => ScrollTrigger.create({
      trigger: `#${id}`, start: 'top 45%', end: 'bottom 45%',
      onToggle: (s) => s.isActive && setActive(id),
    }))
    return () => sts.forEach((s) => s.kill())
  }, [])

  // keep the active tab visible in the scrollable strip (scrolls the strip only, never the page)
  useEffect(() => {
    const bar = sub.current, tab = bar?.querySelector<HTMLElement>('[aria-current="true"]')
    if (!bar || !tab) return
    const left = tab.offsetLeft - (bar.clientWidth - tab.offsetWidth) / 2
    bar.scrollTo({ left: Math.max(0, left), behavior: 'smooth' })
  }, [active])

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

  const jump = (id: string) => (e: React.MouseEvent) => { e.preventDefault(); history.replaceState(null, '', `#${id}`); scrollToTarget(`#${id}`) }

  return (
    <PageShell pill={P.pill} em={P.pill} meta={P.meta} hero={<SolutionsHero />}>
      <div className="pt-subnav-wrap">
        <nav className="subnav pt-subnav" ref={sub} aria-label={P.subnav.label}>
          {features.map((f) => (<a key={f.id} href={`#${f.id}`} onClick={jump(f.id)} aria-current={active === f.id ? 'true' : undefined}>{f.name}</a>))}
          <a href="#merchant-controls" onClick={jump('merchant-controls')} aria-current={active === 'merchant-controls' ? 'true' : undefined}>{P.subnav.controls}</a>
          <a href="#gallery" onClick={jump('gallery')} aria-current={active === 'gallery' ? 'true' : undefined}>{P.subnav.examples}</a>
        </nav>
      </div>

      {features.map((f, i) => <FeatureBand key={f.id} f={f} i={i} />)}

      <ExperienceCenter />
      <KnowSize />

      <Band id="merchant-controls" tone="dark" pre={LC.title.pre} em={LC.title.em} className="pt-mc"
        intro={LC.text}>
        <Customiser />
        <SizeChart />
      </Band>

      <Band id="gallery" tone="white" pre={LX.title.pre} em={LX.title.em} className="pt-gallery"
        intro={<>{LX.text} {P.gallery.intro}</>}>
        <Gallery />
        <div className="lv-center reveal"><h3 className="h3">{LX.own.title}</h3><p className="pt-muted">{LX.own.text}</p><div className="pt-sol__cta"><Pill href={SHOPIFY_URL}>{cta.install}</Pill><Pill light to="/demo">{cta.demo}</Pill></div></div>
      </Band>

      <Band tone="light" className="pt-steps">
        <div className="pt-steps__grid">
          <div className="pt-steps__copy">
            <p className="lv-kicker mono reveal" style={{ textAlign: 'left' }}>{LC.ready}</p>
            <Title pre={P.goLive.pre} em={P.goLive.em} />
            <p className="reveal">{P.goLive.body}</p>
            <div className="pt-sol__cta reveal"><Pill href={SHOPIFY_URL}>{cta.install}</Pill><Pill light to="/demo">{cta.demo}</Pill></div>
            <Link className="link-arrow reveal" to="/pricing">{LC.pricing} →</Link>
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
