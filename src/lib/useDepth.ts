import { useEffect, type RefObject } from 'react'
import { prefersReducedMotion } from './scene'

/** cards and pictures on the menu pages that swing into place */
const PIECES = [
  '.pt-sol__visual', '.pt-mm__picks', '.pt-phone', '.lv-split__media', '.lv-sizecard', '.mc-browser', '.ex__grid', '.pt-step',
  '.plan', '.enterprise', '.pt-credits__card', '.lv-topup', '.lv-how2__steps li', '.lv-wallet', '.lv-est', '.lv-why4 article', '.roi__inputs', '.roi__out', '.cmp',
  '.int-rem__flow', '.int-rem__new-stage', '.int-dir__stage',
  '.pt-explore__card', '.pt-about', '.pt-expect li',
].join(',')

const clamp01 = (v: number) => Math.min(1, Math.max(0, v))
const smooth = (t: number) => t * t * (3 - 2 * t)

type Piece = { el: HTMLElement; stage: HTMLElement; top: number; h: number; side: number; on: boolean }

/**
 * Scroll depth: each piece rises out of the page, tilted back and turned towards the middle, and lies flat by the
 * time it is being read. Uses the separate `rotate`/`translate` properties, so it adds to a piece's own transform
 * (hover lifts, entrances) instead of replacing it.
 */
export function useDepth(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const root = ref.current
    if (!root || prefersReducedMotion()) return
    const pieces: Piece[] = [...root.querySelectorAll<HTMLElement>(PIECES)].map((el) => ({ el, stage: el.parentElement!, top: 0, h: 0, side: 0, on: false }))
    if (!pieces.length) return
    const stages = new Map<HTMLElement, number>()
    let raf = 0

    // layout positions (offset*), so the tilt itself never feeds back into them
    const place = (el: HTMLElement) => {
      let x = 0, y = 0
      for (let n: HTMLElement | null = el; n; n = n.offsetParent as HTMLElement | null) { x += n.offsetLeft; y += n.offsetTop }
      return { x, y }
    }
    const draw = () => {
      raf = 0
      const vh = innerHeight, y = scrollY, soft = innerWidth < 900 ? 0.6 : 1
      stages.forEach((top, s) => { s.style.perspectiveOrigin = `50% ${Math.round(y + vh / 2 - top)}px` })
      for (const p of pieces) {
        const top = p.top - y, near = top < vh * 1.15 && top + p.h > -vh * 0.2
        if (!near) { if (p.on) { p.on = false; p.el.style.rotate = p.el.style.translate = '' } continue }
        const enter = 1 - smooth(clamp01((vh * 1.02 - top) / Math.min(vh * 0.5, 120 + p.h * 0.6)))
        const leave = smooth(clamp01((vh * 0.22 - (top + p.h)) / (vh * 0.3)))
        if (enter < 0.001 && leave < 0.001) { if (p.on) { p.on = false; p.el.style.rotate = p.el.style.translate = '' } continue }
        p.on = true
        const rx = (enter * 34 - leave * 16) * soft, ry = p.side * enter * -22 * soft, a = Math.hypot(rx, ry)
        p.el.style.rotate = a < 0.01 ? '' : `${(rx / a).toFixed(3)} ${(ry / a).toFixed(3)} 0 ${a.toFixed(2)}deg`
        p.el.style.translate = `0 ${(enter * 70 * soft).toFixed(1)}px ${(-(enter * 220 + leave * 60) * soft).toFixed(1)}px`
      }
    }
    const ask = () => { if (!raf) raf = requestAnimationFrame(draw) }
    const measure = () => {
      stages.clear()
      for (const p of pieces) {
        const q = place(p.el)
        p.top = q.y
        p.h = p.el.offsetHeight
        const mid = (q.x + p.el.offsetWidth / 2) / innerWidth - 0.5
        p.side = innerWidth < 900 ? 0 : Math.abs(mid) < 0.06 ? 0 : Math.max(-1, Math.min(1, mid * 2.6))
        if (!stages.has(p.stage)) stages.set(p.stage, place(p.stage).y)
      }
      stages.forEach((_, s) => { s.style.perspective = '1500px' })
      ask()
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(root)
    window.addEventListener('scroll', ask, { passive: true })
    return () => {
      ro.disconnect()
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', ask)
      pieces.forEach((p) => { p.el.style.rotate = p.el.style.translate = '' })
      stages.forEach((_, s) => { s.style.perspective = s.style.perspectiveOrigin = '' })
    }
  }, [ref])
}
