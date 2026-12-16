import { useMemo, useRef, useState } from 'react'
import PageShell, { Band } from '../components/PageShell'
import PageScene from '../components/PageScene'
import Tabs from '../components/Tabs'
import { Pill, Title } from '../sections/Flow'
import { useAccess } from '../lib/useAccess'
import { looks, SHOPIFY_URL } from '../data/content'
import { cta } from '../data/common'
import { integrationsPage as P, integrationTabs, integrationItems, liveIntegrations as LI, type IntegrationItem } from '../data/integrations'

const RM = P.reminders
const D = P.directory

type Item = IntegrationItem

// short names for the 3D tiles
const TOOLS = integrationItems.map((i) => ({ letter: i.letter, name: i.name.split(',')[0] }))
const LEADS = ['jumpsuit', 'hoodie', 'skirt', 'cargo-pants', 'partywear', 'suit'].map((s) => looks.find((l) => l.slug === s)!.tryon)

const TABS = integrationTabs
const ITEMS = integrationItems

const LEAD_ROWS = [
  { name: 'Anita Sharma', email: 'anita.sharma@example.com', phone: '+91 98765 43210', product: 'Linen Overshirt', status: 'Confirmed', sent: 'Shopify', date: 'Nov 19, 2026', look: true },
  { name: 'Rahul Verma', email: 'rahul.verma@example.com', phone: '+91 91234 56789', product: 'Linen Overshirt', status: 'Code sent', sent: '—', date: 'Nov 19, 2026', look: false },
  { name: 'Meera Nair', email: 'meera.nair@example.com', phone: '+91 90000 11122', product: 'Cotton Kurta', status: 'Confirmed', sent: 'Klaviyo', date: 'Nov 19, 2026', look: true },
  { name: 'Karthik Rao', email: 'karthik.rao@example.com', phone: '+91 98420 12345', product: 'Denim Jacket', status: 'Confirmed', sent: 'Klaviyo', date: 'Nov 19, 2026', look: true },
  { name: 'Sneha Iyer', email: 'sneha.iyer@example.com', phone: '+91 97900 45678', product: 'Floral Midi Dress', status: 'Submitted', sent: '—', date: 'Nov 18, 2026', look: false },
] as const

function IntegrationsHero({ onDemo }: { onDemo: () => void }) {
  const products = looks.slice(0, 6)
  return (
    <section className="int-hero" aria-labelledby="int-hero-title">
      <div className="wrap int-hero__grid">
        <div className="int-hero__copy">
          <span className="pt-chip"><i />{P.pill}</span>
          <Title id="int-hero-title" as="h1" left pre={P.title.pre} em={P.title.em} />
          <p className="int-hero__lede">{P.intro}</p>
          <div className="pt-phero__actions">
            <Pill href={SHOPIFY_URL}>{cta.install}</Pill>
            <Pill light onClick={onDemo}>{cta.demo}</Pill>
          </div>
          <div className="int-hero__proof"><span className="int-hero__pulse" /> Live on Shopify <b /> WhatsApp, email & automation</div>
        </div>
        <PageScene kind="hub" data={{ images: LEADS, tools: TOOLS }} label={P.sceneLabel} fallback={
        <div className="int-scene int-scene--phone" aria-label="Three-dimensional animation of a fashion shopping app with floating product cards" role="img">
          <div className="int-scene__glow" />
          <div className="int-phone-rig" aria-hidden="true">
            <div className="int-device">
              <div className="int-device__screen">
                <div className="int-device__status"><span>9:41</span><span>●●●　▰</span></div>
                <div className="int-device__nav"><b>Discover</b><span>⌕</span><span>♡</span></div>
                <div className="int-device__filters"><span>New in</span><span>Clothing</span><span>Essentials</span></div>
                <div className="int-device__products">
                  {products.slice(0, 4).map((product) => <div className="int-product" key={product.slug}>
                    <div className="int-product__image"><img loading="lazy" src={product.garment} alt="" /></div>
                    <b>{product.title}</b><span>See your fit&nbsp; ↗</span>
                  </div>)}
                </div>
                <div className="int-device__dock"><span>⌂</span><span>⌕</span><span>♡</span><span>◎</span></div>
              </div>
              <span className="int-device__island" />
            </div>
          </div>
          <div className="int-floats" aria-hidden="true">
            {products.map((product, i) => <div className={`int-float-card int-float-card--${i + 1}`} key={product.slug}>
              <img loading="lazy" src={product.garment} alt="" />
              <span><b>{product.category}</b><small>{product.title}</small></span>
              <i>↗</i>
            </div>)}
          </div>
          <span className="int-scene__count mono">02 / 06</span>
          <span className="int-scene__caption mono">Shopper experience / connected commerce</span>
        </div>
        } />
      </div>
    </section>
  )
}

