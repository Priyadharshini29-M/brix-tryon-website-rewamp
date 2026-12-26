/**
 * Home page sections, in the same order and layout rhythm as pointai.com (owner decision, 2026-12-11):
 * particle try-on hero (2026-12-11, styled after onegrain.world) → product cards → press-style strip →
 * volumetric 3D twin (TwinSection.tsx) → size finder (FitFinder.tsx) → hub diagram → "start your journey".
 * Copy and imagery are Brix's own; only the layout and flow follow the reference.
 */
import { useRef, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { StatusPill } from '../components/Ui'
import { useReveals } from '../lib/useReveals'
import { useAccess } from '../lib/useAccess'
import { featureById, featureGrid, lookBySlug, platforms, proof, trust, SHOPIFY_URL } from '../data/content'
import { sections as H, fitLines, voicesKicker } from '../data/home'
import { labels } from '../data/common'

/* ---------------- shared bits ---------------- */

/** Centred italic serif heading with one highlighted phrase: "AI for <em>fashion eCommerce</em>". */
export function Title({ pre, em, post, left, id, as: Tag = 'h2' }: { pre?: ReactNode; em: ReactNode; post?: ReactNode; left?: boolean; id?: string; as?: 'h1' | 'h2' }) {
  return (
    <Tag id={id} className={`pt-title reveal ${left ? 'pt-title--left' : ''}`}>
      {pre && <>{pre} </>}<em>{em}</em>{post}
    </Tag>
  )
}

/** The dark pill button used under every section. */
export function Pill({ to, href, onClick, children, light }: { to?: string; href?: string; onClick?: () => void; children: ReactNode; light?: boolean }) {
  const cls = `pt-btn ${light ? 'pt-btn--light' : ''}`
  if (to) return <Link to={to} className={cls}>{children}</Link>
  if (href) return <a href={href} className={cls}>{children}</a>
  return <button type="button" className={cls} onClick={onClick}>{children}</button>
}


/* ---------------- 1–2. Hero: see ParticleHero.tsx (particle try-on, replaces the light hero and the black showcase) ---------------- */

/* ---------------- 3. Product cards ---------------- */

const CARDS: { id: string; img: string }[] = [
  { id: 'virtual-try-on', img: lookBySlug('skirt').tryon },
  { id: 'size-recommendation', img: '/assets/img/solutions/digital-twin.png' },
  { id: 'ai-catalogue', img: '/assets/img/solutions/ai-catalogue-casual.png' },
]

export function FashionCards() {
  const root = useRef<HTMLElement>(null)
  useReveals(root)
  return (
    <section id="products" className="pt-cards" ref={root}>
      <div className="wrap">
        <Title pre={H.products.pre} em={H.products.em} />
        <div className="pt-cards__grid">
          {CARDS.map(({ id, img }) => {
            const f = featureById(id)!
            return (
              <Link key={id} to={`/solutions#${id}`} className="pt-card reveal">
                <div className="pt-card__img"><img src={img} alt="" loading="lazy" /></div>
                <h3>{f.name}</h3>
                <p>{f.oneLiner}</p>
              </Link>
            )
          })}
        </div>
        <div className="pt-center reveal"><Pill to="/solutions">{H.products.more}</Pill></div>
      </div>
    </section>
  )
}

/* ---------------- 4. Press-style strip (testimonials) ---------------- */

export function Voices() {
  const root = useRef<HTMLElement>(null)
  useReveals(root)
  if (!proof.confirmed || proof.testimonials.length === 0) return null
  const list = proof.testimonials
  return (
    <section className="pt-news light" aria-labelledby="voices-h" ref={root}>
      <div className="wrap"><p className="lv-kicker mono reveal">{voicesKicker}</p><Title id="voices-h" pre={H.voices.pre} em={H.voices.em} /></div>
      <div className="pt-news__row">
        <div className="pt-news__track">
          {[...list, ...list].map((q, i) => (
            <figure key={i} className="pt-news__card" aria-hidden={i >= list.length}>
              <div className="pt-news__logo"><img src={q.logo} alt={i < list.length ? q.brand : ''} loading="lazy" /></div>
              <figcaption className="pt-news__body">
                <span className="mono">{q.brand} · {labels.merchant}</span>
                <blockquote>{q.quote}</blockquote>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ---------------- 6. Real-time 3D (pinned; the WebGL figure shows through) ---------------- */

/* 6. The 3D twin lives in TwinSection.tsx (volumetric body built from one photo). */

/* ---------------- 7. Full-bleed fit band ---------------- */

const FIT_LINES = fitLines

/** The measured figure and the recommended-size card (illustrative). Used on Home and Solutions. */
export function FitVisual() {
  return (
    <div className="pt-fit__stage" aria-hidden="true">
      <div className="pt-fit__figure">
        <img src={lookBySlug('suit').tryonHd} alt="" loading="lazy" width={848} height={1264} />
        {FIT_LINES.map((l) => (
          <span key={l.k} className="pt-fit__line" style={{ top: `${l.y}%` }}><b>{l.k}</b><em>{l.v}</em></span>
        ))}
      </div>
      <div className="pt-fit__card">
        <span className="mono">{labels.recommendedSize}</span>
        <strong>M</strong>
        <span className="pt-fit__sizes">{['S', 'M', 'L', 'XL'].map((s) => <i key={s} className={s === 'M' ? 'is-on' : ''}>{s}</i>)}</span>
        <span className="mono pt-fit__note">{labels.illustrative}</span>
      </div>
    </div>
  )
}

/* ---------------- 8. Hub diagram: Brix in the middle, six merchant tools around it ---------------- */

const ICONS: Record<string, ReactNode> = {
  'Lead capture': <path d="M4 6h16v12H4zM4 7l8 6 8-6" />,
  '30-minute reminder': <><circle cx="12" cy="13" r="7" /><path d="M12 9v4l2.5 2M9 3h6" /></>,
  Analytics: <path d="M5 19V11M10 19V5M15 19v-6M20 19V8" />,
  'Widget styling': <><rect x="4" y="4" width="16" height="16" rx="3" /><path d="M8 14h8M8 10h5" /></>,
  'Size chart builder': <path d="M3 8h18v8H3zM7 8v3M11 8v4M15 8v3M19 8v2" />,
  Integrations: <><circle cx="7" cy="12" r="3" /><circle cx="17" cy="7" r="3" /><circle cx="17" cy="17" r="3" /><path d="M9.6 10.6l4.8-2.4M9.6 13.4l4.8 2.4" /></>,
}

export function MerchantMap() {
  const root = useRef<HTMLElement>(null)
  useReveals(root)
  const card = (f: (typeof featureGrid)[number]) => (
    <article key={f.t} className="pt-map__card reveal">
      <span className="pt-map__icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{ICONS[f.t]}</svg></span>
      <h3>{f.t}</h3>
      <p>{f.d}</p>
    </article>
  )
  return (
    <section className="pt-map" ref={root}>
      <div className="wrap">
        <Title pre={H.merchants.pre} em={H.merchants.em} />
        <div className="pt-map__grid">
          <div className="pt-map__col">{featureGrid.slice(0, 3).map(card)}</div>
          <div className="pt-map__hub" aria-hidden="true">
            <svg className="pt-map__lines" viewBox="0 0 100 100" preserveAspectRatio="none">
              {[16.6, 50, 83.4].map((y) => (
                <g key={y}>
                  <path d={`M0 ${y} C 30 ${y}, 30 50, 50 50`} />
                  <path d={`M100 ${y} C 70 ${y}, 70 50, 50 50`} />
                  <path className="pt-map__pkt" d={`M0 ${y} C 30 ${y}, 30 50, 50 50`} />
                  <path className="pt-map__pkt" d={`M100 ${y} C 70 ${y}, 70 50, 50 50`} />
                </g>
              ))}
            </svg>
            <span className="pt-map__core">
              <span className="pt-map__orbit pt-map__orbit--a"><i /></span>
              <span className="pt-map__orbit pt-map__orbit--b"><i /></span>
              <span className="pt-map__cube">
                {['f', 'b', 'r', 'l', 't', 'u'].map((k) => <b key={k} className={`pt-map__face pt-map__face--${k}`}><img src="/assets/img/logo/brix-tryon-wordmark.png" alt="" width={430} height={138} loading="lazy" /></b>)}
              </span>
            </span>
          </div>
          <div className="pt-map__col">{featureGrid.slice(3).map(card)}</div>
        </div>
        <div className="pt-center reveal"><Pill to="/solutions#merchant-controls">{H.merchants.more}</Pill></div>
      </div>
    </section>
  )
}

/* ---------------- 10. Start your journey ---------------- */

const PLATFORM_ICON: Record<string, ReactNode> = {
  shopify: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 8h14l-1.2 12H6.2z" /><path d="M9 8V6.5a3 3 0 0 1 6 0V8" />
    </svg>
  ),
  woocommerce: <span className="pt-journey__badge">Woo</span>,
  standalone: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="4" width="18" height="12" rx="2" /><path d="M8 20h8M12 16v4" />
    </svg>
  ),
}

export function Journey({ pre = H.journey.pre, em = H.journey.em, id }: { pre?: string; em?: string; id?: string } = {}) {
  const root = useRef<HTMLElement>(null)
  const { show } = useAccess()
  useReveals(root)
  return (
    <section className="pt-journey" ref={root} id={id}>
      <div className="wrap">
        <Title pre={pre} em={em} />
        <div className="pt-journey__grid">
          {platforms.map((p) => (
            <article key={p.id} className="pt-journey__card reveal">
              <div className="pt-journey__top">
                <div className="pt-journey__icon">{PLATFORM_ICON[p.id]}</div>
                {p.status === 'live' ? <span className="pill pill--solid">{labels.live}</span> : <StatusPill status={p.status} />}
              </div>
              <h3>{p.name}</h3>
              <p>{p.body}</p>
              {p.status === 'live'
                ? <a className="link-arrow" href={SHOPIFY_URL}>{labels.installFreeArrow}</a>
                : <button type="button" className="link-arrow" onClick={() => show()}>{labels.waitlistArrow}</button>}
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
