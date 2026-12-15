/**
 * Home "size recommendation" story: one 3D scene on one canvas (sections/SizeStory.tsx). Nothing slides away:
 * the stone and the drifting tags, tapes and flakes stay, and the object above the stone changes in place.
 *   1 a phone: "Find my size", then the details fill in
 *   2 the same phone spins round to the camera permission, then opens into layers: live view, guides
 *   3 the phone turns edge-on and comes round as the shopper, who is scanned while tapes close around them
 *
 * The canvas is transparent and sits above the page's headlines, so the objects float in front of the type.
 * World units: the viewport is 10 units tall at z = 0.
 */
import {
  BufferAttribute, BufferGeometry, CanvasTexture, CylinderGeometry, DirectionalLight, DoubleSide, DynamicDrawUsage,
  ExtrudeGeometry, Group, InstancedMesh, LinearFilter, LinearMipmapLinearFilter, Mesh, MeshBasicMaterial,
  MeshStandardMaterial, NoColorSpace, Object3D, PerspectiveCamera, PlaneGeometry, PMREMGenerator, RepeatWrapping,
  Scene, ShaderMaterial, Shape, ShapeGeometry, SRGBColorSpace, Texture, TextureLoader, Vector3, WebGLRenderer,
  type Material,
} from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { bodyFrag, bodyVert, depthMap, loadImage, parts, RING_AT, sampleImage } from './twinVolume'

export interface SizeStoryState {
  /** the two changes, 0…1: form → camera, camera → shopper */
  cut: [number, number]
  /** progress inside each part, 0…1 */
  q: [number, number, number]
}

export interface SizeStory {
  set(s: SizeStoryState): void
  resize(): void
  setRunning(on: boolean): void
  dispose(): void
}

export interface SizeStoryCopy {
  store: string; product: string; find: string; add: string; details: string; shapeLabel: string; fitLabel: string; next: string
  ask: string; askWhy: string; deny: string; allow: string; stand: string; hold: string
  fields: [string, string, string, number][]; shapes: string[]; shape: string; fits: string[]; fit: string; sizes: string[]
}

interface Options {
  canvas: HTMLCanvasElement
  copy: SizeStoryCopy
  garment: string
  person: string
  personCut: string
  low: boolean
  onLabels?: (pts: { x: number; y: number }[], show: number) => void
  onLost?: () => void
}

const clamp01 = (v: number) => Math.min(1, Math.max(0, v))
const seg = (p: number, a: number, b: number) => clamp01((p - a) / (b - a))
const ease = (t: number) => t * t * (3 - 2 * t)

/** small seeded random, so the composition is the same on every visit */
function random(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/* ---------------- 2D drawing: screens, tags, tape ---------------- */

const SW = 520, SH = 1080
const SANS = 'Geist, system-ui, sans-serif', SERIF = '"Instrument Serif", Georgia, serif'
type Ctx = CanvasRenderingContext2D

function surface(w: number, h: number) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  return { c, g: c.getContext('2d')! }
}
const box = (g: Ctx, x: number, y: number, w: number, h: number, r: number, fill?: string, stroke?: string, lw = 2) => {
  g.beginPath()
  g.roundRect(x, y, w, h, r)
  if (fill) { g.fillStyle = fill; g.fill() }
  if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw; g.stroke() }
}
const text = (g: Ctx, s: string, x: number, y: number, size: number, o: { w?: number; c?: string; a?: CanvasTextAlign; f?: string } = {}) => {
  g.font = `${o.w ?? 500} ${size}px ${o.f ?? SANS}`
  g.fillStyle = o.c ?? '#111'
  g.textAlign = o.a ?? 'left'
  g.textBaseline = 'middle'
  g.fillText(s, x, y)
}
const tap = (g: Ctx, x: number, y: number) => {
  g.beginPath()
  g.arc(x, y, 34, 0, 7)
  g.fillStyle = 'rgba(140,140,146,.6)'
  g.fill()
  g.lineWidth = 4
  g.strokeStyle = '#fff'
  g.stroke()
}
const island = (g: Ctx) => box(g, SW / 2 - 72, 22, 144, 40, 20, '#000')
/** cover-fit, aligned to the top */
const photo = (g: Ctx, im: HTMLImageElement, x: number, y: number, w: number, h: number) => {
  const k = Math.max(w / im.naturalWidth, h / im.naturalHeight)
  const sw = w / k, sh = h / k
  g.drawImage(im, (im.naturalWidth - sw) / 2, 0, sw, sh, x, y, w, h)
}

