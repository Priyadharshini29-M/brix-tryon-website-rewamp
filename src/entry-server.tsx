// Build-time only: renders one route to HTML for scripts/prerender.mjs. Waits for lazy pages to load.
import { prerenderToNodeStream } from 'react-dom/static'
import App from './App'

export async function render(url: string): Promise<string> {
  const { prelude } = await prerenderToNodeStream(<App url={url} />)
  let html = ''
  for await (const chunk of prelude) html += chunk
  return html
}
