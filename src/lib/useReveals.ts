import { useLayoutEffect, type RefObject } from 'react'
import { gsap } from './gsap'
import { prefersReducedMotion, isPrerendered } from './scene'

/**
 * Scroll-triggered entrances for [data-split] headings (masked lines) and .reveal blocks inside `ref`.
 * fromTo with explicit y AND yPercent: a plain set + to can leave a stale pixel `y` behind
 * (when GSAP re-parses a pinned/reverted transform), which would hold the line below its mask.
 */
export function useReveals(ref: RefObject<HTMLElement | null>, enabled = true) {
  useLayoutEffect(() => {
    if (!enabled || !ref.current || prefersReducedMotion()) return
    // prerendered pages already show what is on screen: leave that alone (re-hiding it would flash);
    // only content below the fold gets an entrance.
    const pre = isPrerendered()
    const onScreen = (el: Element) => el.getBoundingClientRect().top < window.innerHeight
    // a section with its own hook can sit inside a page that has one too: each element is animated once,
    // by the innermost hook (child effects run first)
    const claimed: HTMLElement[] = []
    const claim = (el: HTMLElement) => { if (el.dataset.rv) return false; el.dataset.rv = '1'; claimed.push(el); return true }
    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>('[data-split]').forEach((h) => {
        if (!claim(h) || (pre && onScreen(h))) return
        gsap.fromTo(h.querySelectorAll('.split-line > span'),
          { y: 0, yPercent: 110, visibility: 'visible' },
          { y: 0, yPercent: 0, duration: 1.2, ease: 'expo.out', stagger: 0.09, scrollTrigger: { trigger: h, start: 'top 88%', once: true } })
      })
      gsap.utils.toArray<HTMLElement>('.reveal').forEach((el) => {
        // Already on screen at load: slide without starting invisible, so the first paint shows the content
        // (an opacity-0 start delays Largest Contentful Paint until the fade begins).
        if (!claim(el)) return
        const aboveFold = onScreen(el)
        if (pre && aboveFold) return
        gsap.fromTo(el,
          { opacity: aboveFold ? 1 : 0, y: 32 },
          { opacity: 1, y: 0, duration: 1.1, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 90%', once: true } })
      })
    }, ref)
    return () => { ctx.revert(); claimed.forEach((el) => delete el.dataset.rv) }
  }, [ref, enabled])
}
