<script setup lang="ts">
import { computed, ref } from 'vue'
import { refDebounced } from '@vueuse/core'
import { ArrowRight, Plus, Search, X } from '@lucide/vue'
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
import { fetchPemasok } from '../api/api'
import { statusPemasokSchema } from '../api/schema'
import { useMbg4Resource } from '../api/useMbg4Resource'
import MasterDataListState from '../components/MasterDataListState.vue'
import { pemasokWriteRoles } from '../module'

const searchInput = ref('')
const search = refDebounced(searchInput, 250)
const statusInput = ref('')
const withFilter = computed(() => Boolean(searchInput.value.trim() || statusInput.value))
const canAdd = computed(() => pemasokWriteRoles.includes(sessionUser.value?.role ?? ''))
const columns = ['No.', 'ID', 'Nama', 'Alamat', 'Telepon', 'Email', 'Status', 'Aksi']

const { data, pending, error, retry } = useMbg4Resource(async (signal) => {
  const filter = {
    search: search.value.trim(),
    status: statusPemasokSchema.safeParse(statusInput.value).data,
  }
  const rows = await fetchPemasok(filter, signal)
  return rows.sort((a, b) => a.id.localeCompare(b.id))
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

    <div
      class="flex flex-col gap-3 rounded-lg bg-muted/70 p-4 [&_input]:bg-background [&_select]:bg-background [&_textarea]:bg-background sm:flex-row sm:items-center"
    >
      <div class="relative min-w-0 flex-1">
        <Search
          class="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
          aria-hidden="true"
        />
        <Input
          v-model="searchInput"
          type="search"
          class="pl-9"
          aria-label="Cari berdasarkan nama pemasok"
          placeholder="Cari nama pemasok…"
        />
      </div>
      <div class="sm:w-48">
        <NativeSelect v-model="statusInput" aria-label="Filter status pemasok">
          <option value="">Semua status</option>
          <option v-for="status in statusPemasokSchema.options" :key="status" :value="status">
            {{ status === 'AKTIF' ? 'Aktif' : 'Tidak aktif' }}
          </option>
        </NativeSelect>
      </div>
      <Button v-if="withFilter" type="button" variant="ghost" @click="resetFilters">
        <X aria-hidden="true" /> Reset filter
      </Button>
    </div>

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
            <TableCell class="tabular-nums">{{ index + 1 }}</TableCell>
            <TableCell class="font-mono">{{ pemasok.id }}</TableCell>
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
                  Detail <ArrowRight aria-hidden="true" />
                </RouterLink>
              </Button>
            </TableCell>
          </TableRow>
        </TableBody>
      </Table>
    </MasterDataListState>
  </section>
</template>
