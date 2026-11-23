# Aset visual SIMBG

Empat foto makanan sehat dan sepuluh ikon SVG siap dipakai dari `/assets/`.
Seluruh file ditempatkan langsung dalam `public/assets/`. Halaman aplikasi belum diubah.

| File | Isi dan penggunaan |
| --- | --- |
| `bekal-bergizi.webp` | Bekal nasi, ayam, dan sayur; hero atau kartu pengantar MBG. |
| `piring-gizi-seimbang.webp` | Nasi, ikan, brokoli, telur; gambar potret pendamping informasi menu. |
| `sayuran-segar.webp` | Keranjang sayur; banner bahan pangan. |
| `buah-segar.webp` | Buah segar di pasar; kartu edukasi gizi. |
| `apel.svg`, `wortel.svg`, `salad.svg`, `gandum.svg`, `susu.svg` | Ikon bahan makanan. |
| `ikan.svg`, `telur.svg`, `alat-makan.svg`, `daun.svg`, `sekolah.svg` | Ikon protein, makanan, alam, dan sekolah. |

## Contoh penggunaan di Vue

```html
<img
  src="/assets/bekal-bergizi.webp"
  alt="Bekal berisi nasi putih, ayam suwir, brokoli, wortel, dan sayuran hijau."
  width="1600"
  height="1200"
  class="w-full rounded-xl object-cover"
  loading="lazy"
/>

<!-- Dekorasi di samping label yang sudah menjelaskan maknanya. -->
<img src="/assets/wortel.svg" alt="" width="24" height="24" />
```

Untuk foto hero yang langsung terlihat, hapus `loading="lazy"`.
Jika gambar menyampaikan informasi, gunakan alt deskriptif dari `credits.json`;
jika hanya dekoratif, gunakan `alt=""`.

Foto memakai WebP, mempertahankan rasio asli, sisi terpanjang maksimal 1600 px,
dan ukuran setiap file di bawah 350 KB. Ikon memakai viewBox 24 × 24, garis 2 px,
latar transparan, dan stroke `#166348` (konversi sRGB primary tema SIMBG:
`oklch(0.4468 0.0855 164.6108)`). SVG eksternal melalui `<img>` memakai warna tetap;
warna CSS dari elemen induk tidak mengubah stroke-nya.

## Sumber dan lisensi

- Foto: Pexels License; sumber, fotografer, dimensi, ukuran, dan saran penggunaan
  tersedia di `credits.json`. Lihat `LICENSE-pexels.txt` dan ketentuan resminya.
- Ikon: Lucide dari paket `@lucide/vue` versi 1.78.0, diekspor sebagai SVG statis.
  Pemberitahuan lisensi disertakan lengkap di `LICENSE-lucide.txt`.

Foto merupakan ilustrasi makanan sehat untuk konteks MBG, bukan dokumentasi
resmi program. Tidak ada logo MBG/BGN atau klaim afiliasi resmi dalam koleksi ini.
