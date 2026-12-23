import type {
  HistoricalPermitConflict,
  PermitConflict,
  PermitDispute,
  PermitReport,
} from './contracts'

export const HISTORICAL_MARKER = 'Dicatat setelah acara selesai'

// Laporan kedua yang masuk sebelum acara selesai ditahan; sesudahnya hanya dicatat di Riwayat.
export function classifyPermitReport(
  reports: readonly [PermitReport, PermitReport],
  openedId: string,
): PermitConflict {
  const [, second] = reports
  if (Date.parse(second.reportedAt) < Date.parse(second.slot.endsAt)) {
    const dispute: PermitDispute = {
      kind: 'dispute',
      state: 'open',
      conflictId: openedId,
      reports,
      openedAt: second.reportedAt,
      version: 1,
      clarifications: [],
    }
    return dispute
  }
  const historical: HistoricalPermitConflict = {
    kind: 'historical_conflict',
    conflictId: openedId,
    reports,
    recordedAt: second.reportedAt,
  }
  return historical
}

export function canResolveDispute(role: 'pengurus' | 'admin', reason: string): boolean {
  return role === 'admin' && reason.trim().length > 0
}
