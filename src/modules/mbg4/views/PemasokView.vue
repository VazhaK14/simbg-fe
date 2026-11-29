<script setup lang="ts">
import { computed, ref } from 'vue'
import { refDebounced } from '@vueuse/core'
import { CircleDot, Eye, Plus, Search } from '@lucide/vue'
import Mbg4PageHeader from '../components/Mbg4PageHeader.vue'
import { Badge } from '@/components/ui/badge'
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
import { sessionUser } from '@/shared/auth/session'
import { fetchPemasokPage } from '../api/api'
import { useMbg4Page } from '../api/useMbg4Page'
import Mbg4Pagination from '../components/Mbg4Pagination.vue'
import { statusPemasokSchema } from '../api/schema'
import MasterDataListState from '../components/MasterDataListState.vue'
import FilterField from '../components/FilterField.vue'
import Mbg4Toolbar from '../components/Mbg4Toolbar.vue'
import { pemasokWriteRoles } from '../module'

const searchInput = ref('')
const search = refDebounced(searchInput, 250)
const statusInput = ref('')
const withFilter = computed(() => Boolean(searchInput.value.trim() || statusInput.value))
const canAdd = computed(() => pemasokWriteRoles.includes(sessionUser.value?.role ?? ''))
const columns = ['No.', 'ID', 'Nama', 'Alamat', 'Telepon', 'Email', 'Status', 'Aksi']

const filter = computed(() => ({
  search: search.value.trim(),
  status: statusPemasokSchema.safeParse(statusInput.value).data,
}))
const {
  rows: data,
  result,
  rowOffset,
  pending,
  error,
  retry,
  setPage,
} = useMbg4Page((page, signal) => fetchPemasokPage(filter.value, page, signal), {
  filterKey: () => JSON.stringify(filter.value),
})

function resetFilters() {
  searchInput.value = ''
  statusInput.value = ''
}
</script>

<template>
  <section class="space-y-5">
    <Mbg4PageHeader judul="Daftar Pemasok">
      <Button v-if="canAdd" as-child>
        <RouterLink :to="{ name: 'mbg4-pemasok-tambah' }">
          <Plus aria-hidden="true" /> Tambah Pemasok Baru
        </RouterLink>
      </Button>
    </Mbg4PageHeader>

    <Mbg4Toolbar
      :aktif="[searchInput.trim(), statusInput].filter(Boolean).length"
      label="Filter pemasok"
      @reset="resetFilters"
    >
      <template #cari>
        <FilterField :icon="Search" label="Cari nama pemasok">
          <Input
            v-model="searchInput"
            type="search"
            aria-label="Cari berdasarkan nama pemasok"
            placeholder="Cari nama pemasok…"
          />
        </FilterField>
      </template>
      <FilterField :icon="CircleDot" label="Status pemasok">
        <NativeSelect v-model="statusInput" aria-label="Filter status pemasok">
          <option value="">Semua status</option>
          <option v-for="status in statusPemasokSchema.options" :key="status" :value="status">
            {{ status === 'AKTIF' ? 'Aktif' : 'Tidak aktif' }}
          </option>
        </NativeSelect>
      </FilterField>
    </Mbg4Toolbar>

    <p v-if="data?.length" class="text-sm text-muted-foreground lg:hidden">
      Geser tabel untuk melihat kontak dan status pemasok.
    </p>
    <MasterDataListState
      :pending="pending"
      :error="error"
      :has-rows="Boolean(data?.length)"
      :empty-message="withFilter ? 'Pemasok tidak ditemukan' : 'Belum ada pemasok'"
      @retry="retry"
    >
      <Table>
        <TableCaption class="sr-only">Daftar pemasok</TableCaption>
        <TableHeader>
          <TableRow>
            <TableHead v-for="column in columns" :key="column" scope="col">{{ column }}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow v-for="(pemasok, index) in data" :key="pemasok.id">
            <TableCell class="tabular-nums">{{ rowOffset + index + 1 }}</TableCell>
            <TableCell class="font-mono text-xs font-medium">{{ pemasok.id }}</TableCell>
            <TableCell class="font-medium">
              <RouterLink
                :to="{ name: 'mbg4-pemasok-detail', params: { id: pemasok.id } }"
                class="rounded-sm text-primary underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:ring-ring lg:hidden"
              >
                {{ pemasok.nama }}
              </RouterLink>
              <span class="hidden lg:inline">{{ pemasok.nama }}</span>
            </TableCell>
            <TableCell class="max-w-64 whitespace-normal">{{ pemasok.alamat }}</TableCell>
            <TableCell>{{ pemasok.telepon }}</TableCell>
            <TableCell>{{ pemasok.email || '—' }}</TableCell>
            <TableCell>
              <Badge :variant="pemasok.status === 'AKTIF' ? 'secondary' : 'outline'">
                {{ pemasok.status === 'AKTIF' ? 'Aktif' : 'Tidak aktif' }}
              </Badge>
            </TableCell>
            <TableCell>
              <Button as-child size="sm" variant="outline">
                <RouterLink
                  :to="{ name: 'mbg4-pemasok-detail', params: { id: pemasok.id } }"
                  :aria-label="`Detail ${pemasok.nama}`"
                >
                  <Eye aria-hidden="true" />Detail
                </RouterLink>
              </Button>
            </TableCell>
          </TableRow>
        </TableBody>
      </Table>
    </MasterDataListState>
    <Mbg4Pagination :result="result" :pending="pending" @change="setPage" />
  </section>
</template>
