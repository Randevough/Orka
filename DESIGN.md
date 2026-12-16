# Panduan desain Orka

Pembaruan dokumen: 16 Desember 2026. Acuan aktif: **Alabaster + Deep Emerald (Opsi 1)** dengan **Zero Single-Side Borders**, **Mature `MonthCard` Ringkasan**, **Orka Slim Architectural Rail Timeline**, **2-Tier Restrained Status Badges**, **Full-Width Scalable `/ruangan` Filter Toolbar**, **Popover/Menu non-modal (`modal={false}`)**, dan **Fixed-Frame Backdrop-Close Modals**. Menggantikan acuan lama D-55 (`#002FA7`) dan Terracotta (`#B84326`). Karakter: editorial-utility kampus yang segar, crisp, tenang, dan terasa seperti produk siap pakai.

Dokumen ini menjadi acuan visual aktif. Jika catatan eksplorasi atau usulan lama berbeda, gunakan keputusan aktif di dokumen ini. Detail aturan bisnis tetap mengikuti dokumen produk terkait.

## Identitas visual aktif

Orka memisahkan **Primary CTA** (Deep Ink `#141514`) dari **Single Brand Accent** (Deep Emerald `#135E46`) di atas kanvas kertas terang Alabaster (`#F8F8F7`), sehingga tombol utama terasa tegas dan netral, aksen brand segar tanpa kesan kusam, dan logo ormawa multicolor tetap menonjol alami.

- **Primary Text & Primary CTA:** Deep Ink `#141514` dengan teks `#FFFFFF` (hover `#2A2C2A`). Teks pendukung/metadata memakai `#5B5D5B` (kontras `6,64:1`).
- **Single Brand Accent:** Deep Emerald `#135E46` (hover `#0D4735`, soft `#EAF4F0`, border `#C4DFD4`). Kontras terukur: teks putih di atas accent `7,73:1`, accent di atas soft `6,88:1`, teks utama di atas permukaan putih `18,31:1` (lolos WCAG AA & AAA untuk teks utama). Dipakai selektif pada titik wordmark, fokus keyboard, indikator tab/navigasi aktif, highlight `Bulan ini` / `Bulan berjalan`, dan pill tanggal terpilih.
- **Pembedaan tegas dengan status `Disetujui`:** Karena aksen brand berwarna hijau zamrud, badge `Disetujui` memakai **pill netral `#FFFFFF` + border `1px` `--hairline-strong` + ikon centang eksplisit `12 px` Deep Emerald (`#135E46`) + teks `#141514`** agar tidak pernah tertukar dengan kontrol interaktif beraksen Deep Emerald.
- **Identitas penyelenggara:** Tidak ada blok warna kategori besar pada kalender. Semua bar memakai bahasa visual yang konsisten; **nama dan logo membedakan penyelenggara**. Logo ormawa tetap multicolor dan tidak diwarnai ulang. Seluruh sisa `--org-ink: #002fa7` / `#8b9fce` di `revision.css` dan `rgb(0 47 167 / ...)` di `timeline.css` wajib dihapus dan diganti token semantik aktif.
- **Kalibrasi status (2-Tier Restrained Badge System, kontras `>= 4,5:1` WCAG AA):**
  - **Tier 1 - Status Utama (netral, nol clutter pastel):** `Rencana`, `Menunggu keputusan`, `Disetujui`, `Ditolak` memakai latar `#FFFFFF`, border `1px solid var(--hairline-strong)`, teks `#141514` (`18,31:1`), dibedakan lewat indikator kiri semantik (dot `6px` `#64748B` / `#D97706` / `#DC2626`, atau ikon centang `12px` `#135E46` untuk `Disetujui`).
  - **Tier 2 - Flag Pengecualian / Aksi (soft tint khusus perhatian):** `Perlu penyesuaian` (`#8A5A00` di `#FEF7E6`, border `#EFE0B4`, dot `#D97706`) dan `Peninjauan` (`#9F1239` di `#FDF2F4`, border `#F0CFD6`, dot `#C2415E`).
  - Strip `Perlu dicek` di `/kelola` memakai aksen amber/ink hangat (bukan Emerald) agar urgensi tetap terbaca.

## Aturan Border Seragam (Zero Single-Side Accent Borders)

