import { useState } from 'react'
import type { ReactNode } from 'react'
import type { AccountPreview } from '../manage-fixtures'
import type { PilotSettings } from '../lib/contracts'
import { AccessContext } from './access-context'

// Contoh demo mengisi cek rutin Senin 09.00 WIB secara eksplisit; nilai awal sebenarnya kosong.
const DEMO_PILOT_SETTINGS: PilotSettings = {
  routineCampusCheck: { weekday: 1, localTime: '09:00' },
}

export function AccessProvider({
  initialAccount = 'public',
  initialPilotSettings = DEMO_PILOT_SETTINGS,
  children,
}: {
  initialAccount?: AccountPreview
  initialPilotSettings?: PilotSettings
  children: ReactNode
}) {
  const [account, setAccount] = useState<AccountPreview>(initialAccount)
  const [pilotSettings, setPilotSettings] = useState<PilotSettings>(initialPilotSettings)
  const [period, setPeriod] = useState<'2026/2027' | '2025/2026'>('2026/2027')

  return (
    <AccessContext.Provider
      value={{
        account,
        setAccount,
        period,
        setPeriod,
        pilotSettings,
        setPilotSettings,
      }}
    >
      {children}
    </AccessContext.Provider>
  )
}
