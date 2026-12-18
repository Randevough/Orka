// Satu waktu acuan untuk seluruh aplikasi. Prototipe tidak membaca jam sistem:
// "hari ini" selalu 18 Des 2026 08.00 WIB, kecuali ditimpa lewat ?dev=1&now=YYYY-MM-DD[THH:mm].
export const APP_NOW_ISO = '2026-12-18T08:00:00+07:00'

const WIB_OFFSET_MS = 7 * 60 * 60 * 1000
const DAY_MS = 24 * 60 * 60 * 1000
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

function readNowOverride(): Date | null {
  if (typeof window === 'undefined') return null
  const params = new URLSearchParams(window.location.search)
  const raw = params.get('now')
  if (params.get('dev') !== '1' || !raw) return null
  const value = /^\d{4}-\d{2}-\d{2}$/.test(raw) ? `${raw}T08:00` : raw
  const parsed = new Date(`${value}${/[zZ]|[+-]\d{2}:?\d{2}$/.test(value) ? '' : '+07:00'}`)
  return Number.isNaN(parsed.getTime()) ? null : parsed
}

export function getAppNow(): Date {
  return readNowOverride() ?? new Date(APP_NOW_ISO)
}

// Tanggal kalender WIB (YYYY-MM-DD) dari sebuah instan.
export function toWibDate(instant: Date): string {
  return new Date(instant.getTime() + WIB_OFFSET_MS).toISOString().slice(0, 10)
}

export function appToday(): string {
  return toWibDate(getAppNow())
}

export function appMonthParam(): string {
  return appToday().slice(0, 7)
}

// Indeks bulan dalam tahun akademik yang dimulai September (Sep = 0, Des = 3).
export function appAcademicMonthIndex(): number {
  const month = Number(appToday().slice(5, 7))
  return (month - 9 + 12) % 12
}

export function addDays(isoDate: string, days: number): string {
  return new Date(Date.parse(`${isoDate}T00:00:00Z`) + days * DAY_MS).toISOString().slice(0, 10)
}

// Senin dari pekan yang memuat isoDate.
export function weekStartOf(isoDate: string): string {
  const weekday = new Date(`${isoDate}T00:00:00Z`).getUTCDay()
  return addDays(isoDate, -((weekday + 6) % 7))
}

export function formatShortDate(isoDate: string): string {
  const [year, month, day] = isoDate.split('-').map(Number)
  return `${day} ${MONTHS_SHORT[month - 1]} ${year}`
}

//: "14–20 Des 2026" atau "28 Des 2026–3 Jan 2027".
export function formatWeekLabel(weekStart: string): string {
  const end = addDays(weekStart, 6)
  const [sy, sm, sd] = weekStart.split('-').map(Number)
  const [ey, em, ed] = end.split('-').map(Number)
  if (sy === ey && sm === em) return `${sd}–${ed} ${MONTHS_SHORT[em - 1]} ${ey}`
  if (sy === ey) return `${sd} ${MONTHS_SHORT[sm - 1]}–${ed} ${MONTHS_SHORT[em - 1]} ${ey}`
  return `${sd} ${MONTHS_SHORT[sm - 1]} ${sy}–${ed} ${MONTHS_SHORT[em - 1]} ${ey}`
}

export function instantFromMs(ms: number): string {
  return new Date(ms).toISOString()
}

// Tanggal-jam WIB dari sebuah instan: hari (0 = Minggu), tanggal, bulan (0-11), jam, menit.
export function wibParts(instant: string) {
  const shifted = new Date(Date.parse(instant) + WIB_OFFSET_MS)
  return {
    weekday: shifted.getUTCDay(),
    day: shifted.getUTCDate(),
    month: shifted.getUTCMonth(),
    hh: String(shifted.getUTCHours()).padStart(2, '0'),
    mm: String(shifted.getUTCMinutes()).padStart(2, '0'),
  }
}

// Hari dalam seminggu dengan Senin = 1 … Minggu = 7.
export function isoWeekday(isoDate: string): number {
  return ((new Date(`${isoDate}T00:00:00Z`).getUTCDay() + 6) % 7) + 1
}

// "2026-12-22T15:00" (waktu dinding WIB) menjadi instan UTC.
export function wibLocalToInstant(local: string): string {
  return instantFromMs(Date.parse(`${local.length === 16 ? `${local}:00` : local}+07:00`))
}
