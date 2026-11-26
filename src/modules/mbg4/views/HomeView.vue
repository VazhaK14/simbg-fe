<script setup lang="ts">
import {
  ArrowUpRight,
  CalendarClock,
  ClipboardList,
  Handshake,
  PackageCheck,
  ShoppingCart,
  TriangleAlert,
} from '@lucide/vue'
import { RouterLink } from 'vue-router'
import KeadaanLayar from '@/components/elements/KeadaanLayar.vue'
import { Button } from '@/components/ui/button'
import { fetchHomeSummary } from '../api/api'
import { useMbg4Resource } from '../api/useMbg4Resource'
import { mbg4Href } from '../module'

const { data, pending, error, retry } = useMbg4Resource(fetchHomeSummary)
const number = new Intl.NumberFormat('id-ID')

const groups = [
  {
    title: 'Pengadaan',
    cards: [
      { key: 'jumlahPemasokAktif', label: 'Pemasok aktif', icon: Handshake },
      { key: 'jumlahPesananBerjalan', label: 'Pesanan berjalan', icon: ShoppingCart },
      { key: 'jumlahPenerimaanHariIni', label: 'Penerimaan hari ini', icon: PackageCheck },
    ],
  },
  {
    title: 'Persediaan',
    cards: [
      {
        key: 'jumlahBatchMendekatiKedaluwarsa',
        label: 'Batch mendekati kedaluwarsa',
        icon: CalendarClock,
        to: mbg4Href('masaSimpan'),
      },
      {
        key: 'jumlahBatchKedaluwarsa',
        label: 'Batch kedaluwarsa',
        icon: TriangleAlert,
        to: mbg4Href('masaSimpan'),
      },
      {
        key: 'jumlahPemakaianDraft',
        label: 'Pemakaian DRAFT',
        icon: ClipboardList,
        to: { path: mbg4Href('pemakaian'), query: { status: 'DRAFT' } },
      },
    ],
  },
] as const
</script>

<template>
  <section>
    <header class="mb-8 border-b border-border pb-6">
      <h1>Pengadaan dan Persediaan</h1>
      <p class="mt-2! text-muted-foreground">Ringkasan pengadaan dan stok bahan baku dapur SPPG.</p>
    </header>

    <KeadaanLayar v-if="pending" jenis="memuat" judul="Memuat ringkasan MBG4…" />
    <KeadaanLayar v-else-if="error" jenis="galat" :judul="error.title" :pesan="error.message">
      <Button variant="outline" @click="retry">Coba lagi</Button>
    </KeadaanLayar>

    <div v-else-if="data" class="space-y-8">
      <section v-for="group in groups" :key="group.title">
        <h2 class="mb-3! text-lg!">{{ group.title }}</h2>
        <ul class="grid gap-3 sm:grid-cols-3">
          <li v-for="card in group.cards" :key="card.key">
            <component
              :is="'to' in card ? RouterLink : 'div'"
              v-bind="'to' in card ? { to: card.to } : {}"
              class="group flex h-full min-h-36 flex-col rounded-xl border border-border bg-card p-4 text-card-foreground sm:p-5"
              :class="
                'to' in card
                  ? 'hover:border-primary focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-ring'
                  : ''
              "
            >
              <div class="mb-3 flex items-start justify-between gap-2">
                <component
                  :is="card.icon"
                  class="size-5 text-primary"
                  :class="{
                    'text-destructive': card.key === 'jumlahBatchKedaluwarsa' && data[card.key] > 0,
                  }"
                  aria-hidden="true"
                />
                <ArrowUpRight v-if="'to' in card" class="size-4 text-primary" aria-hidden="true" />
              </div>
              <p class="text-sm font-medium text-muted-foreground">{{ card.label }}</p>
              <p class="mt-auto! pt-1 text-3xl leading-tight font-bold tabular-nums">
                {{ number.format(data[card.key]) }}
              </p>
            </component>
          </li>
        </ul>
      </section>
    </div>
  </section>
</template>
