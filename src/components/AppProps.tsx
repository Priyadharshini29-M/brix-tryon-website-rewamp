/**
 * The 3D pieces around the floating app window (sections/FloatWindow.tsx), one set per step of the story:
 *   products  product cards that flip to the shopper wearing the product
 *   button    the try-on button as a solid block, and the shopper it dresses
 *   results   try-ons, carts and orders as columns
 *   leads     looks that fly into the shopper's phone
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

const Phone = () => {
  const l = lookBySlug(F.chat.look)
  return (
    <>
      <div className="fx-phone">
        {Array.from({ length: 6 }, (_, i) => <i key={i} style={at(i)} />)}
        <div className="fx-phone__screen">
          <header><b>{F.chat.store}</b><small>{F.chat.state}</small></header>
          <div className="fx-msg" data-msg><img src={l.tryon} alt="" width={424} height={632} loading="lazy" /><p>{F.chat.text}</p><strong>{F.chat.open}</strong></div>
          <p className="fx-reply" data-msg>{F.chat.reply}</p>
        </div>
      </div>
      {F.flying.map((slug, i) => <img key={slug} className="fx-fly" data-fly style={at(i)} src={lookBySlug(slug).tryon} alt="" width={424} height={632} loading="lazy" />)}
    </>
  )
}

export const PROPS = [Cards, Dressed, Columns, Phone]
