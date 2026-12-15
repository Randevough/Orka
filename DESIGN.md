# Panduan desain Orka

Pembaruan dokumen: 15 Desember 2026. Acuan aktif: **Redesign UI/UX — Ink + Burnt Terracotta (Opsi A)** dengan **1 Shared Workspace Shell (`ProgramsLayout`)**, menggantikan acuan lama D-55 (`#002FA7`). Karakter tetap editorial-utility yang hangat, tegas, rapi, dan terasa seperti produk siap pakai.

Dokumen ini menjadi acuan visual aktif. Jika catatan eksplorasi atau usulan lama (termasuk D-54 dan D-55) berbeda, gunakan keputusan aktif di dokumen ini: netral kertas hangat bertekstur halus, 4 level permukaan (L0–L3), tombol utama Deep Ink Charcoal, satu aksen Burnt Terracotta, layout persisten tanpa kontrol melompat, copy produk bersih tanpa sisa mockup, serta motion selektif berbasis `motion`. Detail aturan bisnis tetap mengikuti dokumen produk terkait.

## Identitas visual aktif

Fondasi keterbacaan tetap bersih dan terstruktur, tetapi memisahkan **Primary CTA** (Deep Ink Charcoal `#1C1B19`) dari **Single Brand Accent** (Burnt Terracotta `#B84326`) agar warna aksen tidak mendominasi layar dan menyatu alami dengan kanvas kertas hangat serta logo ormawa multicolor.

- **Primary Text & Primary CTA:** Deep Ink Charcoal `#1C1B19` dengan teks `#FFFFFF` (hover `#2E2C29`). Tombol utama, judul kuat, dan angka penting memakai tinta charcoal sehingga tampilan lega dan tidak terasa seperti template SaaS biru.
- **Single Brand Accent:** Burnt Terracotta `#B84326` (hover `#99351C`, soft `#FDF1ED`, border `#F2CFC4`). Kontras terhadap putih > 5,1:1 (memenuhi WCAG AA). Dipakai selektif pada titik wordmark, fokus keyboard, indikator navigasi/tab aktif, penanda hari/bulan berjalan, dan garis aksen pendek.
- **Pembedaan tegas dengan status bahaya:** Aksen Burnt Terracotta `#B84326` tidak boleh tertukar dengan status `Ditolak` / error (`#AD2E2E` pada latar `#FCF0F0`). Status bahaya/ditolak wajib selalu disertai ikon dan label teks eksplisit.
- **Identitas penyelenggara:** Tidak ada blok warna kategori besar pada kalender. Semua bar memakai bahasa visual yang konsisten; **nama dan logo membedakan penyelenggara**. Logo ormawa tetap multicolor dan tidak diwarnai ulang mengikuti aksen Orka.
- **Kalibrasi status:**
  - `planned` / info: slate redup `#2E4A6B` pada `#EEF3F8`
  - `pending` / warning: amber `#855C09` pada `#FBF3D9`
  - `approved` / success: hijau zaitun redup `#46614C` pada `#F0F5EF`
  - `rejected` / danger: merah `#AD2E2E` pada `#FCF0F0`
  - Status selalu berlabel teks (dan ikon bila relevan); warna bukan satu-satunya pembeda.

## Sistem permukaan & tekstur (L0–L3)

Alih-alih menumpuk border 1 px dan kotak putih ganda, Orka memakai **4 level kedalaman permukaan** dengan tekstur kertas halus:

1. **L0 Canvas (`#F7F4EE`):** Kanvas utama kertas hangat dengan static SVG paper grain (`fractalNoise`, `opacity: 0.025–0.03`, `pointer-events: none`) agar bidang latar terasa seperti cetak/buletin kampus yang hangat, bukan hex datar. Hindari dot-grid, blueprint grid, atau glow dekoratif.
2. **L1 Recessed Well (`#EFECE4`, tanpa border):** Permukaan masuk untuk track pill `SlidingTabs`, kartu bulan kosong pada Ringkasan, dan kotak catatan/info ringan.
3. **L2 Active Surface (`#FFFFFF` + hairline `rgb(28 27 25 / 0.08)` + shadow tipis):** Khusus untuk kartu bulan berisi proker, matrix jadwal aktif, kartu agenda, dan panel aktif.
4. **L3 Slide-Over Sheet (`#FFFFFF` + shadow tegas + backdrop dim):** Untuk drawer detail proker/edit (`480 px` pada desktop, bottom sheet pada HP) dan dialog modal.

