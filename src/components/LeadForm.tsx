import { useState, type FormEvent } from 'react'
import { Button } from './Ui'
import { postLead } from '../lib/useAccess'
import { features } from '../data/content'
import { demoForm as DF } from '../data/demo'
import { formText } from '../data/common'

const BUSINESS = ['Shopify store', 'WooCommerce store', 'Other website', 'Marketplace'] as const
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const PHONE = /^[+\d][\d\s()-]{6,}$/

type Errors = Partial<Record<'firstName' | 'lastName' | 'email' | 'phone' | 'company' | 'form', string>>

/**
 * One lead form for /demo, the pop-up and the home page. Posts to /api/lead with the picked features.
 * A plain two-column grid; variant "page" (/demo) puts it in a panel.
 */
export default function LeadForm({ id = 'lead', preset = [], compact = false, variant = 'panel' }: { id?: string; preset?: string[]; compact?: boolean; variant?: 'panel' | 'page' }) {
  const [picked, setPicked] = useState(preset[0] ?? '')
  const [state, setState] = useState<'idle' | 'sending' | 'ok'>('idle')
  const [errors, setErrors] = useState<Errors>({})
  const page = variant === 'page'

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
    const res = await postLead({ type: 'access', ...data, businessType: data.business, features: picked ? [picked] : [] })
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

  const field = (name: keyof Errors, label: string, props: Record<string, unknown> = {}) => (
    <div className="field">
      <label htmlFor={`${id}-${name}`}>{label}</label>
      <input id={`${id}-${name}`} name={name} aria-invalid={!!errors[name]} aria-describedby={errors[name] ? `${id}-${name}-err` : undefined} {...props} />
      {errors[name] && <span className="field__err" id={`${id}-${name}-err`}>{errors[name]}</span>}
    </div>
  )

  const form = (
    <form onSubmit={submit} className="form-grid lead-form" noValidate>
      <div className="field">
        <label htmlFor={`${id}-interest`}>{DF.interested}</label>
        <select id={`${id}-interest`} value={picked} onChange={(e) => setPicked(e.target.value)}>
          <option value="">{DF.select}</option>
          {features.map((f) => <option key={f.id} value={f.id}>{f.name}</option>)}
        </select>
      </div>
      <div className="field">
        <label htmlFor={`${id}-business`}>{DF.business}</label>
        <select id={`${id}-business`} name="business" defaultValue={BUSINESS[0]}>
          {BUSINESS.map((b) => <option key={b}>{b}</option>)}
        </select>
      </div>
      {field('firstName', DF.firstName, { autoComplete: 'given-name' })}
      {field('lastName', DF.lastName, { autoComplete: 'family-name' })}
      {field('email', DF.email.label, { type: 'email', autoComplete: 'email', placeholder: DF.email.placeholder })}
      {field('phone', DF.phone, { type: 'tel', autoComplete: 'tel', placeholder: DF.phonePlaceholder })}
      {field('company', DF.company, { autoComplete: 'organization', placeholder: DF.companyPlaceholder })}
      <div className="field"><label htmlFor={`${id}-shop`}>{DF.shop.label}</label><input id={`${id}-shop`} name="shop" placeholder={DF.shop.placeholder} /></div>
      {!compact && <div className="field full"><label htmlFor={`${id}-msg`}>{DF.message}</label><textarea id={`${id}-msg`} name="message" rows={3} /></div>}
      {errors.form && <p className="form-error full" role="alert">{errors.form}</p>}
      <div className="full">
        {page
          ? <button type="submit" className="pt-btn" disabled={state === 'sending'}>{state === 'sending' ? formText.sending : DF.submit}</button>
          : <Button type="submit" arrow disabled={state === 'sending'}>{state === 'sending' ? formText.sending : DF.submit}</Button>}
      </div>
    </form>
  )

  return page
    ? <div className="pt-about pt-demo-form"><h2 className="h3">{DF.heading}</h2>{form}</div>
    : form
}
