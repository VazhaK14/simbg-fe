<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { Chart, BarController, BarElement, CategoryScale, LinearScale, Tooltip, Legend } from 'chart.js'
import { ambilRealisasi, type Realisasi } from '../api'
import { pesanGalat } from '@/shared/api/http'

Chart.register(BarController, BarElement, CategoryScale, LinearScale, Tooltip, Legend)
const hariIni = new Date().toISOString().slice(0, 10)
const dari = ref(`${hariIni.slice(0, 7)}-01`); const sampai = ref(hariIni); const hasil = ref<Realisasi | null>(null); const galat = ref(''); const canvas = ref<HTMLCanvasElement | null>(null)
let chart: Chart | null = null
const items = computed(() => hasil.value?.items ?? [])
async function muat() {
  galat.value = ''
  try {
    hasil.value = await ambilRealisasi(dari.value, sampai.value)
    chart?.destroy()
    if (canvas.value) chart = new Chart(canvas.value, { type: 'bar', data: { labels: items.value.map((x) => x.namaSekolah), datasets: [{ label: 'Dikirim', data: items.value.map((x) => x.porsiDikirim), backgroundColor: '#3a7d44' }, { label: 'Diterima', data: items.value.map((x) => x.porsiDiterima), backgroundColor: '#4c8ec4' }, { label: 'Terbuang', data: items.value.map((x) => x.porsiTerbuang), backgroundColor: '#d97942' }] }, options: { responsive: true, maintainAspectRatio: false } })
  } catch (e) { galat.value = pesanGalat(e) }
}
onMounted(muat)
</script>

<template>
  <section><header class="kepala-halaman"><div><p class="label">MBG3 / Analitik</p><h1>Realisasi distribusi</h1><p class="kepala-halaman__sub">Rekap hanya menghitung pengiriman dengan status akhir.</p></div></header>
    <p v-if="galat" class="pesan-galat" role="alert">{{ galat }}</p>
    <form class="kartu kartu--putih formulir jarak-atas" @submit.prevent="muat"><div class="grid"><div class="kolom-4 bidang"><label for="dari">Dari</label><input id="dari" v-model="dari" class="masukan" type="date" required></div><div class="kolom-4 bidang"><label for="sampai">Sampai</label><input id="sampai" v-model="sampai" class="masukan" type="date" required></div><div class="kolom-4"><button class="tombol tombol--utama" type="submit">Tampilkan</button></div></div></form>
    <div v-if="hasil" class="grid jarak-atas"><div class="kartu-angka kolom-3"><span class="kartu-angka__label">Pengiriman akhir</span><strong class="kartu-angka__nilai">{{ hasil.totalPengiriman }}</strong></div><div class="kartu-angka kolom-3"><span class="kartu-angka__label">Porsi dikirim</span><strong class="kartu-angka__nilai">{{ hasil.porsiDikirim.toLocaleString('id-ID') }}</strong></div><div class="kartu-angka kolom-3"><span class="kartu-angka__label">Porsi diterima</span><strong class="kartu-angka__nilai">{{ hasil.porsiDiterima.toLocaleString('id-ID') }}</strong></div><div class="kartu-angka kolom-3"><span class="kartu-angka__label">Terbuang</span><strong class="kartu-angka__nilai">{{ hasil.porsiTerbuang.toLocaleString('id-ID') }}</strong></div>
      <div class="kartu kolom-12"><h2>Per sekolah</h2><div class="grafik"><canvas ref="canvas" aria-label="Grafik porsi dikirim, diterima, dan terbuang per sekolah"></canvas></div><div class="tabel-bungkus jarak-atas"><table class="tabel"><thead><tr><th>Sekolah</th><th>Pengiriman</th><th>Dikirim</th><th>Diterima</th><th>Terbuang</th></tr></thead><tbody><tr v-for="item in hasil.items" :key="item.sekolahId"><td>{{ item.namaSekolah }}</td><td>{{ item.jumlahPengiriman }}</td><td>{{ item.porsiDikirim }}</td><td>{{ item.porsiDiterima }}</td><td>{{ item.porsiTerbuang }}</td></tr><tr v-if="!hasil.items.length"><td colspan="5" class="teks-redup">Belum ada realisasi pada rentang tanggal ini.</td></tr></tbody></table></div></div>
    </div>
  </section>
</template>

<style scoped>.jarak-atas{margin-top:24px}.grafik{position:relative;height:320px;margin-top:20px}</style>