function drawProduct(g: Ctx, t: SizeStoryCopy, garment: HTMLImageElement, pressed: boolean) {
  g.fillStyle = '#f6f5f2'
  g.fillRect(0, 0, SW, SH)
  text(g, t.store, SW / 2, 112, 46, { w: 400, a: 'center', f: SERIF })
  g.save()
  box(g, 34, 154, SW - 68, 540, 34)
  g.clip()
  photo(g, garment, 34, 154, SW - 68, 540)
  g.restore()
  text(g, t.product, 36, 738, 34, { w: 600 })
  const w = (SW - 68 - 36) / 4
  t.sizes.forEach((s, i) => {
    box(g, 34 + i * (w + 12), 772, w, 62, 16, undefined, 'rgba(0,0,0,.28)')
    text(g, s, 34 + i * (w + 12) + w / 2, 804, 27, { w: 600, a: 'center' })
  })
  const k = pressed ? 8 : 0
  box(g, 34 + k, 858 + k / 2, SW - 68 - 2 * k, 86 - k, 43, '#0b0b0c')
  text(g, t.find, SW / 2, 902, 31, { w: 600, c: '#fff', a: 'center' })
  box(g, 34, 960, SW - 68, 80, 40, undefined, 'rgba(0,0,0,.28)')
  text(g, t.add, SW / 2, 1001, 29, { w: 600, a: 'center' })
  if (pressed) tap(g, SW / 2 + 110, 912)
  island(g)
}

const SHAPE_PATHS = [
  'M6 3h12c0 6-4 8-4 13s5 7 5 13H5c0-6 5-8 5-13S6 9 6 3Z',
  'M8 3h8c0 6-1 8 0 12s4 8 4 14H4c0-6 3-10 4-14s0-6 0-12Z',
  'M7 3h10c-.6 9-.6 17 0 26H7c.6-9 .6-17 0-26Z',
  'M8 3h8c1 4 5 7 5 14s-3 9-4 12H7c-1-3-4-5-4-12S7 7 8 3Z',
]

/** `n` = how many answers are in: 4 fields, shape, fit, continue */
function drawForm(g: Ctx, t: SizeStoryCopy, n: number) {
  g.fillStyle = '#f6f5f2'
  g.fillRect(0, 0, SW, SH)
  text(g, t.details, 36, 124, 46, { w: 700 })
  const fw = (SW - 68 - 18) / 2
  t.fields.forEach(([k, v, unit, f], i) => {
    const x = 34 + (i % 2) * (fw + 18), y = 170 + Math.floor(i / 2) * 168
    box(g, x, y, fw, 150, 26, '#fff', 'rgba(0,0,0,.1)')
    text(g, k, x + 22, y + 34, 25, { c: '#6b6b70' })
    box(g, x + 22, y + 120, fw - 44, 8, 4, 'rgba(0,0,0,.12)')
    if (n > i) {
      text(g, v, x + 22, y + 80, 42, { w: 700 })
      const vw = g.measureText(v).width
      if (unit) text(g, unit, x + 30 + vw, y + 86, 24, { c: '#6b6b70' })
      box(g, x + 22, y + 120, (fw - 44) * f, 8, 4, '#0b0b0c')
    }
  })
  text(g, t.shapeLabel, 36, 540, 26, { c: '#6b6b70' })
  const w = (SW - 68 - 36) / 4
  t.shapes.forEach((s, i) => {
    const x = 34 + i * (w + 12), on = n > 4 && s === t.shape
    box(g, x, 566, w, 148, 22, on ? '#0b0b0c' : '#fff', 'rgba(0,0,0,.1)')
    g.save()
    g.translate(x + w / 2 - 33, 578)
    g.scale(2.75, 2.75)
    g.fillStyle = on ? '#fff' : '#55555a'
    g.fill(new Path2D(SHAPE_PATHS[i]))
    g.restore()
    text(g, s, x + w / 2, 692, 20, { c: on ? '#fff' : '#111', a: 'center' })
  })
  text(g, t.fitLabel, 36, 758, 26, { c: '#6b6b70' })
  box(g, 34, 784, SW - 68, 78, 39, 'rgba(0,0,0,.08)')
  t.fits.forEach((s, i) => {
    const bw = (SW - 68 - 16) / 3, x = 42 + i * bw, on = n > 5 && s === t.fit
    if (on) box(g, x, 792, bw, 62, 31, '#0b0b0c')
    text(g, s, x + bw / 2, 824, 27, { w: 600, c: on ? '#fff' : '#111', a: 'center' })
  })
  box(g, 34, 950, SW - 68, 88, 44, n > 5 ? '#0b0b0c' : '#b5b5b8')
  text(g, t.next, SW / 2, 995, 31, { w: 600, c: '#fff', a: 'center' })
  if (n > 6) tap(g, SW / 2 + 110, 1000)
  island(g)
}

function drawCameraOff(g: Ctx) {
  g.fillStyle = '#131315'
  g.fillRect(0, 0, SW, SH)
  island(g)
}

function wrapText(g: Ctx, s: string, width: number) {
  const lines: string[] = []
  let line = ''
  for (const word of s.split(' ')) {
    const next = line ? `${line} ${word}` : word
    if (line && g.measureText(next).width > width) { lines.push(line); line = word } else line = next
  }
  return [...lines, line]
}

