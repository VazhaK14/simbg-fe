# SIMBG MBG2: Frontend Sekolah dan Penerima Manfaat

Frontend Vue 3 untuk modul Sekolah dan Penerima Manfaat pada Sistem Informasi Program Makan Bergizi Gratis (SIMBG). Aplikasi ini mengelola sekolah mitra, rombongan belajar, pendataan dan verifikasi penerima manfaat, kartu penerima dalam PDF, dan statistik pendataan.

Dibuat untuk Tugas Individu APAP (CSIM603026), Fasilkom UI, NPM 2406496422. Backend ada di repositori terpisah (`simbg-2406496422-be`).

## Daftar Isi

1. [Teknologi](#teknologi)
2. [Prasyarat](#prasyarat)
3. [Cara Menjalankan](#cara-menjalankan)
4. [Arsitektur](#arsitektur)
5. [Rute Halaman](#rute-halaman)
6. [API yang Dipakai](#api-yang-dipakai)
7. [Alur Status Penerima](#alur-status-penerima)
8. [Catatan Implementasi](#catatan-implementasi)
9. [Pengujian](#pengujian)

## Teknologi

- Vue 3 (Composition API, `<script setup>`), TypeScript, Vue Router, Pinia
- DataTables (`datatables.net-dt` dengan jQuery) untuk tabel Rombel dan Penerima
- Chart.js untuk grafik statistik, jsPDF untuk kartu penerima
- Vitest dan Vue Test Utils untuk tes unit, Playwright untuk tes end to end
- Desain bergaya Swiss Modernism 2.0: hitam, putih, abu, satu warna aksen merah, dan tipografi tegas

## Prasyarat

- Node.js 22.18 atau lebih baru (atau 24.12+) dan npm
- Backend SIMBG berjalan di `http://localhost:8080` (lihat README repositori backend)

## Cara Menjalankan

```bash
npm install
npm run dev
```

Aplikasi berjalan di `http://localhost:5173`. Alamat backend diatur lewat `.env`:

```
VITE_API_BASE_URL=http://localhost:8082/api
```

Perintah lain:

| Perintah | Kegunaan |
| --- | --- |
| `npm run build` | Build produksi, termasuk type-check |
| `npm run type-check` | Pemeriksaan tipe TypeScript |
| `npm run lint` | ESLint dan Oxlint |
| `npm run test:unit -- --run` | Tes unit Vitest |
| `npm run test:e2e` | Tes end to end Playwright (butuh backend hidup) |

## Arsitektur

```mermaid
flowchart TD
    Browser["Browser"] --> Router["Vue Router<br/>src/router"]
    Router --> Views["Views<br/>src/views<br/>halaman penuh: daftar, detail, form, aksi"]
    Views --> Components["Components<br/>src/components<br/>DataTabel, WilayahSelect, modal, lencana"]
    Views --> Api["API client<br/>src/api<br/>satu modul per sumber daya"]
    Views --> Store["Pinia store<br/>src/stores<br/>notifikasi toast"]
    Views --> Utils["Utils<br/>src/utils<br/>format tanggal, label, kartu PDF"]
    Api --> Http["http.ts<br/>fetch dan pembuka BaseResponse"]
    Http -->|HTTP JSON| Backend["Backend Spring Boot<br/>/api/..."]
    Types["Types<br/>src/types/api.ts<br/>kontrak sama dengan DTO backend"] -.-> Api
    Types -.-> Views
```

Prinsip yang dipakai:

- View hanya mengurus tampilan dan alur. Semua pemanggilan HTTP lewat `src/api`, jadi hanya ada satu tempat untuk mengganti URL atau cara penanganan galat.
- `http.ts` membuka amplop `BaseResponse` backend dan melempar `ApiError` berisi pesan dari server, sehingga form bisa menampilkan pesan validasi asli dari backend.
- Setiap halaman punya empat keadaan yang jelas: memuat, galat dengan tombol coba lagi, kosong, dan data.
- Aksi yang mengubah data penting memakai modal konfirmasi, dan hasil sukses memakai modal atau toast.
- Tipe data di `src/types/api.ts` mengikuti DTO backend, sehingga perubahan kontrak langsung terlihat saat type-check.

## Rute Halaman

| Rute | Halaman |
| --- | --- |
| `/` | Home, lima kartu ringkasan |
| `/sekolah` | Daftar sekolah, filter status mitra, jenjang, dan pencarian |
| `/sekolah/create` | Tambah sekolah |
| `/sekolah/:id` | Detail sekolah dan daftar rombel |
| `/sekolah/:id/update` | Ubah sekolah |
| `/rombel` | Daftar rombel (DataTables), filter status dan rentang kuota |
| `/rombel/create?sekolahId=` | Tambah rombel |
| `/rombel/:id` | Detail rombel dan penerima berjalan |
| `/rombel/:id/update` | Ubah kuota dan status rombel |
| `/penerima` | Daftar penerima (DataTables), filter status dan kondisi khusus |
| `/penerima/create?rombelId=` | Tambah penerima |
| `/penerima/:id` | Detail penerima, aksi status, riwayat, kartu PDF |
| `/penerima/:id/update` | Ubah penerima |
| `/penerima/:id/verifikasi` | Verifikasi dengan petugas dan catatan |
| `/penerima/:id/tolak` | Tolak dengan alasan |
| `/penerima/:id/nonaktifkan` | Nonaktifkan dengan alasan |
| `/penerima/:id/tinjau-ulang` | Kembalikan ke Diajukan dengan alasan |
| `/penerima/antrian-verifikasi` | Antrian verifikasi dengan penanda batas hari |
| `/penerima/statistik` | Grafik dan tabel statistik |

## API yang Dipakai

Semua respons dibungkus `{ status, message, timestamp, data }`. Dokumentasi lengkap endpoint, contoh request, dan aturan bisnis ada di README repositori backend.

| Method | Endpoint | Kegunaan |
| --- | --- | --- |
| GET | `/home` | Ringkasan Home |
| GET | `/sekolah?statusMitra=&jenjang=&q=` | Daftar sekolah |
| GET | `/sekolah/{id}` | Detail sekolah beserta rombel |
| POST | `/sekolah/create` | Tambah sekolah |
| PUT | `/sekolah/update` | Ubah sekolah |
| DELETE | `/sekolah/{id}/nonaktifkan` | Nonaktifkan mitra |
| GET | `/rombel?status=` | Daftar rombel |
| GET | `/rombel/tersedia` | Rombel Aktif yang masih punya sisa kuota |
| GET | `/rombel/{id}` | Detail rombel |
| POST | `/rombel/create` | Tambah rombel |
| PUT | `/rombel/update` | Ubah kuota dan status |
| GET | `/penerima?status=&kondisiKhusus=&q=` | Daftar penerima |
| GET | `/penerima/{id}` | Detail penerima dan riwayat |
| POST | `/penerima/create` | Ajukan penerima |
| PUT | `/penerima/update` | Ubah penerima |
| PUT | `/penerima/verifikasi` | Verifikasi |
| PUT | `/penerima/{id}/aktivasi` | Aktivasi |
| PUT | `/penerima/tolak` | Tolak |
| PUT | `/penerima/nonaktifkan` | Nonaktifkan |
| PUT | `/penerima/tinjau-ulang` | Tinjau ulang |
| GET | `/penerima/antrian-verifikasi` | Antrian verifikasi |
| GET | `/penerima/statistik?period=&year=` | Statistik |
| GET | `/petugas` | Daftar petugas verifikasi |
| GET | `/wilayah/provinces`, `/regencies/{code}`, `/districts/{code}`, `/villages/{code}` | Data wilayah untuk dropdown bertingkat |

## Alur Status Penerima

```mermaid
stateDiagram-v2
    [*] --> Diajukan: pendataan baru
    Diajukan --> Terverifikasi: verifikasi
    Diajukan --> Ditolak: tolak atau otomatis lewat 14 hari
    Terverifikasi --> Aktif: aktivasi
    Terverifikasi --> Diajukan: tinjau ulang
    Terverifikasi --> Ditolak: tolak
    Aktif --> Diajukan: ubah data
    Aktif --> Nonaktif: nonaktifkan atau rombel ditutup
    Ditolak --> [*]
    Nonaktif --> [*]
```

Pengajuan yang menunggu lebih dari 14 hari ditolak otomatis oleh scheduler backend. Menutup rombel menonaktifkan semua penerima yang masih berjalan, sehingga form ubah rombel meminta konfirmasi lebih dulu.

## Catatan Implementasi

- Dropdown wilayah bertingkat (provinsi, kota, kecamatan, desa) memuat data lewat proxy backend. Saat ubah sekolah, nilai lama dicocokkan ke daftar wilayah, dan jika tidak ditemukan muncul peringatan tanpa menghapus nilai lama.
- Filter rentang kuota rombel dan filter status serta kondisi khusus penerima memakai `DataTable.ext.search`, sehingga bekerja bersama pencarian bawaan DataTables tanpa memuat ulang data dari server.
- Daftar penerima diurutkan dari pengajuan terbaru. Waktu pengajuan yang sama diurutkan lagi berdasarkan ID agar urutannya selalu tetap.
- Label bawaan DataTables diterjemahkan ke Bahasa Indonesia, termasuk label aksesibilitas pengurutan dan halaman.
- Kartu penerima dibuat di sisi browser dengan jsPDF dan diunduh sebagai `Kartu-{id}.pdf`.

## Pengujian

Tes unit (Vitest) mencakup utilitas format, klien HTTP, komponen bersama, dan pembuat kartu PDF:

```bash
npm run test:unit -- --run
```

Tes end to end memakai Playwright dan berjalan ke backend asli (113 tes). Tes mencakup navigasi, Home, Sekolah, Rombel, Penerima beserta alur status dan kartu PDF, Antrian Verifikasi, dan Statistik.

1. Hidupkan backend di `http://localhost:8080` (lihat README backend).
2. Pasang browser sekali saja:

   ```bash
   npx playwright install chromium
   ```

3. Jalankan tes. Server frontend dinyalakan otomatis oleh Playwright:

   ```bash
   npm run test:e2e
   ```

Opsi yang berguna: `npx playwright test --headed` untuk melihat browser, `npx playwright test --ui` untuk mode interaktif, dan `npx playwright show-report` untuk membuka laporan HTML. Jika backend memakai alamat lain, isi variabel `API_URL`, misalnya `API_URL=http://localhost:9090/api`. Tes menambah data baru ke database dengan penanda acak pada namanya, sehingga bisa dijalankan berulang kali.
