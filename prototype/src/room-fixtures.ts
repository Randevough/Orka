import type { OrgId } from './components/organizations-data'
import { roomNames } from './room-catalog.ts'
import type { RoomId } from './room-catalog.ts'

export type RoomUsage = {
  id: string
  title: string
  room: RoomId
  org: OrgId
  day: string
  date: string
  time: string
  status: 'planned' | 'pending' | 'approved' | 'rejected' | 'cancelled'
  updated: string
  program?: string
  session?: string
  adjustment?: boolean
  dispute?: boolean
  draft?: { start: string; end: string }
  note?: string
}

export { roomNames }
const baseUsages: RoomUsage[] = [
  {
    id: 'r1',
    title: 'Persiapan pameran karya',
    room: 'aula',
    org: 'art',
    day: 'Senin, 14 Desember',
    date: '14 Desember 2026',
    time: '08.00–12.00',
    status: 'planned',
    updated: '13 Desember 2026 · 10.00',
    note: 'Belum diajukan ke kampus.',
  },
  {
    id: 'r2',
    title: 'Koordinasi panitia',
    room: 'rapat',
    org: 'hima',
    day: 'Rabu, 16 Desember',
    date: '16 Desember 2026',
    time: '13.00–15.00',
    status: 'pending',
    updated: '14 Desember 2026 · 09.30',
    dispute: true,
    note: 'Laporan izin bertentangan sedang ditinjau. Status izin sebelumnya tetap ditampilkan.',
  },
  {
    id: 'r3',
    title: 'Latihan penampilan',
    room: 'aula',
    org: 'art',
    day: 'Kamis, 17 Desember',
    date: '17 Desember 2026',
    time: '15.00–18.00',
    status: 'rejected',
    updated: '15 Desember 2026 · 11.00',
    note: 'Pengurus melaporkan izin ditolak. Catatan dipertahankan sebagai riwayat.',
  },
  {
    id: 'r4',
    title: 'Lokakarya tiga sesi · sesi 2',
    room: 'aula',
    org: 'hima',
    day: 'Sabtu, 19 Desember',
    date: '19 Desember 2026',
    time: '08.00–12.00',
    status: 'approved',
    updated: '17 Desember 2026 · 14.00',
    program: 'Lokakarya tiga sesi',
    session: 'Sesi 2 · 19 Desember 2026 · 09.00–11.00',
    adjustment: true,
    note: 'Aula Utama tidak tersedia 18–20 Desember berdasarkan informasi kampus yang dicatat Admin utama. Pengurus perlu menentukan penyesuaian; status izin lama tetap tercatat.',
  },
  {
    id: 'r5',
    title: 'Koordinasi kegiatan bersama',
    room: 'aula',
    org: 'bem',
    day: 'Minggu, 20 Desember',
    date: '20 Desember 2026',
    time: '09.00–11.00',
    status: 'approved',
    updated: '17 Desember 2026 · 14.00',
    adjustment: true,
    note: 'Pemakaian terdampak penutupan aula 18–20 Desember. Informasi penutupan tidak otomatis membatalkan proker.',
  },
  {
    id: 'r6',
    title: 'Persiapan forum ormawa',
    room: 'rapat',
    org: 'hima',
    day: 'Selasa, 22 Desember',
    date: '22 Desember 2026',
    time: '13.00–15.00',
    status: 'planned',
    updated: '18 Desember 2026 · 10.00',
    note: 'Belum diajukan ke kampus.',
  },
  {
    id: 'r7',
    title: 'Rapat persiapan pameran',
    room: 'rapat',
    org: 'art',
    day: 'Kamis, 24 Desember',
    date: '24 Desember 2026',
    time: '10.00–12.00',
    status: 'cancelled',
    updated: '18 Desember 2026 · 08.00',
    note: 'Rencana ini dibatalkan karena tidak diperbarui selama 7 hari.',
  },
  {
    id: 'r8',
    title: 'Koordinasi forum bersama',
    room: 'rapat',
    org: 'bem',
    day: 'Rabu, 16 Desember',
    date: '16 Desember 2026',
    time: '13.00–15.00',
    status: 'approved',
    updated: '12 Desember 2026 · 09.00',
    note: 'Izin sudah disetujui kampus.',
  },
]

const WEEKDAY_NAMES: Record<number, string> = {
  18: 'Jumat',
  19: 'Sabtu',
  20: 'Minggu',
  21: 'Senin',
  22: 'Selasa',
  23: 'Rabu',
  24: 'Kamis',
  26: 'Sabtu',
  27: 'Minggu',
}

