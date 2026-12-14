# Spesifikasi UX Fase 0: Penyederhanaan Alur, Gerak Selektif, dan Aksesibilitas

Status: acuan implementasi prototipe Fase 0 (`feat/f0-ux-foundation`). Tetap mengikuti batas fase antarmuka tanpa logika backend/Auth/database nyata (`D-39`), panduan visual aktif [DESIGN.md](DESIGN.md) (`D-55` + gerak selektif), seluruh keputusan `D-01`–`D-58`, serta jawaban `Q-01`–`Q-12`.

Tujuan utama: memangkas friksi dan birokrasi klik (target hemat 50–70% klik) agar Orka mempermudah koordinasi ormawa tanpa melanggar aturan bisnis, privasi kontak (`D-35`), atau jaring pengaman aksi berisiko (`D-27`, `D-33`, `D-48`).

---

## 1. Batas Produk yang Wajib Dipertahankan

- **Halaman utama publik tetap Kalender Proker 12 bulan** tanpa login (`D-11`).
- **Model data tetap terpisah:** proker dan pemakaian ruangan disimpan sebagai 2 entitas terpisah (`D-09`), meski bisa dicatat dari 1 form terpadu. Rapat tetap berupa pemakaian ruangan mandiri (`D-10`).
- **Timeline pengerjaan tetap 1 rentang opsional** tanpa sub-tugas/milestone (`D-46`), dengan tanggal wajib dan jam opsional untuk sesi pelaksanaan (`Q-10`).
- **Status tetap mengikuti `FR-07` & `D-48`:** `Rencana`, `Menunggu keputusan`, `Disetujui`, `Ditolak`, `Dibatalkan`, serta penanda terpisah `Perlu penyesuaian` dan `Dalam peninjauan`.
- **Di luar lingkup tetap dijaga:** tidak ada pengingat otomatis (`D-22`/`D-34`), rekomendasi slot otomatis, autosave latar belakang, atau jadwal berulang.
- **Konfirmasi dampak tetap wajib untuk aksi berisiko:** geser/tunda/batal sesi yang memiliki ruangan terkait, pembatalan proker, penutupan ruangan BEM, pencabutan akun, dan pengarsipan periode.

---

## 2. Arsitektur Ruang Kerja `Jadwal Ormawaku` (PIC)

Halaman `/kelola` untuk akun resmi ormawa terverifikasi (`D-37`, `Q-02`) disatukan menjadi **`Jadwal Ormawaku`** — menggantikan pemisahan tab `Proker` dan tab `Pemakaian ruangan`.

### 2.1 Susunan Layar & Tampilan Default

1. **Header ringkas:** identitas ormawa (logo resmi BEM atau fallback inisial per `Q-09`), pemilih periode akademik (`2026/2027 Aktif` / `2025/2026 Arsip`), dan 1 tombol utama **`+ Tambah jadwal`**.
2. **Strip kondisional `Perlu dicek` (hanya muncul bila ada item mendesak):**
   - Pemakaian ruangan berstatus `Perlu penyesuaian` akibat penutupan/pembukaan kembali (`D-48`, `Q-11`).
   - Laporan izin bertentangan (`Dalam peninjauan`, `D-16`).
   - Rencana `planned`/`pending` yang mendekati batas 168 jam (`Q-07`). Bila ada lebih dari 1 item, tampilkan tombol **`Konfirmasi semua`** di ujung kanan strip.
   - Bila tidak ada item mendesak, strip tidak dirender agar halaman tetap bersih.
3. **Toolbar tampilan & filter ringan:**
   - **Tampilan default:** **`Daftar Agenda`** (kronologis, mobile-first — menampilkan kartu proker lengkap dengan badge pemakaian ruangan terkait di kartu yang sama, serta kartu pemakaian ruangan mandiri).
   - **Toggle tampilan:** `Daftar Agenda | Kalender Bulanan` (Kalender Bulanan khusus jadwal ormawa tersebut; mengikuti gaya `MonthCalendar` dengan blok ultramarine `D-55`).
   - **Filter pill:** `Semua | Proker | Ruangan | Riwayat`. Filter `Riwayat` menampilkan log akun resmi ormawa tanpa klaim identitas individu (`D-37`).
