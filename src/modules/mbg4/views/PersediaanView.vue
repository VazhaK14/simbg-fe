<script setup lang="ts">
import { Eye, Gauge, Tag } from '@lucide/vue'
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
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
import { sessionUser } from '@/shared/auth/session'
import { fetchPersediaan } from '../api/api'
import { kondisiStokSchema } from '../api/schema'
import { useMbg4ScopedResource } from '../api/useMbg4Resource'
import MasterDataListState from '../components/MasterDataListState.vue'
import StatusStokBadge from '../components/StatusStokBadge.vue'
import FilterField from '../components/FilterField.vue'
import Mbg4Toolbar from '../components/Mbg4Toolbar.vue'
import { filterDapurRoles, mbg4Features, stockWriteRoles } from '../module'
import { bacaFilterStok, formatJumlahStok } from '../stok'

const route = useRoute()
const router = useRouter()
const role = computed(() => sessionUser.value?.role ?? '')
const canFilterDapur = computed(() => filterDapurRoles.includes(role.value))
const filter = computed(() => ({
  dapurId: canFilterDapur.value ? bacaFilterStok(route.query.dapurId) : '',
  kategori: bacaFilterStok(route.query.kategori),
  kondisi: kondisiStokSchema.safeParse(route.query.kondisi).data,
}))
const filterKey = computed(() => JSON.stringify(filter.value))
const filtered = computed(() => Object.values(filter.value).some(Boolean))

function setFilter(key: keyof typeof filter.value, value: unknown) {
  void router.replace({ query: { ...route.query, [key]: bacaFilterStok(value) || undefined } })
}

function resetFilter() {
  void router.replace({
    query: { ...route.query, dapurId: undefined, kategori: undefined, kondisi: undefined },
  })
}

const all = useMbg4ScopedResource((signal) => fetchPersediaan({}, signal))
const selection = useMbg4ScopedResource(async (signal) => {
  if (!filtered.value) return
  const key = filterKey.value
  return { key, rows: await fetchPersediaan(filter.value, signal) }
})
const dapur = computed(
  () => new Map(all.data.value?.map(({ dapurId, namaDapur }) => [dapurId, namaDapur])),
)
const kategori = computed(() =>
  [...new Set(all.data.value?.map((row) => row.kategori))].sort((a, b) => a.localeCompare(b, 'id')),
)
const rows = computed(() => {
  if (!filtered.value) return all.data.value ?? []
  const result = selection.data.value
  return result?.key === filterKey.value ? result.rows : []
})
const resource = computed(() => (filtered.value ? selection : all))
const columns = [
  'Dapur',
  'Bahan',
  'Satuan',
  'Total Stok Layak',
  'Stok Minimum',
  'Kondisi Stok',
  'Aksi',
]
</script>

<template>
  <section class="space-y-5">
    <Mbg4PageHeader judul="Daftar Persediaan">
      <Button v-if="stockWriteRoles.includes(role)" as-child>
        <RouterLink :to="{ name: 'mbg4-mutasi-penyesuaian' }">Penyesuaian Stok</RouterLink>
      </Button>
      <Button v-if="mbg4Features.masaSimpan.roles.includes(role)" as-child variant="outline">
        <RouterLink :to="{ name: 'mbg4-masaSimpan' }">Prioritas Masa Simpan</RouterLink>
      </Button>
    </Mbg4PageHeader>
    <Mbg4Toolbar
      :aktif="Object.values(filter).filter(Boolean).length"
      label="Filter persediaan"
      @reset="resetFilter"
    >
      <FilterField
        v-if="canFilterDapur"
        :icon="mbg4Features.dapur.icon"
        label="Dapur"
        for="stok-dapur"
      >
        <NativeSelect
          id="stok-dapur"
          :model-value="filter.dapurId"
          @update:model-value="setFilter('dapurId', $event)"
        >
          <option value="">Semua dapur</option>
          <option v-if="filter.dapurId && !dapur.has(filter.dapurId)" :value="filter.dapurId">
            {{ filter.dapurId }}
          </option>
          <option v-for="[id, nama] in dapur" :key="id" :value="id">{{ nama }}</option>
        </NativeSelect>
      </FilterField>
      <FilterField :icon="Tag" label="Kategori" for="stok-kategori">
        <NativeSelect
          id="stok-kategori"
          :model-value="filter.kategori"
          @update:model-value="setFilter('kategori', $event)"
        >
          <option value="">Semua kategori</option>
          <option
            v-if="filter.kategori && !kategori.includes(filter.kategori)"
            :value="filter.kategori"
          >
            {{ filter.kategori }}
          </option>
          <option v-for="item in kategori" :key="item" :value="item">{{ item }}</option>
        </NativeSelect>
      </FilterField>
      <FilterField :icon="Gauge" label="Kondisi stok" for="stok-kondisi">
        <NativeSelect
          id="stok-kondisi"
          :model-value="filter.kondisi ?? ''"
          @update:model-value="setFilter('kondisi', $event)"
        >
          <option value="">Semua kondisi</option>
          <option value="AMAN">Aman</option>
          <option value="STOK_RENDAH">Stok Rendah</option>
        </NativeSelect>
      </FilterField>
      <template #pesan>
        <Alert v-if="filtered && all.error.value" variant="destructive">
          <AlertDescription>
            Pilihan filter belum dapat dimuat. {{ all.error.value.message }}
            <Button type="button" variant="outline" size="sm" @click="all.retry">Coba lagi</Button>
          </AlertDescription>
        </Alert>
      </template>
    </Mbg4Toolbar>

    <MasterDataListState
      :pending="resource.pending.value"
      :error="resource.error.value"
      :has-rows="rows.length > 0"
      :jumlah="rows.length"
      empty-message="Tidak ada persediaan untuk ditampilkan"
      @retry="resource.retry"
    >
      <Table>
        <TableCaption class="sr-only">Daftar persediaan</TableCaption>
        <TableHeader>
          <TableRow
            ><TableHead
              v-for="column in columns"
              :key="column"
              scope="col"
              :class="{ 'text-right': ['Total Stok Layak', 'Stok Minimum'].includes(column) }"
              >{{ column }}</TableHead
            ></TableRow
          >
        </TableHeader>
        <TableBody>
          <TableRow v-for="row in rows" :key="row.dapurId + '/' + row.bahanBakuId">
            <TableCell>{{ row.namaDapur }}</TableCell>
            <TableCell>{{ row.namaBahan }}</TableCell>
            <TableCell>{{ row.satuan.toLowerCase() }}</TableCell>
            <TableCell class="text-right tabular-nums">{{
              formatJumlahStok.format(row.totalStokTersedia)
            }}</TableCell>
            <TableCell class="text-right tabular-nums">{{
              formatJumlahStok.format(row.stokMinimum)
            }}</TableCell>
            <TableCell><StatusStokBadge :status="row.kondisiStok" /></TableCell>
            <TableCell>
              <Button as-child size="sm" variant="outline">
                <RouterLink
                  :to="{
                    name: 'mbg4-persediaan-detail',
                    params: { dapurId: row.dapurId, bahanId: row.bahanBakuId },
                  }"
                  :aria-label="`Detail ${row.namaBahan} di ${row.namaDapur}`"
                  ><Eye aria-hidden="true" />Detail</RouterLink
                >
              </Button>
            </TableCell>
          </TableRow>
        </TableBody>
      </Table>
    </MasterDataListState>
  </section>
</template>
