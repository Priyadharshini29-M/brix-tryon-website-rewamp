/**
 * The 3D heroes of the menu pages. One small engine, three scenes (Pricing has its own: three/tryOnWall.ts):
 *   runway  Solutions: shoppers in their try-on looks stand in a ring on a glossy floor; it turns from look to look
 *   hub     Integrations: leads leave a Brix block and land on the tools around it
 *   clock   Book a demo: a clock hand sweeps the 15 minutes, product photos float around it
 * Each scene is placed on a `frame` element, so CSS decides where it stands and how big it is;
 * the canvas can be larger (loose pieces drift across all of it).
 */
import {
  AdditiveBlending, BoxGeometry, BufferGeometry, CanvasTexture, CatmullRomCurve3, CircleGeometry, CylinderGeometry, DirectionalLight, DoubleSide,
  ExtrudeGeometry, Float32BufferAttribute, Group, Material, Mesh, MeshBasicMaterial, MeshStandardMaterial, Object3D, PerspectiveCamera,
  PlaneGeometry, PMREMGenerator, RingGeometry, Scene, Shape, SRGBColorSpace, Texture, TorusGeometry, Vector3, WebGLRenderer,
} from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'

export type SceneKind = 'runway' | 'hub' | 'clock'
export type Tag = { x: number; y: number; show: number }
export interface PageSceneData {
  /** cut-out people (runway) or product photos (hub, clock) */
  images: string[]
  /** larger versions, swapped in once the scene is already running */
  hd?: string[]
  tools?: { letter: string; name: string }[]
}
export interface PageScene {
  resize(): void
  setRunning(on: boolean): void
  /** pointer over the hero, -1…1 */
  setPointer(x: number, y: number): void
  /** 0 at the top of the page, 1 once the hero has left the screen */
  setScroll(v: number): void
  /** runway: sideways drag in px, `end` when let go */
  drag(dx: number, end?: boolean): void
  dispose(): void
}
interface Options extends PageSceneData {
  kind: SceneKind
  canvas: HTMLCanvasElement
  frame: HTMLElement
  low: boolean
  onFront?: (i: number) => void
  onLost?: () => void
}

const SANS = 'Geist, "Segoe UI", sans-serif'
const LOGO = '/assets/img/logo/brix-tryon-wordmark.png'
const clamp01 = (v: number) => Math.min(1, Math.max(0, v))
const smooth = (v: number) => { const t = clamp01(v); return t * t * (3 - 2 * t) }
const outBack = (v: number) => { const t = clamp01(v) - 1; return 1 + 2.2 * t * t * t + 1.2 * t * t }

const loadImage = (src: string) => new Promise<HTMLImageElement>((ok, no) => {
  const im = new Image()
  im.onload = () => ok(im)
  im.onerror = () => no(new Error('image ' + src))
  im.src = src
})
const canvas2d = (w: number, h: number) => {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  return [c, c.getContext('2d')!] as const
}

/** the white artwork of the real logo (a 98 px square inside its black tile) as a white-on-clear square */
function markCanvas(logo: HTMLImageElement, size: number) {
  const [c, g] = canvas2d(size, size)
  g.imageSmoothingQuality = 'high'
  g.drawImage(logo, 19, 19, 100, 100, 0, 0, size, size)
  const d = g.getImageData(0, 0, size, size)
  for (let i = 0; i < d.data.length; i += 4) {
    const v = (d.data[i] * d.data[i + 3]) / 65025
    d.data[i] = d.data[i + 1] = d.data[i + 2] = 255
    d.data[i + 3] = smooth((v - 0.3) / 0.4) * 255
  }
  g.putImageData(d, 0, 0)
  return c
}