## Token warna produk

Sumber implementasi: [tokens.css](prototype/src/tokens.css).

| Token | Nilai | Peran |
| --- | --- | --- |
| `--page` | `#F7F4EE` | L0 Canvas kertas hangat (+ static SVG `fractalNoise` 0.025–0.03) |
| `--well` / `--subtle` | `#EFECE4` | L1 Recessed well (track pill, bulan kosong, hover netral) |
| `--surface` | `#FFFFFF` | L2 Active surface & L3 Slide-over sheet |
| `--hairline` | `rgb(28 27 25 / 0.08)` | Garis pemisah halus L2 dan control strip |
| `--hairline-strong` | `rgb(28 27 25 / 0.14)` | Garis batas interaktif / hover border |
| `--border` | `#E3DFD6` | Garis dekoratif netral hangat |
| `--control-border` | `#7A7770` | Batas input/kontrol (kontras >= 3:1) |
| `--text` | `#1C1B19` | Deep Ink Charcoal untuk teks utama |
| `--muted` | `#62615F` | Metadata & teks pendukung |
| `--primary` | `#1C1B19` | Primary CTA (Deep Ink Charcoal) |
| `--primary-hover` | `#2E2C29` | Hover primary CTA |
| `--on-primary` | `#FFFFFF` | Teks di atas primary CTA |
| `--accent` | `#B84326` | Single Brand Accent (Burnt Terracotta, > 5,1:1 di atas `#FFF`) |
| `--accent-hover` | `#99351C` | Hover aksen terracotta |
| `--accent-soft` | `#FDF1ED` | Bidang aksen lembut (item terpilih, highlight ringan) |
| `--accent-border` | `#F2CFC4` | Garis aksen halus |
| `--focus` | `#B84326` | Fokus keyboard (`outline: 2px solid`, `outline-offset: 2px`) |
| `--info-text` | `#2E4A6B` | Teks informasi (`Rencana`) |
| `--info-bg` | `#EEF3F8` | Bidang informasi |
| `--warning-text` | `#855C09` | Teks peringatan (`Menunggu keputusan`) |
| `--warning-bg` | `#FBF3D9` | Bidang peringatan |
| `--success-text` | `#46614C` | Teks disetujui/berhasil (`Disetujui`) |
| `--success-bg` | `#F0F5EF` | Bidang disetujui/berhasil |
| `--danger-text` | `#AD2E2E` | Teks kesalahan/ditolak (`Ditolak`, wajib disertai ikon/label) |
| `--danger-bg` | `#FCF0F0` | Bidang kesalahan/ditolak |

Teks biasa minimal 4,5:1 dan fokus/kontrol bermakna 3:1. Token diperiksa melalui script `check`; UI aktual tetap perlu review pada kondisi fokus/hover/modal. Jangan menambahkan warna neon, gradient dekoratif, atau bayangan berwarna berlebihan.

## Tipografi operasional, jarak, dan bentuk

Font aktif: **Geist Sans**, dimuat lokal melalui Fontsource, dengan fallback `system-ui, sans-serif`. Teks isi/aksi utama dan dropdown default **16 px**, label **15 px**, keterangan dan badge minimal **14 px**. Token `--font-body`, `--font-label`, dan `--font-small` terpusat di `tokens.css`. Jangan mengecilkan teks HP menjadi 8–12 px.

| Peran | Ukuran dan bobot usulan |
| --- | --- |
| Judul halaman | 28 px HP, 32–36 px desktop; 700; line-height 1,2 |
| Judul bagian | 20–24 px; 600–700; line-height 1,3 |
| Judul kartu | 16–18 px; 600; line-height 1,4 |
| Isi dan input | 16 px; 400–500; line-height 1,5 |
| Tombol dan pilihan dropdown | 16 px; 500–600; line-height 1,5 |
| Label formulir | 15 px; 500–600; line-height 1,5 |
| Metadata, bantuan, badge | Minimal 14 px; 400–600; line-height 1,4–1,6 |

Gunakan `font-variant-numeric: tabular-nums` pada jam, tanggal, dan angka jumlah. Nama proker, penyelenggara, dan label panjang membungkus; jangan menyembunyikan informasi penting hanya di hover. Saat teks membesar, ruang ikut menyesuaikan (bar kalender minimal 32 px, kolom identitas Timeline 280 px dengan area waktu gulir horizontal).