4. **Menu akun & serah terima:** tombol/tautan ringkas `Keamanan akses` (membuka panel **Akhiri semua sesi Orka**, lihat Bagian 6.2).

### 2.2 Responsif (`360px` / `768px` / `1280px`)

| Breakpoint | Susunan `Jadwal Ormawaku` |
| --- | --- |
| HP (`< 640px`, uji `360px`) | 1 kolom penuh; tombol `+ Tambah jadwal` lebar penuh atau rata kanan di header; filter pill gulir horizontal tanpa overflow halaman; default `Daftar Agenda` dengan target sentuh minimal `44 × 44 px`. |
| Tablet (`640–1023px`, uji `768px`) | Header 1 baris; strip `Perlu dicek` membungkus rapi; daftar agenda 1 kolom lebar nyaman (maks `920px`). |
| Desktop (`>= 1024px`, uji `1280px`) | Konten maks `1200px`; toolbar filter + toggle tampilan sejajar 1 baris; kartu agenda menampilkan info di kiri dan kontrol ramping di kanan. |

---

## 3. Form Terpadu & Penghapusan Step `Tinjau` untuk Aksi Ringan

### 3.1 Form `+ Tambah jadwal`

Klik **`+ Tambah jadwal`** membuka 1 modal/drawer dengan pemilih jenis di bagian atas (`Proker` | `Pakai ruangan saja`):

- **Mode `Proker` (1 langkah langsung simpan):**
  - Field wajib: nama proker, periode aktif, kolaborator opsional, minimal 1 sesi pelaksanaan (pilihan `Bulan saja` atau `Tanggal pasti` + jam opsional per `Q-10`).
  - Toggle opsional **`Isi rentang pengerjaan`** (1 rentang tanggal wajib per `Q-10`, tanpa milestone, boleh akhir belum pasti).
  - Di dalam tiap sesi bertanggal pasti, tersedia toggle opsional **`Sekalian catat ruangan?`**:
    - Saat dicentang, wadah mengembang halus (*container height morph*) menampilkan pilihan ruangan + jam mulai/selesai (otomatis terisi dari tanggal & jam sesi, mencakup persiapan/beres-beres `D-19`, interval `[mulai, selesai)` per `Q-07`).
    - Menampilkan pemeriksaan bentrok inline (Bagian 5) dan ringkasan aturan kedaluwarsa 168 jam di dekat tombol simpan.
    - Tetap dicatat sebagai 2 entitas terpisah (proker + pemakaian ruangan terkait sesi tersebut) sesuai `D-09`.
- **Mode `Pakai ruangan saja` (1 langkah langsung simpan):**
  - Field wajib: keperluan, ruangan, tanggal, jam mulai–selesai (WIB `Q-01`), kaitan opsional ke sesi proker yang sudah ada.
  - Pemeriksaan bentrok inline + catatan aturan 168 jam di dekat tombol simpan.

### 3.2 Matriks Kapan Step `Tinjau` Dihapus vs Dipertahankan

