<script setup lang="ts">
import { computed, nextTick, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { CircleDot, Pencil, Tag } from '@lucide/vue'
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
import { sessionUser } from '@/shared/auth/session'
import { fetchBahanBakuPage, fetchBahanCategories, sinkronkanBahanBaku } from '../api/api'
import { useMbg4Page } from '../api/useMbg4Page'
import Mbg4Pagination from '../components/Mbg4Pagination.vue'
import { statusBahanBakuSchema, type BahanBaku } from '../api/schema'
import { useMbg4Resource } from '../api/useMbg4Resource'
import MasterDataHeader from '../components/MasterDataHeader.vue'
import MasterDataListState from '../components/MasterDataListState.vue'
import StokMinimumDialog from '../components/StokMinimumDialog.vue'
import FilterField from '../components/FilterField.vue'
import Mbg4Toolbar from '../components/Mbg4Toolbar.vue'
import { canManageMasterData } from '../module'

const route = useRoute()
const router = useRouter()
const kategori = computed(() =>
  typeof route.query.kategori === 'string' ? route.query.kategori.trim() : '',
)
const status = computed(() => statusBahanBakuSchema.safeParse(route.query.status).data)
const withFilter = computed(() => Boolean(kategori.value || status.value))
const syncing = ref(false)
const editing = ref<BahanBaku>()
const savedMessage = ref('')
let editTrigger: HTMLElement | undefined

function setFilter(key: 'kategori' | 'status', value: unknown) {
  const choice = typeof value === 'string' && value ? value : undefined
  void router.push({ query: { ...route.query, [key]: choice } })
}

function resetFilter() {
  void router.push({
    query: { ...route.query, kategori: undefined, status: undefined },
  })
}

const filter = computed(() => ({ kategori: kategori.value, status: status.value }))
const { rows, result, pending, error, setPage, retry } = useMbg4Page(
  (page, signal) => fetchBahanBakuPage(filter.value, page, signal),
  { filterKey: () => JSON.stringify(filter.value) },
)
const categoryOptions = useMbg4Resource(fetchBahanCategories)
const categories = computed(() =>
  [
    ...new Set([
      ...(categoryOptions.data.value ?? []),
      ...(kategori.value ? [kategori.value] : []),
    ]),
  ].sort((a, b) => a.localeCompare(b, 'id')),
)

function refreshAfterSync() {
  retry()
  categoryOptions.retry()
}

const canEdit = computed(() => canManageMasterData('ubahStokMinimum', sessionUser.value?.role))
const number = new Intl.NumberFormat('id-ID', { maximumSignificantDigits: 17 })
const columns = ['ID', 'Nama bahan', 'Kategori', 'Satuan', 'Stok minimum', 'Status']

function openEdit(bahan: BahanBaku, event: MouseEvent) {
  if (!canEdit.value || pending.value || syncing.value) return
  editTrigger = event.currentTarget instanceof HTMLElement ? event.currentTarget : undefined
  savedMessage.value = ''
  editing.value = bahan
}

function closeEdit() {
  editing.value = undefined
  void nextTick(() => editTrigger?.focus())
}

function applyUpdate(bahan: BahanBaku) {
  if (result.value) {
    result.value = {
      ...result.value,
      items: result.value.items.map((row) => (row.id === bahan.id ? bahan : row)),
    }
  }
  savedMessage.value = `Stok minimum ${bahan.nama} diperbarui.`
  closeEdit()
}
</script>

<template>
  <section class="space-y-5">
    <MasterDataHeader
      judul="Daftar Bahan Baku"
      deskripsi="Lihat bahan dari SIMBG1 dan stok minimum yang dipakai MBG4."
      sumber="SIMBG1"
      :sinkronkan="sinkronkanBahanBaku"
      @selesai="refreshAfterSync"
      @sync-state="syncing = $event"
    />
    <Mbg4Toolbar
      :aktif="[kategori, status].filter(Boolean).length"
      label="Filter bahan baku"
      @reset="resetFilter"
    >
      <FilterField :icon="Tag" label="Kategori" for="kategori-bahan">
        <NativeSelect
          id="kategori-bahan"
          :model-value="kategori"
          @update:model-value="setFilter('kategori', $event)"
        >
          <option value="">Semua kategori</option>
          <option v-for="item in categories" :key="item" :value="item">{{ item }}</option>
        </NativeSelect>
      </FilterField>
      <FilterField :icon="CircleDot" label="Status" for="status-bahan">
        <NativeSelect
          id="status-bahan"
          :model-value="status ?? ''"
          @update:model-value="setFilter('status', $event)"
        >
          <option value="">Semua status</option>
          <option v-for="item in statusBahanBakuSchema.options" :key="item" :value="item">
            {{ item }}
          </option>
        </NativeSelect>
      </FilterField>
      <template #pesan>
        <p v-if="categoryOptions.error.value" role="alert" class="text-sm text-destructive">
          Pilihan kategori belum dapat dimuat.
          <Button type="button" variant="outline" size="sm" @click="categoryOptions.retry">
            Coba lagi
          </Button>
        </p>
      </template>
    </Mbg4Toolbar>
    <p
      v-if="savedMessage"
      role="status"
      class="rounded-lg bg-accent px-4 py-3 text-sm text-foreground"
    >
      {{ savedMessage }}
    </p>
    <MasterDataListState
      :pending="pending"
      :error="error"
      :has-rows="rows.length > 0"
      :empty-message="
        withFilter
          ? 'Tidak ada bahan baku yang sesuai dengan filter'
          : 'Belum ada bahan baku untuk ditampilkan'
      "
      @retry="retry"
    >
      <Table>
        <TableCaption class="sr-only">Daftar bahan baku</TableCaption>
        <TableHeader>
          <TableRow>
            <TableHead
              v-for="column in columns"
              :key="column"
              scope="col"
              :class="{ 'text-right': ['Stok minimum'].includes(column) }"
              >{{ column }}</TableHead
            >
            <TableHead v-if="canEdit" scope="col">Aksi</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow v-for="bahan in rows" :key="bahan.id">
            <TableCell class="font-mono text-xs font-medium">{{ bahan.id }}</TableCell>
            <TableCell>{{ bahan.nama }}</TableCell>
            <TableCell>{{ bahan.kategori }}</TableCell>
            <TableCell>{{ bahan.satuan.toLowerCase() }}</TableCell>
            <TableCell class="text-right tabular-nums">{{
              number.format(bahan.stokMinimum)
            }}</TableCell>
            <TableCell>
              <Badge :variant="bahan.status === 'AKTIF' ? 'secondary' : 'outline'">{{
                bahan.status
              }}</Badge>
            </TableCell>
            <TableCell v-if="canEdit">
              <Button
                type="button"
                size="sm"
                variant="ghost"
                :aria-label="`Ubah stok minimum ${bahan.nama}`"
                :disabled="syncing || pending"
                @click="openEdit(bahan, $event)"
              >
                <Pencil aria-hidden="true" /> Ubah Stok Minimum
              </Button>
            </TableCell>
          </TableRow>
        </TableBody>
      </Table>
    </MasterDataListState>
    <Mbg4Pagination :result="result" :pending="pending" @change="setPage" />
    <StokMinimumDialog v-if="editing" :bahan="editing" @close="closeEdit" @saved="applyUpdate" />
  </section>
</template>
