/**
 * Home "3D digital twin": the shopper's HD try-on photo on a 3D relief of her body.
 *
 * Each row of the cutout is split into its solid parts (torso, arms, legs); each part is given a
 * rounded depth profile, then smoothed, so the photo sits on a soft 3D body. The photo is the
 * texture, so the twin stays as sharp as the photo itself. One photo only shows the front, so the
 * twin turns within the angles where it still looks right (about ±30°), not a full 360°.
 *
 * The page drives four numbers: form (a scan line reveals the body top to bottom), measure (chest,
 * waist and hip rings), look (0…n-1, the outfit; changes sweep down the body) and turn (a slow
 * turn left and right). The visitor can drag to turn it.
 */
import {
  BufferAttribute, Group, LineBasicMaterial, LineLoop, BufferGeometry, Mesh, PerspectiveCamera, PlaneGeometry,
  Scene, ShaderMaterial, Texture, TextureLoader, Vector3, WebGLRenderer, LinearMipmapLinearFilter, LinearFilter,
  NoColorSpace,
} from 'three'

export type Quality = 'high' | 'low'

export interface Twin {
  set(v: Partial<{ form: number; measure: number; look: number; turn: number }>): void
  resize(): void
  setRunning(on: boolean): void
  dispose(): void
}

interface Options {
  canvas: HTMLCanvasElement
  frame: HTMLElement
  /** HD cutouts of the same shopper, same pose and frame, one per outfit (max 3) */
  looks: string[]
  quality: Quality
  /** screen positions (CSS px, relative to the canvas) of the chest, waist and hip ring labels */
  onLabels?: (pts: { x: number; y: number; front: boolean }[]) => void
  onLost?: () => void
}

/** relief grid (vertices across × down) */
const GRID: Record<Quality, [number, number]> = { high: [200, 298], low: [120, 179] }
export const RING_AT = [0.255, 0.365, 0.47] // chest, waist, hip: fraction of the figure's height from the top
const MAX_TURN = 0.52 // radians either side of front

/* ---------------- depth from a cutout ---------------- */

const solid = (d: Uint8ClampedArray, i: number) => d[i * 4 + 3] > 110

function runs(img: ImageData, y: number) {
  const out: [number, number][] = []
  const { width: w, data } = img
  let s = -1
  for (let x = 0; x < w; x++) {
    const on = solid(data, y * w + x)
    if (on && s < 0) s = x
    if (!on && s >= 0) { if (x - s > 1) out.push([s, x - 1]); s = -1 }
  }
  if (s >= 0) out.push([s, w - 1])
  return out
}

function bounds(img: ImageData) {
  let top = img.height, bot = 0
  for (let y = 0; y < img.height; y++) if (runs(img, y).length) { top = Math.min(top, y); bot = Math.max(bot, y) }
  return { top, bot }
}

/** wide rows between shoulders and hands are arm + torso + arm: give each its own curve */
export function parts(img: ImageData, y: number, top: number, bot: number): [number, number][] {
  const W = img.width, t = (y - top) / Math.max(1, bot - top)
  const out: [number, number][] = []
  for (const [x0, x1] of runs(img, y)) {
    const w = x1 - x0 + 1
    if (t > 0.17 && t < 0.56 && w > W * 0.3) {
      const arm = Math.round(w * 0.15)
      out.push([x0, x0 + arm - 1], [x0 + arm, x1 - arm], [x1 - arm + 1, x1])
    } else out.push([x0, x1])
  }
  return out
}

/** depth in units of image height; front surface only */
export function depthMap(img: ImageData) {
  const { width: W, height: H } = img
  const z = new Float32Array(W * H)
  const { top, bot } = bounds(img)
  for (let y = 0; y < H; y++) {
    for (const [x0, x1] of parts(img, y, top, bot)) {
      const a = (x1 - x0 + 1) / 2, cx = (x0 + x1 + 1) / 2
      const b = Math.min(a * (a > W * 0.06 ? 0.6 : 0.85), H * 0.045)
      for (let x = x0; x <= x1; x++) {
        const u = (x + 0.5 - cx) / a
        z[y * W + x] = (b * Math.sqrt(Math.max(0, 1 - u * u))) / H
      }
    }
  }
  // smooth seams between parts and rows (two box passes each way)
  const tmp = new Float32Array(W * H)
  const R = 2
  for (let pass = 0; pass < 2; pass++) {
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      let s = 0, n = 0
      for (let k = -R; k <= R; k++) { const xx = x + k; if (xx >= 0 && xx < W) { s += z[y * W + xx]; n++ } }
      tmp[y * W + x] = s / n
    }
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      let s = 0, n = 0
      for (let k = -R; k <= R; k++) { const yy = y + k; if (yy >= 0 && yy < H) { s += tmp[yy * W + x]; n++ } }
      z[y * W + x] = s / n
    }
  }
  return { z, top, bot }
}