function drawDialog(g: Ctx, t: SizeStoryCopy, pressed: boolean) {
  const w = g.canvas.width, h = g.canvas.height
  g.clearRect(0, 0, w, h)
  box(g, 4, 4, w - 8, h - 8, 44, '#f4f4f6')
  g.font = `700 34px ${SANS}`
  wrapText(g, t.ask, w - 70).forEach((l, i) => text(g, l, w / 2, 62 + i * 42, 34, { w: 700, a: 'center' }))
  g.font = `400 26px ${SANS}`
  wrapText(g, t.askWhy, w - 80).forEach((l, i) => text(g, l, w / 2, 160 + i * 34, 26, { w: 400, c: '#55555a', a: 'center' }))
  g.fillStyle = 'rgba(0,0,0,.16)'
  g.fillRect(4, h - 96, w - 8, 2)
  g.fillRect(w / 2 - 1, h - 96, 2, 92)
  text(g, t.deny, w / 4, h - 50, 29, { a: 'center' })
  text(g, t.allow, (w * 3) / 4, h - 50, 29, { w: 700, a: 'center' })
  if (pressed) tap(g, (w * 3) / 4 + 46, h - 46)
}

/** camera guides: corner brackets, centre line, and the instruction */
function drawGuides(g: Ctx, label: string, locked: boolean) {
  g.clearRect(0, 0, SW, SH)
  const x = locked ? 70 : 46, y = 110, x1 = SW - x, y1 = 880, l = 62
  g.strokeStyle = '#fff'
  g.lineWidth = 9
  g.lineCap = 'round'
  g.lineJoin = 'round'
  g.shadowColor = 'rgba(0,0,0,.55)'
  g.shadowBlur = 10
  for (const [cx, cy, dx, dy] of [[x, y, 1, 1], [x1, y, -1, 1], [x, y1, 1, -1], [x1, y1, -1, -1]]) {
    g.beginPath()
    g.moveTo(cx + dx * l, cy)
    g.lineTo(cx, cy)
    g.lineTo(cx, cy + dy * l)
    g.stroke()
  }
  g.lineWidth = 5
  g.setLineDash([16, 18])
  g.beginPath()
  g.moveTo(SW / 2, y + 20)
  g.lineTo(SW / 2, y1 - 10)
  g.stroke()
  g.setLineDash([])
  g.shadowBlur = 0
  g.font = `600 34px ${SANS}`
  const w = g.measureText(label).width + 72
  box(g, (SW - w) / 2, 934, w, 78, 39, locked ? '#fff' : '#0b0b0c')
  text(g, label, SW / 2, 974, 34, { w: 600, c: locked ? '#0b0b0c' : '#fff', a: 'center' })
}

function tagTexture(label: string) {
  const { c, g } = surface(256, 360)
  const paper = '#f7f7f5', ink = '#0b0b0c'
  g.beginPath()
  g.moveTo(70, 6)
  g.lineTo(186, 6)
  g.lineTo(250, 78)
  g.lineTo(250, 334)
  g.quadraticCurveTo(250, 354, 230, 354)
  g.lineTo(26, 354)
  g.quadraticCurveTo(6, 354, 6, 334)
  g.lineTo(6, 78)
  g.closePath()
  g.fillStyle = paper
  g.fill()
  text(g, label, 128, 214, label.length > 1 ? 118 : 150, { w: 700, c: ink, a: 'center' })
  g.fillStyle = ink
  g.globalAlpha = 0.35
  g.fillRect(60, 312, 136, 5)
  g.globalAlpha = 1
  g.globalCompositeOperation = 'destination-out'
  g.beginPath()
  g.arc(128, 60, 19, 0, 7)
  g.fill()
  const t = new CanvasTexture(c)
  t.colorSpace = SRGBColorSpace
  t.anisotropy = 4
  return t
}

function tapeTexture() {
  const { c, g } = surface(1280, 96)
  g.fillStyle = '#f4f4f1'
  g.fillRect(0, 0, 1280, 96)
  g.fillStyle = '#0b0b0c'
  for (let i = 0; i < 100; i++) {
    const h = i % 10 === 0 ? 46 : i % 5 === 0 ? 32 : 20
    g.fillRect(i * 12.8, 0, i % 10 === 0 ? 4 : 2.4, h)
  }
  for (let i = 0; i < 10; i++) text(g, String((i + 1) * 10), i * 128 + 64, 70, 34, { w: 700, c: '#0b0b0c', a: 'center' })
  const t = new CanvasTexture(c)
  t.colorSpace = SRGBColorSpace
  t.wrapS = RepeatWrapping
  t.anisotropy = 8
  return t
}

function blobTexture() {
  const { c, g } = surface(256, 256)
  const r = g.createRadialGradient(128, 128, 0, 128, 128, 128)
  r.addColorStop(0, 'rgba(0,0,0,.6)')
  r.addColorStop(0.5, 'rgba(0,0,0,.22)')
  r.addColorStop(1, 'rgba(0,0,0,0)')
  g.fillStyle = r
  g.fillRect(0, 0, 256, 256)
  return new CanvasTexture(c)
}

/* ---------------- geometry ---------------- */

function roundRect(w: number, h: number, r: number) {
  const s = new Shape(), x = -w / 2, y = -h / 2
  s.moveTo(x + r, y)
  s.lineTo(x + w - r, y)
  s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0, false)
  s.lineTo(x + w, y + h - r)
  s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2, false)
  s.lineTo(x + r, y + h)
  s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI, false)
  s.lineTo(x, y + r)
  s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5, false)
  return s
}

