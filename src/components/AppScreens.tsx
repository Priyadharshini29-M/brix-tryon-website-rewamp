/**
 * The four screens of the Brix app shown in the floating window (sections/FloatWindow.tsx), redrawn from the real app
 * so they stay sharp at any size. They are pictures of an app, not controls: plain spans, hidden from screen readers.
 * Markup shows the END of each little story (that is what reduced motion sees); `scripts` rewinds it and plays it.
 * data-t marks what the pointer goes to, data-n a number that counts up.
 */
import type { CSSProperties, ReactNode } from 'react'
import { gsap } from '../lib/gsap'
import { lookBySlug } from '../data/content'
import { dashboard as D } from '../data/home'

const int = (n: number) => Math.round(n).toLocaleString('en-IN')
const Num = ({ n, pre = '', suf = '', late }: { n: number; pre?: string; suf?: string; late?: boolean }) => <span className="ap-num" data-n={n} data-pre={pre} data-suf={suf} data-late={late || undefined}>{pre}{int(n)}{suf}</span>
const share = (pct: number) => ({ ['--w']: pct / 100 }) as CSSProperties
const Bar = ({ pct, late, tone = '' }: { pct: number; late?: boolean; tone?: string }) => <span className={`ap-bar ${tone} ${late ? 'is-late' : ''}`}><i style={share(pct)} /></span>
const Btn = ({ children, kind = '', t }: { children: ReactNode; kind?: string; t?: string }) => <span className={`ap-btn ${kind}`} data-t={t}>{children}</span>
const Thumb = ({ look, alt = false }: { look: string; alt?: boolean }) => <img className="ap-thumb" src={alt ? lookBySlug(look).tryon : lookBySlug(look).garment} alt="" width={424} height={632} loading="lazy" />
const Head = ({ title, text, children }: { title: string; text: string; children?: ReactNode }) => <div className="ap-head"><div><b>{title}</b><p>{text}</p></div><div className="ap-acts">{children}</div></div>

export function Products() {
  const P = D.products, n = P.list.length
  return (
    <>
      <Head title={P.title} text={P.text}>{P.actions.map((a) => <Btn key={a} kind="is-grey ap-wide">{a}</Btn>)}<Btn kind="is-dark" t="all">{P.all}</Btn></Head>
      <div className="ap-card ap-table">
        <div className="ap-tools"><span className="ap-seg">{P.views.map((v, i) => <span key={v} className={i ? '' : 'is-on'}>{v}</span>)}</span><span className="ap-search ap-wide">{P.search}</span></div>
        <div className="ap-pills"><span className="is-on">{P.filters.all} ({n})</span><span>{P.filters.on} (<i data-c="on">{n}</i>)</span><span>{P.filters.link} (<i data-c="link">0</i>)</span><span>{P.filters.off} (0)</span></div>
        <div className="ap-tr ap-tr--p ap-th">{P.cols.map((c) => <span key={c}>{c}</span>)}</div>
        {P.list.map(([name, look, count]) => (
          <div key={name} className="ap-tr ap-tr--p is-live" data-row>
            <span className="ap-who"><Thumb look={look} /><span><b>{name}</b><small>{P.store}{name.toLowerCase().replace(/ /g, '-')}</small></span></span>
            <span><em className="ap-tag is-blue if-link">{P.filters.link}</em><em className="ap-tag is-green if-on">{P.filters.on}</em></span>
            <span><Btn kind="is-line">{P.view} · {count}</Btn></span>
            <span className="ap-rowacts">{P.row.map((r, i) => <Btn key={r} kind={i ? 'is-line' : 'is-blue'}>{r}</Btn>)}</span>
            <span className="ap-switch"><i>{P.filters.off}</i><i className="sw-on">{P.filters.on}</i><i className="sw-link">{P.filters.link}</i></span>
          </div>
        ))}
      </div>
    </>
  )
}

