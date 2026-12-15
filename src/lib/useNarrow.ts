import { useSyncExternalStore } from 'react'

const QUERY = '(max-width: 899px)'
const subscribe = (fn: () => void) => {
  const q = window.matchMedia(QUERY)
  q.addEventListener('change', fn)
  return () => q.removeEventListener('change', fn)
}

/** Phone/tablet layout (same limit as the CSS). Follows the window, so resizing or rotating switches the layout too. */
export const useNarrow = () => useSyncExternalStore(subscribe, () => window.matchMedia(QUERY).matches, () => false)
