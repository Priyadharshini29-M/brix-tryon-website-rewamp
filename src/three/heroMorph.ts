/**
 * Home hero: one shopper dissolves into particles and is rebuilt wearing a different outfit.
 *
 * Both looks are real Brix try-on outputs of the same shopper, same pose, same frame. Each is sampled
 * into the same number of points; every point knows its place in look A, a place in a 3D vortex and
 * its place in look B. All motion runs on the GPU (vertex shader) from three numbers the page sets
 * from scroll progress: dissolve, rebuild and swirl. Scroll back and it runs backwards, exactly.
 *
 * Plain three.js core (no R3F): this loads on its own, after the page is idle, and only on Home.
 */
import {
  BufferAttribute, BufferGeometry, NormalBlending, PerspectiveCamera, Points, Scene, ShaderMaterial, WebGLRenderer,
} from 'three'

export type Quality = 'high' | 'low'

export interface HeroMorph {
  /** 0 → 1 over the whole pinned hero. */
  setProgress(p: number): void
  /** -1…1 on both axes; the particles spread away from it and flow back. `over`: the pointer is on the hero. */
  setPointer(x: number, y: number, over?: boolean): void
  resize(): void
  setRunning(on: boolean): void
  dispose(): void
}

interface Options {
  canvas: HTMLCanvasElement
  /** The element the photo sits in. The particle figure is laid exactly over it. */
  frame: HTMLElement
  srcA: string
  srcB: string
  quality: Quality
  onLost?: () => void
}

const TARGET: Record<Quality, number> = { high: 62000, low: 22000 }

/* ---------------- sampling ---------------- */

interface Sample { x: number; y: number; r: number; g: number; b: number; d: number }

async function pixels(src: string) {
  const img = new Image()
  img.decoding = 'async'
  img.src = src
  await img.decode()
  const c = document.createElement('canvas')
  c.width = img.naturalWidth
  c.height = img.naturalHeight
  const g = c.getContext('2d', { willReadFrequently: true })!
  g.drawImage(img, 0, 0)
  return g.getImageData(0, 0, c.width, c.height)
}

/** Seeded random, so the figure is identical on every visit (no flicker between loads). */
function rng(seed: number) {
  let s = seed >>> 0
  return () => {
    s = (s + 0x6d2b79f5) >>> 0
    let t = s
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function hash(x: number, y: number) {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453
  return s - Math.floor(s)
}
function noise(x: number, y: number) {
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf)
  const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1)
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v
}
const fbm = (x: number, y: number) => noise(x, y) * 0.6 + noise(x * 2.3, y * 2.3) * 0.3 + noise(x * 5.1, y * 5.1) * 0.1

/**
 * Jittered grid over the opaque pixels, keeping each pixel's colour, so the particle figure
 * matches the photo it replaces. `d` is when this point lets go (0…1):
 * a noisy front that rises from the hem (dissolve) or falls from the head (rebuild).
 */
function sample(img: ImageData, step: number, rand: () => number, fromBottom: boolean): Sample[] {
  const { width: w, height: h, data } = img
  const out: Sample[] = []
  for (let gy = 0; gy < h; gy += step) {
    for (let gx = 0; gx < w; gx += step) {
      const x = gx + rand() * step, y = gy + rand() * step
      const px = Math.min(w - 1, x | 0), py = Math.min(h - 1, y | 0)
      const i = (py * w + px) * 4
      if (data[i + 3] < 140) continue
      const v = y / h
      const sweep = fromBottom ? 1 - v : v
      const d = Math.min(1, Math.max(0, sweep * 0.62 + fbm(x / w * 7, v * 7) * 0.5 - 0.06))
      out.push({ x, y, r: data[i] / 255, g: data[i + 1] / 255, b: data[i + 2] / 255, d })
    }
  }
  return out
}

function opaque(img: ImageData) {
  let n = 0
  for (let i = 3; i < img.data.length; i += 4) if (img.data[i] >= 140) n++
  return n
}

/* ---------------- shaders ---------------- */

