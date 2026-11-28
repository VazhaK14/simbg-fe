<script setup lang="ts">
import {
  ArrowUpRight,
  ClipboardList,
  CalendarDays,
  Wheat,
  ChartNoAxesColumn,
} from '@lucide/vue'
import { RouterLink } from 'vue-router'
import KeadaanLayar from '@/components/elements/KeadaanLayar.vue'
import { Button } from '@/components/ui/button'
import { useMbg1Resource } from '../api/useMbg1Resource'
import { ambilRingkasan } from '../api/api'
import { rupiah, angka } from '../utils/format'
import { sessionUser } from '@/shared/auth/session'
import {
  boleh,
  ROLE_LIHAT_BAHAN,
  ROLE_LIHAT_RESEP,
  ROLE_LIHAT_MENU,
  ROLE_STATISTIK,
} from '../utils/akses'

const { data, pending, error, retry } =
  useMbg1Resource((signal) => ambilRingkasan(signal))

const role = sessionUser.value?.role

const bisaBahan = boleh(role, ROLE_LIHAT_BAHAN)
const bisaResep = boleh(role, ROLE_LIHAT_RESEP)
const bisaMenu = boleh(role, ROLE_LIHAT_MENU)
const bisaStatistik = boleh(role, ROLE_STATISTIK)

const cards = [
  {
    key: 'jumlahBahanTersedia',
    label: 'Bahan Baku Tersedia',
    helper: 'Bahan aktif di gudang dapur',
    icon: Wheat,
    color: 'bg-emerald-50 text-emerald-700',
  },
  {
    key: 'jumlahResepLayak',
    label: 'Resep Layak',
    helper: 'Resep siap dijadwalkan',
    icon: ClipboardList,
    color: 'bg-sky-50 text-sky-700',
  },
  {
    key: 'jumlahMenuDisetujuiBulanBerjalan',
    label: 'Menu Disetujui Bulan Ini',
    helper: 'Menu yang telah disetujui',
    icon: CalendarDays,
    color: 'bg-amber-50 text-amber-700',
  },
  {
    key: 'rataRataBiayaPerPorsi',
    label: 'Rata-rata Biaya per Porsi',
    helper: 'Rata-rata biaya seluruh resep layak',
    icon: ChartNoAxesColumn,
    color: 'bg-violet-50 text-violet-700',
    money: true,
  },
] as const

const modules = [
  {
    title: 'Bahan Baku',
    description: 'Kelola stok dan harga pangan.',
    icon: Wheat,
    to: '/mbg1/bahan-baku',
    visible: bisaBahan,
  },
  {
    title: 'Resep Menu',
    description: 'Kelola komposisi dan biaya per porsi.',
    icon: ClipboardList,
    to: '/mbg1/resep',
    visible: bisaResep,
  },
  {
    title: 'Menu Siklus',
    description: 'Atur jadwal dan persetujuan menu',
    icon: CalendarDays,
    to: '/mbg1/menu-siklus',
    visible: bisaMenu,
  },
  {
    title: 'Statistika',
    description: 'Pantau perkembangan menu dan biaya',
    icon: ChartNoAxesColumn,
    to: '/mbg1/statistik',
    visible: bisaStatistik,
  },
]
</script>