Dilarang keras memakai komponen dengan **border aksen satu sisi saja** (misalnya `border-top` / `inset 0 2px 0` pada kartu bulan berjalan `.month-card--current`, atau `border-left: 3px solid` pada baris pemakaian ruangan dan banner penutupan). Seluruh kartu, baris, dan banner peringatan wajib memakai **border keliling `1px` seragam** dipadukan dengan elevasi permukaan/ring halus.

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
| `--info-text` | `#334155` | Teks informasi (`Rencana`) |
| `--info-bg` | `#F4F6F8` | Bidang informasi (border `#DCE2E8`, dot `#64748B`) |
| `--warning-text` | `#7A5208` | Teks peringatan (`Menunggu keputusan`, `Perlu penyesuaian`) |
| `--warning-bg` | `#FEF9EB` | Bidang peringatan (border `#EFE0B4`, dot `#C4841D` / `#D97706`) |
| `--review-text` | `#8A2C40` | Teks peninjauan (`Peninjauan`) |
| `--review-bg` | `#FDF3F5` | Bidang peninjauan (border `#F0CFD6`, dot `#C2415E`) |
| `--success-text` | `#165740` | Teks disetujui/berhasil (`Disetujui`, wajib + ikon centang) |
| `--success-bg` | `#EEF8F3` | Bidang disetujui/berhasil (border `#C5E2D6`, ikon `#135E46`) |
| `--danger-text` | `#9E2424` | Teks kesalahan/ditolak (`Ditolak`) |
| `--danger-bg` | `#FDF2F2` | Bidang kesalahan/ditolak (border `#F2CECE`, dot `#DC2626`) |

Teks biasa minimal `4,5:1` dan fokus/kontrol bermakna `3:1`. Token diperiksa melalui script `check`; UI aktual tetap perlu review pada kondisi fokus/hover/modal.

## Tipografi operasional, jarak, dan bentuk

Font aktif: **Geist Sans** (dimuat lokal melalui Fontsource, fallback `system-ui, sans-serif`). Teks isi/aksi utama dan dropdown default **16 px**, label **15 px**, keterangan dan teks pendukung minimal **14 px** (pengecualian terukur: status badge ringkas dan label runway/filter mini memakai **12 px** medium dengan kontras `>= 4,5:1`; jangan mengecilkan teks isi HP menjadi 8-11 px).

| Peran | Ukuran dan bobot usulan |
| --- | --- |
| Judul halaman | 28 px HP, 32–36 px desktop; 700; line-height 1,2 |
| Judul bagian | 20–24 px; 600–700; line-height 1,3 |
| Judul kartu | 16–18 px; 600; line-height 1,4 |
| Isi dan input | 16 px; 400–500; line-height 1,5 |
| Tombol dan pilihan dropdown | 16 px; 500–600; line-height 1,5 |
| Label formulir | 15 px; 500–600; line-height 1,5 |
| Metadata dan bantuan | Minimal 14 px; 400-500; line-height 1,4-1,6 |
| Status badge & label runway | 12 px; 500; line-height 1 (kontras >= 4,5:1) |

Gunakan `font-variant-numeric: tabular-nums` pada jam, tanggal, dan angka jumlah.

- Skala jarak: 4, 8, 12, 16, 24, 32, 48 px.
- Konten maksimal `1200 px`; formulir tunggal maksimal sekitar `680 px`.
- Gutter `16 px` HP, `24 px` tablet, `32 px` desktop. Radius: kontrol `8–10 px`, kartu `12–16 px`, drawer/dialog `16 px`.
- Ikon SVG garis konsisten (`20 px` kontrol, `24 px` konteks utama, stroke `1,75–2 px`). Hindari panah `→` dekoratif pada tombol `Masuk`, guard akses, dan footer kartu.

## Filter Dropdown Non-Modal (Fix A - Anti Screen-Shift)

Untuk mencegah pergeseran horizontal layar di Windows akibat bentrokan `html { scrollbar-gutter: stable; }` dengan scroll-lock bawaan Radix `Select`:

