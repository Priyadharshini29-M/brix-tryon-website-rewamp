import { useState, type FormEvent, type ReactNode } from 'react'
import { Button } from './Ui'
import { postLead } from '../lib/useAccess'
import { features, statusLabel } from '../data/content'
import { demoForm as DF } from '../data/demo'
import { formText } from '../data/common'

const BUSINESS = ['Shopify store', 'WooCommerce store', 'Other website', 'Marketplace'] as const
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const PHONE = /^[+\d][\d\s()-]{6,}$/

type Errors = Partial<Record<'firstName' | 'lastName' | 'email' | 'phone' | 'company' | 'form', string>>

/** Line icons for the feature cards on /demo. */
const ICON: Record<string, ReactNode> = {
  'virtual-try-on': <><circle cx="12" cy="7" r="3.2" /><path d="M5.5 20c.8-3.6 3.3-5.6 6.5-5.6s5.7 2 6.5 5.6" /></>,
  'size-recommendation': <path d="M3 8h18v8H3zM7 8v3M11 8v4M15 8v3M19 8v2" />,
  'ai-catalogue': <><rect x="4" y="4" width="7" height="7" rx="1.5" /><rect x="13" y="4" width="7" height="7" rx="1.5" /><rect x="4" y="13" width="7" height="7" rx="1.5" /><rect x="13" y="13" width="7" height="7" rx="1.5" /></>,
  'mix-and-match': <path d="M9 4 4 7l2 4 2-1v10h8V10l2 1 2-4-5-3c-.5 1.5-1.6 2.3-3 2.3S9.5 5.5 9 4z" />,
  'digital-twin': <><path d="M12 3 4 7.5v9L12 21l8-4.5v-9L12 3z" /><path d="M4 7.5 12 12l8-4.5M12 12v9" /></>,
  accessories: <><circle cx="7" cy="14" r="3.5" /><circle cx="17" cy="14" r="3.5" /><path d="M10.5 14h3M3.5 14 3 9M20.5 14l.5-5" /></>,
}

/**
 * One lead form for /demo, the pop-up and the home page. Posts to /api/lead with the picked features.
 * variant "page" (/demo) shows the features as large cards, then a "Tell us about you" panel.
 */
