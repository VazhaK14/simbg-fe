<script setup lang="ts">
import { RouterLink } from 'vue-router'
import KepalaHalaman from '@/components/elements/KepalaHalaman.vue'
import KeadaanLayar from '@/components/elements/KeadaanLayar.vue'
import { Button } from '@/components/ui/button'
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { formatDate } from '@/lib/format'
import { ambilDaftarAnggaran } from '../api/api'
import { useData } from '../api/useData'
import KeadaanData from '../components/KeadaanData.vue'
import StatusAnggaran from '../components/StatusAnggaran.vue'
import { rupiah } from '../format'

const { data, pending, error, retry } = useData(ambilDaftarAnggaran)
</script>

<template>
  <section>
    <KepalaHalaman judul="Daftar Anggaran">
      <Button as-child>
        <RouterLink :to="{ name: 'mbg5-anggaran-tambah' }">Tambah Anggaran</RouterLink>
      </Button>
    </KepalaHalaman>
    <KeadaanData
      :pending="pending"
      :error="error"
      judul-galat="Daftar anggaran gagal dimuat"
      @retry="retry"
    >
      <KeadaanLayar v-if="!data?.length" jenis="kosong" judul="Belum ada anggaran" />
      <Table v-else>
        <TableCaption class="sr-only">Daftar anggaran</TableCaption>
        <TableHeader>
          <TableRow>
            <TableHead scope="col">ID</TableHead>
            <TableHead scope="col">Sekolah</TableHead>
            <TableHead scope="col">Awal periode</TableHead>
            <TableHead scope="col">Akhir periode</TableHead>
            <TableHead scope="col" class="text-right">Total anggaran</TableHead>
            <TableHead scope="col">Status</TableHead>
            <TableHead scope="col">Aksi</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow v-for="anggaran in data" :key="anggaran.id">
            <TableCell class="font-mono text-xs">{{ anggaran.id }}</TableCell>
            <TableCell>{{ anggaran.namaSekolah || anggaran.sekolahId }}</TableCell>
            <TableCell>{{ formatDate(anggaran.startPeriod) }}</TableCell>
            <TableCell>{{ formatDate(anggaran.endPeriod) }}</TableCell>
            <TableCell class="text-right tabular-nums">{{
              rupiah.format(anggaran.totalAnggaran)
            }}</TableCell>
            <TableCell><StatusAnggaran :status="anggaran.status" /></TableCell>
            <TableCell>
              <Button as-child variant="outline" size="sm">
                <RouterLink
                  :to="{ name: 'mbg5-anggaran-detail', params: { anggaranId: anggaran.id } }"
                  :aria-label="'Detail anggaran ' + anggaran.id"
                  >Detail</RouterLink
                >
              </Button>
            </TableCell>
          </TableRow>
        </TableBody>
      </Table>
    </KeadaanData>
  </section>
</template>
