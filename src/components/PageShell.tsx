import { useEffect, useRef, type ReactNode } from 'react'
import { Line } from './Ui'
import { useReveals } from '../lib/useReveals'
import { useDepth } from '../lib/useDepth'
import { Title } from '../sections/Flow'
import Footer from './Footer'

/**
 * Inner pages in the pointai.com layout: a centred page hero (pill, italic serif title, lede),
 * then full-width bands that alternate light and black, then the shared footer.
 * Pass `hero` to replace the default light hero, or `scene` to put a 3D scene under its text (`sceneName` picks the layout).
 */
export default function PageShell({ pill, pre, em, post, intro, meta, hero, scene, sceneName, actions, children }: {
  pill: string; pre?: ReactNode; em: ReactNode; post?: ReactNode; intro?: ReactNode; meta: string
  hero?: ReactNode; scene?: ReactNode; sceneName?: string; actions?: ReactNode; children?: ReactNode
}) {
  const ref = useRef<HTMLElement>(null)
  useReveals(ref)
  useDepth(ref)
  useEffect(() => { document.title = meta }, [meta])
  return (
    <>
      <main className="page pt pt-page" id="main" tabIndex={-1} ref={ref}>
        {hero ?? (
          <section className={`pt-phero light ${scene ? `pt-phero--3d pt-phero--${sceneName}` : ''}`}>
            <div className="wrap pt-phero__in">
              <span className="pt-chip reveal"><i />{pill}</span>
              <Title as="h1" pre={pre} em={em} post={post} />
              {intro && <p className="pt-phero__lede reveal">{intro}</p>}
              {actions && <div className="pt-phero__actions reveal">{actions}</div>}
            </div>
            {scene}
          </section>
        )}
        {children}
      </main>
      <Footer />
    </>
  )
}

export type Tone = 'light' | 'white' | 'dark' | 'night'

/** A full-width page band with an optional centred italic title and intro. */
export function Band({ id, tone = 'light', pre, em, post, intro, className = '', children }: {
  id?: string; tone?: Tone; pre?: ReactNode; em?: ReactNode; post?: ReactNode; intro?: ReactNode; className?: string; children?: ReactNode
}) {
  const hid = id ? `${id}-h` : undefined
  const theme = tone === 'dark' || tone === 'night' ? 'dark-solid' : 'light'
  return (
    <section id={id} className={`pt-band pt-band--${tone} ${theme} ${className}`} aria-labelledby={em ? hid : undefined}>
      <div className="wrap">
        {em && <Title id={hid} pre={pre} em={em} post={post} />}
        {intro && <p className="pt-band__intro reveal">{intro}</p>}
        {children}
      </div>
    </section>
  )
}

export { Line }
