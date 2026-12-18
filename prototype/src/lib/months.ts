import { months } from '../fixtures.ts'

export type MonthRouteInfo = {
  param: string
  period: '2026/2027' | '2025/2026'
  index: number
  name: string
  year: string
}

const MONTH_NUMBER_BY_NAME: Record<string, string> = {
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

export const activePeriodMonths: MonthRouteInfo[] = months.map((m, index) => ({
  param: `${m.year}-${MONTH_NUMBER_BY_NAME[m.name]}`,
  period: '2026/2027',
  index,
  name: m.name,
  year: m.year,
}))

export const archivePeriodMonths: MonthRouteInfo[] = months.map((m, index) => {
  const prevYear = String(Number(m.year) - 1)
  return {
    param: `${prevYear}-${MONTH_NUMBER_BY_NAME[m.name]}`,
    period: '2025/2026',
    index,
    name: m.name,
    year: prevYear,
  }
})

const MONTH_MAP = new Map<string, MonthRouteInfo>(
  [...activePeriodMonths, ...archivePeriodMonths].map((entry) => [entry.param, entry]),
)

export function getMonthParam(period: string, index: number): string {
  const list = period === '2025/2026' ? archivePeriodMonths : activePeriodMonths
  return list[index]?.param ?? activePeriodMonths[0].param
}

export function resolveMonthParam(param: string | undefined): MonthRouteInfo | null {
  if (!param || !/^\d{4}-(0[1-9]|1[0-2])$/.test(param)) return null
  return MONTH_MAP.get(param) ?? null
}

/**
 * Konversi HH:MM ke menit sejak 00:00 untuk pengecekan interval setengah terbuka [mulai, selesai).
 */
export function parseTimeToMinutes(value: string): number | null {
  const match = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(value.trim())
  if (!match) return null
  return Number(match[1]) * 60 + Number(match[2])
}

export function intervalsOverlapHalfOpen(
  startA: number,
  endA: number,
  startB: number,
  endB: number,
): boolean {
  return startA < endB && startB < endA
}
