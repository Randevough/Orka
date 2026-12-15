# Panduan desain Orka

Pembaruan dokumen: 15 Desember 2026. Acuan aktif: **Alabaster + Deep Emerald (Opsi 1)** dengan **1 Shared Workspace Shell (`ProgramsLayout`)**, **Popover/Menu non-modal (`modal={false}`)**, serta paket elevasi seluruh halaman (*whole-page elevation*). Menggantikan acuan lama D-55 (`#002FA7`) dan Terracotta (`#B84326`). Karakter: editorial-utility kampus yang segar, crisp, tenang, dan terasa seperti produk siap pakai.

Dokumen ini menjadi acuan visual aktif. Jika catatan eksplorasi atau usulan lama berbeda, gunakan keputusan aktif di dokumen ini. Detail aturan bisnis tetap mengikuti dokumen produk terkait.

## Identitas visual aktif

Orka memisahkan **Primary CTA** (Deep Ink `#141514`) dari **Single Brand Accent** (Deep Emerald `#135E46`) di atas kanvas kertas terang Alabaster (`#F8F8F7`), sehingga tombol utama terasa tegas dan netral, aksen brand segar tanpa kesan kusam, dan logo ormawa multicolor tetap menonjol alami.

- **Primary Text & Primary CTA:** Deep Ink `#141514` dengan teks `#FFFFFF` (hover `#2A2C2A`). Teks pendukung/metadata memakai `#5B5D5B` (kontras `6,64:1`).
- **Single Brand Accent:** Deep Emerald `#135E46` (hover `#0D4735`, soft `#EAF4F0`, border `#C4DFD4`). Kontras terukur: teks putih di atas accent `7,73:1`, accent di atas soft `6,88:1`, teks utama di atas permukaan putih `18,31:1` (lolos WCAG AA & AAA untuk teks utama). Dipakai selektif pada titik wordmark, fokus keyboard, indikator tab/navigasi aktif, highlight `Bulan ini` / `Bulan berjalan`, dan pill tanggal terpilih.
- **Pembedaan tegas dengan status `Disetujui`:** Karena aksen brand berwarna hijau zamrud, badge `Disetujui` wajib memakai **ikon centang eksplisit + bentuk pill + tint mint lembut** (`#1E6049` di atas `#EBF7F1`) agar tidak pernah tertukar dengan kontrol interaktif beraksen Deep Emerald.
- **Identitas penyelenggara:** Tidak ada blok warna kategori besar pada kalender. Semua bar memakai bahasa visual yang konsisten; **nama dan logo membedakan penyelenggara**. Logo ormawa tetap multicolor dan tidak diwarnai ulang. Seluruh sisa `--org-ink: #002fa7` / `#8b9fce` di `revision.css` dan `rgb(0 47 167 / ...)` di `timeline.css` wajib dihapus dan diganti token semantik aktif.
- **Kalibrasi status:**
  - `planned` / info: slate netral `#3B4A5A` pada `#EEF2F6`
  - `pending` / warning: amber `#855C09` pada `#FBF3D9`
  - `approved` / success: mint `#1E6049` pada `#EBF7F1` (wajib + ikon centang)
  - `rejected` / danger: merah `#AD2E2E` pada `#FCF0F0` (wajib + ikon/label)
  - Strip `Perlu dicek` di `/kelola` memakai aksen amber/ink hangat (bukan Emerald) agar urgensi tetap terbaca.

## Sistem permukaan & tekstur (L0–L3)

Seluruh halaman (publik maupun `/kelola`, `/admin`, `/masuk`) memakai **4 level kedalaman permukaan** yang seragam tanpa kotak `.calendar-panel` ganda:

