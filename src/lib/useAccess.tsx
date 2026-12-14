import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react'

/** The demo / waitlist pop-up. `show('mix-and-match')` opens it with that feature already picked. */
type Ctx = { open: boolean; preset: string[]; show: (feature?: string | unknown) => void; hide: () => void }
const AccessCtx = createContext<Ctx>({ open: false, preset: [], show: () => {}, hide: () => {} })

export function AccessProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false)
  const [preset, setPreset] = useState<string[]>([])
  // accepts click events too, so `onClick={show}` keeps working
  const show = useCallback((feature?: string | unknown) => {
    setPreset(typeof feature === 'string' ? [feature] : [])
    setOpen(true)
  }, [])
  const hide = useCallback(() => setOpen(false), [])
  const v = useMemo(() => ({ open, preset, show, hide }), [open, preset, show, hide])
  return <AccessCtx.Provider value={v}>{children}</AccessCtx.Provider>
}
export const useAccess = () => useContext(AccessCtx)

/** Posts form-encoded to the PHP endpoint (/api/lead). Arrays are sent as repeated `key[]` fields. */
export async function postLead(data: Record<string, string | string[]>): Promise<{ ok: boolean; error?: string }> {
  const body = new URLSearchParams()
  for (const [k, v] of Object.entries(data)) {
    if (Array.isArray(v)) v.forEach((x) => body.append(`${k}[]`, x))
    else body.append(k, v)
  }
  try {
    const res = await fetch('/api/lead', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: body.toString(),
    })
    const json = await res.json().catch(() => ({}))
    if (!res.ok || !json.ok) return { ok: false, error: json.error || 'Something went wrong. Please try again.' }
    return { ok: true }
  } catch {
    return { ok: false, error: 'Network error. Please try again.' }
  }
}
