<script setup lang="ts">
import KepalaHalaman from '@/components/elements/KepalaHalaman.vue'
import KeadaanLayar from '@/components/elements/KeadaanLayar.vue'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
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
import { fetchDetailPemakaian } from '../api/api'
import { useMbg4ScopedResource } from '../api/useMbg4Resource'
import { formatJumlahStok as number } from '../stok'

const props = defineProps<{ id: string }>()
const { data, pending, error, retry } = useMbg4ScopedResource((signal) =>
  fetchDetailPemakaian(props.id, signal),
)
const columns = [
  'Bahan',
  'Satuan',
  'Jumlah Kebutuhan',
  'Jumlah Dipakai',
  'Stok Layak',
  'Kekurangan',
]
</script>

<template>
  <section class="space-y-5">
    <KepalaHalaman judul="Detail Pemakaian Bahan" :sub="id" />
    <KeadaanLayar v-if="pending" jenis="memuat" />
    <KeadaanLayar v-else-if="error" jenis="galat" :judul="error.title" :pesan="error.message">
      <Button variant="outline" @click="retry">Coba lagi</Button>
    </KeadaanLayar>
    <template v-else-if="data">
      <Card>
        <CardHeader
          ><CardTitle>{{ data.namaMenu }}</CardTitle></CardHeader
        >
        <CardContent>
          <dl class="grid gap-4 text-sm sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <dt class="text-muted-foreground">Dapur</dt>
              <dd>{{ data.namaDapur }}</dd>
            </div>
            <div>
              <dt class="text-muted-foreground">Tanggal produksi</dt>
              <dd>{{ formatDate(data.tanggalProduksi) }}</dd>
            </div>
            <div>
              <dt class="text-muted-foreground">Jumlah porsi</dt>
              <dd>{{ number.format(data.jumlahPorsi) }}</dd>
            </div>
            <div>
              <dt class="text-muted-foreground">Status</dt>
              <dd>
                <Badge variant="outline">{{ data.status }}</Badge>
              </dd>
            </div>
            <div>
              <dt class="text-muted-foreground">Pembuat</dt>
              <dd>{{ data.namaPembuat }}</dd>
            </div>
            <div v-if="data.namaPengonfirmasi">
              <dt class="text-muted-foreground">Pengonfirmasi</dt>
              <dd>{{ data.namaPengonfirmasi }} · {{ formatDateTime(data.dikonfirmasiAt) }}</dd>
            </div>
            <div v-if="data.alasanPembatalan">
              <dt class="text-muted-foreground">Alasan pembatalan</dt>
              <dd class="wrap-anywhere">{{ data.alasanPembatalan }}</dd>
            </div>
          </dl>
        </CardContent>
      </Card>
      <Card>
        <CardHeader><CardTitle>Rincian Bahan</CardTitle></CardHeader>
        <CardContent>
          <p v-if="!data.detail.length" class="text-sm text-muted-foreground">
            Tidak ada rincian bahan.
          </p>
          <Table v-else>
            <TableCaption class="sr-only">Rincian bahan yang dipakai</TableCaption>
            <TableHeader>
              <TableRow
                ><TableHead v-for="column in columns" :key="column" scope="col">{{
                  column
                }}</TableHead></TableRow
              >
            </TableHeader>
            <TableBody>
              <TableRow
                v-for="line in data.detail"
                :key="line.id"
                :class="{ 'bg-destructive/10': line.kekurangan > 0 }"
              >
                <TableCell>{{ line.namaBahan }}</TableCell>
                <TableCell>{{ line.satuan.toLowerCase() }}</TableCell>
                <TableCell>{{ number.format(line.jumlahKebutuhan) }}</TableCell>
                <TableCell>{{ number.format(line.jumlahDipakai) }}</TableCell>
                <TableCell>{{ number.format(line.stokLayak) }}</TableCell>
                <TableCell>{{ number.format(line.kekurangan) }}</TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </template>
    <Button as-child variant="outline"
      ><RouterLink :to="{ name: 'mbg4-pemakaian' }">Kembali ke Daftar Pemakaian</RouterLink></Button
    >
  </section>
</template>
