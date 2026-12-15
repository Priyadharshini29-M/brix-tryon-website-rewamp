/**
 * AI Studio in 3D (sections/AiStudio.tsx), after the owner's reference (pin.it/64Yra9Sw0, 2026-12-15): a white phone
 * hangs in a bright studio and swings slowly from side to side. A shopping app is on its screen, its cards lift off
 * the glass, and a woman and a man step out in casuals. Four products float around them. Choosing one sends it onto
 * them: it dissolves into the new outfit, which spreads softly from head to toe; then the product floats beside the
 * phone again to compare, and the others move round the ring. The infographic is a pair of finished product posters.
 *
 * Every photo is a relief: its outline is blurred into a height map that pushes a fine mesh forward, so it has
 * volume and shading when it turns. Colours are the photo's own (no tone mapping).
 * World units are CSS pixels at z = 0; the origin is the centre of the canvas.
 */
import {
  DataTexture, DoubleSide, ExtrudeGeometry, Group,
  LinearFilter, LinearMipmapLinearFilter, Mesh, MeshBasicMaterial, MeshStandardMaterial, PMREMGenerator, PerspectiveCamera, PlaneGeometry, RGBAFormat, Scene,
  ShaderMaterial, Shape, ShapeGeometry, SRGBColorSpace, Texture, Vector3, WebGLRenderer, type Material,
} from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { toCreasedNormals } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

export interface StudioScene {
  /** put product i on the model (again, if it is already there) */
  show(i: number): void
  /** the product under the pointer, or -1 */
  hover(i: number): void
  /** false: the floating calms down and stops (a change that has started still finishes) */
  setFloating(v: boolean): void
  setRunning(v: boolean): void
  resize(): void
  dispose(): void
}

/** where a product is on screen, for the real button laid over it; o: how visible its name is */
export interface StudioCard { x: number; y: number; w: number; h: number; o: number }

interface Options {
  canvas: HTMLCanvasElement
  dir: string
  low: boolean
  /** no movement: every change is drawn finished */
  still: boolean
  /** shown on the phone: the name of each product photo, and a short note */
  names: string[]
  notes: string[]
  /** the app on the phone: small title, title, and the names on the cards that float off it */
  app: { kicker: string; title: string; cards: string[] }
  /** the infographic: one poster for her, one for him; the labels point at POSTERS[who].at */
  posters: { title: string; labels: string[] }[]
  onCards: (c: StudioCard[]) => void
  onLost: () => void
}

/* ---------- the products, and where they land ---------- */

/** model photos are 400×1170 units, a floating set is laid out in a 240×310 box. All x, y are centres. */
const MW = 400, MH = 1170, BW = 240, BH = 310
/** the model's own canvas is a little wider than the photo, so nothing is cut at its edge */
const FW = 480
interface PartDef {
  src: string
  /** who wears it: 0 the woman, 1 the man */
  who: 0 | 1
  /** a poster, drawn here */
  poster?: boolean
  /** floating: x, y, width, turn in degrees (clockwise) */
  at: [number, number, number, number]
  /** x, y, width on the model */
  worn: [number, number, number]
  amp: number
  cloth?: boolean
}
interface FlowDef { looks: [string, string]; parts: PartDef[]; /** it lands whole (sunglasses); the rest dissolves into the outfit */ lands?: boolean }

const FLOWS: FlowDef[] = [
  {
    looks: ['w-crop-top', 'm-cargo-pants'],
    parts: [
      { src: 'flat-trousers', who: 0, at: [186, 214, 92, 9], worn: [204, 800, 250], amp: 0.14, cloth: true },
      { src: 'flat-tee', who: 1, at: [150, 104, 168, 8], worn: [217, 384, 327], amp: 0.12, cloth: true },
      { src: 'flat-top', who: 0, at: [84, 190, 168, -8], worn: [197, 338, 318], amp: 0.12, cloth: true },
    ],
  },
  {
    looks: ['w-jumpsuit', 'm-casualwear'],
    parts: [
      { src: 'ghost-shirt', who: 1, at: [168, 156, 112, 4], worn: [220.6, 620.8, 364.4], amp: 0.2, cloth: true },
      { src: 'ghost-jumpsuit', who: 0, at: [62, 162, 84, -4], worn: [192, 658.2, 263.7], amp: 0.2, cloth: true },
    ],
  },
  { looks: ['w-casual-wear', 'm-sportswear'], lands: true, parts: [{ src: 'real-sunglasses', who: 0, at: [120, 155, 232, -6], worn: [196, 101, 98], amp: 0.06 }] },
  {
    looks: ['w-skirt', 'm-hoodie'],
    parts: [
      { src: 'poster-0', who: 0, poster: true, at: [57, 140, 120, 4], worn: [190, 640, 150], amp: 0 },
      { src: 'poster-1', who: 1, poster: true, at: [184, 168, 120, -3], worn: [200, 400, 150], amp: 0 },
    ],
  },
]
/** posters, 268 × 440: the part of the look that is shown (x, y, width of the photo) and where each label points (photo units) and stands (poster units) */
const PO = { w: 268, h: 440 }
const POSTERS = [
  { look: 'w-skirt', from: [6, 392, 380], at: [[226, 436], [140, 640], [250, 868]], label: [[170, 100], [14, 262], [170, 412]] },
  { look: 'm-hoodie', from: [10, 176, 380], at: [[226, 262], [236, 500], [100, 598]], label: [[150, 112], [160, 338], [14, 392]] },
] as const
/** the two people: their place beside the middle of the phone (units of the model photo) and their size */
const PEOPLE = [{ x: -148, s: 0.95 }, { x: 150, s: 1 }]
const N = FLOWS.length

/* ---------- helpers ---------- */

const clamp01 = (v: number) => Math.min(1, Math.max(0, v))
const mix = (a: number, b: number, t: number) => a + (b - a) * t
/** smootherstep between two times */
const ease = (t: number, a: number, b: number) => { const x = clamp01((t - a) / (b - a)); return x * x * x * (x * (x * 6 - 15) + 10) }
const load = (src: string) => new Promise<HTMLImageElement>((ok, no) => {
  const i = new Image()
  i.onload = () => ok(i)
  i.onerror = () => no(new Error(`image failed: ${src}`))
  i.src = src
})

