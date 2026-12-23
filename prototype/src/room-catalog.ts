// Satu daftar ruangan kampus. Tipe, nama, filter URL, pilihan form, dan papan membaca dari sini.
export const ROOMS = [
  {
    id: 'aula',
    name: 'Aula Utama',
    short: 'Aula Utama',
    type: 'Aula',
    capacity: 400,
    location: 'Gedung Rektorat Lt. 1',
  },
  {
    id: 'rapat',
    name: 'Ruang Rapat Ormawa',
    short: 'Rapat Ormawa',
    type: 'Rapat',
    capacity: 20,
    location: 'Gedung Kemahasiswaan Lt. 2',
  },
  {
    id: 'serbaguna',
    name: 'Gedung Serbaguna',
    short: 'Serbaguna',
    type: 'Serbaguna',
    capacity: 250,
    location: 'Area Olahraga',
  },
  {
    id: 'seminar',
    name: 'Ruang Seminar Perpustakaan',
    short: 'Seminar Perpus',
    type: 'Seminar',
    capacity: 60,
    location: 'Perpustakaan Lt. 3',
  },
  {
    id: 'kelas-a301',
    name: 'Ruang Kuliah A.301',
    short: 'Kelas A.301',
    type: 'Kelas',
    capacity: 40,
    location: 'Gedung A Lt. 3',
  },
  {
    id: 'kelas-b204',
    name: 'Ruang Kuliah B.204',
    short: 'Kelas B.204',
    type: 'Kelas',
    capacity: 40,
    location: 'Gedung B Lt. 2',
  },
  {
    id: 'lab-komputer',
    name: 'Lab Komputer 1',
    short: 'Lab Komputer 1',
    type: 'Lab',
    capacity: 30,
    location: 'Gedung Teknik Lt. 1',
  },
  {
    id: 'studio-musik',
    name: 'Studio Musik',
    short: 'Studio Musik',
    type: 'Studio',
    capacity: 15,
    location: 'Gedung Kemahasiswaan Lt. 1',
  },
  {
    id: 'studio-seni',
    name: 'Studio Seni Rupa dan Tari',
    short: 'Studio Seni',
    type: 'Studio',
    capacity: 35,
    location: 'Gedung Seni',
  },
  {
    id: 'futsal',
    name: 'Lapangan Futsal',
    short: 'Futsal',
    type: 'Olahraga',
    capacity: 40,
    location: 'Area Olahraga',
  },
  {
    id: 'amfiteater',
    name: 'Amfiteater Terbuka',
    short: 'Amfiteater',
    type: 'Luar ruang',
    capacity: 150,
    location: 'Taman Kampus',
  },
  {
    id: 'selasar',
    name: 'Selasar Gedung Kemahasiswaan',
    short: 'Selasar',
    type: 'Luar ruang',
    capacity: 80,
    location: 'Gedung Kemahasiswaan',
  },
] as const

export type Room = (typeof ROOMS)[number]
export type RoomId = Room['id']

export const ROOM_IDS: RoomId[] = ROOMS.map((room) => room.id)

export const roomNames = Object.fromEntries(ROOMS.map((room) => [room.id, room.name])) as Record<
  RoomId,
  string
>

export const roomShortNames = Object.fromEntries(
  ROOMS.map((room) => [room.id, room.short]),
) as Record<RoomId, string>

export function roomMeta(id: RoomId): string {
  const room = ROOMS.find((item) => item.id === id)
  return room ? `${room.type} · ${room.capacity} orang` : ''
}
