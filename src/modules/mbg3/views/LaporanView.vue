<script setup lang="ts">
import { computed, nextTick, onMounted, ref } from 'vue'
import { Chart, BarController, BarElement, CategoryScale, LinearScale, Tooltip, Legend } from 'chart.js'
import { ambilDapur, ambilSekolah, ambilRealisasi, type Dapur, type Sekolah, type Realisasi } from '../api'
import { pesanGalat } from '@/shared/api/http'
import KepalaHalaman from '@/components/elements/KepalaHalaman.vue'
import KeadaanLayar from '@/components/elements/KeadaanLayar.vue'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { NativeSelect } from '@/components/ui/native-select'

Chart.register(BarController, BarElement, CategoryScale, LinearScale, Tooltip, Legend)
const hariIni = new Date().toISOString().slice(0, 10)
const dari = ref(`${hariIni.slice(0, 7)}-01`); const sampai = ref(hariIni); const hasil = ref<Realisasi | null>(null); const galat = ref(''); const memuat = ref(true); const canvas = ref<HTMLCanvasElement | null>(null)
const dapur = ref<Dapur[]>([]); const sekolah = ref<Sekolah[]>([]); const dapurId = ref(''); const sekolahId = ref('')
let chart: Chart | null = null
const items = computed(() => hasil.value?.items ?? [])
async function muat() {
  galat.value = ''; memuat.value = true
  try {
    hasil.value = await ambilRealisasi(dari.value, sampai.value, dapurId.value || undefined, sekolahId.value || undefined)
    memuat.value = false
    await nextTick()
    chart?.destroy()
    if (canvas.value) chart = new Chart(canvas.value, { type: 'bar', data: { labels: items.value.map((x) => x.namaSekolah), datasets: [{ label: 'Dikirim', data: items.value.map((x) => x.porsiDikirim), backgroundColor: '#3a7d44' }, { label: 'Diterima', data: items.value.map((x) => x.porsiDiterima), backgroundColor: '#4c8ec4' }, { label: 'Terbuang', data: items.value.map((x) => x.porsiTerbuang), backgroundColor: '#d97942' }] }, options: { responsive: true, maintainAspectRatio: false } })
  } catch (e) { galat.value = pesanGalat(e) } finally { memuat.value = false }
}
async function muatAwal() {
  try { [dapur.value, sekolah.value] = await Promise.all([ambilDapur(), ambilSekolah({ status: 'AKTIF' })]) }
  catch (e) { galat.value = pesanGalat(e) }
  await muat()
}
const tgl = (iso: string) => new Date(`${iso}T00:00:00`).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })
const persen = (bagian: number, total: number) => total > 0 ? (Math.round((bagian / total) * 1000) / 10).toString().replace('.', ',') : '0'
function unduhCsv() {
  const h = hasil.value
  if (!h) return
  // Pemisah titik koma dan BOM UTF-8 agar terbaca benar di Excel berlokal Indonesia.
  const sel = (v: string | number) => { const t = String(v); return /[";\r\n]/.test(t) ? `"${t.replaceAll('"', '""')}"` : t }
  const baris = (...kolom: (string | number)[]) => kolom.map(sel).join(';')
  const namaDapur = dapur.value.find(d => d.id === dapurId.value)?.namaDapur
  const namaSekolah = sekolah.value.find(x => x.id === sekolahId.value)?.namaSekolah
  const lines = [
    baris('LAPORAN REALISASI DISTRIBUSI PORSI'),
    baris('Periode', `${tgl(h.dari)} s.d. ${tgl(h.sampai)}`),
    baris('Dapur', namaDapur ? `${namaDapur} (${dapurId.value})` : 'Semua dapur'),
    baris('Sekolah', namaSekolah ? `${namaSekolah} (${sekolahId.value})` : 'Semua sekolah'),
    baris('Dicetak', new Date().toLocaleString('id-ID', { dateStyle: 'long', timeStyle: 'short' })),
    '',
    baris('No', 'ID Sekolah', 'Nama Sekolah', 'Jumlah Pengiriman', 'Porsi Dikirim', 'Porsi Diterima', 'Porsi Terbuang', 'Diterima (%)', 'Terbuang (%)'),
    ...h.items.map((x, i) => baris(i + 1, x.sekolahId, x.namaSekolah, x.jumlahPengiriman, x.porsiDikirim, x.porsiDiterima, x.porsiTerbuang, persen(x.porsiDiterima, x.porsiDikirim), persen(x.porsiTerbuang, x.porsiDikirim))),
    baris('', '', 'TOTAL', h.totalPengiriman, h.porsiDikirim, h.porsiDiterima, h.porsiTerbuang, persen(h.porsiDiterima, h.porsiDikirim), persen(h.porsiTerbuang, h.porsiDikirim)),
  ]
  const url = URL.createObjectURL(new Blob([`\uFEFF${lines.join('\r\n')}\r\n`], { type: 'text/csv;charset=utf-8' }))
  const link = document.createElement('a'); link.href = url; link.download = `Laporan-Realisasi-${h.dari}_sd_${h.sampai}.csv`; link.click(); URL.revokeObjectURL(url)
}
onMounted(muatAwal)
</script>

<template>
  <section class="space-y-6">
    <KepalaHalaman judul="Laporan Realisasi" sub="Rekap distribusi berdasarkan tanggal penyaluran dan status akhir."><Button variant="outline" :disabled="!hasil?.items.length" @click="unduhCsv">Unduh CSV</Button></KepalaHalaman>
    <div v-if="galat" class="pesan-galat" role="alert">{{ galat }}</div>
    <Card><CardHeader><CardTitle>Parameter Laporan</CardTitle><CardDescription>Tentukan periode dan, bila perlu, batasi hasil ke dapur atau sekolah tertentu.</CardDescription></CardHeader><CardContent><form class="grid grid-cols-1 items-end gap-4 min-[701px]:grid-cols-2 min-[1101px]:grid-cols-5" @submit.prevent="muat"><div class="grid gap-2"><Label for="dari">Dari</Label><Input id="dari" v-model="dari" type="date" required /></div><div class="grid gap-2"><Label for="sampai">Sampai</Label><Input id="sampai" v-model="sampai" type="date" required /></div><div class="grid gap-2"><Label for="filter-dapur">Dapur</Label><NativeSelect id="filter-dapur" v-model="dapurId"><option value="">Semua dapur</option><option v-for="d in dapur" :key="d.id" :value="d.id">{{ d.namaDapur }}</option></NativeSelect></div><div class="grid gap-2"><Label for="filter-sekolah">Sekolah</Label><NativeSelect id="filter-sekolah" v-model="sekolahId"><option value="">Semua sekolah</option><option v-for="s in sekolah" :key="s.id" :value="s.id">{{ s.namaSekolah }}</option></NativeSelect></div><Button type="submit" :disabled="memuat">{{ memuat ? 'Memuat…' : 'Tampilkan laporan' }}</Button></form></CardContent></Card>
    <KeadaanLayar v-if="memuat" jenis="memuat" judul="Menghitung realisasi…" />
    <KeadaanLayar v-else-if="galat && !hasil" jenis="galat" judul="Laporan gagal dimuat" :pesan="galat"><Button variant="outline" @click="muat">Coba lagi</Button></KeadaanLayar>
    <template v-else-if="hasil">
      <div class="grid grid-cols-1 gap-4 min-[561px]:grid-cols-2 min-[1001px]:grid-cols-4">
        <Card class="grid content-between gap-2 rounded-xl p-5"><span class="text-xs font-semibold tracking-wider uppercase text-muted-foreground">Pengiriman akhir</span><strong class="text-4xl font-extrabold tabular-nums">{{ hasil.totalPengiriman }}</strong></Card>
        <Card class="grid content-between gap-2 rounded-xl p-5"><span class="text-xs font-semibold tracking-wider uppercase text-muted-foreground">Porsi dikirim</span><strong class="text-4xl font-extrabold tabular-nums">{{ hasil.porsiDikirim.toLocaleString('id-ID') }}</strong></Card>
        <Card class="grid content-between gap-2 rounded-xl p-5"><span class="text-xs font-semibold tracking-wider uppercase text-muted-foreground">Porsi diterima</span><strong class="text-4xl font-extrabold tabular-nums">{{ hasil.porsiDiterima.toLocaleString('id-ID') }}</strong></Card>
        <Card class="grid content-between gap-2 rounded-xl p-5"><span class="text-xs font-semibold tracking-wider uppercase text-muted-foreground">Porsi terbuang</span><strong class="text-4xl font-extrabold tabular-nums">{{ hasil.porsiTerbuang.toLocaleString('id-ID') }}</strong></Card>
      </div>
      <Card><CardHeader><CardTitle>Realisasi per Sekolah</CardTitle><CardDescription>Perbandingan porsi dikirim, diterima, dan terbuang pada periode terpilih.</CardDescription></CardHeader><CardContent class="space-y-6">
        <div v-if="items.length" class="relative h-[320px]"><canvas ref="canvas" aria-label="Grafik porsi dikirim, diterima, dan terbuang per sekolah"></canvas></div>
        <KeadaanLayar v-else jenis="kosong" judul="Belum ada realisasi" pesan="Tidak ada pengiriman berstatus akhir pada rentang tanggal ini." />
        <Table v-if="items.length"><TableHeader><TableRow><TableHead>Sekolah</TableHead><TableHead>Pengiriman</TableHead><TableHead class="text-right">Dikirim</TableHead><TableHead class="text-right">Diterima</TableHead><TableHead class="text-right">Terbuang</TableHead></TableRow></TableHeader><TableBody><TableRow v-for="item in hasil.items" :key="item.sekolahId"><TableCell class="font-medium">{{ item.namaSekolah }}<div class="font-mono text-xs text-muted-foreground">{{ item.sekolahId }}</div></TableCell><TableCell>{{ item.jumlahPengiriman }}</TableCell><TableCell class="text-right tabular-nums">{{ item.porsiDikirim.toLocaleString('id-ID') }}</TableCell><TableCell class="text-right tabular-nums">{{ item.porsiDiterima.toLocaleString('id-ID') }}</TableCell><TableCell class="text-right tabular-nums">{{ item.porsiTerbuang.toLocaleString('id-ID') }}</TableCell></TableRow></TableBody></Table>
      </CardContent></Card>
    </template>
  </section>
</template>
