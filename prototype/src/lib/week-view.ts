import { addDays, formatLongDate, weekdayLong, weekdayShort } from './clock.ts'
import { allScheduled, closuresOnDate } from './schedule-source.ts'
import type { Closure, ScheduledUsage } from './schedule-source.ts'
import { parseTimeToMinutes } from './months.ts'
import { BOARD_FROM_MIN, BOARD_TO_MIN, assignLanes } from './room-board.ts'
import type { BoardBar } from './room-board.ts'

export const VISIBLE_STATUSES = new Set(['planned', 'pending', 'approved'])

export type WeekDay = {
  iso: string
  weekday: string
  weekdayLong: string
  dayNumber: number
  label: string
  today: boolean
  items: ScheduledUsage[]
  bars: BoardBar[]
  lanes: number
  closures: Closure[]
}

// Kegiatan satu hari diletakkan di lajur agar tidak saling menutupi pada sumbu 08.00-17.00.
export function dayBars(items: ScheduledUsage[]): { bars: BoardBar[]; lanes: number } {
  return assignLanes(
    items
      .map((scheduled) => {
        const startMin = Math.min(
          Math.max(parseTimeToMinutes(scheduled.start) ?? BOARD_FROM_MIN, BOARD_FROM_MIN),
          BOARD_TO_MIN,
        )
        const endMin = Math.min(
          Math.max(parseTimeToMinutes(scheduled.end) ?? BOARD_TO_MIN, startMin),
          BOARD_TO_MIN,
        )
        return { scheduled, startMin, endMin }
      })
      .sort((a, b) => a.startMin - b.startMin || a.endMin - b.endMin),
  )
}

// Tujuh hari berturut-turut mulai dari `start`, lengkap dengan kegiatan dan penutupan per hari.
export function buildWeek(start: string, today: string): WeekDay[] {
  const scheduled = allScheduled().filter((s) => VISIBLE_STATUSES.has(s.usage.status))
  return Array.from({ length: 7 }, (_, index) => {
    const iso = addDays(start, index)
    const items = scheduled
      .filter((s) => s.isoDate === iso)
      .sort((a, b) => a.start.localeCompare(b.start) || a.usage.id.localeCompare(b.usage.id))
    const { bars, lanes } = dayBars(items)
    return {
      iso,
      weekday: weekdayShort(iso),
      weekdayLong: weekdayLong(iso),
      dayNumber: Number(iso.slice(8, 10)),
      label: `${weekdayLong(iso)} ${formatLongDate(iso)}`,
      today: iso === today,
      items,
      bars,
      lanes,
      closures: closuresOnDate(iso),
    }
  })
}

export function weekSummary(days: WeekDay[]): {
  activities: number
  rooms: number
  closures: number
} {
  const rooms = new Set<string>()
  const closures = new Set<Closure>()
  let activities = 0
  for (const day of days) {
    activities += day.items.length
    for (const item of day.items) rooms.add(item.usage.room)
    for (const closure of day.closures) closures.add(closure)
  }
  return { activities, rooms: rooms.size, closures: closures.size }
}

export function summaryLine(label: string, days: WeekDay[]): string {
  const { activities, rooms, closures } = weekSummary(days)
  const parts = [label, `${activities} kegiatan`, `${rooms} ruangan terpakai`]
  if (closures > 0) parts.push(`${closures} penutupan`)
  return parts.join(' · ')
}

export function dayAriaLabel(day: WeekDay): string {
  const parts = [day.label]
  if (day.today) parts.push('hari ini')
  parts.push(day.items.length === 0 ? 'tidak ada kegiatan' : `${day.items.length} kegiatan`)
  if (day.closures.length > 0) parts.push(`${day.closures.length} penutupan`)
  return parts.join(', ')
}
