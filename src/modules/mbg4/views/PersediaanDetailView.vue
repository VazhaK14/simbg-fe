<script setup lang="ts">
import { computed, watch } from 'vue'
import { useRoute } from 'vue-router'
import KepalaHalaman from '@/components/elements/KepalaHalaman.vue'
import KeadaanLayar from '@/components/elements/KeadaanLayar.vue'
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
import { sessionUser } from '@/shared/auth/session'
import { fetchDetailPersediaan } from '../api/api'
import { useMbg4ScopedResource } from '../api/useMbg4Resource'

import StatusStokBadge from '../components/StatusStokBadge.vue'
import MutasiStokTable from '../components/MutasiStokTable.vue'
import { stockWriteRoles } from '../module'
import { dapatKeluarkanStok, formatJumlahStok as number } from '../stok'

const props = defineProps<{ dapurId: string; bahanId: string }>()
const route = useRoute()
const { data, pending, error, retry } = useMbg4ScopedResource((signal) =>
  fetchDetailPersediaan(props.dapurId, props.bahanId, signal),
)
const detail = computed(() =>
  data.value?.persediaan.dapurId === props.dapurId &&
  data.value.persediaan.bahanBakuId === props.bahanId
    ? data.value
    : undefined,
)
const batchId = computed(() => (typeof route.query.batchId === 'string' ? route.query.batchId : ''))
const selectedBatch = computed(() => detail.value?.batch.find(({ id }) => id === batchId.value))
const canWrite = computed(() => stockWriteRoles.includes(sessionUser.value?.role ?? ''))
const columns = [
  'ID Batch',
  'Kode Batch',
  'Tanggal Masuk',
  'Tanggal Kedaluwarsa',
  'Stok Awal',
  'Stok Tersedia',
  'Status Masa Simpan',
]

watch(
  selectedBatch,
  (batch) => {
    if (batch)
      document.getElementById(`persediaan-batch-${batch.id}`)?.scrollIntoView({ block: 'nearest' })
  },
  { flush: 'post' },
)
</script>

<template>
  <section class="space-y-5">
    <KepalaHalaman judul="Detail Persediaan" :sub="detail?.persediaan.namaDapur">
      <Button v-if="detail && canWrite" as-child>
        <RouterLink :to="{ name: 'mbg4-mutasi-penyesuaian', query: { dapurId, bahanId } }"
          >Penyesuaian Stok</RouterLink
        >
      </Button>
    </KepalaHalaman>
    <KeadaanLayar v-if="pending && !detail" jenis="memuat" />
    <KeadaanLayar v-else-if="error" jenis="galat" :judul="error.title" :pesan="error.message">
      <Button variant="outline" @click="retry">Coba lagi</Button>
    </KeadaanLayar>
    <template v-else-if="detail">
      <Card>
        <CardHeader
          ><CardTitle>{{ detail.persediaan.namaBahan }}</CardTitle></CardHeader
        >
        <CardContent>
          <dl class="grid gap-4 sm:grid-cols-3">
            <div>
              <dt class="text-sm text-muted-foreground">Total Stok Layak</dt>
              <dd>
                {{ number.format(detail.persediaan.totalStokTersedia) }}
                {{ detail.persediaan.satuan.toLowerCase() }}
              </dd>
            </div>
            <div>
              <dt class="text-sm text-muted-foreground">Stok Minimum</dt>
              <dd>
                {{ number.format(detail.persediaan.stokMinimum) }}
                {{ detail.persediaan.satuan.toLowerCase() }}
              </dd>
            </div>
            <div>
              <dt class="mb-1 text-sm text-muted-foreground">Kondisi Stok</dt>
              <dd>
                <StatusStokBadge :status="detail.persediaan.kondisiStok" />
              </dd>
            </div>
          </dl>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Batch Persediaan</CardTitle>
          <p v-if="selectedBatch" class="text-sm text-muted-foreground">
            Batch dari penerimaan: {{ selectedBatch.id }}
          </p>
          <p v-else-if="batchId" role="status" class="text-sm text-muted-foreground">
            Batch {{ batchId }} tidak ditemukan di persediaan ini.
          </p>
        </CardHeader>
        <CardContent class="px-0">
          <Table>
            <TableCaption class="sr-only">Batch persediaan</TableCaption>
            <TableHeader>
              <TableRow>
                <TableHead v-for="column in columns" :key="column" scope="col">{{
                  column
                }}</TableHead>
                <TableHead v-if="canWrite" scope="col">Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow v-if="!detail.batch.length">
                <TableCell
                  :colspan="columns.length + Number(canWrite)"
                  class="py-6 text-center text-muted-foreground"
                  >Tidak ada batch persediaan.</TableCell
                >
              </TableRow>
              <TableRow
                v-for="batch in detail.batch"
                :id="`persediaan-batch-${batch.id}`"
                :key="batch.id"
                :class="{ 'bg-accent': batch.id === selectedBatch?.id }"
              >
                <TableCell class="font-mono font-medium">{{ batch.id }}</TableCell>
                <TableCell class="font-mono">{{ batch.kodeBatch }}</TableCell>
                <TableCell>{{ formatDateTime(batch.tanggalMasuk) }}</TableCell>
                <TableCell>{{ formatDate(batch.tanggalKadaluarsa) }}</TableCell>
                <TableCell>{{ number.format(batch.stokAwal) }}</TableCell>
                <TableCell>{{ number.format(batch.stokTersedia) }}</TableCell>
                <TableCell><StatusStokBadge :status="batch.statusMasaSimpan" /></TableCell>
                <TableCell v-if="canWrite">
                  <Button v-if="dapatKeluarkanStok(batch)" as-child size="sm" variant="outline">
                    <RouterLink
                      :to="{ name: 'mbg4-batch-keluarkan', params: { id: batch.id } }"
                      :aria-label="`Keluarkan Stok Kedaluwarsa ${batch.kodeBatch}`"
                      >Keluarkan Stok Kedaluwarsa</RouterLink
                    >
                  </Button>
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </CardContent>
      </Card>
      <Card>
        <CardHeader><CardTitle>Histori Mutasi Stok</CardTitle></CardHeader>
        <CardContent>
          <MutasiStokTable
            v-if="detail.historiMutasi.length"
            :rows="detail.historiMutasi"
            ringkas
          />
          <p v-else class="text-sm text-muted-foreground">Belum ada mutasi stok.</p>
        </CardContent>
      </Card>
    </template>
    <Button as-child variant="outline">
      <RouterLink :to="{ name: 'mbg4-persediaan' }">Kembali ke Daftar Persediaan</RouterLink>
    </Button>
  </section>
</template>
