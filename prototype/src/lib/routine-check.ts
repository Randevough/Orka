import type {
  ConfirmAllOffer,
  ConfirmationItem,
  Instant,
  PilotSettings,
  RoutineCampusCheck,
  UsageState,
} from './contracts'
import { addDays, instantFromMs, isoWeekday, toWibDate, wibParts } from './clock'

const WIB_OFFSET_MS = 7 * 60 * 60 * 1000
const HOURS_168_MS = 168 * 60 * 60 * 1000
const DAY_NAMES = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab']
const DAY_NAMES_LONG = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu']
const MONTHS_SHORT = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'Mei',
  'Jun',
  'Jul',
  'Agu',
  'Sep',
  'Okt',
  'Nov',
  'Des',
]

export type ConfirmableUsage = {
  usageId: string
  version: number
  status: UsageState['status']
  expiresAt: Instant | null
  endsAt: Instant
  own: boolean
  inActivePeriod: boolean
  kind: 'usage' | 'proker'
}

// Kemunculan mingguan pertama yang benar-benar setelah `now`.
export function nextRoutineCheckAt(setting: RoutineCampusCheck | null, now: Date): Instant | null {
  if (!setting) return null
  const [hour, minute] = setting.localTime.split(':').map(Number)
  const today = toWibDate(now)
  const todayWeekday = isoWeekday(today)
  for (let offset = 0; offset <= 7; offset += 1) {
    if (((todayWeekday - 1 + offset) % 7) + 1 !== setting.weekday) continue
    const date = addDays(today, offset)
    const at = Date.parse(`${date}T00:00:00Z`) + (hour * 60 + minute) * 60000 - WIB_OFFSET_MS
    if (at > now.getTime()) return instantFromMs(at)
  }
  return null
}

export function confirmAllOffer(
  settings: PilotSettings,
  usages: readonly ConfirmableUsage[],
  now: Date,
): ConfirmAllOffer {
  const nextCheckAt = nextRoutineCheckAt(settings.routineCampusCheck, now)
  if (!nextCheckAt) return { nextCheckAt: null, items: [] }
  const items = usages
    .filter(
      (u) =>
        u.own &&
        u.inActivePeriod &&
        u.kind === 'usage' &&
        (u.status === 'planned' || u.status === 'pending') &&
        u.expiresAt !== null &&
        Date.parse(u.endsAt) > now.getTime() &&
        Date.parse(u.expiresAt) > now.getTime() &&
        Date.parse(u.expiresAt) <= Date.parse(nextCheckAt),
    )
    .map((u) => ({
      usageId: u.usageId,
      expectedVersion: u.version,
      expiresAt: u.expiresAt as Instant,
    }))
    .sort((a, b) => Date.parse(a.expiresAt) - Date.parse(b.expiresAt))
  return { nextCheckAt, items }
}

// Satu item: cek ulang kelayakan saat konfirmasi, lalu perpanjang 168 jam.
export function confirmOne(
  target: { usageId: string; expectedVersion: number },
  current: ConfirmableUsage | undefined,
  now: Date,
): ConfirmationItem {
  if (!current) return { usageId: target.usageId, outcome: 'unavailable' }
  if (current.version !== target.expectedVersion)
    return { usageId: target.usageId, outcome: 'stale' }
  if (current.expiresAt && Date.parse(current.expiresAt) <= now.getTime()) {
    return { usageId: target.usageId, outcome: 'expired' }
  }
  if (
    !current.own ||
    current.kind !== 'usage' ||
    (current.status !== 'planned' && current.status !== 'pending') ||
    Date.parse(current.endsAt) <= now.getTime()
  ) {
    return { usageId: target.usageId, outcome: 'ineligible' }
  }
  return {
    usageId: target.usageId,
    outcome: 'confirmed',
    usage: {
      usageId: current.usageId,
      version: current.version + 1,
      status: current.status,
      expiresAt: instantFromMs(now.getTime() + HOURS_168_MS),
      needsAdjustment: false,
      disputeId: null,
    },
  }
}

export function confirmAll(
  targets: readonly { usageId: string; expectedVersion: number }[],
  lookup: (usageId: string) => ConfirmableUsage | undefined,
  now: Date,
): ConfirmationItem[] {
  return targets.map((t) => confirmOne(t, lookup(t.usageId), now))
}

// "Batas Sen 21 Des 09.00 WIB"
export function formatDeadline(instant: Instant): string {
  const p = wibParts(instant)
  return `Batas ${DAY_NAMES[p.weekday]} ${p.day} ${MONTHS_SHORT[p.month]} ${p.hh}.${p.mm} WIB`
}

// "Senin 09.00 WIB"
export function formatRoutineCheck(setting: RoutineCampusCheck | null): string | null {
  if (!setting) return null
  return `${DAY_NAMES_LONG[setting.weekday % 7]} ${setting.localTime.replace(':', '.')} WIB`
}
