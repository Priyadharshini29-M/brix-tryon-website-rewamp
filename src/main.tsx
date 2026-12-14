import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import App from './App'
import './styles/index.css'

const root = document.getElementById('root')!
const app = (
  <StrictMode>
    <App />
  </StrictMode>
)

// Built pages arrive as prerendered HTML (scripts/prerender.mjs): attach React to it instead of redrawing.
// The dev server and unknown URLs send an empty #root, so those render from scratch.
if (root.firstElementChild) {
  document.documentElement.setAttribute('data-prerendered', '')
  hydrateRoot(root, app)
} else {
  // .js hides entrance-animated content until React has set it up (not needed when prerendered: already painted)
  document.documentElement.classList.add('js')
  createRoot(root).render(app)
}