export default function LeadForm({ id = 'lead', preset = [], compact = false, variant = 'panel' }: { id?: string; preset?: string[]; compact?: boolean; variant?: 'panel' | 'page' }) {
  const [picked, setPicked] = useState<string[]>(preset)
  const [business, setBusiness] = useState<string>(BUSINESS[0])
  const [state, setState] = useState<'idle' | 'sending' | 'ok'>('idle')
  const [errors, setErrors] = useState<Errors>({})
  const page = variant === 'page'

  const toggle = (f: string) => setPicked((p) => (p.includes(f) ? p.filter((x) => x !== f) : [...p, f]))

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const data = Object.fromEntries(new FormData(e.currentTarget).entries()) as Record<string, string>
    const err: Errors = {}
    for (const k of ['firstName', 'lastName', 'company'] as const) if (!data[k]?.trim()) err[k] = formText.required
    if (!EMAIL.test(data.email ?? '')) err.email = formText.badEmail
    if (!PHONE.test(data.phone ?? '')) err.phone = formText.badPhone
    setErrors(err)
    if (Object.keys(err).length) {
      document.getElementById(`${id}-${Object.keys(err)[0]}`)?.focus()
      return
    }
    setState('sending')
    const res = await postLead({ type: 'access', ...data, businessType: business, features: picked })
    if (res.ok) setState('ok')
    else { setState('idle'); setErrors({ form: res.error || formText.failed }) }
  }

  if (state === 'ok')
    return (
      <div className={`form-ok ${page ? 'pt-about' : ''}`} role="status">
        <p className="h3">{DF.ok.title}</p>
        <p className="muted" style={{ marginTop: 8 }}>{DF.ok.text}</p>
      </div>
    )

  const field = (name: keyof Errors, label: string, props: Record<string, unknown> = {}, full = false) => (
    <div className={`field ${full ? 'full' : ''}`}>
      <label htmlFor={`${id}-${name}`}>{label}</label>
      <input id={`${id}-${name}`} name={name} aria-invalid={!!errors[name]} aria-describedby={errors[name] ? `${id}-${name}-err` : undefined} {...props} />
      {errors[name] && <span className="field__err" id={`${id}-${name}-err`}>{errors[name]}</span>}
    </div>
  )

  const picks = page ? (
    <fieldset className="pt-explore">
      <legend className="sr-only">{DF.interested}</legend>
      {features.map((f) => {
        const on = picked.includes(f.id)
        return (
          <label key={f.id} className={`pt-explore__card ${on ? 'is-on' : ''}`}>
            <input type="checkbox" checked={on} onChange={() => toggle(f.id)} />
            <span className="pt-explore__icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{ICON[f.id]}</svg></span>
            <span className="pt-explore__body">
              <span className="pt-explore__name">{f.name}{f.status !== 'live' && <span className="pill">{statusLabel[f.status]}</span>}</span>
              <span className="pt-explore__desc">{f.oneLiner}</span>
            </span>
            <span className="pt-explore__check" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="m5 12.5 4.5 4.5L19 7.5" /></svg></span>
          </label>
        )
      })}
    </fieldset>
  ) : (
    <fieldset className="full pick">
      <legend className="field__legend">{DF.interested}</legend>
      <div className={`pick__grid ${compact ? 'pick__grid--compact' : ''}`}>
        {features.map((f) => (
          <label key={f.id} className={`pick__card ${picked.includes(f.id) ? 'is-on' : ''}`}>
            <input type="checkbox" checked={picked.includes(f.id)} onChange={() => toggle(f.id)} />
            <span className="pick__name">{f.name}</span>
            {f.status !== 'live' && <span className="pill">{statusLabel[f.status]}</span>}
          </label>
        ))}
      </div>
    </fieldset>
  )

  const rest = (
    <>
      <fieldset className="full pick">
        <legend className="field__legend">{DF.business}</legend>
        <div className="seg" role="radiogroup">
          {BUSINESS.map((b) => (
            <label key={b} className={`seg__opt ${business === b ? 'is-on' : ''}`}>
              <input type="radio" name="business" value={b} checked={business === b} onChange={() => setBusiness(b)} />
              {b}
            </label>
          ))}
        </div>
      </fieldset>
      {field('firstName', DF.firstName, { autoComplete: 'given-name' })}
      {field('lastName', DF.lastName, { autoComplete: 'family-name' })}
      {field('email', DF.email.label, { type: 'email', autoComplete: 'email', placeholder: DF.email.placeholder }, true)}
      {field('phone', DF.phone, { type: 'tel', autoComplete: 'tel', placeholder: DF.phonePlaceholder })}
      {field('company', DF.company, { autoComplete: 'organization', placeholder: DF.companyPlaceholder })}
      <div className="field full"><label htmlFor={`${id}-shop`}>{DF.shop.label}</label><input id={`${id}-shop`} name="shop" placeholder={DF.shop.placeholder} /></div>
      {!compact && <div className="field full"><label htmlFor={`${id}-msg`}>{DF.message}</label><textarea id={`${id}-msg`} name="message" rows={3} /></div>}
      {errors.form && <p className="form-error full" role="alert">{errors.form}</p>}
      <div className="full" style={{ display: 'flex', gap: 16, alignItems: 'center', flexWrap: 'wrap' }}>
        {page
          ? <button type="submit" className="pt-btn" disabled={state === 'sending'}>{state === 'sending' ? formText.sending : DF.submit}</button>
          : <Button type="submit" arrow disabled={state === 'sending'}>{state === 'sending' ? formText.sending : DF.submit}</Button>}
        <p className="form-note">{DF.privacy}</p>
      </div>
    </>
  )

  if (page)
    return (
      <form onSubmit={submit} className="pt-demo-form" noValidate>
        {picks}
        <div className="pt-about">
          <h2 className="pt-title pt-title--left">{DF.about.pre} <em>{DF.about.em}</em></h2>
          <p className="pt-muted">{DF.about.text}</p>
          <div className="form-grid">{rest}</div>
        </div>
      </form>
    )

  return (
    <form onSubmit={submit} className="form-grid" noValidate>
      {picks}
      {rest}
    </form>
  )
}
