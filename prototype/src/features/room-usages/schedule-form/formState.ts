import { addDays, appMonthParam, appToday } from '../../../lib/clock'
import type { RoomId } from '../../../room-catalog'
import { programOverlaps } from '../../../lib/schedule-source'
import { evaluateInlineConflict } from '../inlineConflict'
import type { InlineConflictResult } from '../inlineConflict'

export type { RoomId }

export type SessionForm = {
  id: number
  precision: 'date' | 'month'
  date: string
  month: string
  showTime: boolean
  startTime: string
  endTime: string
  showRoom: boolean
  room: RoomId
  roomStart: string
  roomEnd: string
}

export function createSession(id: number, daysAhead = 7): SessionForm {
  return {
    id,
    precision: 'date',
    date: addDays(appToday(), daysAhead),
    month: appMonthParam(),
    showTime: false,
    startTime: '',
    endTime: '',
    showRoom: false,
    room: 'rapat',
    roomStart: '',
    roomEnd: '',
  }
}

export function timeSummary(session: SessionForm): string | null {
  if (!session.showTime || !session.startTime) return null
  const fmt = (v: string) => v.replace(':', '.')
  return session.endTime
    ? `${fmt(session.startTime)}–${fmt(session.endTime)} WIB`
    : `Mulai ${fmt(session.startTime)} WIB`
}

export function roomConflict(session: SessionForm): InlineConflictResult | null {
  if (session.precision !== 'date' || !session.showRoom) return null
  try {
    return evaluateInlineConflict({
      room: session.room,
      date: session.date,
      start: session.roomStart,
      end: session.roomEnd,
    })
  } catch {
    return {
      blocked: false,
      kind: 'error',
      title: 'Gagal cek ruangan',
      detail: 'Pengecekan belum berhasil. Isianmu tetap tersimpan di form, coba cek lagi.',
    }
  }
}

export function overlapInfo(session: SessionForm) {
  if (session.precision !== 'date' || !session.showTime) return []
  return programOverlaps(session.date, session.startTime || null, session.endTime || null)
}

export function canSave(name: string, sessions: SessionForm[]): boolean {
  return name.trim().length > 0 && !sessions.some((s) => roomConflict(s)?.blocked === true)
}
