import { addDays, formatLongDate, weekdayLong, weekdayShort } from './clock.ts'
import { allScheduled, closuresOnDate } from './schedule-source.ts'
import type { Closure, ScheduledUsage } from './schedule-source.ts'
import { parseTimeToMinutes } from './months.ts'

export const VISIBLE_STATUSES = new Set(['planned', 'pending', 'approved'])

export type WeekDay = {
  iso: string
  weekday: string
  weekdayLong: string
  dayNumber: number
  label: string
  today: boolean
  items: ScheduledUsage[]
  closures: Closure[]
}

// Tujuh hari berturut-turut mulai dari `start`, lengkap dengan kegiatan dan penutupan per hari.
export function buildWeek(start: string, today: string): WeekDay[] {
  const scheduled = allScheduled().filter((s) => VISIBLE_STATUSES.has(s.usage.status))
  return Array.from({ length: 7 }, (_, index) => {
    const iso = addDays(start, index)
    const items = scheduled
      .filter((s) => s.isoDate === iso)
      .sort((a, b) => a.start.localeCompare(b.start) || a.usage.id.localeCompare(b.usage.id))
    return {
      iso,
      weekday: weekdayShort(iso),
      weekdayLong: weekdayLong(iso),
      dayNumber: Number(iso.slice(8, 10)),
      label: `${weekdayLong(iso)} ${formatLongDate(iso)}`,
      today: iso === today,
      items,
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

// Posisi dan lebar bar jam dalam persen terhadap rentang 08.00-17.00.
const BAR_FROM = 8 * 60
const BAR_SPAN = 9 * 60

export function spanPercent(start: string, end: string): { left: number; width: number } {
  const from = Math.min(
    Math.max(parseTimeToMinutes(start) ?? BAR_FROM, BAR_FROM),
    BAR_FROM + BAR_SPAN,
  )
  const to = Math.min(Math.max(parseTimeToMinutes(end) ?? from, from), BAR_FROM + BAR_SPAN)
  return {
    left: ((from - BAR_FROM) / BAR_SPAN) * 100,
    width: Math.max(((to - from) / BAR_SPAN) * 100, 2),
  }
}