export function Settings() {
  const B = D.button, look = lookBySlug(B.look)
  return (
    <>
      <Head title={B.title} text={B.text}><span className="ap-save"><span className="if-saved">{B.saved}</span><span className="if-dirty">{B.unsaved}</span><Btn kind="is-grey ap-wide">{B.discard}</Btn><Btn kind="is-dark" t="save">{B.save}</Btn></span></Head>
      <div className="ap-tabs">{B.tabs.map((t, i) => <span key={t} className={i ? '' : 'is-on'}>{t}</span>)}</div>
      <div className="ap-cols">
        <div className="ap-card ap-side ap-wide">
          <small>{B.where}</small>
          {B.spots.map(([t, d], i) => <div key={t} className={`ap-spot ${i ? '' : 'is-on'}`}><span><b>{t}</b><small>{d}</small></span><em className="ap-tag is-green">{B.on}</em></div>)}
          <ul>{B.sub.map((s, i) => <li key={s} className={i ? '' : 'is-on'}>{s}</li>)}</ul>
          <small>{B.rules}</small>
          {B.limits.map(([t, d]) => <div key={t} className="ap-spot"><span><b>{t}</b><small>{d}</small></span><em className="ap-tag is-green">{B.on}</em></div>)}
        </div>
        <div className="ap-card ap-parts">
          <b className="ap-h">{B.page}</b><p>{B.pageText}</p>
          {B.parts.map(([t, d], i) => (
            <div key={t} className={`ap-part ${i === 1 ? 'is-open' : ''}`} data-t={`part${i}`}>
              <i>{i + 1}</i><span><b>{t}</b><small>{d}</small></span><u />
              {i === 0 && <div className="ap-more"><span className="ap-input" data-say>{B.after}</span></div>}
              {i === 1 && <div className="ap-more ap-swatches">{B.colours.map((c, k) => <span key={c} data-t={`col${k}`} className={k === B.pick ? 'is-on' : ''} style={{ background: c }} />)}</div>}
            </div>
          ))}
        </div>
        <div className="ap-card ap-prev">
          <div className="ap-row"><b className="ap-h">{B.preview}</b><span className="ap-seg">{B.devices.map((v, i) => <span key={v} className={i ? '' : 'is-on'}>{v}</span>)}</span></div>
          <div className="ap-shop">
            <div className="ap-shop__bar"><i /><i /><i /><span>{B.url}</span></div>
            <div className="ap-shop__in">
              <img src={look.garment} alt="" width={424} height={632} loading="lazy" />
              <div>
                <small>{B.store}</small><b>{B.product}</b><p>{B.price}</p>
                <span className="ap-buy is-dark">{B.cart}</span><span className="ap-buy">{B.buy}</span>
                <span className="ap-buy ap-try" style={{ ['--btn']: B.colours[B.pick] } as CSSProperties} data-t="try"><strong data-say>{B.after}</strong><small>{B.sub2}</small></span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}

export function Results() {
  const R = D.results, top = Math.max(...R.days)
  return (
    <>
      <Head title={R.title} text={R.text}><span className="ap-live"><i />{R.live}</span></Head>
      <div className="ap-card ap-grid3">
        <div className="ap-sub"><div className="ap-row"><b>{R.credits.t}</b><em className="ap-tag is-green">{R.credits.tag}</em></div><p><strong><Num n={R.credits.left} /></strong> of {R.credits.of} {R.credits.text}</p><Bar pct={(R.credits.left / R.credits.of) * 100} tone="is-green" /></div>
        <div className="ap-sub ap-wide"><b>{R.top.t}</b><div className="ap-row is-start"><span className="ap-pack"><b>{R.top.n}</b>{R.top.d}</span><Btn kind="is-dark">{R.top.btn}</Btn></div></div>
        <div className="ap-sub is-green ap-wide"><b>{R.pro.t}</b><p>{R.pro.d}</p><Btn kind="is-green">{R.pro.btn}</Btn></div>
      </div>
      <div className="ap-row"><b className="ap-h">{R.perf}</b><Btn kind="is-line">{R.range}</Btn></div>
      <div className="ap-grid4">
        {R.stats.map((s) => <div key={s.k} className="ap-card ap-stat"><p>{s.k}</p><strong><Num n={s.n} pre={s.pre} suf={s.suf} /></strong><small>{s.d}</small><span className="ap-spark">{s.bars.map((b, i) => <i key={i} style={share(b * 11)} />)}</span></div>)}
      </div>
      <b className="ap-h" data-t="growth">{R.growth}</b>
      <div className="ap-grid3">
        {R.feats.map((f, i) => <div key={f.t} className="ap-card ap-feat"><div className="ap-row"><b>{f.t}</b><em className="ap-tag is-green">{i === 2 ? 'Pro' : R.on}</em></div><p><strong><Num n={f.n} /></strong> {f.d}</p><div className="ap-note">{f.box}</div><Btn kind={['is-line', 'is-blue', 'is-green'][i]}>{f.btn}</Btn></div>)}
      </div>
      <div className="ap-split" data-t="funnel">
        <div className="ap-card"><div className="ap-row"><b>{R.funnelTitle}</b><small>{R.funnelNote}</small></div>
          {R.funnel.map(([k, n, pct, d]) => <div key={k} className="ap-step"><p>{k}<span><b><Num n={n} late /></b>{d && ` · ${d}`}</span></p><Bar pct={pct} late /></div>)}
        </div>
        <div className="ap-card ap-daybox"><div className="ap-row"><b>{R.daysTitle}</b><small>{R.daysNote}</small></div><div className="ap-days">{R.days.map((n, i) => <i key={i} style={share((n / top) * 100)} />)}</div></div>
      </div>
    </>
  )
}

export function Leads() {
  const L = D.leads
  return (
    <>
      <Head title={L.title} text={L.text}><Btn kind="is-line ap-wide">{L.range}</Btn><Btn kind="is-blue">{L.export}</Btn></Head>
      <div className="ap-card"><b>{L.doTitle}</b>
        <div className="ap-grid3 ap-ways">{L.ways.map(([t, d, tag], i) => <div key={t} className={`ap-sub ${i === 2 ? 'is-pick' : 'ap-wide'}`}><div className="ap-row"><b>{t}</b><em className={`ap-tag ${i === 2 ? 'is-dark' : 'is-green'}`}>{tag}</em></div><p>{d}</p>{i === 2 && <span className="ap-btn is-green is-done" data-t="connect"><span className="if-new">{L.connect}</span><span className="if-done">{L.connected}</span></span>}</div>)}</div>
      </div>
      <div className="ap-grid4">{L.stats.map((s) => <div key={s.k} className="ap-card ap-stat"><p>{s.k}</p><strong><Num n={s.n} pre={s.pre} /></strong><small>{s.d}</small></div>)}</div>
      <div className="ap-card ap-table" data-t="db">
        <div className="ap-tools"><b className="ap-h">{L.db}</b><span className="ap-pills is-inline">{L.filters.map((f, i) => <span key={f} data-t={`f${i}`} className={i === 2 ? 'is-on' : ''}>{f}</span>)}</span></div>
        <div className="ap-tr ap-tr--l ap-th">{L.cols.map((c) => <span key={c}>{c}</span>)}</div>
        {L.people.map(([name, contact, look, bought, seen]) => (
          <div key={name} className={`ap-fold ${bought ? 'is-shut' : 'is-sent'}`} data-buy={bought}><div className="ap-tr ap-tr--l">
            <span className="ap-who"><Thumb look={look} alt /><b>{name}</b></span><span>{contact}</span><span>{lookBySlug(look).title}</span>
            <span><em className={`ap-tag ${bought ? 'is-green' : ''}`}>{bought ? L.yes : L.no}</em></span><span>{seen}</span>
            <span><em className="ap-tag is-line if-wait">{L.wait}</em><em className="ap-tag is-green if-sent">{L.sent}</em></span>
          </div></div>
        ))}
      </div>
    </>
  )
}

export const SCREENS = [Products, Settings, Results, Leads]

/* ---------------- what happens on each screen ---------------- */

export type Stage = {
  /** the screen (slides inside the window), the window's view, the pointer, the message at the bottom */
  ap: HTMLElement; view: HTMLElement; hand: HTMLElement; toast: HTMLElement
  /** the 3D pieces around the window (AppProps.tsx) */
  fx: HTMLElement
  /** counts the numbers: early ones and late ones, 0…1 */
  count(c: number, l: number): void
}
type TL = gsap.core.Timeline

/** where the pieces come from: out of the window, which stands left of them on steps 2 and 4 and right on 1 and 3 (above them on phones) */
const burst = ({ fx }: Stage) => {
  const flat = fx.offsetTop > 40, left = fx.dataset.side === 'right'
  return { x: flat ? 0 : (left ? -1 : 1) * fx.offsetWidth * 0.9, y: flat ? -160 : 0, z: -220, scale: 0.3, opacity: 0 }
}

function tools({ ap, view, hand }: Stage, tl: TL) {
  const $ = (s: string) => ap.querySelector<HTMLElement>(s)!
  const spot = (el: HTMLElement) => {
    let x = 0, y = 0
    for (let n: HTMLElement | null = el; n && n !== ap; n = n.offsetParent as HTMLElement | null) { x += n.offsetLeft; y += n.offsetTop }
    return { x, y }
  }
  const T = (t: string) => $(`[data-t="${t}"]`)
  return {
    $, T,
    /** pointer glides to the middle of a target (`fx`: how far across it) */
    move: (t: string, d = 0.8, fx = 0.5) => tl.to(hand, { x: () => spot(T(t)).x + T(t).offsetWidth * fx, y: () => spot(T(t)).y + Math.min(T(t).offsetHeight * 0.55, 34), opacity: 1, duration: d, ease: 'power2.inOut' }),
    click: (fn?: () => void, t?: string) => {
      tl.to(hand, { scale: 0.78, duration: 0.11 })
      if (t) tl.to(T(t), { scale: 0.95, duration: 0.11 }, '<')
      tl.call(() => { fn?.() })
      tl.to(hand, { scale: 1, duration: 0.2 })
      if (t) tl.to(T(t), { scale: 1, duration: 0.2 }, '<')
    },
    /** the page scrolls inside the window until the target is near its top */
    pan: (t: string | null, d = 1.1, gap = 18) => tl.to(ap, { y: () => -Math.min(Math.max(0, ap.offsetHeight - view.clientHeight), t ? Math.max(0, spot(T(t)).y - gap) : 1e5), duration: d, ease: 'power2.inOut' }),
    wait: (d: number) => tl.to({}, { duration: d }),
  }
}

export const scripts: ((s: Stage, tl: TL) => void)[] = [
  // products: "Turn on everything", and every collection switches on
  (s, tl) => {
    const { $, move, click, pan, wait } = tools(s, tl), rows = [...s.ap.querySelectorAll('[data-row]')]
    const tell = () => { const n = rows.filter((r) => r.classList.contains('is-live')).length; $('[data-c="on"]').textContent = String(n); $('[data-c="link"]').textContent = String(rows.length - n) }
    const cards = [...s.fx.querySelectorAll('[data-card]')], flips = cards.map((c) => c.firstElementChild!)
    flips.forEach((f) => f.classList.remove('is-on'))
    tl.from(cards, { ...burst(s), duration: 1.1, stagger: 0.12, ease: 'back.out(1.3)' }, 0.35)
    rows.forEach((r) => r.classList.remove('is-live'))
    tell()
    wait(0.7)
    move('all', 1)
    click(undefined, 'all')
    rows.forEach((r, i) => { tl.call(() => { r.classList.add('is-live'); if (i % 2 === 0) flips[i / 2]?.classList.add('is-on'); tell() }); wait(0.18) })
    tl.to(s.hand, { opacity: 0, duration: 0.3 }, '<')
    pan(null, 1.4)
    wait(1.5)
  },
  // settings: new words, new colour, save
  (s, tl) => {
    const { ap, view } = s, { $, T, move, click, pan, wait } = tools(s, tl), B = D.button
    const says = [...ap.querySelectorAll('[data-say]'), ...s.fx.querySelectorAll('[data-say]')], key = s.fx.querySelector<HTMLElement>('[data-key]')!, who = s.fx.querySelector<HTMLElement>('[data-who]')!
    const part = [T('part0'), T('part1')], save = $('.ap-save')
    const open = (i: number) => part.forEach((p, k) => p.classList.toggle('is-open', k === i))
    const say = (n: number) => says.forEach((e) => { e.textContent = n < 0 ? B.before : B.after.slice(0, n) || ' ' })
    const colour = (k: number) => { T('try').style.setProperty('--btn', B.colours[k]); key.style.setProperty('--btn', B.colours[k]); B.colours.forEach((_, i) => T(`col${i}`).classList.toggle('is-on', i === k)) }
    const stacked = view.clientWidth < 700, above = view.clientHeight < 480 ? 10 : 84
    open(-1); say(-1); colour(0)
    who.classList.remove('is-worn')
    tl.from(who, { ...burst(s), duration: 1.1, ease: 'power3.out' }, 0.3)
    tl.from(key, { ...burst(s), rotateX: -70, duration: 1.1, ease: 'back.out(1.5)' }, 0.5)
    wait(0.6)
    pan('part0', 0.8, stacked ? 60 : above) // the words and the button they change, both in sight
    move('part0', 0.9, 0.7)
    click(() => open(0))
    wait(0.35)
    const typed = { n: 0 }
    tl.to(typed, { n: B.after.length, duration: 1.3, ease: 'none', onStart: () => save.classList.add('is-dirty'), onUpdate: () => say(Math.round(typed.n)) })
    wait(0.3)
    move('part1', 0.6, 0.7)
    click(() => open(1))
    wait(0.4)
    move('col2', 0.6)
    click(() => colour(B.pick), 'col2')
    tl.to(key, { rotateY: '+=360', duration: 1.1, ease: 'power2.inOut' }, '<')
    wait(0.5)
    if (stacked) pan('try', 1, 300)
    wait(1)
    pan('save', 0.9)
    move('save', 0.9)
    click(() => save.classList.remove('is-dirty'), 'save')
    tl.to(s.hand, { opacity: 0, duration: 0.3 }, '+=.2')
    pan(stacked ? 'try' : 'part0', 0.9, stacked ? 300 : above)
    // the big button is pressed, and the shopper is wearing it
    tl.to(key, { z: '-=46', duration: 0.18, ease: 'power2.in' }, '<.5')
    tl.call(() => who.classList.add('is-worn'))
    tl.to(key, { z: '+=46', duration: 0.5, ease: 'back.out(3)' })
    wait(2)
  },
  // results: numbers count up, then the funnel fills
  (s, tl) => {
    const { pan, wait } = tools(s, tl), k = { c: 0, l: 0 }
    s.count(0, 0)
    const cols = s.fx.querySelectorAll('.fx-col')
    gsap.set(cols, { '--g': 0.02 })
    tl.from('.fx-floor', { ...burst(s), duration: 1.1, ease: 'power3.out' }, 0.3)
    tl.to(k, { c: 1, duration: 2, ease: 'power2.out', onUpdate: () => s.count(k.c, k.l) }, 0.4)
    wait(0.9)
    pan('growth', 1.2)
    wait(1.7)
    pan('funnel', 1.2)
    tl.to(k, { l: 1, duration: 1.7, ease: 'power2.out', onUpdate: () => s.count(k.c, k.l) }, '-=.5')
    tl.to(cols, { '--g': 1, duration: 1.3, stagger: 0.18, ease: 'back.out(1.25)' }, '<')
    wait(1.8)
  },
  // leads: connect WhatsApp, keep the ones who left, send them their look
  (s, tl) => {
    const { ap, toast } = s, { T, move, click, pan, wait } = tools(s, tl), k = { c: 0 }
    const folds = [...ap.querySelectorAll<HTMLElement>('.ap-fold')], left = folds.filter((f) => f.dataset.buy === '0')
    const filter = (i: number) => [0, 1, 2].forEach((n) => T(`f${n}`).classList.toggle('is-on', n === i))
    T('connect').classList.remove('is-done')
    folds.forEach((f) => f.classList.remove('is-shut', 'is-sent'))
    filter(0)
    const $$ = (q: string) => s.fx.querySelectorAll(q)
    const msgs = $$('[data-msg]'), typing = $$('[data-typing]'), online = $$('[data-online]'), hint = $$('[data-hint]'), draft = $$('[data-draft]'), mic = $$('[data-mic]'), send = $$('[data-send]')
    const tick = (name: string) => $$(`[data-tick="${name}"]`)
    gsap.set(msgs, { opacity: 0, y: 26, scale: 0.9 })
    tl.from('.fx-phone', { ...burst(s), rotateY: 80, duration: 1.2, ease: 'power3.out' }, 0.35)
    // as it happens in WhatsApp: the store types, the message lands, the shopper types back and the ticks turn blue
    gsap.set([typing, draft, send, tick('clock'), tick('sent'), tick('got'), tick('read')], { autoAlpha: 0 })
    gsap.set([online, hint, mic], { autoAlpha: 1 })
    gsap.set(draft, { clipPath: 'inset(0 100% 0 0)' })
    const swap = (from: Element | NodeList, to: Element | NodeList, at?: string | number) => { tl.to(from, { autoAlpha: 0, duration: 0.12 }, at); tl.to(to, { autoAlpha: 1, duration: 0.12 }, '<') }
    s.count(0, 1)
    tl.to(k, { c: 1, duration: 1.5, ease: 'power2.out', onUpdate: () => s.count(k.c, 1) }, 0.3)
    move('connect', 0.9)
    click(() => T('connect').classList.add('is-done'), 'connect')
    swap(online, typing)
    wait(0.8)
    pan('db', 1.1)
    wait(0.3)
    move('f2', 0.9)
    click(() => { filter(2); folds.forEach((f) => f.classList.toggle('is-shut', f.dataset.buy === '1')) }, 'f2')
    tl.to(s.hand, { opacity: 0, duration: 0.3 }, '+=.2')
    wait(0.3)
    left.forEach((f) => { tl.call(() => f.classList.add('is-sent')); wait(0.22) })
    swap(typing, online)
    tl.to(msgs[0], { opacity: 1, y: 0, scale: 1, duration: 0.35, ease: 'power2.out' }, '<')
    tl.call(() => toast.classList.add('is-on'))
    wait(1)
    swap(hint, draft)
    swap(mic, send, '<')
    tl.to(draft, { clipPath: 'inset(0 0% 0 0)', duration: 1, ease: 'steps(14)' })
    wait(0.25)
    swap(draft, hint)
    swap(send, mic, '<')
    tl.to(msgs[1], { opacity: 1, y: 0, scale: 1, duration: 0.3, ease: 'power2.out' }, '<')
    tl.to(tick('clock'), { autoAlpha: 1, duration: 0.05 }, '<')
    wait(0.35)
    swap(tick('clock'), tick('sent'))
    wait(0.35)
    swap(tick('sent'), tick('got'))
    wait(0.45)
    swap(tick('got'), tick('read'))
    wait(2)
  },
]
