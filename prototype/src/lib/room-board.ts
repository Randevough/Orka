import { closureFor, freeSlotsFor, overlappingUsages } from './schedule-source.ts'
import type { Closure, FreeSlot, ScheduledUsage } from './schedule-source.ts'
import { getAppNow, wibParts } from './clock.ts'
import { parseTimeToMinutes } from './months.ts'
import type { RoomId } from '../room-catalog.ts'

// Papan ruangan membaca jam layanan 08.00-17.00 dalam sembilan jam.
export const BOARD_FROM_MIN = 8 * 60
export const BOARD_TO_MIN = 17 * 60
export const BOARD_SPAN_MIN = BOARD_TO_MIN - BOARD_FROM_MIN
export const BOARD_HOURS = [8, 9, 10, 11, 12, 13, 14, 15, 16]

export type BoardBar = {
  scheduled: ScheduledUsage
  startMin: number
  endMin: number
  lane: number
}

export type RoomDay = {
  room: RoomId
  date: string
  closure: Closure | null
  closureFrom: number
  closureTo: number
  usages: ScheduledUsage[]
  bars: BoardBar[]
  lanes: number
  affected: number
  free: FreeSlot[]
  freeMinutes: number
  state: 'closed' | 'full' | 'open'
}

// Menit sekarang (WIB) menurut jam aplikasi.
export function nowMinute(): number {
  const parts = wibParts(getAppNow().toISOString())
  return Number(parts.hh) * 60 + Number(parts.mm)
}

export function percentOf(minute: number): number {
  const clamped = Math.min(Math.max(minute, BOARD_FROM_MIN), BOARD_TO_MIN)
  return ((clamped - BOARD_FROM_MIN) / BOARD_SPAN_MIN) * 100
}

// Bar yang bertumpuk pada ruangan yang sama dipindah ke lajur lain agar tidak saling menutupi.
export function assignLanes(items: Omit<BoardBar, 'lane'>[]): { bars: BoardBar[]; lanes: number } {
  const laneEnds: number[] = []
  const bars = items.map((item) => {
    let lane = laneEnds.findIndex((end) => end <= item.startMin)
    if (lane === -1) {
      lane = laneEnds.length
      laneEnds.push(item.endMin)
    } else {
      laneEnds[lane] = item.endMin
    }
    return { ...item, lane }
  })
  return { bars, lanes: Math.max(laneEnds.length, 1) }
}

export function roomDay(room: RoomId, date: string): RoomDay {
  const closure = closureFor(room, date, BOARD_FROM_MIN, BOARD_TO_MIN) ?? null
  const scheduled = overlappingUsages(room, date, BOARD_FROM_MIN, BOARD_TO_MIN)
    .map((item) => ({
      scheduled: item,
      startMin: Math.max(parseTimeToMinutes(item.start) ?? BOARD_FROM_MIN, BOARD_FROM_MIN),
      endMin: Math.min(parseTimeToMinutes(item.end) ?? BOARD_TO_MIN, BOARD_TO_MIN),
    }))
    .sort((a, b) => a.startMin - b.startMin || a.endMin - b.endMin)

  const { closed, slots } = freeSlotsFor(room, date)
  const closureStart = closure ? (parseTimeToMinutes(closure.start) ?? BOARD_FROM_MIN) : 0
  const closureEnd = closure
    ? closure.end === '24:00'
      ? 24 * 60
      : (parseTimeToMinutes(closure.end) ?? BOARD_TO_MIN)
    : 0
  const freeMinutes = slots.reduce(
    (sum, slot) =>
      sum + ((parseTimeToMinutes(slot.end) ?? 0) - (parseTimeToMinutes(slot.start) ?? 0)),
    0,
  )
  const { bars, lanes } = closed ? { bars: [], lanes: 1 } : assignLanes(scheduled)
  return {
    room,
    date,
    closure,
    closureFrom: Math.max(closureStart, BOARD_FROM_MIN),
    closureTo: Math.min(closureEnd, BOARD_TO_MIN),
    usages: scheduled.map((item) => item.scheduled),
    bars,
    lanes,
    affected: closed ? scheduled.length : 0,
    free: slots,
    freeMinutes,
    state: closed ? 'closed' : slots.length === 0 ? 'full' : 'open',
  }
}

// "5 j", "2,5 j": jam kosong dalam bahasa sehari-hari.
export function formatFree(minutes: number): string {
  const hours = minutes / 60
  return `${Number.isInteger(hours) ? hours : String(hours).replace('.', ',')} j`
}

// Sembilan segmen jam untuk kartu ringkas: kosong, terpakai, atau ditutup.
export type HourState = 'free' | 'busy' | 'closed'

export function hourStates(day: RoomDay): HourState[] {
  return BOARD_HOURS.map((hour) => {
    if (day.state === 'closed') return 'closed'
    const from = hour * 60
    const to = from + 60
    return day.bars.some((bar) => bar.startMin < to && bar.endMin > from) ? 'busy' : 'free'
  })
}
