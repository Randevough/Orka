import { HISTORICAL_MARKER } from '../../lib/permit-conflict'

export const activeDisputeReports = [
  {
    reportId: 'rep-bem-1',
    orgName: 'BEM',
    reportedLabel: '12 Des 2026',
    slotLabel: 'Ruang Rapat Ormawa · 16 Des 2026 · 13.00–15.00 WIB · Disetujui',
  },
  {
    reportId: 'rep-hima-1',
    orgName: 'Hima A',
    reportedLabel: '14 Des 2026',
    slotLabel: 'Ruang Rapat Ormawa · 16 Des 2026 · 13.00–15.00 WIB · Disetujui',
  },
] as const

// Laporan yang masuk setelah acara selesai: hanya dicatat, tanpa blokir slot atau peninjauan aktif.
export const lateReportEntries = [
  {
    date: '17 Des 2026',
    actor: 'Sistem',
    title: `Izin bentrok · Aula Utama 12 Des 2026 · ${HISTORICAL_MARKER}`,
    detail:
      'UKM Seni dan Hima B sama-sama melaporkan izin Aula Utama 12 Desember setelah acara selesai. Tidak ada slot yang diblokir dan tidak ada konfirmasi 168 jam.',
  },
]
