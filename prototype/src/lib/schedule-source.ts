import { organizations } from '../components/organizations-data.ts'
import { roomNames, usageExamples } from '../room-fixtures.ts'
import type { RoomUsage } from '../room-fixtures.ts'
import { addDays } from './clock.ts'
import { intervalsOverlapHalfOpen, parseTimeToMinutes } from './months.ts'

// Satu sumber jadwal: agenda, Kelola, dan form cek bentrok semuanya membaca daftar ini.
export type RoomId = 'aula' | 'rapat'

export type Closure = {
  room: RoomId
  startDate: string
  endDate: string
  start: string
  end: string
  label: string
}

export const roomClosures: Closure[] = [
  {
    room: 'aula',
    startDate: '2026-12-18',
    endDate: '2026-12-20',
    start: '00:00',
    end: '24:00',
    label: 'Aula ditutup 18–20 Desember 2026 (perawatan berdasarkan informasi kampus).',
  },
]

const MONTH_NUMBER: Record<string, string> = {
  Januari: '01',
  Februari: '02',
  Maret: '03',
  April: '04',
  Mei: '05',
  Juni: '06',
  Juli: '07',
  Agustus: '08',
  September: '09',
  Oktober: '10',
  November: '11',
  Desember: '12',
}

export type ScheduledUsage = {
  usage: RoomUsage
  isoDate: string
  start: string
  end: string
  orgName: string
}

export function parseDisplayDate(value: string): string | null {
  const match = /^(\d{1,2}) (\p{L}+) (\d{4})$/u.exec(value)
  const month = match ? MONTH_NUMBER[match[2]] : undefined
  return match && month ? `${match[3]}-${month}-${match[1].padStart(2, '0')}` : null
}

export function parseDisplayTime(value: string): { start: string; end: string } | null {
  const match = /^(\d{2})\.(\d{2})–(\d{2})\.(\d{2})$/.exec(value)
  return match ? { start: `${match[1]}:${match[2]}`, end: `${match[3]}:${match[4]}` } : null
}

export function orgNameOf(orgId: string): string {
  return (organizations as Record<string, { name: string }>)[orgId]?.name ?? orgId
}

export function allScheduled(): ScheduledUsage[] {
  const result: ScheduledUsage[] = []
  for (const usage of usageExamples) {
    const isoDate = parseDisplayDate(usage.date)
    const time = parseDisplayTime(usage.time)
    if (isoDate && time) result.push({ usage, isoDate, ...time, orgName: orgNameOf(usage.org) })
  }
  return result
}

// Pekan Senin–Minggu yang dimulai pada weekStart, dengan saringan ruangan dan ormawa.
export function usagesForWeek(weekStart: string, room: string, org: string): RoomUsage[] {
  const weekEnd = addDays(weekStart, 6)
  return allScheduled()
    .filter(
      (s) =>
        s.isoDate >= weekStart &&
        s.isoDate <= weekEnd &&
        (room === 'all' || s.usage.room === room) &&
        (org === 'all' || s.usage.org === org),
    )
    .sort((a, b) => (a.isoDate + a.start).localeCompare(b.isoDate + b.start))
    .map((s) => s.usage)
}

export function closureFor(room: RoomId, date: string, startMin: number, endMin: number) {
  return roomClosures.find((c) => {
    if (c.room !== room || date < c.startDate || date > c.endDate) return false
    const cs = parseTimeToMinutes(c.start)
    const ce = c.end === '24:00' ? 24 * 60 : parseTimeToMinutes(c.end)
    return cs !== null && ce !== null && intervalsOverlapHalfOpen(startMin, endMin, cs, ce)
  })
}

export function overlappingUsages(
  room: RoomId,
  date: string,
  startMin: number,
  endMin: number,
  excludeId?: string,
): ScheduledUsage[] {
  return allScheduled().filter((s) => {
    if (s.usage.id === excludeId || s.usage.room !== room || s.isoDate !== date) return false
    if (
      s.usage.status !== 'planned' &&
      s.usage.status !== 'pending' &&
      s.usage.status !== 'approved'
    )
      return false
    const a = parseTimeToMinutes(s.start)
    const b = parseTimeToMinutes(s.end)
    return a !== null && b !== null && intervalsOverlapHalfOpen(startMin, endMin, a, b)
  })
}

export function hasClosureInWeek(weekStart: string, room: string): boolean {
  const weekEnd = addDays(weekStart, 6)
  return roomClosures.some(
    (c) => (room === 'all' || c.room === room) && c.startDate <= weekEnd && c.endDate >= weekStart,
  )
}

export { roomNames }
