<script setup lang="ts">
import KepalaHalaman from '@/components/elements/KepalaHalaman.vue'
import KeadaanLayar from '@/components/elements/KeadaanLayar.vue'
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { ambilStatistikInvoice } from '../api/invoiceApi'
import { useData } from '../api/useData'
import KeadaanData from '../components/KeadaanData.vue'
import StatusKlaimBadge from '../components/StatusKlaim.vue'
import { formatBulanInvoice, rupiah } from '../format'

const { data, pending, error, retry } = useData(ambilStatistikInvoice)
</script>

<template>
  <section>
    <KepalaHalaman judul="Statistik Klaim dan Invoice" />
    <KeadaanData
      :pending="pending"
      :error="error"
      judul-galat="Statistik gagal dimuat"
      @retry="retry"
    >
      <div v-if="data" class="grid gap-8 lg:grid-cols-2">
        <section aria-labelledby="statistik-klaim" class="min-w-0 space-y-4">
          <h2 id="statistik-klaim" class="text-lg font-semibold">Klaim per Status</h2>
          <KeadaanLayar
            v-if="!data.claimStatistics.some(({ jumlah }) => jumlah > 0)"
            jenis="kosong"
            judul="Belum ada klaim"
          />
          <Table v-else tabindex="0" role="region" aria-labelledby="statistik-klaim">
            <TableCaption class="sr-only">Jumlah dan nominal klaim per status</TableCaption>
            <TableHeader>
              <TableRow>
                <TableHead scope="col">Status</TableHead>
                <TableHead scope="col" class="text-right">Jumlah</TableHead>
                <TableHead scope="col" class="text-right">Total nominal</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow v-for="klaim in data.claimStatistics" :key="klaim.status">
                <TableCell><StatusKlaimBadge :status="klaim.status" /></TableCell>
                <TableCell class="text-right tabular-nums">{{
                  klaim.jumlah.toLocaleString('id-ID')
                }}</TableCell>
                <TableCell class="text-right tabular-nums">{{
                  rupiah.format(klaim.totalNominal)
                }}</TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </section>

        <section aria-labelledby="statistik-invoice" class="min-w-0 space-y-4">
          <h2 id="statistik-invoice" class="text-lg font-semibold">Invoice per Bulan Terbit</h2>
          <KeadaanLayar
            v-if="!data.invoiceStatistics.length"
            jenis="kosong"
            judul="Belum ada invoice"
          />
          <Table v-else tabindex="0" role="region" aria-labelledby="statistik-invoice">
            <TableCaption class="sr-only">Jumlah dan nominal invoice per bulan terbit</TableCaption>
            <TableHeader>
              <TableRow>
                <TableHead scope="col">Bulan terbit</TableHead>
                <TableHead scope="col" class="text-right">Jumlah</TableHead>
                <TableHead scope="col" class="text-right">Total nominal</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow v-for="invoice in data.invoiceStatistics" :key="invoice.status">
                <TableCell>{{ formatBulanInvoice(invoice.status) }}</TableCell>
                <TableCell class="text-right tabular-nums">{{
                  invoice.jumlah.toLocaleString('id-ID')
                }}</TableCell>
                <TableCell class="text-right tabular-nums">{{
                  rupiah.format(invoice.totalNominal)
                }}</TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </section>
      </div>
    </KeadaanData>
  </section>
</template>
