<script setup lang="ts">
import { computed } from 'vue'
import { ArrowLeft } from '@lucide/vue'
import KepalaHalaman from '@/components/elements/KepalaHalaman.vue'
import KeadaanLayar from '@/components/elements/KeadaanLayar.vue'
import { Alert, AlertDescription } from '@/components/ui/alert'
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
import { fetchDetailPenerimaan, fetchPesananUntukPenerimaan } from '../api/api'
import { useMbg4Resource } from '../api/useMbg4Resource'

const props = defineProps<{ id: string }>()
const { data, pending, error, retry } = useMbg4Resource((signal) =>
  fetchDetailPenerimaan(props.id, signal),
)
const detail = computed(() => (data.value?.penerimaan.id === props.id ? data.value : undefined))
const pesananIdUntukBatch = computed(() =>
  detail.value?.detailPenerimaan.some(({ batchId }) => batchId)
    ? detail.value.penerimaan.pesananId
    : undefined,
)
const pesanan = useMbg4Resource(async (signal) => {
  const id = pesananIdUntukBatch.value
  return id ? (await fetchPesananUntukPenerimaan(id, signal)).pesanan : undefined
})
const dapurId = computed(() =>
  pesanan.data.value?.id === pesananIdUntukBatch.value ? pesanan.data.value?.dapur.id : undefined,
)
const number = new Intl.NumberFormat('id-ID', { maximumSignificantDigits: 17 })
const columns = [
  'Bahan',
  'Jumlah Diterima',
  'Jumlah Ditolak',
  'Alasan Penolakan',
  'Kode Batch',
  'Tanggal Kedaluwarsa',
  'ID Batch',
]
const informasi = computed(() => {
  const penerimaan = detail.value?.penerimaan
  if (!penerimaan) return []
  return [
    ['ID Pesanan', penerimaan.pesananId],
    ['Pemasok', penerimaan.namaPemasok],
    ['Dapur', penerimaan.namaDapur],
    ['Tanggal Penerimaan', formatDateTime(penerimaan.tanggalTerima)],
    ['Nomor Dokumen', penerimaan.nomorDokumen || '—'],
    ['Jenis Bahan Diterima', penerimaan.jumlahJenisDiterima],
  ]
})
</script>

<template>
  <section class="space-y-5">
    <KepalaHalaman judul="Detail Penerimaan Barang" :sub="id">
      <Button as-child variant="outline">
        <RouterLink :to="{ name: 'mbg4-penerimaan' }">
          <ArrowLeft aria-hidden="true" /> Kembali ke Daftar
        </RouterLink>
      </Button>
    </KepalaHalaman>
    <KeadaanLayar v-if="pending && !detail" jenis="memuat" />
    <KeadaanLayar v-else-if="error" jenis="galat" :judul="error.title" :pesan="error.message">
      <Button variant="outline" @click="retry">Coba lagi</Button>
    </KeadaanLayar>
    <template v-else-if="detail">
      <Card>
        <CardHeader><CardTitle>Informasi Penerimaan</CardTitle></CardHeader>
        <CardContent>
          <dl class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <div v-for="[label, value] in informasi" :key="label">
              <dt class="text-sm text-muted-foreground">{{ label }}</dt>
              <dd class="font-medium break-words">{{ value }}</dd>
            </div>
            <div class="sm:col-span-2 xl:col-span-4">
              <dt class="text-sm text-muted-foreground">Catatan</dt>
              <dd class="break-words whitespace-pre-wrap">
                {{ detail.penerimaan.catatan || '—' }}
              </dd>
            </div>
          </dl>
        </CardContent>
      </Card>
      <Alert v-if="pesanan.error.value" variant="destructive" role="alert">
        <AlertDescription>
          Tautan batch belum dapat dimuat. {{ pesanan.error.value.message }}
          <Button type="button" variant="outline" size="sm" @click="pesanan.retry"
            >Coba lagi</Button
          >
        </AlertDescription>
      </Alert>
      <Card>
        <CardHeader><CardTitle>Detail Bahan</CardTitle></CardHeader>
        <CardContent class="px-0">
          <Table>
            <TableCaption class="sr-only">Bahan dalam penerimaan</TableCaption>
            <TableHeader>
              <TableRow
                ><TableHead v-for="column in columns" :key="column" scope="col">{{
                  column
                }}</TableHead></TableRow
              >
            </TableHeader>
            <TableBody>
              <TableRow v-if="!detail.detailPenerimaan.length">
                <TableCell :colspan="columns.length" class="py-6 text-center text-muted-foreground"
                  >Tidak ada detail bahan.</TableCell
                >
              </TableRow>
              <TableRow v-for="row in detail.detailPenerimaan" :key="row.id">
                <TableCell class="font-medium">{{ row.bahanBaku.nama }}</TableCell>
                <TableCell
                  >{{ number.format(row.jumlahDiterima) }}
                  {{ row.bahanBaku.satuan.toLowerCase() }}</TableCell
                >
                <TableCell
                  >{{ number.format(row.jumlahDitolak) }}
                  {{ row.bahanBaku.satuan.toLowerCase() }}</TableCell
                >
                <TableCell class="max-w-64 whitespace-normal break-words">{{
                  row.alasanPenolakan || '—'
                }}</TableCell>
                <TableCell class="font-mono">{{ row.kodeBatch || '—' }}</TableCell>
                <TableCell>{{ formatDate(row.tanggalKadaluarsa) }}</TableCell>
                <TableCell class="font-mono">
                  <RouterLink
                    v-if="row.batchId && dapurId"
                    :to="{
                      name: 'mbg4-persediaan-detail',
                      params: { dapurId, bahanId: row.bahanBaku.id },
                      query: { batchId: row.batchId },
                    }"
                    class="text-primary underline underline-offset-4"
                    >{{ row.batchId }}</RouterLink
                  >
                  <span v-else>{{ row.batchId || '—' }}</span>
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </template>
  </section>
</template>
