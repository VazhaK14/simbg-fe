<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { RouterLink } from 'vue-router'
import { ambilHome } from '../api'
import { pesanGalat } from '@/shared/api/http'
const user = JSON.parse(sessionStorage.getItem('simbg_user') ?? '{}') as { role?: string }
const operator = user.role === 'OPERATOR_SEKOLAH'

const ringkasan = ref<{ jadwalHariIni: { id: string; namaDapur: string; tanggalDistribusi: string; status: string; totalPorsiTersedia: number; totalPorsiDialokasikan: number }[]; sedangDalamPerjalanan: number; tingkatKeberhasilanBulanIni: number; pengirimanGagalKedaluwarsaBulanIni: number; porsiTerbuangBulanIni: number } | null>(null)
const galat = ref('')
async function muat() {
  galat.value = ''
  try { ringkasan.value = await ambilHome() }
  catch (error) { galat.value = pesanGalat(error) }
}
onMounted(muat)
</script>

<template>
  <section>
    <p class="label">Modul MBG3</p>
    <h1 class="jarak-judul">Beranda</h1>
    <p class="teks-redup jarak-atas">Kelola replika sekolah, jadwal dapur, alokasi, konfirmasi penerimaan, dan realisasi distribusi.</p>
    <p v-if="galat" class="pesan pesan--galat jarak-atas" role="alert">{{ galat }}</p>
    <p v-if="!ringkasan && !galat" class="teks-redup jarak-atas" role="status">Memuat ringkasan…</p>
    <div v-if="ringkasan" class="grid jarak-atas">
      <RouterLink v-if="!operator" to="/mbg3/pengiriman/antrian" class="kartu-angka kolom-3 tautan-kartu"><span class="kartu-angka__label">Dalam perjalanan</span><strong class="kartu-angka__nilai">{{ ringkasan.sedangDalamPerjalanan }}</strong><span class="teks-redup">Lihat antrian menunggu konfirmasi</span></RouterLink>
      <RouterLink v-else to="/mbg3/pengiriman?view=konfirmasi" class="kartu-angka kolom-3 tautan-kartu"><span class="kartu-angka__label">Menunggu konfirmasi sekolah</span><strong class="kartu-angka__nilai">{{ ringkasan.sedangDalamPerjalanan }}</strong><span class="teks-redup">Pengiriman untuk sekolah Anda</span></RouterLink>
      <div v-if="!operator" class="kartu-angka kolom-3"><span class="kartu-angka__label">Keberhasilan</span><strong class="kartu-angka__nilai">{{ ringkasan.tingkatKeberhasilanBulanIni.toFixed(1) }}%</strong><span class="teks-redup">Bulan berjalan</span></div>
      <div v-if="!operator" class="kartu-angka kolom-3"><span class="kartu-angka__label">Gagal / kedaluwarsa</span><strong class="kartu-angka__nilai">{{ ringkasan.pengirimanGagalKedaluwarsaBulanIni }}</strong><span class="teks-redup">Bulan berjalan</span></div>
      <div v-if="!operator" class="kartu-angka kolom-3"><span class="kartu-angka__label">Porsi terbuang</span><strong class="kartu-angka__nilai">{{ ringkasan.porsiTerbuangBulanIni.toLocaleString('id-ID') }}</strong><span class="teks-redup">Bulan berjalan</span></div>
    </div>
    <div v-if="ringkasan && !operator" class="kartu jarak-atas"><h2>Jadwal hari ini</h2><ul v-if="ringkasan.jadwalHariIni.length" class="daftar-jadwal"><li v-for="jadwal in ringkasan.jadwalHariIni" :key="jadwal.id">{{ jadwal.namaDapur }} · {{ jadwal.id }} · {{ jadwal.status }} · {{ jadwal.totalPorsiDialokasikan.toLocaleString('id-ID') }}/{{ jadwal.totalPorsiTersedia.toLocaleString('id-ID') }} porsi</li></ul><p v-else class="teks-redup jarak-atas">Tidak ada jadwal hari ini.</p></div>
    <div v-if="!operator" class="grid jarak-atas">
      <RouterLink to="/mbg3/sekolah" class="kartu kolom-4"><h2>Sekolah</h2><p class="teks-redup jarak-atas">Lihat replika MBG2 dan atur penugasan dapur.</p></RouterLink>
      <RouterLink to="/mbg3/jadwal" class="kartu kolom-4"><h2>Jadwal</h2><p class="teks-redup jarak-atas">Buat, finalisasi, salin jadwal, dan cetak berita acara.</p></RouterLink>
      <RouterLink to="/mbg3/pengiriman" class="kartu kolom-4"><h2>Pengiriman</h2><p class="teks-redup jarak-atas">Pantau perjalanan dan konfirmasi penerimaan.</p></RouterLink>
      <RouterLink to="/mbg3/laporan" class="kartu kolom-6"><h2>Laporan realisasi</h2><p class="teks-redup jarak-atas">Rekap porsi diterima dan terbuang per periode.</p></RouterLink>
      <RouterLink to="/mbg3/riwayat" class="kartu kolom-6"><h2>Audit trail</h2><p class="teks-redup jarak-atas">Telusuri perubahan status pengiriman beserta pelakunya.</p></RouterLink>
    </div>
  </section>
</template>

<style scoped>.jarak-judul{margin-top:8px}.jarak-atas{margin-top:16px}.kartu,.tautan-kartu{color:inherit;text-decoration:none}.kartu:hover,.tautan-kartu:hover{border-color:var(--hitam)}.daftar-jadwal{padding-left:20px;line-height:2}</style>