| Aksi | Pola Interaksi Baru | Alasan |
| --- | --- | --- |
| Tambah proker baru (+ opsional ruangan) | **Langsung simpan + toast** (tanpa step `Tinjau`) | Aksi additif; validasi/bentrok sudah tampil inline. |
| Catat pemakaian ruangan mandiri | **Langsung simpan + toast** (tanpa step `Tinjau`) | Aksi additif; aturan 168 jam tampil di dekat tombol simpan. |
| Edit nama/kolaborator/pengerjaan saja/tambah sesi baru | **Langsung simpan + toast** | Tidak membatalkan pemakaian ruangan (`D-33`, `D-46`). |
| Konfirmasi 7 hari (`Masih jalan`) & `Konfirmasi semua` | **1-klik langsung + toast** | Risiko rendah; memperpanjang tenggat 168 jam (`D-21`, `Q-07`). |
| Tandai sesi terlaksana (`Q-12`) | **1-klik langsung + toast** | Aksi operasional rutin PIC; dapat dikoreksi BEM dengan audit. |
| Ubah status izin non-konflik (`Rencana` → `Menunggu` → `Disetujui` / `Ditolak`) | **Inline dropdown (2 klik) + toast** | Cepat; otomatis eskalasi ke modal sengketa hanya bila bertabrakan dengan `approved` lain (`D-16`, `UF-04`). |
| CRUD rutin BEM (tambah/edit ruangan, edit info/kontak/logo ormawa) | **1 modal form langsung simpan + toast** | Risiko rendah; tidak membatalkan jadwal lintas ormawa. |
| **Geser/hapus/tunda sesi yang punya ruangan terkait** | **Wajib popup dampak → konfirmasi** | Membatalkan pemakaian nonterminal terkait (`D-33`, `UF-06`/`UF-09`). |
| **Batalkan proker / batalkan sisa kegiatan** | **Wajib popup dampak → konfirmasi** | Membatalkan seluruh sisa pemakaian terkait (`D-27`, `D-49`, `UF-11`). |
| **Batalkan 1 pemakaian ruangan** | **Wajib konfirmasi ringkas** | Melepas slot + pengingat koordinasi pembatalan izin kampus. |
| **BEM tutup ruangan / cabut akun / arsipkan periode** | **Wajib popup dampak → konfirmasi** | Dampak lintas ormawa atau mengubah status read-only (`D-48`, `Q-06`). |

---

## 4. Kontrol Item Ramping & Editor Proker 1 Pintu

### 4.1 Kontrol Baris Pemakaian Ruangan (Maks 1–2 Aksi Terlihat)

Menggantikan hingga 6 tombol datar di `Manage.tsx` menjadi struktur konsisten:

1. **Inline Status Pill/Dropdown** pada badge status (`Rencana`, `Menunggu`, `Disetujui`, `Ditolak`) — aktif hanya untuk status nonterminal milik ormawa. Memilih `Disetujui` pada slot yang sudah punya `approved` lain menahan perubahan dan membuka modal **Laporan izin bertentangan** (`UF-04`).
2. **1 Tombol Aksi Utama Kontekstual** (prioritas tertinggi yang berlaku):
   - Jika `Perlu penyesuaian` → **`Tindak lanjut`** (buka dialog koordinasi ruangan / tinjau ulang pasca buka kembali `Q-11`).
   - Jika mendekati 7 hari (`planned`/`pending`) → **`Masih jalan`** (1-klik langsung, label berubah sementara menjadi centang + toast `"Diperpanjang 7 hari"`).
   - Jika status terminal kedaluwarsa/batal → **`Buat rencana baru`**.
3. **Menu overflow `⋯`** (popover keyboard-accessible, Escape menutup menu tanpa menutup halaman):
   - `Lihat detail`
   - `Edit rencana` (hanya `planned`/`pending`)
   - `Buat pengganti` (hanya `approved`, tetap menjaga slot lama sesuai `UF-05` & `Q-04`)
   - `Batalkan pemakaian` (hanya nonterminal, memunculkan konfirmasi ringkas)

### 4.2 Penyatuan `Edit informasi` + `Revisi jadwal` → 1 Drawer Detail & Edit Proker