type Source = HTMLImageElement | HTMLCanvasElement

/** empty border around the photo in its relief map, as a share of its size: room for the soft shadow */
const PAD = 0.25

/** R: height of the relief for its shading, G: soft shadow, B: a smoother height for the mesh (no steps at its outline). All are the photo's outline, blurred. */
function reliefMap(img: Source, fine = 1) {
  const ratio = img instanceof HTMLImageElement ? img.naturalHeight / img.naturalWidth : img.height / img.width
  const w = 96 * fine, h = Math.max(24, Math.min(288 * fine, Math.round(w * ratio)))
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  const g = c.getContext('2d', { willReadFrequently: true })!
  const px = (w * PAD) / (1 + 2 * PAD), py = (h * PAD) / (1 + 2 * PAD)
  g.drawImage(img, px, py, w - 2 * px, h - 2 * py)
  const d = g.getImageData(0, 0, w, h).data
  const a = new Float32Array(w * h)
  for (let i = 0; i < a.length; i++) a[i] = d[i * 4 + 3] / 255
  const blur = (src: Float32Array, r: number) => {
    let from = src
    for (let pass = 0; pass < 3; pass++) {
      for (const across of [true, false]) {
        const to = new Float32Array(w * h)
        const n = across ? w : h, lines = across ? h : w, step = across ? 1 : w, next = across ? w : 1
        for (let l = 0; l < lines; l++) {
          let sum = 0
          for (let i = 0; i <= r && i < n; i++) sum += from[l * next + i * step]
          for (let i = 0; i < n; i++) {
            to[l * next + i * step] = sum / (2 * r + 1)
            if (i + r + 1 < n) sum += from[l * next + (i + r + 1) * step]
            if (i - r >= 0) sum -= from[l * next + (i - r) * step]
          }
        }
        from = to
      }
    }
    return from
  }
  const s = blur(a, fine), m = blur(a, 3 * fine), b = blur(a, 6 * fine)
  const inside = (v: number) => clamp01((v - 0.35) / 0.65)
  const out = new Uint8Array(w * h * 4)
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = y * w + x, o = ((h - 1 - y) * w + x) * 4
      out[o] = Math.sqrt(0.2 * inside(s[i]) + 0.35 * inside(m[i]) + 0.45 * b[i] * s[i]) * 255
      out[o + 1] = m[i] * 255
      out[o + 2] = b[i] * 255
      out[o + 3] = 255
    }
  }
  const t = new DataTexture(out, w, h, RGBAFormat)
  t.minFilter = t.magFilter = LinearFilter
  t.needsUpdate = true
  return t
}

const VERT = /* glsl */ `
uniform sampler2D hA, hB; uniform float uWipe, uAmp, uFlut, uT;
varying vec2 vUv; varying vec3 vX, vY, vZ; varying float vYw;
const float P = ${PAD.toFixed(2)};
void main() {
  vUv = uv;
  vec2 m = (uv + P) / (1. + 2. * P);
  float h = mix(texture2D(hA, m).b, texture2D(hB, m).b, smoothstep(-.03, .03, uv.y - uWipe));
  vec3 p = position;
  p.z = h * uAmp;
  // cloth moves while it flies
  p.z += uFlut * sin(uv.y * 7. - uT * 5. + uv.x * 3.) * .09;
  p.x += uFlut * sin(uv.y * 5. - uT * 4.) * .03 * (1. - uv.y);
  vX = normalize((modelMatrix * vec4(1., 0., 0., 0.)).xyz);
  vY = normalize((modelMatrix * vec4(0., 1., 0., 0.)).xyz);
  vZ = normalize((modelMatrix * vec4(0., 0., 1., 0.)).xyz);
  vYw = (modelMatrix * vec4(p, 1.)).y;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.);
}`
const FRAG = /* glsl */ `
uniform sampler2D tA, tB, tX, hA, hB; uniform float uWipe, uExtra, uO, uAmp, uAspect, uFloor;
varying vec2 vUv; varying vec3 vX, vY, vZ; varying float vYw;
const float P = ${PAD.toFixed(2)};
void main() {
  float k = smoothstep(-.05, .05, vUv.y - uWipe);
  vec4 c = mix(texture2D(tA, vUv), mix(texture2D(tB, vUv), texture2D(tX, vUv), uExtra), k);
  c *= smoothstep(0., 26., vYw - uFloor);
  if (c.a < .02) discard;
  vec2 m = (vUv + P) / (1. + 2. * P), e = vec2(.016, .016 / uAspect);
  #define H(q) mix(texture2D(hA, q).r, texture2D(hB, q).r, k)
  vec2 g = vec2(H(m + vec2(e.x, 0.)) - H(m - vec2(e.x, 0.)), H(m + vec2(0., e.y)) - H(m - vec2(0., e.y))) / (.032 * (1. + 2. * P)) * uAmp;
  vec3 n = normalize(vZ - vX * g.x - vY * g.y);
  if (!gl_FrontFacing) n = -n;
  const vec3 L = vec3(-.42, .38, .824);
  float s = clamp(1. + .34 * (dot(n, L) - L.z), .68, 1.1);
  gl_FragColor = vec4(min(c.rgb * s * 1.01, vec3(c.a)), c.a) * uO;
}`
const SOFT_VERT = /* glsl */ `varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`
const SHADOW = /* glsl */ `uniform sampler2D map; uniform float uO; varying vec2 vUv; void main() { gl_FragColor = vec4(0., 0., 0., texture2D(map, vUv).g * uO); }`
const ROUND_SHADOW = /* glsl */ `uniform float uO; varying vec2 vUv; void main() { gl_FragColor = vec4(0., 0., 0., pow(max(0., 1. - length(vUv - .5) * 2.), 1.7) * uO); }`

