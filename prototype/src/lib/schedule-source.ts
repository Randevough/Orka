import { organizations } from '../components/organizations-data.ts'
import { usageExamples } from '../room-fixtures.ts'
import { ROOM_IDS, roomNames } from '../room-catalog.ts'
import type { RoomId } from '../room-catalog.ts'
import type { RoomUsage } from '../room-fixtures.ts'
import { addDays, wibLocalToInstant } from './clock.ts'
import { intervalsOverlapHalfOpen, parseTimeToMinutes } from './months.ts'

// Satu sumber jadwal: agenda, Kelola, dan form cek bentrok semuanya membaca daftar ini.
export type { RoomId }

export type Closure = {
  room: RoomId
  startDate: string
  endDate: string
  start: string
  end: string
  label: string
  reason: string
}

export const roomClosures: Closure[] = [
  {
    room: 'aula',
    startDate: '2026-12-18',
    endDate: '2026-12-20',
    start: '00:00',
    end: '24:00',
    label: 'Aula Utama ditutup 18–20 Desember 2026 (perawatan berdasarkan informasi kampus).',
    reason: 'Perawatan berdasarkan informasi kampus',
  },
  {
    room: 'lab-komputer',
    startDate: '2026-12-21',
    endDate: '2026-12-22',
    start: '00:00',
    end: '24:00',
    label: 'Lab Komputer 1 ditutup 21–22 Desember 2026 (pembaruan perangkat laboratorium).',
    reason: 'Pembaruan perangkat laboratorium',
  },
  {
    room: 'studio-musik',
    startDate: '2026-12-23',
    endDate: '2026-12-23',
    start: '00:00',
    end: '24:00',
    label: 'Studio Musik ditutup 23 Desember 2026 (perbaikan peredam suara).',
    reason: 'Perbaikan peredam suara',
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

// Penutupan yang mencakup tanggal tertentu, opsional untuk satu ruangan.
export function closuresOnDate(date: string, room?: RoomId): Closure[] {
  return roomClosures.filter(
    (c) => (room === undefined || c.room === room) && c.startDate <= date && c.endDate >= date,
  )
}

// Penutupan yang menyentuh pekan Senin–Minggu, opsional untuk satu ruangan.
export function closuresInWeek(weekStart: string, room: string = 'all'): Closure[] {
  const weekEnd = addDays(weekStart, 6)
  return roomClosures.filter(
    (c) => (room === 'all' || c.room === room) && c.startDate <= weekEnd && c.endDate >= weekStart,
  )
}

export function hasClosureInWeek(weekStart: string, room: string): boolean {
  const weekEnd = addDays(weekStart, 6)
  return roomClosures.some(
    (c) => (room === 'all' || c.room === room) && c.startDate <= weekEnd && c.endDate >= weekStart,
  )
}

export { roomNames }

// Sesi proker ormawa lain dengan jam lengkap, dipakai untuk info irisan (tidak memblokir).
export type OtherProgramSession = {
  programName: string
  orgId: string
  orgName: string
  date: string
  start: string | null
  end: string | null
}

export const otherProgramSessions: OtherProgramSession[] = [
  {
    programName: 'Forum kebangsaan',
    orgId: 'bem',
    orgName: 'BEM',
    date: '2026-12-23',
    start: '09:00',
    end: '12:00',
  },
  {
    programName: 'Pentas seni akhir tahun',
    orgId: 'art',
    orgName: 'UKM Seni',
    date: '2026-12-23',
    start: '10:00',
    end: null,
  },
]

// Info irisan hanya bila kedua sisi punya jam mulai dan selesai.
export function programOverlaps(
  date: string,
  start: string | null,
  end: string | null,
): OtherProgramSession[] {
  if (!start || !end) return []
  const a = parseTimeToMinutes(start)
  const b = parseTimeToMinutes(end)
  if (a === null || b === null || b <= a) return []
  return otherProgramSessions.filter((s) => {
    if (s.date !== date || !s.start || !s.end) return false
    const c = parseTimeToMinutes(s.start)
    const d = parseTimeToMinutes(s.end)
    return c !== null && d !== null && intervalsOverlapHalfOpen(a, b, c, d)
  })
}

// Akhir sesi dari teks jadwal seperti "19 Desember 2026 · 09.00–11.00".
// Jam selesai dipakai bila ada; bila tidak, sesi berakhir saat hari berikutnya dimulai (WIB).
export function sessionEndsAt(when: string): string | null {
  const [datePart, timePart] = when.split(/\s*·\s*/)
  const isoDate = parseDisplayDate(datePart.trim())
  if (!isoDate) return null
  const time = timePart ? parseDisplayTime(timePart.trim()) : null
  return wibLocalToInstant(time ? `${isoDate}T${time.end}` : `${addDays(isoDate, 1)}T00:00`)
}

export function executedBlockReason(when: string, now: Date): string | null {
  const endsAt = sessionEndsAt(when)
  if (!endsAt) return 'Tanggal sesi belum pasti'
  return Date.parse(endsAt) > now.getTime() ? 'Sesi belum selesai' : null
}

export const BOARD_START = '08:00'
export const BOARD_END = '17:00'
const MIN_FREE_MINUTES = 60

export type FreeSlot = { start: string; end: string }

function formatMinutes(total: number): string {
  return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`
}

// Celah kosong (>= 1 jam) pada jam layanan untuk satu ruangan dan tanggal.
// Ruangan yang ditutup seharian mengembalikan daftar kosong dan closed = true.
export function freeSlotsFor(
  room: RoomId,
  date: string,
  dayStart: string = BOARD_START,
  dayEnd: string = BOARD_END,
): { closed: boolean; slots: FreeSlot[] } {
  const from = parseTimeToMinutes(dayStart) ?? 8 * 60
  const to = parseTimeToMinutes(dayEnd) ?? 17 * 60
  if (closureFor(room, date, from, to)) return { closed: true, slots: [] }

  const busy = overlappingUsages(room, date, from, to)
    .map((s) => [parseTimeToMinutes(s.start) ?? from, parseTimeToMinutes(s.end) ?? to] as const)
    .sort((a, b) => a[0] - b[0])

  const slots: FreeSlot[] = []
  let cursor = from
  for (const [start, end] of busy) {
    if (start - cursor >= MIN_FREE_MINUTES) {
      slots.push({ start: formatMinutes(cursor), end: formatMinutes(start) })
    }
    cursor = Math.max(cursor, end)
  }
  if (to - cursor >= MIN_FREE_MINUTES) {
    slots.push({ start: formatMinutes(cursor), end: formatMinutes(to) })
  }
  return { closed: false, slots }
}

const DAY_END_MINUTES = 24 * 60

// Jam selesai lebih kecil dari jam mulai berarti lewat tengah malam: satu catatan dua tanggal.
export function isOvernight(startMin: number, endMin: number): boolean {
  return endMin < startMin
}

export function slotSegments(
  date: string,
  startMin: number,
  endMin: number,
): { date: string; startMin: number; endMin: number }[] {
  if (!isOvernight(startMin, endMin)) return [{ date, startMin, endMin }]
  return [
    { date, startMin, endMin: DAY_END_MINUTES },
    { date: addDays(date, 1), startMin: 0, endMin },
  ]
}

// Satu pemeriksa slot untuk form, papan, dan pencari ruangan kosong.
export function checkRoomSlot(
  room: RoomId,
  date: string,
  startMin: number,
  endMin: number,
  excludeId?: string,
): { closure: Closure | undefined; overlaps: ScheduledUsage[] } {
  const segments = slotSegments(date, startMin, endMin)
  const closure = segments
    .map((s) => closureFor(room, s.date, s.startMin, s.endMin))
    .find((c) => c !== undefined)
  const overlaps = segments.flatMap((s) =>
    overlappingUsages(room, s.date, s.startMin, s.endMin, excludeId),
  )
  return { closure, overlaps }
}

export type RoomFinderStatus = 'free' | 'shared' | 'blocked'

export type RoomFinderResult = {
  room: RoomId
  status: RoomFinderStatus
  reason: string
  overlaps: ScheduledUsage[]
}

export type RoomFinderOutcome =
  { valid: false; error: string } | { valid: true; overnight: boolean; results: RoomFinderResult[] }

export const FINDER_ROOMS: RoomId[] = ROOM_IDS

export function findRooms(date: string, start: string, end: string): RoomFinderOutcome {
  const startMin = parseTimeToMinutes(start)
  const endMin = parseTimeToMinutes(end)
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return { valid: false, error: 'Pilih tanggal dulu.' }
  if (startMin === null || endMin === null)
    return { valid: false, error: 'Isi jam mulai dan selesai.' }
  if (startMin === endMin) {
    return { valid: false, error: 'Jam selesai tidak boleh sama dengan jam mulai.' }
  }

  const results = FINDER_ROOMS.map((room): RoomFinderResult => {
    const { closure, overlaps } = checkRoomSlot(room, date, startMin, endMin)
    if (closure) {
      return { room, status: 'blocked', reason: closure.label, overlaps: [] }
    }
    const approved = overlaps.find((o) => o.usage.status === 'approved')
    if (approved) {
      return {
        room,
        status: 'blocked',
        reason: `Izin disetujui untuk ${approved.orgName}: ${approved.usage.title}.`,
        overlaps,
      }
    }
    if (overlaps.length > 0) {
      const first = overlaps[0]
      return {
        room,
        status: 'shared',
        reason: `Bareng rencana ${first.orgName}: ${first.usage.title} (${first.start.replace(':', '.')}–${first.end.replace(':', '.')} WIB).`,
        overlaps,
      }
    }
    return { room, status: 'free', reason: 'Belum ada catatan pada jam ini.', overlaps: [] }
  })
  return { valid: true, overnight: isOvernight(startMin, endMin), results }
}
