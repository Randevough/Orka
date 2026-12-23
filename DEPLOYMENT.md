# Deployment Orka ke Cloudflare Pages

Cloudflare Pages adalah target hosting Orka. Frontend saat ini berupa aplikasi
React + Vite statis; Supabase dan autentikasi nyata belum terhubung.

## Pengaturan proyek

Hubungkan repositori GitHub `Randevough/Orka`, lalu gunakan pengaturan berikut:

| Pengaturan | Nilai |
| --- | --- |
| Production branch | `main` |
| Root directory | `prototype` |
| Framework preset | `React (Vite)` |
| Build command | `npm run build` |
| Build output directory | `dist` |
| Node.js | `24` |

Belum ada environment variable yang diperlukan untuk prototipe. Jangan menaruh
service-role key, password database, atau secret OAuth pada variabel `VITE_*`.

File `prototype/public/_redirects` mengarahkan semua URL aplikasi ke
`index.html`, sehingga membuka atau memuat ulang rute seperti `/ruangan` dan
`/jadwalku` tidak menghasilkan 404.

## Gerbang sebelum publikasi

Jalankan dari direktori `prototype`:

```powershell
npm ci
npm run check
npm run format:check
npm run lint
npm test
npm run build
```

Sesudah proyek Cloudflare Pages dibuat, gunakan preview deployment untuk
memeriksa navigasi, muat ulang rute langsung, tampilan HP, dan aset lokal.
Publikasi ke produksi dilakukan lewat branch `main` setelah preview lolos.

## Batas saat ini

- Deployment hanya mempublikasikan prototipe dengan data lokal/fiktif.
- Login Google, Supabase, RLS, audit server, dan penyimpanan belum tersedia.
- Alamat bawaan `*.pages.dev` cukup untuk review; domain sendiri opsional.
- Pembuatan proyek cloud dan deployment produksi memerlukan persetujuan pemilik.
