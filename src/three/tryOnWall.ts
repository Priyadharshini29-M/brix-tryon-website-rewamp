/**
 * Pricing hero: a shopper stands in front of a roller-shutter wall with a giant shop screen on it.
 * The screen opens a product, "Try On This Look" is tapped, and the shopper is wearing it.
 * Plays by itself; a click on any product of the screen picks that one.
 *
 * The scene is framed on the `frame` element; the canvas is larger and simply shows more of the same wall
 * (camera.setViewOffset), so the text of the hero stands on the wall too.
 */
import {
  CanvasTexture, Color, DirectionalLight, DoubleSide, Float32BufferAttribute, BufferGeometry, Group, HemisphereLight, Material, Mesh, MeshBasicMaterial,
  MeshDepthMaterial, MeshStandardMaterial, PCFSoftShadowMap, PerspectiveCamera, PlaneGeometry, Raycaster, RepeatWrapping, RGBADepthPacking, Scene,
  SRGBColorSpace, Texture, Vector2, Vector3, WebGLRenderer, BoxGeometry,
} from 'three'
import type { PageScene, Tag } from './pageScenes'

export interface WallItem { title: string; category: string; size: string; credits: number; garment: string; person: string }
export interface WallData {
  /** what the shopper arrives in */
  start: string
  items: WallItem[]
  text: { url: string; bar: string; store: string; list: string; size: string; tryOn: string; busy: string; done: string; more: string; credits: (n: number) => string }
}
interface Options {
  wall: WallData
  canvas: HTMLCanvasElement
  frame: HTMLElement
  low: boolean
  onTags?: (t: Tag[]) => void
  /** index of the look the shopper now wears */
  onFront?: (i: number) => void
  onLost?: () => void
}

const SANS = 'Geist, "Segoe UI", sans-serif'
const clamp01 = (v: number) => Math.min(1, Math.max(0, v))
const smooth = (v: number) => { const t = clamp01(v); return t * t * (3 - 2 * t) }
const mix = (a: number, b: number, t: number) => a + (b - a) * t
const loadImage = (src: string) => new Promise<HTMLImageElement>((ok, no) => {
  const im = new Image()
  im.onload = () => ok(im)
  im.onerror = () => no(new Error('image ' + src))
  im.src = src
})

/* ---------------- the shop on the screen (drawn in a 1000 × 1300 space) ---------------- */

const SW = 1000, SH = 1300
type Rect = [x: number, y: number, w: number, h: number]
const cell = (i: number): Rect => [50 + (i % 3) * 308, 300 + Math.floor(i / 3) * 490, 283, 392]
const thumb = (i: number): Rect => [50 + i * 152, 1030, 138, 204]
const BIG: Rect = [50, 240, 480, 700]
const BUTTON: Rect = [570, 630, 380, 88]
const inside = (r: Rect, x: number, y: number) => x >= r[0] && x <= r[0] + r[2] && y >= r[1] && y <= r[1] + r[3]

type View = { open: number; item: number; busy: number; tap: [number, number, number] | null }

