<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ArrowLeft } from '@lucide/vue'
import { toast } from 'vue-sonner'
import KepalaHalaman from '@/components/elements/KepalaHalaman.vue'
import KeadaanLayar from '@/components/elements/KeadaanLayar.vue'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { getErrorMessage } from '@/lib/errorHandler'
import { formatDate } from '@/lib/format'
import { sessionUser } from '@/shared/auth/session'
import { catatPenerimaan, fetchPesananUntukPenerimaan, fetchPilihanPesanan } from '../api/api'
import { useMbg4Resource } from '../api/useMbg4Resource'
import MasterDataListState from '../components/MasterDataListState.vue'
import PenerimaanForm from '../components/PenerimaanForm.vue'
import { penerimaanWriteRoles } from '../module'
import type { CatatPenerimaanPayload } from '../penerimaanForm'
import { dapatDiterima } from '../pesanan'

const route = useRoute()
const router = useRouter()
const pesananId = computed(() =>
  typeof route.query.pesananId === 'string' ? route.query.pesananId.trim() : '',
)
const options = useMbg4Resource(async (signal) => {
  return pesananId.value ? [] : fetchPilihanPesanan(signal)
})
const order = useMbg4Resource(async (signal) => {
  return pesananId.value ? fetchPesananUntukPenerimaan(pesananId.value, signal) : undefined
})
const detail = computed(() =>
  order.data.value?.pesanan.id === pesananId.value ? order.data.value : undefined,
)
const saving = ref(false)
const serverError = ref('')
const columns = ['ID Pesanan', 'Pemasok', 'Dapur', 'Tanggal Pesan', 'Status', 'Aksi']

watch(pesananId, () => {
  serverError.value = ''
})

async function save(payload: CatatPenerimaanPayload) {
  const pesanan = detail.value?.pesanan
  if (
    !pesanan ||
    !dapatDiterima(pesanan.status) ||
    saving.value ||
    !penerimaanWriteRoles.includes(sessionUser.value?.role ?? '')
  )
    return
  const path = route.fullPath
  saving.value = true
  serverError.value = ''
  try {
    const hasil = await catatPenerimaan(payload)
    toast.success('Penerimaan barang berhasil dicatat.')
    if (route.fullPath === path) {
      await router.push({ name: 'mbg4-penerimaan-detail', params: { id: hasil.id } })
    }
  } catch (cause) {
    if (route.fullPath === path) serverError.value = getErrorMessage(cause)
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <section class="space-y-5">
    <KepalaHalaman
      :judul="pesananId ? 'Catat Penerimaan Barang' : 'Pilih Pesanan untuk Diterima'"
      :sub="
        detail
          ? `${detail.pesanan.id} · ${detail.pesanan.pemasok.nama} · ${detail.pesanan.dapur.nama}`
          : undefined
      "
    >
      <Button as-child variant="outline">
        <RouterLink
          :to="pesananId ? { name: 'mbg4-penerimaan-catat' } : { name: 'mbg4-penerimaan' }"
        >
          <ArrowLeft aria-hidden="true" />
          {{ pesananId ? 'Pilih Pesanan Lain' : 'Kembali ke Daftar' }}
        </RouterLink>
      </Button>
    </KepalaHalaman>
    <MasterDataListState
      v-if="!pesananId"
      :pending="options.pending.value"
      :error="options.error.value"
      :has-rows="Boolean(options.data.value?.length)"
      empty-message="Tidak ada pesanan yang dapat diterima"
      @retry="options.retry"
    >
      <Table>
        <TableCaption class="sr-only">Pesanan yang dapat diterima</TableCaption>
        <TableHeader>
          <TableRow
            ><TableHead v-for="column in columns" :key="column" scope="col">{{
              column
            }}</TableHead></TableRow
          >
        </TableHeader>
        <TableBody>
          <TableRow v-for="pesanan in options.data.value" :key="pesanan.id">
            <TableCell class="font-mono">{{ pesanan.id }}</TableCell>
            <TableCell>{{ pesanan.pemasok.nama }}</TableCell>
            <TableCell>{{ pesanan.dapur.nama }}</TableCell>
            <TableCell>{{ formatDate(pesanan.tanggalPesan) }}</TableCell>
            <TableCell
              ><Badge variant="outline">{{ pesanan.status.replaceAll('_', ' ') }}</Badge></TableCell
            >
            <TableCell>
              <Button as-child variant="outline" size="sm">
                <RouterLink
                  :to="{ name: 'mbg4-penerimaan-catat', query: { pesananId: pesanan.id } }"
                  :aria-label="`Pilih Pesanan ${pesanan.id}`"
                  >Pilih Pesanan</RouterLink
                >
              </Button>
            </TableCell>
          </TableRow>
        </TableBody>
      </Table>
    </MasterDataListState>
    <KeadaanLayar v-else-if="order.pending.value" jenis="memuat" />
    <KeadaanLayar
      v-else-if="order.error.value"
      jenis="galat"
      :judul="order.error.value.title"
      :pesan="order.error.value.message"
    >
      <Button variant="outline" @click="order.retry">Coba lagi</Button>
    </KeadaanLayar>
    <KeadaanLayar
      v-else-if="detail && (!dapatDiterima(detail.pesanan.status) || !detail.detailPesanan.length)"
      jenis="kosong"
      judul="Pesanan tidak dapat diterima"
      pesan="Pilih pesanan yang masih berstatus Dipesan atau Sebagian Diterima dan memiliki detail bahan."
    />
    <PenerimaanForm
      v-else-if="detail"
      :key="pesananId"
      :detail="detail"
      :saving="saving"
      :server-error="serverError"
      @cancel="router.push({ name: 'mbg4-penerimaan-catat' })"
      @save="save"
    />
  </section>
</template>
