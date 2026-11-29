<script setup lang="ts">
import { computed, reactive } from 'vue'
import { Eye, PackageCheck } from '@lucide/vue'
import Mbg4PageHeader from '../components/Mbg4PageHeader.vue'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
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
import { fetchDapur, fetchPemasok, fetchPenerimaanPage } from '../api/api'
import { useMbg4Page } from '../api/useMbg4Page'
import Mbg4Pagination from '../components/Mbg4Pagination.vue'
import { useMbg4Resource } from '../api/useMbg4Resource'
import MasterDataListState from '../components/MasterDataListState.vue'
import FilterDateRange from '../components/FilterDateRange.vue'
import FilterField from '../components/FilterField.vue'
import Mbg4Toolbar from '../components/Mbg4Toolbar.vue'
import { filterDapurRoles, mbg4Features, penerimaanWriteRoles } from '../module'

const role = computed(() => sessionUser.value?.role ?? '')
const canFilterDapur = computed(() => filterDapurRoles.includes(role.value))
const canRecord = computed(() => penerimaanWriteRoles.includes(role.value))
const filter = reactive({ pemasokId: '', dapurId: '', tanggalMulai: '', tanggalSelesai: '' })
const rentangTidakValid = computed(() =>
  Boolean(
    filter.tanggalMulai && filter.tanggalSelesai && filter.tanggalMulai > filter.tanggalSelesai,
  ),
)
const activeCount = computed(() => Object.values(filter).filter(Boolean).length)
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
const requestFilter = computed(() => ({
  ...filter,
  dapurId: canFilterDapur.value ? filter.dapurId : undefined,
}))
const {
  rows: data,
  result,
  rowOffset,
  pending,
  error,
  retry,
  setPage,
} = useMbg4Page(
  (page, signal) =>
    rentangTidakValid.value
      ? Promise.resolve(undefined)
      : fetchPenerimaanPage(requestFilter.value, page, signal),
  { filterKey: () => JSON.stringify(requestFilter.value) },
)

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
    <Mbg4Toolbar :aktif="activeCount" label="Filter penerimaan" @reset="resetFilter">
      <FilterField
        :icon="mbg4Features.pemasok.icon"
        label="Pemasok"
        for="filter-penerimaan-pemasok"
      >
        <NativeSelect id="filter-penerimaan-pemasok" v-model="filter.pemasokId">
          <option value="">Semua pemasok</option>
          <option v-for="item in opsi.data.value?.pemasok" :key="item.id" :value="item.id">
            {{ item.nama }}
          </option>
        </NativeSelect>
      </FilterField>
      <FilterField
        v-if="canFilterDapur"
        :icon="mbg4Features.dapur.icon"
        label="Dapur"
        for="filter-penerimaan-dapur"
      >
        <NativeSelect id="filter-penerimaan-dapur" v-model="filter.dapurId">
          <option value="">Semua dapur</option>
          <option v-for="item in opsi.data.value?.dapur" :key="item.id" :value="item.id">
            {{ item.nama }}
          </option>
        </NativeSelect>
      </FilterField>
      <FilterDateRange
        v-model:mulai="filter.tanggalMulai"
        v-model:selesai="filter.tanggalSelesai"
        class="sm:max-w-none! sm:flex-[1_1_20rem]!"
        id-mulai="filter-penerimaan-mulai"
        id-selesai="filter-penerimaan-selesai"
        label-mulai="Tanggal mulai"
        label-selesai="Tanggal selesai"
        :invalid="rentangTidakValid"
      />
      <template #pesan>
        <Alert v-if="opsi.error.value" variant="destructive" role="alert">
          <AlertDescription>
            Pilihan filter belum dapat dimuat. {{ opsi.error.value.message }}
            <Button type="button" variant="outline" size="sm" @click="opsi.retry">Coba lagi</Button>
          </AlertDescription>
        </Alert>
      </template>
    </Mbg4Toolbar>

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
            ><TableHead
              v-for="column in columns"
              :key="column"
              scope="col"
              :class="{ 'text-right': ['Jenis Bahan Diterima'].includes(column) }"
              >{{ column }}</TableHead
            ></TableRow
          >
        </TableHeader>
        <TableBody>
          <TableRow v-for="(row, index) in data" :key="row.id">
            <TableCell>{{ rowOffset + index + 1 }}</TableCell>
            <TableCell class="font-mono text-xs font-medium">
              <RouterLink
                :to="{ name: 'mbg4-penerimaan-detail', params: { id: row.id } }"
                class="text-primary underline-offset-4 hover:underline lg:hidden"
                >{{ row.id }}</RouterLink
              >
              <span class="hidden lg:inline">{{ row.id }}</span>
            </TableCell>
            <TableCell class="font-mono text-xs font-medium">{{ row.pesananId }}</TableCell>
            <TableCell>{{ row.namaPemasok }}</TableCell>
            <TableCell>{{ row.namaDapur }}</TableCell>
            <TableCell>{{ formatDateTime(row.tanggalTerima) }}</TableCell>
            <TableCell>{{ row.nomorDokumen || '—' }}</TableCell>
            <TableCell class="text-right tabular-nums">{{ row.jumlahJenisDiterima }}</TableCell>
            <TableCell>
              <Button as-child size="sm" variant="outline">
                <RouterLink
                  :to="{ name: 'mbg4-penerimaan-detail', params: { id: row.id } }"
                  :aria-label="`Detail ${row.id}`"
                  ><Eye aria-hidden="true" />Detail</RouterLink
                >
              </Button>
            </TableCell>
          </TableRow>
        </TableBody>
      </Table>
    </MasterDataListState>
    <Mbg4Pagination :result="result" :pending="pending" @change="setPage" />
  </section>
</template>