1. **L0 Canvas (`#F8F8F7`):** Kanvas Alabaster dengan static SVG paper grain (`fractalNoise`, `opacity: 0.025–0.03`, `pointer-events: none`). Hindari dot-grid, blueprint grid, atau glow dekoratif.
2. **L1 Recessed Well (`#EFEFED`, tanpa border):** Permukaan masuk untuk track pill `SlidingTabs`, kartu bulan kosong pada Ringkasan, dan kotak catatan/info ringan.
3. **L2 Active Surface (`#FFFFFF` + hairline `rgb(20 21 20 / 0.08)` + shadow tipis):** Khusus untuk kartu bulan berisi proker, matrix Timeline, grid Kalender, agenda row `/ruangan`, dan kartu kerja `/kelola` & `/admin`.
4. **L3 Slide-Over Sheet (`#FFFFFF` + shadow tegas + backdrop dim):** Untuk drawer detail proker/edit (`480 px` desktop, bottom sheet HP) dan dialog modal.

## Token warna produk

Sumber implementasi: [tokens.css](prototype/src/tokens.css).

| Token | Nilai | Peran |
| --- | --- | --- |
| `--page` | `#F8F8F7` | L0 Canvas Alabaster (+ static SVG `fractalNoise` 0.025–0.03) |
| `--well` / `--subtle` | `#EFEFED` | L1 Recessed well (track pill, bulan kosong, hover netral) |
| `--surface` | `#FFFFFF` | L2 Active surface & L3 Slide-over sheet |
| `--hairline` | `rgb(20 21 20 / 0.08)` | Garis pemisah halus L2 dan control strip |
| `--hairline-strong` | `rgb(20 21 20 / 0.14)` | Garis batas interaktif / hover border |
| `--border` | `#E4E4E0` | Garis dekoratif netral |
| `--control-border` | `#767876` | Batas input/kontrol (kontras >= 3:1) |
| `--text` | `#141514` | Deep Ink untuk teks utama (`18,31:1` di atas `#FFF`) |
| `--muted` | `#5B5D5B` | Metadata & teks pendukung (`6,64:1` di atas `#FFF`) |
| `--primary` | `#141514` | Primary CTA (Deep Ink) |
| `--primary-hover` | `#2A2C2A` | Hover primary CTA |
| `--on-primary` | `#FFFFFF` | Teks di atas primary CTA |
| `--accent` | `#135E46` | Single Brand Accent Deep Emerald (`7,73:1` untuk teks putih) |
| `--accent-hover` | `#0D4735` | Hover aksen emerald |
| `--accent-soft` | `#EAF4F0` | Bidang aksen lembut (`6,88:1` untuk `--accent`) |
| `--accent-border` | `#C4DFD4` | Garis aksen halus |
| `--focus` | `#135E46` | Fokus keyboard (`outline: 2px solid`, `outline-offset: 2px`) |
| `--info-text` | `#3B4A5A` | Teks informasi (`Rencana`) |
| `--info-bg` | `#EEF2F6` | Bidang informasi |
| `--warning-text` | `#855C09` | Teks peringatan (`Menunggu keputusan`) |
| `--warning-bg` | `#FBF3D9` | Bidang peringatan |
| `--success-text` | `#1E6049` | Teks disetujui/berhasil (`Disetujui`, wajib + ikon centang) |
| `--success-bg` | `#EBF7F1` | Bidang disetujui/berhasil |
| `--danger-text` | `#AD2E2E` | Teks kesalahan/ditolak (`Ditolak`, wajib + ikon/label) |
| `--danger-bg` | `#FCF0F0` | Bidang kesalahan/ditolak |

Teks biasa minimal `4,5:1` dan fokus/kontrol bermakna `3:1`. Token diperiksa melalui script `check`; UI aktual tetap perlu review pada kondisi fokus/hover/modal.

## Tipografi operasional, jarak, dan bentuk

Font aktif: **Geist Sans** (dimuat lokal melalui Fontsource, fallback `system-ui, sans-serif`). Teks isi/aksi utama dan dropdown default **16 px**, label **15 px**, keterangan dan badge minimal **14 px** (jangan mengecilkan teks HP menjadi 8–12 px).