function shopScreen(data: WallData, photos: HTMLImageElement[], width: number) {
  const c = document.createElement('canvas')
  c.width = width
  c.height = Math.round((width * SH) / SW)
  const g = c.getContext('2d')!
  const T = data.text
  let serif = 'Georgia, serif'
  const v = getComputedStyle(document.documentElement).getPropertyValue('--serif').trim()
  if (v) serif = v
  const box = (r: Rect, rad: number, fill: string) => { g.fillStyle = fill; g.beginPath(); g.roundRect(...r, rad); g.fill() }
  const text = (s: string, x: number, y: number, font: string, fill = '#0c0c0e', align: CanvasTextAlign = 'left') => {
    g.font = font
    g.fillStyle = fill
    g.textAlign = align
    g.fillText(s, x, y)
  }
  const photo = (i: number, r: Rect, rad: number) => {
    const im = photos[i], k = Math.max(r[2] / im.width, r[3] / im.height), sw = r[2] / k, sh = r[3] / k
    g.save()
    g.beginPath()
    g.roundRect(...r, rad)
    g.clip()
    g.drawImage(im, (im.width - sw) / 2, (im.height - sh) * 0.5, sw, sh, ...r)
    g.restore()
  }
  const draw = ({ open, item, busy, tap }: View) => {
    g.setTransform(width / SW, 0, 0, width / SW, 0, 0)
    g.clearRect(0, 0, SW, SH)
    g.save()
    g.beginPath()
    g.roundRect(0, 0, SW, SH, 26)
    g.clip()
    g.fillStyle = '#fff'
    g.fillRect(0, 0, SW, SH)
    // products
    const list = 1 - smooth(open * 2)
    if (list > 0) {
      g.globalAlpha = list
      text(T.list, 50, 270, `600 46px ${SANS}`)
      data.items.forEach((it, i) => {
        const r = cell(i)
        if (i !== item || open === 0) photo(i, r, 14)
        text(it.title, r[0], r[1] + r[3] + 36, `600 27px ${SANS}`)
        text(it.category, r[0], r[1] + r[3] + 66, `400 21px ${SANS}`, '#6b6b70')
      })
      g.globalAlpha = 1
    }
    if (open > 0) {
      const e = smooth(open), a = cell(item), it = data.items[item], page = smooth(open * 2 - 1)
      g.globalAlpha = page
      const X = BIG[0] + BIG[2] + 40
      text(it.category, X, 284, `500 25px ${SANS}`, '#6b6b70')
      let y = 350
      let line = ''
      g.font = `400 66px ${serif}`
      const lines: string[] = []
      for (const w of it.title.split(' ')) {
        if (line && g.measureText(line + ' ' + w).width > 380) { lines.push(line); line = w } else line = line ? line + ' ' + w : w
      }
      for (const l of [...lines, line]) { text(l, X, y, `400 66px ${serif}`); y += 68 }
      y += 6
      text(T.size, X, y, `600 25px ${SANS}`)
      ;['S', 'M', 'L'].forEach((s, k) => {
        const on = s === it.size, r: Rect = [X + k * 82, y + 20, 68, 60]
        box(r, 14, on ? '#0c0c0e' : '#ededef')
        text(s, r[0] + 34, r[1] + 40, `600 26px ${SANS}`, on ? '#fff' : '#0c0c0e', 'center')
      })
      const done = busy >= 1
      box(BUTTON, 44, done ? '#ededef' : '#0c0c0e')
      if (busy > 0 && !done) {
        g.save()
        g.beginPath()
        g.roundRect(...BUTTON, 44)
        g.clip()
        g.fillStyle = '#55555b'
        g.fillRect(BUTTON[0], BUTTON[1], BUTTON[2] * busy, BUTTON[3])
        g.restore()
      }
      text(done ? T.done : busy > 0 ? T.busy : T.tryOn, BUTTON[0] + BUTTON[2] / 2, BUTTON[1] + 54, `600 30px ${SANS}`, done ? '#0c0c0e' : '#fff', 'center')
      text(T.credits(it.credits), BUTTON[0] + BUTTON[2] / 2, BUTTON[1] + 128, `500 25px ${SANS}`, '#4a4a4f', 'center')
      text(T.more, 50, 1004, `600 27px ${SANS}`)
      data.items.forEach((_, i) => {
        const r = thumb(i)
        photo(i, r, 12)
        if (i === item) { g.strokeStyle = '#0c0c0e'; g.lineWidth = 5; g.beginPath(); g.roundRect(r[0] - 5, r[1] - 5, r[2] + 10, r[3] + 10, 16); g.stroke() }
      })
      g.globalAlpha = 1
      photo(item, [mix(a[0], BIG[0], e), mix(a[1], BIG[1], e), mix(a[2], BIG[2], e), mix(a[3], BIG[3], e)], 16)
    }
    // browser and shop header
    g.fillStyle = '#f1f1f3'
    g.fillRect(0, 0, SW, 72)
    box([210, 14, 580, 44], 22, '#fff')
    text(T.url, 500, 44, `500 23px ${SANS}`, '#4a4a4f', 'center')
    g.fillStyle = '#c4c4c9'
    for (const x of [36, 64, 92]) { g.beginPath(); g.arc(x, 36, 9, 0, 7); g.fill() }
    g.fillStyle = '#0c0c0e'
    g.fillRect(0, 72, SW, 44)
    text(T.bar, 500, 102, `500 22px ${SANS}`, '#fff', 'center')
    g.fillStyle = '#fff'
    g.fillRect(0, 116, SW, 92)
    text(T.store, 500, 178, `400 52px ${serif}`, '#0c0c0e', 'center')
    g.strokeStyle = '#0c0c0e'
    g.lineWidth = 4
    g.lineCap = 'round'
    for (const y of [150, 163, 176]) { g.beginPath(); g.moveTo(50, y); g.lineTo(86, y); g.stroke() }
    g.strokeRect(914, 154, 34, 30)
    g.beginPath()
    g.arc(931, 154, 9, Math.PI, 0)
    g.stroke()
    // fingertip
    if (tap && tap[2] > 0) {
      const [x, y, k] = tap, press = Math.sin(clamp01(k) * Math.PI)
      g.globalAlpha = smooth(press * 2)
      g.beginPath()
      g.arc(x, y, 50 - press * 14, 0, 7)
      g.fillStyle = 'rgba(12,12,14,.38)'
      g.fill()
      g.lineWidth = 6
      g.strokeStyle = '#fff'
      g.stroke()
      g.globalAlpha = 1
    }
    g.restore()
  }
  return { canvas: c, draw }
}

