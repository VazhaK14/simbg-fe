<script setup lang="ts">
import { computed } from 'vue'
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
import { sessionUser } from '@/shared/auth/session'
import { ambilDaftarLaporanInsiden } from '../api/fineApi'
import { useData } from '../api/useData'
import KeadaanData from '../components/KeadaanData.vue'
import { roleKelolaDenda } from '../module'

const { data, pending, error, retry } = useData(ambilDaftarLaporanInsiden)
const bisaKelola = computed(() => roleKelolaDenda.some((role) => role === sessionUser.value?.role))
</script>

<template>
  <section>
    <KepalaHalaman judul="Daftar Laporan Insiden">
      <Button type="button" variant="outline" :disabled="pending" @click="retry">
        Muat ulang
      </Button>
    </KepalaHalaman>
    <KeadaanData
      :pending="pending"
      :error="error"
      judul-galat="Daftar laporan insiden gagal dimuat"
      @retry="retry"
    >
      <KeadaanLayar v-if="!data?.length" jenis="kosong" judul="Belum ada laporan insiden" />
      <Table v-else tabindex="0" role="region" aria-labelledby="judul-tabel-laporan">
        <TableCaption id="judul-tabel-laporan" class="sr-only">Daftar laporan insiden</TableCaption>
        <TableHeader>
          <TableRow>
            <TableHead scope="col">ID laporan</TableHead>
            <TableHead scope="col">Sekolah</TableHead>
            <TableHead scope="col">Kategori</TableHead>
            <TableHead scope="col">Tanggal kejadian</TableHead>
            <TableHead scope="col">Deskripsi</TableHead>
            <TableHead scope="col">Status laporan</TableHead>
            <TableHead scope="col">Denda</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow v-for="laporan in data" :key="laporan.id">
            <TableCell class="font-mono text-xs">{{ laporan.id }}</TableCell>
            <TableCell>{{ laporan.namaSekolah || laporan.sekolahId }}</TableCell>
            <TableCell class="capitalize">{{
              laporan.jenis.replaceAll('_', ' ').toLowerCase()
            }}</TableCell>
            <TableCell>{{ formatDate(laporan.tanggalKejadian) }}</TableCell>
            <TableCell class="min-w-56 max-w-80 wrap-anywhere whitespace-pre-wrap">{{
              laporan.deskripsi || '—'
            }}</TableCell>
            <TableCell class="capitalize">{{
              laporan.status.replaceAll('_', ' ').toLowerCase()
            }}</TableCell>
            <TableCell>
              <RouterLink
                v-if="laporan.dendaId"
                :to="{ name: 'mbg5-denda-detail', params: { dendaId: laporan.dendaId } }"
                :aria-label="`Sudah didenda. Detail denda ${laporan.dendaId} untuk laporan ${laporan.id}`"
                class="text-primary underline underline-offset-4"
                >Sudah didenda</RouterLink
              >
              <Button
                v-else-if="laporan.dapatDidenda && bisaKelola"
                as-child
                variant="outline"
                size="sm"
              >
                <RouterLink
                  :to="{ name: 'mbg5-denda-tetapkan', params: { laporanId: laporan.id } }"
                  :aria-label="`Tetapkan denda untuk laporan ${laporan.id}`"
                  >Tetapkan Denda</RouterLink
                >
              </Button>
              <span v-else>{{
                laporan.dapatDidenda ? 'Belum didenda' : 'Belum memenuhi syarat'
              }}</span>
            </TableCell>
          </TableRow>
        </TableBody>
      </Table>
    </KeadaanData>
  </section>
</template>