const vert = /* glsl */ `
uniform float uP1;      // dissolve 0..1
uniform float uP2;      // rebuild 0..1
uniform float uSwirl;   // vortex angle (radians)
uniform float uTime;
uniform float uFigH;    // figure height in px
uniform float uSize;    // assembled point size in device px
uniform float uGrow;    // how much bigger points get in the cloud
uniform float uD;       // camera distance in px
uniform vec2 uCenter;   // figure centre in px, origin at screen centre, y up
uniform vec2 uPointer;
uniform vec2 uMouse;    // pointer in px, same space as uCenter
uniform vec2 uTrail;    // the same, following later: the hole closes slowly behind the pointer
uniform float uForce;   // 0..1, how strongly it pushes
attribute vec3 aA;      // look A: x, y (figure units)
attribute vec3 aB;      // look B: x, y
attribute vec3 cA;      // look A colour
attribute vec3 cB;      // look B colour
attribute vec3 aC;      // place in the vortex (figure units)
attribute vec4 aR;      // rand, rand, dissolve delay, rebuild delay
varying vec3 vC;
varying float vA;
varying float vS;
varying float vG;

float ease(float t) { return t < .5 ? 4. * t * t * t : 1. - pow(-2. * t + 2., 3.) / 2.; }
vec3 rotY(vec3 p, float a) { float c = cos(a), s = sin(a); return vec3(c * p.x + s * p.z, p.y, -s * p.x + c * p.z); }

// push away from a point on screen: outwards, a little random, and towards the viewer
vec3 spread(vec3 w, vec2 m, float R) {
  vec2 d = w.xy * uD / max(uD - w.z, 1.) - m;
  float l = length(d), f = exp(-l * l / (R * R));
  float a = aR.x * 6.2832 + aR.y * 9.;
  vec2 dir = normalize(d / max(l, 1.) + .9 * vec2(cos(a), sin(a)) + .001);
  return vec3(dir * (.35 + 1.3 * aR.y * aR.y), .9 * (aR.x - .3)) * f * R;
}

void main() {
  float e1 = ease(clamp((uP1 - aR.z * .6) / .4, 0., 1.));
  float e2 = ease(clamp((uP2 - aR.w * .6) / .4, 0., 1.));
  float s = e1 * (1. - e2);

  vec3 cloud = rotY(aC, uSwirl + (aR.x - .5) * .5 * s);
  cloud += .03 * vec3(sin(uTime * .7 + aR.x * 40.), sin(uTime * .55 + aR.y * 40.), cos(uTime * .6 + aR.x * 25.));

  vec3 p = mix(vec3(aA.xy, 0.), cloud, e1);
  p.y += .07 * sin(e1 * 3.14159) * (aR.y - .15);
  p = mix(p, vec3(aB.xy, 0.), e2);
  p.x += .05 * sin(e2 * 3.14159) * (aR.x - .5);

  p = rotY(p, uPointer.x * .2 * s);
  p.y += uPointer.y * .025 * s;

  vec3 w = vec3(uCenter + p.xy * uFigH, p.z * uFigH);
  float R = uFigH * .2, push = uForce * (.25 + .75 * s);
  w += (spread(w, uMouse, R) + .7 * spread(w, uTrail, R * .8)) * push;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(w, 1.);
  float persp = min(uD / max(uD - w.z, 1.), 1.6);
  gl_PointSize = clamp(uSize * mix(1., .8 + aR.y * uGrow, s) * persp, 1., 72.);

  vC = mix(cA, cB, smoothstep(0., .55, e2));
  vS = s;
  vG = step(.95, aR.x) * s;
  vA = mix(1., .55 + .45 * aR.y, s) * mix(.25, 1., smoothstep(-.45, .2, p.z));
}
`

const frag = /* glsl */ `
varying vec3 vC;
varying float vA;
varying float vS;
varying float vG;
void main() {
  vec2 c = gl_PointCoord * 2. - 1.;
  float r2 = dot(c, c);
  if (r2 > 1.) discard;
  // shade each point like a small sphere lit from the upper left; flat while assembled
  float lam = clamp(dot(vec3(c.x, -c.y, sqrt(1. - r2)), vec3(-.45, .55, .7)), 0., 1.);
  float shade = mix(1., .28 + .95 * lam, clamp(vS * 1.3, 0., 1.));
  vec3 col = vC * shade + vG * .75;
  float edge = mix(smoothstep(1., .62, r2), smoothstep(1., .82, r2), clamp(vS * 2., 0., 1.));
  gl_FragColor = vec4(col, vA * edge);
}
`

/* ---------------- engine ---------------- */

