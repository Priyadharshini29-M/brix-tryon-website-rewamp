// Writes public/dist/pages/<route>.html: the built index.html with each page's HTML already inside #root.
// public/index.php serves these, so text and images paint before any JavaScript runs; React then hydrates them.
// Run after `vite build` and `vite build --ssr` (see the "build" script in package.json).
import { readFile, writeFile, mkdir, rm, cp } from 'node:fs/promises'
import { fileURLToPath, pathToFileURL } from 'node:url'
import path from 'node:path'

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)))
const githubPages = process.env.GITHUB_PAGES === 'true'
const dist = githubPages ? path.join(root, 'pages-build') : path.join(root, 'public', 'dist')
const ssrDir = path.join(root, 'build-ssr')

// keep in step with the routes in src/App.tsx and the table in public/index.php
const routes = { '/': 'home', '/solutions': 'solutions', '/pricing': 'pricing', '/integrations': 'integrations', '/demo': 'demo', '/privacy-policy': 'privacy-policy', '/terms-of-service': 'terms-of-service', '/404': '404' }

let template = await readFile(path.join(dist, 'index.html'), 'utf8')
if (!template.includes('<!--ssr-outlet-->')) throw new Error('index.html has no <!--ssr-outlet--> inside #root')

// Inline the site's stylesheet: first paint then needs only the HTML document, instead of a CSS file that
// downloads alongside (and shares bandwidth with) the main script. The CSS has no url()s, so paths are unaffected.
const cssLink = template.match(/<link rel="stylesheet"[^>]*href="\/dist\/(assets\/[^"]+\.css)"[^>]*>/)
if (cssLink) {
  const css = await readFile(path.join(dist, cssLink[1]), 'utf8')
  if (/url\(|<\/style/i.test(css)) throw new Error('CSS has url() or </style>: inline it with care')
  template = template.replace(cssLink[0], () => `<style>${css}</style>`)
}

const { render } = await import(pathToFileURL(path.join(ssrDir, 'entry-server.js')).href)

await mkdir(path.join(dist, 'pages'), { recursive: true })
for (const [url, name] of Object.entries(routes)) {
  const html = await render(url)
  if (html.length < 500) throw new Error(`Prerender of ${url} looks empty`)
  await writeFile(path.join(dist, 'pages', `${name}.html`), template.replace('<!--ssr-outlet-->', html))
  console.log(`prerendered ${url.padEnd(18)} -> pages/${name}.html  ${(html.length / 1024).toFixed(0)} kB`)
}
await rm(ssrDir, { recursive: true, force: true })
