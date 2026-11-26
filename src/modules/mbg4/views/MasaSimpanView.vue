<script setup lang="ts">
import KeadaanLayar from '@/components/elements/KeadaanLayar.vue'
import { Badge } from '@/components/ui/badge'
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
import { formatDate, formatDateTime } from '@/lib/format'
import { fetchMasaSimpan } from '../api/api'
import { useMbg4Resource } from '../api/useMbg4Resource'

const { data, pending, error, retry } = useMbg4Resource(fetchMasaSimpan)
const number = new Intl.NumberFormat('id-ID')
const columns = [
  'Dapur',
  'Bahan',
  'Batch',
  'Tanggal masuk',
  'Kedaluwarsa',
  'Sisa hari',
  'Stok',
  'Status',
]
const labels = {
  AMAN: 'Aman',
  MENDEKATI_KEDALUWARSA: 'Mendekati kedaluwarsa',
  KEDALUWARSA: 'Kedaluwarsa',
  HABIS: 'Habis',
}
</script>

<template>
  <section>
    <header class="mb-6">
      <h1>Prioritas Masa Simpan</h1>
      <p class="mt-2! text-muted-foreground">Pantau sisa masa simpan batch bahan baku di dapur.</p>
    </header>
    <KeadaanLayar v-if="pending" jenis="memuat" />
    <KeadaanLayar v-else-if="error" jenis="galat" :judul="error.title" :pesan="error.message">
      <Button variant="outline" @click="retry">Coba lagi</Button>
    </KeadaanLayar>
    <KeadaanLayar
      v-else-if="!data?.length"
      jenis="kosong"
      judul="Belum ada batch untuk ditampilkan"
    />
    <div v-else class="rounded-xl border border-border bg-card">
      <Table>
        <TableCaption class="sr-only">Prioritas masa simpan batch</TableCaption>
        <TableHeader>
          <TableRow
            ><TableHead v-for="column in columns" :key="column" scope="col">{{
              column
            }}</TableHead></TableRow
          >
        </TableHeader>
        <TableBody>
          <TableRow v-for="batch in data" :key="batch.batchId">
            <TableCell>{{ batch.namaDapur }}</TableCell>
            <TableCell>{{ batch.namaBahan }}</TableCell>
            <TableCell>{{ batch.kodeBatch }}</TableCell>
            <TableCell>{{ formatDateTime(batch.tanggalMasuk) }}</TableCell>
            <TableCell>{{ formatDate(batch.tanggalKedaluwarsa) }}</TableCell>
            <TableCell>{{ number.format(batch.sisaHari) }}</TableCell>
            <TableCell>{{ number.format(batch.stokTersedia) }}</TableCell>
            <TableCell>
              <Badge
                :variant="
                  batch.statusMasaSimpan === 'KEDALUWARSA'
                    ? 'destructive'
                    : batch.statusMasaSimpan === 'MENDEKATI_KEDALUWARSA'
                      ? 'secondary'
                      : 'outline'
                "
              >
                {{ labels[batch.statusMasaSimpan] }}
              </Badge>
            </TableCell>
          </TableRow>
        </TableBody>
      </Table>
    </div>
  </section>
</template>
