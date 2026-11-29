# SIMBG Frontend

Frontend SIMBG berbasis Vue 3 dan TypeScript. Repository ini memuat halaman beranda, modul Sekolah, Rombongan Belajar (Rombel), Penerima Manfaat, Design System, serta beranda operasional MBG4. Backend berjalan terpisah.

Dibuat untuk Tugas Individu APAP (CSIM603026), Fasilkom UI, NPM 2406496422. Backend MBG2 berada di repository terpisah (`simbg-2406496422-be`).

## Daftar Isi

- [Prasyarat](#prasyarat)
- [Menyiapkan dan Menjalankan](#menyiapkan-dan-menjalankan)
- [Konfigurasi Environment](#konfigurasi-environment)
- [Perintah yang Tersedia](#perintah-yang-tersedia)
- [Struktur Repository](#struktur-repository)
- [Route dan Fitur](#route-dan-fitur)
- [Integrasi API](#integrasi-api)
- [Endpoint MBG2](#endpoint-mbg2)
- [Anggaran (SIMBG5)](#anggaran-simbg5)
- [Alur Status Penerima](#alur-status-penerima)
- [Catatan Implementasi](#catatan-implementasi)
- [Membuat Modul](#membuat-modul)
- [Pengujian](#pengujian)
- [Build dan Deployment](#build-dan-deployment)

## Prasyarat

- Node.js `22.18+` atau `24.12+` dan npm.
- Backend yang dibutuhkan oleh fitur yang akan digunakan. Secara default, API MBG2 berada di `http://localhost:8082`.

## Teknologi

- Vue 3 Composition API, TypeScript, Vue Router, dan Tailwind CSS.
- DataTables untuk tabel, Chart.js untuk grafik statistik, serta jsPDF untuk kartu penerima.
- Zod untuk validasi data API; Vitest dan Playwright tersedia sebagai runner pengujian.

## Menyiapkan dan Menjalankan

```bash
git clone <url-repository>
cd simbg-fe
npm install
cp .env.example .env
npm run dev
```

Buka alamat yang dicetak Vite (default `http://localhost:5173`). Sesuaikan `.env` bila backend berjalan di host atau port berbeda. Vite membaca environment saat server dimulai; jalankan ulang server setelah mengubah `.env`.

## Konfigurasi Environment

Semua URL API harus berupa URL HTTP(S), tanpa query atau hash. Jika variabel URL tidak diisi, aplikasi menggunakan default berikut:

| Variabel               | Default                 |
| ---------------------- | ----------------------- |
| `VITE_MBG1_API_URL`    | `http://localhost:8081` |
| `VITE_MBG2_API_URL`    | `http://localhost:8082` |
| `VITE_MBG3_API_URL`    | `http://localhost:8083` |
| `VITE_MBG4_API_URL`    | `http://localhost:8084/api` |
| `VITE_MBG5_API_URL`    | `http://localhost:8085` |
| `VITE_PROFILE_API_URL` | `http://localhost:8080/api` |
| `BASE_URL`             | `/`                     |

Contoh `.env` untuk backend lokal:

```dotenv
VITE_MBG2_API_URL=http://localhost:8082/api
VITE_PROFILE_API_URL=http://localhost:8080/api
BASE_URL=/
```

`BASE_URL` adalah path dasar aplikasi, bukan URL server. Gunakan path yang diawali `/`, misalnya `/simbg/`, jika aplikasi disajikan di subpath. Konfigurasi ini dipakai oleh Vue Router.

## Perintah yang Tersedia

| Perintah                                    | Kegunaan                                               |
| ------------------------------------------- | ------------------------------------------------------ |
| `npm run dev`                               | Menjalankan server development Vite                    |
| `npm run build`                             | Menjalankan type-check dan build produksi              |
| `npm run preview`                           | Menyajikan hasil build untuk pratinjau lokal           |
| `npm run type-check`                        | Memeriksa tipe TypeScript dan Vue                      |
| `npm run lint-ci`                           | Menjalankan Oxlint dan ESLint tanpa mode perbaikan     |
| `npm run test:unit -- --run`                | Menjalankan Vitest sekali                              |
| `npm run test:e2e`                          | Menjalankan Playwright dengan Chromium                 |
| `npm run module:create -- <nama> --dry-run` | Menampilkan rencana pembuatan modul tanpa menulis file |
| `npm run module:create -- <nama>`           | Membuat scaffold modul baru                            |

## Struktur Repository

```text
.
├── public/
│   ├── assets/                       # Aset statis yang disajikan langsung
│   │   ├── *.svg, *.webp             # Ilustrasi/ikon untuk halaman dan design system
│   │   ├── credits.json               # Kredit, lisensi, dimensi, dan metadata aset
│   │   ├── README.md                  # Catatan sumber/kredit aset
│   │   ├── LICENSE-lucide.txt         # Lisensi aset Lucide
│   │   └── LICENSE-pexels.txt         # Lisensi foto Pexels
│   └── favicon.ico                    # Ikon tab browser
├── scripts/
│   └── create-module.mjs              # Generator scaffold modul
├── src/
│   ├── assets/
│   │   ├── styles.css                 # Gaya global aplikasi dan utilitas lama
│   │   └── tailwind.css               # Import Tailwind dan design tokens/theme
│   ├── components/
│   │   ├── elements/                  # Komponen level aplikasi yang reusable
│   │   │   ├── AppFooter.vue          # Footer bersama
│   │   │   ├── AppNavbar.vue          # Navbar desktop/mobile
│   │   │   ├── DataTabel.vue          # Integrasi tabel DataTables
│   │   │   ├── KeadaanLayar.vue       # State loading, kosong, dan error
│   │   │   ├── KepalaHalaman.vue      # Header/judul halaman
│   │   │   ├── ModalFeedback.vue      # Modal feedback
│   │   │   ├── ModalKonfirmasi.vue    # Modal konfirmasi aksi
│   │   │   ├── ToastHost.vue          # Host notifikasi toast
│   │   │   ├── index.ts               # Barrel export elemen bersama
│   │   │   └── navigation.ts          # Tipe, grup, dan item navigasi
│   │   └── ui/                        # Komponen dasar UI
│   │       ├── alert/                 # Alert, judul/deskripsi, dan export
│   │       ├── badge/                 # Badge dan export
│   │       ├── button/                # Button dan export
│   │       ├── card/                  # Card, header, content, footer, action
│   │       ├── dialog/                # Dialog dan subkomponen modal
│   │       ├── input/                 # Input teks
│   │       ├── label/                 # Label form
│   │       ├── native-select/         # Select native, option, optgroup
│   │       ├── progress/              # Progress bar
│   │       ├── spinner/               # Indikator loading
│   │       ├── table/                 # Table dan subkomponen semantik
│   │       └── textarea/              # Textarea
│   ├── lib/
│   │   ├── env.ts                    # Validasi dan default environment
│   │   ├── errorHandler.ts            # Error API/network dan pesan pengguna
│   │   ├── format.ts                 # Format nilai/tanggal umum
│   │   ├── schema.ts                 # Schema envelope respons API
│   │   └── utils.ts                  # Utilitas bersama, termasuk class helper
│   ├── modules/
│   │   └── mbg4/                     # Contoh implementasi modul hasil scaffold
│   │       ├── api/api.ts            # Contoh fungsi request daftar
│   │       ├── api/schema.ts         # Schema item dan daftar contoh
│   │       ├── components/Mbg4Item.vue
│   │       ├── sections/Mbg4ListSection.vue
│   │       ├── const.ts              # Konstanta nama/path API modul
│   │       ├── index.vue             # Entry halaman modul
│   │       └── interface.ts          # Tipe hasil inferensi schema
│   ├── router/
│   │   ├── index.ts                  # History, route, props, judul halaman
│   │   └── types.d.ts                # Perluasan tipe metadata route
│   ├── shared/api/
│   │   └── http.ts                   # Klien fetch bersama, query, validasi respons
│   ├── views/
│   │   ├── DesignSystemView.vue      # Dokumentasi visual/komponen UI
│   │   └── NotFoundView.vue          # Halaman route tidak ditemukan
│   ├── App.vue                       # Shell navbar, router view, footer, toast
│   └── main.ts                       # Entry aplikasi, plugin dan stylesheet
├── .env.example                      # Contoh konfigurasi API lokal
├── components.json                  # Konfigurasi generator komponen UI
├── Dockerfile                        # Image Nginx untuk hasil build dist
├── env.d.ts                          # Tipe variabel import.meta.env
├── eslint.config.ts                  # Konfigurasi ESLint
├── index.html                        # Dokumen HTML entry Vite
├── nginx.conf                        # Template Nginx: SPA fallback, cache aset, dan proxy /proxy/mbgN/
├── package.json                      # Script, dependency, dan versi Node
├── package-lock.json                 # Lockfile dependency npm
├── playwright.config.ts              # Konfigurasi runner E2E Chromium
├── tsconfig*.json                     # Konfigurasi TypeScript per konteks
├── vite.config.ts                    # Plugin Vite, alias @, Vue, Tailwind
└── vitest.config.ts                  # Konfigurasi runner unit test
```

Folder yang berawalan `src/components/ui/` berisi komponen dasar; `src/components/elements/` berisi elemen aplikasi yang menggabungkan komponen dasar dan perilaku produk. Tiap folder modul mengelompokkan view, API, tipe, dan komponen berdasarkan domain. Daftar route berada di `src/router/index.ts`, sedangkan `src/components/elements/navigation.ts` menyediakan `navigationGroups` untuk navbar dan footer. File konfigurasi root mengatur toolchain, environment, testing, dan deployment.

## Route dan Fitur

`/` adalah portal publik. Untuk mengakses `/mbg4`, jalankan Profile dan MBG4 lalu masuk dengan akun Profile. Konfigurasi menu tiap modul ada di `module.ts`. Tambahkan rute anak melalui ekspor default `routes.ts` di direktori modul agar router memasangnya di layout modul. Logo BGN berasal dari [aset resmi Badan Gizi Nasional](https://www.bgn.go.id/logo-bgn.png).

Saat menjalankan `npm run dev`, gunakan pill **Ganti akun** di pojok kanan bawah untuk masuk sebagai akun dummy dari service Profile. Jalankan Profile dengan `APP_SEED_ENABLED=true` untuk menyiapkan keenam akun tersebut.

| Route                          | Kegunaan                                 |
| ------------------------------ | ---------------------------------------- |
| `/`                            | Landing page publik dan katalog modul   |
| `/login`                       | Masuk melalui service Profile            |
| `/mbg2`                        | Beranda Sekolah dan Penerima Manfaat      |
| `/mbg4`                        | Ringkasan Pengadaan dan Persediaan       |
| `/mbg4/persediaan/masa-simpan`  | Daftar prioritas masa simpan              |
| `/mbg4/pemakaian?status=DRAFT`  | Daftar pemakaian berfilter DRAFT          |
| `/sekolah`                     | Daftar sekolah                           |
| `/sekolah/create`              | Tambah sekolah                           |
| `/sekolah/:id`                 | Detail sekolah dan rombel                |
| `/sekolah/:id/update`          | Ubah sekolah                             |
| `/rombel`                      | Daftar rombel                            |
| `/rombel/create?sekolahId=`    | Tambah rombel, opsional memilih sekolah  |
| `/rombel/:id`                  | Detail rombel dan penerima               |
| `/rombel/:id/update`           | Ubah rombel                              |
| `/penerima`                    | Daftar penerima manfaat                  |
| `/penerima/create?rombelId=`   | Tambah penerima, opsional memilih rombel |
| `/penerima/:id`                | Detail, riwayat, dan kartu PDF           |
| `/penerima/:id/update`         | Ubah penerima                            |
| `/penerima/:id/verifikasi`     | Verifikasi penerima                      |
| `/penerima/:id/tolak`          | Tolak pengajuan                          |
| `/penerima/:id/nonaktifkan`    | Nonaktifkan penerima                     |
| `/penerima/:id/tinjau-ulang`   | Kembalikan status untuk ditinjau         |
| `/penerima/antrian-verifikasi` | Antrian verifikasi                       |
| `/penerima/statistik`          | Statistik penerima                       |
| `/login`                       | Halaman masuk (khusus yang belum login)  |
| `/profil`                      | Profil sendiri: data akun, ubah nama, ganti password |
| `/akun`                        | Daftar, tambah, ubah, dan nonaktifkan akun (ADMIN) |
| `/akun/:id`                    | Detail akun (ADMIN)                      |
| `/403`                         | Halaman akses ditolak                    |
| `/ds`                          | Galeri Design System                     |
| Route lain                     | Halaman tidak ditemukan                  |

Route MBG2 lama pada tabel diteruskan ke URL dengan awalan `/mbg2`.

## Autentikasi dan Akun (Profile)

Login memakai `src/shared/auth/session.ts`: `POST /auth/login` pada layanan Profile, lalu token disimpan di `sessionStorage` dan data pengguna dipulihkan lewat `GET /auth/me`. Klien HTTP mengirim token sebagai header `Authorization: Bearer`. Token yang sudah kedaluwarsa atau ditolak server (401) menghapus sesi dan mengarahkan pengguna ke halaman login. Modul `src/modules/profile/` memuat halaman profil dan manajemen akun, serta `session.ts` sebagai lapisan tipis di atas sesi bersama tersebut.

`/akun` mengambil akun aktif dan nonaktif dari `GET /api/akun`. Filter `role` dan pencarian `q` (username atau nama) diproses oleh layanan Profile. `/akun/:id` mengambil detail dari `GET /api/akun/{id}`, menampilkan label role dan waktu pembuatan serta pembaruan, dan memberi pesan saat akun tidak ditemukan.

Akun nonaktif, akun sendiri, dan akun ADMIN tidak memiliki aksi Ubah atau Nonaktifkan. Akun ADMIN hanya dibuat oleh seeder (`dummy_admin` dan admin dari `AdminSeeder`), karena `POST /api/akun` menolak role ADMIN dan form Ubah tidak menawarkan role ADMIN. Form Ubah (PBI-FE-PR-06) hanya menampilkan dan mengirim nama dan role ke `PUT /api/akun/{id}`; username dan password tidak ditampilkan. Pilihan role terkait dapur atau sekolah memerlukan ID relasi yang sudah tersimpan, karena endpoint tersebut tidak dapat mengisi ID tersebut. Setelah berhasil, modal tertutup dan daftar atau detail dimuat ulang. Nonaktifkan (PBI-FE-PR-07) membuka dialog konfirmasi sebelum `DELETE /api/akun/{id}`. Jika berhasil, akun langsung dihapus dari tabel; jika gagal, pesan dari backend ditampilkan.

ADMIN bisa membuat akun lewat **Tambah Akun** dan **Simpan**. Form mengirim username, password, nama, dan role ke `POST /api/akun`. Kepala SPPG, Ahli Gizi, dan Petugas SPPG juga wajib memilih dapur dari MBG3 atau mengisi ID dapur secara manual jika daftar dapur gagal dimuat. Setelah akun dibuat, modal tertutup dan tabel dimuat ulang. Filter direset agar akun baru terlihat.

Route dapat dibatasi lewat `meta` pada `src/router/index.ts` dan `src/modules/*/routes.ts`: `roles` (hanya role tertentu, selain itu diarahkan ke `/403`) dan `requiresAuth` (cukup sudah login). Halaman MBG2 dibatasi per role memakai daftar di `src/modules/mbg2/utils/akses.ts`, dan menu modul memakai daftar yang sama. Halaman `/profil` dapat dibuka semua pengguna yang sudah login, sedangkan menu **Akun** hanya muncul untuk role ADMIN.

## Endpoint MBG2

Modul MBG2 memanggil API melalui fungsi di `src/modules/mbg2/api/`. Klien bersama di `src/shared/api/http.ts` memvalidasi respons dengan schema Zod. Semua respons diharapkan dibungkus dalam format `{ status, message, timestamp, data }`.

| Method | Endpoint                              | Kegunaan                        |
| ------ | ------------------------------------- | ------------------------------- |
| GET    | `/home`                               | Ringkasan beranda               |
| GET    | `/sekolah?statusMitra=&jenjang=&q=`   | Daftar sekolah dengan filter    |
| GET    | `/sekolah/{id}`                       | Detail sekolah beserta rombel   |
| POST   | `/sekolah/create`                     | Tambah sekolah                  |
| PUT    | `/sekolah/update`                     | Ubah sekolah                    |
| DELETE | `/sekolah/{id}/nonaktifkan`           | Nonaktifkan mitra               |
| GET    | `/rombel?status=`                     | Daftar rombel                   |
| GET    | `/rombel/tersedia`                    | Rombel aktif dengan sisa kuota  |
| GET    | `/rombel/{id}`                        | Detail rombel                   |
| POST   | `/rombel/create`                      | Tambah rombel                   |
| PUT    | `/rombel/update`                      | Ubah kuota dan status           |
| GET    | `/penerima?status=&kondisiKhusus=&q=` | Daftar penerima dengan filter   |
| GET    | `/penerima/{id}`                      | Detail penerima dan riwayat     |
| POST   | `/penerima/create`                    | Ajukan penerima                 |
| PUT    | `/penerima/update`                    | Ubah penerima                   |
| PUT    | `/penerima/verifikasi`                | Verifikasi penerima             |
| PUT    | `/penerima/{id}/aktivasi`             | Aktivasi penerima               |
| PUT    | `/penerima/tolak`                     | Tolak pengajuan                 |
| PUT    | `/penerima/nonaktifkan`               | Nonaktifkan penerima            |
| PUT    | `/penerima/tinjau-ulang`              | Kembalikan untuk ditinjau ulang |
| GET    | `/penerima/antrian-verifikasi`        | Antrian verifikasi              |
| GET    | `/penerima/statistik?period=&year=`   | Statistik penerima              |
| GET    | `/petugas`                            | Daftar petugas verifikasi       |
| GET    | `/wilayah/provinces`                  | Daftar provinsi                 |
| GET    | `/wilayah/regencies/{code}`           | Daftar kota/kabupaten           |
| GET    | `/wilayah/districts/{code}`           | Daftar kecamatan                |
| GET    | `/wilayah/villages/{code}`            | Daftar desa/kelurahan           |

Untuk endpoint, payload, dan aturan bisnis terbaru, lihat dokumentasi backend terkait. Kartu penerima dibuat di browser sebagai PDF. Status penerima dan operasi yang memengaruhi data mengikuti aturan backend.

## Anggaran (SIMBG5)

| Halaman | Route | Role |
| --- | --- | --- |
| Beranda dan daftar sekolah | `/mbg5`, `/mbg5/sekolah` | ADMIN, KOORDINATOR_BGN, KEPALA_SPPG |
| Daftar, tambah, dan detail anggaran | `/mbg5/anggaran`, `/mbg5/anggaran/tambah`, `/mbg5/anggaran/:anggaranId` | ADMIN, KOORDINATOR_BGN |
| Daftar, tambah, detail, dan ubah komponen | `/mbg5/anggaran/:anggaranId/komponen` dengan halaman `tambah`, `:komponenId`, dan `:komponenId/ubah` | ADMIN, KOORDINATOR_BGN |
| Daftar dan detail klaim | `/mbg5/klaim`, `/mbg5/klaim/:claimId` | ADMIN, KOORDINATOR_BGN, KEPALA_SPPG |
| Buat klaim, tambah dan ubah item | `/mbg5/klaim/tambah` dan halaman `item/tambah` serta `item/:itemId/ubah` di bawah detail klaim | ADMIN, KEPALA_SPPG |
| Daftar dan detail invoice | `/mbg5/invoice`, `/mbg5/invoice/:invoiceNumber` | ADMIN, KOORDINATOR_BGN, KEPALA_SPPG |
| Terbitkan invoice, catat pembayaran, dan statistik | `/mbg5/invoice/terbitkan`, form pada detail invoice, `/mbg5/statistik` | ADMIN, KOORDINATOR_BGN |
| Daftar laporan, daftar denda, dan detail denda | `/mbg5/denda/laporan`, `/mbg5/denda`, `/mbg5/denda/:dendaId` | ADMIN, KOORDINATOR_BGN, OPERATOR_SEKOLAH |
| Tetapkan denda | `/mbg5/denda/laporan/:laporanId/tetapkan` | ADMIN, KOORDINATOR_BGN |

Beranda menampilkan nilai dari `GET /home`, termasuk jumlah dan nominal invoice sesuai scope pengguna yang diterapkan backend. Daftar dan pilihan sekolah memakai `GET /sekolah` SIMBG5. Detail anggaran dan daftar komponen mengambil pagu, alokasi, dan sisa dana dari backend. Buka **Lihat Komponen** dari detail anggaran untuk melihat dan mengubah komponen di bawah anggaran tersebut.

Form komponen mengambil katalog dari `GET /api/bahan` SIMBG4 memakai JWT Profile. Tambah komponen hanya menawarkan bahan aktif. Saat mengubah komponen, pengguna dapat mempertahankan bahan lama yang sudah nonaktif. SIMBG5 mengambil nama komponen dari katalog dan memvalidasi pagu, dana terpakai, serta tarif maksimum saat menyimpan. Pesan penolakan tampil di form.

Daftar klaim menyaring data yang dikembalikan SIMBG5 menurut status dan anggaran. Form mengajukan klaim beserta minimal satu item dan menampilkan total, tarif maksimum, serta sisa alokasi komponen. ADMIN dan KOORDINATOR_BGN dapat menyetujui, menolak dengan alasan, atau membatalkan klaim yang diajukan. ADMIN dan KEPALA_SPPG dapat mengajukan ulang klaim sebelum penolakan ketiga dan mengubah klaim atau item saat statusnya DIAJUKAN. SIMBG5 membatasi akses KEPALA_SPPG ke dapur pada JWT.

Pilih dapur saat membuat klaim pengadaan sebagai ADMIN. Form memuat pesanan lewat `GET /pesanan` SIMBG5 sesuai dapur klaim. Pilihan pesanan menyertakan nilai barang diterima, dan detail item dapat menampilkan kembali data sumber lewat `GET /pesanan/{id}`.

Bukti pengeluaran tersimpan per item. Form menerima PDF, JPG, atau PNG maksimal 5 MB per file. Setelah klaim berhasil diajukan, tombol **Ulangi unggah bukti yang gagal** mengulangi unggahan tertunda menggunakan ID klaim dan item yang sudah tersimpan. Detail menyediakan lihat bukti, serta unggah dan hapus saat role dan status klaim mengizinkan.

Daftar invoice menyaring data dari `GET /invoice` berdasarkan status dan bulan terbit. SIMBG5 membatasi daftar dan detail KEPALA_SPPG ke dapur pada JWT. Form terbitkan mengambil klaim disetujui yang belum memiliki invoice dan meminta jatuh tempo setelah tanggal terbit.

Detail invoice menampilkan klaim, item, sisa tagihan, dan riwayat pembayaran. ADMIN dan KOORDINATOR_BGN dapat mencatat pembayaran penuh atau sebagian melalui `POST /invoice/{invoiceNumber}/payment`. Form mengonfirmasi nominal, tanggal, dan referensi transaksi sebelum menyimpan. Setelah berhasil, detail dimuat ulang untuk menampilkan status dan riwayat terbaru.

Statistik mengambil jumlah dan total nominal klaim per status serta invoice per bulan terbit dari `GET /invoice/statistik`. Endpoint statistik mengembalikan agregat seluruh periode.

**Laporan Insiden** memuat ulang `GET /insiden` SIMBG5 saat halaman dibuka atau tombol **Muat ulang** ditekan. Tombol **Tetapkan Denda** mengikuti kelayakan dari laporan. Laporan yang sudah didenda menautkan ke detail dendanya. Form memeriksa lagi kelayakan laporan, lalu meminta jenis denda, nominal Rupiah bulat positif, dan alasan sebelum pengguna mengonfirmasi penetapan. Setelah berhasil, pengguna kembali ke daftar laporan yang sudah dimuat ulang.

**Denda Insiden** menampilkan daftar dan detail dari `GET /denda` dan `GET /denda/{id}`. Daftar mengikuti cakupan akses backend, dan `GET /denda` belum menyediakan filter. Detail tetap menampilkan penetapan dan ID sekolah ketika laporan sumber tidak tersedia. ADMIN dan KOORDINATOR_BGN dapat menandai lunas atau membatalkan denda berstatus `DITETAPKAN` setelah konfirmasi. Pembatalan wajib disertai alasan. OPERATOR_SEKOLAH masuk ke daftar denda dan hanya melihat laporan serta denda dari sekolah yang ditautkan ke akunnya di SIMBG2.

Untuk menjalankan SIMBG5 secara lokal, arahkan `VITE_MBG5_API_URL` ke SIMBG5 tanpa akhiran `/api`, `VITE_MBG4_API_URL` ke SIMBG4 dengan akhiran `/api`, dan `VITE_PROFILE_API_URL` ke Profile. SIMBG5 memerlukan akses ke SIMBG2 untuk membaca sekolah dan laporan insiden, serta SIMBG4 untuk membaca pesanan.

## Alur Status Penerima

```mermaid
stateDiagram-v2
    [*] --> Diajukan: pendataan baru
    Diajukan --> Terverifikasi: verifikasi
    Diajukan --> Ditolak: ditolak atau otomatis lewat 14 hari
    Terverifikasi --> Aktif: aktivasi
    Terverifikasi --> Diajukan: tinjau ulang
    Terverifikasi --> Ditolak: ditolak
    Aktif --> Diajukan: data diubah
    Aktif --> Nonaktif: dinonaktifkan atau rombel ditutup
    Ditolak --> [*]
    Nonaktif --> [*]
```

Pengajuan yang menunggu lebih dari 14 hari dapat ditolak otomatis oleh scheduler backend. Menutup rombel menonaktifkan penerima yang masih berjalan; form ubah rombel meminta konfirmasi sebelum tindakan tersebut.

## Catatan Implementasi

- Dropdown wilayah bertingkat memuat data melalui API. Saat mengubah sekolah, nilai lama dicocokkan ke daftar wilayah; jika tidak ditemukan, aplikasi memberi peringatan.
- Filter tabel Rombel dan Penerima bekerja bersama pencarian DataTables.
- Daftar penerima mengurutkan pengajuan terbaru lebih dulu; ID menjadi penentu urutan jika waktu pengajuan sama.
- Kartu penerima dibuat di browser menggunakan jsPDF dan diunduh sebagai `Kartu-{id}.pdf`.

## Membuat Modul

Jalankan generator dengan nama modul format kebab-case:

```bash
npm run module:create -- mbgx --dry-run
npm run module:create -- mbgx
```

Generator membuat `index.vue`, folder `components/`, `sections/`, `api/`, serta `interface.ts` dan `const.ts` di `src/modules/<nama>/`. Setelah scaffold dibuat:

1. Daftarkan route yang dicetak generator di `src/router/index.ts`.
2. Sesuaikan endpoint dan schema di folder `api/` dengan backend modul.
3. Jika modul perlu muncul di navbar/footer, tambahkan item ke `navigationGroups` di `src/components/elements/navigation.ts`.
4. Tambahkan atau sesuaikan komponen, loading/error state, dan tipe sesuai kebutuhan fitur.

Scaffold API awal memakai base URL `/api`; ubah agar menggunakan konfigurasi backend modul yang sesuai sebelum mengandalkannya.

## Build dan Deployment

```bash
npm run build
npm run preview
```

Build produksi berada di `dist/`. Dockerfile repository menyalin hasil build tersebut ke Nginx; jalankan `npm run build` sebelum membangun image. Konfigurasi Nginx menyediakan fallback ke `index.html` agar route Vue Router dapat dibuka langsung.

Untuk menjalankan pemeriksaan yang sama dengan pipeline merge request, gunakan `npm run lint-ci`, `npm run test:unit -- --run`, dan `npm run build`.

### Alamat backend di Nginx

Nginx di dalam image meneruskan `/proxy/mbg1/` sampai `/proxy/mbg5/` dan `/proxy/profile/` ke backend masing-masing. Alamat tujuannya dibaca dari variabel environment `UPSTREAM_MBG1` sampai `UPSTREAM_MBG5` dan `UPSTREAM_PROFILE` (contoh `http://54.198.37.238:8082`, tanpa garis miring di akhir). Nilai bawaannya sudah ditulis di `Dockerfile`.

Kalau IP atau port sebuah backend berubah, tidak perlu mengubah kode. Buat atau ubah variabel CI/CD dengan nama yang sama di GitLab (misalnya `UPSTREAM_MBG4`), lalu jalankan ulang job `deploy`. Job `deploy` meneruskan hanya variabel yang terisi ke container, dan menolak nilai yang tidak diawali `http://` atau `https://`. `UPSTREAM_PROFILE` berisi alamat Profile tanpa `/api` (bawaan `http://18.205.125.141`), karena `/api` sudah ada di `VITE_PROFILE_API_URL=/proxy/profile/api`.
