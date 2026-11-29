<script setup lang="ts">
import { computed, ref } from 'vue'
import { RouterLink } from 'vue-router'
import KepalaHalaman from '@/components/elements/KepalaHalaman.vue'
import KeadaanLayar from '@/components/elements/KeadaanLayar.vue'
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
import { sessionUser } from '@/shared/auth/session'
import { ambilDaftarInvoice } from '../api/invoiceApi'
import { statusInvoiceSchema, type StatusInvoice } from '../api/invoiceSchema'
import { useData } from '../api/useData'
import KeadaanData from '../components/KeadaanData.vue'
import StatusInvoiceBadge from '../components/StatusInvoice.vue'
import { formatBulanInvoice, labelStatusInvoice, rupiah } from '../format'
import { roleKelolaAnggaran } from '../module'

const { data, pending, error, retry } = useData(ambilDaftarInvoice)
const status = ref<StatusInvoice | ''>('')
const bulan = ref('')
const bisaTerbitkan = computed(() =>
  roleKelolaAnggaran.some((role) => role === sessionUser.value?.role),
)
const pilihanBulan = computed(() =>
  [...new Set(data.value?.map((invoice) => invoice.invoiceDate.slice(0, 7)))].sort().reverse(),
)
const invoiceTersaring = computed(() =>
  (data.value ?? []).filter(
    (invoice) =>
      (!status.value || invoice.status === status.value) &&
      (!bulan.value || invoice.invoiceDate.slice(0, 7) === bulan.value),
  ),
)
</script>

<template>
  <section>
    <KepalaHalaman judul="Daftar Invoice">
      <Button v-if="bisaTerbitkan" as-child>
        <RouterLink :to="{ name: 'mbg5-invoice-terbitkan' }">Terbitkan Invoice</RouterLink>
      </Button>
    </KepalaHalaman>

    <KeadaanData
      :pending="pending"
      :error="error"
      judul-galat="Daftar invoice gagal dimuat"
      @retry="retry"
    >
      <div v-if="data?.length" class="mb-5 grid max-w-xl gap-4 sm:grid-cols-2">
        <div class="grid gap-2">
          <Label for="filter-status-invoice">Status</Label>
          <NativeSelect id="filter-status-invoice" v-model="status">
            <option value="">Semua status</option>
            <option v-for="pilihan in statusInvoiceSchema.options" :key="pilihan" :value="pilihan">
              {{ labelStatusInvoice[pilihan] }}
            </option>
          </NativeSelect>
        </div>
        <div class="grid gap-2">
          <Label for="filter-bulan-invoice">Bulan terbit</Label>
          <NativeSelect id="filter-bulan-invoice" v-model="bulan">
            <option value="">Semua bulan</option>
            <option v-for="pilihan in pilihanBulan" :key="pilihan" :value="pilihan">
              {{ formatBulanInvoice(pilihan) }}
            </option>
          </NativeSelect>
        </div>
      </div>

      <KeadaanLayar
        v-if="!invoiceTersaring.length"
        jenis="kosong"
        :judul="data?.length ? 'Tidak ada invoice yang sesuai filter' : 'Belum ada invoice'"
      />
      <Table v-else tabindex="0" role="region" aria-label="Tabel daftar invoice">
        <TableCaption class="sr-only">Daftar invoice</TableCaption>
        <TableHeader>
          <TableRow>
            <TableHead scope="col">Nomor invoice</TableHead>
            <TableHead scope="col">Tanggal terbit</TableHead>
            <TableHead scope="col">Jatuh tempo</TableHead>
            <TableHead scope="col" class="text-right">Nominal</TableHead>
            <TableHead scope="col">Status</TableHead>
            <TableHead scope="col">ID klaim</TableHead>
            <TableHead scope="col">Aksi</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow v-for="invoice in invoiceTersaring" :key="invoice.invoiceNumber">
            <TableCell class="font-mono text-xs">{{ invoice.invoiceNumber }}</TableCell>
            <TableCell>{{ formatDate(invoice.invoiceDate) }}</TableCell>
            <TableCell>{{ formatDate(invoice.dueDate) }}</TableCell>
            <TableCell class="text-right tabular-nums">
              {{ rupiah.format(invoice.totalAmount) }}
            </TableCell>
            <TableCell><StatusInvoiceBadge :status="invoice.status" /></TableCell>
            <TableCell class="font-mono text-xs">{{ invoice.claimId }}</TableCell>
            <TableCell>
              <Button as-child variant="outline" size="sm">
                <RouterLink
                  :to="{
                    name: 'mbg5-invoice-detail',
                    params: { invoiceNumber: invoice.invoiceNumber },
                  }"
                  :aria-label="'Detail invoice ' + invoice.invoiceNumber"
                  >Detail</RouterLink
                >
              </Button>
            </TableCell>
          </TableRow>
        </TableBody>
      </Table>
    </KeadaanData>
  </section>
</template>
