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
import { fetchBahanBaku, sinkronkanBahanBaku } from '../api/api'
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

const { data, pending, error, retry } = useMbg4Resource(async (signal) => {
  const filter = { kategori: kategori.value, status: status.value }
  const all = fetchBahanBaku({}, signal)
  const selected = filter.kategori || filter.status ? fetchBahanBaku(filter, signal) : all
  const [unfiltered, rows] = await Promise.all([all, selected])
  return { ...filter, categories: unfiltered.map((bahan) => bahan.kategori), rows }
})

const categories = computed(() =>
  [
    ...new Set([...(data.value?.categories ?? []), ...(kategori.value ? [kategori.value] : [])]),
  ].sort((a, b) => a.localeCompare(b, 'id')),
)

const rows = computed(() =>
  data.value?.kategori === kategori.value && data.value.status === status.value
    ? data.value.rows
    : [],
)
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
  if (data.value) {
    data.value = {
      ...data.value,
      rows: data.value.rows.map((row) => (row.id === bahan.id ? bahan : row)),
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
      @selesai="retry"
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
      :jumlah="rows.length"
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
    <StokMinimumDialog v-if="editing" :bahan="editing" @close="closeEdit" @saved="applyUpdate" />
  </section>
</template>