- **Filter toolbar** (`Periode`, `Ormawa`, `Minggu`, dan **Searchable `Ruangan` Combobox**) wajib memakai **Popover / DropdownMenu non-modal (`modal={false}`)** dengan **auto-apply langsung saat item diklik** (tanpa tombol `Terapkan`) sehingga membuka filter tidak pernah mengunci scroll `body` dan menghasilkan **0 px layout shift**. Khusus `Ruangan` di `/ruangan`, popover menyertakan input pencarian inline (`Cari ruangan...`) agar tetap cepat dan rapi untuk 15-30+ ruangan kampus.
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

- **Ringkasan konteks periode:** 1 baris faktual di atas grid 12 bulan tanpa em dash (gunakan `-` untuk rentang bulan dan koma atau `/` sebagai pemisah bersih).
- **Elevasi & Proporsi Matang `MonthCard`:**
  - **Proporsi padat tanpa void kosong:** Kunci `min-height: 196-210px` dengan `padding: 16px 18px` agar kartu bulan sepi (`Desember 2026` dengan 1 proker) terasa proporsional, bukan menyisakan ruang kosong lebar; buang panah yatim di footer.
  - **Highlight `Bulan ini` (nol border atas satu sisi):** Hapus `box-shadow: inset 0 2px 0 var(--accent)`. Gunakan **border keliling `1px` seragam** (`1px solid #C4DFD4`) + ring halus (`0 0 0 1px rgba(19, 94, 70, 0.12)`) + tint permukaan lembut (`#F9FCFA`) dipadukan dengan pill `Bulan ini`.
  - **Count chip tenang (hapus angka `0` telanjang raksasa):** Ganti angka pojok kanan besar telanjang dengan **chip hitungan `24px` recessed** (`#EFEFED`, `tabular-nums`) pada bulan aktif; pada bulan kosong, jangan tampilkan angka `0` besar tebal (cukup `0` muted ringan atau `Kosong`).
  - **Kontras padat vs kosong yang jelas:** Bulan berisi proker memakai L2 `#FFFFFF` + border `1px` `--hairline` + shadow tipis, dengan hover lift lembut (`translateY(-1px)` + shadow `0 6px 16px -6px rgb(20 21 20 / 0.10)`). Bulan kosong turun tegas ke **L1 recessed datar `#F2F2EF`** (`border: 1px solid rgba(20, 21, 20, 0.06)`, nol shadow, judul bulan muted, teks `Belum ada jadwal` rata atas).
  - **Baris proker scannable (maks 2 baris):** Tampilkan judul proker + metadata ringkas dengan **petunjuk tanggal atau status `Tentatif` + nama ormawa** (`12 Sep, BEM Contoh` atau `Tentatif, UKM Seni`). Tautan overflow `+N lainnya` memakai teks muted tenang (`12.5px`, `--muted`), bukan hijau mencolok.
  - **Footer crisp:** `padding-top: 10px` dengan `border-top: 1px solid var(--hairline)`, kiri menampilkan hitungan pengerjaan ringkas (`6 pengerjaan`), kanan menampilkan `OrgStack` rapat (`20px` avatar dengan ring putih `1.5px`). Dilarang menambah prefix angka bulan, density pulse pips, atau hover *fan-out*.

### 3. Mode `Timeline` (`/timeline`)

- **Ruang napas kartu (Card Padding Discipline):**
  - Bar atas (caption + legend) wajib memiliki ruang napas lega di dalam kartu L2: `padding: 16px 20px` (HP/tablet) dan `padding: 18px 24px` (desktop), dengan `border-bottom: 1px solid var(--hairline)`. Teks kiri maupun item legend kanan tidak boleh pernah menempel ke border luar kartu.
  - Footer info bawah (`N proker belum mengisi timeline...`) wajib memiliki `padding: 14px 20px` (HP/tablet) dan `padding: 16px 24px` (desktop) dengan `border-top: 1px solid var(--hairline)` dan latar lembut `var(--page)` (`#F8F8F7`) agar batas bawah kartu tetap bersih dan tidak mepet.
- **Bounded Vertically Scrollable Gantt Matrix:**
  - Bungkus `.timeline-scroll` dalam `max-height: clamp(460px, calc(100dvh - 300px), 700px); overflow: auto; overscroll-behavior: contain;`.
  - **Sticky 2 arah:** Pojok kiri atas `Proker & penyelenggara` (`position: sticky; top: 0; left: 0; z-index: 5`), header bulan (`position: sticky; top: 0; z-index: 4`), kolom identitas kiri (`position: sticky; left: 0; z-index: 3`).
