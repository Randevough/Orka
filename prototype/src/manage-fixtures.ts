import { reviewPrograms } from './timeline-scenarios.ts'
import { usageExamples } from './room-fixtures.ts'
import type { RoomUsage } from './room-fixtures.ts'

export type { AccountPreview } from './lib/contracts.ts'
export const managedPrograms = [
  { program: reviewPrograms.closure, editable: true },
  { program: reviewPrograms.revised, editable: true },
  { program: reviewPrograms.partial, editable: false },
  { program: reviewPrograms.cross, editable: false },
]
export const managedUsages: {
  usage: RoomUsage
  confirmable: boolean
  reportable: boolean
  cancellable: boolean
  deadline: string
  expiresAt: string | null
  version: number
}[] = [
  {
    usage: { ...usageExamples[1], draft: { start: '2026-12-16T13:00', end: '2026-12-16T15:00' } },
    confirmable: false,
    reportable: true,
    cancellable: true,
    deadline: 'Menunggu hasil cek Admin utama',
    expiresAt: null,
    version: 1,
  },
  {
    usage: { ...usageExamples[3], draft: { start: '2026-12-19T08:00', end: '2026-12-19T12:00' } },
    confirmable: false,
    reportable: false,
    cancellable: true,
    deadline: 'Izin disetujui tidak mengikuti kedaluwarsa 7 hari',
    expiresAt: null,
    version: 1,
  },
  {
    usage: { ...usageExamples[5], draft: { start: '2026-12-22T13:00', end: '2026-12-22T15:00' } },
    confirmable: true,
    reportable: true,
    cancellable: true,
    deadline: '',
    expiresAt: '2026-12-21T01:30:00.000Z',
    version: 1,
  },
  {
    usage: {
      id: 'hima-evaluasi',
      title: 'Rapat evaluasi panitia',
      room: 'rapat',
      org: 'hima',
      day: 'Rabu, 23 Desember',
      date: '23 Desember 2026',
      time: '10.00–12.00',
      status: 'planned',
      updated: '17 Desember 2026 · 17.00',
      draft: { start: '2026-12-23T10:00', end: '2026-12-23T12:00' },
      note: 'Belum diajukan ke kampus.',
    },
    confirmable: true,
    reportable: true,
    cancellable: true,
    deadline: '',
    expiresAt: '2026-12-20T10:00:00.000Z',
    version: 1,
  },
  {
    usage: {
      id: 'hima-expired',
      title: 'Koordinasi persiapan semester',
      room: 'rapat',
      org: 'hima',
      day: 'Jumat, 25 Desember',
      date: '25 Desember 2026',
      time: '09.00–11.00',
      status: 'cancelled',
      updated: '16 Desember 2026 · 10.00',
      note: 'Dibatalkan karena tidak diperbarui selama 7 hari. Buat rencana baru jika masih diperlukan.',
    },
    confirmable: false,
    reportable: false,
    cancellable: false,
    deadline: 'Batas konfirmasi terlewati · catatan tidak dipulihkan',
    expiresAt: null,
    version: 1,
  },
]
export const managedHistory = [
  {
    date: '17 Desember 2026 · 14.00',
    actor: 'BEM',
    title: 'Informasi aula tidak tersedia',
    detail:
      'Pemakaian sesi 2 Lokakarya tiga sesi perlu penyesuaian. Status izin lama tetap tercatat.',
  },
  {
    date: '16 Desember 2026 · 10.00',
    actor: 'Sistem',
    title: 'Rencana dibatalkan karena kedaluwarsa',
    detail: 'Koordinasi persiapan semester tidak diperbarui selama 7 hari.',
  },
  {
    date: '14 Desember 2026 · 09.30',
    actor: 'Akun resmi Hima A',
    title: 'Laporan izin masuk peninjauan',
    detail: 'Koordinasi panitia tetap berstatus menunggu keputusan selama klarifikasi berlangsung.',
  },
  {
    date: '10 Desember 2026 · 11.00',
    actor: 'Akun resmi Hima A',
    title: 'Jadwal pengabdian direvisi',
    detail: 'Pelaksanaan berpindah ke 12 Desember. Awal pengerjaan tetap dipertahankan.',
  },
]
