import { useEffect, useLayoutEffect, lazy, Suspense } from 'react'
import { BrowserRouter, StaticRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { AccessProvider } from './lib/useAccess'
import { initSmooth, scrollToTarget } from './lib/smooth'
import { ScrollTrigger } from './lib/gsap'
import Nav from './components/Nav'
import Cursor from './components/Cursor'
import AccessModal from './components/AccessModal'
import Home from './pages/Home'
import NotFound from './pages/NotFound'

const PricingPage = lazy(() => import('./pages/Pricing'))
const Solutions = lazy(() => import('./pages/Solutions'))
const Demo = lazy(() => import('./pages/Demo'))
const Integrations = lazy(() => import('./pages/Integrations'))
const Privacy = lazy(() => import('./pages/Privacy'))
const Terms = lazy(() => import('./pages/Terms'))

function ScrollManager() {
  const { pathname, hash } = useLocation()
  useLayoutEffect(() => {
    if (!hash) scrollToTarget(0, true)
    const id = setTimeout(() => ScrollTrigger.refresh(), 150)
    return () => clearTimeout(id)
  }, [pathname, hash])
  return null
}

function Shell() {
  // pages are prerendered, so there is no loading screen: everything paints straight away
  return (
    <>
      <a className="skip-link" href="#main" onClick={(e) => { e.preventDefault(); const m = document.getElementById('main'); m?.focus({ preventScroll: true }); m?.scrollIntoView() }}>Skip to content</a>
      <Nav />
      <Cursor />
      <ScrollManager />
      <Suspense fallback={null}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/pricing" element={<PricingPage />} />
          <Route path="/solutions" element={<Solutions />} />
          <Route path="/demo" element={<Demo />} />
          <Route path="/examples" element={<Navigate to="/solutions#gallery" replace />} />
          <Route path="/merchant-controls" element={<Navigate to="/solutions#merchant-controls" replace />} />
          <Route path="/integrations" element={<Integrations />} />
          <Route path="/privacy-policy" element={<Privacy />} />
          <Route path="/terms-of-service" element={<Terms />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
      <AccessModal />
    </>
  )
}

/** `url` is given only when prerendering at build time (no browser, so a static router). */
export default function App({ url }: { url?: string }) {
  useEffect(() => {
    initSmooth()
    // web fonts load without blocking paint; re-measure scroll triggers once they have swapped in
    document.fonts?.ready.then(() => ScrollTrigger.refresh())
  }, [])
  return (
    url !== undefined ? (
      <StaticRouter location={url}><AccessProvider><Shell /></AccessProvider></StaticRouter>
    ) : (
      <BrowserRouter basename={import.meta.env.BASE_URL === '/dist/' ? '/' : import.meta.env.BASE_URL}><AccessProvider><Shell /></AccessProvider></BrowserRouter>
    )
  )
}