- Skala jarak: 4, 8, 12, 16, 24, 32, 48 px.
- Konten maksimal 1200 px; formulir tunggal maksimal sekitar 680 px.
- Gutter 16 px pada HP, 24 px tablet, 32 px desktop. Padding panel 16–24 px.
- Radius: kontrol 8–10 px, kartu 12–16 px, dialog/drawer 16 px. Pil untuk tab track dan badge ringkas.
- Ikon SVG garis konsisten, 20 px untuk kontrol dan 24 px untuk konteks utama, stroke 1,75–2 px.

## Dropdown custom

- Trigger hover/terbuka: surface L1 sand (`#EFECE4`) dengan `--hairline-strong` (menggantikan blok biru solid lama).
- Item hover / highlight keyboard: surface `#EFECE4` yang ringan dan terbaca; item terpilih memakai tint `#FDF1ED` dengan teks `#1C1B19` tebal dan ikon check `#B84326`. Logo ormawa tetap berwarna alami.
- Item: teks 16 px, line-height 1,5, padding 12–14 px, tinggi minimal 48–52 px. Panel L2/L3 putih dengan padding 8 px.
- Highlight keyboard memiliki ring fokus `#B84326` yang jelas. Enter/arrows/Escape/Tab dan fokus modal tetap mengikuti komponen Radix UI.
- Isi panjang membungkus; panel dibatasi viewport dan bisa digulir. Escape pada dropdown hanya menutup pilihan, bukan menutup dialog induk.

## Arsitektur tata letak & navigasi

Publik melihat wordmark Orka (`orka.`), `Kalender Proker`, `Pemakaian Ruangan`, dan `Masuk`. Akun terverifikasi mendapat `Jadwal Ormawaku` (`/kelola`); pengelola BEM mendapat `Kelola Platform` (`/admin`). Breakpoint: di bawah 640 px untuk HP, 640–1023 px untuk tablet, mulai 1024 px untuk desktop.

### 1. Shared `ProgramsLayout` (Persistent Workspace Shell)

`Ringkasan`, `Timeline`, dan `Kalender` berada di dalam **1 shared `ProgramsLayout`** agar navigasi antar tampilan tidak pernah melompat atau menghilangkan kontrol:

- **Sticky Header (64 px):** Tipis, 1 px bottom hairline (`--hairline`), tanpa kartu melayang.
- **Baris Judul Kontekstual:** Judul langsung `Kalender Proker` + dropdown `Tahun Akademik` (`2026 / 2027 (Aktif) ▾`) inline + tautan `? Panduan`. Buang eyebrow uppercase generik dan slogan template.
- **Persistent Control Strip:** Duduk langsung di atas L0 Canvas (tanpa kotak putih `.calendar-control-bar`) dengan 1 px bottom hairline:
  `[ Tahun Akademik | Ringkasan / Timeline / Kalender | Filter Ormawa ]` (+ tombol `Reset` saat filter aktif).
- `SlidingTabs` (`Ringkasan | Timeline | Kalender`) di-hoist di parent `ProgramsLayout` di atas track L1 `#EFECE4` sehingga tidak pernah unmount saat berpindah mode.

### 2. Mode `Ringkasan`

- **Ringkasan konteks periode:** 1 baris faktual di atas grid 12 bulan (mis. jumlah proker aktif & bulan terpadat), bukan 4 stat card template.
- **Kontras bulan padat vs kosong:** Grid 12 bulan (desktop 4 kolom, tablet 2, HP 1).
  - **Bulan berisi proker (L2):** Kartu putih `#FFFFFF` + hairline + shadow tipis, angka jumlah besar `tabular-nums` di pojok kanan atas, maksimal 2 judul proker + badge `+N lainnya`, dan logo penyelenggara rapi.
  - **Bulan kosong (L1):** Turun ke permukaan recessed `#EFECE4` datar tanpa shadow sehingga kepadatan tahun akademik langsung terbaca dalam sekali pindai.
- **Hapus top density bar 3 px** di seluruh kartu bulan. Seluruh kartu bulan (termasuk bulan kosong) tetap dapat dibuka sebagai satu tautan aksesibel tanpa tombol bersarang.

### 3. Mode `Timeline`

