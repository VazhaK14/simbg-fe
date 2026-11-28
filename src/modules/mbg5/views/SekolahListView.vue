<script setup lang="ts">
import KepalaHalaman from '@/components/elements/KepalaHalaman.vue'
import KeadaanLayar from '@/components/elements/KeadaanLayar.vue'
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { ambilSekolah } from '../api/api'
import { useData } from '../api/useData'
import KeadaanData from '../components/KeadaanData.vue'

const { data, pending, error, retry } = useData(ambilSekolah)
</script>

<template>
  <section>
    <KepalaHalaman judul="Sekolah" />
    <KeadaanData
      :pending="pending"
      :error="error"
      judul-galat="Daftar sekolah gagal dimuat"
      @retry="retry"
    >
      <KeadaanLayar v-if="!data?.length" jenis="kosong" judul="Belum ada data sekolah" />
      <Table v-else>
        <TableCaption class="sr-only">Daftar sekolah</TableCaption>
        <TableHeader>
          <TableRow>
            <TableHead scope="col">ID</TableHead>
            <TableHead scope="col">Nama sekolah</TableHead>
            <TableHead scope="col">Jenjang</TableHead>
            <TableHead scope="col">Alamat</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow v-for="sekolah in data" :key="sekolah.id">
            <TableCell class="font-mono text-xs">{{ sekolah.id }}</TableCell>
            <TableCell>{{ sekolah.namaSekolah }}</TableCell>
            <TableCell>{{ sekolah.jenjang || '—' }}</TableCell>
            <TableCell class="min-w-44 whitespace-normal">{{ sekolah.alamat || '—' }}</TableCell>
          </TableRow>
        </TableBody>
      </Table>
    </KeadaanData>
  </section>
</template>