| Peran | Ukuran dan bobot usulan |
| --- | --- |
| Judul halaman | 28 px HP, 32–36 px desktop; 700; line-height 1,2 |
| Judul bagian | 20–24 px; 600–700; line-height 1,3 |
| Judul kartu | 16–18 px; 600; line-height 1,4 |
| Isi dan input | 16 px; 400–500; line-height 1,5 |
| Tombol dan pilihan dropdown | 16 px; 500–600; line-height 1,5 |
| Label formulir | 15 px; 500–600; line-height 1,5 |
| Metadata, bantuan, badge | Minimal 14 px; 400–600; line-height 1,4–1,6 |

Gunakan `font-variant-numeric: tabular-nums` pada jam, tanggal, dan angka jumlah.

- Skala jarak: 4, 8, 12, 16, 24, 32, 48 px.
- Konten maksimal `1200 px`; formulir tunggal maksimal sekitar `680 px`.
- Gutter `16 px` HP, `24 px` tablet, `32 px` desktop. Radius: kontrol `8–10 px`, kartu `12–16 px`, drawer/dialog `16 px`.
- Ikon SVG garis konsisten (`20 px` kontrol, `24 px` konteks utama, stroke `1,75–2 px`). Hindari panah `→` dekoratif pada tombol `Masuk`, guard akses, dan footer kartu.

## Filter Dropdown Non-Modal (Fix A — Anti Screen-Shift)

Untuk mencegah pergeseran horizontal layar di Windows akibat bentrokan `html { scrollbar-gutter: stable; }` dengan scroll-lock bawaan Radix `Select`:

- **Filter toolbar** (`Periode`, `Ormawa`, `Minggu`) wajib memakai **Popover / DropdownMenu non-modal (`modal={false}`)** dengan **auto-apply langsung saat item diklik** (tanpa tombol `Terapkan`) sehingga membuka filter tidak pernah mengunci scroll `body` dan menghasilkan **0 px layout shift**. Khusus filter `Ruangan` di `/ruangan` (3 opsi), gunakan **1-klik pill langsung** di Left Rail untuk memangkas klik dari 2 → 1.
- Trigger hover/terbuka: surface L1 `#EFEFED` dengan `--hairline-strong`.
- Item hover / highlight keyboard: surface `#EFEFED`; item terpilih memakai tint `#EAF4F0` dengan teks `#141514` tebal dan ikon check `#135E46`. Logo ormawa tetap berwarna alami.
- Fokus keyboard memakai ring `#135E46` 2 px. `Escape` hanya menutup menu, tidak menutup dialog induk.

## Arsitektur tata letak & elevasi seluruh halaman

Publik melihat wordmark `orka.`, `Kalender proker`, `Pemakaian ruangan`, dan `Masuk`. Akun terverifikasi mendapat `Jadwal Ormawaku` (`/kelola`); pengelola BEM mendapat `Kelola platform` (`/admin`). Breakpoint: `< 640 px` HP, `640–1023 px` tablet, `>= 1024 px` desktop.

- **Active Nav Global (`AppShell`):** Tab topbar `Kalender proker` wajib aktif baik pada rute `/kalender` (termasuk `/kalender/:bulan`) maupun `/timeline`.

### 1. Shared `ProgramsLayout` (Persistent Workspace Shell)

- **Sticky Header (64 px):** Tipis, 1 px bottom hairline (`--hairline`), latar transparan ber-blur serasi `#F8F8F7`.
- **Baris Judul Kontekstual:** Judul `Kalender Proker` + dropdown `Tahun Akademik` inline + `? Panduan`. Tanpa eyebrow uppercase atau slogan generik.
- **Persistent Control Strip:** Duduk langsung di atas L0 Canvas dengan 1 px bottom hairline: `[ Tahun Akademik | Ringkasan / Timeline / Kalender | Filter Ormawa ]` (+ `Reset` saat filter aktif). `SlidingTabs` di-hoist di parent `ProgramsLayout`.

### 2. Mode `Ringkasan` (`/kalender`)