- Menghapus tombol terpisah `Edit informasi` di kartu proker dan menghapus wizard awal "Pilih 1 dari 5 mode" di `ProgramDialog.tsx`.
- Klik kartu proker membuka **1 Drawer/Modal Detail & Edit Proker**:
  - **Untuk publik / arsip / kolaborator bukan pengelola utama:** tampil mode baca lengkap (pengerjaan, sesi, ruangan terkait, riwayat).
  - **Untuk PIC pengelola utama (periode aktif):** bagian informasi (nama, kolaborator, rentang pengerjaan) dan daftar sesi langsung bisa disunting di tempat:
    - Tiap baris sesi memiliki aksi cepat: **1-klik `Tandai terlaksana`** (`Q-12`, untuk sesi yang sudah berlangsung/selesai), **`Ubah jadwal`**, **`Tunda`**, atau **`Batalkan sesi`**.
    - Tombol **`+ Tambah sesi`** tersedia langsung di daftar sesi.
  - **Smart Impact Detection (Otomatis):**
    - Jika perubahan hanya menyentuh nama, kolaborator, pengerjaan saja, atau tambah sesi baru → tombol **`Simpan perubahan`** langsung menyimpan + toast.
    - Jika perubahan menggeser/menunda/membatalkan sesi yang terhubung ke pemakaian ruangan nonterminal (atau menekan **`Batalkan sisa kegiatan`** di menu `⋯` drawer) → klik **`Simpan perubahan`** otomatis membuka **Panel/Dialog Dampak Ruangan** yang merinci ruangan, waktu, status, ormawa pencatat, dan peringatan pembatalan izin kampus sebelum konfirmasi akhir (`D-27`, `D-33`, `D-49`).
    - Jika konflik versi (`stale`) terdeteksi pada skenario/respons, tombol konfirmasi diblokir dan menampilkan aksi **`Muat ulang dampak terbaru`** (`AC-24`).

---

## 5. Pemeriksaan Bentrok & Kontak WA PIC Inline

Saat PIC memilih **ruangan, tanggal, dan jam mulai–selesai** (baik di form `Pakai ruangan saja`, toggle `Sekalian catat ruangan?` di form Proker, maupun form `Buat pengganti`):

- **Slot tanpa catatan:** info netral `"Belum ada pemakaian tercatat pada rentang ini. Tetap cek dan urus izin melalui jalur kampus."` (`D-24`).
- **Beririsan dengan `planned`/`pending` (`Q-04`, `D-14`):** banner warning amber inline — menampilkan nama ormawa, rentang jam beririsan, status, dan **tautan WhatsApp PIC terverifikasi** (`D-35`, hanya muncul untuk akun PIC/BEM terverifikasi, tidak pernah ada di halaman publik). Tombol **`Simpan`** tetap aktif.
- **Beririsan dengan `approved` (`Q-04`, `D-15`) atau penutupan ruangan BEM (`D-48`):** banner danger merah bata inline — menampilkan detail bentrokan/alasan penutupan + tautan WA PIC (bila bentrok `approved`). Tombol **`Simpan`** dinonaktifkan (`disabled`) sampai ruangan atau jam diubah.
- **Interval berdempetan (`Q-07`):** mis. `09.00–10.00` dan `10.00–11.00` di ruangan sama **tidak** dianggap bentrok (interval `[mulai, selesai)`).

---

## 6. Spesifikasi D1–D2 Tersisa

### 6.1 Arsip Historis Read-Only (`2025/2026`, `Q-06`)

- Konsisten di seluruh 4 layar (`Kalender Proker`, `Pemakaian Ruangan`, `Jadwal Ormawaku`, dan `Kelola Platform`): memilih periode arsip `2025/2026` memuat **fixture catatan historis nyata (bukan kosong)** dengan badge **`Arsip · hanya baca`**.
- Seluruh kontrol mutasi (`+ Tambah jadwal`, edit, inline status dropdown, `Masih jalan`, `Tandai terlaksana`) disembunyikan/dinonaktifkan pada tampilan publik dan PIC.
- Pada `Kelola Platform` (BEM), tombol koreksi arsip hanya muncul untuk pengelola BEM dengan catatan wajib bahwa setiap koreksi tercatat di audit (`Q-06`).

### 6.2 Panel "Akhiri semua sesi Orka" saat Serah Terima PIC (`UF-08` / `AC-26`)