- **Muat 12 bulan di desktop tanpa terpotong:** Kolom identitas kiri `230-240 px` + 12 kolom bulan `minmax(68px, 1fr)` (total `1046-1200 px`, pas di `.page-shell` `1200 px`; tetap scroll horizontal di tablet/HP).
- **Signature Orka Timeline Style (Option A: Slim Architectural Rail, Continuous Now-Line, Refined Diamond):**
  - **Orka Slim Architectural Rail (Indikator `Pengerjaan`):** Ganti kapsul hijau pucat + dot (yang menyerupai status badge memanjang) dengan **jalur arsitektural ramping `6px`** berwarna Deep Emerald (`#135E46`, `border-radius: 999px`, `opacity: 0.88` dan `1.0` saat hover) dengan **node ujung (end-cap) halus** membentang tepat sesuai rentang bulan pengerjaan. Label durasi (`Sep`, `Sep-Nov`, `11.5px` medium, `tabular-nums`, `--muted` -> `--text` saat hover) **melayang bersih tepat di atas jalur** tanpa kotak atau border pembungkus. Hapus `.timeline-bar-outside-label`.
  - **Placeholder `Timeline belum diisi`:** Tampilkan label halus segaris jalur (`12px` `--muted`, garis bantu tipis putus-putus `1px dashed var(--hairline-strong)` atau teks tenang tanpa kotak besar yang menabrak diamond di bawahnya).
  - **Refined Execution Diamond:** Penanda tanggal pelaksanaan berupa diamond `10px x 10px` (`transform: rotate(45deg); border-radius: 2px;`) dengan **ring halo `2px solid #FFFFFF`** agar tetap tajam di atas garis grid. Tanggal pasti memakai fill solid `#135E46`; pelaksanaan tentatif memakai hollow diamond (`background: #FFFFFF; border: 1.5px dashed #135E46`).
  - **Continuous Full-Height `Bulan ini` Line:** Hapus segmen garis abu-abu terputus per baris. Tampilkan **1 garis vertikal kontinu 100% tinggi matrix** (`width: 1.5px`, `background: rgba(19, 94, 70, 0.45)`, tanpa celah antar baris) di kolom bulan berjalan + wash kolom sangat tipis (`rgba(19, 94, 70, 0.03)`), serta **indikator dot `6px` Deep Emerald** tepat di bawah label `Des 2026` pada header bulan sticky.
  - **Legend sinkron:** Ikon legend di bar atas wajib mencerminkan bentuk baru secara persis: **mini emerald rail `22x4px` dengan end-cap nodes**, diamond solid `9x9px`, diamond hollow-dashed `9x9px`, dan garis vertikal `1.5x14px` dengan dot atas `4px` `#135E46`. Hapus selector lama `.timeline-key > span`.

### 4. Mode `Kalender` (`/kalender/:bulan`)

- Klik tab `Kalender` membuka bulan berjalan/terakhir dilihat di dalam `ProgramsLayout` dengan sub-bar ringkas (`‹ Bulan Tahun ›`, `Grid | Agenda`, `Semua bulan`).
- **Desktop Split View (65% / 35%):** Grid 7 kolom di kiri, panel detail hari sticky di kanan.
- **Highlight tanggal terpilih (fix blok hitam 184 px):** Jangan mewarnai seluruh sel tanggal dengan `--primary`; sorot hanya angka tanggal dengan pill Deep Emerald (`layoutId="selected-day-pill"`) + tint lembut `#EAF4F0` di sel.
- **Panel kanan compact:** Tampilkan tanggal di atas judul kegiatan (bukan lebar kolom tanggal tetap `170 px` yang menjepit judul). Bar kegiatan memakai palet Alabaster + Deep Emerald/Ink. Pisahkan `Tanggal belum ditentukan` dari grid.

### 5. `Pemakaian Ruangan` (`/ruangan`)

