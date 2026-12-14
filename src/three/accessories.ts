/**
 * Accessories try-on preview: real 3D accessories (sunglasses, gold hoops, an emerald pendant and a
 * steel watch) rendered with physically based metal and glass over a real try-on photo.
 *
 * The camera is orthographic and measured in the photo's own pixels (848×1264), so each accessory is
 * placed on a landmark of the photo (eyes, earlobes, neckline, wrist). Items drop on when switched on,
 * turn a little with the pointer, and catch moving reflections from a studio environment.
 */
import {
  ACESFilmicToneMapping, BoxGeometry, CatmullRomCurve3, CircleGeometry, Color, CylinderGeometry, DirectionalLight,
  ExtrudeGeometry, Group, Mesh, MeshPhysicalMaterial, MeshStandardMaterial, OrthographicCamera,
  PMREMGenerator, Scene, Shape, SphereGeometry, SRGBColorSpace, TorusGeometry, TubeGeometry, Vector2, Vector3, WebGLRenderer,
  type BufferGeometry,
} from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'

export type AccessoryId = 'sunglasses' | 'earrings' | 'necklace' | 'watch'

export interface Accessories {
  set(on: Partial<Record<AccessoryId, boolean>>): void
  pointer(x: number, y: number): void
  resize(): void
  setRunning(on: boolean): void
  dispose(): void
}

/** the part of the 848×1264 photo the card shows (4:5) */
export const CROP = { x: 130, y: 80, w: 624, h: 780 }

/** landmarks on brix-try-on-skirt (848×1264) */
const EYE_L = [407, 197], EYE_R = [452, 196]
const LOBE_L = [382, 236], LOBE_R = [477, 236]
const PENDANT = [430, 334]
const WRIST = [556, 666]

const P = (x: number, y: number, z = 0) => new Vector3(x, -y, z)

function makeMaterials() {
  return {
    gold: new MeshPhysicalMaterial({ color: new Color('#e3bf73'), metalness: 1, roughness: 0.18, clearcoat: 0.4, envMapIntensity: 1.4 }),
    steel: new MeshPhysicalMaterial({ color: new Color('#d9dcdf'), metalness: 1, roughness: 0.14, envMapIntensity: 1.3 }),
    lens: new MeshPhysicalMaterial({ color: new Color('#2a1d14'), metalness: 0.2, roughness: 0.04, clearcoat: 1, clearcoatRoughness: 0.02, transparent: true, opacity: 0.86, envMapIntensity: 2.2 }),
    gem: new MeshPhysicalMaterial({ color: new Color('#0d7a52'), metalness: 0, roughness: 0.03, clearcoat: 1, ior: 1.6, specularIntensity: 1, envMapIntensity: 2.6 }),
    dial: new MeshPhysicalMaterial({ color: new Color('#0d1016'), metalness: 0.3, roughness: 0.25, clearcoat: 1, envMapIntensity: 1 }),
    strap: new MeshStandardMaterial({ color: new Color('#7a4a2c'), metalness: 0, roughness: 0.5 }),
    pearl: new MeshPhysicalMaterial({ color: new Color('#f3ece2'), metalness: 0, roughness: 0.22, sheen: 1, sheenColor: new Color('#ffe9d6'), clearcoat: 0.6 }),
  }
}
type Mats = ReturnType<typeof makeMaterials>

/** rounded lens outline (superellipse, a touch wider at the top), centred on 0,0 */
function lensOutline(w: number, h: number, n = 3.4, steps = 64) {
  const pts: [number, number][] = []
  for (let i = 0; i < steps; i++) {
    const t = (i / steps) * Math.PI * 2
    const c = Math.cos(t), s = Math.sin(t)
    const x = (w / 2) * Math.sign(c) * Math.pow(Math.abs(c), 2 / n)
    const y = (h / 2) * Math.sign(s) * Math.pow(Math.abs(s), 2 / n)
    pts.push([x * (1 + (y > 0 ? 0.05 : -0.04) * (y / (h / 2))), y])
  }
  return pts
}