- Tampilkan matrix Gantt langsung di bawah Control Strip tanpa judul sekunder atau kotak pembungkus ganda.
- Tambah garis vertikal penanda bulan berjalan (aksen `#B84326`), capsule pill membulat untuk rentang pengerjaan dengan label yang selalu muat (atau ditempatkan di luar bar untuk durasi 1 bulan), serta marker bentuk berbeda (diamond/pin) untuk tanggal pelaksanaan.
- Tetap memisahkan pengerjaan dan pelaksanaan, mendukung jadwal tanggal tanpa jam untuk pelaksanaan, dan mempertahankan kolom identitas 280 px yang stabil saat area waktu digulir.

### 4. Mode `Kalender` (Detail Bulan)

- Klik tab `Kalender` langsung membuka **bulan berjalan atau bulan terakhir dilihat** di dalam `ProgramsLayout` (Control Strip tetap terlihat).
- **Compact Sub-bar:** Langsung di bawah Control Strip, tampilkan `‹ Bulan Tahun ›`, sub-toggle `Grid | Agenda`, dan tautan `Semua bulan`.
- **Desktop Split View (65% / 35%):** Grid kalender 7 kolom di kiri (65%) dan panel detail hari terpilih yang sticky di kanan (35%). Klik tanggal langsung memperbarui panel kanan tanpa melempar scroll ke bawah.
- Pisahkan bagian `Tanggal belum ditentukan` dari grid tanggal; jadwal hanya-bulan tidak diberi tanggal rekaan. Detail proker dibuka di L3 Slide-Over Sheet (`480 px` desktop, bottom sheet HP).

### 5. `Pemakaian Ruangan` (`/ruangan`)

- **Desktop 2-kolom asimetris:**
  - **Left Rail (`280 px`):** Filter Periode, Minggu, Ruangan, Ormawa + banner penutupan ruangan bila ada.
  - **Right Canvas (`1fr`):** Daftar/blok waktu pemakaian ruangan dengan hierarki jam `tabular-nums` dominan sejajar kiri.
- **HP:** Kontrol filter ringkas di atas, diikuti daftar kronologis dengan interval mulai–selesai, ruangan, ormawa, status, dan waktu pembaruan.
- Tanggal aktif memakai bidang `#1C1B19` + teks putih; hari ini memakai penanda aksen `#B84326` yang jelas berbeda dari tanggal terpilih. Jangan memakai warna hijau untuk mengartikan slot pasti tersedia. Slot kosong berbunyi: *"Belum ada pemakaian tercatat. Tetap cek dan urus izin melalui jalur kampus."*

| Data | Tampilan |
| --- | --- |
| `planned` | Badge info: "Rencana"; penjelas "Belum diajukan ke kampus" |
| `pending` | Badge warning: "Menunggu keputusan"; menurut pembaruan PIC |
| `approved` | Badge success: "Disetujui"; "Dilaporkan oleh PIC" |
| `rejected` | Badge danger (`#AD2E2E` + ikon): "Ditolak" |
| `cancelled` | Badge netral: "Dibatalkan"; alasan pada detail |
| Sengketa | Penanda tambahan warning: "Perlu peninjauan"; status izin tetap ditampilkan |
| Arsip | Label arsip dekat periode; periode lama read-only dengan koreksi khusus BEM |

Kepadatan proker berbeda dari status ruangan. Gunakan angka/penanda netral untuk kepadatan, jangan meminjam warna bahaya sebagai larangan proker. Tidak ada status izin baru "Selesai" hanya karena waktunya lewat. Zona waktu mengikuti Asia/Jakarta (WIB).

### 6. `Jadwal Ormawaku` (`/kelola`) & `Kelola Platform` (`/admin`)

- Pertahankan alur ramping F0: strip `Perlu dicek` muncul hanya saat ada item urgent, 1 CTA utama `+ Tambah jadwal` (dengan opsi catat ruangan terpadu), default `Daftar Agenda` kronologis + toggle Kalender, maksimal 1–2 tombol aksi per item + menu `⋯`.
- Terapkan sistem L0/L1/L2/L3 dan palet Ink + Terracotta secara konsisten pada seluruh tabel, kartu, drawer, dan dialog konfirmasi dampak.

## Standar copy produk & kebersihan UI

Antarmuka publik dan admin harus terasa sebagai **produk siap pakai**, bukan prototipe uji:

