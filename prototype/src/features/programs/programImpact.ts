import type { ProgramRoomUsage, Session } from '../../timeline-types'

export type EditableSession = Session & {
  sessionId: string
  changed?: 'rescheduled' | 'postponed' | 'cancelled'
}

export function isTerminalRoomUsage(room: ProgramRoomUsage): boolean {
  if (room.terminal === true) return true
  return /dibatalkan|ditolak|riwayat/i.test(room.status)
}

/**
 * Hitung pemakaian ruangan nonterminal yang benar-benar terdampak (D-27, D-33, D-49):
 * - Edit/tunda/batal sesi tertentu hanya memengaruhi pemakaian nonterminal milik sesi itu.
 * - Pembatalan sisa/proker hanya memengaruhi pemakaian nonterminal milik sesi yang belum terlaksana dan belum dibatalkan.
 * - Sesi yang sudah terlaksana dan pemakaian terminal tidak pernah masuk daftar pembatalan.
 */
export function computeAffectedRoomUsages({
  sessions,
  rooms,
  cancelRemaining,
}: {
  sessions: EditableSession[]
  rooms: ProgramRoomUsage[]
  cancelRemaining: boolean
}): ProgramRoomUsage[] {
  const affectedSessionIds = new Set(
    sessions
      .filter((session) => {
        if (session.status === 'Terlaksana') return false
        if (cancelRemaining) {
          return session.status !== 'Dibatalkan'
        }
        return session.changed !== undefined
      })
      .map((session) => session.sessionId),
  )

  if (affectedSessionIds.size === 0) return []

  return rooms.filter((room) => {
    if (isTerminalRoomUsage(room)) return false
    if (room.sessionId) {
      return affectedSessionIds.has(room.sessionId)
    }
    return sessions.length === 1 && affectedSessionIds.has(sessions[0].sessionId)
  })
}

export type ImpactSnapshot = {
  version: number
  refreshed: boolean
  note?: string
  rooms: ProgramRoomUsage[]
}

/**
 * Simulasikan pemuatan ulang dampak terbaru ketika terjadi konflik versi (stale) saat konfirmasi.
 */
export function buildRefreshedImpactSnapshot({
  baseRooms,
  nextVersion,
}: {
  baseRooms: ProgramRoomUsage[]
  nextVersion: number
}): ImpactSnapshot {
  const refreshedRooms: ProgramRoomUsage[] = baseRooms.map((room) => ({
    ...room,
    status: `${room.status} · diperbarui v${nextVersion}`,
    attention: true,
  }))

  return {
    version: nextVersion,
    refreshed: true,
    note: `Dampak terbaru (versi v${nextVersion}) berhasil dimuat ulang. Tinjau daftar pemakaian ruangan di bawah sebelum mengonfirmasi.`,
    rooms: refreshedRooms,
  }
}
