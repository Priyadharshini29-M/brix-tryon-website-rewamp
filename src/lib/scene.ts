/**
 * Mutable scene state shared between DOM (ScrollTrigger) and the WebGL scene (useFrame).
 * Deliberately NOT React state: it changes every frame and must never re-render.
 */
export type Mode = 'hero' | 'scan' | 'fit' | 'away' | 'cta' | 'twin'

export type Pose = {
  /** horizontal position as a fraction of viewport width (-0.5..0.5) */
  x: number
  /** vertical offset as a fraction of viewport height */
  y: number
  /** figure height as a fraction of viewport height */
  h: number
  rotY: number
  figure: number // particle opacity 0..1
  objects: number // floating objects presence 0..1
  spread: number // how far floating objects sit from the figure
}

export const poses: Record<Mode, Pose> = {
  hero: { x: 0.2, y: -0.02, h: 0.86, rotY: -0.18, figure: 1, objects: 1, spread: 1 },
  scan: { x: 0.0, y: 0, h: 0.8, rotY: 0, figure: 1, objects: 0.35, spread: 1.7 },
  fit: { x: -0.2, y: 0, h: 0.78, rotY: 0.3, figure: 1, objects: 0.6, spread: 1.25 },
  away: { x: 0.0, y: 0, h: 0.7, rotY: 0, figure: 0, objects: 0.5, spread: 2.2 },
  cta: { x: 0.2, y: 0, h: 0.8, rotY: -0.2, figure: 1, objects: 0.8, spread: 1.3 },
  /** Home "Real-time 3D" section: centred between the giant words, room above and below for copy */
  twin: { x: 0.0, y: 0.045, h: 0.5, rotY: 0, figure: 1, objects: 0, spread: 1 },
}

export const scene = {
  mode: 'hero' as Mode,
  /** 0 = scattered cloud, 1 = formed figure (driven by loader reveal) */
  form: 0,
  /** 0 = product photo, 1 = Brix try-on result (scan line position) */
  scan: 0,
  /** hero stage 1: a measuring beam sweeps the body without changing it (size recommendation) */
  measure: 0,
  /** hero stage 3: 0 = first look, 1 = second outfit on the same shopper (mix & match) */
  swap: 0,
  /** hero stage 4: 0 = flat figure, 1 = volumetric body (3D digital twin) */
  depth: 0,
  /** hero stage 4: full turns of the figure (0..1 = 0..360°) */
  turn: 0,
  /** when false the canvas is off-screen behind an opaque band: stop rendering */
  active: true,
  ready: false,
  /** particle data sampled and uploaded: the hero intro waits for this so the figure never pops in */
  figureReady: false,
  pointer: { x: 0, y: 0 },
  pointerMoved: false,
  scroll: 0,
}

export const setMode = (m: Mode) => {
  scene.mode = m
}

export const isTouch = () => typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches
export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

export const hasWebGL = () => {
  try {
    const c = document.createElement('canvas')
    return !!(c.getContext('webgl2') || c.getContext('webgl'))
  } catch {
    return false
  }
}

/** `?qa` renders a lightweight scene so software-GL screenshot runs stay responsive. */
export const QA = typeof window !== 'undefined' && new URLSearchParams(window.location.search).has('qa')
if (QA) (window as unknown as { __scene: typeof scene }).__scene = scene

/** The page arrived as prerendered HTML (main.tsx marks <html> before hydrating): content is already painted. */
export const isPrerendered = () =>
  typeof document !== 'undefined' && document.documentElement.hasAttribute('data-prerendered')