- **Bebas label mockup/simulasi:** Dilarang menampilkan frasa seperti *"ruang uji kalender publik"*, *"ini hanyalah mockup"*, *"simulasi"*, atau badge *"Mode baca"* pada UI publik.
- **Bebas kode internal:** Dilarang membocorkan kode dokumen/keputusan seperti `(Q-10)`, `(Q-02)`, `(Q-05)`, `(D-37)`, atau `(D-48)` pada teks antarmuka publik maupun admin.
- **Dev tools tersembunyi:** Panel `Ruang uji UI` (jika masih diperlukan selama pengembangan) wajib disembunyikan di balik query parameter `?dev=1` dan tidak tampil pada kunjungan normal.
- **Bahasa konsisten:** Bahasa Indonesia yang konkret dan singkat; gunakan istilah `ormawa`, `proker`, `PIC`, dan `BEM` secara konsisten.

## Komponen dan perilaku

| Komponen | Aturan |
| --- | --- |
| Tombol utama | Deep Ink Charcoal `--primary` (`#1C1B19`), teks putih, tinggi target minimal 44 px; label menyebut aksi seperti "Simpan proker" |
| Tombol sekunder | Putih L2 / outline `--hairline-strong` dengan teks `#1C1B19`; aksi ringan berupa teks/ghost |
| Tindakan berisiko | Aksen danger `#AD2E2E` + ikon dan label spesifik; dampak dijelaskan sebelum konfirmasi |
| Input | Label terlihat, tinggi sekitar 44 px, bingkai `--control-border`, bantuan dan kesalahan dekat field |
| Filter | Nilai terpilih terbaca; pemilihan aktif memiliki indikator selain warna; tombol reset tersedia bila aktif |
| Drawer & Dialog | L3 sheet/dialog dengan judul, dampak, kembali, dan aksi lanjut jelas; isi panjang dapat digulir |
| Notifikasi | Kalimat konkret; pesan penting tetap tersedia pada konteks halaman |

Keadaan interaktif wajib: `default`, `hover`, `pressed`, `focus-visible`, `disabled`, `loading`, `error`, `empty`, dan `success`. Hover memakai perubahan warna/surface/border; pressed tidak menggeser layout. `focus-visible` memakai ring 2 px `--focus` (`#B84326`) dengan offset 2 px. Loading menyebut tindakan seperti "Menyimpan…" dan mencegah pengiriman ganda.

Formulir proker mendukung "Bulan saja" serta "Tanggal dan jam pasti" per jadwal. Formulir ruangan meminta waktu pasti (termasuk persiapan dan beres-beres). Kaitan proker opsional; jika dipilih wajib menunjuk jadwal terkait. Aturan kedaluwarsa 7 hari (168 jam) terlihat pada status rencana/menunggu keputusan; `approved` tidak terkena kedaluwarsa tersebut. Dialog perubahan jadwal menampilkan nama ruangan, interval, status, dan ormawa pemakaian terdampak dengan label aksi spesifik (mis. "Batalkan 3 pemakaian terkait"), diikuti instruksi koordinasi pembatalan lewat jalur resmi kampus.

## Gerak dan transisi premium selektif

Animasi dan transisi Orka dirancang **premium, taktil, dan selektif** untuk memperkuat kejelasan spasial tanpa memperlambat alur kerja ormawa. Pustaka **`motion`** disetujui untuk *sliding pill* (`layoutId`) dan mikro-interaksi *spring*, wajib dibungkus `<MotionConfig reducedMotion="user">` di root aplikasi.

| Titik interaksi | Pola gerak yang dipilih | Tujuan pengalaman |
| --- | --- | --- |
| Tab & filter (`Ringkasan \| Timeline \| Kalender`, sub-toggle) | **`motion` `layoutId` sliding pill** di parent `ProgramsLayout` | Indikator aktif meluncur mulus antar 3 mode tanpa putus/unmount |
| Kartu bulan → detail bulan, klik item → drawer detail | **Shared-element / origin-aware morph** (View Transitions / spring sheet) | Menjaga konteks asal layar tanpa lompatan mendadak |
| Toggle form (opsi catat ruangan) & panel dampak otomatis | **Smooth container height morph** + kemunculan isi ringan | Form terasa rapi dan hidup tanpa loncatan layout |
| Tombol 1-klik (`Masih jalan`, `Tandai terlaksana`) | **Icon & width spring morph** + toast konfirmasi | Umpan balik instan tanpa modal tambahan |
| Inline status pill (`Rencana`, `Menunggu`, `Disetujui`) | **Color & badge morph** halus di tempat | Perubahan status terbaca langsung tanpa kedipan |
| Modal, L3 drawer, dan dropdown | **Spring easing** (`cubic-bezier(0.22, 1, 0.36, 1)`), backdrop dim halus | Terasa presisi dibanding pop-in kaku bawaan |

