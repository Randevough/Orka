import { createContext, useContext } from 'react'
import type { AccountPreview } from '../manage-fixtures'

export type AccessContextValue = {
  account: AccountPreview
  setAccount: (next: AccountPreview) => void
  period: '2026/2027' | '2025/2026'
  setPeriod: (next: '2026/2027' | '2025/2026') => void
  fallbackLogos: boolean
  setFallbackLogos: (next: boolean) => void
}

export const AccessContext = createContext<AccessContextValue | null>(null)

export function useAccess(): AccessContextValue {
  const ctx = useContext(AccessContext)
  if (!ctx) throw new Error('useAccess harus dipakai di dalam AccessProvider')
  return ctx
}
