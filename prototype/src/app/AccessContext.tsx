import { createContext, useContext, useState } from 'react'
import type { ReactNode } from 'react'
import type { AccountPreview } from '../manage-fixtures'

type AccessContextValue = {
  account: AccountPreview
  setAccount: (next: AccountPreview) => void
  period: '2026/2027' | '2025/2026'
  setPeriod: (next: '2026/2027' | '2025/2026') => void
  fallbackLogos: boolean
  setFallbackLogos: (next: boolean) => void
}

const AccessContext = createContext<AccessContextValue | null>(null)

export function AccessProvider({
  initialAccount = 'public',
  children,
}: {
  initialAccount?: AccountPreview
  children: ReactNode
}) {
  const [account, setAccount] = useState<AccountPreview>(initialAccount)
  const [period, setPeriod] = useState<'2026/2027' | '2025/2026'>('2026/2027')
  const [fallbackLogos, setFallbackLogos] = useState(false)

  return (
    <AccessContext.Provider
      value={{
        account,
        setAccount,
        period,
        setPeriod,
        fallbackLogos,
        setFallbackLogos,
      }}
    >
      {children}
    </AccessContext.Provider>
  )
}

export function useAccess(): AccessContextValue {
  const ctx = useContext(AccessContext)
  if (!ctx) throw new Error('useAccess harus dipakai di dalam AccessProvider')
  return ctx
}
