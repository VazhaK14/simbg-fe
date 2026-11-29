<script setup lang="ts">
import { Badge } from '@/components/ui/badge'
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
import { formatJumlahStok } from '../stok'
import type { MutasiStok } from '../api/schema'

defineProps<{ rows: MutasiStok[]; ringkas?: boolean }>()
const columns = [
  'ID Mutasi',
  'Tanggal',
  'Dapur',
  'Bahan',
  'ID Batch',
  'Jenis',
  'Jumlah',
  'Alasan',
  'Referensi',
  'Keterangan',
  'Pelaku',
]
</script>

<template>
  <Table>
    <TableCaption class="sr-only">Riwayat mutasi stok</TableCaption>
    <TableHeader>
      <TableRow>
        <TableHead
          v-for="column in ringkas
            ? columns.filter((name) => name !== 'Dapur' && name !== 'Bahan')
            : columns"
          :key="column"
          scope="col"
          :class="{ 'text-right': column === 'Jumlah' }"
        >
          {{ column }}
        </TableHead>
      </TableRow>
    </TableHeader>
    <TableBody>
      <TableRow v-for="item in rows" :key="item.id">
        <TableCell class="font-mono text-xs font-medium">{{ item.id }}</TableCell>
        <TableCell>{{ formatDateTime(item.tanggalMutasi) }}</TableCell>
        <TableCell v-if="!ringkas">{{ item.namaDapur }}</TableCell>
        <TableCell v-if="!ringkas">{{ item.namaBahan }}</TableCell>
        <TableCell class="font-mono text-xs font-medium">{{ item.batchId }}</TableCell>
        <TableCell
          ><Badge :variant="item.jenis === 'MASUK' ? 'secondary' : 'outline'">{{
            item.jenis
          }}</Badge></TableCell
        >
        <TableCell class="text-right tabular-nums">{{
          formatJumlahStok.format(item.jumlah)
        }}</TableCell>
        <TableCell>{{ item.alasan }}</TableCell>
        <TableCell class="font-mono text-xs font-medium">
          <RouterLink
            v-if="item.alasan === 'PEMAKAIAN' && item.referensiId && item.pemakaianId"
            :to="{ name: 'mbg4-pemakaian-detail', params: { id: item.pemakaianId } }"
            class="font-semibold text-primary underline underline-offset-4"
            >{{ item.referensiId }}</RouterLink
          >
          <span v-else>{{ item.referensiId || '—' }}</span>
        </TableCell>
        <TableCell class="min-w-32 whitespace-normal">{{ item.keterangan || '—' }}</TableCell>
        <TableCell>{{ item.namaPelaku || item.dilakukanOleh || '—' }}</TableCell>
      </TableRow>
    </TableBody>
  </Table>
</template>