- **Ringkasan konteks periode:** 1 baris faktual di atas grid 12 bulan tanpa em dash (gunakan `–` untuk rentang bulan dan `·` sebagai pemisah).
- **Elevasi `MonthCard`:**
  - **1 zona metrik ringkas (hapus angka duplikat):** Tampilkan jumlah pelaksanaan `tabular-nums` di pojok kanan atas, dan padatkan footer menjadi 1 baris (`6 pengerjaan · 1 tentatif` + `OrgStack` rapat), tanpa mengulang angka pelaksanaan dan tanpa 2 angka raksasa bertumpuk.
  - **Tinggi natural tanpa void kosong:** Kurangi `min-height` kartu agar bulan dengan 1 proker tidak menyisakan lubang kosong lebar; buang panah yatim di footer.
  - **Highlight `Bulan ini`:** Kartu bulan berjalan mendapat penanda aksen Deep Emerald halus (border aksen tipis + badge kecil `Bulan ini`).
  - **Kontras padat vs kosong (anti-slop):** Bulan berisi proker memakai L2 `#FFFFFF` + hairline + shadow tipis; bulan kosong turun ke L1 `#EFEFED` datar tanpa shadow dan tanpa border `dashed`. Dilarang menambah prefix angka bulan (`10 · OKT`), density pulse pips, atau hover *fan-out* pada `OrgStack`.

### 3. Mode `Timeline` (`/timeline`)

- **Bounded Vertically Scrollable Gantt Matrix:**
  - Bungkus `.timeline-scroll` dalam `max-height: clamp(460px, calc(100dvh - 300px), 700px); overflow: auto; overscroll-behavior: contain;`.
  - **Sticky 2 arah:** Pojok kiri atas `Proker & penyelenggara` (`position: sticky; top: 0; left: 0; z-index: 5`), header bulan (`position: sticky; top: 0; z-index: 4`), kolom identitas kiri (`position: sticky; left: 0; z-index: 3`).
- **Muat 12 bulan di desktop tanpa terpotong:** Kolom identitas kiri `230–240 px` + 12 kolom bulan `minmax(68px, 1fr)` (total `1046–1200 px`, pas di `.page-shell` `1200 px`; tetap scroll horizontal di tablet/HP).
- **Craft baris & legend (Dual-Track Runway + Milestone Pin):**
  - Tinggi baris lebih compact (`56–68 px`). **Runway Bar** pengerjaan memakai fill solid lembut (`--accent-soft` + border `--accent-border` + start-cap kiri `3 px` `--accent` + teks `--accent`), label disingkat (`Sep` untuk 1 bulan setelah dedup, `Sep–Nov` untuk rentang; detail penuh di tooltip/drawer), dan hapus `.timeline-bar-outside-label` yang menabrak grid.
  - **Milestone Pin** pelaksanaan memakai **diamond solid (`#135E46`)** untuk tanggal pasti dan **diamond berlubang garis putus-putus (*hollow dashed diamond*)** untuk pelaksanaan tentatif.
  - Garis `Bulan berjalan` penuh 100% tinggi (`grid-row: 1 / -1`) + highlight kolom tipis.
  - Hapus selector lama `.timeline-key > span` agar ikon legend pill, diamond, dan garis vertikal tampil presisi.

### 4. Mode `Kalender` (`/kalender/:bulan`)

- Klik tab `Kalender` membuka bulan berjalan/terakhir dilihat di dalam `ProgramsLayout` dengan sub-bar ringkas (`‹ Bulan Tahun ›`, `Grid | Agenda`, `Semua bulan`).
- **Desktop Split View (65% / 35%):** Grid 7 kolom di kiri, panel detail hari sticky di kanan.
- **Highlight tanggal terpilih (fix blok hitam 184 px):** Jangan mewarnai seluruh sel tanggal dengan `--primary`; sorot hanya angka tanggal dengan pill Deep Emerald (`layoutId="selected-day-pill"`) + tint lembut `#EAF4F0` di sel.
- **Panel kanan compact:** Tampilkan tanggal di atas judul kegiatan (bukan lebar kolom tanggal tetap `170 px` yang menjepit judul). Bar kegiatan memakai palet Alabaster + Deep Emerald/Ink. Pisahkan `Tanggal belum ditentukan` dari grid.

