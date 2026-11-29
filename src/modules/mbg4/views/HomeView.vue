<script setup lang="ts">
import {
  ArrowUpRight,
  CalendarClock,
  ClipboardPen,
  PackageCheck,
  PackageX,
  ShoppingCart,
  Truck,
  Warehouse,
  type LucideIcon,
} from '@lucide/vue'
import { RouterLink, type RouteLocationRaw } from 'vue-router'
import Mbg4PageHeader from '../components/Mbg4PageHeader.vue'
import KeadaanLayar from '@/components/elements/KeadaanLayar.vue'
import { Button } from '@/components/ui/button'
import { fetchHomeSummary } from '../api/api'
import { useMbg4Resource } from '../api/useMbg4Resource'
import { mbg4Features, mbg4Href } from '../module'

const { data, pending, error, retry } = useMbg4Resource(fetchHomeSummary)
const number = new Intl.NumberFormat('id-ID')

type Key =
  | 'jumlahPemasokAktif'
  | 'jumlahPesananBerjalan'
  | 'jumlahPenerimaanHariIni'
  | 'jumlahBatchMendekatiKedaluwarsa'
  | 'jumlahBatchKedaluwarsa'
  | 'jumlahPemakaianDraft'
type Tone = 'primary' | 'lime' | 'blue' | 'amber' | 'danger' | 'rose'

interface Card {
  key: Key
  label: string
  keterangan: string
  satuan: string
  icon: LucideIcon
  tone: Tone
  to: RouteLocationRaw
  peringatan?: string
}

const groups: { title: string; keterangan: string; icon: LucideIcon; cards: Card[] }[] = [
  {
    title: 'Pengadaan',
    keterangan: 'Pemasok, pesanan pembelian, dan barang yang masuk ke dapur.',
    icon: ShoppingCart,
    cards: [
      {
        key: 'jumlahPemasokAktif',
        label: 'Pemasok aktif',
        keterangan: 'Pemasok yang bisa dipilih saat membuat pesanan.',
        satuan: 'pemasok',
        icon: mbg4Features.pemasok.icon,
        tone: 'primary',
        to: mbg4Href('pemasok'),
      },
      {
        key: 'jumlahPesananBerjalan',
        label: 'Pesanan berjalan',
        keterangan: 'Pesanan yang belum selesai diterima atau ditutup.',
        satuan: 'pesanan',
        icon: Truck,
        tone: 'lime',
        to: mbg4Href('pesanan'),
      },
      {
        key: 'jumlahPenerimaanHariIni',
        label: 'Penerimaan hari ini',
        keterangan: 'Barang yang dicatat masuk sejak pagi ini.',
        satuan: 'penerimaan',
        icon: PackageCheck,
        tone: 'blue',
        to: mbg4Href('penerimaan'),
      },
    ],
  },
  {
    title: 'Persediaan',
    keterangan: 'Masa simpan batch dan pemakaian bahan yang perlu ditindaklanjuti.',
    icon: Warehouse,
    cards: [
      {
        key: 'jumlahBatchMendekatiKedaluwarsa',
        label: 'Batch mendekati kedaluwarsa',
        keterangan: 'Pakai lebih dulu sebelum masa simpannya habis.',
        satuan: 'batch',
        icon: CalendarClock,
        tone: 'amber',
        to: mbg4Href('masaSimpan'),
        peringatan: 'Segera pakai',
      },
      {
        key: 'jumlahBatchKedaluwarsa',
        label: 'Batch kedaluwarsa',
        keterangan: 'Sudah lewat tanggal dan perlu dikeluarkan dari stok.',
        satuan: 'batch',
        icon: PackageX,
        tone: 'danger',
        to: mbg4Href('masaSimpan'),
        peringatan: 'Perlu dikeluarkan',
      },
      {
        key: 'jumlahPemakaianDraft',
        label: 'Pemakaian DRAFT',
        keterangan: 'Catatan pemakaian yang belum dikonfirmasi.',
        satuan: 'catatan',
        icon: ClipboardPen,
        tone: 'rose',
        to: { path: mbg4Href('pemakaian'), query: { status: 'DRAFT' } },
        peringatan: 'Menunggu konfirmasi',
      },
    ],
  },
]