const roundRect = (w: number, h: number, r: number) => {
  const s = new Shape(), x = w / 2, y = h / 2
  s.moveTo(-x + r, -y)
  s.lineTo(x - r, -y)
  s.quadraticCurveTo(x, -y, x, -y + r)
  s.lineTo(x, y - r)
  s.quadraticCurveTo(x, y, x - r, y)
  s.lineTo(-x + r, y)
  s.quadraticCurveTo(-x, y, -x, y - r)
  s.lineTo(-x, -y + r)
  s.quadraticCurveTo(-x, -y, -x + r, -y)
  return s
}
const slab = (w: number, h: number, r: number, d: number) => {
  const g = new ExtrudeGeometry(roundRect(w, h, r), { depth: d, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 3, curveSegments: 10 })
  g.translate(0, 0, -d / 2)
  return g
}

type Pose = { t: number; dt: number; mx: number; my: number; scroll: number }
type Built = {
  /** size of the scene in its own units: it is scaled so this fits the frame */
  w: number
  h: number
  tick(p: Pose): void
  /** half the canvas width in scene units, for the loose pieces */
  spread?(x: number): void
  drag?(dx: number, end?: boolean): void
}
type Kit = {
  root: Group
  low: boolean
  imgs: HTMLImageElement[]
  logo: HTMLImageElement
  data: Options
  tex: (src: HTMLCanvasElement | HTMLImageElement) => Texture
  blob: Texture
}

/* ---------------- Solutions: the runway ---------------- */

function beamCanvas() {
  const [c, g] = canvas2d(128, 256)
  const d = g.createImageData(128, 256)
  for (let y = 0; y < 256; y++) for (let x = 0; x < 128; x++) {
    const v = y / 255, w = 0.14 + v * 0.34, off = Math.abs(x / 127 - 0.5) / w
    const a = clamp01(1 - off) ** 1.6 * (1 - v * 0.75) * smooth(v * 8)
    d.data.set([255, 255, 255, a * 255], (y * 128 + x) * 4)
  }
  g.putImageData(d, 0, 0)
  return c
}