export async function loadImage(src: string) {
  const img = new Image()
  img.decoding = 'async'
  img.src = src
  await img.decode()
  return img
}

export function sampleImage(img: HTMLImageElement, w: number, h: number) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  const g = c.getContext('2d', { willReadFrequently: true })!
  g.imageSmoothingQuality = 'high'
  g.drawImage(img, 0, 0, w, h)
  return g.getImageData(0, 0, w, h)
}

/* ---------------- shaders ---------------- */

export const bodyVert = /* glsl */ `
uniform float uMix;
uniform float uFrom;
attribute float z0; attribute float z1; attribute float z2;
varying vec2 vUv;
varying vec3 vView;
uniform float uForm;

float Z(float i) { return i < .5 ? z0 : i < 1.5 ? z1 : z2; }
float sweep(float y) { float m = clamp((uMix * 1.4 - y * .4) / .6, 0., 1.); return m * m * (3. - 2. * m); }

void main() {
  vUv = uv;
  float yN = 1. - uv.y;
  float m = sweep(yN);
  float z = mix(Z(uFrom), Z(uFrom + 1.), m);
  // the scan inflates the body as it passes
  z *= smoothstep(0., .08, uForm * 1.12 - .04 - yN) * .85 + .15;
  vec4 mv = modelViewMatrix * vec4(position.xy, z, 1.);
  vView = mv.xyz;
  gl_Position = projectionMatrix * mv;
}
`

export const bodyFrag = /* glsl */ `
uniform sampler2D t0; uniform sampler2D t1; uniform sampler2D t2;
uniform float uMix;
uniform float uFrom;
uniform float uForm;
uniform float uTime;
varying vec2 vUv;
varying vec3 vView;

vec4 T(float i) { return i < .5 ? texture2D(t0, vUv) : i < 1.5 ? texture2D(t1, vUv) : texture2D(t2, vUv); }
float sweep(float y) { float m = clamp((uMix * 1.4 - y * .4) / .6, 0., 1.); return m * m * (3. - 2. * m); }

void main() {
  float yN = 1. - vUv.y;
  float m = sweep(yN);
  vec4 a = T(uFrom), b = T(uFrom + 1.);
  vec4 c = mix(a, b, m);
  float alpha = smoothstep(.3, .7, c.a);
  if (alpha < .01) discard;
  vec3 col = c.rgb / max(c.a, .001);

  // soft studio light from the surface normal, kept gentle so the photo stays true
  vec3 n = normalize(cross(dFdx(vView), dFdy(vView)));
  float key = max(dot(n, normalize(vec3(.5, .3, .8))), 0.);
  float rim = pow(1. - max(n.z, 0.), 3.);
  col *= .86 + .22 * key;
  col += rim * .05;

  // outfit change: a thin light seam rides down the body
  float seamY = (uMix * 1.4 - .3) / .4;
  float seam = exp(-pow((yN - seamY) / .006, 2.)) * step(.001, uMix) * step(uMix, .999);
  col = mix(col, vec3(1.), seam * .7);

  // scan: above the line the photo, below it a faint mesh of the body
  float line = uForm * 1.12 - .04;
  float built = smoothstep(0., .015, line - yN);
  // body below the line: a fine dot lattice and a glowing outline, not yet the photo
  vec2 g = fract(vUv * vec2(90., 134.)) - .5;
  float dots = smoothstep(.22, .1, length(g));
  float edge = clamp(fwidth(c.a) * 3., 0., 1.);
  float band = exp(-pow((yN - line) / .01, 2.)) * step(uForm, .999);
  col = mix(vec3(1.), col, built) + band * .8;
  float a2 = mix(alpha * (dots * .28 + .03) + edge * .7, alpha, built);
  gl_FragColor = vec4(col, clamp(a2 + band * alpha, 0., 1.));
}
`

