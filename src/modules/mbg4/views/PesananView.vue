<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { watchDebounced } from '@vueuse/core'
import { useRoute, useRouter } from 'vue-router'
import { CircleDot, Eye, Plus, Search } from '@lucide/vue'
import { z } from 'zod'
import Mbg4PageHeader from '../components/Mbg4PageHeader.vue'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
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
import { formatDate } from '@/lib/format'
import { sessionUser } from '@/shared/auth/session'
import { fetchDapur, fetchPemasok, fetchPesananPage } from '../api/api'
import { useMbg4Page } from '../api/useMbg4Page'
import Mbg4Pagination from '../components/Mbg4Pagination.vue'
import { statusPesananSchema } from '../api/schema'
import { useMbg4Resource } from '../api/useMbg4Resource'
import MasterDataListState from '../components/MasterDataListState.vue'
import StatusPesananBadge from '../components/StatusPesananBadge.vue'
import FilterDateRange from '../components/FilterDateRange.vue'
import FilterField from '../components/FilterField.vue'
import Mbg4Toolbar from '../components/Mbg4Toolbar.vue'
import { filterDapurRoles, mbg4Features, pesananWriteRoles } from '../module'
import { labelStatusPesanan, rupiahPesanan } from '../pesanan'

const route = useRoute()
const router = useRouter()
const role = computed(() => sessionUser.value?.role ?? '')
const canFilterDapur = computed(() => filterDapurRoles.includes(role.value))
const canCreate = computed(() => pesananWriteRoles.includes(role.value))

function readText(value: unknown) {
  return typeof value === 'string' ? value.trim() : ''
}

const date = z.iso.date()
const filter = computed(() => ({
  search: readText(route.query.search),
  status: statusPesananSchema.safeParse(route.query.status).data,
  pemasokId: readText(route.query.pemasokId),
  dapurId: canFilterDapur.value ? readText(route.query.dapurId) : '',
  tanggalMulai: date.safeParse(route.query.tanggalMulai).data,
  tanggalSelesai: date.safeParse(route.query.tanggalSelesai).data,
}))
const search = ref<string | number | null>(filter.value.search)
const filterKey = computed(() => JSON.stringify(filter.value))
const activeCount = computed(
  () =>
    Object.entries(filter.value).filter(([key, value]) => key !== 'search' && Boolean(value))
      .length + (search.value ? 1 : 0),
)
const rangeError = computed(() => {
  const { tanggalMulai, tanggalSelesai } = filter.value
  return Boolean(tanggalMulai && tanggalSelesai && tanggalMulai > tanggalSelesai)
})

function updateFilter(key: keyof typeof filter.value, value: unknown) {
  const selection = readText(value) || undefined
  if ((readText(route.query[key]) || undefined) === selection) return
  void router.replace({ query: { ...route.query, [key]: selection }, hash: route.hash })
}

watch(
  () => filter.value.search,
  (value) => {
    search.value = value
  },
)
watchDebounced(search, (value) => updateFilter('search', value), { debounce: 300 })

function resetFilter() {
  search.value = ''
  const query = { ...route.query }
  for (const key of Object.keys(filter.value)) delete query[key]
  void router.replace({ query, hash: route.hash })
}

const options = useMbg4Resource(async (signal) => {
  const [pemasok, dapur] = await Promise.all([
    fetchPemasok({}, signal),
    canFilterDapur.value ? fetchDapur(signal) : [],
  ])
  return { pemasok, dapur }
})

const { rows, result, rowOffset, pending, error, retry, setPage } = useMbg4Page(
  (page, signal) =>
    rangeError.value ? Promise.resolve(undefined) : fetchPesananPage(filter.value, page, signal),
  { filterKey: () => filterKey.value },
)
const columns = [
  'No.',
  'ID Pesanan',
  'Dapur',
  'Pemasok',
  'Tanggal Pesanan',
  'Estimasi Tiba',
  'Total Pesanan',
  'Status',
  'Aksi',
]
</script>

