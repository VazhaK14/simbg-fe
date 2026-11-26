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
import { ambilStatistikInsiden } from '@/modules/mbg2/api/insiden'
import { getErrorMessage } from '@/lib/errorHandler'
import KeadaanLayar from '@/components/elements/KeadaanLayar.vue'
import KepalaHalaman from '@/components/elements/KepalaHalaman.vue'
import { labelJenisInsiden } from '@/modules/mbg2/utils/format'
import type { JenisInsiden, PeriodeStatistik, StatistikInsiden } from '@/modules/mbg2/types/api'

Chart.register(BarController, BarElement, CategoryScale, LinearScale, Legend, Tooltip)

const tahunIni = new Date().getFullYear()
const periode = ref<PeriodeStatistik>('BULANAN')
const tahun = ref<number | null>(tahunIni)
const data = ref<StatistikInsiden | null>(null)
const memuat = ref(true)
const galat = ref('')
const kesalahan = ref('')
const kanvas = ref<HTMLCanvasElement | null>(null)
let grafik: Chart | null = null

function warnaJenis(jenis: JenisInsiden): string {
  const token: Record<JenisInsiden, string> = {
    KERACUNAN: '--destructive',
    ALERGI: '--chart-1',
    KONTAMINASI: '--chart-2',
    BENDA_ASING: '--chart-3',
    LAINNYA: '--chart-4',
  }
  return warna(token[jenis])
}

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
      datasets: data.value.perJenis.map((s) => ({
        label: labelJenisInsiden[s.jenis],
        data: s.jumlah,
        backgroundColor: warnaJenis(s.jenis),
      })),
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
    data.value = await ambilStatistikInsiden(periode.value, tahun.value)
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
      judul="Statistik Insiden"
      sub="Jumlah laporan per jenis dan total terdampak per periode."
    >
      <Button as-child variant="outline"
        ><RouterLink to="/mbg2/insiden">Kembali</RouterLink></Button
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
        <canvas ref="kanvas" aria-label="Grafik statistik insiden" role="img"></canvas>
      </Card>

      <h2 class="mt-8! mb-4!">Rincian</h2>
      <Table data-uji="tabel-statistik-insiden">
        <TableHeader>
          <TableRow>
            <TableHead scope="col">{{ data.period === 'BULANAN' ? 'Bulan' : 'Kuartal' }}</TableHead>
            <TableHead
              v-for="j in data.perJenis"
              :key="j.jenis"
              scope="col"
              class="text-right tabular-nums"
              >{{ labelJenisInsiden[j.jenis] }}</TableHead
            >
            <TableHead scope="col" class="text-right tabular-nums">Total Terdampak</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow v-for="(label, i) in data.labels" :key="label">
            <TableCell>{{ label }}</TableCell>
            <TableCell v-for="j in data.perJenis" :key="j.jenis" class="text-right tabular-nums">{{
              j.jumlah[i]
            }}</TableCell>
            <TableCell class="text-right tabular-nums">{{ data.totalTerdampak[i] }}</TableCell>
          </TableRow>
        </TableBody>
      </Table>
    </template>
  </section>
</template>