/* ---------------- engine ---------------- */

export async function createTwin({ canvas, frame, looks, quality, onLabels, onLost }: Options): Promise<Twin> {
  const srcs = looks.slice(0, 3)
  while (srcs.length < 3) srcs.push(srcs[srcs.length - 1])
  const imgs = await Promise.all(srcs.map(loadImage))
  const IW = imgs[0].naturalWidth || 848, IH = imgs[0].naturalHeight || 1264
  const [GW, GH] = GRID[quality]
  const maps = imgs.map((im) => depthMap(sampleImage(im, GW, GH)))

  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' })
  renderer.setClearColor(0x000000, 0)
  const dpr = Math.min(window.devicePixelRatio || 1, 2)
  renderer.setPixelRatio(dpr)

  const loader = new TextureLoader()
  const tex: Texture[] = await Promise.all(srcs.map((s) => loader.loadAsync(s)))
  tex.forEach((t) => {
    t.colorSpace = NoColorSpace // show the photo's pixels as they are
    t.minFilter = LinearMipmapLinearFilter
    t.magFilter = LinearFilter
    t.anisotropy = renderer.capabilities.getMaxAnisotropy()
    t.premultiplyAlpha = true
    t.needsUpdate = true
  })

  // relief mesh, 1 unit tall, aspect of the photo, centred
  const aspect = IW / IH
  const geo = new PlaneGeometry(aspect, 1, GW - 1, GH - 1)
  maps.forEach((mp, k) => {
    // PlaneGeometry vertices run row by row from the top-left, like the depth map
    geo.setAttribute('z' + k, new BufferAttribute(mp.z, 1))
  })

  const u = {
    uForm: { value: 0 }, uMix: { value: 0 }, uFrom: { value: 0 }, uTime: { value: 0 },
    t0: { value: tex[0] }, t1: { value: tex[1] }, t2: { value: tex[2] },
  }
  const mat = new ShaderMaterial({ uniforms: u, vertexShader: bodyVert, fragmentShader: bodyFrag, transparent: true, depthWrite: true, depthTest: true })
  mat.extensions = { ...mat.extensions, derivatives: true } as typeof mat.extensions
  const mesh = new Mesh(geo, mat)
  mesh.frustumCulled = false

  // chest / waist / hip rings, sized from the first look's body
  const m0 = maps[0], d0 = sampleImage(imgs[0], GW, GH)
  const ringMat = new LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false })
  const rings = RING_AT.map((t) => {
    const y = Math.round(m0.top + (m0.bot - m0.top) * t)
    const rs = runs(d0, y)
    const mid = GW / 2
    const [x0, x1] = rs.reduce((best, q) => (Math.abs((q[0] + q[1]) / 2 - mid) < Math.abs((best[0] + best[1]) / 2 - mid) ? q : best), rs[0] || [mid - 20, mid + 20])
    const cx = (x0 + x1 + 1) / 2
    let zmax = 0
    for (let x = x0; x <= x1; x++) zmax = Math.max(zmax, m0.z[y * GW + x])
    const a = (((x1 - x0 + 1) / 2) * 1.1) / GH, b = Math.max(zmax * 1.25, a * 0.45)
    const X = (cx / GW - 0.5) * aspect, Y = 0.5 - (y + 0.5) / GH
    const pts = new Float32Array(97 * 3)
    for (let k = 0; k < 97; k++) {
      const th = (k / 96) * Math.PI * 2
      pts.set([X + a * Math.cos(th), Y, zmax * 0.35 + b * Math.sin(th)], k * 3)
    }
    const g = new BufferGeometry()
    g.setAttribute('position', new BufferAttribute(pts, 3))
    const line = new LineLoop(g, ringMat)
    line.frustumCulled = false
    return { line, anchor: new Vector3(X + a, Y, zmax * 0.35) }
  })

  const group = new Group()
  group.add(mesh, ...rings.map((q) => q.line))
  const scene = new Scene()
  scene.add(group)
  const camera = new PerspectiveCamera(24, 1, 1, 10000)

  const st = { form: 0, measure: 0, look: 0, turn: 0 }
  let running = false, raf = 0, last = performance.now(), idle = 0
  let drag = 0, vel = 0, down = false, px = 0
  const t0 = performance.now()

  function resize() {
    const box = canvas.getBoundingClientRect(), f = frame.getBoundingClientRect()
    if (!box.width || !box.height) return
    renderer.setSize(box.width, box.height, false)
    camera.aspect = box.width / box.height
    const d = box.height / 2 / Math.tan((camera.fov * Math.PI) / 360)
    camera.position.set(0, 0, d)
    camera.far = d * 6
    camera.updateProjectionMatrix()
    group.scale.setScalar(f.height)
    group.position.set(f.left + f.width / 2 - box.left - box.width / 2, box.top + box.height / 2 - (f.top + f.height / 2), 0)
  }

  const v = new Vector3()
  const clampT = (x: number) => Math.max(-MAX_TURN, Math.min(MAX_TURN, x))
  function frame_(now: number) {
    raf = 0
    if (!running) return
    const dt = Math.min(0.05, (now - last) / 1000)
    last = now
    if (!down) {
      drag += vel * dt
      vel *= Math.pow(0.03, dt)
      drag *= Math.pow(0.35, dt) // drifts back to the front view
    }
    drag = clampT(drag)
    idle += dt
    const rot = clampT(Math.sin(idle * 0.5) * 0.16 * (1 - st.turn) + Math.sin(st.turn * Math.PI * 2) * MAX_TURN * 0.9 + drag)
    group.rotation.y = rot
    u.uTime.value = (now - t0) / 1000
    u.uForm.value = st.form
    const lk = Math.min(2, Math.max(0, st.look))
    const from = Math.min(1, Math.floor(lk))
    u.uFrom.value = from
    u.uMix.value = lk - from
    ringMat.opacity = st.measure * 0.9
    rings.forEach((q, i) => {
      q.line.visible = st.measure > 0.01
      q.line.scale.setScalar(1)
      q.line.scale.x = 0.9 + 0.1 * Math.min(1, Math.max(0, st.measure * 3 - i))
    })
    renderer.render(scene, camera)
    if (onLabels) {
      group.updateMatrixWorld()
      const w = canvas.clientWidth, h = canvas.clientHeight
      onLabels(rings.map((q) => {
        v.copy(q.anchor).applyMatrix4(group.matrixWorld)
        v.project(camera)
        return { x: (v.x * 0.5 + 0.5) * w, y: (-v.y * 0.5 + 0.5) * h, front: true }
      }))
    }
    raf = requestAnimationFrame(frame_)
  }

  const onDown = (e: PointerEvent) => { down = true; px = e.clientX; vel = 0; canvas.setPointerCapture(e.pointerId) }
  const onMove = (e: PointerEvent) => {
    if (!down) return
    const dx = (e.clientX - px) / Math.max(240, canvas.clientWidth * 0.45)
    px = e.clientX
    drag += dx
    vel = dx / 0.016
  }
  const onUp = () => { down = false }
  canvas.addEventListener('pointerdown', onDown)
  canvas.addEventListener('pointermove', onMove)
  canvas.addEventListener('pointerup', onUp)
  canvas.addEventListener('pointercancel', onUp)
  const lost = (e: Event) => { e.preventDefault(); running = false; onLost?.() }
  canvas.addEventListener('webglcontextlost', lost)

  resize()

  return {
    set(next) { Object.assign(st, next) },
    resize,
    setRunning(on) {
      if (on === running) return
      running = on
      last = performance.now()
      if (on && !raf) raf = requestAnimationFrame(frame_)
    },
    dispose() {
      running = false
      cancelAnimationFrame(raf)
      canvas.removeEventListener('pointerdown', onDown)
      canvas.removeEventListener('pointermove', onMove)
      canvas.removeEventListener('pointerup', onUp)
      canvas.removeEventListener('pointercancel', onUp)
      canvas.removeEventListener('webglcontextlost', lost)
      geo.dispose(); mat.dispose(); ringMat.dispose()
      tex.forEach((t) => t.dispose())
      rings.forEach((q) => q.line.geometry.dispose())
      renderer.dispose()
    },
  }
}
