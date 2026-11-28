<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { z } from 'zod'
import KepalaHalaman from '@/components/elements/KepalaHalaman.vue'
import KeadaanLayar from '@/components/elements/KeadaanLayar.vue'
import { Badge } from '@/components/ui/badge'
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
import { fetchPemakaian } from '../api/api'
import { statusPemakaianSchema } from '../api/schema'
import { useMbg4ScopedResource } from '../api/useMbg4Resource'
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

const { data, pending, error, retry } = useMbg4ScopedResource(async (signal) => {
  if (invalidRange.value) return
  return fetchPemakaian(
    {
      status: status.value,
      tanggalMulai: tanggalMulai.value,
      tanggalSelesai: tanggalSelesai.value,
    },
    signal,
  )
})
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
    <KepalaHalaman judul="Daftar Pemakaian Bahan">
      <Button v-if="canWrite" as-child>
        <RouterLink :to="{ name: 'mbg4-pemakaian-catat' }">Catat Pemakaian</RouterLink>
      </Button>
    </KepalaHalaman>
    <div class="grid gap-4 sm:max-w-3xl sm:grid-cols-3">
      <div class="grid gap-2">
        <Label for="status-pemakaian">Status pemakaian</Label>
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
      </div>
      <div class="grid gap-2">
        <Label for="pemakaian-mulai">Tanggal produksi mulai</Label>
        <Input
          id="pemakaian-mulai"
          type="date"
          :model-value="tanggalMulai ?? ''"
          @update:model-value="setFilter('tanggalMulai', $event)"
        />
      </div>
      <div class="grid gap-2">
        <Label for="pemakaian-selesai">Tanggal produksi selesai</Label>
        <Input
          id="pemakaian-selesai"
          type="date"
          :model-value="tanggalSelesai ?? ''"
          @update:model-value="setFilter('tanggalSelesai', $event)"
        />
      </div>
    </div>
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
    <div v-else class="rounded-xl border border-border bg-card">
      <Table>
        <TableCaption class="sr-only">Daftar pemakaian bahan</TableCaption>
        <TableHeader>
          <TableRow
            ><TableHead
              v-for="column in columns"
              :key="column"
              scope="col"
              :class="{ 'text-right': column === 'Aksi' }"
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
            <TableCell>{{ number.format(item.jumlahPorsi) }}</TableCell>
            <TableCell
              ><Badge :variant="badgeVariants[item.status]">{{ item.status }}</Badge></TableCell
            >
            <TableCell>{{ item.namaPembuat }}</TableCell>
            <TableCell class="text-right">
              <Button as-child variant="outline" size="sm">
                <RouterLink :to="{ name: 'mbg4-pemakaian-detail', params: { id: item.id } }">
                  Detail<span class="sr-only"> {{ item.id }}</span>
                </RouterLink>
              </Button>
            </TableCell>
          </TableRow>
        </TableBody>
      </Table>
    </div>
  </section>
</template>
