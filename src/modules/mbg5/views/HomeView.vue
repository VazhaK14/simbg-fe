<script setup lang="ts">
import { Banknote, Receipt, School, Wallet } from '@lucide/vue'
import KepalaHalaman from '@/components/elements/KepalaHalaman.vue'
import { Card } from '@/components/ui/card'
import { ambilRingkasan } from '../api/api'
import { useData } from '../api/useData'
import KeadaanData from '../components/KeadaanData.vue'
import { rupiah } from '../format'

const { data, pending, error, retry } = useData(ambilRingkasan)
const angka = new Intl.NumberFormat('id-ID')
const metrik = [
  { kunci: 'jumlahSekolah', label: 'Sekolah dengan anggaran', icon: School, format: angka },
  { kunci: 'totalAnggaran', label: 'Total anggaran', icon: Banknote, format: rupiah },
  { kunci: 'jumlahInvoice', label: 'Jumlah invoice', icon: Receipt, format: angka },
  { kunci: 'totalNominalInvoice', label: 'Total nominal invoice', icon: Wallet, format: rupiah },
] as const
</script>

<template>
  <section>
    <KepalaHalaman judul="Beranda Anggaran" />
    <KeadaanData
      :pending="pending"
      :error="error"
      judul-galat="Ringkasan gagal dimuat"
      @retry="retry"
    >
      <dl v-if="data" class="grid gap-4 sm:grid-cols-2">
        <Card v-for="item in metrik" :key="item.kunci" class="min-w-0 gap-3 p-5">
          <dt class="flex items-center gap-3 font-medium text-muted-foreground">
            <component :is="item.icon" class="size-5 shrink-0 text-primary" aria-hidden="true" />
            {{ item.label }}
          </dt>
          <dd class="text-2xl font-semibold wrap-anywhere tabular-nums">
            {{ item.format.format(data[item.kunci]) }}
          </dd>
        </Card>
      </dl>
    </KeadaanData>
  </section>
</template>