- Ditempatkan di menu **`Keamanan akses`** pada header `Jadwal Ormawaku` (dan dapat dipicu BEM saat mencabut/mengganti akun resmi pada `Kelola Platform`).
- Isi dialog:
  - Penjelasan singkat 2 baris: pergantian pengurus memakai akun Google resmi yang sama (`D-37`); ganti password Google saja tidak otomatis mengeluarkan sesi Orka yang masih aktif.
  - Tombol berisiko **`Akhiri semua sesi aktif`** (memunculkan konfirmasi dampak: semua perangkat yang memakai akun resmi ini akan keluar dan wajib masuk ulang).
  - Pada fase prototipe (`D-39`), menampilkan hasil simulasi berlabel jelas bahwa seluruh sesi lain diakhiri dan mengarahkan ke layar masuk.

### 6.3 1-Klik `Tandai terlaksana` (`Q-12`)

- Tersedia di tiap baris sesi pelaksanaan pada Drawer Detail & Edit Proker untuk PIC pengelola utama (periode aktif, sesi belum dibatalkan/terlaksana).
- Klik **`Tandai terlaksana`** langsung mengubah badge sesi menjadi `Terlaksana` (tone success) + toast. Tanggal lewat saja **tidak** otomatis mengubah status menjadi `Terlaksana`.
- Bila proker memiliki sesi `Terlaksana` dan PIC memilih `Batalkan sisa kegiatan`, dialog dampak otomatis mempertahankan sesi `Terlaksana` beserta riwayat ruangannya dan hanya membatalkan sisa sesi (`D-49`, ringkasan `"Selesai sebagian — sisa dibatalkan"`).
- Di `Kelola Platform` (BEM), tersedia aksi koreksi status terlaksana dengan catatan audit (`Q-12`).

### 6.4 Pelepasan Status `Perlu penyesuaian` Pasca Pembukaan Kembali (`Q-11`)

- Ketika BEM mencatat pembukaan kembali ruangan, seluruh pemakaian yang terdampak penutupan **tetap** membawa badge warning **`Perlu penyesuaian`** (tidak otomatis hilang dan tidak otomatis memulihkan pemakaian yang sudah dibatalkan/diganti).
- Pada dialog **`Tindak lanjut`** (untuk PIC pemilik atau BEM), setelah ruangan dibuka kembali tersedia 2 jalur eksplisit:
  1. **`Pastikan izin masih berlaku & lepas penanda`** (aksi tercatat di riwayat/audit; melepas badge `Perlu penyesuaian`).
  2. **`Ubah ruang / geser jadwal / batalkan`** (masuk alur pengganti atau revisi standar).

### 6.5 Tampilan Timeline Presisi Campuran (`Q-10`)

- Rentang pengerjaan di Timeline wajib memiliki tanggal (`Mulai` — `Selesai`, atau `Mulai` — `Akhir belum pasti`).
- Sesi pelaksanaan mendukung **tanggal wajib dengan jam opsional** (atau tentatif `Bulan saja` saat awal perencanaan `FR-03`).
- Pada baris Timeline, tanggal pengerjaan ditampilkan jelas di sub-label identitas, penanda pelaksanaan tampil sesuai tanggal/bulan tanpa mengarang jam bila jam tidak diisi, dan rentang lintas periode memakai penanda panah `←` / `→` tanpa menggandakan baris (`D-46`).

---

## 7. Matriks Keadaan Komponen Wajib

Setiap komponen baru/revisi wajib mendukung seluruh keadaan berikut sesuai token [DESIGN.md](DESIGN.md):

