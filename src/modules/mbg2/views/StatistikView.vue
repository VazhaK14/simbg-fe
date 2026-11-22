<script setup lang="ts">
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
import { pesanGalat } from '@/shared/api/http'
import KeadaanLayar from '@/shared/components/KeadaanLayar.vue'
import KepalaHalaman from '@/shared/components/KepalaHalaman.vue'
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
        { label: 'Diajukan', data: data.value.diajukan, backgroundColor: '#9a9a9a' },
        { label: 'Diverifikasi', data: data.value.diverifikasi, backgroundColor: '#000000' },
        { label: 'Ditolak', data: data.value.ditolak, backgroundColor: '#e10600' },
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
  if (tahun.value === null || !Number.isInteger(tahun.value) || tahun.value < 2000 || tahun.value > 2100) {
    kesalahan.value = 'Tahun harus berupa angka antara 2000 dan 2100.'
    return
  }
  memuat.value = true
  galat.value = ''
  try {
    data.value = await ambilStatistik(periode.value, tahun.value)
  } catch (e) {
    galat.value = pesanGalat(e)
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
    <KepalaHalaman judul="Statistik Penerima" sub="Jumlah pengajuan, verifikasi, dan penolakan per periode.">
      <RouterLink to="/penerima" class="tombol">Kembali</RouterLink>
    </KepalaHalaman>

    <form class="alat" novalidate @submit.prevent="muat">
      <div class="bidang">
        <label for="periode">Periode</label>
        <select id="periode" v-model="periode">
          <option value="BULANAN">Bulanan</option>
          <option value="KUARTAL">Kuartal</option>
        </select>
      </div>
      <div class="bidang">
        <label for="tahun">Tahun</label>
        <input id="tahun" v-model.number="tahun" type="number" min="2000" max="2100" />
      </div>
      <button type="submit" class="tombol tombol--utama">Tampilkan</button>
    </form>
    <p v-if="kesalahan" class="pesan-galat">{{ kesalahan }}</p>

    <KeadaanLayar v-if="memuat" jenis="memuat" />
    <KeadaanLayar v-else-if="galat" jenis="galat" judul="Statistik gagal dimuat" :pesan="galat">
      <button type="button" class="tombol" @click="muat">Coba lagi</button>
    </KeadaanLayar>

    <template v-if="data && !memuat">
      <div class="kartu kartu--putih" style="height: 360px">
        <canvas ref="kanvas" aria-label="Grafik statistik penerima" role="img"></canvas>
      </div>

      <h2 class="jarak-atas kartu__judul">Rincian</h2>
      <div class="tabel-bungkus">
        <table class="tabel" data-uji="tabel-statistik">
          <thead>
            <tr>
              <th scope="col">{{ data.period === 'BULANAN' ? 'Bulan' : 'Kuartal' }}</th>
              <th scope="col" class="angka">Diajukan</th>
              <th scope="col" class="angka">Diverifikasi</th>
              <th scope="col" class="angka">Ditolak</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(label, i) in data.labels" :key="label">
              <td>{{ label }}</td>
              <td class="angka">{{ data.diajukan[i] }}</td>
              <td class="angka">{{ data.diverifikasi[i] }}</td>
              <td class="angka">{{ data.ditolak[i] }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </template>
  </section>
</template>
