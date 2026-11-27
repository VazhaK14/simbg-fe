<script setup lang="ts">
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from '@/components/ui/table'

import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { NativeSelect } from '@/components/ui/native-select'
import { Button } from '@/components/ui/button'
import { useAkses, ROLE_KELOLA_SEKOLAH } from '@/modules/mbg2/utils/akses'

import { onMounted, reactive, ref, watch } from 'vue'
import { RouterLink } from 'vue-router'
import { ambilDaftarSekolah, type FilterSekolah } from '@/modules/mbg2/api/sekolah'
import { getErrorMessage } from '@/lib/errorHandler'
import KeadaanLayar from '@/components/elements/KeadaanLayar.vue'
import KepalaHalaman from '@/components/elements/KepalaHalaman.vue'
import StatusBadge from '@/modules/mbg2/components/StatusBadge.vue'
import { labelJenjang, labelStatusMitra, opsi } from '@/modules/mbg2/utils/format'
import type { SekolahRingkasan } from '@/modules/mbg2/types/api'

const { bisa } = useAkses()
const filter = reactive<FilterSekolah>({ statusMitra: '', jenjang: '', q: '' })
const daftar = ref<SekolahRingkasan[]>([])
const memuat = ref(true)
const galat = ref('')
let tunda: ReturnType<typeof setTimeout> | undefined

async function muat() {
  memuat.value = true
  galat.value = ''
  try {
    daftar.value = await ambilDaftarSekolah(filter)
  } catch (e) {
    galat.value = getErrorMessage(e)
  } finally {
    memuat.value = false
  }
}

function reset() {
  filter.statusMitra = ''
  filter.jenjang = ''
  filter.q = ''
}

onMounted(muat)

watch(
  () => [filter.statusMitra, filter.jenjang],
  () => muat(),
)

watch(
  () => filter.q,
  () => {
    clearTimeout(tunda)
    tunda = setTimeout(muat, 350)
  },
)
</script>

<template>
  <section>
    <KepalaHalaman judul="Sekolah Mitra" sub="Daftar sekolah yang menjadi mitra program MBG.">
      <Button v-if="bisa(ROLE_KELOLA_SEKOLAH)" as-child variant="default"
        ><RouterLink to="/mbg2/sekolah/create">Tambah Sekolah</RouterLink></Button
      >
    </KepalaHalaman>

    <div class="alat">
      <div class="grid min-w-0 content-start gap-2.5">
        <Label for="filter-q">Cari nama atau NPSN</Label>
        <Input id="filter-q" v-model="filter.q" type="search" placeholder="Ketik untuk mencari" />
      </div>
      <div class="grid min-w-0 content-start gap-2.5">
        <Label for="filter-status">Status mitra</Label>
        <NativeSelect id="filter-status" v-model="filter.statusMitra">
          <option value="">Semua status</option>
          <option v-for="o in opsi(labelStatusMitra)" :key="o.nilai" :value="o.nilai">
            {{ o.label }}
          </option>
        </NativeSelect>
      </div>
      <div class="grid min-w-0 content-start gap-2.5">
        <Label for="filter-jenjang">Jenjang</Label>
        <NativeSelect id="filter-jenjang" v-model="filter.jenjang">
          <option value="">Semua jenjang</option>
          <option v-for="o in opsi(labelJenjang)" :key="o.nilai" :value="o.nilai">
            {{ o.label }}
          </option>
        </NativeSelect>
      </div>
      <Button type="button" @click="reset" variant="outline">Reset</Button>
    </div>

    <KeadaanLayar v-if="memuat" jenis="memuat" />
    <KeadaanLayar
      v-else-if="galat"
      jenis="galat"
      judul="Daftar sekolah gagal dimuat"
      :pesan="galat"
    >
      <Button type="button" @click="muat" variant="outline">Coba lagi</Button>
    </KeadaanLayar>
    <KeadaanLayar
      v-else-if="daftar.length === 0"
      jenis="kosong"
      judul="Data tidak ditemukan"
      pesan="Tidak ada sekolah yang cocok dengan filter saat ini."
    />
    <Table v-else data-uji="tabel-sekolah">
      <TableHeader>
        <TableRow>
          <TableHead scope="col">ID</TableHead>
          <TableHead scope="col">NPSN</TableHead>
          <TableHead scope="col">Nama Sekolah</TableHead>
          <TableHead scope="col">Jenjang</TableHead>
          <TableHead scope="col">Status Mitra</TableHead>
          <TableHead scope="col">Operator</TableHead>
          <TableHead scope="col"></TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableRow v-for="s in daftar" :key="s.id">
          <TableCell class="font-mono text-[0.8125rem]">{{ s.id }}</TableCell>
          <TableCell class="font-mono text-[0.8125rem]">{{ s.npsn }}</TableCell>
          <TableCell>{{ s.namaSekolah }}</TableCell>
          <TableCell>{{ labelJenjang[s.jenjang] }}</TableCell>
          <TableCell><StatusBadge jenis="mitra" :nilai="s.statusMitra" /></TableCell>
          <TableCell>{{ s.namaOperator || '-' }}</TableCell>
          <TableCell>
            <Button as-child variant="outline"
              ><RouterLink :to="`/mbg2/sekolah/${s.id}`">Detail</RouterLink></Button
            >
          </TableCell>
        </TableRow>
      </TableBody>
    </Table>
  </section>
</template>