| Komponen | `default` | `hover` | `focus` (`focus-visible`) | `active` / `pressed` | `disabled` | `loading` | `error` | `empty` |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Tombol 1-klik (`Masih jalan`, `Tandai terlaksana`) | Sekunder/outline putih, tinggi `>= 44px` | `--subtle` | Ring `2px` `--focus` offset `2px` | Skala halus `0.98`, tanpa geser layout | Opacity `0.5`, kursor not-allowed | Spinner + teks `"Memperbarui…"` | Toast danger + tombol kembali aktif | — |
| Inline status pill/dropdown | Badge status + ikon chevron kecil | Border `--control-border` | Ring `2px` `--focus` | Panel dropdown terbuka (item terpilih ultramarine solid) | Hanya badge statis (arsip/terminal) | Indikator sinkronisasi kecil | Banner/modal konflik (`UF-04`) atau toast gagal | — |
| Filter pill & toggle (`Agenda \| Kalender`) | Teks `--muted` di jalur `--subtle` | Teks `--text` | Ring `2px` `--focus` | Sliding pill putih/ultramarine | — | `aria-busy` pada daftar | Banner gagal muat + tombol `Coba lagi` | Kartu kosong sesuai filter aktif |
| Drawer Detail & Edit Proker | Panel putih, header sticky, isi gulir | Kontrol interaktif mengikuti aturan tombol | Fokus awal ke judul `<h2>`, Tab terkurung | Klik tutup/Escape tutup (tahan klik backdrop saat form kotor) | Field read-only pada arsip/non-pemilik | Skeleton isi / tombol `Menyimpan…` | Pesan error dekat field + ringkasan atas | Daftar ruangan: `"Belum ada pemakaian ruangan tercatat."` |
| Banner bentrok inline | Info netral (slot bebas) | — | Tautan WA fokus ring `2px` | — | — | `"Memeriksa ketersediaan…"` | Amber (irisan `pending`) / Merah bata (blokir `approved`/tutup) | — |
| Strip `Perlu dicek` | Panel lembut di atas agenda | Tombol aksi highlight | Fokus berurutan kiri → kanan | Aksi 1-klik / buka tindak lanjut | Nonaktif saat memproses `Konfirmasi semua` | Status `"Mengonfirmasi…"` | Ringkasan item yang gagal/kedaluwarsa | **Tidak dirender** saat 0 item mendesak |

---

## 8. Pemetaan 6 Hook Gerak Selektif (CSS Modern + View Transitions API)

Implementasi **0 dependency runtime baru** — gunakan CSS modern (`transition`, `@keyframes`, `grid-template-rows`) dan `document.startViewTransition()` dengan guard dukungan browser (`'startViewTransition' in document`).

| # | Titik Interaksi | Mekanisme Teknis (CSS / View Transitions API) | Durasi & Easing | Fallback `prefers-reduced-motion: reduce` |
| --- | --- | --- | --- | --- |
| 1 | **Tab & filter pill** (`Ringkasan \| Timeline \| Kalender`, `Agenda \| Kalender`, filter `Jadwal Ormawaku`) | Indikator aktif dengan `transform: translateX(...)` + `width` (atau `view-transition-name: active-pill`) | `180ms` `cubic-bezier(0.22, 1, 0.36, 1)` | Perpindahan warna instan (`0ms`) |
| 2 | **Kartu Bulan → Detail Bulan** & **Item → Drawer Detail** | `document.startViewTransition()` dengan `view-transition-name` unik pada kartu/judul pemicu yang sedang diklik | `240ms` `cubic-bezier(0.22, 1, 0.36, 1)` | Lewati `startViewTransition`, ganti tampilan langsung |
| 3 | **Toggle *"Sekalian catat ruangan?"*** & **Panel Dampak** | CSS `grid-template-rows: 0fr → 1fr` + `opacity: 0 → 1` pada isi (GPU-friendly, interruptible) | `220ms` `cubic-bezier(0.22, 1, 0.36, 1)` | Tampil/sembunyi instan (`0ms`) |
| 4 | **Tombol 1-klik** (`Masih jalan`, `Tandai terlaksana`) | Transisi `opacity`/`transform` ikon centang + toast masuk `translateY(8px → 0)` | `160ms` `cubic-bezier(0.22, 1, 0.36, 1)` | Ganti label & tampilkan toast tanpa geser |
| 5 | **Inline status pill** (`Rencana` → `Menunggu` → `Disetujui`) | Transisi warna latar/teks + `view-transition-name` lokal opsional saat berubah lebar | `160ms` `ease-out` | Perubahan warna instan |
| 6 | **Modal, drawer, dan dropdown** | `@starting-style` / kelas masuk `opacity` + `translateY(6px)` / `scale(0.98)` + `backdrop-filter: blur(4px)` tipis | Masuk `220ms`, keluar `140ms`, `cubic-bezier(0.22, 1, 0.36, 1)` | Fade singkat `80ms` atau instan tanpa translasi/skala |

