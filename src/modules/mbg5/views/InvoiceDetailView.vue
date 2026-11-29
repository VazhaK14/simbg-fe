<script setup lang="ts">
import { computed, nextTick, ref, useTemplateRef, watch } from 'vue'
import { RouterLink } from 'vue-router'
import KepalaHalaman from '@/components/elements/KepalaHalaman.vue'
import KeadaanLayar from '@/components/elements/KeadaanLayar.vue'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { formatDate, formatDateTime } from '@/lib/format'
import { sessionUser } from '@/shared/auth/session'
import { ambilInvoice } from '../api/invoiceApi'
import { useData } from '../api/useData'
import KeadaanData from '../components/KeadaanData.vue'
import PembayaranInvoiceForm from '../components/PembayaranInvoiceForm.vue'
import StatusInvoiceBadge from '../components/StatusInvoice.vue'
import StatusKlaimBadge from '../components/StatusKlaim.vue'
import { rupiah } from '../format'
import { roleKelolaAnggaran } from '../module'

const props = defineProps<{ invoiceNumber: string }>()
const {
  data: invoice,
  pending,
  error,
  retry,
} = useData((signal) => ambilInvoice(props.invoiceNumber, signal))
const judul = useTemplateRef('judul')
const tampilForm = ref(false)
const bisaBayar = computed(
  () =>
    roleKelolaAnggaran.some((role) => role === sessionUser.value?.role) &&
    Boolean(invoice.value && invoice.value.status !== 'LUNAS' && invoice.value.remainingAmount > 0),
)
let fokusSetelahMuat = false

watch(
  () => props.invoiceNumber,
  () => {
    tampilForm.value = false
    fokusSetelahMuat = false
  },
)
watch(
  pending,
  (memuat) => {
    if (memuat || !fokusSetelahMuat) return
    fokusSetelahMuat = false
    judul.value?.focus()
  },
  { flush: 'post' },
)

async function tutupForm() {
  tampilForm.value = false
  await nextTick()
  document.getElementById('buka-form-pembayaran')?.focus()
}

function pembayaranTersimpan() {
  tampilForm.value = false
  fokusSetelahMuat = true
  retry()
}
</script>

