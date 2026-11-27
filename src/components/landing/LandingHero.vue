<script setup lang="ts">
import { ArrowDown, ArrowRight } from '@lucide/vue'
import { RouterLink } from 'vue-router'
import { Button } from '@/components/ui/button'
import { sessionUser } from '@/shared/auth/session'

const heroImage = `${import.meta.env.BASE_URL}assets/piring-gizi-seimbang.webp`

const highlights = [
  { value: '05', label: 'Modul Terintegrasi' },
  { value: 'Hulu–Hilir', label: 'Siklus Operasional' },
  { value: 'Berbasis Peran', label: 'Kendali Akses' },
]

const stagePills = ['Menu', 'Penerima', 'Stok', 'Distribusi', 'Anggaran']
</script>

<template>
  <section class="relative overflow-x-clip border-b border-border">
    <div
      aria-hidden="true"
      class="bg-grid-subtle pointer-events-none absolute inset-0 opacity-45 mask-[radial-gradient(ellipse_85%_75%_at_50%_20%,black_35%,transparent_100%)]"
    />
    <div
      aria-hidden="true"
      class="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_70%_55%_at_82%_12%,color-mix(in_oklch,var(--secondary)_26%,transparent),transparent_72%)]"
    />

    <div
      class="relative mx-auto grid w-full max-w-300 gap-10 px-4 py-11 sm:px-6 sm:py-16 md:grid-cols-[1.15fr_1fr] md:items-center lg:gap-16 lg:py-20"
    >
      <div class="animate-fade-up">
        <div
          class="inline-flex max-w-full items-center gap-2 rounded-full border border-border bg-card/90 px-3 py-1 text-xs font-medium text-muted-foreground shadow-2xs"
        >
          <span class="size-1.5 shrink-0 rounded-full bg-primary" aria-hidden="true" />
          <span class="truncate">Program Nasional · Badan Gizi Nasional</span>
        </div>

        <h1
          class="mt-5! text-[clamp(2.25rem,5vw,3.75rem)]! leading-[1.05]! font-extrabold! tracking-[-0.03em]! text-foreground"
        >
          <span class="block">Sistem Informasi</span>
          <span class="block text-balance">
            Makan <span class="text-primary">Bergizi Gratis</span>
          </span>
        </h1>

        <p class="mt-5! max-w-[50ch] text-base leading-relaxed text-muted-foreground sm:text-lg">
          Dari perencanaan menu hingga pertanggungjawaban biaya. Satu platform terpadu untuk
          menjalankan lima modul Program Makan Bergizi Gratis secara tertib dan transparan.
        </p>

        <div class="mt-7 flex flex-wrap items-center gap-3">
          <Button as-child size="lg" class="min-h-11 rounded-lg px-6 shadow-xs no-underline">
            <RouterLink :to="{ name: 'home', hash: '#modul' }" aria-current-value="false">
              Jelajahi modul
              <ArrowDown class="size-4" aria-hidden="true" />
            </RouterLink>
          </Button>

          <Button
            v-if="!sessionUser"
            as-child
            variant="outline"
            size="lg"
            class="min-h-11 rounded-lg bg-card/85 px-5 no-underline"
          >
            <RouterLink :to="{ name: 'login' }">
              Masuk ke sistem
              <ArrowRight class="size-4" aria-hidden="true" />
            </RouterLink>
          </Button>
          <Button
            v-else
            as-child
            variant="outline"
            size="lg"
            class="min-h-11 rounded-lg bg-card/85 px-5 no-underline"
          >
            <RouterLink :to="{ name: 'home', hash: '#alur' }">
              Lihat alur kerja
              <ArrowRight class="size-4" aria-hidden="true" />
            </RouterLink>
          </Button>
        </div>

        <dl
          class="mt-10 flex flex-wrap items-start gap-x-8 gap-y-4 border-t border-border/80 pt-6"
        >
          <div v-for="item in highlights" :key="item.label" class="space-y-0.5">
            <dt class="font-mono text-[11px] font-medium tracking-wider text-muted-foreground uppercase">
              {{ item.label }}
            </dt>
            <dd class="m-0 text-sm font-bold tracking-tight text-foreground sm:text-base">
              {{ item.value }}
            </dd>
          </div>
        </dl>
      </div>

      <figure class="animate-fade-up relative m-0 w-full md:justify-self-end [animation-delay:90ms]">
        <div class="overflow-hidden rounded-3xl border border-border/90 bg-card p-2 shadow-lg sm:p-2.5">
          <div class="relative overflow-hidden rounded-[1.15rem]">
            <img
              :src="heroImage"
              alt="Sepiring makanan dengan lauk dan sayuran."
              width="1067"
              height="1600"
              fetchpriority="high"
              class="block aspect-square w-full object-cover object-center sm:aspect-[4/3] md:aspect-[5/5.3] lg:aspect-[6/5.4]"
            />
            <div
              aria-hidden="true"
              class="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/35 via-black/10 to-transparent"
            />
            <div
              class="absolute inset-x-3 bottom-3 rounded-xl border border-white/25 bg-card/90 p-3 shadow-md backdrop-blur-md sm:inset-x-4 sm:bottom-4 sm:p-3.5"
            >
              <div class="flex items-center justify-between gap-2">
                <span class="text-xs font-semibold tracking-tight text-foreground">
                  Ekosistem Operasional Terhubung
                </span>
                <span class="font-mono text-[11px] font-semibold text-primary">SIMBG 1 → 5</span>
              </div>
              <div class="mt-2 flex flex-wrap gap-1.5">
                <span
                  v-for="(stage, index) in stagePills"
                  :key="stage"
                  class="inline-flex items-center gap-1 rounded-md bg-accent/85 px-2 py-0.5 text-[11px] font-medium text-accent-foreground"
                >
                  <span class="font-mono text-[10px] text-primary">0{{ index + 1 }}</span>
                  {{ stage }}
                </span>
              </div>
            </div>
          </div>
        </div>
      </figure>
    </div>
  </section>
</template>
