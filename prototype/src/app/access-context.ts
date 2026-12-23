import { createContext, useContext } from 'react'
import type { AccountPreview } from '../manage-fixtures'
import type { PilotSettings } from '../lib/contracts'

export type AccessContextValue = {
  account: AccountPreview
  setAccount: (next: AccountPreview) => void
  period: '2026/2027' | '2025/2026'
  setPeriod: (next: '2026/2027' | '2025/2026') => void
  pilotSettings: PilotSettings
  setPilotSettings: (next: PilotSettings) => void
}

export const AccessContext = createContext<AccessContextValue | null>(null)

export function useAccess(): AccessContextValue {
  const ctx = useContext(AccessContext)
  if (!ctx) throw new Error('useAccess harus dipakai di dalam AccessProvider')
  return ctx
}
