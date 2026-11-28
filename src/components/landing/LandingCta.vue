<script setup lang="ts">
import { RouterLink } from 'vue-router'
import { Button } from '@/components/ui/button'
import { sessionUser } from '@/shared/auth/session'
</script>

<template>
  <section aria-labelledby="judul-cta" class="border-t border-border">
    <div
      class="mx-auto grid max-w-300 grid-cols-1 gap-8 px-4 py-16 sm:px-6 sm:py-20 lg:grid-cols-12 lg:gap-x-8 lg:py-24"
    >
      <div class="min-w-0 lg:col-span-8">
        <h2
          id="judul-cta"
          class="max-w-[16ch] text-[clamp(2.25rem,5vw,4rem)]! leading-[1.02]! font-extrabold! tracking-[-0.035em]! wrap-break-word"
        >
          Siap menjalankan operasional Program MBG?
        </h2>
        <p class="mt-5! max-w-[44ch] text-base leading-relaxed text-muted-foreground sm:text-lg">
          Masuk sesuai peran Anda atau akses langsung modul yang tersedia di portal SIMBG.
        </p>
      </div>

      <div
        class="flex flex-wrap items-center gap-x-6 gap-y-4 self-end lg:col-span-4 lg:justify-end"
      >
        <Button
          v-if="!sessionUser"
          as-child
          size="lg"
          class="min-h-12 px-7 text-base no-underline active:bg-primary/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          <RouterLink :to="{ name: 'login' }">Masuk ke SIMBG</RouterLink>
        </Button>
        <Button
          v-else
          as-child
          size="lg"
          class="min-h-12 px-7 text-base no-underline active:bg-primary/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          <RouterLink :to="{ name: 'mbg2-home' }">Buka SIMBG 2</RouterLink>
        </Button>

        <RouterLink
          :to="{ name: 'home', hash: '#modul' }"
          class="inline-flex min-h-11 items-center rounded-sm text-base font-semibold text-foreground underline decoration-border decoration-2 underline-offset-[6px] transition-colors hover:decoration-primary active:text-primary focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
        >
          Lihat daftar modul
        </RouterLink>
      </div>
    </div>
  </section>
</template>
