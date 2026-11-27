<script setup lang="ts">
import { ArrowRight } from '@lucide/vue'
import { RouterLink } from 'vue-router'
import { Button } from '@/components/ui/button'
import { sessionUser } from '@/shared/auth/session'
</script>

<template>
  <section aria-labelledby="judul-cta" class="border-t border-border">
    <div class="mx-auto max-w-300 px-4 py-12 sm:px-6 sm:py-16">
      <div
        class="relative overflow-hidden rounded-3xl bg-primary px-6 py-9 text-primary-foreground shadow-lg sm:px-10 sm:py-12"
      >
        <div
          aria-hidden="true"
          class="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_90%_15%,color-mix(in_oklch,var(--secondary)_35%,transparent),transparent_55%)]"
        />

        <div class="relative flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div class="max-w-xl">
            <p class="font-mono text-xs font-semibold tracking-widest text-secondary uppercase">
              Portal Operasional
            </p>
            <h2
              id="judul-cta"
              class="mt-2! text-2xl! font-bold! tracking-[-0.03em]! text-primary-foreground sm:text-3xl!"
            >
              Siap menjalankan operasional Program MBG?
            </h2>
            <p class="mt-2.5! text-sm leading-relaxed text-primary-foreground/85 sm:text-base">
              Masuk sesuai peran Anda atau akses langsung modul yang tersedia di portal SIMBG.
            </p>
          </div>

          <div class="flex flex-wrap items-center gap-3">
            <Button
              v-if="!sessionUser"
              as-child
              size="lg"
              class="min-h-11 rounded-lg bg-card px-6 text-foreground shadow-sm hover:bg-card/90 no-underline"
            >
              <RouterLink :to="{ name: 'login' }">
                Masuk ke SIMBG
                <ArrowRight class="size-4" aria-hidden="true" />
              </RouterLink>
            </Button>
            <Button
              v-else
              as-child
              size="lg"
              class="min-h-11 rounded-lg bg-card px-6 text-foreground shadow-sm hover:bg-card/90 no-underline"
            >
              <RouterLink :to="{ name: 'mbg2-home' }">
                Buka SIMBG 2
                <ArrowRight class="size-4" aria-hidden="true" />
              </RouterLink>
            </Button>

            <Button
              as-child
              variant="ghost"
              size="lg"
              class="min-h-11 rounded-lg border border-primary-foreground/30 px-5 text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground no-underline"
            >
              <RouterLink :to="{ name: 'home', hash: '#modul' }">Lihat daftar modul</RouterLink>
            </Button>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
