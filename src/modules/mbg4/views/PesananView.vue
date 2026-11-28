<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { watchDebounced } from '@vueuse/core'
import { useRoute, useRouter } from 'vue-router'
import { Plus } from '@lucide/vue'
import { z } from 'zod'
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
import { formatDate } from '@/lib/format'
import { sessionUser } from '@/shared/auth/session'
import { fetchDapur, fetchPemasok, fetchPesanan } from '../api/api'
import { statusPesananSchema } from '../api/schema'
import { useMbg4Resource } from '../api/useMbg4Resource'
import MasterDataListState from '../components/MasterDataListState.vue'
import StatusPesananBadge from '../components/StatusPesananBadge.vue'
import { filterDapurRoles, pesananWriteRoles } from '../module'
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

const { data, pending, error, retry } = useMbg4Resource(async (signal) => {
  if (rangeError.value) return
  const key = filterKey.value
  return { key, rows: await fetchPesanan(filter.value, signal) }
})

const rows = computed(() => (data.value?.key === filterKey.value ? data.value.rows : []))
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
    <div
      class="space-y-4 rounded-lg bg-muted/70 p-4 [&_input]:bg-background [&_select]:bg-background [&_textarea]:bg-background"
    >
      <form class="grid gap-2" role="search" @submit.prevent="updateFilter('search', search)">
        <Label for="pesanan-search">Cari pesanan</Label>
        <Input
          id="pesanan-search"
          v-model="search"
          type="search"
          placeholder="ID pesanan atau nama pemasok"
        />
      </form>
      <div class="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        <div class="grid gap-2">
          <Label for="pesanan-status">Status</Label>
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
        </div>
        <div class="grid gap-2">
          <Label for="pesanan-pemasok">Pemasok</Label>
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
        </div>
        <div v-if="canFilterDapur" class="grid gap-2">
          <Label for="pesanan-dapur">Dapur</Label>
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
        </div>
        <div class="grid gap-2">
          <Label for="pesanan-mulai">Tanggal mulai</Label>
          <Input
            id="pesanan-mulai"
            type="date"
            :model-value="filter.tanggalMulai ?? ''"
            @update:model-value="updateFilter('tanggalMulai', $event)"
          />
        </div>
        <div class="grid gap-2">
          <Label for="pesanan-selesai">Tanggal selesai</Label>
          <Input
            id="pesanan-selesai"
            type="date"
            :model-value="filter.tanggalSelesai ?? ''"
            :aria-invalid="rangeError"
            :aria-describedby="rangeError ? 'pesanan-rentang-error' : undefined"
            @update:model-value="updateFilter('tanggalSelesai', $event)"
          />
        </div>
      </div>
      <Button
        v-if="search || Object.values(filter).some(Boolean)"
        type="button"
        variant="ghost"
        size="sm"
        @click="resetFilter"
        >Reset filter</Button
      >
      <Alert v-if="options.error.value" variant="destructive">
        <AlertDescription>
          Pilihan filter belum dapat dimuat. {{ options.error.value.message }}
          <Button type="button" variant="outline" size="sm" @click="options.retry"
            >Coba lagi</Button
          >
        </AlertDescription>
      </Alert>
    </div>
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
            ><TableHead v-for="column in columns" :key="column" scope="col">{{
              column
            }}</TableHead></TableRow
          >
        </TableHeader>
        <TableBody>
          <TableRow v-for="(row, index) in rows" :key="row.id">
            <TableCell>{{ index + 1 }}</TableCell>
            <TableCell class="font-mono">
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
            <TableCell class="tabular-nums">{{ rupiahPesanan.format(row.totalPesanan) }}</TableCell>
            <TableCell><StatusPesananBadge :status="row.status" /></TableCell>
            <TableCell>
              <Button as-child size="sm" variant="outline">
                <RouterLink
                  :to="{ name: 'mbg4-pesanan-detail', params: { id: row.id } }"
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
