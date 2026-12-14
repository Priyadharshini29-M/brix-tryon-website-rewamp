const cache = new Map<string, Promise<HTMLImageElement>>()

export function loadImage(src: string): Promise<HTMLImageElement> {
  let p = cache.get(src)
  if (!p) {
    p = new Promise((resolve, reject) => {
      const img = new Image()
      img.decoding = 'async'
      img.onload = () => resolve(img)
      img.onerror = () => reject(new Error('Failed to load ' + src))
      img.src = src
    })
    cache.set(src, p)
  }
  return p
}

/** Resolves when everything is loaded; reports 0..1 as each asset lands. Failures never block the site. */
export async function preload(srcs: string[], onProgress: (p: number) => void) {
  let done = 0
  const total = srcs.length + 1
  const tick = () => onProgress(Math.min(1, ++done / total))
  await Promise.all([
    ...srcs.map((s) => loadImage(s).then(tick, tick)),
    (document.fonts?.ready ?? Promise.resolve()).then(tick, tick),
  ])
}
