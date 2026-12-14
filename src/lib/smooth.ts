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

export const stopScroll = () => lenis?.stop()
export const startScroll = () => lenis?.start()
export const destroySmooth = () => {
  lenis?.destroy()
  lenis = null
}
