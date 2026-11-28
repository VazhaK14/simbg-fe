<script setup lang="ts">
import { RouterLink } from 'vue-router'
import { Button } from '@/components/ui/button'
import { sessionUser } from '@/shared/auth/session'

const heroImage = `${import.meta.env.BASE_URL}assets/piring-gizi-seimbang.webp`
</script>

<template>
  <section aria-labelledby="judul-hero" class="border-b border-border">
    <div
      class="mx-auto grid w-full max-w-300 grid-cols-1 gap-10 px-4 pt-10 pb-12 sm:px-6 sm:pt-14 lg:grid-cols-12 lg:gap-x-8 lg:pt-16 lg:pb-16"
    >
      <div class="flex min-w-0 flex-col justify-end lg:col-span-7 lg:pb-4">
        <h1
          id="judul-hero"
          class="max-w-[12ch] text-[clamp(2.75rem,6.2vw,5.25rem)]! leading-[0.98]! font-extrabold! tracking-[-0.035em]! wrap-break-word text-foreground motion-safe:animate-fade-up"
        >
          Sistem Informasi Makan Bergizi Gratis
        </h1>

        <p
          class="mt-6! max-w-[40ch] text-pretty text-lg leading-relaxed text-muted-foreground sm:text-xl"
        >
          Satu platform untuk lima modul Program Makan Bergizi Gratis.
        </p>

        <div class="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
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
            Jelajahi modul
          </RouterLink>
        </div>
      </div>

      <figure class="m-0 min-w-0 lg:col-span-5">
        <img
          :src="heroImage"
          alt="Sepiring makanan dengan lauk dan sayuran."
          width="1067"
          height="1600"
          fetchpriority="high"
          class="block aspect-[4/3] w-full rounded-sm object-cover object-center lg:aspect-[4/5] lg:max-h-[34rem]"
        />
        <figcaption class="mt-3 text-sm text-muted-foreground">Piring gizi seimbang.</figcaption>
      </figure>
    </div>
  </section>
</template>