### 5. `Pemakaian Ruangan` (`/ruangan`)

- **Hapus CTA login ganda:** Tombol `Masuk sebagai PIC` di header diturunkan menjadi tombol sekunder/outline (CTA hitam solid tunggal ada di topbar).
- **Desktop 2-kolom asimetris:** Left Rail (`280 px`) lebih rapat agar banner penutupan ruangan selalu terlihat di atas fold, dengan filter `Ruangan` (3 opsi) sebagai **1-klik pill toggle** langsung; Right Canvas (`1fr`) **dikelompokkan per hari** (`Senin, 16 Nov`, `Rabu, 18 Nov`).
- **Room Ledger Row padat (~76–88 px):** Jam `tabular-nums` + 1 garis status kiri `3 px` (warna mengikuti status izin, tanpa variasi solid/putus/titik) | judul + metadata 1 baris (`Ruangan · Ormawa`) di tengah | status badge (`6 px` stamp) + chevron `›` di kanan. Seluruh baris **1-klik langsung** membuka `UsageDetail` (tanpa tombol kotak `Detail` polos dan tanpa accordion perantara).
- Slot kosong tetap berbunyi: *"Belum ada pemakaian tercatat. Tetap cek dan urus izin melalui jalur resmi kampus."*

### 6. `Masuk` (`/masuk`), `Jadwal Ormawaku` (`/kelola`), & `Kelola Platform` (`/admin`)

- **Masuk (`/masuk`):** Centered auth card editorial (wordmark `orka.`, ringkasan akses resmi ormawa, tombol Google tegas, tanpa inline style). Panel `Ruang uji akses` wajib disembunyikan di balik `?dev=1`.
- **Jadwal Ormawaku (`/kelola`):** Seragamkan ke permukaan L0/L2 tanpa `.calendar-panel` ganda; strip `Perlu dicek` memakai amber/ink hangat dengan teks deadline konkret (tanpa progress bar/ring 168h); `Masih jalan` & `Konfirmasi semua` tetap **1-klik langsung**. Area kiri kartu (Proker maupun Ruangan) **1-klik langsung** membuka drawer/detail; jenis (`Proker`/`Ruangan`) cukup teks metadata biasa (sisakan badge hanya untuk status izin & peringatan); kontrol status inline memakai custom pill menu `modal={false}` (2 klik, langsung simpan).
- **ProgramDrawer:** Aksi `Ubah jadwal` pada sesi tampil **inline** (tidak disembunyikan di dalam `⋯`), dan perubahan field sesi langsung diterapkan saat klik `Simpan perubahan` (hapus langkah ganda `Terapkan jadwal sesi`).
- **Kelola Platform (`/admin`):** Tambah count pill pada tab yang butuh aksi (`Tindak lanjut`, `Ormawa & akses`, `Peninjauan`); sediakan aksi cepat/langsung di `Tindak lanjut` tanpa lempar tab sia-sia; variasikan kepadatan baris antar tab (`Ruangan` & `Riwayat` lebih ringkas); bersihkan seluruh kode `Q-xx` dan kata `simulasi`.

## Disiplin Badge Split & Click Budget

- **Badge Split:** Pisahkan **Stempel Izin (`6 px` radius + border tipis + ikon centang untuk `Disetujui`)** dari **teks metadata polos tanpa kotak** (`Proker`/`Ruangan`, `+6 lainnya`, hitungan pengerjaan).
- **Click Budget:** Maksimal `1 klik` untuk membuka detail dari kartu/baris mana pun (`/kalender`, `/timeline`, `/ruangan`, `/kelola`); filter dropdown auto-apply tanpa tombol `Terapkan`; form `Tambah jadwal` tetap `1-step submit` (tanpa wizard bertingkat).

## Standar copy produk & kebersihan UI

