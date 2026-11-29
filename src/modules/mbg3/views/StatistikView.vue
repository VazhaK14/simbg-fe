<script setup lang="ts">
import { nextTick, onMounted, ref } from 'vue'
import { Chart, BarController, BarElement, LineController, LineElement, PointElement, CategoryScale, LinearScale, Tooltip, Legend } from 'chart.js'
import { ambilStatistik, type StatistikItem } from '../api'
import { pesanGalat } from '@/shared/api/http'
import KepalaHalaman from '@/components/elements/KepalaHalaman.vue'
import KeadaanLayar from '@/components/elements/KeadaanLayar.vue'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { NativeSelect } from '@/components/ui/native-select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
Chart.register(BarController, BarElement, LineController, LineElement, PointElement, CategoryScale, LinearScale, Tooltip, Legend)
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
async function muat() { memuat.value = true; galat.value = ''; try { const r = await ambilStatistik(periode.value, tahun.value); data.value = isiPeriode(r.items); memuat.value = false; await nextTick(); chart?.destroy(); if (canvas.value) chart = new Chart(canvas.value, { type: 'bar', data: { labels: data.value.map(x => x.label), datasets: [{ label: 'Diterima', data: data.value.map(x => x.diterima), backgroundColor: '#3a7d44' }, { label: 'Diterima sebagian', data: data.value.map(x => x.diterimaSebagian), backgroundColor: '#4c8ec4' }, { label: 'Ditolak', data: data.value.map(x => x.ditolak), backgroundColor: '#d97942' }, { label: 'Gagal', data: data.value.map(x => x.gagal), backgroundColor: '#a93b37' }, { label: 'Kedaluwarsa', data: data.value.map(x => x.kedaluwarsa), backgroundColor: '#666' }, { type: 'line' as const, label: 'Porsi terbuang (sumbu kanan)', data: data.value.map(x => x.porsiTerbuang), yAxisID: 'yPorsi', borderColor: '#b8860b', backgroundColor: '#e2b632', borderWidth: 2, pointRadius: 4, tension: 0.2 }] }, options: { responsive: true, maintainAspectRatio: false, scales: { y: { beginAtZero: true, ticks: { precision: 0 }, title: { display: true, text: 'Jumlah pengiriman' } }, yPorsi: { position: 'right', beginAtZero: true, ticks: { precision: 0 }, grid: { drawOnChartArea: false }, title: { display: true, text: 'Porsi terbuang' } } } } }) } catch (e) { galat.value = pesanGalat(e) } finally { memuat.value = false } }
onMounted(muat)
</script>
<template>
  <section class="space-y-6">
    <KepalaHalaman judul="Statistik Pengiriman" sub="Perbandingan status akhir dan porsi terbuang berdasarkan periode." />
    <div v-if="galat" class="pesan-galat" role="alert">{{ galat }}</div>
    <Card><CardHeader><CardTitle>Periode Statistik</CardTitle><CardDescription>Pilih rentang bulanan atau kuartalan untuk satu tahun.</CardDescription></CardHeader><CardContent><form class="grid grid-cols-1 items-end gap-4 min-[701px]:grid-cols-[1fr_1fr_auto]" @submit.prevent="muat"><div class="grid gap-2"><Label for="periode-statistik">Periode</Label><NativeSelect id="periode-statistik" v-model="periode"><option value="BULANAN">Bulanan</option><option value="KUARTAL">Kuartalan</option></NativeSelect></div><div class="grid gap-2"><Label for="tahun-statistik">Tahun</Label><Input id="tahun-statistik" v-model.number="tahun" type="number" min="2000" max="9999" required /></div><Button type="submit" :disabled="memuat">{{ memuat ? 'Memuat…' : 'Tampilkan' }}</Button></form></CardContent></Card>
    <Card><CardHeader><CardTitle>Distribusi Status</CardTitle><CardDescription>Jumlah pengiriman terminal dan porsi terbuang di setiap periode.</CardDescription></CardHeader><CardContent><KeadaanLayar v-if="memuat" jenis="memuat" judul="Memuat statistik…" /><KeadaanLayar v-else-if="galat && !data.length" jenis="galat" judul="Statistik gagal dimuat" :pesan="galat"><Button variant="outline" @click="muat">Coba lagi</Button></KeadaanLayar><div v-else class="relative h-[360px]"><canvas ref="canvas" aria-label="Statistik status pengiriman"></canvas></div></CardContent></Card>
    <Card><CardHeader><CardTitle>Rincian per Periode</CardTitle><CardDescription>Periode tanpa pengiriman tetap ditampilkan dengan nilai nol.</CardDescription></CardHeader><CardContent><KeadaanLayar v-if="memuat" jenis="memuat" judul="Memuat rincian…" /><KeadaanLayar v-else-if="galat && !data.length" jenis="galat" judul="Rincian statistik gagal dimuat" :pesan="galat" /><div v-else class="overflow-x-auto"><Table><TableHeader><TableRow><TableHead>Periode</TableHead><TableHead class="text-right">Diterima</TableHead><TableHead class="text-right">Sebagian</TableHead><TableHead class="text-right">Ditolak</TableHead><TableHead class="text-right">Kedaluwarsa</TableHead><TableHead class="text-right">Gagal</TableHead><TableHead class="text-right">Terbuang</TableHead></TableRow></TableHeader><TableBody><TableRow v-for="item in data" :key="item.label"><TableCell class="font-medium">{{ item.label }}</TableCell><TableCell class="text-right tabular-nums">{{ item.diterima }}</TableCell><TableCell class="text-right tabular-nums">{{ item.diterimaSebagian }}</TableCell><TableCell class="text-right tabular-nums">{{ item.ditolak }}</TableCell><TableCell class="text-right tabular-nums">{{ item.kedaluwarsa }}</TableCell><TableCell class="text-right tabular-nums">{{ item.gagal }}</TableCell><TableCell class="text-right tabular-nums">{{ item.porsiTerbuang.toLocaleString('id-ID') }}</TableCell></TableRow></TableBody></Table></div></CardContent></Card>
  </section>
</template>