**Batas dan disiplin implementasi:**

- **Selektif dan interruptible:** hanya terapkan morph pada transisi bermakna; seluruh gerak dapat langsung dipotong klik/input berikutnya.
- **Durasi terukur:** mikro-interaksi kontrol 120–180 ms; morph layout, drawer, dan modal 200–280 ms.
- **Performa GPU-only:** prioritaskan `transform`, `opacity`, `clip-path`, `motion` layout projection, serta View Transitions API bawaan browser agar tetap mulus di HP menengah/bawah.
- **Tanpa gerak idle/dekoratif:** hindari animasi berulang terus-menerus, bounce berlebihan, atau stagger lambat pada daftar panjang.
- **Wajib patuh `prefers-reduced-motion`:** aktifkan `<MotionConfig reducedMotion="user">` dan fallback CSS `@media (prefers-reduced-motion: reduce)` agar transisi berpindah instan/cross-fade singkat tanpa menghilangkan indikator perubahan keadaan.

## Logo ormawa & riwayat referensi

- Logo contoh lokal dan lisensinya tercatat di [SOURCES.md](prototype/public/logos/SOURCES.md); jangan mengubah warna internal logo mengikuti aksen Orka. Kolaborasi tetap satu kegiatan dengan seluruh penyelenggara dan fallback inisial bila logo belum tersedia.
- Acuan sebelumnya (`D-54` ink blue, `D-55` ultramarine `#002FA7`, serta eksplorasi `A-17`–`A-21`) disimpan sebagai riwayat di `PALETTE_REVIEW.md`, `UI_READABILITY_REVIEW.md`, dan `DESIGN_REFERENCES.md`; bukan acuan implementasi aktif.
- `UX_SPEC.md`, `F0_UX_SPEC.md`, `BUSINESS_RULES.md`, dan `ACCESS_CONTROL.md` mengatur struktur isi, aturan produk, dan kewenangan akses.

## Akses, keadaan data, dan pemeriksaan desain

Halaman publik terbaca tanpa login. Halaman masuk menyebut "Gunakan akun Google resmi ormawa". Login saja tidak memberi hak tulis. Kontak WhatsApp hanya tampil kepada PIC/BEM terverifikasi; jangan mengirimkannya ke payload/HTML publik. Audit mencatat akun resmi ormawa tanpa mengklaim identitas pengurus individual.

- **Memuat:** struktur stabil, skeleton tanpa kedipan berlebihan.
- **Kosong:** sebutkan konteks periode/filter; jangan menyimpulkan ruangan pasti tersedia atau kampus tidak punya kegiatan.
- **Gagal memuat:** pesan jelas dan tombol "Coba lagi"; tidak berubah menjadi keadaan kosong.
- **Gagal menyimpan / konflik versi:** pertahankan isian, tampilkan kesalahan dekat field dan informasi terbaru.

**Daftar periksa aksesibilitas & QA desain:**

1. Kontras teks biasa >= 4,5:1, teks besar >= 3:1, kontrol/ikon bermakna >= 3:1 (termasuk hover, focus, dan status).
2. Keyboard navigation penuh, focus order logis, focus trap & return focus pada L3 drawer/dialog, target sentuh >= 44 × 44 CSS px.
3. Zero horizontal overflow pada lebar `360`, `768`, dan `1280` CSS px serta zoom `200%`.
4. Nama panjang, kolaborasi banyak penyelenggara, jadwal tentatif, bulan kosong L1, dan periode arsip tetap terbaca.
5. Verifikasi `prefers-reduced-motion`, kondisi memuat/kosong/gagal/sukses, tidak ada sisa teks mockup/kode internal, dan `Ruang uji UI` hanya muncul dengan `?dev=1`.
6. Tidak ada klaim izin resmi, ruangan pasti tersedia, atau identitas individu dari akun bersama yang timbul dari tampilan.

Pemeriksaan ini melengkapi AC-19/21/24/29/30/31 dalam [ACCEPTANCE_CRITERIA.md](ACCEPTANCE_CRITERIA.md).