<template>
  <section>
    <KepalaHalaman judul="Detail Invoice">
      <Button as-child variant="outline">
        <RouterLink :to="{ name: 'mbg5-invoice' }">Kembali ke Daftar Invoice</RouterLink>
      </Button>
    </KepalaHalaman>

    <KeadaanData
      :pending="pending"
      :error="error"
      judul-galat="Invoice gagal dimuat"
      judul-tidak-ditemukan="Invoice tidak ditemukan"
      @retry="retry"
    >
      <div v-if="invoice" class="space-y-8">
        <Card class="gap-5 p-5 sm:p-6">
          <div class="flex flex-wrap items-start justify-between gap-4">
            <div class="space-y-1">
              <h2 ref="judul" tabindex="-1" class="text-lg font-semibold wrap-anywhere">
                {{ invoice.invoiceNumber }}
              </h2>
              <StatusInvoiceBadge :status="invoice.status" />
            </div>
            <Button
              v-if="bisaBayar && !tampilForm"
              id="buka-form-pembayaran"
              type="button"
              @click="tampilForm = true"
            >
              Catat Pembayaran
            </Button>
          </div>
          <dl
            class="grid gap-4 border-t pt-4 sm:grid-cols-2 lg:grid-cols-3 [&_dt]:text-sm [&_dt]:text-muted-foreground [&_dd]:mt-1"
          >
            <div>
              <dt>Tanggal terbit</dt>
              <dd>{{ formatDate(invoice.invoiceDate) }}</dd>
            </div>
            <div>
              <dt>Jatuh tempo</dt>
              <dd>{{ formatDate(invoice.dueDate) }}</dd>
            </div>
            <div>
              <dt>Nominal invoice</dt>
              <dd class="font-semibold tabular-nums">{{ rupiah.format(invoice.totalAmount) }}</dd>
            </div>
            <div>
              <dt>Jumlah dibayar</dt>
              <dd class="tabular-nums">{{ rupiah.format(invoice.paidAmount) }}</dd>
            </div>
            <div>
              <dt>Sisa tagihan</dt>
              <dd class="font-semibold tabular-nums">
                {{ rupiah.format(invoice.remainingAmount) }}
              </dd>
            </div>
          </dl>
        </Card>

        <PembayaranInvoiceForm
          v-if="bisaBayar && tampilForm"
          :key="invoice.invoiceNumber"
          :invoice="invoice"
          @tersimpan="pembayaranTersimpan"
          @batal="tutupForm"
        />

        <section aria-labelledby="judul-riwayat-pembayaran" class="space-y-4">
          <h2 id="judul-riwayat-pembayaran" class="text-lg font-semibold">Riwayat Pembayaran</h2>
          <KeadaanLayar
            v-if="!invoice.payments.length"
            jenis="kosong"
            judul="Belum ada pembayaran"
          />
          <Table v-else tabindex="0" role="region" aria-label="Tabel riwayat pembayaran">
            <TableCaption class="sr-only">Riwayat pembayaran invoice</TableCaption>
            <TableHeader>
              <TableRow>
                <TableHead scope="col">Tanggal pembayaran</TableHead>
                <TableHead scope="col">Nomor referensi</TableHead>
                <TableHead scope="col" class="text-right">Nominal</TableHead>
                <TableHead scope="col">Dicatat oleh</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow v-for="pembayaran in invoice.payments" :key="pembayaran.id">
                <TableCell>{{ formatDate(pembayaran.paymentDate) }}</TableCell>
                <TableCell class="max-w-56 whitespace-normal wrap-anywhere">{{
                  pembayaran.referenceNumber
                }}</TableCell>
                <TableCell class="text-right tabular-nums">{{
                  rupiah.format(pembayaran.amount)
                }}</TableCell>
                <TableCell class="font-mono text-xs">{{ pembayaran.recordedBy }}</TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </section>

        <section aria-labelledby="judul-klaim-invoice" class="space-y-4">
          <h2 id="judul-klaim-invoice" class="text-lg font-semibold">Klaim Terkait</h2>
          <Card class="gap-4 p-5 sm:p-6">
            <div class="flex flex-wrap items-center gap-3">
              <RouterLink
                :to="{ name: 'mbg5-klaim-detail', params: { claimId: invoice.claimId } }"
                class="font-mono text-sm font-semibold text-primary underline underline-offset-4"
                >{{ invoice.claimId }}</RouterLink
              >
              <StatusKlaimBadge :status="invoice.claimStatus" />
            </div>
            <dl
              class="grid gap-4 border-t pt-4 sm:grid-cols-2 lg:grid-cols-3 [&_dt]:text-sm [&_dt]:text-muted-foreground [&_dd]:mt-1"
            >
              <div>
                <dt>Tanggal klaim</dt>
                <dd>{{ formatDate(invoice.claimDate) }}</dd>
              </div>
              <div>
                <dt>ID anggaran</dt>
                <dd class="font-mono text-sm wrap-anywhere">{{ invoice.anggaranId }}</dd>
              </div>
              <div v-if="invoice.claimSubmittedBy">
                <dt>Diajukan oleh</dt>
                <dd class="font-mono text-sm wrap-anywhere">{{ invoice.claimSubmittedBy }}</dd>
              </div>
              <div v-if="invoice.claimApprovedBy">
                <dt>Disetujui oleh</dt>
                <dd class="font-mono text-sm wrap-anywhere">{{ invoice.claimApprovedBy }}</dd>
              </div>
              <div v-if="invoice.claimApprovedAt">
                <dt>Waktu persetujuan</dt>
                <dd>{{ formatDateTime(invoice.claimApprovedAt) }}</dd>
              </div>
            </dl>
          </Card>

          <h3 class="font-semibold">Item Klaim</h3>
          <KeadaanLayar
            v-if="!invoice.claimItems.length"
            jenis="kosong"
            judul="Belum ada item klaim"
          />
          <Table v-else tabindex="0" role="region" aria-label="Tabel item klaim">
            <TableCaption class="sr-only">Item klaim terkait invoice</TableCaption>
            <TableHeader>
              <TableRow>
                <TableHead scope="col">Komponen</TableHead>
                <TableHead scope="col">Deskripsi</TableHead>
                <TableHead scope="col" class="text-right">Kuantitas</TableHead>
                <TableHead scope="col" class="text-right">Harga satuan</TableHead>
                <TableHead scope="col" class="text-right">Nominal</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow v-for="item in invoice.claimItems" :key="item.id">
                <TableCell>{{ item.componentName }}</TableCell>
                <TableCell class="max-w-56 whitespace-normal wrap-anywhere">{{
                  item.description
                }}</TableCell>
                <TableCell class="text-right tabular-nums">{{
                  item.quantity.toLocaleString('id-ID')
                }}</TableCell>
                <TableCell class="text-right tabular-nums">{{
                  rupiah.format(item.unitPrice)
                }}</TableCell>
                <TableCell class="text-right tabular-nums">{{
                  rupiah.format(item.amount)
                }}</TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </section>
      </div>
    </KeadaanData>
  </section>
</template>
