<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import KeadaanLayar from '@/components/elements/KeadaanLayar.vue'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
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
import { fetchPemakaian } from '../api/api'
import { statusPemakaianSchema } from '../api/schema'
import { useMbg4Resource } from '../api/useMbg4Resource'

const route = useRoute()
const router = useRouter()
const status = computed({
  get: () => statusPemakaianSchema.safeParse(route.query.status).data ?? '',
  set: (value) => {
    void router.replace({ query: { ...route.query, status: value || undefined } })
  },
})

const { data, pending, error, retry } = useMbg4Resource((signal) =>
  fetchPemakaian(status.value || undefined, signal),
)
const number = new Intl.NumberFormat('id-ID')
const columns = ['ID', 'Dapur', 'Menu', 'Tanggal produksi', 'Jumlah porsi', 'Status', 'Pembuat']
</script>

<template>
  <section>
    <header class="mb-6">
      <h1>Daftar Pemakaian Bahan</h1>
      <p class="mt-2! text-muted-foreground">Lihat pemakaian bahan untuk menu produksi.</p>
    </header>
    <div class="mb-5 grid w-full gap-2 sm:max-w-60">
      <Label for="status-pemakaian">Status pemakaian</Label>
      <NativeSelect id="status-pemakaian" v-model="status">
        <option value="">Semua status</option>
        <option v-for="item in statusPemakaianSchema.options" :key="item" :value="item">
          {{ item }}
        </option>
      </NativeSelect>
    </div>
    <KeadaanLayar v-if="pending" jenis="memuat" />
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
            ><TableHead v-for="column in columns" :key="column" scope="col">{{
              column
            }}</TableHead></TableRow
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
              ><Badge :variant="item.status === 'DRAFT' ? 'secondary' : 'outline'">{{
                item.status
              }}</Badge></TableCell
            >
            <TableCell>{{ item.namaPembuat }}</TableCell>
          </TableRow>
        </TableBody>
      </Table>
    </div>
  </section>
</template>