/** a flat rounded panel with 0…1 UVs */
function panel(w: number, h: number, r: number) {
  const g = new ShapeGeometry(roundRect(w, h, r), 10)
  const p = g.attributes.position, uv = new Float32Array(p.count * 2)
  for (let i = 0; i < p.count; i++) uv.set([p.getX(i) / w + 0.5, p.getY(i) / h + 0.5], i * 2)
  g.setAttribute('uv', new BufferAttribute(uv, 2))
  return g
}

/** a strip swept along a path; `side` gives half the tape's width at each point */
function strip(n: number, at: (t: number, p: Vector3) => void, side: (t: number, v: Vector3) => void, repeat: number) {
  const pos = new Float32Array((n + 1) * 6), uv = new Float32Array((n + 1) * 4), idx: number[] = []
  const p = new Vector3(), s = new Vector3()
  for (let i = 0; i <= n; i++) {
    const t = i / n
    at(t, p)
    side(t, s)
    pos.set([p.x + s.x, p.y + s.y, p.z + s.z, p.x - s.x, p.y - s.y, p.z - s.z], i * 6)
    uv.set([t * repeat, 1, t * repeat, 0], i * 4)
    if (i < n) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2) }
  }
  const g = new BufferGeometry()
  g.setAttribute('position', new BufferAttribute(pos, 3))
  g.setAttribute('uv', new BufferAttribute(uv, 2))
  g.setIndex(idx)
  g.computeVertexNormals()
  return g
}

/** a measuring tape that springs into a loose curl */
function curl(turns: number, r: number, length: number, width: number) {
  const a = (t: number) => t * turns * Math.PI * 2
  const R = (t: number) => r * (0.55 + 0.45 * Math.sin(t * Math.PI * 0.9 + 0.35))
  return strip(180,
    (t, p) => p.set(Math.cos(a(t)) * R(t), (t - 0.5) * length, Math.sin(a(t)) * R(t)),
    (t, v) => v.set(Math.cos(a(t)) * 0.25, 1, Math.sin(a(t)) * 0.25).normalize().multiplyScalar(width / 2),
    turns * r * 1.1)
}

/** rough slab: flat on top, broken edges */
function stone(seed: number) {
  const g = new CylinderGeometry(3.1, 2.5, 0.95, 220, 18)
  const rnd = random(seed), p = g.attributes.position
  const ph = Array.from({ length: 10 }, () => rnd() * 6.28)
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), r = Math.hypot(x, z)
    if (r < 0.01) continue
    const a = Math.atan2(z, x)
    const edge = Math.sin(a * 3 + ph[0]) * 0.12 + Math.sin(a * 7 + ph[1] + y * 3) * 0.08 + Math.sin(a * 17 + ph[2] + y * 7) * 0.05 + Math.sin(a * 31 + ph[3] - y * 11) * 0.03
    const k = 1 + edge * (r / 3.1)
    const top = y > 0.46
    p.setXYZ(i, x * k, top ? y + Math.sin(x * 2.1 + ph[4]) * Math.sin(z * 2.6 + ph[5]) * 0.02 : y + Math.sin(a * 9 + ph[6]) * 0.07, z * k)
  }
  g.computeVertexNormals()
  return g
}

