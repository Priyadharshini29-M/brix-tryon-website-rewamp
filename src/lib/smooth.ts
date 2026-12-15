import Lenis from 'lenis'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { scene, prefersReducedMotion } from './scene'

gsap.registerPlugin(ScrollTrigger)

let lenis: Lenis | null = null

export function initSmooth() {
  if (lenis) return lenis
  if (prefersReducedMotion()) {
    window.addEventListener('scroll', () => ScrollTrigger.update(), { passive: true })
    return null
  }
  lenis = new Lenis({ duration: 1.15, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), smoothWheel: true })
  lenis.on('scroll', (l: Lenis) => {
    scene.scroll = l.progress
    ScrollTrigger.update()
  })
  gsap.ticker.add((t) => lenis?.raf(t * 1000))
  gsap.ticker.lagSmoothing(0)
  return lenis
}

export function scrollToTarget(target: string | number, immediate = false) {
  // re-measure first: a lazily loaded page can still have Lenis's cached (shorter) height, which clamps the jump
  lenis?.resize()
  // Lenis adds the target's CSS scroll-margin-top itself; the offset is on top of that
  if (lenis) lenis.scrollTo(target as never, { offset: typeof target === 'string' ? -20 : 0, immediate, duration: 1.4 })
  else if (typeof target === 'number') window.scrollTo({ top: target })
  else document.querySelector(target)?.scrollIntoView({ behavior: 'smooth' })
}

/** steady speed with a short ramp at both ends, so text passing by gets even reading time */
const glideEase = (t: number) => {
  const r = 0.06, v = 1 / (1 - r)
  if (t < r) return (v * t * t) / (2 * r)
  if (t > 1 - r) return 1 - (v * (1 - t) * (1 - t)) / (2 * r)
  return v * (t - r / 2)
}

/**
 * Scrolls slowly to `top` on its own. Any visitor input (wheel, touch, click, key) or leaving the tab
 * hands control back at once. Returns a cancel function. Does nothing without smooth scrolling.
 */
export function autoScrollTo(top: number, seconds: number) {
  const l = lenis
  if (!l) return () => {}
  const inputs = ['wheel', 'touchstart', 'pointerdown', 'mousedown', 'keydown'] as const
  // capture: stop the glide before Lenis handles the same event, so the visitor's own scroll still counts
  const opts = { capture: true, passive: true }
  let done = false
  const release = () => {
    done = true
    inputs.forEach((n) => window.removeEventListener(n, cancel, opts))
    document.removeEventListener('visibilitychange', cancel)
  }
  const cancel = () => {
    if (done) return
    release()
    // scrollTo(current position) is a no-op in Lenis; stop + start is what drops a running glide
    l.stop()
    l.start()
  }
  inputs.forEach((n) => window.addEventListener(n, cancel, opts))
  document.addEventListener('visibilitychange', cancel)
  l.resize()
  l.scrollTo(top, { duration: seconds, easing: glideEase, onComplete: release })
  return cancel
}

export const isScrollStopped = () => !!lenis?.isStopped
export const stopScroll = () => lenis?.stop()
export const startScroll = () => lenis?.start()
export const destroySmooth = () => {
  lenis?.destroy()
  lenis = null
}
