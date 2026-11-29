<script setup lang="ts">
import { computed } from 'vue'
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
import { formatDate, formatDateTime } from '@/lib/format'
import { sessionUser } from '@/shared/auth/session'
import { fetchMasaSimpanPage } from '../api/api'
import { useMbg4Page } from '../api/useMbg4Page'
import Mbg4Pagination from '../components/Mbg4Pagination.vue'

import StatusStokBadge from '../components/StatusStokBadge.vue'
import { stockWriteRoles } from '../module'
import { dapatKeluarkanStok, formatJumlahStok as number } from '../stok'

const { rows, result, pending, error, retry, setPage } = useMbg4Page(fetchMasaSimpanPage, {
  scoped: true,
})
const canWrite = computed(() => stockWriteRoles.includes(sessionUser.value?.role ?? ''))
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
      v-else-if="!rows.length"
      jenis="kosong"
      judul="Belum ada batch untuk ditampilkan"
    />
    <div v-else class="min-w-0">
      <Table>
        <TableCaption class="sr-only">Prioritas masa simpan batch</TableCaption>
        <TableHeader>
          <TableRow>
            <TableHead
              v-for="column in columns"
              :key="column"
              scope="col"
              :class="{ 'text-right': ['Sisa hari', 'Stok'].includes(column) }"
              >{{ column }}</TableHead
            >
            <TableHead v-if="canWrite" scope="col">Aksi</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow v-for="batch in rows" :key="batch.batchId">
            <TableCell>{{ batch.namaDapur }}</TableCell>
            <TableCell>{{ batch.namaBahan }}</TableCell>
            <TableCell>{{ batch.kodeBatch }}</TableCell>
            <TableCell>{{ formatDateTime(batch.tanggalMasuk) }}</TableCell>
            <TableCell>{{ formatDate(batch.tanggalKedaluwarsa) }}</TableCell>
            <TableCell class="text-right tabular-nums">{{
              number.format(batch.sisaHari)
            }}</TableCell>
            <TableCell class="text-right tabular-nums">{{
              number.format(batch.stokTersedia)
            }}</TableCell>
            <TableCell><StatusStokBadge :status="batch.statusMasaSimpan" /></TableCell>
            <TableCell v-if="canWrite">
              <Button v-if="dapatKeluarkanStok(batch)" as-child size="sm" variant="outline">
                <RouterLink
                  :to="{ name: 'mbg4-batch-keluarkan', params: { id: batch.batchId } }"
                  :aria-label="`Keluarkan Stok ${batch.kodeBatch}`"
                  >Keluarkan Stok</RouterLink
                >
              </Button>
            </TableCell>
          </TableRow>
        </TableBody>
      </Table>
    </div>
    <Mbg4Pagination :result="result" :pending="pending" @change="setPage" />
  </section>
</template>