/** dark stone: grain, cracks and layers come from noise in the shader, so it needs no texture file */
function stoneMaterial() {
  const m = new MeshStandardMaterial({ color: 0x2c2c30, metalness: 0.08, roughness: 0.78 })
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vRock;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvRock = position;')
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `#include <common>
varying vec3 vRock;
uniform mat3 normalMatrix;
float rh(vec3 p){ p = fract(p * .3183099 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float rn(vec3 x){ vec3 i = floor(x), f = fract(x); f = f * f * (3. - 2. * f);
  return mix(mix(mix(rh(i), rh(i + vec3(1,0,0)), f.x), mix(rh(i + vec3(0,1,0)), rh(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(rh(i + vec3(0,0,1)), rh(i + vec3(1,0,1)), f.x), mix(rh(i + vec3(0,1,1)), rh(i + vec3(1,1,1)), f.x), f.y), f.z); }
float rock(vec3 p){ p += 20.; float h = 0., a = .5; p.y *= 1.9; for (int i = 0; i < 4; i++) { h += a * abs(rn(p) * 2. - 1.); p = p * 2.07 + 3.1; a *= .52; } return h; }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
float rockH = rock(vRock * 1.7);
diffuseColor.rgb *= mix(.28, 1.25, smoothstep(.12, .72, rockH));`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
{
  const vec2 e = vec2(.012, 0.);
  vec3 p = vRock * 1.7, gr = (vec3(rock(p + e.xyy), rock(p + e.yxy), rock(p + e.yyx)) - rockH) / e.x;
  normal = normalize(normal - normalMatrix * gr * .3);
}`)
  }
  return m
}

/** printed tape: the numbers read the right way round from both sides */
function tapeMaterial(map: Texture) {
  const m = new MeshStandardMaterial({ map, roughness: 0.42, metalness: 0.05, side: DoubleSide })
  m.onBeforeCompile = (s) => {
    s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>',
      'diffuseColor *= texture2D(map, vec2(gl_FrontFacing ? vMapUv.x : -vMapUv.x, vMapUv.y));')
  }
  return m
}

/** a small bent flake */
function flake() {
  const g = new PlaneGeometry(1, 0.72, 4, 3), p = g.attributes.position
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i)
    p.setXYZ(i, x + y * 0.22, y * (1 - Math.abs(x) * 0.5), x * x * 0.85 + Math.sin(y * 5) * 0.09)
  }
  g.computeVertexNormals()
  return g
}

/* ---------------- engine ---------------- */

const PW = 2.5, PH = 5.2 // phone

export async function createSizeStory({ canvas, copy, garment, person, personCut, low, onLabels, onLost }: Options): Promise<SizeStory> {
  const [garmentIm, personIm, cutIm] = await Promise.all([garment, person, personCut].map(loadImage))
  await Promise.all([document.fonts.load(`600 30px ${SANS}`), document.fonts.load(`400 40px ${SERIF}`)]).catch(() => {})

  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' })
  renderer.setClearColor(0x000000, 0)
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, low ? 1.5 : 1.8))
  const scene = new Scene()
  const pm = new PMREMGenerator(renderer)
  const env = pm.fromScene(new RoomEnvironment(), 0.04)
  scene.environment = env.texture
  scene.environmentIntensity = 0.55
  const key = new DirectionalLight(0xffffff, 2.6)
  key.position.set(4, 7, 6)
  const rim = new DirectionalLight(0xffffff, 1.8)
  rim.position.set(-6, 3, -4)
  scene.add(key, rim)
  const camera = new PerspectiveCamera(28, 1, 0.1, 100)
  const camZ = 5 / Math.tan((camera.fov * Math.PI) / 360)
  camera.position.z = camZ

  const textures: Texture[] = [env.texture]
  const keep = <T extends Texture>(t: T) => { textures.push(t); return t }
  const screenTex = (c: HTMLCanvasElement) => {
    const t = keep(new CanvasTexture(c))
    t.colorSpace = SRGBColorSpace
    t.anisotropy = renderer.capabilities.getMaxAnisotropy()
    return t
  }

  const stage = new Group()
  scene.add(stage)

  /* shared parts */
  const metal = new MeshStandardMaterial({ color: 0x2a2a2e, metalness: 0.9, roughness: 0.3 })
  const rock = stoneMaterial()
  const frameGeo = new ExtrudeGeometry(roundRect(PW, PH, 0.4), { depth: 0.2, bevelEnabled: true, bevelSize: 0.045, bevelThickness: 0.045, bevelSegments: 4, curveSegments: 14 })
  frameGeo.translate(0, 0, -0.2)
  const screenGeo = panel(PW - 0.14, PH - 0.14, 0.34)
  const blob = keep(blobTexture())
  const shadow = (w: number, d: number, opacity: number) => {
    const m = new Mesh(new PlaneGeometry(w, d), new MeshBasicMaterial({ map: blob, transparent: true, depthWrite: false, opacity }))
    m.rotation.x = -Math.PI / 2
    return m
  }
  const slab = new Mesh(stone(3), rock)
  slab.position.y = -3.55
  const contact = shadow(4.4, 3, 1)
  contact.position.y = 0.5
  slab.add(contact)
  stage.add(slab)

  /* ---- drifting pieces: flakes, tags, tapes ---- */
  const tapeTex = keep(tapeTexture())
  const flakeGeo = flake(), tagGeo = new PlaneGeometry(0.64, 0.9)
  const dummy = new Object3D()
  const COUNT = low ? 26 : 46
  const drifts = (() => {
    const rnd = random(11)
    const inst = new InstancedMesh(flakeGeo, new MeshStandardMaterial({ color: 0xf2f2f4, metalness: 1, roughness: 0.24, side: DoubleSide }), COUNT)
    inst.instanceMatrix.setUsage(DynamicDrawUsage)
    inst.frustumCulled = false
    const bits = Array.from({ length: COUNT }, () => ({
      x: (rnd() * 2 - 1) * 5.6, y: rnd() * 11, z: rnd() * 6 - 3, s: 0.09 + rnd() * rnd() * 0.26, v: 0.16 + rnd() * 0.3,
      rx: rnd() * 6, ry: rnd() * 6, wx: (rnd() - 0.5) * 1.5, wy: (rnd() - 0.5) * 1.9, sway: rnd() * 6,
    }))
    stage.add(inst)

    const tags = [[-3.5, 2.4, 0.6], [3.3, 2.9, -0.9], [3.75, -0.5, 1.1], [-3.95, -0.9, -0.6]].map(([x, y, z], i) => {
      const t = new Group()
      const mat = new MeshStandardMaterial({ map: keep(tagTexture(copy.sizes[i % copy.sizes.length])), alphaTest: 0.5, roughness: 0.55, metalness: 0 })
      const f = new Mesh(tagGeo, mat), b = new Mesh(tagGeo, mat)
      b.rotation.y = Math.PI
      b.position.z = -0.012
      t.add(f, b)
      t.position.set(x, y, z)
      t.scale.setScalar(1 + rnd() * 0.35)
      stage.add(t)
      return { t, x, y, ph: rnd() * 6 }
    })

    const mat = tapeMaterial(tapeTex)
    const tapes = ([[-2.75, 0.7, -0.7, 2.6, 0.62, 2.9, 0.5], [2.75, 1.2, 0.35, 2.1, 0.5, 2.3, -0.7], [2.3, -1.9, -0.9, 1.5, 0.44, 1.6, 0.95]] as const).map(([x, y, z, turns, r, len, tilt], i) => {
      const t = new Mesh(curl(turns, r, len, 0.27), mat)
      t.position.set(x, y, z)
      t.rotation.z = tilt
      stage.add(t)
      return { t, x, y, ph: i * 2, tilt }
    })
    return { inst, bits, tags, tapes }
  })()

  /* ---- part 1: phone over the stone ---- */
  const s1 = surface(SW, SH)
  drawProduct(s1.g, copy, garmentIm, false)
  const tex1 = screenTex(s1.c)
  const phone1 = new Group()
  phone1.add(new Mesh(frameGeo, metal))
  const scr1 = new Mesh(screenGeo, new MeshBasicMaterial({ map: tex1, toneMapped: false }))
  scr1.position.z = 0.052
  phone1.add(scr1)
  stage.add(phone1)

  /* ---- part 2: the phone in layers ---- */
  const phone2 = new Group()
  const shell = new Mesh(frameGeo, metal)
  const off = surface(SW, SH)
  drawCameraOff(off.g)
  const glass = new Mesh(screenGeo, new MeshBasicMaterial({ map: screenTex(off.c), toneMapped: false }))
  const photoC = surface(SW, SH)
  photoC.g.fillStyle = '#000'
  photoC.g.fillRect(0, 0, SW, SH)
  photo(photoC.g, personIm, 0, 0, SW, 905)
  const picture = new Mesh(screenGeo, new MeshBasicMaterial({ map: screenTex(photoC.c), toneMapped: false, transparent: true }))
  const guideC = surface(SW, SH)
  drawGuides(guideC.g, copy.stand, false)
  const guideTex = screenTex(guideC.c)
  const guides = new Mesh(screenGeo, new MeshBasicMaterial({ map: guideTex, toneMapped: false, transparent: true, depthWrite: false }))
  // thin glass edge, so the see-through guide layer reads as a sheet
  const sheet = new Mesh(screenGeo, new MeshBasicMaterial({ color: 0x0b0b0c, transparent: true, opacity: 0.1, depthWrite: false }))
  guides.add(sheet)
  sheet.position.z = -0.004
  const dlg = surface(460, 330)
  drawDialog(dlg.g, copy, false)
  const dlgTex = screenTex(dlg.c)
  const dialog = new Mesh(new PlaneGeometry(2.14, 2.14 * (330 / 460)), new MeshBasicMaterial({ map: dlgTex, toneMapped: false, transparent: true }))
  picture.renderOrder = 1
  guides.renderOrder = 2
  sheet.renderOrder = 2
  dialog.renderOrder = 3
  phone2.add(shell, glass, picture, guides, dialog)
  stage.add(phone2)

  /* ---- part 3: the shopper, scanned and measured ---- */
  const [GW, GH] = low ? [120, 179] : [200, 298]
  const data = sampleImage(cutIm, GW, GH), map = depthMap(data)
  const aspect = cutIm.naturalWidth / cutIm.naturalHeight
  const bodyGeo = new PlaneGeometry(aspect, 1, GW - 1, GH - 1)
  for (const k of ['z0', 'z1', 'z2']) bodyGeo.setAttribute(k, new BufferAttribute(map.z, 1))
  const bodyTex = keep(await new TextureLoader().loadAsync(personCut))
  bodyTex.colorSpace = NoColorSpace
  bodyTex.minFilter = LinearMipmapLinearFilter
  bodyTex.magFilter = LinearFilter
  bodyTex.premultiplyAlpha = true
  bodyTex.needsUpdate = true
  const u = { uForm: { value: 0 }, uMix: { value: 0 }, uFrom: { value: 0 }, uTime: { value: 0 }, t0: { value: bodyTex }, t1: { value: bodyTex }, t2: { value: bodyTex } }
  const bodyMat = new ShaderMaterial({ uniforms: u, vertexShader: bodyVert, fragmentShader: bodyFrag, transparent: true })
  const body = new Group()
  const bodyMesh = new Mesh(bodyGeo, bodyMat)
  bodyMesh.frustumCulled = false
  body.add(bodyMesh)
  const BH = 7
  body.scale.setScalar(BH)
  // feet on the stone
  body.position.y = -3.05 + BH * ((map.bot + 1) / GH - 0.5)
  // a measuring tape closes around the chest, the waist and the hip
  const bandMat = tapeMaterial(tapeTex)
  const BAND = 150
  const bands = RING_AT.map((t) => {
    const y = Math.round(map.top + (map.bot - map.top) * t), ps = parts(data, y, map.top, map.bot)
    const mid = GW / 2, off0 = (q: [number, number]) => Math.abs((q[0] + q[1]) / 2 - mid)
    const [x0, x1] = ps.reduce((best, q) => (off0(q) < off0(best) ? q : best), ps[0] || [mid - 20, mid + 20])
    let z = 0
    for (let x = x0; x <= x1; x++) z = Math.max(z, map.z[y * GW + x])
    const a = ((x1 - x0 + 1) / 2 / GH) * 1.05, b = z * 1.12 + 0.012
    const cx = ((x0 + x1 + 1) / 2 / GW - 0.5) * aspect, cy = 0.5 - (y + 0.5) / GH
    const g = strip(BAND,
      (k, p) => { const th = -Math.PI * 0.5 + k * Math.PI * 2, // starts and ends behind the back
        c = Math.cos(th), s = Math.sin(th); p.set(cx + a * Math.sign(c) * Math.pow(Math.abs(c), 0.8), cy - 0.006 * s, b * Math.sign(s) * Math.pow(Math.abs(s), 0.74)) },
      (_, v) => v.set(0, 0.0125, 0), 1)
    g.setDrawRange(0, 0)
    const m = new Mesh(g, bandMat)
    m.frustumCulled = false
    body.add(m)
    return { g, anchor: new Vector3(cx + (x1 - x0) / 2 / GH + 0.07, cy, 0) }
  })
  stage.add(body)

  /* ---------------- frame ---------------- */
  const target: SizeStoryState = { cut: [0, 0], q: [0, 0, 0] }
  const cur = { cut: [0, 0], q: [0, 0, 0] }
  let running = false, raf = 0, last = performance.now(), time = 0, fit = 1
  const keys = ['', '', '']

  /** redraw a screen only when what it shows has changed */
  const once = (i: number, k: string, draw: () => void, tex: Texture) => { if (keys[i] !== k) { keys[i] = k; draw(); tex.needsUpdate = true } }

  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight
    if (!w || !h) return
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    camera.updateProjectionMatrix()
    fit = Math.min(1, 0.5 + camera.aspect * 0.42)
    stage.scale.setScalar(fit)
  }

  function drift(dt: number) {
    const d = drifts
    const spread = camera.aspect > 1 ? 1 : 0.62
    d.bits.forEach((b, k) => {
      b.y -= b.v * dt
      if (b.y < 0) b.y += 11
      dummy.position.set((b.x + Math.sin(time * 0.5 + b.sway) * 0.3) * spread, b.y - 4.6, b.z)
      dummy.rotation.set(b.rx + time * b.wx, b.ry + time * b.wy, b.sway)
      dummy.scale.setScalar(b.s)
      dummy.updateMatrix()
      d.inst.setMatrixAt(k, dummy.matrix)
    })
    d.inst.instanceMatrix.needsUpdate = true
    // tags and tapes start close to the object and open outwards with the scroll
    const open = 0.72 + 0.28 * ease(seg(cur.q[0], 0, 0.4))
    // they move out again at the end, to leave room beside the shopper for the measurements
    const wide = 1 + 0.32 * ease(cur.cut[1])
    const turned = (cur.q[0] + cur.q[1] + cur.q[2]) * 1.6
    d.tags.forEach((g) => {
      g.t.position.x = g.x * open * spread
      g.t.position.y = g.y + Math.sin(time * 0.7 + g.ph) * 0.16
      g.t.rotation.set(Math.sin(time * 0.5 + g.ph) * 0.35, time * 0.35 + g.ph, Math.sin(time * 0.4 + g.ph) * 0.3)
    })
    d.tapes.forEach((g) => {
      g.t.position.x = g.x * (spread < 1 ? 0.7 : 1) * wide
      g.t.position.y = g.y + Math.sin(time * 0.5 + g.ph) * 0.14
      g.t.rotation.set(Math.sin(time * 0.3 + g.ph) * 0.22, time * 0.28 + g.ph + turned, g.tilt)
    })
  }

  const v = new Vector3()
  function frame(now: number) {
    raf = 0
    if (!running) return
    const dt = Math.min(0.05, (now - last) / 1000)
    last = now
    time += dt
    const k = 1 - Math.pow(0.0025, dt) // the objects ease after the scroll
    for (let i = 0; i < 3; i++) cur.q[i] += (target.q[i] - cur.q[i]) * k
    for (let i = 0; i < 2; i++) cur.cut[i] += (target.cut[i] - cur.cut[i]) * k
    drift(dt)
    // both swaps happen while nothing gives them away: the phone's back is to us, then it is edge-on
    const a = ease(cur.cut[0]), b = ease(cur.cut[1])
    phone1.visible = a < 0.5
    phone2.visible = a >= 0.5 && b < 0.5
    body.visible = b >= 0.5

    if (phone1.visible) {
      const q = cur.q[0], land = ease(seg(q, 0, 0.22))
      const n = q < 0.4 ? 0 : [0.46, 0.53, 0.6, 0.67, 0.75, 0.83, 0.92].filter((a) => q >= a).length
      const screen = q < 0.4 ? `p${q > 0.29 ? 1 : 0}` : `f${n}`
      once(0, screen, () => (q < 0.4 ? drawProduct(s1.g, copy, garmentIm, q > 0.29) : drawForm(s1.g, copy, n)), tex1)
      const flip = ease(seg(q, 0.35, 0.46)) * Math.PI * 2 // one full spin between the two screens
      phone1.position.set(0, 0.45 + (1 - land) * 1.5 + Math.sin(time * 0.9) * 0.09, 0.5)
      phone1.rotation.set(0.1 - (1 - land) * 0.5, -0.42 + land * 0.1 + q * 0.5 + flip + a * Math.PI * 2 + Math.sin(time * 0.45) * 0.05, 0.14 - q * 0.18)
    }

    if (phone2.visible) {
      const q = cur.q[1]
      const allowed = q > 0.3
      once(1, q > 0.22 ? 'd1' : 'd0', () => drawDialog(dlg.g, copy, q > 0.22), dlgTex)
      const locked = q > 0.72
      once(2, locked ? 'g1' : 'g0', () => drawGuides(guideC.g, locked ? copy.hold : copy.stand, locked), guideTex)
      const apart = ease(seg(q, 0.3, 0.52)) * (1 - ease(seg(q, 0.76, 0.94)))
      const gone = ease(seg(q, 0.3, 0.44)), view = ease(seg(q, 0.3, 0.42)), upright = ease(seg(q, 0.56, 0.72))
      shell.position.z = -apart * 1.25
      glass.position.z = 0.052 - apart * 0.5
      picture.position.z = 0.06 + apart * 0.55
      guides.position.z = 0.07 + apart * 1.5
      picture.visible = guides.visible = allowed
      ;(picture.material as MeshBasicMaterial).opacity = view
      ;(guides.material as MeshBasicMaterial).opacity = view
      ;(sheet.material as MeshBasicMaterial).opacity = apart * 0.12
      picture.rotation.z = -0.13 * apart * (1 - upright)
      picture.position.x = 0.2 * apart * (1 - upright)
      dialog.visible = gone < 0.99
      dialog.position.set(gone * 1.6, -0.35 + gone * 1.2, 0.16 + ease(seg(q, 0.02, 0.16)) * 0.42 + gone * 2)
      dialog.rotation.z = -gone * 0.5
      ;(dialog.material as MeshBasicMaterial).opacity = 1 - gone
      phone2.position.set(0, 0.45 - ease(seg(q, 0, 0.3)) * 0.2 + Math.sin(time * 0.9) * 0.09, 0.5 * (1 - ease(seg(q, 0, 0.3))))
      // starts from the pose phone 1 ends in, and ends square to the camera before it turns edge-on
      phone2.rotation.set((0.1 + apart * 0.06) * (1 - b), (0.18 - q * 0.18 - apart * 0.78 + Math.sin(time * 0.45) * 0.05) * (1 - b) + (a - 1) * Math.PI * 2 + b * Math.PI, -0.04 + q * 0.04)
      phone2.scale.setScalar(1 + b * 0.3)
    }

    let show = 0
    if (body.visible) {
      const q = cur.q[2]
      u.uForm.value = seg(q, 0.1, 0.5)
      u.uTime.value = time
      body.rotation.y = Math.sin(time * 0.5) * 0.14 + Math.sin(seg(q, 0.45, 0.9) * Math.PI * 2) * 0.3 - (1 - b) * Math.PI
      bands.forEach((b, i) => b.g.setDrawRange(0, Math.round(ease(seg(q, 0.5 + i * 0.07, 0.62 + i * 0.07)) * BAND) * 6))
      show = seg(q, 0.6, 0.72)
    }

    renderer.render(scene, camera)
    if (onLabels) {
      body.updateWorldMatrix(true, false)
      const w = canvas.clientWidth, h = canvas.clientHeight
      onLabels(bands.map((b) => {
        v.copy(b.anchor).applyMatrix4(body.matrixWorld).project(camera)
        return { x: (v.x * 0.5 + 0.5) * w, y: (-v.y * 0.5 + 0.5) * h }
      }), show)
    }
    raf = requestAnimationFrame(frame)
  }

  const lost = (e: Event) => { e.preventDefault(); running = false; onLost?.() }
  canvas.addEventListener('webglcontextlost', lost)
  resize()

  return {
    set(s) { target.cut = s.cut; target.q = s.q },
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
      const geos = new Set<BufferGeometry>(), mats = new Set<Material>()
      scene.traverse((o) => {
        if (!(o instanceof Mesh)) return
        geos.add(o.geometry)
        ;[o.material].flat().forEach((m: Material) => mats.add(m))
      })
      geos.forEach((g) => g.dispose())
      mats.forEach((m) => m.dispose())
      drifts.inst.dispose()
      textures.forEach((t) => t.dispose())
      env.dispose()
      pm.dispose()
      renderer.dispose()
    },
  }
}