function Card({ item }: { item: Item }) {
  return (
    <article className={`int-card${item.soon ? ' is-soon' : ''}`}>
      <div className="int-card__top">
        <span className="mono int-card__tag">{item.tab}</span>
        <span className="pill" title={P.card.proTitle}>{P.card.pro}</span>
        {item.soon && <span className="mono muted">{P.card.soon}</span>}
        {!item.soon && item.recommended && <span className="mono int-card__rec">{P.card.recommended}</span>}
      </div>
      <div className="int-card__body">
        <span className="int-badge" aria-hidden="true">{item.letter}</span>
        <div><h3>{item.name}</h3><p>{item.text}</p></div>
      </div>
    </article>
  )
}

const STEPS = RM.steps

function Reminders() {
  const [ch, setCh] = useState('whatsapp')
  const sample = useMemo(() => looks.find((l) => l.slug === LI.sampleLook) ?? looks[0], [])
  const title = sample.title.toLowerCase()
  const message = ch === 'whatsapp'
    ? { from: RM.whatsapp.from, channel: RM.whatsapp.account, label: 'YOUR SAVED TRY-ON', lead: RM.whatsapp.hello, body: `${RM.whatsapp.body(title)} ${RM.whatsapp.nudge}`, cta: RM.whatsapp.cta, sent: RM.whatsapp.sent }
    : { from: RM.email.from, channel: RM.email.account, label: RM.email.meta, lead: RM.email.subject, body: `${RM.email.hello} ${RM.email.body(title)}`, cta: RM.email.cta, sent: RM.email.sent }
  return (
    <section id="reminders" className="int-rem int-rem--new" aria-labelledby="int-rem-title">
      <div className="wrap int-rem__new-wrap">
        <header className="int-rem__new-head">
          <div>
            <p className="int-rem__eyebrow mono">CUSTOMER JOURNEY / AUTOMATED FOLLOW-UP</p>
            <h2 id="int-rem-title">WhatsApp or email.<br /><em>They come back for the look.</em></h2>
            <p>{RM.intro}</p>
          </div>
          <div className="int-rem__new-switch"><span className="mono">CHANNEL</span><Tabs idBase="rem" label={RM.channelLabel} value={ch} onChange={setCh} className="tabs--pill" items={[{ id: 'whatsapp', label: RM.channels.whatsapp }, { id: 'email', label: RM.channels.email }]} /></div>
        </header>
        <section className="int-rem__flow" aria-label={RM.kicker}>
          <div className="int-rem__flow-title"><span className="mono">{RM.kicker}</span><h3>{RM.title}</h3><p>{RM.body}</p></div>
          <ol className="int-rem__flow-steps">
            {STEPS.map(([t, d], i) => (
              <li key={t}><span className="int-rem__flow-n">0{i + 1}</span><h4>{t}</h4><p>{d ?? (ch === 'whatsapp' ? RM.lastStep.whatsapp : RM.lastStep.email)}</p></li>
            ))}
          </ol>
          <ul className="int-rem__flow-tags">{RM.chips.map((c) => <li className="mono" key={c}>{c}</li>)}</ul>
        </section>
        <div role="tabpanel" id="rem-panel" aria-labelledby={`rem-tab-${ch}`} className="int-rem__new-stage">
          <div className="int-rem__new-product">
            <img src={sample.tryon} alt={RM.imgAlt} loading="lazy" />
            <div><span className="mono">THE SAVED LOOK</span><b>{sample.title}</b><small>Size {sample.size} · Virtual try-on</small></div>
          </div>
          <div className="int-rem__new-time"><b>30</b><span className="mono">MINUTES<br />LATER</span><i /></div>
          <article className={`int-rem__new-message int-rem__new-message--${ch}`}>
            <div className="int-rem__new-message-head"><span className="int-rem__new-avatar">B</span><span><b>{message.from}</b><small>{message.channel}</small></span><span className="mono">{ch === 'email' ? RM.email.fresh : 'AUTOMATED MESSAGE'}</span></div>
            <div className="int-rem__new-message-copy"><span className="mono">{message.label}</span><h3>{message.lead}</h3><p>{message.body}</p><span className="int-rem__new-cta">{message.cta}<b>↗</b></span></div>
            <footer className="mono"><span>{message.sent}</span><span>BRIX TRY-ON</span></footer>
          </article>
          <span className="int-rem__new-caption mono">{RM.caption}</span>
        </div>
      </div>
    </section>
  )
}