- **Hapus CTA login ganda:** Tombol `Masuk sebagai PIC` di header diturunkan menjadi tombol sekunder/outline (CTA hitam solid tunggal ada di topbar).
- **Header Kontekstual dengan `Periode` Inline:** Pindahkan `Periode` keluar dari filter utama menjadi selector inline di sebelah judul halaman (`Pemakaian Ruangan [2026 / 2027 v]`, selaras dengan pola `Kalender Proker`) karena default tahun berjalan dan jarang diubah.
- **Full-Width Scalable Filter Layout (hapus Left Rail 280px):**
  - Gunakan lebar penuh (`max-width: 1200px`) untuk ledger pemakaian ruangan.
  - **Horizontal Control Strip** di atas daftar (`border-bottom: 1px solid var(--hairline)`, `padding-bottom: 14px`):
    - **Kiri (navigasi waktu 1-klik):** Stepper **`Minggu`** (`[ < | 16-22 Nov 2026 v | > ]`) plus tautan cepat `Minggu ini` saat pengguna berada di luar minggu berjalan.
    - **Kanan (filter entitas scalable):** **Searchable non-modal `Ruangan` Combobox/Popover** (`Semua ruangan v`, `modal={false}`, input `Cari ruangan...` inline + daftar scrollable yang menskalakan mulus untuk 15-30+ ruangan kampus, lengkap dengan penanda ruangan yang sedang ditutup) + dropdown non-modal **`Ormawa`** + tombol teks **`Reset`** kondisional saat filter aktif.
- **Full-Width Inline Closure Alert Banner (nol border kiri satu sisi):** Ditampilkan 1 baris ringkas tepat di atas ledger hanya saat ada penutupan aktif pada minggu/ruangan terpilih: latar `#FEF9EB`, **border keliling seragam `1px solid #EFE0B4`** (tanpa `border-left: 3px`), `border-radius: 10px`, `padding: 10px 14px`, ikon peringatan `16px` + judul tebal (`Aula Contoh ditutup 20-22 Nov 2026`) + alasan ringkas.
- **Full-Width Ledger Canvas (dikelompokkan per hari):** Header grup tanggal (`Senin, 16 November`, `Rabu, 18 November`) dengan latar lembut `var(--page)` dan `border-bottom: 1px solid var(--hairline)`.
- **Room Ledger Row bersih (~72-84 px, nol spine kiri):** Hapus `border-left: 3px` pada baris. Susunan: jam `tabular-nums` di kiri | judul + metadata 1 baris (`Ruangan`, `Ormawa`) di tengah | badge dari **2-Tier Restrained Status System** (`gap: 6px` bila status utama + flag pengecualian berpasangan) + chevron `>` di kanan. Seluruh baris **1-klik langsung** membuka `UsageDetail`.
- Slot kosong tetap berbunyi: *"Belum ada pemakaian tercatat. Tetap cek dan urus izin melalui jalur resmi kampus."*

### 6. `Masuk` (`/masuk`), `Jadwal Ormawaku` (`/kelola`), & `Kelola Platform` (`/admin`)

- **Masuk (`/masuk`):** Centered auth card editorial (wordmark `orka.`, ringkasan akses resmi ormawa, tombol Google tegas, tanpa inline style). Panel `Ruang uji akses` wajib disembunyikan di balik `?dev=1`.
- **Jadwal Ormawaku (`/kelola`):** Seragamkan ke permukaan L0/L2 tanpa `.calendar-panel` ganda; strip `Perlu dicek` memakai amber/ink hangat dengan teks deadline konkret (tanpa progress bar/ring 168h); `Masih jalan` & `Konfirmasi semua` tetap **1-klik langsung**. Area kiri kartu (Proker maupun Ruangan) **1-klik langsung** membuka drawer/detail; jenis (`Proker`/`Ruangan`) cukup teks metadata biasa (sisakan badge hanya untuk status izin & peringatan); kontrol status inline memakai custom pill menu `modal={false}` (2 klik, langsung simpan).
- **ProgramDrawer:** Aksi `Ubah jadwal` pada sesi tampil **inline** (tidak disembunyikan di dalam `⋯`), dan perubahan field sesi langsung diterapkan saat klik `Simpan perubahan` (hapus langkah ganda `Terapkan jadwal sesi`).
- **Kelola Platform (`/admin`):** Tambah count pill pada tab yang butuh aksi (`Tindak lanjut`, `Ormawa & akses`, `Peninjauan`); sediakan aksi cepat/langsung di `Tindak lanjut` tanpa lempar tab sia-sia; variasikan kepadatan baris antar tab (`Ruangan` & `Riwayat` lebih ringkas); bersihkan seluruh kode `Q-xx` dan kata `simulasi`.

