<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { RouterLink } from 'vue-router'
import { ambilAntrianVerifikasi } from '@/modules/mbg2/api/penerima'
import { pesanGalat } from '@/shared/api/http'
import KeadaanLayar from '@/shared/components/KeadaanLayar.vue'
import KepalaHalaman from '@/shared/components/KepalaHalaman.vue'
import { formatWaktu } from '@/modules/mbg2/utils/format'
import type { AntrianVerifikasi } from '@/modules/mbg2/types/api'

const daftar = ref<AntrianVerifikasi[]>([])
const memuat = ref(true)
const galat = ref('')

async function muat() {
  memuat.value = true
  galat.value = ''
  try {
    daftar.value = await ambilAntrianVerifikasi()
  } catch (e) {
    galat.value = pesanGalat(e)
  } finally {
    memuat.value = false
  }
}

function tingkat(a: AntrianVerifikasi): 'mendesak' | 'waspada' | 'biasa' {
  const sisa = a.batasHari - a.hariMenunggu
  if (sisa <= 3) return 'mendesak'
  if (sisa <= 7) return 'waspada'
  return 'biasa'
}

const kelasLencana = {
  mendesak: 'lencana--aksen',
  waspada: 'lencana--penuh',
  biasa: 'lencana--garis',
}

onMounted(muat)
</script>

<template>
  <section>
    <KepalaHalaman
      judul="Antrian Verifikasi"
      sub="Pengajuan yang menunggu verifikasi, dari yang paling lama. Pengajuan otomatis ditolak setelah melewati batas hari."
    >
      <RouterLink to="/penerima" class="tombol">Kembali</RouterLink>
    </KepalaHalaman>

    <KeadaanLayar v-if="memuat" jenis="memuat" />
    <KeadaanLayar v-else-if="galat" jenis="galat" judul="Antrian gagal dimuat" :pesan="galat">
      <button type="button" class="tombol" @click="muat">Coba lagi</button>
    </KeadaanLayar>
    <KeadaanLayar
      v-else-if="daftar.length === 0"
      jenis="kosong"
      judul="Antrian kosong"
      pesan="Tidak ada pengajuan yang menunggu verifikasi."
    />
    <div v-else class="tabel-bungkus">
      <table class="tabel" data-uji="tabel-antrian">
        <thead>
          <tr>
            <th scope="col">ID</th>
            <th scope="col">Nama</th>
            <th scope="col">Sekolah</th>
            <th scope="col">Rombel</th>
            <th scope="col">Diajukan</th>
            <th scope="col">Menunggu</th>
            <th scope="col"></th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="a in daftar" :key="a.id" :data-tingkat="tingkat(a)">
            <td class="kode">{{ a.id }}</td>
            <td>{{ a.nama }}</td>
            <td>{{ a.namaSekolah }}</td>
            <td>{{ a.namaRombel }}</td>
            <td>{{ formatWaktu(a.tanggalPengajuan) }}</td>
            <td>
              <span class="lencana" :class="kelasLencana[tingkat(a)]">
                {{ a.hariMenunggu }} dari {{ a.batasHari }} hari
              </span>
            </td>
            <td>
              <RouterLink :to="`/penerima/${a.id}/verifikasi`" class="tombol tombol--kecil tombol--utama">
                Verifikasi
              </RouterLink>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </section>
</template>