export async function createHeroMorph({ canvas, frame, srcA, srcB, quality, onLost }: Options): Promise<HeroMorph> {
  const [imgA, imgB] = await Promise.all([pixels(srcA), pixels(srcB)])
  const W = imgA.width, H = imgA.height

  const rand = rng(7)
  const step = Math.max(0.85, Math.sqrt(Math.max(opaque(imgA), opaque(imgB)) / TARGET[quality]))
  const A = sample(imgA, step, rand, true)
  const B = sample(imgB, step, rand, false)
  const n = Math.max(A.length, B.length)
  // pad the shorter look with repeats (they overlap, invisibly); shuffle B so points cross the body
  while (A.length < n) A.push(A[(rand() * A.length) | 0])
  while (B.length < n) B.push(B[(rand() * B.length) | 0])
  for (let i = n - 1; i > 0; i--) { const j = (rand() * (i + 1)) | 0; [B[i], B[j]] = [B[j], B[i]] }

  const aA = new Float32Array(n * 3), aB = new Float32Array(n * 3), aC = new Float32Array(n * 3), aR = new Float32Array(n * 4)
  const cA = new Float32Array(n * 3), cB = new Float32Array(n * 3)
  for (let i = 0; i < n; i++) {
    const a = A[i], b = B[i]
    aA.set([(a.x - W / 2) / H, (H / 2 - a.y) / H, 0], i * 3)
    cA.set([a.r, a.g, a.b], i * 3)
    aB.set([(b.x - W / 2) / H, (H / 2 - b.y) / H, 0], i * 3)
    cB.set([b.r, b.g, b.b], i * 3)
    // the cloud: a twisting double ribbon around the body (keeps its height), plus some loose dust
    const hy = (H / 2 - a.y) / H
    if (rand() < 0.9) {
      const y = hy * 1.08 + (rand() - 0.5) * 0.08
      const th = (rand() < 0.5 ? 0 : Math.PI) + y * 7.5 + (rand() - 0.5) * 0.7
      const r = 0.2 + 0.1 * Math.pow(rand(), 0.7) + 0.05 * Math.sin(y * 9)
      aC.set([Math.cos(th) * r, y, Math.sin(th) * r], i * 3)
    } else {
      const th = rand() * Math.PI * 2
      const r = 0.28 + 0.4 * Math.pow(rand(), 1.6)
      aC.set([Math.cos(th) * r * 1.1 + 0.08, hy * 1.15 + (rand() - 0.5) * 0.4, Math.sin(th) * r * 0.8], i * 3)
    }
    aR.set([rand(), rand(), a.d, b.d], i * 4)
  }

  const geo = new BufferGeometry()
  geo.setAttribute('position', new BufferAttribute(new Float32Array(n * 3), 3))
  geo.setAttribute('aA', new BufferAttribute(aA, 3))
  geo.setAttribute('aB', new BufferAttribute(aB, 3))
  geo.setAttribute('aC', new BufferAttribute(aC, 3))
  geo.setAttribute('aR', new BufferAttribute(aR, 4))
  geo.setAttribute('cA', new BufferAttribute(cA, 3))
  geo.setAttribute('cB', new BufferAttribute(cB, 3))

  const u = {
    uP1: { value: 0 }, uP2: { value: 0 }, uSwirl: { value: 0 }, uTime: { value: 0 },
    uFigH: { value: 1 }, uSize: { value: 2 }, uGrow: { value: quality === 'high' ? 1.5 : 1.3 }, uD: { value: 1000 },
    uCenter: { value: [0, 0] as [number, number] }, uPointer: { value: [0, 0] as [number, number] },
    uMouse: { value: [0, 0] as [number, number] }, uTrail: { value: [0, 0] as [number, number] }, uForce: { value: 0 },
  }
  const mat = new ShaderMaterial({
    uniforms: u, vertexShader: vert, fragmentShader: frag,
    transparent: true, depthTest: false, depthWrite: false, blending: NormalBlending,
  })
  const points = new Points(geo, mat)
  points.frustumCulled = false
  const scene = new Scene()
  scene.add(points)

  const renderer = new WebGLRenderer({ canvas, antialias: false, alpha: true, powerPreference: 'high-performance' })
  renderer.setClearColor(0x000000, 0)
  const dpr = Math.min(window.devicePixelRatio || 1, quality === 'high' ? 1.5 : 1.25)
  renderer.setPixelRatio(dpr)
  const camera = new PerspectiveCamera(30, 1, 1, 10000)

  let dirty = true
  let running = false
  let raf = 0
  let progress = 0
  const ptr = { x: 0, y: 0, tx: 0, ty: 0 }
  const mouse = { x: 0, y: 0, lx: 0, ly: 0, force: 0, over: false }
  let boxW = 1, boxH = 1, last = 0
  const t0 = performance.now()

  const seg = (p: number, a: number, b: number) => Math.min(1, Math.max(0, (p - a) / (b - a)))
  const easeIO = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)

  function resize() {
    const box = canvas.getBoundingClientRect()
    const f = frame.getBoundingClientRect()
    if (!box.width || !box.height) return
    boxW = box.width
    boxH = box.height
    renderer.setSize(box.width, box.height, false)
    camera.aspect = box.width / box.height
    const d = box.height / 2 / Math.tan((camera.fov * Math.PI) / 360)
    camera.position.set(0, 0, d)
    camera.near = 1
    camera.far = d * 6
    camera.updateProjectionMatrix()
    u.uD.value = d
    u.uFigH.value = f.height
    u.uCenter.value = [f.left + f.width / 2 - box.left - box.width / 2, box.top + box.height / 2 - (f.top + f.height / 2)]
    // one source pixel step, scaled to screen, a bit larger so neighbours overlap into a solid photo
    u.uSize.value = Math.max(1.6, step * (f.height / H) * 2.3 * dpr)
    dirty = true
  }

  function apply() {
    u.uP1.value = seg(progress, 0.08, 0.46)
    u.uP2.value = seg(progress, 0.5, 0.88)
    u.uSwirl.value = easeIO(seg(progress, 0.06, 0.9)) * 2.4
  }

  function loop(now = performance.now()) {
    raf = 0
    if (!running) return
    const dt = Math.min(0.05, Math.max(0, (now - last) / 1000))
    last = now
    const near = 1 - Math.exp(-dt * 14), late = 1 - Math.exp(-dt * 3.2)
    mouse.x += ((ptr.tx * boxW) / 2 - mouse.x) * near
    mouse.y += ((-ptr.ty * boxH) / 2 - mouse.y) * near
    mouse.lx += (mouse.x - mouse.lx) * late
    mouse.ly += (mouse.y - mouse.ly) * late
    mouse.force += ((mouse.over ? 1 : 0) - mouse.force) * (1 - Math.exp(-dt * 4))
    ptr.x += (ptr.tx - ptr.x) * 0.06
    ptr.y += (ptr.ty - ptr.y) * 0.06
    const scattered = u.uP1.value > 0 && u.uP2.value < 1
    const drifting = Math.abs(ptr.tx - ptr.x) + Math.abs(ptr.ty - ptr.y) > 0.001
    if (dirty || scattered || drifting) {
      u.uTime.value = (performance.now() - t0) / 1000
      u.uPointer.value = [ptr.x, ptr.y]
      u.uMouse.value = [mouse.x, mouse.y]
      u.uTrail.value = [mouse.lx, mouse.ly]
      u.uForce.value = mouse.force
      renderer.render(scene, camera)
      dirty = false
    }
    raf = requestAnimationFrame(loop)
  }

  const lost = (e: Event) => { e.preventDefault(); running = false; onLost?.() }
  canvas.addEventListener('webglcontextlost', lost)

  resize()
  apply()
  renderer.render(scene, camera)

  return {
    setProgress(p) {
      if (p === progress) return
      progress = p
      apply()
      dirty = true
    },
    setPointer(x, y, over = true) {
      if (over && !mouse.over && mouse.force < 0.05) { // arriving: start under the pointer, not from the middle
        mouse.x = mouse.lx = (x * boxW) / 2
        mouse.y = mouse.ly = (-y * boxH) / 2
      }
      ptr.tx = x
      ptr.ty = y
      mouse.over = over
    },
    resize,
    setRunning(on) {
      if (on === running) return
      running = on
      if (on && !raf) { dirty = true; raf = requestAnimationFrame(loop) }
    },
    dispose() {
      running = false
      cancelAnimationFrame(raf)
      canvas.removeEventListener('webglcontextlost', lost)
      geo.dispose()
      mat.dispose()
      renderer.dispose()
    },
  }
}