function sunglasses(m: Mats) {
  const g = new Group()
  const W = 36, H = 26
  const out = lensOutline(W, H)
  const shape = new Shape(out.map(([x, y]) => new Vector2(x, y)))
  const lensGeo = new ExtrudeGeometry(shape, { depth: 0.8, bevelEnabled: true, bevelThickness: 0.7, bevelSize: 0.7, bevelSegments: 3, curveSegments: 32 })
  const rim = new TubeGeometry(new CatmullRomCurve3(out.map(([x, y]) => new Vector3(x * 1.04, y * 1.05, 1.2)), true), 96, 1.25, 8, true)
  const mid = [(EYE_L[0] + EYE_R[0]) / 2, (EYE_L[1] + EYE_R[1]) / 2]
  for (const [ex, ey] of [EYE_L, EYE_R]) {
    const lens = new Mesh(lensGeo, m.lens)
    lens.position.set(ex - mid[0], -(ey - mid[1]) + 1, 0)
    const r = new Mesh(rim, m.gold)
    r.position.copy(lens.position)
    g.add(lens, r)
  }
  // bridge and temples
  const half = (EYE_R[0] - EYE_L[0]) / 2
  const inner = half - W / 2
  const bridge = new TubeGeometry(new CatmullRomCurve3([new Vector3(-inner - 1.5, 5, 1.5), new Vector3(0, 7.5, 2.5), new Vector3(inner + 1.5, 5, 1.5)]), 16, 1.05, 8)
  g.add(new Mesh(bridge, m.gold))
  for (const sgn of [-1, 1]) {
    const x0 = sgn * (half + W / 2 + 0.5)
    const temple = new TubeGeometry(new CatmullRomCurve3([new Vector3(x0, 6, 1), new Vector3(x0 + sgn * 4, 5, -4), new Vector3(x0 + sgn * 7, 3, -14)]), 12, 1, 8)
    g.add(new Mesh(temple, m.gold))
  }
  g.position.set(mid[0], -mid[1], 20)
  return { g, base: g.position.clone(), drop: 46, geos: [lensGeo, rim, bridge] }
}

function earrings(m: Mats) {
  const g = new Group()
  const hoop = new TorusGeometry(9, 1.1, 14, 64)
  const pearl = new SphereGeometry(2.1, 24, 16)
  const pivots: Group[] = []
  for (const [lx, ly] of [LOBE_L, LOBE_R]) {
    const pv = new Group()
    pv.position.set(lx, -ly, 14)
    const h = new Mesh(hoop, m.gold)
    h.position.y = -9
    h.rotation.y = lx < 430 ? -1.05 : 1.05
    const p = new Mesh(pearl, m.pearl)
    p.position.y = -18.6
    pv.add(h, p)
    pivots.push(pv)
    g.add(pv)
  }
  return { g, base: g.position.clone(), drop: 30, geos: [hoop, pearl], pivots }
}

function necklace(m: Mats) {
  const g = new Group()
  const path = [[407, 270], [410, 292], [417, 312], [425, 322], [430, 324], [435, 322], [443, 312], [450, 292], [453, 270]]
  const chain = new TubeGeometry(new CatmullRomCurve3(path.map(([x, y]) => P(x, y, 10))), 80, 0.6, 6)
  const gem = new SphereGeometry(4.6, 40, 24)
  const bail = new TorusGeometry(1.7, 0.55, 8, 24)
  const bezel = new TorusGeometry(4.6, 0.7, 8, 40)
  const pend = new Group()
  pend.position.copy(P(PENDANT[0], PENDANT[1], 12))
  const gm = new Mesh(gem, m.gem)
  gm.scale.set(0.82, 1.18, 0.5)
  const bz = new Mesh(bezel, m.gold)
  bz.scale.set(0.95, 1.35, 1)
  const bl = new Mesh(bail, m.gold)
  bl.position.y = 8.6
  pend.add(gm, bz, bl)
  g.add(new Mesh(chain, m.gold), pend)
  return { g, base: g.position.clone(), drop: 34, geos: [chain, gem, bail, bezel], pend }
}

function watch(m: Mats) {
  const g = new Group()
  const caseGeo = new CylinderGeometry(10.5, 10.5, 3.6, 64)
  const bezelGeo = new TorusGeometry(9.6, 1, 12, 64)
  const dialGeo = new CircleGeometry(8.7, 64)
  const handGeo = new BoxGeometry(1, 6.5, 0.4)
  const crownGeo = new CylinderGeometry(1.4, 1.4, 2.4, 16)
  // strap wraps the wrist: seen from the front it is a band across the arm
  const strapGeo = new CylinderGeometry(17, 17, 10, 48, 1, true, -Math.PI / 2, Math.PI)
  const c = new Mesh(caseGeo, m.steel)
  c.rotation.x = Math.PI / 2
  const bz = new Mesh(bezelGeo, m.steel)
  bz.position.z = 1.8
  const d = new Mesh(dialGeo, m.dial)
  d.position.z = 1.85
  const h1 = new Mesh(handGeo, m.gold)
  h1.position.set(1.2, 2.4, 2.1); h1.rotation.z = -0.5
  const h2 = new Mesh(handGeo, m.gold)
  h2.scale.y = 0.7; h2.position.set(-1.6, -1, 2.1); h2.rotation.z = 2.1
  const cr = new Mesh(crownGeo, m.steel)
  cr.rotation.z = Math.PI / 2; cr.position.x = 11.4
  const s1 = new Mesh(strapGeo, m.strap)
  s1.scale.z = 0.55; s1.position.z = -8.5
  g.add(s1, c, bz, d, h1, h2, cr)
  g.position.copy(P(WRIST[0], WRIST[1], 16))
  g.scale.setScalar(1.3)
  g.rotation.set(0.08, 0.2, -0.04)
  return { g, k: 1, base: g.position.clone(), drop: 40, geos: [caseGeo, bezelGeo, dialGeo, handGeo, crownGeo, strapGeo] }
}

