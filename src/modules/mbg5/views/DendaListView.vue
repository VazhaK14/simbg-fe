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
import { formatDateTime } from '@/lib/format'
import { ambilDaftarDenda } from '../api/fineApi'
import { useData } from '../api/useData'
import KeadaanData from '../components/KeadaanData.vue'
import StatusDenda from '../components/StatusDenda.vue'
import { rupiah } from '../format'

const { data, pending, error, retry } = useData(ambilDaftarDenda)
</script>

<template>
  <section>
    <KepalaHalaman judul="Daftar Denda Insiden">
      <Button as-child variant="outline">
        <RouterLink :to="{ name: 'mbg5-laporan-insiden' }">Lihat Laporan Insiden</RouterLink>
      </Button>
    </KepalaHalaman>
    <KeadaanData
      :pending="pending"
      :error="error"
      judul-galat="Daftar denda insiden gagal dimuat"
      @retry="retry"
    >
      <KeadaanLayar v-if="!data?.length" jenis="kosong" judul="Belum ada denda insiden" />
      <Table v-else tabindex="0" role="region" aria-labelledby="judul-tabel-denda">
        <TableCaption id="judul-tabel-denda" class="sr-only">Daftar denda insiden</TableCaption>
        <TableHeader>
          <TableRow>
            <TableHead scope="col">ID denda</TableHead>
            <TableHead scope="col">ID laporan</TableHead>
            <TableHead scope="col">Sekolah</TableHead>
            <TableHead scope="col">Jenis denda</TableHead>
            <TableHead scope="col" class="text-right">Nominal</TableHead>
            <TableHead scope="col">Tanggal penetapan</TableHead>
            <TableHead scope="col">Status</TableHead>
            <TableHead scope="col">Aksi</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow v-for="denda in data" :key="denda.id">
            <TableCell class="font-mono text-xs">{{ denda.id }}</TableCell>
            <TableCell class="font-mono text-xs">{{ denda.laporanInsidenId }}</TableCell>
            <TableCell>{{ denda.laporanInsiden?.namaSekolah || denda.sekolahId }}</TableCell>
            <TableCell class="min-w-36 max-w-64 wrap-anywhere whitespace-normal">{{
              denda.jenisDenda
            }}</TableCell>
            <TableCell class="text-right tabular-nums">{{
              rupiah.format(denda.nominal)
            }}</TableCell>
            <TableCell>{{ formatDateTime(denda.ditetapkanAt) }}</TableCell>
            <TableCell><StatusDenda :status="denda.status" /></TableCell>
            <TableCell>
              <Button as-child variant="outline" size="sm">
                <RouterLink
                  :to="{ name: 'mbg5-denda-detail', params: { dendaId: denda.id } }"
                  :aria-label="`Detail denda ${denda.id}`"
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