function Directory() {
  const [view, setView] = useState('integrations')
  const [tab, setTab] = useState('All')
  const [q, setQ] = useState('')
  const [searching, setSearching] = useState(false)
  const input = useRef<HTMLInputElement>(null)
  const query = q.trim().toLowerCase()
  const count = (t: string) => (t === 'All' ? ITEMS.length : ITEMS.filter((i) => i.tab === t).length)
  const grouped = tab === 'All' && !query
  const filtered = ITEMS.filter((i) => (tab === 'All' || i.tab === tab) && (!query || `${i.name} ${i.tab} ${i.text}`.toLowerCase().includes(query)))
  const toggleSearch = () => {
    if (searching) { setSearching(false); setQ('') } else { setSearching(true); requestAnimationFrame(() => input.current?.focus()) }
  }
  const exportLeads = () => {
    const csv = ['Name,Email,Phone,Tried on,Status,Sent to,Captured', ...LEAD_ROWS.map((lead) => [lead.name, lead.email, lead.phone, lead.product, lead.status, lead.sent, lead.date].map((value) => `"${value.replaceAll('"', '""')}"`).join(','))].join('\n')
    const link = document.createElement('a')
    link.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
    link.download = 'brix-leads-sample.csv'
    link.click()
    URL.revokeObjectURL(link.href)
  }
  return (
    <Band id="tools" tone="night" pre={D.pre} em={D.em} className="int-dir"
      intro={<>{LI.directoryText} {D.intro}</>}>
      <div className={`int-dir__stage${view === 'leads' ? ' is-leads' : ''}`}>
        <div className="int-dir__lead-card" aria-hidden="true"><span className="mono">LEADS / LIVE</span><img loading="lazy" src={looks[0].tryon} alt="" /><strong>128</strong><small>TRY-ONS TODAY</small><p><b>9</b> confirmed <i /> <b>5</b> converted</p></div>
        <div className="int-dir__journey-node int-dir__journey-node--saved" aria-hidden="true"><i /><span className="mono">LOOK SAVED</span><b>01</b></div>
        <div className="int-dir__journey-node int-dir__journey-node--synced" aria-hidden="true"><i /><span className="mono">LEAD SYNCED</span><b>03</b></div>
        <div className="int-dir__look-card int-dir__look-card--left" aria-hidden="true"><img loading="lazy" src={looks[0].tryon} alt="" /><span><small className="mono">SAVED TRY-ON</small><b>{looks[0].title}</b></span></div>
        <div className="int-dir__look-card int-dir__look-card--right" aria-hidden="true"><img loading="lazy" src={looks[1].tryon} alt="" /><span><small className="mono">SHOPPER LOOK</small><b>{looks[1].title}</b></span></div>
        <div className={`int-frame int-dir__console${view === 'leads' ? ' is-leads' : ''}`}>
        <div className="int-frame__body">
          <Tabs idBase="intview" label={D.viewLabel} value={view} onChange={setView} className="tabs--pill" items={[{ id: 'integrations', label: D.views.integrations }, { id: 'leads', label: D.views.leads, badge: '50' }]} />
          <div role="tabpanel" id="intview-panel" aria-labelledby={`intview-tab-${view}`}>
            {view === 'leads' ? (
              <div className="int-leads-dashboard">
                <header className="int-leads-dashboard__head">
                  <div><span className="mono">LEAD OVERVIEW / SAMPLE DATA</span><h2>Leads</h2><p>{D.leadsBody}</p></div>
                  <button type="button" className="int-leads-dashboard__export" onClick={exportLeads}><span aria-hidden="true">↓</span> Export CSV</button>
                </header>
                <div className="int-leads-dashboard__stats" aria-label="Lead summary">
                  <article><b>15</b><span>Total leads</span></article><article><b>9</b><span>Confirmed email</span></article><article><b>9</b><span>With a try-on</span></article><article><b>5</b><span>Added to cart / bought</span></article><article><b>9</b><span>Sent to your tools</span></article>
                </div>
                <div className="int-leads-dashboard__filters" aria-label="Lead status filters"><span className="is-active">All <b>15</b></span><span>Confirmed <b>9</b></span><span>Code sent <b>3</b></span><span>Submitted <b>2</b></span><span>Typed only <b>1</b></span></div>
                <div className="int-leads-dashboard__table-wrap">
                  <table className="int-leads-dashboard__table"><thead><tr><th>Shopper</th><th>Tried on</th><th>Look</th><th>Status</th><th>Sent to</th><th>Captured</th></tr></thead><tbody>
                    {LEAD_ROWS.map((lead, index) => <tr key={lead.email}><td><div className="int-leads-dashboard__person"><span>{lead.name.split(' ').map((part) => part[0]).join('')}</span><div><b>{lead.email}</b><small>{lead.phone}</small></div></div></td><td><span className="int-leads-dashboard__thumb" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>{lead.product}</td><td>{lead.look ? <a href="#reminders">View look ↗</a> : <span className="muted">—</span>}</td><td><span className={`int-leads-dashboard__status int-leads-dashboard__status--${lead.status.toLowerCase().replace(' ', '-')}`}>{lead.status}</span></td><td>{lead.sent}</td><td>{lead.date}</td></tr>)}
                  </tbody></table>
                </div>
                <footer className="int-leads-dashboard__foot"><span>{D.leadsSample} · Illustrative preview</span><span>Showing 5 of 15 leads <b>←</b><b>→</b></span></footer>
              </div>
            ) : (
              <>
                <p className="muted int-dir__sub">{LI.directorySub} {D.sub}</p>
                <div className="int-toolbar">
                  <Tabs idBase="inttab" label={D.categoryLabel} value={tab} onChange={setTab} className="tabs--line" items={TABS.map((t) => ({ id: t, label: t, badge: count(t) }))} />
                  <div className="int-search">
                    {searching && <input ref={input} type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={D.search} aria-label={D.search} />}
                    <button type="button" className="int-search__btn" aria-label={searching ? D.closeSearch : D.search} aria-expanded={searching} onClick={toggleSearch}>
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{searching ? <path d="M18 6 6 18M6 6l12 12" /> : <><path d="m21 21-4.34-4.34" /><circle cx="11" cy="11" r="8" /></>}</svg>
                    </button>
                  </div>
                </div>
                <div role="tabpanel" id="inttab-panel" aria-labelledby={`inttab-tab-${tab}`}>
                  {grouped ? (
                    <>
                      <h3 className="int-group">{D.recommended}</h3>
                      <div className="int-grid">{ITEMS.filter((i) => i.recommended).map((i) => <Card key={i.name} item={i} />)}</div>
                      <h3 className="int-group">{D.more}</h3>
                      <div className="int-grid">{ITEMS.filter((i) => !i.recommended).map((i) => <Card key={i.name} item={i} />)}</div>
                    </>
                  ) : (
                    <>
                      <div className="int-grid">{filtered.map((i) => <Card key={i.name} item={i} />)}</div>
                      <p className="int-empty muted" role="status" aria-live="polite">{filtered.length === 0 ? D.none : ''}</p>
                    </>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      </div>
      </div>
    </Band>
  )
}

export default function Integrations() {
  const { show } = useAccess()
  return (
    <PageShell pill={P.pill} pre={P.title.pre} em={P.title.em} meta={P.meta} hero={<IntegrationsHero onDemo={() => show()} />}>
      <Reminders />
      <Directory />
      <Band tone="light" className="lv-ready">
        <div className="lv-center"><h2 className="pt-title"><em>{LI.ready}</em></h2><div className="pt-sol__cta"><Pill href={SHOPIFY_URL}>{cta.install}</Pill><Pill light onClick={() => show()}>{LI.demo}</Pill></div></div>
      </Band>
    </PageShell>
  )
}