function runway({ root, imgs, tex, blob, data }: Kit): Built {
  const N = imgs.length, STEP = (Math.PI * 2) / N, R = 5, H = 3.5
  const glow = new Mesh(new PlaneGeometry(15, 15), new MeshBasicMaterial({ map: blob, color: 0x8a8a94, transparent: true, opacity: 0.5, blending: AdditiveBlending, depthWrite: false }))
  glow.rotation.x = -Math.PI / 2
  glow.position.set(0, -0.02, 0.6)
  const ring = (r: number, w: number, o: number) => {
    const m = new Mesh(new RingGeometry(r - w, r, 160), new MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: o, depthWrite: false }))
    m.rotation.x = -Math.PI / 2
    return m
  }
  const floor = [glow, ring(R + 0.95, 0.018, 0.5), ring(R - 0.95, 0.012, 0.22)]
  floor.forEach((m) => { m.renderOrder = -1000 })
  root.add(...floor)
  // light beam over the front place
  const beamMat = new MeshBasicMaterial({ map: tex(beamCanvas()), transparent: true, opacity: 0.34, blending: AdditiveBlending, depthWrite: false })
  const beam = new Mesh(new PlaneGeometry(4.6, 6.4), beamMat)
  beam.position.set(0, 3, R - 0.6)
  beam.renderOrder = 250
  root.add(beam)

  // a gently bowed sheet, so the figure has some body as the ring turns
  const W = (H * 848) / 1264
  const sheet = new PlaneGeometry(W, H, 12, 1)
  const p = sheet.attributes.position
  for (let i = 0; i < p.count; i++) p.setZ(i, -((p.getX(i) / W) ** 2) * 0.7)
  const mirrorGeo = sheet.clone()
  const uv = mirrorGeo.attributes.uv, cols: number[] = []
  for (let i = 0; i < uv.count; i++) cols.push(1, 1, 1, uv.getY(i) > 0.5 ? 0 : 0.34)
  mirrorGeo.setAttribute('color', new Float32BufferAttribute(cols, 4))
  const shadowGeo = new PlaneGeometry(1.9, 0.8)

  const people = imgs.map((im) => {
    const map = tex(im)
    const mat = new MeshBasicMaterial({ map, transparent: true, alphaTest: 0.02, depthWrite: false })
    const mir = new MeshBasicMaterial({ map, transparent: true, depthWrite: false, vertexColors: true, side: DoubleSide })
    const g = new Group(), a = new Mesh(sheet, mat), b = new Mesh(mirrorGeo, mir)
    a.position.y = H * 0.46 // the feet are 4% above the photo's lower edge
    b.position.y = -H * 0.46
    b.scale.y = -1
    const sh = new Mesh(shadowGeo, new MeshBasicMaterial({ map: blob, color: 0x000000, transparent: true, opacity: 0.8, depthWrite: false }))
    sh.rotation.x = -Math.PI / 2
    sh.position.y = 0.005
    g.add(b, sh, a)
    root.add(g)
    return { g, mat, mir }
  })
  // sharper photos, one after the other, once everything moves
  void (async () => {
    for (let i = 0; i < (data.hd?.length ?? 0); i++) {
      try {
        const t = tex(await loadImage(data.hd![i]))
        people[i].mat.map = t
        people[i].mir.map = t
      } catch { /* the first photo stays */ }
    }
  })()

  let angle = STEP * 2.4, goal = 0, hold = 0, front = -1, held = false
  return {
    w: 5.4, h: 4.15,
    drag(dx, end) {
      held = !end
      hold = 0
      angle += dx * 0.006
      if (end) goal = Math.round(angle / STEP) * STEP
    },
    tick({ dt, t, mx, scroll }) {
      if (!held) {
        hold += dt
        if (hold > 3) { hold = 0; goal -= STEP }
        angle += (goal - angle) * (1 - Math.exp(-dt * 2.6))
      }
      const turn = angle + mx * 0.1 + scroll * 1.6
      people.forEach(({ g, mat, mir }, i) => {
        const a = i * STEP + turn, c = Math.cos(a), s = Math.sin(a)
        g.position.set(s * R, 0, c * R)
        g.rotation.y = Math.atan2(s, 1.5 + c) * 0.5
        const lit = 0.13 + 0.87 * smooth((c - 0.1) / 0.86)
        mat.color.setScalar(lit)
        mir.color.setScalar(lit)
        g.children.forEach((m, k) => { m.renderOrder = Math.round(c * 100) * 3 + k })
        g.scale.setScalar(1 + 0.05 * smooth((c - 0.9) / 0.1))
      })
      const f = ((Math.round(-angle / STEP) % N) + N) % N
      if (f !== front) { front = f; data.onFront?.(f) }
      beamMat.opacity = 0.3 + Math.sin(t * 0.8) * 0.04
      root.rotation.x = 0.1 - scroll * 0.18
    },
  }
}

/* ---------------- Integrations: the hub ---------------- */

