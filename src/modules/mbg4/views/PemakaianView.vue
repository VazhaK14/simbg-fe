<script setup lang="ts">
import { CircleDot, Eye } from '@lucide/vue'
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { z } from 'zod'
import Mbg4PageHeader from '../components/Mbg4PageHeader.vue'
import KeadaanLayar from '@/components/elements/KeadaanLayar.vue'
import { Badge } from '@/components/ui/badge'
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
import { formatDate } from '@/lib/format'
import { sessionUser } from '@/shared/auth/session'
import { fetchPemakaianPage } from '../api/api'
import { useMbg4Page } from '../api/useMbg4Page'
import Mbg4Pagination from '../components/Mbg4Pagination.vue'
import { statusPemakaianSchema } from '../api/schema'
import FilterField from '../components/FilterField.vue'
import Mbg4Toolbar from '../components/Mbg4Toolbar.vue'
import FilterDateRange from '../components/FilterDateRange.vue'
import { pemakaianWriteRoles } from '../module'

const route = useRoute()
const router = useRouter()
const canWrite = computed(() => pemakaianWriteRoles.includes(sessionUser.value?.role ?? ''))
const dateSchema = z.iso.date()
const status = computed(() => statusPemakaianSchema.safeParse(route.query.status).data)
const tanggalMulai = computed(() => dateSchema.safeParse(route.query.tanggalMulai).data)
const tanggalSelesai = computed(() => dateSchema.safeParse(route.query.tanggalSelesai).data)
const invalidRange = computed(
  () => tanggalMulai.value && tanggalSelesai.value && tanggalMulai.value > tanggalSelesai.value,
)

function setFilter(key: 'status' | 'tanggalMulai' | 'tanggalSelesai', value: unknown) {
  void router.replace({
    query: { ...route.query, [key]: typeof value === 'string' && value ? value : undefined },
  })
}

const activeCount = computed(
  () => [status.value, tanggalMulai.value, tanggalSelesai.value].filter(Boolean).length,
)

function resetFilter() {
  void router.replace({
    query: {
      ...route.query,
      status: undefined,
      tanggalMulai: undefined,
      tanggalSelesai: undefined,
    },
  })
}

const filter = computed(() => ({
  status: status.value,
  tanggalMulai: tanggalMulai.value,
  tanggalSelesai: tanggalSelesai.value,
}))
const {
  rows: data,
  result,
  pending,
  error,
  retry,
  setPage,
} = useMbg4Page(
  (page, signal) =>
    invalidRange.value
      ? Promise.resolve(undefined)
      : fetchPemakaianPage(filter.value, page, signal),
  { filterKey: () => JSON.stringify(filter.value), scoped: true },
)
const number = new Intl.NumberFormat('id-ID')
const columns = [
  'ID',
  'Dapur',
  'Menu',
  'Tanggal produksi',
  'Jumlah porsi',
  'Status',
  'Pembuat',
  'Aksi',
]
const badgeVariants = {
  DRAFT: 'secondary',
  DIKONFIRMASI: 'default',
  DIBATALKAN: 'destructive',
} as const
</script>

<template>
  <section class="space-y-5">
    <Mbg4PageHeader judul="Daftar Pemakaian Bahan">
      <Button v-if="canWrite" as-child>
        <RouterLink :to="{ name: 'mbg4-pemakaian-catat' }">Catat Pemakaian</RouterLink>
      </Button>
    </Mbg4PageHeader>
    <Mbg4Toolbar :aktif="activeCount" label="Filter pemakaian" @reset="resetFilter">
      <FilterField :icon="CircleDot" label="Status pemakaian" for="status-pemakaian">
        <NativeSelect
          id="status-pemakaian"
          :model-value="status ?? ''"
          @update:model-value="setFilter('status', $event)"
        >
          <option value="">Semua status</option>
          <option v-for="item in statusPemakaianSchema.options" :key="item" :value="item">
            {{ item }}
          </option>
        </NativeSelect>
      </FilterField>
      <FilterDateRange
        class="sm:max-w-none! sm:flex-[1_1_20rem]!"
        id-mulai="pemakaian-mulai"
        id-selesai="pemakaian-selesai"
        label-mulai="Tanggal produksi mulai"
        label-selesai="Tanggal produksi selesai"
        :mulai="tanggalMulai ?? ''"
        :selesai="tanggalSelesai ?? ''"
        :invalid="Boolean(invalidRange)"
        @update:mulai="setFilter('tanggalMulai', $event)"
        @update:selesai="setFilter('tanggalSelesai', $event)"
      />
    </Mbg4Toolbar>
    <p v-if="invalidRange" role="alert" class="text-sm text-destructive">
      Tanggal produksi mulai harus sebelum atau sama dengan tanggal selesai.
    </p>
    <KeadaanLayar v-else-if="pending" jenis="memuat" />
    <KeadaanLayar v-else-if="error" jenis="galat" :judul="error.title" :pesan="error.message">
      <Button variant="outline" @click="retry">Coba lagi</Button>
    </KeadaanLayar>
    <KeadaanLayar
      v-else-if="!data?.length"
      jenis="kosong"
      judul="Tidak ada pemakaian untuk ditampilkan"
    />
    <div v-else class="min-w-0">
      <Table>
        <TableCaption class="sr-only">Daftar pemakaian bahan</TableCaption>
        <TableHeader>
          <TableRow
            ><TableHead
              v-for="column in columns"
              :key="column"
              scope="col"
              :class="{ 'text-right': ['Jumlah porsi', 'Aksi'].includes(column) }"
              >{{ column }}</TableHead
            ></TableRow
          >
        </TableHeader>
        <TableBody>
          <TableRow v-for="item in data" :key="item.id">
            <TableCell>{{ item.id }}</TableCell>
            <TableCell>{{ item.namaDapur }}</TableCell>
            <TableCell>{{ item.namaMenu }}</TableCell>
            <TableCell>{{ formatDate(item.tanggalProduksi) }}</TableCell>
            <TableCell class="text-right tabular-nums">{{
              number.format(item.jumlahPorsi)
            }}</TableCell>
            <TableCell
              ><Badge :variant="badgeVariants[item.status]">{{ item.status }}</Badge></TableCell
            >
            <TableCell>{{ item.namaPembuat }}</TableCell>
            <TableCell class="text-right">
              <Button as-child variant="outline" size="sm">
                <RouterLink :to="{ name: 'mbg4-pemakaian-detail', params: { id: item.id } }">
                  <Eye aria-hidden="true" />Detail<span class="sr-only"> {{ item.id }}</span>
                </RouterLink>
              </Button>
            </TableCell>
          </TableRow>
        </TableBody>
      </Table>
    </div>
    <Mbg4Pagination :result="result" :pending="pending" @change="setPage" />
  </section>
</template>
