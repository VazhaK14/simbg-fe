<script setup lang="ts">
import { computed, reactive } from 'vue'
import { PackageCheck } from '@lucide/vue'
import Mbg4PageHeader from '../components/Mbg4PageHeader.vue'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { NativeSelect } from '@/components/ui/native-select'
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
import { sessionUser } from '@/shared/auth/session'
import { fetchDapur, fetchPemasok, fetchPenerimaan } from '../api/api'
import { useMbg4Resource } from '../api/useMbg4Resource'
import MasterDataListState from '../components/MasterDataListState.vue'
import { filterDapurRoles, penerimaanWriteRoles } from '../module'

const role = computed(() => sessionUser.value?.role ?? '')
const canFilterDapur = computed(() => filterDapurRoles.includes(role.value))
const canRecord = computed(() => penerimaanWriteRoles.includes(role.value))
const filter = reactive({ pemasokId: '', dapurId: '', tanggalMulai: '', tanggalSelesai: '' })
const rentangTidakValid = computed(() =>
  Boolean(
    filter.tanggalMulai && filter.tanggalSelesai && filter.tanggalMulai > filter.tanggalSelesai,
  ),
)
const columns = [
  'No.',
  'ID Penerimaan',
  'ID Pesanan',
  'Pemasok',
  'Dapur',
  'Tanggal Penerimaan',
  'Nomor Dokumen',
  'Jenis Bahan Diterima',
  'Aksi',
]

const opsi = useMbg4Resource(async (signal) => {
  const [pemasok, dapur] = await Promise.all([
    fetchPemasok({}, signal),
    canFilterDapur.value ? fetchDapur(signal) : [],
  ])
  return { pemasok, dapur }
})
const { data, pending, error, retry } = useMbg4Resource(async (signal) => {
  if (rentangTidakValid.value) return []
  const { tanggalMulai, tanggalSelesai, pemasokId, dapurId } = filter
  return fetchPenerimaan(
    {
      tanggalMulai,
      tanggalSelesai,
      pemasokId,
      dapurId: canFilterDapur.value ? dapurId : undefined,
    },
    signal,
  )
})

function resetFilter() {
  Object.assign(filter, { pemasokId: '', dapurId: '', tanggalMulai: '', tanggalSelesai: '' })
}
</script>

<template>
  <section class="space-y-5">
    <Mbg4PageHeader judul="Daftar Penerimaan Barang">
      <Button v-if="canRecord" as-child>
        <RouterLink :to="{ name: 'mbg4-penerimaan-catat' }">
          <PackageCheck aria-hidden="true" /> Terima Barang
        </RouterLink>
      </Button>
    </Mbg4PageHeader>
    <div
      class="space-y-3 rounded-lg bg-muted/70 p-4 [&_input]:bg-background [&_select]:bg-background [&_textarea]:bg-background"
    >
      <div class="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <div class="grid gap-2">
          <Label for="filter-penerimaan-pemasok">Pemasok</Label>
          <NativeSelect id="filter-penerimaan-pemasok" v-model="filter.pemasokId">
            <option value="">Semua pemasok</option>
            <option v-for="item in opsi.data.value?.pemasok" :key="item.id" :value="item.id">
              {{ item.nama }}
            </option>
          </NativeSelect>
        </div>
        <div v-if="canFilterDapur" class="grid gap-2">
          <Label for="filter-penerimaan-dapur">Dapur</Label>
          <NativeSelect id="filter-penerimaan-dapur" v-model="filter.dapurId">
            <option value="">Semua dapur</option>
            <option v-for="item in opsi.data.value?.dapur" :key="item.id" :value="item.id">
              {{ item.nama }}
            </option>
          </NativeSelect>
        </div>
        <div class="grid gap-2">
          <Label for="filter-penerimaan-mulai">Tanggal mulai</Label>
          <Input id="filter-penerimaan-mulai" v-model="filter.tanggalMulai" type="date" />
        </div>
        <div class="grid gap-2">
          <Label for="filter-penerimaan-selesai">Tanggal selesai</Label>
          <Input
            id="filter-penerimaan-selesai"
            v-model="filter.tanggalSelesai"
            type="date"
            :aria-invalid="rentangTidakValid"
          />
        </div>
      </div>
      <Button
        v-if="Object.values(filter).some(Boolean)"
        type="button"
        variant="ghost"
        size="sm"
        @click="resetFilter"
        >Reset filter</Button
      >
      <Alert v-if="opsi.error.value" variant="destructive" role="alert">
        <AlertDescription>
          Pilihan filter belum dapat dimuat. {{ opsi.error.value.message }}
          <Button type="button" variant="outline" size="sm" @click="opsi.retry">Coba lagi</Button>
        </AlertDescription>
      </Alert>
    </div>

    <Alert v-if="rentangTidakValid" variant="destructive" role="alert">
      <AlertDescription>Tanggal selesai tidak boleh sebelum tanggal mulai.</AlertDescription>
    </Alert>
    <MasterDataListState
      v-else
      :pending="pending"
      :error="error"
      :has-rows="Boolean(data?.length)"
      empty-message="Tidak ada penerimaan barang"
      @retry="retry"
    >
      <Table>
        <TableCaption class="sr-only">Daftar penerimaan barang</TableCaption>
        <TableHeader>
          <TableRow
            ><TableHead v-for="column in columns" :key="column" scope="col">{{
              column
            }}</TableHead></TableRow
          >
        </TableHeader>
        <TableBody>
          <TableRow v-for="(row, index) in data" :key="row.id">
            <TableCell>{{ index + 1 }}</TableCell>
            <TableCell class="font-mono">
              <RouterLink
                :to="{ name: 'mbg4-penerimaan-detail', params: { id: row.id } }"
                class="text-primary underline-offset-4 hover:underline lg:hidden"
                >{{ row.id }}</RouterLink
              >
              <span class="hidden lg:inline">{{ row.id }}</span>
            </TableCell>
            <TableCell class="font-mono">{{ row.pesananId }}</TableCell>
            <TableCell>{{ row.namaPemasok }}</TableCell>
            <TableCell>{{ row.namaDapur }}</TableCell>
            <TableCell>{{ formatDateTime(row.tanggalTerima) }}</TableCell>
            <TableCell>{{ row.nomorDokumen || '—' }}</TableCell>
            <TableCell class="tabular-nums">{{ row.jumlahJenisDiterima }}</TableCell>
            <TableCell>
              <Button as-child size="sm" variant="outline">
                <RouterLink
                  :to="{ name: 'mbg4-penerimaan-detail', params: { id: row.id } }"
                  :aria-label="`Detail ${row.id}`"
                  >Detail</RouterLink
                >
              </Button>
            </TableCell>
          </TableRow>
        </TableBody>
      </Table>
    </MasterDataListState>
  </section>
</template>
