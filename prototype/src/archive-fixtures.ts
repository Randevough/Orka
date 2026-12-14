import type { MonthPreview } from './fixtures'
import type { RoomUsage } from './room-fixtures'
import type { ProgramDetail } from './timeline-types'

// Fixture arsip historis 2025/2026 (Q-06): hanya baca untuk publik & PIC.
export const archiveMonths: MonthPreview[] = [
  {
    name: 'September',
    year: '2025',
    count: 1,
    tentative: 0,
    events: [
      {
        name: 'Rapat kerja awal periode 2025/2026',
        org: 'BEM Contoh',
        when: '14 Sep 2025 · 09.00–12.00',
      },
    ],
  },
  {
    name: 'Oktober',
    year: '2025',
    count: 2,
    tentative: 0,
    events: [
      {
        name: 'Forum awal kepengurusan',
        org: 'BEM Contoh',
        when: '12 Okt 2025 · 09.00–12.00',
      },
      {
        name: 'Orientasi anggota baru',
        org: 'Hima A Contoh',
        when: '25 Okt 2025 · 08.00–15.00',
      },
    ],
  },
  { name: 'November', year: '2025', count: 0, tentative: 0, events: [] },
  {
    name: 'Desember',
    year: '2025',
    count: 1,
    tentative: 0,
    events: [
      {
        name: 'Evaluasi tengah periode',
        org: 'BEM Contoh + Hima A Contoh',
        when: '13 Des 2025 · 09.00–12.00',
      },
    ],
  },
  { name: 'Januari', year: '2026', count: 0, tentative: 0, events: [] },
  {
    name: 'Februari',
    year: '2026',
    count: 1,
    tentative: 0,
    events: [
      {
        name: 'Kelas berbagi mahasiswa',
        org: 'Hima A Contoh',
        when: '14 Feb 2026 · 13.00–16.00',
      },
    ],
  },
  { name: 'Maret', year: '2026', count: 0, tentative: 0, events: [] },
  {
    name: 'April',
    year: '2026',
    count: 1,
    tentative: 0,
    events: [
      {
        name: 'Pameran karya periode lalu',
        org: 'UKM Seni Contoh',
        when: '18 Apr 2026 · 10.00–16.00',
      },
    ],
  },
  { name: 'Mei', year: '2026', count: 0, tentative: 0, events: [] },
  {
    name: 'Juni',
    year: '2026',
    count: 1,
    tentative: 0,
    events: [
      {
        name: 'Laporan akhir kepengurusan',
        org: 'BEM Contoh',
        when: '20 Jun 2026 · 09.00–13.00',
      },
    ],
  },
  { name: 'Juli', year: '2026', count: 0, tentative: 0, events: [] },
  { name: 'Agustus', year: '2026', count: 0, tentative: 0, events: [] },
]

export const archiveRoomUsages: RoomUsage[] = [
  {
    id: 'arch-r1',
    title: 'Forum awal kepengurusan',
    room: 'aula',
    org: 'bem',
    day: 'Minggu, 12 Oktober 2025',
    date: '12 Oktober 2025',
    time: '08.00–13.00',
    status: 'approved',
    updated: '10 Oktober 2025 · 14.00',
    program: 'Forum awal kepengurusan',
    session: 'Sesi 1 · 12 Oktober 2025 · 09.00–12.00',
    note: 'Catatan periode arsip 2025/2026 (hanya baca).',
  },
  {
    id: 'arch-r2',
    title: 'Kelas berbagi mahasiswa',
    room: 'rapat',
    org: 'hima',
    day: 'Sabtu, 14 Februari 2026',
    date: '14 Februari 2026',
    time: '12.30–16.30',
    status: 'approved',
    updated: '11 Februari 2026 · 10.15',
    program: 'Kelas berbagi mahasiswa',
    session: 'Sesi 1 · 14 Februari 2026 · 13.00–16.00',
    note: 'Catatan periode arsip 2025/2026 (hanya baca).',
  },
]

export const archiveProgramDetails: ProgramDetail[] = [
  {
    id: 'arch-p1',
    name: 'Orientasi anggota baru',
    orgIds: ['hima'],
    work: '1 September – 30 Oktober 2025',
    precision: 'Tanggal pasti',
    column: 1,
    width: 2,
    status: 'Terlaksana · arsip',
    tone: 'success',
    openEnd: false,
    before: false,
    after: false,
    markers: [{ column: 2, label: '25 Oktober 2025', tentative: false }],
    occurrences: [{ when: '25 Oktober 2025 · 08.00–15.00', status: 'Terlaksana', tone: 'success' }],
    rooms: [
      {
        name: 'Aula Contoh',
        when: '25 Oktober 2025 · 07.00–16.00',
        status: 'Disetujui · riwayat',
        tone: 'success',
      },
    ],
    history: ['Dicatat dan diselesaikan pada periode 2025/2026 oleh akun resmi Hima A Contoh.'],
  },
  {
    id: 'arch-p2',
    name: 'Kelas berbagi mahasiswa',
    orgIds: ['hima'],
    work: '10 Januari – 20 Februari 2026',
    precision: 'Tanggal pasti',
    column: 5,
    width: 2,
    status: 'Terlaksana · arsip',
    tone: 'success',
    openEnd: false,
    before: false,
    after: false,
    markers: [{ column: 6, label: '14 Februari 2026', tentative: false }],
    occurrences: [
      { when: '14 Februari 2026 · 13.00–16.00', status: 'Terlaksana', tone: 'success' },
    ],
    rooms: [
      {
        name: 'Ruang Rapat Contoh',
        when: '14 Februari 2026 · 12.30–16.30',
        status: 'Disetujui · riwayat',
        tone: 'success',
      },
    ],
    history: ['Sesi ditandai terlaksana oleh PIC Hima A Contoh pada periode 2025/2026.'],
  },
]