**Aturan wajib:** semua transisi harus *interruptible* (tidak memblokir klik/ketik berikutnya), hanya memodifikasi properti yang ramah GPU, dan tidak memakai animasi idle/looping.

---

## 9. Checklist Verifikasi Tahap 4 (QA & Aksesibilitas)

Checklist ini menjadi pintu keluar Fase 0 (`UX-P01`–`UX-P08` dan `UX-T01`–`UX-T08` pada [ACCEPTANCE_CRITERIA.md](ACCEPTANCE_CRITERIA.md)):

- [ ] **UX-P01 & Routing:** seluruh rute (`/kalender`, `/kalender/:bulan`, `/timeline`, `/ruangan`, `/kelola`, `/admin`, `/masuk`) dapat dibuka langsung, navigasi maju/mundur browser berjalan, dan `Ruang uji UI` terpisah rapi dari navigasi produk.
- [ ] **UX-P02 & UX-P04:** form `+ Tambah jadwal` (termasuk toggle ruangan) dan aksi 1-klik (`Masih jalan`, `Konfirmasi semua`, `Tandai terlaksana`, inline status) merespons tanpa step `Tinjau` yang tidak perlu; klik berulang tidak memicu duplikasi/overlay macet.
- [ ] **UX-P03 & Smart Impact:** semua dialog/drawer mengelola fokus awal, focus trap `Tab`/`Shift+Tab`, `Escape` (menutup dropdown/overflow sebelum dialog), kunci scroll, dan pengembalian fokus ke pemicu; popup dampak **tetap** muncul saat menggeser/membatalkan sesi ber-ruangan, menutup ruangan, mencabut akun, atau mengarsipkan periode.
- [ ] **Perbaikan bug fokus filter `MonthCalendar.tsx`:** ubah efek fokus pada `MonthCalendar.tsx` agar `heading.current?.focus()` **hanya** dipanggil saat bulan/tahun berubah, **bukan** saat filter ormawa berubah. Perubahan hasil filter diumumkan lewat region `aria-live="polite"` sambil mempertahankan fokus di kontrol filter.
- [ ] **UX-P05 & UX-T01–T07:** skenario memuat, kosong, gagal muat + coba lagi, konflik `pending`/`approved`, sengketa, penutupan/pembukaan kembali (`Q-11`), arsip berisi data (`2025/2026`), timeline presisi tanggal (`Q-10`), dan sesi terlaksana (`Q-12`) dapat direview seluruhnya.
- [ ] **UX-P06 & Responsif (`360px`, `768px`, `1280px` + Zoom `200%`):** tidak ada horizontal overflow di semua layar/drawer/form; target sentuh minimal `44 × 44 px`; nama proker panjang & kolaborasi membungkus rapi; tombol simpan tetap terjangkau saat keyboard layar HP aktif.
- [ ] **UX-P07 & UX-T08 (A11y penuh):**
  - Kontras aktual teks `>= 4,5:1` dan kontrol/fokus `>= 3:1` (termasuk inline status dropdown & strip `Perlu dicek`).
  - Uji **screen reader** (NVDA/VoiceOver): landmark, urutan heading, pengumuman toast (`role="status"`), label tombol ikon `⋯`, dan status arsip terbaca jelas.
  - Uji emulasi OS **`prefers-reduced-motion: reduce`**: seluruh 6 hook morph/transisi jatuh ke fallback instan/fade singkat tanpa menghilangkan indikator keadaan.
- [ ] **UX-P08 (Batas `D-39`):** tidak ada panggilan API/Supabase/Auth nyata, `localStorage`/`IndexedDB` operasional, atau tautan WhatsApp/Google aktif yang keluar ke layanan nyata pada prototipe.
