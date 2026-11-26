<script setup lang="ts">
import { ArrowDown, ArrowUpRight } from '@lucide/vue'
import { RouterLink } from 'vue-router'
import { Button } from '@/components/ui/button'
import { moduleCatalog, moduleEntry } from '@/modules/catalog'

import { sessionUser } from '@/shared/auth/session'

const heroImage = `${import.meta.env.BASE_URL}assets/piring-gizi-seimbang.webp`
</script>

<template>
  <div>
    <section class="border-b border-border">
      <div
        class="mx-auto grid w-full max-w-300 gap-9 px-4 py-10 sm:px-6 sm:py-14 md:grid-cols-[1.15fr_1fr] md:items-center lg:gap-16 lg:py-16"
      >
        <div>
          <h1 class="text-[clamp(2.5rem,5.1vw,3.8rem)]! leading-[1.03]! tracking-[-0.045em]!">
            <span class="block">Sistem Informasi</span>
            <span class="block text-balance">Makan Bergizi Gratis</span>
          </h1>
          <p class="mt-5! max-w-[52ch] text-base leading-relaxed text-muted-foreground sm:text-lg">
            Dari perencanaan menu hingga pertanggungjawaban biaya. Akses lima modul untuk
            menjalankan Program Makan Bergizi Gratis.
          </p>
          <Button as-child size="lg" class="mt-7 min-h-11 no-underline">
            <RouterLink :to="{ name: 'home', hash: '#modul' }" aria-current-value="false">
              Jelajahi modul <ArrowDown aria-hidden="true" />
            </RouterLink>
          </Button>
        </div>
        <figure class="m-0 w-full md:justify-self-end">
          <img
            :src="heroImage"
            alt="Sepiring makanan dengan lauk dan sayuran."
            width="1067"
            height="1600"
            fetchpriority="high"
            class="block aspect-[4/3] w-full rounded-2xl rounded-tr-[4rem] object-cover object-center sm:rounded-tr-[6rem] md:aspect-[6/5]"
          />
        </figure>
      </div>
    </section>

    <section id="modul" aria-labelledby="judul-modul" class="scroll-mt-20">
      <div class="mx-auto max-w-300 px-4 pt-9 pb-14 sm:px-6 sm:pt-12 sm:pb-20">
        <h2 id="judul-modul" class="text-3xl!">Pilih modul SIMBG</h2>
        <ul class="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <li v-for="module in moduleCatalog" :key="module.id">
            <RouterLink
              :to="moduleEntry(module, sessionUser?.role)"
              class="group flex h-full no-underline flex-col rounded-xl border border-border bg-card p-5 hover:border-primary focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-ring sm:p-6"
            >
              <div class="mb-5 flex items-center justify-between gap-3">
                <span class="grid size-10 place-items-center rounded-lg bg-accent text-primary">
                  <component :is="module.icon" class="size-5" aria-hidden="true" />
                </span>
                <ArrowUpRight class="size-5 text-primary" aria-hidden="true" />
              </div>
              <span class="text-xs font-semibold text-muted-foreground">{{ module.label }}</span>
              <h3 class="mt-1! text-lg!">{{ module.name }}</h3>
              <p class="mt-2! text-sm leading-relaxed text-muted-foreground">
                {{ module.description }}
              </p>
            </RouterLink>
          </li>
        </ul>
      </div>
    </section>
  </div>
</template>