## Sistem Badge 2-Tier Terkendali, Badge Split & Click Budget

- **2-Tier Restrained Status Badge System (lintas seluruh halaman):** Seluruh badge memakai anatomi seragam (`display: inline-flex; align-items: center; gap: 6px; height: 24px; padding: 0 9px; border-radius: 6px; font-size: 12px; font-weight: 500; line-height: 1; white-space: nowrap;`), namun dibagi tegas menjadi **2 tier** agar daftar tidak penuh warna pastel yang saling berebut perhatian:

| Tier & Status | Teks | Latar (`bg`) | Border (`1px`) | Indikator kiri | Kontras teks/bg |
| --- | --- | --- | --- | --- | --- |
| **Tier 1:** `Rencana` | `#141514` | `#FFFFFF` | `var(--hairline-strong)` | Dot `6px` `#64748B` | `18,31:1` (AAA) |
| **Tier 1:** `Menunggu keputusan` | `#141514` | `#FFFFFF` | `var(--hairline-strong)` | Dot `6px` `#D97706` | `18,31:1` (AAA) |
| **Tier 1:** `Disetujui` | `#141514` | `#FFFFFF` | `var(--hairline-strong)` | Ikon check `12px` `#135E46` | `18,31:1` (AAA) |
| **Tier 1:** `Ditolak` | `#141514` | `#FFFFFF` | `var(--hairline-strong)` | Dot `6px` `#DC2626` | `18,31:1` (AAA) |
| **Tier 2 (Flag):** `Perlu penyesuaian` | `#8A5A00` | `#FEF7E6` | `#EFE0B4` | Dot `6px` `#D97706` | `>= 5,5:1` (AA) |
| **Tier 2 (Flag):** `Peninjauan` | `#9F1239` | `#FDF2F4` | `#F0CFD6` | Dot `6px` `#C2415E` | `>= 6,8:1` (AA) |

- **Badge Split:** Pisahkan **Status Badge 2-Tier** di atas dari **teks metadata polos tanpa kotak** (`Proker`/`Ruangan`, `+6 lainnya`, hitungan pengerjaan). Saat status utama dan flag pengecualian berpasangan (`Disetujui` + `Perlu penyesuaian`), pill netral Tier 1 dan tag lembut Tier 2 duduk rapi dengan `gap: 6px` sehingga flag pengecualian langsung terbaca tanpa bentrok warna.
- **Click Budget:** Maksimal `1 klik` untuk membuka detail dari kartu/baris mana pun (`/kalender`, `/timeline`, `/ruangan`, `/kelola`); stepper `Minggu` 1-klik; filter dropdown & combobox auto-apply tanpa tombol `Terapkan`; form `Tambah jadwal` tetap `1-step submit` (tanpa wizard bertingkat).

## Sistem Modal & Dialog (Fixed-Frame + Universal Backdrop Close)

Aturan ini berlaku untuk **seluruh modal dan dialog di aplikasi** (detail pemakaian ruangan, panduan, formulir tambah/ubah, dialog konfirmasi, dan drawer modal):

- **Fixed-Frame Shell (Header Fixed + Body Scrollable + Footer Fixed):**
  - Container modal (`.modal-shell` / `[role="dialog"]`): `display: flex; flex-direction: column; max-height: min(85dvh, 720px); width: min(calc(100vw - 32px), 560px); overflow: hidden; border-radius: 16px; background: var(--surface); border: 1px solid var(--hairline); box-shadow: 0 24px 48px -12px rgb(20 21 20 / 0.18);`.
  - **Header (`flex: 0 0 auto`):** `padding: 18px 24px 14px; border-bottom: 1px solid var(--hairline);` memuat judul (`18-20px` semibold, `line-height: 1.3`), status badge/subjudul ringkas bila relevan, dan tombol tutup `×` (`32x32px` visual dengan area sentuh `44x44px` di HP, `border-radius: 8px`, hover `--well`, focus ring `2px solid --focus`). Header tidak pernah ikut tergulir.
  - **Middle Body (`flex: 1 1 auto; overflow-y: auto; overscroll-behavior: contain;`):** `padding: 20px 24px;`. Hanya area tengah ini yang boleh scroll sehingga scrollbar selalu rapi di dalam batas header-footer dan tidak memotong sudut membulat modal.
  - **Footer (`flex: 0 0 auto`):** `padding: 14px 24px; border-top: 1px solid var(--hairline); background: var(--page); display: flex; justify-content: flex-end; gap: 10px;` memuat tombol aksi utama/sekunder (atau tombol `Tutup` / ringkasan status pada modal detail read-only) agar batas bawah modal selalu tegas dan tidak terpotong.
