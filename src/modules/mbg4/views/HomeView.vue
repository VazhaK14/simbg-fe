<script setup lang="ts">
import { ArrowUpRight } from '@lucide/vue'
import { RouterLink } from 'vue-router'
import Mbg4PageHeader from '../components/Mbg4PageHeader.vue'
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
      { key: 'jumlahPemasokAktif', label: 'Pemasok aktif' },
      { key: 'jumlahPesananBerjalan', label: 'Pesanan berjalan' },
      { key: 'jumlahPenerimaanHariIni', label: 'Penerimaan hari ini' },
    ],
  },
  {
    title: 'Persediaan',
    cards: [
      {
        key: 'jumlahBatchMendekatiKedaluwarsa',
        label: 'Batch mendekati kedaluwarsa',
        to: mbg4Href('masaSimpan'),
      },
      {
        key: 'jumlahBatchKedaluwarsa',
        label: 'Batch kedaluwarsa',
        to: mbg4Href('masaSimpan'),
      },
      {
        key: 'jumlahPemakaianDraft',
        label: 'Pemakaian DRAFT',
        to: { path: mbg4Href('pemakaian'), query: { status: 'DRAFT' } },
      },
    ],
  },
] as const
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
      <section v-for="group in groups" :key="group.title">
        <h2 class="mb-2! text-base! font-semibold!">{{ group.title }}</h2>
        <ul
          class="grid divide-y divide-border border-y border-border sm:grid-cols-3 sm:divide-x sm:divide-y-0"
        >
          <li v-for="card in group.cards" :key="card.key" class="min-w-0">
            <component
              :is="'to' in card ? RouterLink : 'div'"
              v-bind="'to' in card ? { to: card.to } : {}"
              class="flex h-full flex-col gap-4 px-4 py-5 sm:px-5"
              :class="
                'to' in card
                  ? 'transition-colors duration-150 hover:bg-muted/60 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none'
                  : ''
              "
            >
              <span class="flex items-start justify-between gap-3">
                <span class="text-sm text-muted-foreground">{{ card.label }}</span>
                <ArrowUpRight
                  v-if="'to' in card"
                  class="size-4 shrink-0 text-muted-foreground"
                  aria-hidden="true"
                />
              </span>
              <span
                class="text-4xl leading-none font-semibold tracking-tight tabular-nums"
                :class="{
                  'text-destructive': card.key === 'jumlahBatchKedaluwarsa' && data[card.key] > 0,
                }"
              >
                {{ number.format(data[card.key]) }}
              </span>
            </component>
          </li>
        </ul>
      </section>
    </div>
  </section>
</template>