const tones: Record<Tone, string> = {
  primary: 'bg-primary/10 text-primary',
  lime: 'bg-secondary text-secondary-foreground',
  blue: 'bg-chart-4/12 text-chart-4',
  amber: 'bg-chart-3/15 text-chart-3',
  danger: 'bg-destructive/10 text-destructive',
  rose: 'bg-chart-5/12 text-chart-5',
}
</script>

<template>
  <section class="space-y-8">
    <Mbg4PageHeader
      judul="Pengadaan dan Persediaan"
      sub="Ringkasan pengadaan dan stok bahan baku dapur SPPG."
    />

    <KeadaanLayar v-if="pending" jenis="memuat" judul="Memuat ringkasan MBG4…" />
    <KeadaanLayar v-else-if="error" jenis="galat" :judul="error.title" :pesan="error.message">
      <Button variant="outline" @click="retry">Coba lagi</Button>
    </KeadaanLayar>

    <div v-else-if="data" class="space-y-10">
      <section v-for="group in groups" :key="group.title" class="space-y-4">
        <div class="flex items-center gap-3">
          <span
            class="grid size-9 shrink-0 place-items-center rounded-xl bg-muted text-foreground"
            aria-hidden="true"
          >
            <component :is="group.icon" class="size-4.5" />
          </span>
          <div>
            <h2 class="text-base! leading-snug! font-semibold!">{{ group.title }}</h2>
            <p class="text-sm text-muted-foreground">{{ group.keterangan }}</p>
          </div>
        </div>
        <ul class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <li v-for="card in group.cards" :key="card.key" class="min-w-0">
            <RouterLink
              :to="card.to"
              class="group flex h-full flex-col gap-5 rounded-2xl border border-border bg-card p-5 shadow-xs transition-[border-color,box-shadow] duration-150 outline-none hover:border-primary/40 hover:shadow-md focus-visible:ring-3 focus-visible:ring-ring/50 motion-reduce:transition-none"
            >
              <span class="flex items-start justify-between gap-3">
                <span
                  class="grid size-11 shrink-0 place-items-center rounded-2xl"
                  :class="tones[card.tone]"
                  aria-hidden="true"
                >
                  <component :is="card.icon" class="size-5" />
                </span>
                <span class="flex items-center gap-2">
                  <span
                    v-if="card.peringatan"
                    class="rounded-full px-2.5 py-0.5 text-xs font-medium"
                    :class="
                      data[card.key] > 0 ? tones[card.tone] : 'bg-muted text-muted-foreground'
                    "
                    >{{ data[card.key] > 0 ? card.peringatan : 'Aman' }}</span
                  >
                  <ArrowUpRight
                    class="size-4 shrink-0 text-muted-foreground transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transition-none"
                    aria-hidden="true"
                  />
                </span>
              </span>
              <span class="space-y-2">
                <span class="block text-sm font-medium text-muted-foreground">{{
                  card.label
                }}</span>
                <span class="flex items-baseline gap-2">
                  <span
                    class="text-4xl leading-none font-semibold tracking-tight tabular-nums"
                    :class="{
                      'text-destructive':
                        card.key === 'jumlahBatchKedaluwarsa' && data[card.key] > 0,
                    }"
                    >{{ number.format(data[card.key]) }}</span
                  >
                  <span class="text-sm text-muted-foreground">{{ card.satuan }}</span>
                </span>
              </span>
              <span class="mt-auto border-t border-border/70 pt-4">
                <span class="text-sm text-muted-foreground">{{ card.keterangan }}</span>
              </span>
            </RouterLink>
          </li>
        </ul>
      </section>
    </div>
  </section>
</template>
