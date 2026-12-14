import { Link } from 'react-router-dom'
import type { ReactNode, MouseEvent } from 'react'
import { scrollToTarget } from '../lib/smooth'

type BtnProps = {
  children: ReactNode
  variant?: 'solid' | 'ghost'
  size?: 'sm' | 'md'
  to?: string
  href?: string
  onClick?: (e: MouseEvent) => void
  type?: 'button' | 'submit'
  disabled?: boolean
  arrow?: boolean
  className?: string
}

const Arrow = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
)

export function Button({ children, variant = 'solid', size = 'md', to, href, onClick, type = 'button', disabled, arrow, className = '' }: BtnProps) {
  const cls = `btn btn--${variant} ${size === 'sm' ? 'btn--sm' : ''} ${className}`
  const inner = (
    <>
      <span>{children}</span>
      {arrow && <Arrow />}
    </>
  )
  if (to) {
    const hash = to.startsWith('/#') ? to.slice(1) : null
    return (
      <Link
        to={to}
        className={cls}
        data-magnetic
        onClick={(e) => {
          if (hash && location.pathname === '/') {
            e.preventDefault()
            scrollToTarget(hash)
          }
          onClick?.(e)
        }}
      >
        {inner}
      </Link>
    )
  }
  if (href)
    return (
      <a href={href} className={cls} data-magnetic onClick={onClick}>
        {inner}
      </a>
    )
  return (
    <button type={type} className={cls} data-magnetic onClick={onClick} disabled={disabled}>
      {inner}
    </button>
  )
}

/** One masked line of a heading. Animated by .split-line > span in GSAP. */
export const Line = ({ children }: { children: ReactNode }) => (
  <span className="split-line">
    <span>{children}</span>
  </span>
)

/** Monochrome status pill for features that are not live yet. Renders nothing for live features. */
export function StatusPill({ status }: { status: 'live' | 'early-access' | 'coming-soon' }) {
  if (status === 'live') return null
  return <span className="pill">{status === 'early-access' ? 'Early access' : 'Coming soon'}</span>
}