function hub({ root, low, imgs, logo, tex, blob, data }: Kit): Built {
  const tools = data.tools ?? []
  const dark = new MeshStandardMaterial({ color: 0x141417, metalness: 0.7, roughness: 0.25 })
  const light = new MeshStandardMaterial({ color: 0xf1f1f3, metalness: 0.15, roughness: 0.35 })
  const chrome = new MeshStandardMaterial({ color: 0xd9d9de, metalness: 1, roughness: 0.16 })

  const wire = chrome.clone()
  wire.depthWrite = false

  const core = new Group()
  const decal = new Mesh(new PlaneGeometry(1.5, 1.5), new MeshBasicMaterial({ map: tex(markCanvas(logo, 512)), transparent: true, depthWrite: false }))
  decal.position.z = 0.345
  core.add(new Mesh(slab(2, 2, 0.42, 0.6), dark), decal)
  const halo = new Mesh(new PlaneGeometry(6.4, 6.4), new MeshBasicMaterial({ map: blob, color: 0x9a9aa6, transparent: true, opacity: 0.5, blending: AdditiveBlending, depthWrite: false }))
  halo.position.z = -1
  root.add(halo, core)
  const orbits = [2.55, 3.35].map((r) => {
    const m = new Mesh(new TorusGeometry(r, 0.012, 8, 160), wire)
    m.renderOrder = -10 // drawn first, so a line never crosses a tile or its name
    root.add(m)
    return m
  })

  const tileGeo = slab(1.26, 1.26, 0.28, 0.22), faceGeo = new PlaneGeometry(1.2, 1.2)
  const face = (letter: string, name: string) => {
    const [c, g] = canvas2d(384, 384)
    g.fillStyle = '#0c0c0e'
    g.beginPath()
    g.roundRect(122, 62, 140, 140, 40)
    g.fill()
    g.fillStyle = '#fff'
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    g.font = `700 86px ${SANS}`
    g.fillText(letter, 192, 138)
    g.fillStyle = '#0c0c0e'
    g.font = `600 48px ${SANS}`
    g.fillText(name, 192, 268)
    return tex(c)
  }
  const nodes = tools.map((t, i) => {
    const g = new Group()
    const f = new Mesh(faceGeo, new MeshBasicMaterial({ map: face(t.letter, t.name), transparent: true, depthWrite: false }))
    f.position.z = 0.15
    g.add(new Mesh(tileGeo, light), f)
    root.add(g)
    return { g, hit: 0, a: (i / tools.length) * Math.PI * 2 }
  })

  // lead cards: a shopper's try-on photo with "New lead" under it
  const COUNT = low ? 4 : 6
  const cardGeo = slab(0.62, 0.86, 0.1, 0.05), photoGeo = new PlaneGeometry(0.64, 0.88)
  const cards = Array.from({ length: COUNT }, (_, i) => {
    const im = imgs[i % imgs.length]
    const [c, g] = canvas2d(248, 344)
    g.beginPath()
    g.roundRect(8, 8, 232, 328, 30)
    g.clip()
    g.fillStyle = '#e4e2de'
    g.fillRect(0, 0, 248, 344)
    g.drawImage(im, 0, im.height * 0.04, im.width, im.width * 1.1, 0, 0, 248, 273)
    g.fillStyle = '#fff'
    g.fillRect(0, 258, 248, 90)
    g.fillStyle = '#0c0c0e'
    g.font = `600 34px ${SANS}`
    g.fillText('New lead', 24, 310)
    const gr = new Group(), f = new Mesh(photoGeo, new MeshBasicMaterial({ map: tex(c), transparent: true }))
    f.position.z = 0.06
    gr.add(new Mesh(cardGeo, light), f)
    gr.visible = false
    root.add(gr)
    return { g: gr, to: (i * 2) % Math.max(1, tools.length), t: -i * (4.2 / COUNT) }
  })
  const path = new CatmullRomCurve3([new Vector3(), new Vector3(), new Vector3()])
  return {
    w: 8.2, h: 7.4,
    tick({ dt, t, mx, my, scroll }) {
      root.rotation.set(my * 0.12, mx * 0.28 + Math.sin(t * 0.4) * 0.1, 0)
      core.rotation.set(Math.sin(t * 0.7) * 0.12, Math.sin(t * 0.5) * 0.42 + scroll * 2, 0)
      core.position.y = Math.sin(t * 0.9) * 0.1
      orbits.forEach((m, i) => { m.rotation.set(1.2 - i * 0.25, (i ? -1 : 1) * 0.3 + Math.sin(t * 0.3 + i) * 0.12, t * 0.1) })
      nodes.forEach((n, i) => {
        const a = n.a + t * 0.16 + scroll, open = outBack((t - 0.2 - i * 0.1) / 0.9)
        n.hit = Math.max(0, n.hit - dt * 1.8)
        n.g.position.set(Math.cos(a) * 3.3 * open, Math.sin(a) * 2.65 * open + Math.sin(t + i * 2) * 0.07, Math.sin(a + 0.9) * 1.1)
        n.g.rotation.set(Math.sin(t * 0.8 + i) * 0.1, Math.cos(a) * -0.35 + Math.sin(t * 0.6 + i) * 0.12, 0)
        n.g.scale.setScalar(Math.max(0.001, open) * (1 + Math.sin(n.hit * Math.PI) * 0.14) * (1 - scroll * 0.2))
      })
      cards.forEach((c, i) => {
        c.t += dt
        const k = c.t / 2.6
        if (k >= 1) {
          if (nodes.length) { nodes[c.to].hit = 1; c.to = (c.to + 1) % nodes.length }
          c.t = -1.6
        }
        c.g.visible = k > 0 && k < 1 && nodes.length > 0
        if (!c.g.visible) return
        const end = nodes[c.to].g.position
        path.points[0].set(0, core.position.y, 0.2)
        path.points[1].set(end.x * 0.45 - end.y * 0.22, end.y * 0.45 + end.x * 0.22, 2.1)
        path.points[2].set(end.x, end.y, end.z + 0.3)
        path.getPoint(smooth(k), c.g.position)
        c.g.rotation.set(Math.sin(k * 6 + i) * 0.25, (0.5 - k) * 1.3, (0.5 - k) * 0.4)
        c.g.scale.setScalar(Math.max(0.001, smooth(k * 5) * (1 - 0.75 * smooth((k - 0.78) / 0.22)) * 1.15))
      })
    },
  }
}

