# Kontrak arsitektur F0–F2

Acuan implementasi [F0_UX_SPEC.md](F0_UX_SPEC.md) dan keputusan [D-59–D-64](DECISIONS_AND_OPEN_QUESTIONS.md#keputusan-fase-0). Keputusan tersebut menjadi acuan untuk catatan rancangan sebelumnya yang masih menyebut jawaban Q sebagai usulan.

| Fase | Tanggung jawab |
| --- | --- |
| F0 · tutup Tahap 4 | Rute, tampilan, interaksi dan hasil operasi yang dipilih dari skenario fiktif statis. State lokal hanya untuk presentasi dan input sementara, sesuai D-39. Simpan menampilkan hasil simulasi tanpa mengubah daftar. |
| F1 · Tahap 5 | Setelah ada arahan integrasi, siapkan identitas akun resmi, hak baca/tulis di database (RLS), versi data, audit, dan pemeriksaan sesi. Kontrak serah terima termasuk di fondasi ini. |
| F2 · Tahap 6 | Hubungkan alur operasional ke query dan fungsi database (RPC) di bawah. Backend menentukan hasil aturan bisnis. |

## Modul dan rute

Lokasi relatif terhadap `prototype/` selama F0.

| Modul | Isi |
| --- | --- |
| `src/app/` | Susunan halaman, peta rute `react-router`, navigasi, dan keadaan akses. |
| `src/lib/` | Tipe kontrak lintas fitur dan format tampilan tanggal/status. Sambungan Supabase masuk di sini pada F1. |
| `src/features/programs/` | Ringkasan publik, detail bulan, Timeline, dan editor proker. |
| `src/features/room-usages/` | Agenda ruangan, pemeriksaan bentrok, formulir pemakaian, dan tindakan status. |
| `src/features/manage/` | `Jadwal Ormawaku` yang menggabungkan komponen proker dan ruangan. |
| `src/features/admin/` | Kelola BEM untuk akses, ormawa, ruangan, periode, arsip, dan sengketa. |
| `src/components/ui/` | Komponen antarmuka bersama. |

| URL | Layar dan akses |
| --- | --- |
| `/` | Arahkan ke `/kalender` dengan mengganti entri riwayat. |
| `/kalender` | Ringkasan proker 12 bulan. Publik. |
| `/kalender/:bulan` | Detail bulan. `:bulan` memakai `YYYY-MM`, misalnya `2026-11`. Bulan tidak valid menampilkan halaman tidak ditemukan. Bulan valid tanpa catatan menampilkan keadaan kosong selepas pembacaan berhasil. Publik. |
| `/timeline` | Timeline pengerjaan proker. Publik. |
| `/ruangan` | Agenda pemakaian ruangan. Publik. |
| `/kelola` | Jadwal Ormawaku bagi akun resmi terverifikasi. Default **Daftar Agenda** kronologis, dengan pilihan **Kalender Bulanan**. |
| `/admin` | Kelola Platform bagi pengelola BEM yang ditunjuk. |
| `/masuk` | Masuk dengan Google pada F1. F0 memakai simulasi. |
| `*` | Halaman tidak ditemukan dengan tautan ke kalender. URL tetap terlihat. |

Pakai routing berbasis path dan riwayat browser. `/kelola` dan `/admin` mengarahkan pengunjung tanpa sesi ke `/masuk`. Akun yang sudah masuk tetapi belum terverifikasi, dicabut, atau salah peran mendapat keadaan akses yang sesuai. Pengamanan rute mengatur pengalaman pengguna. Hak akses F1 juga diperiksa di database pada setiap akses terlindungi. Drawer, filter, dan pemilih skenario F0 memakai keadaan presentasi lokal.

Pada publikasi yang disetujui nanti, Cloudflare Pages menyajikan `index.html` untuk rute SPA yang tidak cocok dengan aset statis. Biarkan `404.html` absen di akar hasil build agar rute langsung dan reload tetap masuk router. Uji `/kalender/2026-11`, `/kelola`, rute tidak dikenal, serta navigasi maju/mundur (AC-32). [React Router](https://reactrouter.com/start/declarative/routing) · [Cloudflare Pages](https://developers.cloudflare.com/pages/configuration/serving-pages/#single-page-application-spa-rendering)

## Bentuk data di batas UI dan layanan

Bentuk TypeScript ini adalah kontrak konseptual. Nama bidang antarmuka dapat dipetakan ke kolom database di lapisan integrasi.

```ts
type Id = string // ID stabil. UUID untuk data nyata.
type Version = number // Versi dari server.
type Month = string // YYYY-MM.
type DateOnly = string // YYYY-MM-DD, tanggal kalender WIB.
type Instant = string // ISO 8601 UTC dengan akhiran Z.
type Slot = { roomId: Id; startsAt: Instant; endsAt: Instant }
type PermitStatus = 'planned' | 'pending' | 'approved' | 'rejected' | 'cancelled'
type WorkRange = { startsOn: DateOnly; endsOn: DateOnly | null }
type SessionWhen =
  | { precision: 'month'; month: Month }
  | { precision: 'date'; startsOn: DateOnly; endsOn?: DateOnly; time?: Omit<Slot, 'roomId'> }
type RoomDraft = Slot & { purpose: string }
type SessionDraft =
  | { when: Extract<SessionWhen, { precision: 'month' }> }
  | { when: Extract<SessionWhen, { precision: 'date' }>; roomUsage?: Slot & { purpose?: string } }
type ProgramDraft = {
  periodId: Id
  name: string
  collaboratorIds: Id[]
  workRange: WorkRange | null
  sessions: [SessionDraft, ...SessionDraft[]]
}
type UsageState = {
  usageId: Id; version: Version; status: PermitStatus; expiresAt: Instant | null
  needsAdjustment: boolean; disputeId: Id | null
}
type SessionState = { sessionId: Id; version: Version; status: 'scheduled' | 'postponed' | 'cancelled' | 'executed' }
type SlotCheck = {
  warnings: { status: 'planned' | 'pending'; orgName: string; slot: Slot; whatsappUrl?: string }[]
  blockers: (
    | { reason: 'approved'; orgName: string; slot: Slot; whatsappUrl?: string }
    | { reason: 'closed'; slot: Slot; note?: string }
  )[]
}
type ProgramChange =
  | {
      kind: 'edit'
      fields?: Partial<Pick<ProgramDraft, 'name' | 'collaboratorIds' | 'workRange'>>
      addSessions?: { when: SessionWhen }[]
      sessionChanges?: (
        | { sessionId: Id; action: 'reschedule'; when: SessionWhen }
        | { sessionId: Id; action: 'postpone' | 'cancel' }
      )[]
    }
  | { kind: 'cancel_program' | 'cancel_remaining' }
type EditInput = { programId: Id; expectedVersion: Version; change: ProgramChange }
type Impact = {
  requiresConfirmation: boolean; impactToken: string
  affected: { sessionId: Id; usageId: Id; orgName: string; slot: Slot; status: PermitStatus }[]
  preservedSessionIds: Id[]
}
type UsageTarget = { usageId: Id; expectedVersion: Version }
type ConfirmationItem =
  | { usageId: Id; outcome: 'confirmed'; usage: UsageState }
  | { usageId: Id; outcome: 'expired' | 'ineligible' | 'stale' | 'unavailable' }
type Mutation = { operationId: Id }
type Result<T> =
  | { ok: true; data: T }
  | { ok: false; code: 'invalid' | 'forbidden' | 'unavailable' | 'read_only' | 'session_revoked'
      | 'expired' | 'stale' | 'impact_required' | 'blocked' | 'retryable'
      fieldErrors?: Record<string, string>; slotCheck?: SlotCheck }
```

- Rentang pengerjaan tetap opsional. Jika diisi, tanggal mulai wajib dan akhir bisa belum pasti. Data lama berpresisi bulan tetap ditampilkan sesuai presisinya. Sesi tentatif `Bulan saja` tetap berlaku (FR-03), dan sesi pasti boleh tanpa jam. Catatan ruangan memerlukan jam mulai dan selesai sendiri, termasuk persiapan serta beres-beres. Waktu kejadian dan tenggat disimpan sebagai instan UTC, dibaca dalam WIB. Tanggal kalender dan bulan disimpan menurut presisinya.
- Identitas akun, hak PIC/BEM, kewenangan atas data, dan waktu audit berasal dari konteks server. `operationId` tetap sama saat pengiriman ulang permintaan yang identik. Server mengikatnya ke akun, jenis aksi, dan isi permintaan agar penyimpanan serta audit tidak terduplikasi. Hak akses diperiksa juga saat memutar ulang hasil. Versi lama menolak perubahan dengan `stale`. Periode lampau otomatis hanya-baca berdasarkan batas periode di WIB. Koreksi arsip memakai jalur khusus BEM dan audit (Q-06).
- Proyeksi baca menyajikan data sesuai peran dan periode. Model agenda dapat mengelompokkan pemakaian berdasarkan ID sesi proker sambil menyisakan kartu untuk pemakaian mandiri. Penanda `needsAdjustment` dan `disputeId` terpisah dari status izin. Arti kedaluwarsa mengikuti waktu server meski Cron belum berjalan.

## Kontrak operasi

Semua bentuk hasil memakai `Result<T>`. Operasi baca menerima input biasa. Semua operasi tulis juga menerima `Mutation`.

| Query / RPC | Input → data hasil |
| --- | --- |
| `create_program_with_room_usages` | `ProgramDraft` → `{ programId: Id; version: Version; sessionIds: Id[]; roomUsages: UsageState[] }` |
| `create_room_usage` | `RoomDraft & { link?: { programId: Id; sessionId: Id }; replacesUsageId?: Id }` → `UsageState` |
| `check_room_conflicts` | `Slot & { editingUsageId?: Id }` → `SlotCheck` |
| `preview_program_impact` | `EditInput` → `Impact` |
| `update_program` | `EditInput & { impactToken?: string }` → `{ programId: Id; version: Version; cancelledUsageIds: Id[] }` |
| `update_room_usage_status` | `UsageTarget & { nextStatus: 'pending' \| 'approved' \| 'rejected' }` → `{ outcome: 'updated' \| 'held_for_review'; usage: UsageState }` |
| `confirm_room_usage` | `UsageTarget` → `ConfirmationItem` |
| `confirm_all` | `{ items: UsageTarget[] }` → `{ items: ConfirmationItem[] }` |
| `mark_session_executed` | `{ programId: Id; sessionId: Id; expectedVersion: Version }` → `SessionState` |
| `clear_adjustment_flag` | `UsageTarget & { review: 'permit_reconfirmed' }` → `UsageState` |
| `revoke_all_sessions` | `{ accountId?: Id }` → `{ revokedAt: Instant; reauthenticate: boolean }` |

**Pembuatan terpadu.** Satu RPC F2 membuat proker, sesi, pemakaian opsional per sesi bertanggal dan audit dalam satu transaksi. Proker dan setiap pemakaian ruangan tetap tersimpan di entitas terpisah (D-09/D-33). `sessionIds` mengikuti urutan input. Server mengisi kaitan proker/sesi dan kepemilikan. Pemakaian baru berstatus rencana. Keperluan pemakaian terpadu dapat memakai nama proker jika dikosongkan. Bila satu ruangan terblokir, seluruh transaksi batal. Hasil `blocked` merujuk bidang sesi yang gagal dan menyertakan hasil cek yang boleh dilihat pemanggil. Mode ruangan mandiri memakai jalur transaksi ruangan yang sama. Kaitan opsional ke sesi yang sudah ada mengikuti integritas dan kewenangan D-33. Pada penggantian, server mengambil kaitan dari catatan lama dan menolak `link` yang dikirim bersamaan dengan `replacesUsageId`.

**Pemeriksaan inline.** PIC/BEM terverifikasi menerima peringatan `planned`/`pending` serta blok `approved`/penutupan. Tautan WA hanya disertakan jika persetujuan pemilik kontak berlaku (D-35). Kalender publik memakai proyeksi publik terpisah. `editingUsageId` hanya mengecualikan catatan yang memang disunting dan diotorisasi. Pada alur pengganti, slot lama `approved` tetap ikut pemeriksaan (Q-04) dan izin lama tidak diwariskan. Gunakan interval `[mulai, selesai)`. Hasil kosong berarti belum ada pemakaian tercatat. Respons gagal dibedakan dari hasil kosong. UI hanya menampilkan respons terbaru untuk input saat ini dan server mengecek ulang saat simpan.

**Pratinjau dampak dan editor.** Pratinjau menghitung pemakaian nonterminal yang terkait sesi yang berubah, ditunda, dihapus, atau dibatalkan, termasuk pemakaian kolaborator. Batal proker atau sisa kegiatan selalu memerlukan konfirmasi, dan sesi terlaksana beserta riwayat ruangannya dipertahankan (D-49). Jika dampak perlu dikonfirmasi, UI menampilkan panel dampak dengan catatan koordinasi izin kampus dan mengirim token setelah konfirmasi. Edit informasi, pengerjaan, atau tambah sesi dapat langsung disimpan jika tidak memicu dampak. Token dari server mengikat pemanggil, isi perubahan, versi proker, dan himpunan serta versi pemakaian terdampak. Ketika menyimpan, hitung ulang di dalam transaksi. `impact_required` meminta pratinjau sebelum konfirmasi. `stale` mewajibkan memuat ulang dan mengonfirmasi dampak baru. Perubahan jadwal, pembatalan pemakaian, pelepasan slot, dan audit berhasil atau batal bersama. Konfirmasi dampak untuk penutupan BEM, pencabutan akun, serta pengarsipan periode tetap berlaku.

**Status izin dan sengketa.** PIC mengirim status dari dropdown untuk catatannya sendiri. Menyimpan status dan audit memakai jalur lock ruangan yang sama dengan pencatatan dan penutupan. Untuk permintaan `approved` yang beririsan dengan izin `approved` lain, transaksi mempertahankan status lama, mencatat atau memakai kembali peninjauan terbuka, dan mengaudit laporan. Hasil `held_for_review` membuka dialog sengketa. Penutupan saja menghasilkan `blocked`. Jika penutupan dan bentrok izin terjadi bersamaan, logika peninjauan tetap berlaku dan slot tetap diblokir. Koreksi formal sengketa hanya lewat jalur BEM yang diaudit, tunduk pada batas satu `approved` untuk interval yang beririsan (Q-05). Pembatalan pemakaian tetap memakai konfirmasi ringkas di jalurnya sendiri.

**Konfirmasi 168 jam.** Kedua RPC memakai pemeriksaan server yang sama untuk catatan `planned`/`pending` milik ormawa pemanggil. Jika waktu server sudah mencapai `expiresAt`, kembalikan `expired` dan jangan perpanjang. Untuk konfirmasi sah, catat waktu server dan tetapkan tenggat baru tepat 168 jam setelahnya. `confirm_all` memproses ID unik yang sedang ditawarkan UI pada strip `Perlu dicek`. Hasil parsial mempertahankan konfirmasi sah dan mengembalikan hasil per item untuk yang kedaluwarsa, berubah, atau tidak dapat diakses. Hasil untuk catatan tanpa hak akses disamakan dengan catatan tidak ditemukan. UI menampilkan jumlah yang berhasil dan item yang perlu ditinjau. Catatan `approved` tidak punya tenggat aktif. Cron mematerialisasi pembatalan dan audit secara idempoten tanpa pengingat.

**Terlaksana dan tindak lanjut ruangan.** `mark_session_executed` mencatat tindakan eksplisit PIC pengelola utama untuk sesi aktif yang sudah berlangsung pada periode aktif, dengan versi dan audit dari server. BEM mengoreksi melalui aksi khusus yang diaudit (Q-12). Setelah ruangan dibuka kembali, `clear_adjustment_flag` hanya dapat dipanggil PIC pemilik pemakaian atau BEM yang secara eksplisit memastikan izin masih berlaku. Server memeriksa versi, memastikan tidak ada penutupan aktif yang masih beririsan, dan mengaudit pelepasan penanda. Status izin dipertahankan dan catatan terminal atau yang sudah diganti tetap menjadi riwayat (Q-11/D-48).

**Serah terima sesi.** `revoke_all_sessions` berlaku untuk akun resmi sendiri, atau akun resmi yang ditunjuk oleh pengelola BEM pada alur pencabutan/penggantian yang berwenang. Setelah konfirmasi dampak, server menolak seluruh sesi lama akun tersebut termasuk sesi pemanggil bila sama, mencatat audit, dan mengakhiri kemampuan penyegaran sesi lama. F1 memeriksa identitas sesi pada setiap baca/tulis terlindungi, termasuk RLS dan RPC, sehingga token akses lama yang belum kedaluwarsa tetap ditolak. Proyeksi publik tetap terbuka. Aplikasi membuang keadaan privat dan meminta masuk ulang bila sesi sendiri diakhiri, termasuk bila permintaan berikutnya menemukan `session_revoked`. Akun resmi yang sama dapat masuk kembali setelah serah terima Google di luar Orka (D-37, UF-08, AC-26). [Supabase Auth](https://supabase.com/docs/guides/auth/sessions#how-to-ensure-an-access-token-jwt-cannot-be-used-after-a-user-signs-out)

## Invarian yang harus dibuktikan pada F1/F2

- Semua mutasi yang berpengaruh pada slot berbagi penguncian ruangan sebelum pemeriksaan akhir. Jika menyentuh kaitan proker, serialkan perubahan kaitan dan edit dampak pada proker yang sama sebelum mengunci ruangan menurut urutan ID tetap. Penutupan dan pengajuan yang berjalan bersamaan tunduk pada aturan yang sama. Tulis langsung yang melewati jalur ini ditolak.
- Uji dua persetujuan serentak, penutupan versus pengajuan, tautan WA melalui akses publik/API langsung, perubahan atau penambahan pemakaian setelah pratinjau, rollback pembuatan terpadu, batas tepat 168 jam dalam batch, dan sesi lama sesudah serah terima. Daftar lengkap ada di [ACCEPTANCE_CRITERIA.md](ACCEPTANCE_CRITERIA.md).