function seed(
  id: string,
  room: RoomId,
  org: OrgId,
  dayOfMonth: number,
  time: string,
  status: 'planned' | 'pending' | 'approved',
  title: string,
): RoomUsage {
  const note =
    status === 'approved'
      ? 'Izin sudah disetujui kampus.'
      : status === 'planned'
        ? 'Belum diajukan ke kampus.'
        : undefined
  return {
    id,
    title,
    room,
    org,
    day: `${WEEKDAY_NAMES[dayOfMonth]}, ${dayOfMonth} Desember`,
    date: `${dayOfMonth} Desember 2026`,
    time,
    status,
    updated: '17 Desember 2026 · 10.00',
    ...(note ? { note } : {}),
  }
}

// Jadwal 18–27 Desember untuk papan ruangan: 3–5 kegiatan per hari kerja, campuran status.
const seededUsages: RoomUsage[] = [
  seed('r9', 'studio-musik', 'art', 18, '09.00–11.00', 'approved', 'Latihan vokal'),
  seed('r10', 'rapat', 'bem', 18, '10.00–12.00', 'approved', 'Rapat evaluasi semester'),
  seed('r11', 'lab-komputer', 'himab', 18, '13.00–16.00', 'approved', 'Pelatihan Excel anggota'),
  seed('r12', 'futsal', 'sport', 18, '15.00–17.00', 'approved', 'Latihan futsal rutin'),
  seed('r13', 'futsal', 'sport', 19, '08.00–12.00', 'approved', 'Turnamen futsal antarjurusan'),
  seed('r14', 'futsal', 'sport', 19, '12.00–17.00', 'approved', 'Final turnamen futsal'),
  seed('r15', 'selasar', 'hima', 19, '09.00–15.00', 'pending', 'Bazar buku murah'),
  seed('r16', 'amfiteater', 'art', 19, '14.00–17.00', 'planned', 'Latihan blocking pentas seni'),
  seed('r17', 'studio-seni', 'art', 20, '10.00–13.00', 'approved', 'Latihan tari kolosal'),
  seed('r18', 'seminar', 'himab', 20, '09.00–12.00', 'planned', 'Workshop desain poster'),
  seed('r19', 'rapat', 'bem', 21, '09.00–11.00', 'approved', 'Rapat kerja BEM'),
  seed('r20', 'serbaguna', 'bem', 21, '08.00–12.00', 'approved', 'Pelatihan kepemimpinan hari 1'),
  seed(
    'r21',
    'serbaguna',
    'bem',
    21,
    '13.00–16.00',
    'approved',
    'Pelatihan kepemimpinan hari 1, sesi 2',
  ),
  seed('r22', 'studio-musik', 'art', 21, '15.00–17.00', 'pending', 'Latihan band'),
  seed('r23', 'seminar', 'hima', 21, '13.00–15.00', 'approved', 'Seminar literasi digital'),
  seed(
    'r24',
    'kelas-b204',
    'hima',
    22,
    '10.00–12.00',
    'approved',
    'Kelas tamu: pengantar investasi',
  ),
  seed('r25', 'futsal', 'sport', 22, '15.00–17.00', 'approved', 'Latihan futsal rutin'),
  seed('r26', 'amfiteater', 'art', 22, '13.00–17.00', 'approved', 'Gladi resik pentas seni'),
  seed('r27', 'aula', 'bem', 23, '09.00–12.00', 'approved', 'Forum kebangsaan'),
  seed('r28', 'aula', 'art', 23, '13.00–17.00', 'pending', 'Pentas seni akhir tahun'),
  seed('r29', 'rapat', 'art', 23, '10.00–12.00', 'approved', 'Rapat panitia pentas seni'),
  seed('r30', 'lab-komputer', 'himab', 23, '13.00–16.00', 'planned', 'Pelatihan Excel lanjutan'),
  seed('r31', 'selasar', 'art', 24, '09.00–16.00', 'approved', 'Pameran karya mahasiswa hari 1'),
  seed('r32', 'seminar', 'hima', 24, '10.00–12.00', 'approved', 'Diskusi panel kewirausahaan'),
  seed('r33', 'rapat', 'hima', 24, '13.00–15.00', 'approved', 'Rapat evaluasi proker'),
  seed('r34', 'futsal', 'sport', 24, '14.00–16.00', 'pending', 'Sparring futsal antarfakultas'),
  seed('r35', 'selasar', 'art', 26, '09.00–16.00', 'approved', 'Pameran karya mahasiswa hari 2'),
  seed('r36', 'studio-seni', 'art', 27, '10.00–12.00', 'planned', 'Latihan tari kolosal'),
]

export const usageExamples: RoomUsage[] = [...baseUsages, ...seededUsages]