export async function createAccessories({ canvas, onLost }: { canvas: HTMLCanvasElement; onLost?: () => void }): Promise<Accessories> {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' })
  renderer.setClearColor(0x000000, 0)
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
  renderer.outputColorSpace = SRGBColorSpace
  renderer.toneMapping = ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.05

  const scene = new Scene()
  const pmrem = new PMREMGenerator(renderer)
  const env = pmrem.fromScene(new RoomEnvironment(), 0.03).texture
  scene.environment = env
  const key = new DirectionalLight(0xffffff, 1.6)
  key.position.set(-0.6, 1, 1)
  scene.add(key)

  const camera = new OrthographicCamera(CROP.x, CROP.x + CROP.w, -CROP.y, -(CROP.y + CROP.h), 1, 2000)
  camera.position.set(0, 0, 1000)

  const m = makeMaterials()
  const items = { sunglasses: sunglasses(m), earrings: earrings(m), necklace: necklace(m), watch: watch(m) }
  const state = Object.fromEntries(Object.keys(items).map((k) => [k, { on: false, v: 0 }])) as Record<AccessoryId, { on: boolean; v: number }>
  for (const it of Object.values(items)) { it.g.visible = false; scene.add(it.g) }
  const watchRot = items.watch.g.rotation.clone()

  let running = false, raf = 0, last = performance.now(), t = 0
  let px = 0, py = 0, sx = 0, sy = 0

  function resize() {
    const r = canvas.getBoundingClientRect()
    if (!r.width) return
    renderer.setSize(r.width, r.height, false)
  }

  const ease = (x: number) => 1 - Math.pow(1 - x, 3)
  function frame(now: number) {
    raf = 0
    if (!running) return
    const dt = Math.min(0.05, (now - last) / 1000)
    last = now
    t += dt
    sx += (px - sx) * Math.min(1, dt * 4)
    sy += (py - sy) * Math.min(1, dt * 4)
    scene.environmentRotation.y = t * 0.25 + sx * 0.8
    key.position.set(-0.6 + sx * 0.8, 1 - sy * 0.4, 1)

    for (const id of Object.keys(items) as AccessoryId[]) {
      const it = items[id], s = state[id]
      s.v += ((s.on ? 1 : 0) - s.v) * Math.min(1, dt * 5.5)
      if (Math.abs(s.v - (s.on ? 1 : 0)) < 0.002) s.v = s.on ? 1 : 0
      const e = ease(s.v)
      it.g.visible = s.v > 0.004
      it.g.position.set(it.base.x, it.base.y + (1 - e) * it.drop, it.base.z)
      it.g.scale.setScalar(('k' in it ? it.k : 1) * (0.35 + 0.65 * e))
    }
    // small turns with the pointer so the pieces read as 3D
    items.sunglasses.g.rotation.set(sy * 0.12, sx * 0.32, 0)
    items.earrings.pivots.forEach((pv, i) => { pv.rotation.z = Math.sin(t * 1.7 + i) * 0.09 - sx * 0.12; pv.rotation.y = sx * 0.5 })
    items.necklace.pend.rotation.y = Math.sin(t * 0.9) * 0.35 + sx * 0.6
    items.watch.g.rotation.set(watchRot.x + sy * 0.15, watchRot.y + sx * 0.4, watchRot.z)

    renderer.render(scene, camera)
    raf = requestAnimationFrame(frame)
  }

  const lost = (e: Event) => { e.preventDefault(); running = false; onLost?.() }
  canvas.addEventListener('webglcontextlost', lost)
  resize()

  const geos: BufferGeometry[] = Object.values(items).flatMap((it) => it.geos as BufferGeometry[])
  return {
    set(on) { for (const [k, v] of Object.entries(on)) state[k as AccessoryId].on = !!v },
    pointer(x, y) { px = x; py = y },
    resize,
    setRunning(on) {
      if (on === running) return
      running = on
      last = performance.now()
      if (on && !raf) raf = requestAnimationFrame(frame)
    },
    dispose() {
      running = false
      cancelAnimationFrame(raf)
      canvas.removeEventListener('webglcontextlost', lost)
      geos.forEach((g) => g.dispose())
      Object.values(m).forEach((mm) => mm.dispose())
      env.dispose(); pmrem.dispose(); renderer.dispose()
    },
  }
}