<template>
  <section class="space-y-5">
    <Mbg4PageHeader judul="Daftar Pesanan Pembelian">
      <Button v-if="canCreate" as-child>
        <RouterLink :to="{ name: 'mbg4-pesanan-tambah' }">
          <Plus aria-hidden="true" /> Tambah Pesanan Baru
        </RouterLink>
      </Button>
    </Mbg4PageHeader>
    <Mbg4Toolbar :aktif="activeCount" label="Filter pesanan" @reset="resetFilter">
      <template #cari>
        <form role="search" @submit.prevent="updateFilter('search', search)">
          <FilterField :icon="Search" label="Cari pesanan" for="pesanan-search">
            <Input
              id="pesanan-search"
              v-model="search"
              type="search"
              placeholder="Cari ID pesanan atau pemasok"
            />
          </FilterField>
        </form>
      </template>
      <FilterField :icon="CircleDot" label="Status" for="pesanan-status">
        <NativeSelect
          id="pesanan-status"
          :model-value="filter.status ?? ''"
          @update:model-value="updateFilter('status', $event)"
        >
          <option value="">Semua status</option>
          <option v-for="status in statusPesananSchema.options" :key="status" :value="status">
            {{ labelStatusPesanan[status] }}
          </option>
        </NativeSelect>
      </FilterField>
      <FilterField :icon="mbg4Features.pemasok.icon" label="Pemasok" for="pesanan-pemasok">
        <NativeSelect
          id="pesanan-pemasok"
          :model-value="filter.pemasokId"
          @update:model-value="updateFilter('pemasokId', $event)"
        >
          <option value="">Semua pemasok</option>
          <option
            v-if="
              filter.pemasokId &&
              !options.data.value?.pemasok.some(({ id }) => id === filter.pemasokId)
            "
            :value="filter.pemasokId"
          >
            {{ filter.pemasokId }}
          </option>
          <option v-for="item in options.data.value?.pemasok" :key="item.id" :value="item.id">
            {{ item.nama }}
          </option>
        </NativeSelect>
      </FilterField>
      <FilterField
        v-if="canFilterDapur"
        :icon="mbg4Features.dapur.icon"
        label="Dapur"
        for="pesanan-dapur"
      >
        <NativeSelect
          id="pesanan-dapur"
          :model-value="filter.dapurId"
          @update:model-value="updateFilter('dapurId', $event)"
        >
          <option value="">Semua dapur</option>
          <option
            v-if="
              filter.dapurId && !options.data.value?.dapur.some(({ id }) => id === filter.dapurId)
            "
            :value="filter.dapurId"
          >
            {{ filter.dapurId }}
          </option>
          <option v-for="item in options.data.value?.dapur" :key="item.id" :value="item.id">
            {{ item.nama }}
          </option>
        </NativeSelect>
      </FilterField>
      <FilterDateRange
        class="sm:max-w-none! sm:flex-[1_1_20rem]!"
        id-mulai="pesanan-mulai"
        id-selesai="pesanan-selesai"
        label-mulai="Tanggal mulai"
        label-selesai="Tanggal selesai"
        :mulai="filter.tanggalMulai ?? ''"
        :selesai="filter.tanggalSelesai ?? ''"
        :invalid="rangeError"
        :describedby="rangeError ? 'pesanan-rentang-error' : undefined"
        @update:mulai="updateFilter('tanggalMulai', $event)"
        @update:selesai="updateFilter('tanggalSelesai', $event)"
      />
      <template #pesan>
        <Alert v-if="options.error.value" variant="destructive">
          <AlertDescription>
            Pilihan filter belum dapat dimuat. {{ options.error.value.message }}
            <Button type="button" variant="outline" size="sm" @click="options.retry"
              >Coba lagi</Button
            >
          </AlertDescription>
        </Alert>
      </template>
    </Mbg4Toolbar>
    <Alert v-if="rangeError" id="pesanan-rentang-error" variant="destructive">
      <AlertDescription>Tanggal selesai tidak boleh sebelum tanggal mulai.</AlertDescription>
    </Alert>
    <MasterDataListState
      v-else
      :pending="pending"
      :error="error"
      :has-rows="rows.length > 0"
      empty-message="Tidak ada pesanan pembelian"
      @retry="retry"
    >
      <Table>
        <TableCaption class="sr-only">Daftar pesanan pembelian</TableCaption>
        <TableHeader>
          <TableRow
            ><TableHead
              v-for="column in columns"
              :key="column"
              scope="col"
              :class="{ 'text-right': ['Total Pesanan'].includes(column) }"
              >{{ column }}</TableHead
            ></TableRow
          >
        </TableHeader>
        <TableBody>
          <TableRow v-for="(row, index) in rows" :key="row.id">
            <TableCell>{{ rowOffset + index + 1 }}</TableCell>
            <TableCell class="font-mono text-xs font-medium">
              <RouterLink
                :to="{ name: 'mbg4-pesanan-detail', params: { id: row.id } }"
                class="text-primary underline-offset-4 hover:underline lg:hidden"
                >{{ row.id }}</RouterLink
              >
              <span class="hidden lg:inline">{{ row.id }}</span>
            </TableCell>
            <TableCell>{{ row.dapur.nama }}</TableCell>
            <TableCell>{{ row.pemasok.nama }}</TableCell>
            <TableCell>{{ formatDate(row.tanggalPesan) }}</TableCell>
            <TableCell>{{ formatDate(row.estimasiTiba) }}</TableCell>
            <TableCell class="text-right tabular-nums">{{
              rupiahPesanan.format(row.totalPesanan)
            }}</TableCell>
            <TableCell><StatusPesananBadge :status="row.status" /></TableCell>
            <TableCell>
              <Button as-child size="sm" variant="outline">
                <RouterLink
                  :to="{ name: 'mbg4-pesanan-detail', params: { id: row.id } }"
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