- **Backdrop Click Auto-Close (Semua Modal):**
  - Klik di area backdrop luar modal **wajib langsung menutup SEMUA modal** (termasuk modal detail, formulir, dan konfirmasi, menggantikan aturan lama yang menahan penutupan backdrop pada form/konfirmasi).
  - Tombol `Escape` menutup modal teratas (jika ada dropdown non-modal terbuka di dalam modal, `Escape` menutup dropdown dulu). Focus trap aktif saat terbuka dan fokus kembali ke elemen pemicu saat tertutup.
- **Craft Isi Modal Detail (`UsageDetail` dkk.):**
  - Gunakan key-value detail grid yang rapi (`grid-template-columns: 150px minmax(0, 1fr)` di desktop, bertumpuk di `< 480px`), jarak baris padat `12px 0` dengan `1px solid var(--hairline)`, label kiri `13.5px` `--muted`, nilai kanan `14.5-15px` `--text` (`tabular-nums` untuk jam/tanggal), dan blok catatan status ringkas (`padding: 12px 14px`, `border-radius: 10px`, `background: var(--page)`).

## Standar copy produk & kebersihan UI

- **Nol em dash (`—`):** Dilarang menggunakan em dash (`—`) di teks antarmuka. Gunakan en dash (`–`) atau tanda hubung (`-`) untuk rentang tanggal/bulan, dan `·` atau `:` untuk pemisah teks.
- **Bebas label mockup/simulasi & kode internal:** Dilarang menampilkan frasa *"ruang uji"*, *"mockup"*, *"simulasi"*, *"Alur UI"*, *"Mode baca"*, atau kode `(Q-xx)` / `(D-xx)` pada tampilan normal.
- **Dev tools tersembunyi:** Seluruh panel uji (`Ruang uji UI`, `Ruang uji akses`) wajib berada di balik `?dev=1`.
- **Bahasa konsisten:** Bahasa Indonesia yang konkret dan singkat (`ormawa`, `proker`, `PIC`, `BEM`).

## Gerak dan transisi premium selektif (`ENERGY 2 / RHYTHM 2 / MOTION 2`)

Pustaka **`motion`** disetujui untuk `layoutId` dan mikro-interaksi *spring*, wajib dibungkus `<MotionConfig reducedMotion="user">` di root aplikasi.

| Titik interaksi | Pola gerak | Tujuan pengalaman |
| --- | --- | --- |
| Tab & sub-toggle (`ProgramsLayout`, `/kelola`, `/admin`) | **`motion` `layoutId` sliding pill** + eager-import 3 tab inti (`Ringkasan`/`Timeline`/`Kalender`, tanpa `startViewTransition` di root) | Indikator aktif meluncur mulus tanpa dibekukan snapshot `root` atau kedipan `<Suspense>` |
| Masuk konten `Ringkasan` (`MonthCard`) | **Deterministic `motion` entrance** (`opacity 0->1`, `y 8->0`, stagger `20-25ms`, durasi `180-200ms`, tanpa `whileInView`) | Grid 12 bulan selalu muncul mulus dan konsisten tanpa race condition |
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
6. Verifikasi seluruh modal memakai Fixed-Frame Shell (header & footer fixed, hanya body tengah scrollable) dan klik backdrop luar otomatis menutup semua modal.
7. Verifikasi nol border aksen satu sisi di seluruh aplikasi (`MonthCard`, baris `/ruangan`, banner penutupan), jalur `Pengerjaan` Timeline berbentuk Slim Architectural Rail, serta filter `/ruangan` full-width dengan combobox `Ruangan` searchable.

Pemeriksaan ini melengkapi AC-19/21/24/29/30/31 dalam [ACCEPTANCE_CRITERIA.md](ACCEPTANCE_CRITERIA.md).
