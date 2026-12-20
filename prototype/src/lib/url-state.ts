import { ROOM_IDS } from '../room-catalog.ts'
import { addDays } from './clock.ts'

// Status tampilan yang aman dibagikan: hanya filter, periode, dan tampilan. Tanpa data akun.
export const VIEW_VALUES = ['setahun', 'bulan', 'timeline'] as const
export type CalendarView = (typeof VIEW_VALUES)[number]

export const ORG_FILTER_VALUES = ['all', 'hima'] as const
export const ROOM_FILTER_VALUES = ['all', ...ROOM_IDS] as const

// Nilai di luar daftar izin kembali ke bawaan, tidak pernah dilempar sebagai galat.
export function pickParam<T extends string>(
  raw: string | null,
  allowed: readonly T[],
  fallback: T,
): T {
  return allowed.find((value) => value === raw) ?? fallback
}

// Mengembalikan salinan params dengan nilai bawaan dibuang agar tautan tetap pendek.
export function withParams(
  current: URLSearchParams,
  updates: Record<string, string | null>,
  defaults: Record<string, string> = {},
): URLSearchParams {
  const next = new URLSearchParams(current)
  for (const [key, value] of Object.entries(updates)) {
    if (value === null || value === defaults[key]) next.delete(key)
    else next.set(key, value)
  }
  return next
}

// Hanya kunci tampilan publik yang ikut ke tautan bagikan; kunci lain (mis. dev) dibuang.
// Tanggal kalender nyata (YYYY-MM-DD) tanpa Date, agar 2026-99-99 atau 2026-02-31 ditolak.
function isRealDate(value: string): boolean {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value)
  if (!match) return false
  const year = Number(match[1])
  const month = Number(match[2])
  const day = Number(match[3])
  if (month < 1 || month > 12 || day < 1) return false
  const leap = (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0
  const days = [31, leap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]
  return day <= days[month - 1]
}

const SHAREABLE_VALIDATORS = {
  ormawa: (value: string) => (ORG_FILTER_VALUES as readonly string[]).includes(value),
  ruangan: (value: string) => (ROOM_FILTER_VALUES as readonly string[]).includes(value),
  minggu: isRealDate,
  bulan: (value: string) => /^\d{4}-(0[1-9]|1[0-2])$/.test(value),
  hari: isRealDate,
  tampilan: (value: string) => (VIEW_VALUES as readonly string[]).includes(value),
} as const

export function shareablePath(pathname: string, search: string): string {
  const source = new URLSearchParams(search)
  const clean = new URLSearchParams()
  for (const [key, isValid] of Object.entries(SHAREABLE_VALIDATORS)) {
    const value = source.get(key)
    if (value && isValid(value)) clean.set(key, value)
  }
  // Hari harus jatuh dalam pekan yang dipilih; tanpa minggu, cukup tanggal nyata.
  const week = clean.get('minggu')
  const day = clean.get('hari')
  if (week && day && (day < week || day > addDays(week, 6))) clean.delete('hari')
  const query = clean.toString()
  return query ? `${pathname}?${query}` : pathname
}
