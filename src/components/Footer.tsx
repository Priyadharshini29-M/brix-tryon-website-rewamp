import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { postLead } from '../lib/useAccess'
import { prefersReducedMotion } from '../lib/scene'
import { SUPPORT_EMAIL, brands, features, proof, SHOPIFY_URL } from '../data/content'
import { cta, footer as FT, contactForm as CF, formText, brandAlt, liveFooter as LF } from '../data/common'

const cols: [string, [string, string][]][] = [
  [FT.solutionsTitle, features.map((f) => [f.name, `/solutions#${f.id}`] as [string, string])],
  [LF.explore.title, LF.explore.links],
  [LF.resources.title, LF.resources.links],
  [FT.legal.title, FT.legal.links],
]

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const PHONE = /^[+\d][\d\s()-]{6,}$/
type Errs = Partial<Record<'firstName' | 'phone' | 'email' | 'form', string>>

/** "Get in touch": name, phone, email and message. Saved as a `contact` lead by app/lead.php. */
function ContactForm() {
  const [state, setState] = useState<'idle' | 'sending' | 'ok'>('idle')
  const [errs, setErrs] = useState<Errs>({})
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const d = Object.fromEntries(new FormData(e.currentTarget).entries()) as Record<string, string>
    const err: Errs = {}
    if (!d.firstName?.trim()) err.firstName = formText.required
    if (!PHONE.test(d.phone ?? '')) err.phone = formText.badPhone
    if (!EMAIL.test(d.email ?? '')) err.email = formText.badEmail
    setErrs(err)
    if (Object.keys(err).length) { document.getElementById(`gt-${Object.keys(err)[0]}`)?.focus(); return }
    setState('sending')
    const r = await postLead({ type: 'contact', firstName: d.firstName, phone: d.phone, email: d.email, message: d.message ?? '' })
    if (r.ok) setState('ok')
    else { setState('idle'); setErrs({ form: r.error || formText.failed }) }
  }
  if (state === 'ok')
    return <div className="pt-form" role="status"><p className="pt-form__ok">{CF.ok}</p></div>
  const field = (name: 'firstName' | 'phone' | 'email', label: string, props: Record<string, unknown>) => (
    <div className="pt-form__field">
      <label htmlFor={`gt-${name}`}>{label} <span aria-hidden="true">*</span></label>
      <input id={`gt-${name}`} name={name} aria-invalid={!!errs[name]} aria-describedby={errs[name] ? `gt-${name}-err` : undefined} {...props} />
      {errs[name] && <span className="field__err" id={`gt-${name}-err`}>{errs[name]}</span>}
    </div>
  )
  return (
    <form className="pt-form" onSubmit={submit} noValidate>
      {field('firstName', CF.name.label, { autoComplete: 'name', placeholder: CF.name.placeholder })}
      {field('phone', CF.phone.label, { type: 'tel', autoComplete: 'tel', placeholder: CF.phone.placeholder })}
      {field('email', CF.email.label, { type: 'email', autoComplete: 'email', placeholder: CF.email.placeholder })}
      <div className="pt-form__field">
        <label htmlFor="gt-message">{CF.message.label}</label>
        <textarea id="gt-message" name="message" rows={4} placeholder={CF.message.placeholder} />
      </div>
      {errs.form && <p className="form-error" role="alert">{errs.form}</p>}
      <button type="submit" className="pt-btn pt-btn--block" disabled={state === 'sending'}>{state === 'sending' ? formText.sending : CF.submit}</button>
    </form>
  )
}

/** "Try-On Insights" newsletter (live site): email only, saved as a `newsletter` lead by app/lead.php. */
function Newsletter() {
  const [state, setState] = useState<'idle' | 'sending' | 'ok'>('idle')
  const [err, setErr] = useState('')
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const email = String(new FormData(e.currentTarget).get('email') ?? '').trim()
    if (!EMAIL.test(email)) { setErr(formText.badEmail); return }
    setErr(''); setState('sending')
    const r = await postLead({ type: 'newsletter', email })
    if (r.ok) setState('ok')
    else { setState('idle'); setErr(LF.newsletter.failed) }
  }
  return (
    <div className="pt-news-sub">
      <p className="pt-foot__h">{LF.newsletter.title}</p>
      <p>{LF.newsletter.text}</p>
      {state === 'ok' ? <p role="status">{LF.newsletter.ok}</p> : (
        <form onSubmit={submit} noValidate>
          <input name="email" type="email" autoComplete="email" placeholder={LF.newsletter.placeholder} aria-label={LF.newsletter.title} aria-invalid={!!err} />
          <button type="submit" disabled={state === 'sending'}>{state === 'sending' ? formText.sending : LF.newsletter.submit}</button>
        </form>
      )}
      {err && <p className="form-error" role="alert">{err}</p>}
    </div>
  )
}