/* ---------------- Book a demo: the clock ---------------- */

function clock({ root, low, imgs, tex, blob }: Kit): Built {
  const black = new MeshStandardMaterial({ color: 0x101012, metalness: 0.55, roughness: 0.3 })
  const chrome = new MeshStandardMaterial({ color: 0xe6e6ea, metalness: 1, roughness: 0.14 })
  const white = new MeshBasicMaterial({ color: 0xffffff })
  const dial = new Group()
  root.add(dial)
  const body = new Mesh(new CylinderGeometry(2.1, 2.1, 0.42, low ? 64 : 110), black)
  body.rotation.x = Math.PI / 2
  const rim = new Mesh(new TorusGeometry(2.12, 0.12, 20, low ? 80 : 140), chrome)
  rim.position.z = 0.2
  dial.add(body, rim)
  const tickGeo = new BoxGeometry(0.035, 0.16, 0.03), bigGeo = new BoxGeometry(0.07, 0.3, 0.04)
  for (let i = 0; i < 60; i++) {
    const a = (i / 60) * Math.PI * 2, big = i % 5 === 0, r = big ? 1.74 : 1.81
    const m = new Mesh(big ? bigGeo : tickGeo, white)
    m.position.set(Math.sin(a) * r, Math.cos(a) * r, 0.23)
    m.rotation.z = -a
    dial.add(m)
  }
  // the quarter that fills while the hand moves
  const SEG = 90
  const wedgeGeo = new CircleGeometry(1.5, SEG, Math.PI / 2, -Math.PI / 2)
  const wedge = new Mesh(wedgeGeo, new MeshBasicMaterial({ color: 0xffffff, side: DoubleSide }))
  wedge.position.z = 0.222
  dial.add(wedge)
  const hand = new Group()
  const bar = new Mesh(new BoxGeometry(0.09, 1.72, 0.07), chrome)
  bar.position.y = 0.72
  const cap = new Mesh(new CylinderGeometry(0.16, 0.16, 0.14, 40), chrome)
  cap.rotation.x = Math.PI / 2
  hand.add(bar, cap)
  hand.position.z = 0.32
  dial.add(hand)

  const [nc, ng] = canvas2d(512, 256)
  const numTex = tex(nc)
  let shown = -1
  const draw = (n: number) => {
    if (n === shown) return
    shown = n
    ng.clearRect(0, 0, 512, 256)
    ng.fillStyle = '#fff'
    ng.textAlign = 'center'
    ng.font = `700 150px ${SANS}`
    ng.fillText(String(n), 256, 140)
    ng.font = `600 46px ${SANS}`
    ng.fillText(n === 1 ? 'minute' : 'minutes', 256, 206)
    numTex.needsUpdate = true
  }
  const num = new Mesh(new PlaneGeometry(1.7, 0.85), new MeshBasicMaterial({ map: numTex, transparent: true, depthWrite: false }))
  num.position.set(-0.52, -0.62, 0.24)
  dial.add(num)

  const shadow = new Mesh(new PlaneGeometry(6, 1.5), new MeshBasicMaterial({ map: blob, color: 0x000000, transparent: true, opacity: 0.3, depthWrite: false }))
  shadow.position.set(0, -2.75, -0.4)
  root.add(shadow)

  const cardGeo = slab(1.06, 1.46, 0.14, 0.06), photoGeo = new PlaneGeometry(1.1, 1.5), paper = new MeshStandardMaterial({ color: 0xffffff, roughness: 0.4 })
  const cards = imgs.map((im, i) => {
    const [c, g] = canvas2d(424, 584)
    g.beginPath()
    g.roundRect(14, 14, 396, 556, 46)
    g.clip()
    g.drawImage(im, 0, 0, im.width, (im.width * 584) / 424, 0, 0, 424, 584)
    const gr = new Group(), f = new Mesh(photoGeo, new MeshBasicMaterial({ map: tex(c), transparent: true }))
    f.position.z = 0.065
    gr.add(new Mesh(cardGeo, paper), f)
    root.add(gr)
    return { g: gr, a: (i / imgs.length) * Math.PI * 2 }
  })
  let half = 8
  return {
    w: 6.2, h: 5.5,
    spread(x) { half = x },
    tick({ t, mx, my, scroll }) {
      const loop = t % 9, k = smooth((loop - 0.6) / 4.2) * (1 - smooth((loop - 8.2) / 0.7))
      wedgeGeo.setDrawRange(0, Math.round(k * SEG) * 3)
      hand.rotation.z = -k * (Math.PI / 2)
      draw(Math.round(k * 15))
      dial.scale.setScalar(Math.max(0.001, outBack(t / 1.1)))
      dial.rotation.set(-0.12 + my * 0.14, -0.28 + Math.sin(t * 0.5) * 0.16 + mx * 0.3 + scroll * 2.4, 0)
      dial.position.y = Math.sin(t * 0.8) * 0.08
      const rx = Math.min(5.6, Math.max(2.5, half * 0.78)), near = half < 3.6
      cards.forEach(({ g, a }, i) => {
        const q = a + t * 0.22 + scroll * 1.5, s = Math.sin(q), c = Math.cos(q)
        g.position.set(c * rx, Math.sin(t * 0.7 + i * 1.7) * 0.2 - s * (near ? 1.5 : 0.5), s * 1.4 - 2.8) // always behind the dial, so the minutes stay readable
        g.rotation.set(Math.sin(t * 0.5 + i) * 0.12, -c * 0.7, Math.sin(t * 0.6 + i) * 0.08)
        g.scale.setScalar(Math.max(0.001, outBack((t - 0.4 - i * 0.12) / 0.9)) * (near ? 0.72 : 1))
      })
    },
  }
}

