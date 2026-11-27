<script setup lang="ts">
import { Alert, AlertDescription } from '@/components/ui/alert'
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from '@/components/ui/table'
import { Card } from '@/components/ui/card'

import { Label } from '@/components/ui/label'
import { NativeSelect } from '@/components/ui/native-select'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'

import { nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { RouterLink } from 'vue-router'
import {
  BarController,
  BarElement,
  CategoryScale,
  Chart,
  Legend,
  LinearScale,
  Tooltip,
} from 'chart.js'
import { ambilStatistik } from '@/modules/mbg2/api/penerima'
import { getErrorMessage } from '@/lib/errorHandler'
import KeadaanLayar from '@/components/elements/KeadaanLayar.vue'
import KepalaHalaman from '@/components/elements/KepalaHalaman.vue'
import type { PeriodeStatistik, Statistik } from '@/modules/mbg2/types/api'

Chart.register(BarController, BarElement, CategoryScale, LinearScale, Legend, Tooltip)

const tahunIni = new Date().getFullYear()
const periode = ref<PeriodeStatistik>('BULANAN')
const tahun = ref<number | null>(tahunIni)
const data = ref<Statistik | null>(null)
const memuat = ref(true)
const galat = ref('')
const kesalahan = ref('')
const kanvas = ref<HTMLCanvasElement | null>(null)
let grafik: Chart | null = null

function warna(token: string) {
  return getComputedStyle(document.documentElement).getPropertyValue(token).trim()
}

function gambar() {
  grafik?.destroy()
  grafik = null
  if (!kanvas.value || !data.value) {
    return
  }
  grafik = new Chart(kanvas.value, {
    type: 'bar',
    data: {
      labels: data.value.labels,
      datasets: [
        { label: 'Diajukan', data: data.value.diajukan, backgroundColor: warna('--chart-2') },
        {
          label: 'Diverifikasi',
          data: data.value.diverifikasi,
          backgroundColor: warna('--chart-1'),
        },
        { label: 'Ditolak', data: data.value.ditolak, backgroundColor: warna('--destructive') },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: { y: { beginAtZero: true, ticks: { precision: 0 } } },
      plugins: { legend: { position: 'bottom' } },
    },
  })
}

async function muat() {
  kesalahan.value = ''
  if (
    tahun.value === null ||
    !Number.isInteger(tahun.value) ||
    tahun.value < 2000 ||
    tahun.value > 2100
  ) {
    kesalahan.value = 'Tahun harus berupa angka antara 2000 dan 2100.'
    return
  }
  memuat.value = true
  galat.value = ''
  try {
    data.value = await ambilStatistik(periode.value, tahun.value)
  } catch (e) {
    galat.value = getErrorMessage(e)
    data.value = null
  } finally {
    memuat.value = false
  }
  await nextTick()
  gambar()
}

onMounted(muat)
onBeforeUnmount(() => grafik?.destroy())
watch(periode, muat)
</script>

<template>
  <section>
    <KepalaHalaman
      judul="Statistik Penerima"
      sub="Jumlah pengajuan, verifikasi, dan penolakan per periode."
    >
      <Button as-child variant="outline"
        ><RouterLink to="/mbg2/penerima">Kembali</RouterLink></Button
      >
    </KepalaHalaman>

    <form class="alat" novalidate @submit.prevent="muat">
      <div class="grid min-w-0 content-start gap-2.5">
        <Label for="periode">Periode</Label>
        <NativeSelect id="periode" v-model="periode">
          <option value="BULANAN">Bulanan</option>
          <option value="KUARTAL">Kuartal</option>
        </NativeSelect>
      </div>
      <div class="grid min-w-0 content-start gap-2.5">
        <Label for="tahun">Tahun</Label>
        <Input id="tahun" v-model.number="tahun" type="number" min="2000" max="2100" />
      </div>
      <Button type="submit" variant="default">Tampilkan</Button>
    </form>
    <Alert v-if="kesalahan" variant="destructive"
      ><AlertDescription>{{ kesalahan }}</AlertDescription></Alert
    >

    <KeadaanLayar v-if="memuat" jenis="memuat" />
    <KeadaanLayar v-else-if="galat" jenis="galat" judul="Statistik gagal dimuat" :pesan="galat">
      <Button type="button" @click="muat" variant="outline">Coba lagi</Button>
    </KeadaanLayar>

    <template v-if="data && !memuat">
      <Card style="height: 360px">
        <canvas ref="kanvas" aria-label="Grafik statistik penerima" role="img"></canvas>
      </Card>

      <h2 class="mt-8! mb-4!">Rincian</h2>
      <Table data-uji="tabel-statistik">
        <TableHeader>
          <TableRow>
            <TableHead scope="col">{{ data.period === 'BULANAN' ? 'Bulan' : 'Kuartal' }}</TableHead>
            <TableHead scope="col" class="text-right tabular-nums">Diajukan</TableHead>
            <TableHead scope="col" class="text-right tabular-nums">Diverifikasi</TableHead>
            <TableHead scope="col" class="text-right tabular-nums">Ditolak</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow v-for="(label, i) in data.labels" :key="label">
            <TableCell>{{ label }}</TableCell>
            <TableCell class="text-right tabular-nums">{{ data.diajukan[i] }}</TableCell>
            <TableCell class="text-right tabular-nums">{{ data.diverifikasi[i] }}</TableCell>
            <TableCell class="text-right tabular-nums">{{ data.ditolak[i] }}</TableCell>
          </TableRow>
        </TableBody>
      </Table>
    </template>
  </section>
</template>
