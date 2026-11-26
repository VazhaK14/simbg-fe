<script setup lang="ts">
import { Badge } from '@/components/ui/badge'
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from '@/components/ui/table'

import { Button } from '@/components/ui/button'

import { computed, onMounted, ref } from 'vue'
import { RouterLink } from 'vue-router'
import { ambilAntrianVerifikasi } from '@/modules/mbg2/api/penerima'
import { getErrorMessage } from '@/lib/errorHandler'
import KeadaanLayar from '@/components/elements/KeadaanLayar.vue'
import KepalaHalaman from '@/components/elements/KepalaHalaman.vue'
import { formatDateTime } from '@/lib/format'
import type { AntrianVerifikasi } from '@/modules/mbg2/types/api'

const daftar = ref<AntrianVerifikasi[]>([])
const diurut = computed(() =>
  [...daftar.value].sort((a, b) => a.tanggalPengajuan.localeCompare(b.tanggalPengajuan)),
)
const memuat = ref(true)
const galat = ref('')

async function muat() {
  memuat.value = true
  galat.value = ''
  try {
    daftar.value = await ambilAntrianVerifikasi()
  } catch (e) {
    galat.value = getErrorMessage(e)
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
      <Button as-child variant="outline"><RouterLink to="/mbg2/penerima">Kembali</RouterLink></Button>
    </KepalaHalaman>

    <KeadaanLayar v-if="memuat" jenis="memuat" />
    <KeadaanLayar v-else-if="galat" jenis="galat" judul="Antrian gagal dimuat" :pesan="galat">
      <Button type="button" @click="muat" variant="outline">Coba lagi</Button>
    </KeadaanLayar>
    <KeadaanLayar
      v-else-if="daftar.length === 0"
      jenis="kosong"
      judul="Antrian kosong"
      pesan="Tidak ada pengajuan yang menunggu verifikasi."
    />
    <div v-else class="tabel-bungkus">
      <Table class="tabel" data-uji="tabel-antrian">
        <TableHeader>
          <TableRow>
            <TableHead scope="col">Nomor</TableHead>
            <TableHead scope="col">ID</TableHead>
            <TableHead scope="col">Nama</TableHead>
            <TableHead scope="col">Sekolah/Rombel</TableHead>
            <TableHead scope="col">Tanggal Pengajuan</TableHead>
            <TableHead scope="col">Jumlah Hari Menunggu</TableHead>
            <TableHead scope="col"></TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow v-for="(a, i) in diurut" :key="a.id" :data-tingkat="tingkat(a)">
            <TableCell class="angka">{{ i + 1 }}</TableCell>
            <TableCell class="kode">{{ a.id }}</TableCell>
            <TableCell>{{ a.nama }}</TableCell>
            <TableCell>{{ a.namaSekolah }} / {{ a.namaRombel }}</TableCell>
            <TableCell>{{ formatDateTime(a.tanggalPengajuan) }}</TableCell>
            <TableCell>
              <Badge class="lencana" :class="kelasLencana[tingkat(a)]">
                {{ a.hariMenunggu }} dari {{ a.batasHari }} hari
              </Badge>
            </TableCell>
            <TableCell>
              <Button as-child variant="outline"
                ><RouterLink :to="`/mbg2/penerima/${a.id}`">Detail</RouterLink></Button
              >
            </TableCell>
          </TableRow>
        </TableBody>
      </Table>
    </div>
  </section>
</template>
