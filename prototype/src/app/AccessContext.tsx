import { useState } from 'react'
import type { ReactNode } from 'react'
import type { AccountPreview } from '../manage-fixtures'
import { AccessContext } from './access-context'

export function AccessProvider({
  initialAccount = 'public',
  children,
}: {
  initialAccount?: AccountPreview
  children: ReactNode
}) {
  const [account, setAccount] = useState<AccountPreview>(initialAccount)
  const [period, setPeriod] = useState<'2026/2027' | '2025/2026'>('2026/2027')

  return (
    <AccessContext.Provider
      value={{
        account,
        setAccount,
        period,
        setPeriod,
      }}
    >
      {children}
    </AccessContext.Provider>
  )
}