const ROOM_VERT = /* glsl */ `varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 1., 1.); }`
/** a bright studio: a seamless white wall that rolls into the floor, with a wide, soft light behind the phone that drifts slowly */
const ROOM = /* glsl */ `uniform float uT, uA; varying vec2 vUv;
void main() {
  vec2 p = vec2((vUv.x - .5) * uA, vUv.y);
  vec3 wall = mix(vec3(.9, .905, .915), vec3(.8, .81, .825), smoothstep(.3, 1.15, p.y + abs(p.x) * .22));
  vec3 ground = mix(vec3(.985), vec3(.9, .905, .915), smoothstep(0., .2, p.y) * .9 + abs(p.x) * .06);
  vec3 c = mix(ground, wall, smoothstep(.1, .3, p.y));
  vec2 b = (p - vec2(.04 * sin(uT * .17), .56)) * vec2(.85, 1.15);
  c += vec3(.135, .13, .12) * exp(-dot(b, b) * 4.2);
  float q = p.x * .6 - p.y * .8 + sin(uT * .11) * .06; // one broad, faint window light
  c += .035 * smoothstep(-.55, -.2, q) * (1. - smoothstep(-.1, .25, q));
  c += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9, 78.2))) * 43758.5) - .5) / 160.;
  gl_FragColor = vec4(min(c, 1.), 1.);
}`
const GLOW = /* glsl */ `uniform float uO; varying vec2 vUv; void main() { float d = length(vUv - .5) * 2.; float a = exp(-d * d * 4.) * max(0., 1. - d) * .62 * uO; a = min(a, 1.); gl_FragColor = vec4(vec3(1., .985, .96) * a, a * .6); }`
/** a place on the ring around the phone: angle, radius, height and scale */
interface Pose { a: number; r: number; y: number; s: number }

const rounded = (w: number, h: number, r: number) => {
  const s = new Shape(), x = -w / 2, y = -h / 2
  s.moveTo(x + r, y)
  s.lineTo(x + w - r, y).absarc(x + w - r, y + r, r, -Math.PI / 2, 0, false)
  s.lineTo(x + w, y + h - r).absarc(x + w - r, y + h - r, r, 0, Math.PI / 2, false)
  s.lineTo(x + r, y + h).absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI, false)
  s.lineTo(x, y + r).absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5, false)
  return s
}

