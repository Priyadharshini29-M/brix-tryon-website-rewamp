import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import fs from 'node:fs'
import path from 'node:path'

const githubPages = process.env.GITHUB_PAGES === 'true'
const pagesBase = '/brix-tryon-website-rewamp/public/dist/'
const pagesAssetBase = '/brix-tryon-website-rewamp/public/assets/'

function githubPagesAssetPaths(): Plugin {
  return {
    name: 'brix-github-pages-assets',
    apply: 'build',
    transform(code) {
      if (!githubPages) return null
      return code.replace(/(['"`])\/assets\//g, `$1${pagesAssetBase}`)
    },
    transformIndexHtml(html) {
      return githubPages ? html.replace(/([="'])\/assets\//g, `$1${pagesAssetBase}`) : html
    },
  }
}

const mime: Record<string, string> = {
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp',
  '.gif': 'image/gif', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.json': 'application/json',
}

/** Dev only: serve existing /assets/* from public/assets and answer /api/lead without PHP. */
function devBackend(): Plugin {
  return {
    name: 'brix-dev-backend',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const url = decodeURIComponent((req.url || '').split('?')[0])
        if (url.startsWith('/assets/')) {
          const file = path.join(process.cwd(), 'public', url)
          if (fs.existsSync(file) && fs.statSync(file).isFile()) {
            res.setHeader('Content-Type', mime[path.extname(file).toLowerCase()] || 'application/octet-stream')
            fs.createReadStream(file).pipe(res)
            return
          }
        }
        if (url === '/api/lead' && req.method === 'POST') {
          let body = ''
          req.on('data', (c) => (body += c))
          req.on('end', () => {
            console.log('[dev] /api/lead (not stored):', body)
            res.setHeader('Content-Type', 'application/json')
            res.end(JSON.stringify({ ok: true, dev: true }))
          })
          return
        }
        next()
      })
    },
  }
}

/**
 * Large screens: every px in our CSS becomes a multiple of --u (base.css), which is 1px up to a 1600px wide
 * screen and grows with the screen above it. So 4K shows the same design, filled out. Hairlines stay as they are.
 */
const scalePx = {
  postcssPlugin: 'brix-scale-px',
  Once(root: { walkDecls: (fn: (d: { prop: string; value: string }) => void) => void }) {
    root.walkDecls((d) => {
      if (d.prop === '--u' || !d.value.includes('px') || d.value.includes('url(')) return
      d.value = d.value.replace(/(?<![\w.#-])(-?\d*\.?\d+)px\b/g, (m, n) => (Math.abs(+n) <= 1.5 ? m : `calc(${n} * var(--u))`))
    })
  },
}

export default defineConfig(({ command }) => ({
  plugins: [react(), devBackend(), githubPagesAssetPaths()],
  css: { postcss: { plugins: [scalePx] } },
  publicDir: false,
  base: githubPages ? pagesBase : command === 'build' ? '/dist/' : '/',
  build: {
    outDir: 'public/dist',
    emptyOutDir: true,
    // No manualChunks: forcing three/r3f into named chunks made the entry preload them on every page.
    // Left to Rollup, they stay inside the lazy Experience chunk that only Home requests.
    chunkSizeWarningLimit: 1400,
  },
  // prerender build (vite build --ssr): bundle every dependency so Node never has to resolve gsap/lenis deep imports
  ssr: { noExternal: true },
  server: { port: 5173, host: true },
}))