/* ---------------- engine ---------------- */

export async function createPageScene(opt: Options): Promise<PageScene> {
  const { canvas, frame, low, kind, onLost } = opt
  const [logo, ...imgs] = await Promise.all([LOGO, ...opt.images].map(loadImage))
  await document.fonts?.load('600 40px Geist').catch(() => [])

  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' })
  renderer.setClearColor(0x000000, 0)
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, low ? 1.5 : 1.8))
  const scene = new Scene()
  const pm = new PMREMGenerator(renderer), env = pm.fromScene(new RoomEnvironment(), 0.04)
  scene.environment = env.texture
  scene.environmentIntensity = kind === 'hub' ? 0.6 : 0.9
  const key = new DirectionalLight(0xffffff, 2.2), rim = new DirectionalLight(0xffffff, 1.4)
  key.position.set(4, 7, 8)
  rim.position.set(-6, 3, -3)
  scene.add(key, rim)
  const camera = new PerspectiveCamera(26, 1, 0.5, 200)

  const extra: Texture[] = []
  const tex = (src: HTMLCanvasElement | HTMLImageElement) => {
    const t = new Texture(src)
    t.colorSpace = SRGBColorSpace
    t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy())
    t.needsUpdate = true
    extra.push(t)
    return t
  }
  const [bc, bg] = canvas2d(128, 128), grd = bg.createRadialGradient(64, 64, 2, 64, 64, 64)
  grd.addColorStop(0, 'rgba(255,255,255,1)')
  grd.addColorStop(0.45, 'rgba(255,255,255,.42)')
  grd.addColorStop(1, 'rgba(255,255,255,0)')
  bg.fillStyle = grd
  bg.fillRect(0, 0, 128, 128)

  const root = new Group(), place = new Group()
  place.add(root)
  scene.add(place)
  const built = { runway, hub, clock }[kind]({ root, low, imgs, logo, data: opt, tex, blob: tex(bc) })

  // the people stand on a floor (origin at the bottom); the others are centred
  const foot = kind === 'runway'
  const pose: Pose = { t: 0, dt: 0, mx: 0, my: 0, scroll: 0 }
  const want = { mx: 0, my: 0, scroll: 0 }
  let running = false, raf = 0, last = 0

  function resize() {
    const b = canvas.getBoundingClientRect(), f = frame.getBoundingClientRect()
    if (!b.width || !b.height || !f.height) return
    renderer.setSize(b.width, b.height, false)
    // u: one scene unit in px, so the scene fits the frame both ways
    const u = Math.min(f.height / built.h, f.width / built.w)
    const dist = b.height / u / 2 / Math.tan((camera.fov * Math.PI) / 360)
    camera.aspect = b.width / b.height
    // the runway's front person stands 5 units nearer, so the camera moves back by as much
    camera.position.set(0, 0, dist + (kind === 'runway' ? 5 : 0))
    camera.far = dist * 4 + 40
    camera.updateProjectionMatrix()
    const cx = (f.left + f.width / 2 - b.left - b.width / 2) / u
    const cy = (b.top + b.height / 2 - (foot ? f.bottom - f.height * 0.05 : f.top + f.height / 2)) / u
    place.position.set(cx, cy, 0)
    built.spread?.(b.width / 2 / u)
  }

  function frameTick(now: number) {
    raf = 0
    if (!running) return
    pose.dt = Math.min(0.05, (now - last) / 1000)
    last = now
    pose.t += pose.dt
    const k = 1 - Math.exp(-pose.dt * 5)
    pose.mx += (want.mx - pose.mx) * k
    pose.my += (want.my - pose.my) * k
    pose.scroll += (want.scroll - pose.scroll) * (1 - Math.exp(-pose.dt * 9))
    built.tick(pose)
    renderer.render(scene, camera)
    raf = requestAnimationFrame(frameTick)
  }
  const lost = (e: Event) => { e.preventDefault(); running = false; onLost?.() }
  canvas.addEventListener('webglcontextlost', lost)
  resize()

  return {
    resize,
    setRunning(on) {
      if (on === running) return
      running = on
      last = performance.now()
      if (on && !raf) raf = requestAnimationFrame(frameTick)
    },
    setPointer(x, y) { want.mx = x; want.my = y },
    setScroll(s) { want.scroll = clamp01(s) },
    drag(dx, end) { built.drag?.(dx, end) },
    dispose() {
      running = false
      cancelAnimationFrame(raf)
      canvas.removeEventListener('webglcontextlost', lost)
      scene.traverse((o) => {
        const m = o as Mesh
        ;(m.geometry as BufferGeometry | undefined)?.dispose()
        if (m.material) for (const x of ([] as Material[]).concat(m.material)) {
          ;(x as MeshStandardMaterial).bumpMap?.dispose()
          x.dispose()
        }
      })
      extra.forEach((t) => t.dispose())
      env.dispose()
      pm.dispose()
      renderer.dispose()
    },
  }
}
