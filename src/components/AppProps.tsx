/**
 * The 3D pieces around the floating app window (sections/FloatWindow.tsx), one set per step of the story:
 *   products  product cards that flip to the shopper wearing the product
 *   button    the try-on button as a solid block, and the shopper it dresses
 *   results   try-ons, carts and orders as columns
 *   leads     the shopper's WhatsApp chat with the store
 * CSS 3D (styles/dashboard-3d.css), so words stay sharp. Markup shows the end state; `scripts` in AppScreens.tsx play it.
 */
import type { CSSProperties } from 'react'
import { lookBySlug } from '../data/content'
import { dashboard as D } from '../data/home'

const at = (i: number) => ({ ['--i']: i }) as CSSProperties
const F = D.fx

const Cards = () => (
  <>
    {F.cards.map((slug, i) => {
      const l = lookBySlug(slug)
      return (
        <div key={slug} className="fx-card" style={at(i)} data-card><div className="fx-flip is-on">
          <span className="fx-face"><img src={l.garment} alt="" width={424} height={632} loading="lazy" /><em>{F.off}</em></span>
          <span className="fx-face fx-face--back"><img src={l.tryon} alt="" width={424} height={632} loading="lazy" /><em>{F.on}</em></span>
        </div></div>
      )
    })}
  </>
)

const Dressed = () => {
  const l = lookBySlug(D.button.look), B = D.button
  return (
    <>
      <div className="fx-who is-worn" data-who><i /><img src={l.garmentCut} alt="" width={424} height={632} loading="lazy" /><img src={l.tryonHd} alt="" width={848} height={1264} loading="lazy" /><u /></div>
      <div className="fx-key" data-key style={{ ['--btn']: B.colours[B.pick] } as CSSProperties}>
        {Array.from({ length: 9 }, (_, i) => <i key={i} style={at(i)} />)}
        <span><strong data-say>{B.after}</strong><small>{B.sub2}</small></span>
      </div>
    </>
  )
}

const Columns = () => (
  <div className="fx-floor">
    {F.columns.map(([k, n, h], i) => (
      <div key={k} className="fx-col" style={{ ...at(i), ['--h']: h } as CSSProperties}>
        <i className="fx-col__front" /><i className="fx-col__side" /><i className="fx-col__top" />
        <p><b className="ap-num" data-n={n} data-pre="" data-suf="" data-late="true">{n}</b>{k}</p>
      </div>
    ))}
  </div>
)

/** line icons of the chat's header and input bar */
const Icon = ({ d, className }: { d: string; className?: string }) => <svg className={className} viewBox="0 0 24 24" aria-hidden="true"><path d={d} /></svg>
const BACK = 'M15 5l-7 7 7 7'
const VIDEO = 'M3 7h12v10H3zM15 10.5l6-3.5v10l-6-3.5'
const CALL = 'M5 4h4l2 5-2.500 1.500a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A15 15 0 0 1 3 6a2 2 0 0 1 2-2z'
const MORE = 'M12 5h.01M12 12h.01M12 19h.01'
const EMOJI = 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM8.500 14a4 4 0 0 0 7 0M9 9.500h.01M15 9.500h.01'
const CLIP = 'M20 11l-8.500 8.500a5 5 0 0 1-7-7L13 4a3.300 3.300 0 0 1 4.700 4.700L9.500 17a1.700 1.700 0 0 1-2.400-2.400L14.500 7'
const CAMERA = 'M4 8h3l2-3h6l2 3h3v11H4zM12 10.500a3 3 0 1 0 0 6 3 3 0 0 0 0-6z'
const MIC = 'M12 3a3 3 0 0 0-3 3v5a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zM5.500 11a6.500 6.500 0 0 0 13 0M12 17.500V21'
const SEND = 'M4 4l17 8-17 8 3-8zM7 12h14'
const REPLY = 'M10 7L5 12l5 5M5 12h8a6 6 0 0 1 6 6'
const DOUBLE = 'M1 6l3.500 3.500L12 1.500M8.500 9l.500.500 8-8'

const Phone = () => {
  const l = lookBySlug(F.chat.look), C = F.chat
  return (
    <div className="fx-phone">
      {Array.from({ length: 6 }, (_, i) => <i key={i} style={at(i)} />)}
      <div className="fx-phone__screen">
        <div className="wa-status"><b>{C.time}</b><svg viewBox="0 0 44 12" aria-hidden="true"><path d="M0 11V8h2v3zM4 11V6h2v5zM8 11V3h2v8zM12 11V1h2v10z" /><rect x="22" y="2" width="18" height="9" rx="2.500" fill="none" stroke="currentColor" /><rect x="24" y="4" width="12" height="5" rx="1" /><path d="M42 5v3h1.500V5z" /></svg></div>
        <header className="wa-head">
          <Icon d={BACK} />
          <span className="wa-avatar">{C.store.charAt(0)}<svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="16" fill="#25d366" /><path d="M16 6.500a9.500 9.500 0 0 0-8.100 14.400L6.600 25.600l4.900-1.300A9.500 9.500 0 1 0 16 6.500z" fill="none" stroke="#fff" strokeWidth="2" strokeLinejoin="round" /><path transform="translate(9.600 9.600) scale(.53)" fill="#fff" d="M6.600 10.800c1.400 2.800 3.800 5.100 6.600 6.600l2.200-2.200c.3-.3.700-.4 1-.2 1.100.4 2.300.6 3.600.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1-9.400 0-17-7.600-17-17 0-.6.4-1 1-1h3.500c.6 0 1 .4 1 1 0 1.200.2 2.500.6 3.600.1.3 0 .7-.2 1z" /></svg></span>
          <span className="wa-name"><b>{C.store}</b><span><small data-online>{C.online}</small><small data-typing>{C.typing}</small></span></span>
          <Icon d={VIDEO} /><Icon d={CALL} /><Icon d={MORE} />
        </header>
        <div className="wa-chat">
          <p className="wa-day">{C.day}</p>
          <div className="wa-incoming">
            <p className="wa-dots" data-typing><i /><i /><i /></p>
            <div className="fx-msg" data-msg>
              <img src={l.tryon} alt="" width={424} height={632} loading="lazy" />
              <p>{C.text}</p>
              <time>{C.time}</time>
              <strong><Icon d={REPLY} />{C.open}</strong>
            </div>
          </div>
          <p className="fx-reply" data-msg>{C.reply}
            <span className="wa-meta">{C.replyTime}
              <span className="wa-ticks">
                <svg data-tick="clock" viewBox="0 0 18 11" aria-hidden="true"><path d="M9 1a4.500 4.500 0 1 0 0 9 4.500 4.500 0 0 0 0-9zM9 3v2.500h2" /></svg>
                <svg data-tick="sent" viewBox="0 0 18 11" aria-hidden="true"><path d="M4 6l3.500 3.500L15 1.500" /></svg>
                <svg data-tick="got" viewBox="0 0 18 11" aria-hidden="true"><path d={DOUBLE} /></svg>
                <svg data-tick="read" viewBox="0 0 18 11" aria-hidden="true"><path d={DOUBLE} /></svg>
              </span>
            </span>
          </p>
        </div>
        <div className="wa-bar">
          <div className="wa-field"><Icon d={EMOJI} /><span><em data-hint>{C.input}</em><b data-draft>{C.reply}</b></span><Icon d={CLIP} /><Icon d={CAMERA} /></div>
          <div className="wa-go"><span data-mic><Icon d={MIC} /></span><span data-send><Icon d={SEND} /></span></div>
        </div>
      </div>
    </div>
  )
}

export const PROPS = [Cards, Dressed, Columns, Phone]