<template>
  <section class="space-y-8">

    <!-- HERO -->
    <div
      class="relative isolate overflow-hidden rounded-2xl bg-primary px-6 py-8 text-primary-foreground shadow-sm sm:px-9 sm:py-10"
    >
      <div class="pointer-events-none absolute -right-16 -top-28 size-72 rounded-full border border-white/10" />
      <div class="pointer-events-none absolute -right-8 top-12 size-52 rounded-full border border-white/10" />
      <div class="pointer-events-none absolute bottom-[-100px] right-40 size-64 rounded-full bg-white/5" />

      <div class="relative z-10 max-w-2xl">
        <p class="text-xs font-semibold uppercase tracking-[0.2em] text-white/75">
          Selamat datang di SIMBG 1
        </p>

        <h1 class="mt-3 text-2xl font-bold leading-tight tracking-tight text-white sm:text-4xl">
          Semua kebutuhan pangan dalam satu papan
        </h1>

        <p class="mt-3 max-w-xl text-sm leading-relaxed text-white/80 sm:text-base">
          Pantau stok bahan baku, kelayakan resep, dan jadwal menu
          melalui sistem informasi makan bergizi gratis
        </p>

        <div class="mt-6 flex flex-wrap gap-3">
          <Button
            v-if="bisaBahan"
            as-child
            variant="secondary"
            class="font-semibold"
          >
            <RouterLink to="/mbg1/bahan-baku">
              Kelola Bahan Baku
              <ArrowUpRight class="ml-2 size-4" />
            </RouterLink>
          </Button>

          <Button
            v-if="bisaMenu"
            as-child
            variant="outline"
            class="border-white/40 bg-white/10 text-white hover:bg-white/20 hover:text-white"
          >
            <RouterLink to="/mbg1/menu-siklus">
              Lihat Menu Siklus
              <ArrowUpRight class="ml-2 size-4" />
            </RouterLink>
          </Button>
        </div>
      </div>

      <div
        class="pointer-events-none absolute bottom-7 right-10 hidden items-center gap-5 opacity-20 sm:flex"
      >
        <Wheat class="size-20 text-white" />
        <CalendarDays class="size-16 text-white" />
      </div>
    </div>

    <!-- RINGKASAN -->
    <section>
      <div class="mb-4">
        <h2 class="text-lg font-bold tracking-tight text-foreground">
          Ringkasan Bulan Ini
        </h2>
      </div>

      <KeadaanLayar
        v-if="pending"
        jenis="memuat"
        judul="Memuat ringkasan Dapur dan Menu…"
      />

      <KeadaanLayar
        v-else-if="error"
        jenis="galat"
        :judul="error.title"
        :pesan="error.message"
      >
        <Button variant="outline" @click="retry">
          Coba lagi
        </Button>
      </KeadaanLayar>

      <div
        v-else-if="data"
        class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        <article
          v-for="card in cards"
          :key="card.key"
          class="group rounded-2xl border border-border bg-card p-5 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:shadow-md"
        >
          <div class="flex items-start justify-between">
            <div
              class="flex size-11 items-center justify-center rounded-xl"
              :class="card.color"
            >
              <component :is="card.icon" class="size-5" />
            </div>
            <ArrowUpRight class="size-4 text-muted-foreground/60" />
          </div>

          <p class="mt-5 text-sm font-medium text-muted-foreground">
            {{ card.label }}
          </p>

          <p class="mt-2 text-2xl font-bold tracking-tight text-foreground tabular-nums">
            {{
              'money' in card && card.money
                ? rupiah.format(data[card.key])
                : angka.format(data[card.key])
            }}
          </p>

          <p class="mt-2 text-xs text-muted-foreground">
            {{ card.helper }}
          </p>
        </article>
      </div>
    </section>

    <!-- KELOLA MODUL -->
    <section>
      <div class="mb-4">
        <h2 class="text-lg font-bold tracking-tight text-foreground">
          Kelola Modul
        </h2>
        <p class="mt-1 text-sm text-muted-foreground">
          Akses fitur utama Dapur dan Menu dengan lebih mudah.
        </p>
      </div>

      <div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <RouterLink
          v-for="module in modules.filter((item) => item.visible)"
          :key="module.title"
          :to="module.to"
          class="group flex min-h-32 items-center gap-4 rounded-2xl border border-border bg-card p-5 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:border-primary/50 hover:shadow-md"
        >
          <div
            class="flex size-12 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary transition group-hover:bg-primary group-hover:text-primary-foreground"
          >
            <component :is="module.icon" class="size-6" />
          </div>

          <div class="min-w-0 flex-1">
            <h3 class="font-semibold text-foreground">
              {{ module.title }}
            </h3>
            <p class="mt-1 text-xs leading-relaxed text-muted-foreground">
              {{ module.description }}
            </p>
          </div>

          <ArrowUpRight
            class="size-4 shrink-0 text-muted-foreground transition group-hover:text-primary"
          />
        </RouterLink>
      </div>
    </section>

  </section>
</template>