- **Nol em dash (`—`):** Dilarang menggunakan em dash (`—`) di teks antarmuka. Gunakan en dash (`–`) atau tanda hubung (`-`) untuk rentang tanggal/bulan, dan `·` atau `:` untuk pemisah teks.
- **Bebas label mockup/simulasi & kode internal:** Dilarang menampilkan frasa *"ruang uji"*, *"mockup"*, *"simulasi"*, *"Alur UI"*, *"Mode baca"*, atau kode `(Q-xx)` / `(D-xx)` pada tampilan normal.
- **Dev tools tersembunyi:** Seluruh panel uji (`Ruang uji UI`, `Ruang uji akses`) wajib berada di balik `?dev=1`.
- **Bahasa konsisten:** Bahasa Indonesia yang konkret dan singkat (`ormawa`, `proker`, `PIC`, `BEM`).

## Gerak dan transisi premium selektif (`ENERGY 2 / RHYTHM 2 / MOTION 2`)

Pustaka **`motion`** disetujui untuk `layoutId` dan mikro-interaksi *spring*, wajib dibungkus `<MotionConfig reducedMotion="user">` di root aplikasi.

| Titik interaksi | Pola gerak | Tujuan pengalaman |
| --- | --- | --- |
| Tab & sub-toggle (`ProgramsLayout`, `/kelola`, `/admin`) | **`motion` `layoutId` sliding pill** | Indikator aktif meluncur mulus tanpa unmount |
| Pilih tanggal di Detail Bulan (`/kalender/:bulan`) | **`layoutId="selected-day-pill"`** pada angka tanggal + cross-fade ringan (`140–150 ms`) di panel kanan | Menghubungkan klik kalender kiri dengan daftar kanan secara taktil |
| Baris `Perlu dicek` & aksi 1-klik (`/kelola`) | **`AnimatePresence` + `layout` collapse** (`<= 220 ms`) + morph ikon centang Emerald | Item terkonfirmasi melipat naik mulus, tidak lenyap mendadak |
| Drawer, modal & filter popover | **Spring sheet** (`ProgramDrawer`), **origin-aware popover** (`scale 0,97->1`, `120 ms`), sinkronisasi hover baris Timeline | Transisi terkontrol tanpa loncatan layout atau jeda saat ganti filter |

**Disiplin implementasi:** Hanya 4 gerak fungsional di atas (pergantian filter/tab konten tetap instan/snappy tanpa fade-in delay). GPU-only (`transform`, `opacity`, `clip-path`, `motion` layout projection), 100% interruptible, durasi cepat (`120–220 ms`), tanpa animasi idle/pulse berulang, dan patuh `prefers-reduced-motion`.

## Akses, keadaan data, dan pemeriksaan desain

Halaman publik terbaca tanpa login. Kontak WhatsApp hanya tampil kepada PIC/BEM terverifikasi dan tidak masuk payload publik. Audit mencatat akun resmi ormawa tanpa mengklaim identitas individu.

**Daftar periksa aksesibilitas & QA desain:**

1. Kontras teks biasa `>= 4,5:1`, teks besar `>= 3:1`, kontrol/ikon bermakna `>= 3:1` (termasuk hover, focus, dan badge `Disetujui` vs aksen Emerald).
2. Keyboard navigation penuh, focus trap & return focus pada drawer/dialog, target sentuh `>= 44 × 44 CSS px`.
3. Zero horizontal overflow pada lebar `360`, `768`, dan `1280 CSS px` serta zoom `200%`; `0 px` layout shift saat membuka semua filter dropdown di Windows.
4. Nol sisa `#002FA7`, nol em dash (`—`), nol copy mockup/simulasi/`Q-xx` pada URL normal (`?dev=1` saja untuk panel uji).
5. Verifikasi `prefers-reduced-motion`, kondisi memuat/kosong/gagal/sukses, dan tidak ada klaim izin resmi atau ruangan pasti tersedia.

Pemeriksaan ini melengkapi AC-19/21/24/29/30/31 dalam [ACCEPTANCE_CRITERIA.md](ACCEPTANCE_CRITERIA.md).
