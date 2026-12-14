import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
gsap.registerPlugin(ScrollTrigger)
export { gsap, ScrollTrigger }

if (typeof window !== 'undefined' && new URLSearchParams(window.location.search).has('qa')) {
  ;(window as unknown as Record<string, unknown>).__st = ScrollTrigger
  ;(window as unknown as Record<string, unknown>).__gsap = gsap
}