/* ---------------- wall, floor, shopper ---------------- */

/** horizontal slats: a rounded face and a narrow groove, repeated upwards */
function shutter(width: number, height: number, pitch: number) {
  const prof = [[0, -0.016], [0.07, -0.004], [0.2, 0.004], [0.45, 0.009], [0.7, 0.006], [0.88, -0.002], [0.95, -0.013]]
  const pos: number[] = [], nor: number[] = [], uv: number[] = [], idx: number[] = []
  const rows: [number, number][] = []
  for (let s = 0; s * pitch < height; s++) for (const [v, z] of prof) rows.push([(s + v) * pitch, z])
  rows.forEach(([y, z], i) => {
    const a = rows[Math.max(0, i - 1)], b = rows[Math.min(rows.length - 1, i + 1)]
    const dy = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dy, dz)
    for (const x of [-width / 2, width / 2]) {
      pos.push(x, y, z)
      nor.push(0, -dz / l, dy / l)
      uv.push(x / 4, y / 4)
    }
    if (i) idx.push(i * 2 - 2, i * 2 - 1, i * 2, i * 2 - 1, i * 2 + 1, i * 2)
  })
  const g = new BufferGeometry()
  g.setAttribute('position', new Float32BufferAttribute(pos, 3))
  g.setAttribute('normal', new Float32BufferAttribute(nor, 3))
  g.setAttribute('uv', new Float32BufferAttribute(uv, 2))
  g.setIndex(idx)
  return g
}

/** soft blotches and fine grain, tileable */
function grain(size: number, base: number, blotch: number, fine: number, stretch = 1) {
  const c = document.createElement('canvas')
  c.width = c.height = size
  const g = c.getContext('2d')!, d = g.createImageData(size, size)
  let seed = 7
  const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646
  const grids = [4, 9, 23, 51].map((n) => ({ n, v: Float32Array.from({ length: n * n }, rnd) }))
  const at = (n: number, v: Float32Array, x: number, y: number) => {
    const i = Math.floor(x), j = Math.floor(y), a = smooth(x - i), b = smooth(y - j)
    const q = (p: number, r: number) => v[((r + n) % n) * n + ((p + n) % n)]
    return mix(mix(q(i, j), q(i + 1, j), a), mix(q(i, j + 1), q(i + 1, j + 1), a), b)
  }
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    let s = 0, w = 0
    grids.forEach(({ n, v }, k) => { const a = 1 / (k + 1); s += a * at(n, v, (x / size) * n, ((y / size) * n) / stretch); w += a })
    const l = base + (s / w - 0.5) * blotch + (rnd() - 0.5) * fine
    d.data.set([l, l, l * 1.003, 255], (y * size + x) * 4)
  }
  g.putImageData(d, 0, 0)
  const t = new CanvasTexture(c)
  t.colorSpace = SRGBColorSpace
  t.wrapS = t.wrapT = RepeatWrapping
  return t
}

const TURN = 0.6435 // the wall runs away to the right
const PERSON = new Vector3(0.98, 0, -5.45)
const EYE = 1.46