export async function createStudioScene({ canvas, dir, low, still, names, notes, app, posters, onCards, onLost }: Options): Promise<StudioScene> {
  const cutouts = new Set([...FLOWS.flatMap((f) => [...f.looks.map((l) => `look-${l}`), ...f.parts.filter((p) => !p.poster).map((p) => p.src)]), 'worn-sunglasses'])
  const images = new Map<string, HTMLImageElement>()
  const font = getComputedStyle(document.body).fontFamily, serif = getComputedStyle(document.body).getPropertyValue('--serif').trim() || 'serif'
  await Promise.all([
    ...[...cutouts].map(async (n) => images.set(n, await load(`${dir}/${n}.png`))),
    document.fonts?.load(`600 20px ${font}`).catch(() => []),
    document.fonts?.load(`400 30px ${serif}`).catch(() => []),
  ])

  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, low ? 1.5 : 2))
  const world = new Scene()
  const FOV = 30
  const camera = new PerspectiveCamera(FOV, 1, 10, 6000)

  const trash: { dispose(): void }[] = []
  const keep = <T extends { dispose(): void }>(x: T) => { trash.push(x); return x }
  /** plain: for three's own materials (the shaders here draw a photo exactly as it is) */
  const photo = (img: Source, plain = false) => {
    const t = keep(new Texture(img))
    t.premultiplyAlpha = !plain
    if (plain) t.colorSpace = SRGBColorSpace
    t.minFilter = LinearMipmapLinearFilter
    t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy())
    t.needsUpdate = true
    return t
  }
  const relief = (map: Texture, h: Texture, amp: number, aspect: number) => keep(new ShaderMaterial({
    vertexShader: VERT, fragmentShader: FRAG, transparent: true, premultipliedAlpha: true, side: DoubleSide,
    uniforms: {
      tA: { value: map }, tB: { value: map }, tX: { value: map }, hA: { value: h }, hB: { value: h }, uWipe: { value: 1.1 }, uExtra: { value: 0 },
      uO: { value: 1 }, uAmp: { value: amp }, uAspect: { value: aspect }, uFlut: { value: 0 }, uT: { value: 0 }, uFloor: { value: -1e5 },
    },
  }))
  const soft = (fragmentShader: string, map: Texture | null = null) => keep(new ShaderMaterial({
    vertexShader: SOFT_VERT, fragmentShader, transparent: true, depthWrite: false, side: DoubleSide, uniforms: { map: { value: map }, uO: { value: 0 } },
  }))
  // things are drawn back to front, each over the last: a raised surface never pokes through its neighbour
  const over = (m: Mesh) => { m.onBeforeRender = (r) => { r.state.buffers.depth.setMask(true); r.clearDepth() }; return m }

  /* the looks: plain, and with what lands on them (sunglasses) */
  const paint = (look: string, extra?: (g: CanvasRenderingContext2D) => void) => {
    const c = document.createElement('canvas')
    c.width = 576
    c.height = 1404
    const g = c.getContext('2d')!
    g.imageSmoothingQuality = 'high'
    g.scale(c.width / FW, c.height / MH)
    g.translate((FW - MW) / 2, 0)
    g.drawImage(images.get(`look-${look}`)!, 0, 0, MW, MH)
    extra?.(g)
    return c
  }
  const glasses = (g: CanvasRenderingContext2D) => {
    const m = images.get('worn-sunglasses')!
    const [x, y, w] = FLOWS[2].parts[0].worn, h = (w * m.naturalHeight) / m.naturalWidth
    g.drawImage(m, x - w / 2, y - h / 2, w, h)
  }
  const looks = FLOWS.map((f, i) => f.looks.map((name, who) => {
    const plain = paint(name), extra = i === 2 && who === 0 ? glasses : null
    const map = photo(plain)
    return { map, full: extra ? photo(paint(name, extra)) : map, h: keep(reliefMap(plain, 2)) }
  }))

  /* ---- the room: a bright, seamless studio ---- */
  const flat = keep(new PlaneGeometry(1, 1))
  const roomMat = keep(new ShaderMaterial({ vertexShader: ROOM_VERT, fragmentShader: ROOM, depthTest: false, depthWrite: false, uniforms: { uT: { value: 0 }, uA: { value: 1 } } }))
  const room = new Mesh(keep(new PlaneGeometry(2, 2)), roomMat)
  room.frustumCulled = false
  room.renderOrder = -9999
  room.material.transparent = true
  const under = new Mesh(flat, soft(ROUND_SHADOW))
  under.renderOrder = -9000
  world.add(room, under)

  /* ---- the phone: 390 × 800 units ---- */
  const phone = new Group()
  const ring = rounded(390, 800, 62)
  ring.holes.push(rounded(372, 782, 54))
  const pm = new PMREMGenerator(renderer), env = keep(pm.fromScene(new RoomEnvironment(), 0.03).texture)
  trash.push(pm)
  const shell = keep(new MeshStandardMaterial({ color: 0xf4f4f6, metalness: 0.35, roughness: 0.3, envMap: env, envMapIntensity: 1.15, transparent: true }))
  const frameBody = over(new Mesh(keep(toCreasedNormals(new ExtrudeGeometry(ring, { depth: 42, bevelEnabled: true, bevelSize: 4, bevelThickness: 5, bevelSegments: 8, curveSegments: 40 }).translate(0, 0, -47), 0.7)), shell))
  const keys = new Group()
  for (const [x, y, h] of [[-199, 190, 30], [-199, 118, 58], [-199, 46, 58], [199, 100, 92]]) {
    const key = new Mesh(keep(new ExtrudeGeometry(rounded(6, h, 2.5), { depth: 11, bevelEnabled: true, bevelSize: 1, bevelThickness: 1, bevelSegments: 3 })), shell)
    key.position.set(x, y, -30)
    key.renderOrder = 1.5
    keys.add(key)
  }
  phone.add(keys)
  const bezel = rounded(374, 784, 54)
  bezel.holes.push(rounded(362, 772, 48))
  const black = keep(new MeshBasicMaterial({ color: 0x121214, transparent: true, side: DoubleSide }))
  const bezelMesh = new Mesh(keep(new ShapeGeometry(bezel, 20)), black)
  bezelMesh.position.z = 2 // just in front of the frame, so the two never flicker through each other
  const island = new Mesh(keep(new ShapeGeometry(rounded(152, 36, 16), 12)), black)
  island.position.set(0, 377, 3)
  const pane = (w: number, h: number, r: number) => {
    const g = keep(new ShapeGeometry(rounded(w, h, r), 16)), p = g.getAttribute('position'), u = g.getAttribute('uv')
    for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) / w + 0.5, p.getY(i) / h + 0.5)
    return g
  }
  const inkText = '#121214'
  const canvasOf = (w: number, h: number, scale: number) => {
    const c = document.createElement('canvas')
    c.width = w * scale
    c.height = h * scale
    const g = c.getContext('2d')!
    g.imageSmoothingQuality = 'high'
    g.scale(scale, scale)
    return [c, g] as const
  }
  const box = (g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, round: number, fill: string) => {
    g.fillStyle = fill
    g.beginPath()
    g.roundRect(x, y, w, h, round)
    g.fill()
  }
  /** a photo, fitted inside a box */
  const fit = (g: CanvasRenderingContext2D, src: string, x: number, y: number, w: number, h: number) => {
    const i = images.get(src)!, k = Math.min(w / i.naturalWidth, h / i.naturalHeight)
    g.drawImage(i, x + (w - i.naturalWidth * k) / 2, y + (h - i.naturalHeight * k) / 2, i.naturalWidth * k, i.naturalHeight * k)
  }
  const stroke = (g: CanvasRenderingContext2D, d: string, x: number, y: number, k = 1, width = 1.8) => {
    g.save()
    g.translate(x, y)
    g.scale(k, k)
    g.strokeStyle = inkText
    g.lineWidth = width
    g.lineCap = g.lineJoin = 'round'
    g.stroke(new Path2D(d))
    g.restore()
  }
  const HEART = 'M12 20s-7-4.500-7-10a4 4 0 0 1 7-2.600A4 4 0 0 1 19 10c0 5.500-7 10-7 10z', BAG = 'M5 8h14l-1 12H6zM9 8V6.500a3 3 0 0 1 6 0V8'
  const SHOP = ['ghost-shirt', 'ghost-jumpsuit', 'flat-tee', 'real-sunglasses', 'flat-top', 'flat-trousers']

  /* the shopping app on the screen */
  const [uiCanvas, ui] = canvasOf(366, 776, 2.5)
  const back = ui.createLinearGradient(0, 0, 0, 776)
  back.addColorStop(0, '#fbfbfc')
  back.addColorStop(0.55, '#f1f1f3')
  back.addColorStop(1, '#f8f8f9')
  box(ui, 0, 0, 366, 776, 0, '#fff')
  ui.fillStyle = back
  ui.fillRect(0, 0, 366, 776)
  ui.fillStyle = inkText
  ui.font = `600 14px ${font}`
  ui.fillText('9:41', 34, 31)
  box(ui, 306, 20, 24, 11, 3.5, inkText)
  stroke(ui, 'M0 0h18M0 6h18M0 12h12', 28, 58, 1, 2)
  ui.font = `600 10.5px ${font}`
  ui.fillStyle = '#6f6f76'
  ui.fillText(app.kicker, 58, 61)
  ui.fillStyle = inkText
  ui.font = `600 18px ${font}`
  ui.fillText(app.title, 58, 79)
  stroke(ui, HEART, 280, 52)
  stroke(ui, BAG, 312, 52)
  for (let i = 0; i < 6; i++) {
    const x = 22 + (i % 2) * 165, y = 214 + Math.floor(i / 2) * 172
    box(ui, x, y, 157, 162, 18, 'rgba(255,255,255,.92)')
    box(ui, x + 8, y + 8, 141, 118, 12, '#ececef')
    fit(ui, SHOP[i], x + 22, y + 16, 113, 102)
    box(ui, x + 12, y + 135, 74, 6, 3, '#b4b4ba')
    box(ui, x + 12, y + 147, 44, 5, 2.5, '#d6d6da')
  }
  box(ui, 0, 712, 366, 64, 0, 'rgba(255,255,255,.94)')
  stroke(ui, 'M4 11l8-7 8 7v9h-5v-6h-6v6H4z', 42, 722)
  stroke(ui, 'M11 4a7 7 0 1 1 0 14 7 7 0 0 1 0-14zM16 16l5 5', 128, 722)
  stroke(ui, HEART, 214, 722)
  stroke(ui, 'M12 4a4 4 0 1 1 0 8 4 4 0 0 1 0-8zM4 21c0-5 4-7 8-7s8 2 8 7', 300, 722)
  box(ui, 123, 763, 120, 4, 2, inkText)
  const screen = new Mesh(pane(366, 776, 50), keep(new MeshBasicMaterial({ map: photo(uiCanvas, true), transparent: true, premultipliedAlpha: true })))
  screen.position.z = 0.8
  ;[frameBody, screen, bezelMesh, island].forEach((m, i) => { m.renderOrder = 1 + i; phone.add(m) })

  /* light between the screen and what comes out of it */
  const shine = (w: number, h: number, x: number, y: number, z: number, order: number, o: number) => {
    const m = new Mesh(flat, keep(new ShaderMaterial({ vertexShader: SOFT_VERT, fragmentShader: GLOW, transparent: true, premultipliedAlpha: true, depthWrite: false, depthTest: false, side: DoubleSide, uniforms: { uO: { value: o } } })))
    m.position.set(x, y, z)
    m.scale.set(w, h, 1)
    m.renderOrder = order
    phone.add(m)
    return m
  }
  shine(560, 900, 0, -60, 6, 5, 0.35)

  /* cards that have lifted off the glass, over the edges of the phone: source, x, y, z, width, height */
  const lifted = ([
    ['ghost-shirt', -226, 108, 84, 132, 190], ['ghost-jumpsuit', 228, 66, 62, 116, 172],
    ['flat-tee', -218, -150, 120, 112, 136], ['real-sunglasses', 232, -168, 104, 118, 112],
  ] as [string, number, number, number, number, number][]).map(([src, x, y, z, w, h], i) => {
    const [c, g] = canvasOf(w, h, 3)
    box(g, 0, 0, w, h, 14, '#fff')
    box(g, 7, 7, w - 14, h - 41, 9, '#efeff1')
    fit(g, src, 15, 14, w - 30, h - 56)
    g.fillStyle = inkText
    g.font = `600 10.5px ${font}`
    g.fillText(app.cards[i], 10, h - 19)
    box(g, 10, h - 12, 38, 4, 2, '#cdcdd2')
    const at = new Group(), m = new Mesh(pane(w, h, 14), keep(new MeshBasicMaterial({ map: photo(c, true), transparent: true, premultipliedAlpha: true, side: DoubleSide, depthWrite: false, depthTest: false })))
    const sh = new Mesh(flat, soft(ROUND_SHADOW))
    ;(sh.material as ShaderMaterial).depthTest = false
    ;(sh.material as ShaderMaterial).uniforms.uO.value = 0.5
    sh.scale.set(w * 1.6, h * 1.45, 1)
    sh.position.set(10, -14, -24)
    sh.renderOrder = 6
    m.renderOrder = 8
    at.add(sh, m)
    at.position.set(x, y, z)
    phone.add(at)
    return { at, x, y, z, light: shine(w * 2.1, h * 1.9, x * 0.86, y - h * 0.3, z - 40, 7, 0.75) }
  })

  /* the infographic: finished product posters, each feature named where it is */
  const posterOf = (who: number) => {
    const { look, from: [fx, fy, fw], at, label } = POSTERS[who], { title, labels } = posters[who], k = PO.w / fw
    const [c, g] = canvasOf(PO.w, PO.h, low ? 2.5 : 3.5)
    g.beginPath()
    g.roundRect(0, 0, PO.w, PO.h, 18)
    g.clip()
    const wall = g.createLinearGradient(0, 0, 0, PO.h)
    wall.addColorStop(0, who ? '#dfe1e6' : '#f0e2df')
    wall.addColorStop(1, who ? '#f3f4f6' : '#faf3f1')
    g.fillStyle = wall
    g.fillRect(0, 0, PO.w, PO.h)
    g.drawImage(images.get(`look-${look}`)!, -fx * k, 62 - fy * k, MW * k, MH * k)
    // the photo starts under the title
    const top = g.createLinearGradient(0, 56, 0, 92)
    top.addColorStop(0, who ? '#dfe1e6' : '#f0e2df')
    top.addColorStop(1, who ? 'rgba(223,225,230,0)' : 'rgba(240,226,223,0)')
    g.fillStyle = who ? '#dfe1e6' : '#f0e2df'
    g.fillRect(0, 0, PO.w, 56)
    g.fillStyle = top
    g.fillRect(0, 56, PO.w, 36)
    g.fillStyle = '#0b0b0c'
    g.font = `400 36px ${serif}`
    g.fillText(title, 16, 44)
    labels.forEach((text, i) => {
      const x = (at[i][0] - fx) * k, y = 62 + (at[i][1] - fy) * k, [lx, ly] = label[i]
      g.font = `600 13.5px ${font}`
      const w = g.measureText(text).width + 20, bx = Math.min(lx, PO.w - w - 10), side = bx > x ? bx : bx + w < x ? bx + w : x
      g.strokeStyle = '#fff'
      g.lineWidth = 1.6
      g.beginPath()
      g.moveTo(x, y)
      g.lineTo(side, ly)
      g.stroke()
      g.beginPath()
      g.arc(x, y, 4.5, 0, 7)
      g.fillStyle = '#fff'
      g.fill()
      box(g, bx, ly - 14, w, 28, 14, '#fff')
      g.fillStyle = '#0b0b0c'
      g.textBaseline = 'middle'
      g.fillText(text, bx + 10, ly + 0.5)
      g.textBaseline = 'alphabetic'
    })
    return c
  }

  /* the card at the top of the screen says what is being worn */
  const cardCanvas = document.createElement('canvas')
  cardCanvas.width = 322 * 3
  cardCanvas.height = 96 * 3
  const cardMap = photo(cardCanvas, true)
  const cardMat = keep(new MeshBasicMaterial({ map: cardMap, transparent: true, premultipliedAlpha: true, depthWrite: false }))
  const card = new Mesh(pane(322, 96, 24), cardMat)
  card.position.set(0, 238, 16)
  card.renderOrder = 8
  phone.add(card)
  let cardFor = -2
  const paintCard = (i: number) => {
    cardFor = i
    const g = cardCanvas.getContext('2d')!
    g.setTransform(3, 0, 0, 3, 0, 0)
    g.clearRect(0, 0, 322, 96)
    g.fillStyle = 'rgba(255,255,255,.96)'
    g.beginPath()
    g.roundRect(0, 0, 322, 96, 24)
    g.fill()
    if (i >= 0) {
      g.fillStyle = '#0b0b0c'
      g.textBaseline = 'alphabetic'
      g.textAlign = 'left'
      g.font = `600 23px ${font}`
      g.fillText(names[i], 20, 36)
      g.font = `500 14.5px ${font}`
      g.fillStyle = '#4c4c50'
      let line = '', y = 59
      for (const word of notes[i].split(' ')) {
        if (g.measureText(`${line} ${word}`).width > 240) { g.fillText(line, 20, y); y += 19; line = word } else line = line ? `${line} ${word}` : word
      }
      g.fillText(line, 20, y)
      g.beginPath()
      g.arc(288, 34, 14, 0, 7)
      g.fillStyle = '#0b0b0c'
      g.fill()
      g.strokeStyle = '#fff'
      g.lineWidth = 2.2
      g.lineCap = g.lineJoin = 'round'
      g.beginPath()
      g.moveTo(282, 34.5)
      g.lineTo(286.5, 39)
      g.lineTo(294.5, 29.5)
      g.stroke()
    }
    cardMap.needsUpdate = true
  }
  world.add(phone)

  /* ---- the woman and the man, stepping out of it ---- */
  const people = PEOPLE.map((at, who) => {
    const first = looks[3][who], mat = relief(first.full, first.h, (0.13 * MW) / FW, MH / FW), order = who === 0 ? 26 : 20 // she stands in front
    const model = over(new Mesh(keep(new PlaneGeometry(1, 1, low ? 64 : 110, low ? 170 : 270)), mat))
    model.renderOrder = order
    const contact = new Mesh(flat, soft(ROUND_SHADOW))
    contact.renderOrder = 15
    world.add(model, contact)
    return { ...at, mat, model, contact, worn: first, k: 1, cx: 0, cz: 0, my: 0 }
  })

  /* ---- the products ---- */
  const none = keep(new DataTexture(new Uint8Array(4), 1, 1, RGBAFormat))
  none.needsUpdate = true
  const sets = FLOWS.map((f) => ({
    from: null as Pose | null,
    pose: { a: 0, r: 0, y: 0, s: 1 } as Pose,
    lift: 0,
    parts: f.parts.map((d) => {
      const img = d.poster ? posterOf(d.who) : images.get(d.src)!, aspect = img instanceof HTMLImageElement ? img.naturalHeight / img.naturalWidth : img.height / img.width, map = photo(img, d.poster)
      const part = new Group(), meshes: Mesh[] = [], fade: Material[] = []
      let mat: ShaderMaterial | null = null, sh: ShaderMaterial
      if (d.poster) {
        const pic = keep(new MeshBasicMaterial({ map, transparent: true, premultipliedAlpha: true, side: DoubleSide }))
        fade.push(pic)
        const m = new Mesh(flat, pic)
        m.scale.y = aspect
        meshes.push(m)
        sh = soft(SHADOW, keep(reliefMap(img)))
      } else {
        const h = keep(reliefMap(img))
        mat = relief(map, h, d.amp, aspect)
        mat.uniforms.tB.value = mat.uniforms.tX.value = none
        const m = new Mesh(keep(new PlaneGeometry(1, 1, 40, Math.min(120, Math.round(40 * aspect)))), mat)
        m.scale.y = aspect
        meshes.push(m)
        sh = soft(SHADOW, h)
      }
      over(meshes[0])
      part.add(...meshes)
      const cast = new Mesh(flat, sh), castAt = new Group()
      sh.depthTest = false
      cast.scale.set(1 + 2 * PAD, (1 + 2 * PAD) * aspect, 1)
      castAt.add(cast)
      world.add(part, castAt)
      // w: 0 floating … 1 on the model; o: opacity; w0, o0: their values when the last change began
      return { d, aspect, part, meshes, fade, mat, cast, castAt, sh, w: 0, o: 1, w0: 0, o0: 1 }
    }),
  }))

  /* ---------- state ---------- */
  let W = 1, H = 1, D = 1, raf = 0, running = false, gone = false, last = 0, tall = false
  let on = -1, over1 = -1, t = 99, clock = 0, calm = still ? 0 : 1, floating = !still
  let zoom = 1, zoom0 = 1
  const look = { x: 0, y: 0, tx: 0, ty: 0 }
  const v = new Vector3()
  const RZ = 300

  /** the phone's height, and where its top is */
  const frameSize = () => {
    const top = tall ? 134 : 84
    return { top, h: Math.max(260, Math.min(H - top - (tall ? 206 : 158), 900)) }
  }
  /** where set i floats: the chosen one front right, the next front left, the others higher up behind */
  const placeOf = (i: number): Pose => {
    const n = on < 0 ? (i + 1) % N : (i - on + N) % N, front = n < 2
    const a = [0.61, 2.53, 3.75, 5.67][n], pw = (frameSize().h * 390) / 800, side = (W - pw) / 2
    const x = pw / 2 + side * (tall ? (front ? 0.05 : 0.2) : front ? (i === 3 && n === 0 ? 0.41 : 0.33) : 0.76), z = Math.sin(a) * RZ, k = (D - z) / D
    const high = (n === 0 ? 0.43 : front ? 0.35 : 0.26) * (tall ? 0.52 : 1), wide = tall ? (n === 0 ? 0.31 : 0.25) : n === 0 ? 0.185 : front ? 0.15 : 0.13
    const scale = Math.min((high * H) / BH, (wide * W) / BW) * (i === 3 && n === 0 && !tall ? 1.26 : 1)
    // its name must stay above the bar at the bottom
    const y = Math.min((tall ? (front ? 0.6 : 0.33) : front ? 0.655 : on === 3 && n === 3 ? 0.27 : 0.385) * H, H - (tall ? 250 : 172) - (BH * scale) / 2)
    return { a, r: (x * k) / Math.abs(Math.cos(a)), y: (0.5 * H - y) * k, s: scale * k }
  }

  function draw(dt: number) {
    const f = on >= 0 ? FLOWS[on] : null, lands = !!f?.lands
    const land = lands ? 1.95 : 1.65 // seconds until the product is on the model
    const wipe = f ? (lands ? ease(t, 0.4, 1.7) : ease(t, 0.75, 2.15)) : 1
    const refill = 2.35

    /* phone and model turn together, on their own and towards the pointer */
    const swing = mix(0.4, 0.1 + 0.36 * Math.sin(clock * 0.32 + 0.95), calm)
    const turn0 = swing * (tall ? 0.8 : 1) + look.x * 0.12, yaw = turn0 * 0.5, pitch = Math.sin(clock * 0.37) * 0.025 * calm + look.y * 0.04
    const cos = Math.cos(yaw), sin = Math.sin(yaw), pc = Math.cos(turn0), ps = Math.sin(turn0)
    const { top, h: ph } = frameSize(), S = ph / 800, yc = H / 2 - top - ph / 2 + Math.sin(clock * 0.8) * 5 * calm
    phone.position.set(0, yc, 0)
    phone.scale.setScalar(S)
    phone.rotation.set(pitch, turn0, 0)
    under.position.set(0, H / 2 - top - ph - ph * 0.035, -60)
    under.scale.set(ph * 0.86, ph * 0.06, 1)
    under.material.uniforms.uO.value = 0.6
    roomMat.uniforms.uT.value = clock
    roomMat.uniforms.uA.value = W / H
    if (cardFor !== on && (t > 0.35 || cardFor === -2)) paintCard(on)
    cardMat.opacity = on < 0 ? 0 : Math.min(1, t < 0.35 ? 1 - t / 0.35 : (t - 0.35) / 0.4)
    card.position.z = 16 + 10 * Math.sin(clock * 0.9) * calm

    zoom = mix(zoom0, 1, ease(t, 0.2, 1.8))
    const mz = 62 * S, edge = yc - (392 + 60 * (1 - clamp01((zoom - 1) * 5))) * S // unzoomed, the feet step over the frame
    people.forEach((p, who) => {
      p.k = ((584 * S) / MH) * zoom * p.s
      const off = p.x * ((584 * S) / MH) * mix(1, zoom, 0.9), mzz = mz + (who === 0 ? 16 * S : 0)
      p.cx = off * pc + mzz * ps
      p.cz = -off * ps + mzz * pc
      // feet on one line; zooming keeps the heads where they are
      const tops = yc + (184 - (1 - p.s) * 584) * S
      p.my = tops - (p.k * MH) / 2
      const foot = p.my - (p.k * MH) / 2
      p.model.position.set(p.cx, p.my, p.cz)
      p.model.scale.set(p.k * FW, p.k * MH, p.k * FW)
      p.model.rotation.set(0, yaw, 0)
      p.mat.uniforms.uFloor.value = edge // what does not fit in the screen ends at its lower edge
      if (f) {
        const l = looks[on][who], u = p.mat.uniforms
        u.tA.value = p.worn.full
        u.hA.value = p.worn.h
        u.tB.value = l.map
        u.tX.value = l.full
        u.hB.value = l.h
        u.uWipe.value = 1.06 - wipe * 1.12
        u.uExtra.value = ease(t, land + 0.02, land + 0.3)
      }
      p.contact.position.set(p.cx, foot + 6 * S, p.cz * 0.5)
      p.contact.scale.set(p.k * 330, p.k * 60, 1)
      p.contact.rotation.y = yaw
      p.contact.material.uniforms.uO.value = 0.5 * (1 - clamp01((zoom - 1) * 8))
    })

    /** a point of a person's photo, dz units in front of it */
    const onModel = (who: number, x: number, y: number, dz: number) => {
      const p = people[who], ux = (x - MW / 2) * p.k, uz = dz * p.k
      return { x: p.cx + ux * cos + uz * sin, y: p.my + (MH / 2 - y) * p.k, z: p.cz - ux * sin + uz * cos }
    }

    /* the cards breathe in front of the glass */
    const depth = (z: number) => (z > 0 ? 100 : -1000) + Math.round(z)
    lifted.forEach((c, i) => {
      c.at.visible = c.light.visible = !tall // a small screen has room for the products only
      if (tall) return
      c.at.position.set(c.x, c.y + Math.sin(clock * 0.9 + i * 1.7) * 7 * calm, c.z + Math.sin(clock * 0.6 + i * 2.3) * 14 * calm)
      c.at.rotation.set(Math.sin(clock * 0.5 + i) * 0.05 * calm, Math.sin(clock * 0.45 + i * 1.4) * 0.12 * calm, 0)
    })
    const spots: StudioCard[] = []
    sets.forEach((c, ci) => {
      const active = ci === on, to = placeOf(ci), a = c.from ?? to, p = c.pose, go = ease(t, active ? 0.2 : 0, active ? 2 : 1.7)
      // round the ring by the shorter way
      let turn = to.a - a.a
      turn -= Math.round(turn / (Math.PI * 2)) * Math.PI * 2
      p.a = a.a + turn * go
      p.r = mix(a.r, to.r, go)
      p.y = mix(a.y, to.y, go)
      p.s = mix(a.s, to.s, go)
      c.lift += ((over1 === ci && !active ? 1 : 0) - c.lift) * (still ? 1 : Math.min(1, dt * 8))
      const ang = p.a + Math.sin(clock * 0.45 + ci * 1.7) * 0.07 * calm, s = p.s * (1 + c.lift * 0.09)
      const x = Math.cos(ang) * p.r, z = Math.sin(ang) * RZ + c.lift * 30, y = p.y + Math.sin(clock * 0.95 + ci * 1.9) * 13 * calm * (tall ? 0.5 : 1)
      const cyaw = clamp01(Math.abs(x) / 200) * (x > 0 ? -0.36 : 0.36) * (1 - c.lift * 0.6) + Math.sin(clock * 0.7 + ci * 2.1) * 0.2 * calm + look.x * 0.12
      const tilt = Math.sin(clock * 0.55 + ci * 1.2) * 0.08 * calm, gc = Math.cos(cyaw), gs = Math.sin(cyaw), order = depth(z)
      let seen = 1
      c.parts.forEach((q, i) => {
        const { d } = q, lag = i * 0.1
        let full = 1
        if (active) {
          const back = refill + i * 0.12
          if (t >= back) { // it floats again, beside the phone
            q.w = 0
            q.o = ease(t, back, back + 0.6)
            full = mix(0.7, 1, q.o)
          } else {
            q.w = ease(t, 0.15 + lag, land + lag * 0.3)
            // it dissolves into the new outfit just before it arrives; sunglasses land whole
            q.o = mix(q.o0, 1, ease(t, 0, 0.4)) * (1 - (lands ? ease(t, land + 0.08, land + 0.34) : ease(t, land - 0.95 + lag, land - 0.4 + lag)))
          }
        } else {
          // a product that was on its way goes back; one already worn appears in its place
          q.w = q.o0 < 0.2 || q.w0 > 0.97 ? 0 : q.w0 * (1 - ease(t, 0, 1))
          q.o = q.w0 > 0.97 ? ease(t, 0, 0.6) : mix(q.o0, 1, ease(t, 0, 0.6))
        }
        const w = q.w, air = Math.sin(Math.PI * w)
        const lx = (d.at[0] - BW / 2) * s, ly = (BH / 2 - d.at[1]) * s + Math.sin(clock * 1.2 + i * 2 + ci) * 5 * calm, lz = (i - (c.parts.length - 1) / 2) * 30 * s
        const m = onModel(d.who, d.worn[0], d.worn[1], d.src.startsWith('ghost') ? 5 : 60)
        const px = mix(x + lx * gc + lz * gs, m.x, w), py = mix(y + ly, m.y, w) + air * 34, pz = mix(z - lx * gs + lz * gc, m.z, w) + air * 190
        const size = mix(d.at[2] * s * full, d.worn[2] * people[d.who].k * (FLOWS[ci].lands ? 1 : 0.42), w), dirn = x > 0 ? -1 : 1
        q.part.visible = q.o > 0.01
        q.part.position.set(px, py, pz)
        q.part.scale.setScalar(size)
        // it swings round as it flies, never far enough to be seen from the side
        q.part.rotation.set(tilt * (1 - w) - air * 0.22, mix(cyaw, yaw, w) + air * 0.4 * dirn, (-d.at[3] * Math.PI * (1 - w)) / 180 - air * 0.12 * dirn)
        const base = w > 0.02 ? 2000 : order + 1
        q.meshes.forEach((mesh, j) => { mesh.renderOrder = base + i + 0.2 + j * 0.1 })
        if (q.mat) {
          q.mat.uniforms.uO.value = q.o
          q.mat.uniforms.uT.value = clock
          q.mat.uniforms.uFlut.value = d.cloth ? air * 0.7 : 0
        }
        q.fade.forEach((x1) => { x1.opacity = q.o })
        q.castAt.position.set(px + size * 0.04, py - size * 0.16, pz - 40)
        q.castAt.scale.setScalar(size * 1.04)
        q.castAt.rotation.copy(q.part.rotation)
        q.cast.renderOrder = base + i + 0.1
        q.sh.uniforms.uO.value = (0.2) * q.o * (1 - w)
        seen = Math.min(seen, q.o, 1 - clamp01(w * 4))
      })

      // its outline on screen, for the button and its name
      v.set(x, y, z).project(camera)
      const px = (D / (D - z)) * s
      const sx = ((v.x + 1) / 2) * W
      spots.push({ x: tall ? Math.max(62, Math.min(W - 62, sx)) : sx, y: ((1 - v.y) / 2) * H, w: BW * px, h: BH * px * (ci === 2 ? 0.42 : 1), o: seen * (1 - Math.sin(Math.PI * go)) })
    })

    onCards(spots)
    renderer.render(world, camera)
  }

  const frame = (now: number) => {
    raf = 0
    if (!running || gone) return
    const dt = Math.min(0.05, Math.max(0, (now - last) / 1000))
    last = now
    t += dt
    calm += ((floating ? 1 : 0) - calm) * Math.min(1, dt * 2.5)
    clock += dt
    look.x += (look.tx - look.x) * Math.min(1, dt * 4)
    look.y += (look.ty - look.y) * Math.min(1, dt * 4)
    draw(dt)
    raf = requestAnimationFrame(frame)
  }
  const onMove = (e: PointerEvent) => {
    if (still || e.pointerType === 'touch') return
    const b = canvas.getBoundingClientRect(), to = (x: number) => Math.max(-1, Math.min(1, x * 2 - 1))
    look.tx = to((e.clientX - b.left) / b.width)
    look.ty = to((e.clientY - b.top) / b.height)
  }
  window.addEventListener('pointermove', onMove, { passive: true })
  const lost = (e: Event) => { e.preventDefault(); if (!gone) onLost() }
  canvas.addEventListener('webglcontextlost', lost)

  const api: StudioScene = {
    show(i) {
      // leave from wherever everything is now, so a quick second choice never jumps
      sets.forEach((c) => {
        c.from = { ...c.pose }
        c.parts.forEach((q) => { q.w0 = q.w; q.o0 = q.o })
      })
      if (on >= 0) people.forEach((p, who) => { p.worn = looks[on][who] })
      zoom0 = zoom
      on = i
      t = still ? 99 : 0
      if (still) draw(0)
    },
    hover(i) {
      over1 = i
      if (still) draw(0)
    },
    setFloating(x) { floating = x && !still },
    setRunning(x) {
      running = x && !still
      if (running && !raf) {
        last = performance.now()
        raf = requestAnimationFrame(frame)
      }
    },
    resize() {
      const b = canvas.parentElement!.getBoundingClientRect()
      W = Math.max(1, b.width)
      H = Math.max(1, b.height)
      tall = W < 900
      renderer.setSize(W, H, false)
      D = H / 2 / Math.tan((FOV * Math.PI) / 360)
      camera.aspect = W / H
      camera.position.z = D
      camera.updateProjectionMatrix()
      camera.updateMatrixWorld()
      sets.forEach((c) => { c.from = null }) // places are in pixels: start again from the new ones
      draw(0)
    },
    dispose() {
      gone = true
      cancelAnimationFrame(raf)
      window.removeEventListener('pointermove', onMove)
      canvas.removeEventListener('webglcontextlost', lost)
      trash.forEach((x) => x.dispose())
      renderer.dispose()
    },
  }
  api.resize()
  return api
}
