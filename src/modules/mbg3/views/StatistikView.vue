<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { Chart, BarController, BarElement, CategoryScale, LinearScale, Tooltip, Legend } from 'chart.js'
import { ambilStatistik, type StatistikItem } from '../api'
import { pesanGalat } from '@/shared/api/http'
Chart.register(BarController, BarElement, CategoryScale, LinearScale, Tooltip, Legend)
const tahun = ref(new Date().getFullYear()); const periode = ref('BULANAN'); const data = ref<StatistikItem[]>([]); const galat = ref(''); const memuat = ref(false); const canvas = ref<HTMLCanvasElement | null>(null); let chart: Chart | null = null
function isiPeriode(items: StatistikItem[]) {
  const jumlah = periode.value === 'KUARTAL' ? 4 : 12
  const labels = periode.value === 'KUARTAL' ? ['Kuartal 1', 'Kuartal 2', 'Kuartal 3', 'Kuartal 4'] : ['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember']
  const hasil = Array.from({ length: jumlah }, (_, i) => ({ label: labels[i]!, diterima: 0, diterimaSebagian: 0, ditolak: 0, kedaluwarsa: 0, gagal: 0, porsiTerbuang: 0 }))
  for (const [i, item] of items.entries()) {
    const label = item.label.toLocaleLowerCase()
    const bulanNama = ['januari','februari','maret','april','mei','juni','juli','agustus','september','oktober','november','desember'].findIndex(n => label.includes(n))
    const formatTanggal = label.match(/(?:^|\D)(\d{4})[-/](0?[1-9]|1[0-2])(?:\D|$)/)
    const angka = label.match(/(?:bulan|kuartal|q)\s*(\d{1,2})/)
    const indeks = bulanNama >= 0 ? bulanNama : formatTanggal ? Number(formatTanggal[2]) - 1 : angka ? Number(angka[1]) - 1 : i
    if (indeks >= 0 && indeks < jumlah) hasil[indeks] = { ...hasil[indeks]!, ...item, label: labels[indeks]! }
  }
  return hasil
}
async function muat() { memuat.value = true; galat.value = ''; try { const r = await ambilStatistik(periode.value, tahun.value); data.value = isiPeriode(r.items); chart?.destroy(); if (canvas.value) chart = new Chart(canvas.value, { type: 'bar', data: { labels: data.value.map(x => x.label), datasets: [{ label: 'Diterima', data: data.value.map(x => x.diterima), backgroundColor: '#3a7d44' }, { label: 'Diterima sebagian', data: data.value.map(x => x.diterimaSebagian), backgroundColor: '#4c8ec4' }, { label: 'Ditolak', data: data.value.map(x => x.ditolak), backgroundColor: '#d97942' }, { label: 'Gagal', data: data.value.map(x => x.gagal), backgroundColor: '#a93b37' }, { label: 'Kedaluwarsa', data: data.value.map(x => x.kedaluwarsa), backgroundColor: '#666' }, { label: 'Porsi terbuang', data: data.value.map(x => x.porsiTerbuang), backgroundColor: '#e2b632' }] }, options: { responsive: true, maintainAspectRatio: false } }) } catch (e) { galat.value = pesanGalat(e) } finally { memuat.value = false } }
onMounted(muat)
</script>
<template><section><header class="kepala-halaman"><div><p class="label">MBG3 / Statistik</p><h1>Statistik pengiriman</h1><p class="kepala-halaman__sub">Hanya status terminal yang masuk perhitungan.</p></div></header><p v-if="galat" class="pesan-galat" role="alert">{{ galat }}</p><form class="baris jarak-atas" @submit.prevent="muat"><label class="bidang">Periode<select v-model="periode" class="masukan"><option value="BULANAN">Bulanan</option><option value="KUARTAL">Kuartalan</option></select></label><label class="bidang">Tahun<input v-model.number="tahun" class="masukan" type="number" min="2000" max="9999"></label><button class="tombol tombol--utama" type="submit" :disabled="memuat">{{ memuat ? 'Memuat…' : 'Tampilkan' }}</button></form><p v-if="memuat" class="teks-redup jarak-atas">Memuat statistik…</p><template v-else><div class="kartu jarak-atas"><div class="grafik"><canvas ref="canvas" aria-label="Statistik status pengiriman"></canvas></div></div><div class="tabel-bungkus jarak-atas"><table class="tabel"><thead><tr><th>Periode</th><th>Diterima</th><th>Sebagian</th><th>Ditolak</th><th>Kedaluwarsa</th><th>Gagal</th><th>Terbuang</th></tr></thead><tbody><tr v-for="item in data" :key="item.label"><td>{{ item.label }}</td><td>{{ item.diterima }}</td><td>{{ item.diterimaSebagian }}</td><td>{{ item.ditolak }}</td><td>{{ item.kedaluwarsa }}</td><td>{{ item.gagal }}</td><td>{{ item.porsiTerbuang.toLocaleString('id-ID') }}</td></tr></tbody></table></div></template></section></template>
<style scoped>.jarak-atas{margin-top:24px}.grafik{position:relative;height:360px}</style>