/** The Brix mark redrawn as a field of dots (sampled from the logo), with a slow shimmer. */
function DotMark() {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const cv = ref.current
    if (!cv) return
    let raf = 0
    let alive = true
    const img = new Image()
    img.src = '/assets/img/logo/brix-tryon-wordmark.png'
    img.onload = () => {
      if (!alive) return
      // the white artwork inside the logo's black tile: a 98 px square at (20, 20), two pixels to a dot
      const N = 49
      const side = N * 2
      const s = document.createElement('canvas')
      s.width = s.height = side
      const sc = s.getContext('2d')!
      sc.drawImage(img, 20, 20, side, side, 0, 0, side, side)
      const px = sc.getImageData(0, 0, side, side).data
      const white = (x: number, y: number) => { const k = (y * side + x) * 4; return (px[k] * px[k + 3]) / 65025 }
      const dots: { x: number; y: number; a: number; r: number }[] = []
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
        const a = (white(x * 2, y * 2) + white(x * 2 + 1, y * 2) + white(x * 2, y * 2 + 1) + white(x * 2 + 1, y * 2 + 1)) / 4
        if (a > 0.35) dots.push({ x, y, a: Math.min(1, a * 1.3), r: Math.random() * Math.PI * 2 })
      }
      const ctx = cv.getContext('2d')!
      const draw = (t: number) => {
        const w = (cv.width = cv.clientWidth * devicePixelRatio)
        const h = (cv.height = cv.clientHeight * devicePixelRatio)
        const cell = Math.min(w, h) / (N + 6)
        const ox = (w - cell * N) / 2
        const oy = (h - cell * N) / 2
        ctx.clearRect(0, 0, w, h)
        for (const d of dots) {
          const tw = 0.75 + 0.25 * Math.sin(t / 900 + d.r)
          ctx.globalAlpha = Math.min(1, d.a * tw)
          ctx.fillStyle = '#fff'
          ctx.beginPath()
          ctx.arc(ox + (d.x + 0.5) * cell, oy + (d.y + 0.5) * cell, cell * 0.36, 0, Math.PI * 2)
          ctx.fill()
        }
        if (!prefersReducedMotion()) raf = requestAnimationFrame(draw)
      }
      draw(0)
    }
    return () => { alive = false; cancelAnimationFrame(raf) }
  }, [])
  return <canvas ref={ref} className="pt-dotmark" aria-hidden="true" />
}

/** "Trusted by fashion brands": a thin logo strip. 4th section on Home; top of the footer on every other page. */
export function TrustedBrands() {
  if (!proof.confirmed) return null
  return (
    <section className="pt-foot__brands light" aria-label={FT.brandsLabel}>
      <div className="wrap pt-foot__brands-in">
        <p className="mono">{FT.brandsTitle[0]}<br />{FT.brandsTitle[1]}</p>
        <div className="brands__row">
          <div className="brands__track">
            {/* four times over: the strip must outrun the widest screens */}
            {[...brands, ...brands, ...brands, ...brands].map((b, i) => (
              <img key={i} src={b.src} style={{ ['--h' as string]: `calc(${b.h} * var(--u))` }} alt={i < brands.length ? b.name : ''} aria-hidden={i >= brands.length} loading="lazy" />
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

export default function Footer() {
  const { pathname } = useLocation()
  // the demo page has its own (longer) form
  const contact = pathname !== '/demo'
  return (
    <footer className="pt-foot">
      {/* Home shows the brands higher up, as its 4th section */}
      {pathname !== '/' && <TrustedBrands />}
      {contact && (
        <section className="pt-foot__contact dark-solid" aria-labelledby="touch-h">
          <div className="wrap pt-foot__contact-in">
            <div>
              <h2 id="touch-h" className="pt-title pt-title--left">{FT.contactTitle.pre} <em>{FT.contactTitle.em}</em></h2>
              <ContactForm />
            </div>
            <div className="pt-foot__art"><DotMark /></div>
          </div>
        </section>
      )}
      <div className="pt-foot__meta">
        <div className="wrap pt-foot__grid">
          <div>
            <img className="brand__mark brand__mark--footer" src="/assets/img/logo/brix-tryon-wordmark.png" alt={brandAlt} width={430} height={138} loading="lazy" />
            <p>{LF.tagline}</p>
            <p className="pt-foot__links-inline">
              <a href={SHOPIFY_URL}>{cta.installArrow}</a>
              <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>
            </p>
            <Newsletter />
          </div>
          {cols.map(([t, links]) => (
            <div key={t}>
              <p className="pt-foot__h">{t}</p>
              <ul className="footer__links">
                {links.map(([l, to]) => (<li key={l}><Link to={to}>{l}</Link></li>))}
              </ul>
            </div>
          ))}
        </div>
        <div className="wrap pt-foot__base mono">
          <p>{LF.copyright(new Date().getFullYear())}</p>
          <p>{FT.madeIn}</p>
        </div>
      </div>
    </footer>
  )
}
