import type { OrgId } from './components/organizations-data'
import type { RoomUsage } from './room-fixtures'
import { usageExamples } from './room-fixtures.ts'
import { ROOMS } from './room-catalog.ts'
import type { RoomId } from './room-catalog.ts'

export type PlatformOrg = {
  id: OrgId
  name: string
  status: 'pending' | 'active' | 'revoked'
  updated: string
  consent: boolean
}
export const platformOrganizations: PlatformOrg[] = [
  {
    id: 'himab',
    name: 'Hima B',
    status: 'pending',
    updated: '17 Desember 2026 · 09.00',
    consent: false,
  },
  {
    id: 'art',
    name: 'UKM Seni',
    status: 'pending',
    updated: '16 Desember 2026 · 15.30',
    consent: false,
  },
  {
    id: 'hima',
    name: 'Hima A',
    status: 'active',
    updated: '13 Desember 2026 · 10.00',
    consent: true,
  },
  {
    id: 'bem',
    name: 'BEM',
    status: 'active',
    updated: '10 Desember 2026 · 09.00',
    consent: true,
  },
  {
    id: 'sport',
    name: 'UKM Olahraga',
    status: 'revoked',
    updated: '15 Desember 2026 · 11.00',
    consent: false,
  },
]
export const accountStatus = {
  pending: { label: 'Menunggu verifikasi', tone: 'warning' },
  active: { label: 'Akun terverifikasi', tone: 'success' },
  revoked: { label: 'Akses dicabut', tone: 'danger' },
}
// Indeks filter disiapkan untuk review, bukan query ke direktori akun.
export const organizationViews: Record<string, number[]> = {
  all: [0, 1, 2, 3, 4],
  pending: [0, 1],
  active: [2, 3],
  revoked: [4],
}
export type PlatformRoom = {
  id: string
  name: string
  location: string
  active: boolean
  closure?: string
}
const platformClosures: Partial<Record<RoomId, string>> = {
  aula: '18–20 Desember 2026 · perawatan',
  'lab-komputer': '21–22 Desember 2026 · pembaruan perangkat',
  'studio-musik': '23 Desember 2026 · perbaikan peredam suara',
}
export const platformRooms: PlatformRoom[] = ROOMS.map((room) => ({
  id: room.id,
  name: room.name,
  location: room.location,
  active: true,
  closure: platformClosures[room.id],
}))
export type PlatformPeriod = {
  id: string
  name: string
  start: string
  end: string
  status: 'active' | 'draft' | 'archived'
}
export const platformPeriods: PlatformPeriod[] = [
  { id: '2026', name: '2026 / 2027', start: '2026-09', end: '2027-08', status: 'active' },
  { id: '2027', name: '2027 / 2028', start: '2027-09', end: '2028-08', status: 'draft' },
  { id: '2025', name: '2025 / 2026', start: '2025-09', end: '2026-08', status: 'archived' },
]
export const disputeUsages: RoomUsage[] = [
  usageExamples[1],
  {
    id: 'bem-dispute-example',
    title: 'Koordinasi forum bersama',
    room: 'rapat',
    org: 'bem',
    day: 'Rabu, 16 Desember',
    date: '16 Desember 2026',
    time: '13.00–15.00',
    status: 'approved',
    updated: '14 Desember 2026 · 08.30',
  },
]
export const archivedPrograms = [
  { name: 'Forum awal kepengurusan', owner: 'BEM', when: '12 Oktober 2025 · 09.00–12.00' },
  {
    name: 'Kelas berbagi mahasiswa',
    owner: 'Hima A',
    when: '14 Februari 2026 · 13.00–16.00',
  },
]
export const archivedUsages = [
  {
    name: 'Aula · Forum awal kepengurusan',
    owner: 'BEM',
    when: '12 Oktober 2025 · 08.00–13.00',
    status: 'Disetujui · laporan pengurus pada periode tersebut',
  },
]
export const platformHistory = [
  {
    date: '17 Desember 2026 · 14.00',
    actor: 'Admin utama',
    title: 'Informasi penutupan aula dicatat',
    detail:
      'Dua pemakaian pada 18–20 Desember perlu ditindaklanjuti pengurus. Status izin tidak otomatis diubah.',
  },
  {
    date: '17 Desember 2026 · 09.00',
    actor: 'Akun resmi Hima B',
    title: 'Akun resmi menunggu verifikasi',
    detail: 'Belum memperoleh hak pengelolaan ormawa.',
  },
  {
    date: '15 Desember 2026 · 11.00',
    actor: 'Admin utama',
    title: 'Akses akun ormawa dicabut',
    detail: 'Catatan UKM Olahraga tetap dipertahankan.',
  },
  {
    date: '14 Desember 2026 · 09.30',
    actor: 'Akun resmi Hima A',
    title: 'Laporan izin bertentangan diterima',
    detail: 'Status sebelumnya dipertahankan sambil menunggu klarifikasi kampus.',
  },
]
