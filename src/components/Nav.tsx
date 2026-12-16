import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { nav, features, statusLabel, SHOPIFY_URL } from '../data/content'
import { cta, menu, brandAlt } from '../data/common'
import { Button } from './Ui'
import { useAccess } from '../lib/useAccess'
import { scrollToTarget, stopScroll, startScroll } from '../lib/smooth'
import { ScrollTrigger } from '../lib/gsap'

export default function Nav() {
  const [open, setOpen] = useState(false)
  const [mega, setMega] = useState(false)
  const [light, setLight] = useState(false)
  const [hidden, setHidden] = useState(false)
  const { show } = useAccess()
  const loc = useLocation()
  const megaRef = useRef<HTMLDivElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)

  useEffect(() => { setOpen(false); setMega(false) }, [loc.pathname, loc.hash])
  useEffect(() => { open ? stopScroll() : startScroll() }, [open])

  // close the mega-menu on Escape or outside click
  useEffect(() => {
    if (!mega) return
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { setMega(false); trigger.current?.focus(); return }
      if (e.key !== 'Tab') return
      // The menu sits after the whole bar in the DOM: route Tab from the trigger into it, and out of it back to the bar.
      const items = [...(megaRef.current?.querySelectorAll<HTMLElement>('a, button') ?? [])]
      const nextInBar = trigger.current?.parentElement?.querySelector<HTMLElement>('a')
      const at = document.activeElement
      let to: HTMLElement | null | undefined = null
      if (!e.shiftKey && at === trigger.current) to = items[0]
      else if (!e.shiftKey && at === items[items.length - 1]) { to = nextInBar; setMega(false) }
      else if (e.shiftKey && at === items[0]) to = trigger.current
      else if (e.shiftKey && at === nextInBar) to = items[items.length - 1]
      if (to) { e.preventDefault(); to.focus() }
    }
    const click = (e: MouseEvent) => { if (!megaRef.current?.contains(e.target as Node) && !trigger.current?.contains(e.target as Node)) setMega(false) }
    window.addEventListener('keydown', key)
    window.addEventListener('mousedown', click)
    return () => { window.removeEventListener('keydown', key); window.removeEventListener('mousedown', click) }
  }, [mega])

  // stay visible through the first section (the hero, including its pinned scroll story); after that,
  // hide on scroll down and show on scroll up. Flip to a light bar over light bands.
  useEffect(() => {
    let last = window.scrollY
    const heroEnd = () => {
      const first = document.querySelector<HTMLElement>('#main > section, #main > div > section')
      return first ? first.offsetTop + first.offsetHeight - 120 : 160
    }
    const onScroll = () => {
      const y = window.scrollY
      if (y < heroEnd()) setHidden(false)
      else if (y > last + 4) { setHidden(true); setMega(false) }
      else if (y < last - 4) setHidden(false)
      last = y
      // the bar itself sits at this point: look at what is underneath it
      const under = document.elementsFromPoint(window.innerWidth / 2, 46).find((el) => !el.closest('.nav'))
      setLight(!!under?.closest('.light, .pt-map, .pt-journey, .pt-fit'))
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    onScroll()
    ScrollTrigger.addEventListener('refresh', onScroll)
    // a page that is still loading arrives later: look again once it is there
    const ro = new ResizeObserver(onScroll)
    ro.observe(document.body)
    return () => { ro.disconnect(); window.removeEventListener('scroll', onScroll); ScrollTrigger.removeEventListener('refresh', onScroll) }
  }, [loc.pathname])

  // same-page anchors scroll smoothly instead of re-routing
  const go = (to: string) => (e: React.MouseEvent) => {
    const [path, hash] = to.split('#')
    if (hash && loc.pathname === (path || '/')) { e.preventDefault(); scrollToTarget('#' + hash); setOpen(false); setMega(false) }
  }

  return (
    <>
      <header className={`nav ${!open ? 'nav--light' : ''} ${hidden && !open ? 'nav--hidden' : ''}`}>
        <div className="nav__bar">
          <Link to="/" className="brand" aria-label={menu.homeLabel} data-magnetic>
            <img className="brand__mark" src="/assets/img/logo/brix-tryon-wordmark.png" alt={brandAlt} width={430} height={138} />
          </Link>
          <nav className="nav__links" aria-label={menu.primaryLabel}>
            <button ref={trigger} className="nav__drop" aria-expanded={mega} aria-controls="mega" onClick={() => setMega((m) => !m)}>
              {menu.solutions} <i aria-hidden="true" />
            </button>
            {nav.map((n) => (<NavLink key={n.to} to={n.to}>{n.label}</NavLink>))}
          </nav>
          <div className="nav__right">
            <Button size="sm" variant="ghost" onClick={show}>{cta.demoShort}</Button>
            <Button size="sm" href={SHOPIFY_URL}>{cta.installShort}</Button>
            <button className="nav__burger" aria-expanded={open} aria-controls="menu" aria-label={open ? menu.close : menu.open} onClick={() => setOpen((o) => !o)}>
              <i /><i />
            </button>
          </div>
        </div>
        <div className="mega" id="mega" ref={megaRef} data-open={mega} hidden={!mega}>
          <div className="mega__grid">
            {features.map((f, i) => (
              <Link key={f.id} to={`/solutions#${f.id}`} className="mega__card" onClick={go(`/solutions#${f.id}`)}>
                <span className="mono muted">0{i + 1}</span>
                <span className="mega__name">{f.name}{f.status !== 'live' && <span className="pill">{statusLabel[f.status]}</span>}</span>
                <span className="mega__line">{f.oneLiner}</span>
              </Link>
            ))}
          </div>
          <div className="mega__foot">
            <Link to="/solutions" className="link-arrow">{menu.megaLinks.all}</Link>
            <Link to="/solutions#merchant-controls" className="link-arrow" onClick={go('/solutions#merchant-controls')}>{menu.megaLinks.controls}</Link>
            <Link to="/solutions#gallery" className="link-arrow" onClick={go('/solutions#gallery')}>{menu.megaLinks.examples}</Link>
          </div>
        </div>
      </header>
      <div className="menu" id="menu" data-open={open} aria-hidden={!open}>
        <nav aria-label={menu.mobileLabel}>
          <Link to="/solutions" className="menu__link" tabIndex={open ? 0 : -1}>{menu.solutions}</Link>
          <ul className="menu__sub">
            {features.map((f) => (
              <li key={f.id}><Link to={`/solutions#${f.id}`} onClick={go(`/solutions#${f.id}`)} tabIndex={open ? 0 : -1}>{f.name}</Link></li>
            ))}
          </ul>
          {nav.map((n) => (
            <Link key={n.to} to={n.to} className="menu__link" tabIndex={open ? 0 : -1}>{n.label}</Link>
          ))}
        </nav>
        <div style={{ display: 'grid', gap: 12 }}>
          <Button href={SHOPIFY_URL} arrow>{cta.install}</Button>
          <Button variant="ghost" onClick={() => { setOpen(false); show() }}>{cta.demo}</Button>
        </div>
      </div>
    </>
  )
}