export async function createTryOnWall(opt: Options): Promise<PageScene & { pick(x: number, y: number, press: boolean): boolean }> {
  const { wall: data, canvas, frame, low, onTags, onFront, onLost } = opt
  const [photos, first] = await Promise.all([Promise.all(data.items.map((i) => loadImage(i.garment))), loadImage(data.start)])
  await Promise.all(['600 40px Geist', '400 60px "Instrument Serif"'].map((f) => document.fonts?.load(f))).catch(() => [])

  const renderer = new WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, low ? 1.5 : 1.8))
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = PCFSoftShadowMap
  const aniso = Math.min(16, renderer.capabilities.getMaxAnisotropy())
  const scene = new Scene()
  scene.background = new Color(0xc9cbce)
  const camera = new PerspectiveCamera(31, 1, 0.1, 80)

  scene.add(new HemisphereLight(0xffffff, 0xa9a6a2, 2.1))
  const sun = new DirectionalLight(0xfffaf2, 2.3)
  sun.position.set(-3.6, 6.2, 2.2)
  sun.target.position.set(0.6, 0.9, -6)
  sun.castShadow = true
  sun.shadow.mapSize.set(low ? 1024 : 2048, low ? 1024 : 2048)
  Object.assign(sun.shadow.camera, { left: -3, right: 3, top: 3, bottom: -3, near: 1, far: 18 })
  sun.shadow.radius = 7
  sun.shadow.bias = -0.0015
  sun.shadow.intensity = 0.62
  scene.add(sun, sun.target)

  const steel = grain(512, 236, 46, 7, 0.12), concrete = grain(1024, 178, 92, 26)
  steel.anisotropy = concrete.anisotropy = aniso
  concrete.repeat.set(9, 9)
  const wall = new Group()
  wall.position.set(0, 0, -6.4)
  wall.rotation.y = TURN
  const slats = new Mesh(shutter(60, 14, 0.105), new MeshStandardMaterial({ map: steel, color: 0xc3c8cd, roughness: 0.62, metalness: 0.12 }))
  slats.receiveShadow = true
  const foot = new Mesh(new BoxGeometry(60, 0.13, 0.07), new MeshStandardMaterial({ color: 0x2b2b2e, roughness: 0.7 }))
  foot.position.set(0, 0.065, 0.02)
  foot.receiveShadow = true
  wall.add(slats, foot)
  const ground = new Mesh(new PlaneGeometry(60, 60), new MeshStandardMaterial({ map: concrete, color: 0xb9b4ae, roughness: 0.92 }))
  ground.rotation.x = -Math.PI / 2
  ground.receiveShadow = true
  scene.add(wall, ground)

  // the shop screen, a hand's width off the wall
  const shop = shopScreen(data, photos, low ? 900 : 1400)
  const shopTex = new CanvasTexture(shop.canvas)
  shopTex.colorSpace = SRGBColorSpace
  shopTex.anisotropy = aniso
  const W = 2.04, H = (W * SH) / SW
  const screen = new Mesh(new PlaneGeometry(W, H), new MeshBasicMaterial({ map: shopTex, transparent: true }))
  screen.position.set(-0.46, 0.36 + H / 2, 0.07)
  screen.castShadow = true
  wall.add(screen)

  // the shopper: a photo cut-out that turns to the camera; the new look is wiped in from the top
  const person = new Group()
  person.position.copy(PERSON)
  const PH = 1.98, PW = (PH * 848) / 1264
  const toTex = (im: HTMLImageElement) => {
    const t = new Texture(im)
    t.colorSpace = SRGBColorSpace
    t.anisotropy = aniso
    t.needsUpdate = true
    renderer.initTexture(t)
    return t
  }
  const own = toTex(first)
  const looks: (Texture | null)[] = data.items.map(() => null)
  const uni = { next: { value: own as Texture }, cut: { value: 2 }, glow: { value: 0 } }
  const skin = new MeshBasicMaterial({ map: own, transparent: true, alphaTest: 0.02 })
  skin.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { uNext: uni.next, uCut: uni.cut, uGlow: uni.glow })
    s.fragmentShader = 'uniform sampler2D uNext; uniform float uCut, uGlow;\n' + s.fragmentShader.replace('#include <map_fragment>', `
      vec4 look = mix(texture2D(map, vMapUv), texture2D(uNext, vMapUv), smoothstep(-.012, .012, vMapUv.y - uCut));
      float band = uGlow * exp(-pow((vMapUv.y - uCut) / .016, 2.));
      look.rgb = mix(look.rgb, vec3(1.), band * .9);
      diffuseColor *= look;`)
  }
  const body = new Mesh(new PlaneGeometry(PW, PH), skin)
  body.position.y = PH * 0.46 // the feet are 4% above the photo's lower edge
  body.castShadow = true
  const depth = new MeshDepthMaterial({ depthPacking: RGBADepthPacking, map: own, alphaTest: 0.5, side: DoubleSide })
  body.customDepthMaterial = depth
  // dark contact under the shoes
  const soft = document.createElement('canvas')
  soft.width = soft.height = 128
  const sg = soft.getContext('2d')!, grd = sg.createRadialGradient(64, 64, 2, 64, 64, 64)
  grd.addColorStop(0, 'rgba(0,0,0,.85)')
  grd.addColorStop(0.4, 'rgba(0,0,0,.35)')
  grd.addColorStop(1, 'rgba(0,0,0,0)')
  sg.fillStyle = grd
  sg.fillRect(0, 0, 128, 128)
  const contact = new Mesh(new PlaneGeometry(0.72, 0.34), new MeshBasicMaterial({ map: new CanvasTexture(soft), transparent: true, depthWrite: false }))
  contact.rotation.x = -Math.PI / 2
  contact.position.y = 0.004
  person.add(contact, body)
  scene.add(person)

  // looks arrive one by one; a look is only opened once its photo is there
  let gone = false
  void (async () => {
    for (let i = 0; i < looks.length && !gone; i++) {
      try { const im = await loadImage(data.items[i].person); if (!gone) looks[i] = toTex(im) } catch { /* this look is skipped */ }
    }
  })()

  /* the story: list → product opens → button tapped → dressed → back */
  let stage: 'list' | 'open' | 'page' | 'busy' | 'done' | 'close' = 'list', p = 0, item = 0, wearing = -1, tagShow = 0, dirty = true
  const go = (s: typeof stage) => { stage = s; p = 0; dirty = true }
  const centre = (r: Rect): [number, number] => [r[0] + r[2] / 2, r[1] + r[3] / 2]
  const story = (dt: number) => {
    p += dt
    let open = 0, busy = 0, tap: View['tap'] = null
    if (stage === 'list') {
      const ready = looks[item]
      if (!ready && p > 1.1) p = 1.1
      if (p > 1.2) { tap = [...centre(cell(item)), (p - 1.2) / 0.6]; dirty = true }
      if (p > 1.7) go('open')
    }
    if (stage === 'open') { open = clamp01(p / 0.75); dirty = true; if (p >= 0.75) go('page') }
    if (stage === 'page') {
      open = 1
      if (p > 0.55) { tap = [...centre(BUTTON), (p - 0.55) / 0.6]; dirty = true }
      if (p > 1.1) { if (looks[item]) { uni.next.value = looks[item]!; go('busy') } else p = 0.5 }
    }
    if (stage === 'busy') {
      open = 1
      busy = Math.min(0.999, p / 1.7)
      dirty = true
      uni.cut.value = 1.02 - smooth(busy) * 1.06
      uni.glow.value = smooth(busy * 8) * smooth((1 - busy) * 8)
      if (busy > 0.5 && depth.map !== looks[item]) depth.map = looks[item]
      if (p >= 1.7) {
        skin.map = looks[item]
        uni.cut.value = 2
        uni.glow.value = 0
        wearing = item
        onFront?.(item)
        go('done')
      }
    }
    if (stage === 'done') { open = 1; busy = 1; if (p > 3) go('close') }
    if (stage === 'close') {
      open = 1 - clamp01(p / 0.6)
      busy = 1
      dirty = true
      if (p >= 0.6) { item = (item + 1) % data.items.length; open = 0; go('list') }
    }
    tagShow += ((wearing >= 0 && stage !== 'busy' ? 1 : 0) - tagShow) * (1 - Math.exp(-dt * 8))
    if (dirty) { shop.draw({ open, item, busy, tap }); shopTex.needsUpdate = true; dirty = false }
  }

  const want = { mx: 0, my: 0, scroll: 0 }, pose = { mx: 0, my: 0, scroll: 0 }
  let running = false, raf = 0, last = 0, t = 0
  function resize() {
    const b = canvas.getBoundingClientRect(), f = frame.getBoundingClientRect()
    if (!b.width || !b.height || !f.height || !f.width) return
    renderer.setSize(b.width, b.height, false)
    const aspect = f.width / f.height
    // half angles that hold screen and shopper: 0.283 upwards, 0.262 sideways
    camera.fov = (Math.atan(Math.max(0.283, 0.262 / aspect)) * 360) / Math.PI
    camera.aspect = aspect
    camera.setViewOffset(f.width, f.height, b.left - f.left, b.top - f.top, b.width, b.height)
  }
  const at = new Vector3(), look = new Vector3()
  function tick(now: number) {
    raf = 0
    if (!running) return
    const dt = Math.min(0.05, (now - last) / 1000)
    last = now
    t += dt
    const k = 1 - Math.exp(-dt * 4)
    pose.mx += (want.mx - pose.mx) * k
    pose.my += (want.my - pose.my) * k
    pose.scroll += (want.scroll - pose.scroll) * (1 - Math.exp(-dt * 9))
    story(dt)
    // the camera sways around the shopper, and walks in on them as the page scrolls on
    const x = pose.mx * 0.42 + Math.sin(t * 0.35) * 0.1 + pose.scroll * 1.1, y = EYE - pose.my * 0.12 + Math.sin(t * 0.5) * 0.02
    camera.position.set(x, y, 0.5 * (1 - smooth(t / 2.2)) - pose.scroll * 1.2)
    look.set(x * 0.12, EYE, -5.9)
    camera.lookAt(look)
    person.rotation.y = Math.atan2(camera.position.x - PERSON.x, camera.position.z - PERSON.z)
    renderer.render(scene, camera)
    if (onTags) {
      at.set(PERSON.x, PH * 0.925, PERSON.z).project(camera)
      onTags([{ x: Math.min(canvas.clientWidth - 78, (at.x * 0.5 + 0.5) * canvas.clientWidth), y: (-at.y * 0.5 + 0.5) * canvas.clientHeight, show: tagShow * (1 - smooth(pose.scroll * 4)) }])
    }
    raf = requestAnimationFrame(tick)
  }

  const ray = new Raycaster(), ndc = new Vector2()
  const hit = (x: number, y: number): [number, number] | null => {
    const b = canvas.getBoundingClientRect()
    ray.setFromCamera(ndc.set(((x - b.left) / b.width) * 2 - 1, 1 - ((y - b.top) / b.height) * 2), camera)
    const h = ray.intersectObject(screen)[0]
    return h?.uv ? [h.uv.x * SW, (1 - h.uv.y) * SH] : null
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
      if (on && !raf) raf = requestAnimationFrame(tick)
    },
    setPointer(x, y) { want.mx = x; want.my = y },
    setScroll(s) { want.scroll = clamp01(s) },
    drag() {},
    /** is there something to tap at this point of the window? `press` taps it */
    pick(x, y, press) {
      const h = hit(x, y)
      if (!h || stage === 'busy') return false
      const list = stage === 'list', i = data.items.findIndex((_, n) => inside(list ? cell(n) : thumb(n), ...h))
      if (i >= 0) {
        if (press && looks[i]) { item = i; go(list ? 'open' : 'page'); if (!list) p = 0.5 }
        return true
      }
      if (!list && inside(BUTTON, ...h)) {
        if (press && stage === 'page') p = Math.max(p, 0.56)
        return true
      }
      return false
    },
    dispose() {
      gone = true
      running = false
      cancelAnimationFrame(raf)
      canvas.removeEventListener('webglcontextlost', lost)
      scene.traverse((o) => {
        const m = o as Mesh
        ;(m.geometry as BufferGeometry | undefined)?.dispose()
        if (m.material) for (const x of ([] as Material[]).concat(m.material)) {
          ;(x as MeshStandardMaterial).map?.dispose()
          x.dispose()
        }
      })
      depth.dispose()
      looks.forEach((x) => x?.dispose())
      own.dispose()
      sun.shadow.map?.dispose()
      renderer.dispose()
    },
  }
}
